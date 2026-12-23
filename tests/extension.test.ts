import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { siteForUrl } from '../apps/extension/src/adapters';

test('site adapters require exact HTTPS hosts', () => {
  for (const [url, site] of [
    ['https://chatgpt.com/c/1', 'ChatGPT'],
    ['https://claude.ai/new', 'Claude'],
    ['https://gemini.google.com/app', 'Gemini'],
    ['https://www.perplexity.ai/', 'Perplexity'],
  ])
    assert.equal(siteForUrl(url), site);
  for (const url of [
    'http://chatgpt.com',
    'https://chatgpt.com.attacker.test',
    'https://example.com',
    'not a URL',
  ])
    assert.equal(siteForUrl(url), undefined);
});
test('extension permissions stay within the declared product scope', async () => {
  const manifest = JSON.parse(await readFile('apps/extension/manifest.json', 'utf8'));
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.permissions.includes('cookies'), false);
  assert.equal(manifest.permissions.includes('history'), false);
  assert.equal(
    manifest.content_scripts.some((script: { matches: string[] }) =>
      script.matches.includes('<all_urls>'),
    ),
    false,
  );
  assert.deepEqual(manifest.host_permissions, ['http://127.0.0.1:4318/*']);
});
