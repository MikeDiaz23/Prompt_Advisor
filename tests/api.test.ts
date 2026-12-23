import test from 'node:test';
import assert from 'node:assert/strict';
import { handle, allowedOrigin } from '../apps/api/src/index';
import { samples, enforceReview, reviewRequestSchema } from '../packages/core/review';

const request = (data: unknown, extra: Record<string, string> = {}) =>
  new Request('https://api.test/api/reviews', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...extra },
    body: JSON.stringify(data),
  });

test('prepared samples return distinct readiness, revision, and clarification outcomes', async () => {
  for (const sample of samples) {
    const response = await handle(request({ prompt: sample.prompt, demo: true }), {});
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.source, 'sample');
    assert.equal(result.status, sample.review.status);
    assert.deepEqual(result.questions, sample.review.questions);
  }
});
test('sample mode cannot manufacture a review of arbitrary input', async () => {
  assert.equal(
    (await handle(request({ prompt: 'An arbitrary production request', demo: true }), {})).status,
    422,
  );
});
test('live reviews fail closed when account services are unconfigured', async () => {
  const response = await handle(request({ prompt: 'Do something' }), {});
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /Account services are not connected/);
});
test('a configured account service still requires a bearer session', async () => {
  const response = await handle(request({ prompt: 'Do something' }), {
    CLERK_SECRET_KEY: 'test-not-a-key',
    CLERK_PUBLISHABLE_KEY: 'test-not-a-key',
  });
  assert.equal(response.status, 401);
});
test('malformed and oversized bodies are rejected before any provider call', async () => {
  assert.equal(
    (
      await handle(
        new Request('https://api.test/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{',
        }),
        {},
      )
    ).status,
    400,
  );
  assert.equal((await handle(request({ prompt: 'x'.repeat(65000) }), {})).status, 413);
  assert.equal((await handle(request({ prompt: 'x'.repeat(12001) }), {})).status, 400);
  assert.equal(
    (await handle(request({ prompt: 'hi', userId: 'pretend-admin', paid: true }), {})).status,
    400,
  );
});
test('CORS allows exact configured origins and rejects suffix impersonation', async () => {
  const env = { ALLOWED_ORIGINS: 'https://brio.test', APP_ENV: 'production' };
  assert.equal(allowedOrigin('https://brio.test', env), true);
  assert.equal(allowedOrigin('https://brio.test.attacker.test', env), false);
  assert.equal(allowedOrigin('chrome-extension://' + 'a'.repeat(32), env), false);
  const response = await handle(
    request({ prompt: samples[0].prompt, demo: true }, { Origin: 'https://attacker.test' }),
    env,
  );
  assert.equal(response.status, 403);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), null);
});
test('local extension origin allowance applies only in development', () => {
  const extension = 'chrome-extension://' + 'a'.repeat(32);
  assert.equal(allowedOrigin(extension, { APP_ENV: 'development' }), true);
  assert.equal(allowedOrigin(extension, { APP_ENV: 'production' }), false);
});
test('ready results cannot carry a revision or hidden follow-up questions', () => {
  const result = enforceReview(
    {
      status: 'ready',
      summary: 'Ready',
      revisedPrompt: 'Changed',
      questions: ['Extra?'],
      changes: ['Changed'],
    },
    'Original',
  );
  assert.equal(result.revisedPrompt, '');
  assert.deepEqual(result.questions, []);
  assert.deepEqual(result.changes, []);
});
test('incomplete review states are rejected', () => {
  assert.throws(() =>
    enforceReview(
      { status: 'revised', summary: 'Here', revisedPrompt: '', questions: [], changes: [] },
      'Original',
    ),
  );
  assert.throws(() =>
    enforceReview(
      { status: 'clarify', summary: 'Here', revisedPrompt: '', questions: [], changes: [] },
      'Original',
    ),
  );
});
test('review request accepts only the declared destinations and bounded context', () => {
  assert.equal(
    reviewRequestSchema.safeParse({ prompt: 'hello', site: 'Other site' }).success,
    false,
  );
  assert.equal(
    reviewRequestSchema.safeParse({ prompt: 'hello', context: 'x'.repeat(3001) }).success,
    false,
  );
});
