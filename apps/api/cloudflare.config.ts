import { bindings, defineConfig } from 'cf/config';

export default defineConfig(({ mode }) => ({
  worker: {
    name: mode === 'development' ? 'prompt-brio-api-dev' : 'prompt-brio-api',
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/index.ts',
    // Only invocation metadata is recorded. Application code never logs prompts,
    // authorization headers, or review bodies.
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.01 },
    },
    env: {
      APP_ENV: bindings.text(mode === 'development' ? 'development' : 'production'),
      ALLOWED_ORIGINS: bindings.text(process.env.ALLOWED_ORIGINS || ''),
      OPENAI_MODEL: bindings.text(process.env.OPENAI_MODEL || ''),
      CLERK_PUBLISHABLE_KEY: bindings.text(process.env.CLERK_PUBLISHABLE_KEY || ''),
      OPENAI_API_KEY: bindings.secret(),
      CLERK_SECRET_KEY: bindings.secret(),
      // Production must receive a separate database ID; do not reuse development data.
      DB:
        mode === 'development'
          ? bindings.d1({ id: 'b5a17f7e-9529-43fc-b043-f9b17a7c2f19', name: 'prompt-brio-dev' })
          : process.env.BRIO_DATABASE_ID
            ? bindings.d1({ id: process.env.BRIO_DATABASE_ID })
            : undefined,
    },
  },
}));
