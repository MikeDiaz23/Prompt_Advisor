import { createClerkClient } from '@clerk/backend';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import type { D1Database } from '@cloudflare/workers-types';
import {
  enforceReview,
  reviewInstructions,
  reviewRequestSchema,
  reviewSchema,
  sampleReview,
} from '../../../packages/core/review';

export interface Env {
  APP_ENV?: string;
  ALLOWED_ORIGINS?: string;
  CLERK_SECRET_KEY?: string;
  CLERK_PUBLISHABLE_KEY?: string;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_PRICE_ID?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  DB?: D1Database;
}

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

export function allowedOrigin(origin: string, env: Env) {
  const allowed = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (allowed.includes(origin)) return true;
  return (
    env.APP_ENV === 'development' &&
    (/^chrome-extension:\/\/[a-p]{32}$/.test(origin) ||
      ['http://localhost:5173', 'http://127.0.0.1:5173'].includes(origin))
  );
}

async function readBody(request: Request) {
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    throw new HttpError(415, 'Use a JSON request body.');
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, 'A request body is required.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 64000) {
      await reader.cancel();
      throw new HttpError(413, 'This request is too large.');
    }
    chunks.push(value);
  }
  const combined = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(combined));
  } catch {
    throw new HttpError(400, 'The request body is not valid JSON.');
  }
}

async function authenticate(request: Request, env: Env) {
  if (!env.CLERK_SECRET_KEY || !env.CLERK_PUBLISHABLE_KEY)
    throw new HttpError(
      503,
      'Account services are not connected yet. You can try a sample review.',
    );
  if (!request.headers.get('Authorization')?.startsWith('Bearer '))
    throw new HttpError(401, 'Sign in to review your own prompt.');
  const clerk = createClerkClient({
    secretKey: env.CLERK_SECRET_KEY,
    publishableKey: env.CLERK_PUBLISHABLE_KEY,
  });
  const state = await clerk.authenticateRequest(request, {
    authorizedParties: (env.ALLOWED_ORIGINS || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean),
  });
  const auth = state.toAuth();
  if (!auth?.userId) throw new HttpError(401, 'Your session expired. Please sign in again.');
  return auth.userId;
}

async function claimReview(db: D1Database, userId: string) {
  // SQLite's conditional UPSERT is atomic, including simultaneous requests.
  const month = new Date().toISOString().slice(0, 7);
  const row = await db
    .prepare(
      `INSERT INTO usage_months (user_id, month, reviews_used)
    VALUES (?, ?, 1) ON CONFLICT(user_id, month) DO UPDATE SET reviews_used = reviews_used + 1
    WHERE reviews_used < 30 RETURNING reviews_used`,
    )
    .bind(userId, month)
    .first<{ reviews_used: number }>();
  if (!row) throw new HttpError(429, 'You have reached the development allowance for this month.');
  return month;
}

export async function route(request: Request, env: Env): Promise<Response> {
  const path = new URL(request.url).pathname;
  if (request.method === 'GET' && path === '/api/health')
    return json({ ok: true, service: 'prompt-brio', version: '0.2.0' });
  if (request.method === 'GET' && path === '/api/status')
    return json({
      mode: env.APP_ENV === 'development' ? 'development' : 'production',
      samples: true,
      accounts: !!(env.CLERK_SECRET_KEY && env.CLERK_PUBLISHABLE_KEY),
      reviews: !!(
        env.OPENAI_API_KEY &&
        env.OPENAI_MODEL &&
        env.DB &&
        env.CLERK_SECRET_KEY &&
        env.CLERK_PUBLISHABLE_KEY
      ),
      billing: false, // Checkout and webhooks must be connected and verified before enabling paid plans.
    });
  if (request.method === 'GET' && path === '/api/session') {
    const userId = await authenticate(request, env);
    return json({ authenticated: true, userId });
  }
  if (request.method === 'POST' && path === '/api/reviews') {
    const parsed = reviewRequestSchema.safeParse(await readBody(request));
    if (!parsed.success)
      throw new HttpError(400, parsed.error.issues[0]?.message || 'Invalid review request.');
    const input = parsed.data;
    if (input.demo) {
      const sample = sampleReview(input.prompt);
      if (!sample)
        throw new HttpError(
          422,
          'This preview uses prepared examples. Choose a sample, or switch to your own prompt after account services are connected.',
        );
      return json({ ...sample, source: 'sample', requestId: crypto.randomUUID() });
    }
    const userId = await authenticate(request, env);
    if (!env.OPENAI_API_KEY || !env.OPENAI_MODEL || !env.DB)
      throw new HttpError(
        503,
        'Live reviews are not connected yet. Your draft has not been sent to an AI provider.',
      );
    const month = await claimReview(env.DB, userId);
    try {
      const client = new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: 35000, maxRetries: 0 });
      const response = await client.responses.parse({
        model: env.OPENAI_MODEL,
        instructions: reviewInstructions,
        input: JSON.stringify({
          draft: input.prompt,
          destination: input.site,
          voice: input.voice,
          context: input.context,
        }),
        text: { format: zodTextFormat(reviewSchema, 'prompt_review') },
        max_output_tokens: 2500,
        store: false,
      });
      if (!response.output_parsed || response.status !== 'completed')
        throw new Error('Incomplete review');
      const review = enforceReview(reviewSchema.parse(response.output_parsed), input.prompt);
      return json({ ...review, source: 'ai', requestId: crypto.randomUUID() });
    } catch {
      await env.DB.prepare(
        'UPDATE usage_months SET reviews_used = MAX(0, reviews_used - 1) WHERE user_id = ? AND month = ?',
      )
        .bind(userId, month)
        .run();
      throw new HttpError(
        502,
        'The AI review could not be completed. Your allowance was restored. Please try again.',
      );
    }
  }
  if (
    request.method === 'POST' &&
    ['/api/billing/checkout', '/api/billing/portal'].includes(path)
  ) {
    await authenticate(request, env);
    throw new HttpError(503, 'Subscriptions are not open yet. No payment has been taken.');
  }
  throw new HttpError(404, 'This endpoint does not exist.');
}

export async function handle(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin');
  if (origin && !allowedOrigin(origin, env))
    return json({ error: 'This origin is not allowed.' }, 403);
  let response: Response;
  try {
    response =
      request.method === 'OPTIONS'
        ? new Response(null, { status: 204 })
        : await route(request, env);
  } catch (error) {
    response = json(
      {
        error:
          error instanceof HttpError
            ? error.message
            : 'The service could not complete this request.',
      },
      error instanceof HttpError ? error.status : 500,
    );
  }
  if (origin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Vary', 'Origin');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  }
  return response;
}

export default { fetch: handle };
