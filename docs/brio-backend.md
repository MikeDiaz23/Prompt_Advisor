# Backend setup and current state

As of December 23, 2026, version 0.2.0. The user has deferred account connections
while traveling; further backend provisioning, paid inference, and deployment
are paused. Continue UI and local sample development without those accounts.

| Component | State |
| --- | --- |
| Local website and extension UI | Built and exercised in browser tests |
| Sample review API | Working; prepared responses explicitly labeled |
| Cloudflare API Worker | Builds locally; not deployed |
| Cloudflare development database | Created as `prompt-brio-dev`; initial schema applied and read back |
| Account authentication | Clerk backend verifier scaffolded; credentials and frontend/extension session integration pending |
| Live AI reviews | OpenAI structured-output adapter implemented; API key/model and live semantic evaluation pending |
| Subscription payments | Data model and disabled endpoints only; no checkout, prices, or webhooks activated |
| Public release | Not submitted to Chrome Web Store or publicly deployed |

Development D1 database ID: `b5a17f7e-9529-43fc-b043-f9b17a7c2f19`.
This is an identifier, not a credential. It is bound only in development mode.
The empty tables are `usage_months`, `subscriptions`, and `billing_events`.
They do not store prompt bodies, chat history, or payment-card information.
No paid plan was enabled or changed while creating the database.

## Request flow

```mermaid
flowchart LR
  A[Current chat draft] -->|User clicks Brio| B[Chrome extension panel]
  B -->|Chosen draft + optional preferences| C[Authenticated review API]
  W[Website workspace] --> C
  C --> D[Monthly allowance in D1]
  C --> E[AI provider]
  E --> C
  C --> B
  B -->|Explicit accept; draft still matches| A
```

This diagram describes the intended live flow. The local preview calls the
sample branch without accounts or inference; it does not claim a live AI result.

## Connection sequence

1. **Accounts:** create or select a Clerk development project. Configure a
   website origin and an unpacked-extension origin using Clerk's supported
   Chrome extension SDK flow. Add frontend publishable configuration and backend
   secrets separately. Finish website sign-in, extension session retrieval,
   sign-out, expiration, and exact-origin authorization. A disabled Google button
   in the current preview is UI, not completed authentication.
2. **AI:** choose the API account, model, and initial spending limit. Configure
   the API key as a Worker secret and the model server-side. Evaluate real
   reviews for fidelity, useful clarification, and readiness. Do not claim token
   savings from sample output. The adapter uses Responses structured outputs,
   `store: false`, no execution tools, a timeout, and bounded input/output.
3. **Usage:** apply the migration to the chosen local/staging databases. Verify
   the atomic monthly reservation under concurrency, month rollover, and failed
   inference. The current 30-review allowance is a development guardrail, not
   finalized pricing or a marketed plan. Successful reviews consume one unit;
   provider failures restore it. There is no production-grade per-minute/global
   abuse limiter yet; add one and a global budget before enabling live traffic.
4. **Billing in test mode:** decide the price and allowance, create the Stripe
   product/price, then implement hosted Checkout, the customer portal, and
   signature-verified idempotent webhooks. Derive entitlement server-side from
   verified subscription state. Handle renewals, cancellation, payment failure,
   out-of-order events, and refunds. Never enable access from a URL success
   parameter or client-side flag. Current billing endpoints return unavailable.
5. **Staging release:** bind a dedicated staging database, set exact allowed
   origins, configure Worker secrets through supported account tooling, and
   deploy only after reviewing the build. For a separately hosted website, set
   `VITE_API_ORIGIN` at build time; do not expect Vite's development proxy in
   production. Keep the same declared API host in the extension build. Test each
   live site's editor and draft-preservation behavior before advertising support.
6. **Launch:** finalize publisher identity, pricing, website origin, policy and
   support pages, Chrome disclosures, screenshots, and store submission. There
   are no verified testimonials, store-install links, or usage-savings claims in
   the current marketing site. Privacy/terms pages are development notices and
   need publisher approval before launch.

The existing ChatGPT skills-only plugin can remain a separate distribution
channel. Its host-provided inference architecture is not the extension's paid
backend. Private plugin creation does not deploy this website or extension.

## API contract

| Endpoint | Current behavior |
| --- | --- |
| `GET /api/health` | Health and build version |
| `GET /api/status` | Connection booleans, no secret values |
| `GET /api/session` | Requires a verified Clerk bearer session |
| `POST /api/reviews` | Validated request; exact prepared sample or authenticated AI adapter |
| `POST /api/billing/checkout` | Authenticated, then unavailable until billing is implemented |
| `POST /api/billing/portal` | Authenticated, then unavailable until billing is implemented |

Review requests accept only prompt, destination, voice, optional context, and
sample flag. They cannot set user IDs, quotas, or paid entitlement. Origin checks
are exact. The local runner never injects a fake logged-in user or API key.
Authentication, model output, and all host editor content remain untrusted
until validated. No request body or authorization token is logged by application
code. Worker observability records invocation metadata with sampled traces.

## References checked

- [Chrome content scripts](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)
- [Chrome side panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)
- [Cloudflare configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/)
- [Clerk backend authentication](https://clerk.com/docs/reference/backend/verify-token)
- [OpenAI structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [Stripe subscription integration](https://docs.stripe.com/payments/checkout/build-subscriptions)
