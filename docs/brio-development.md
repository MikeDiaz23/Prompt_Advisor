# Run Prompt Brio locally

Prompt Brio is the new commercial product direction: a Chrome extension and
website, backed by a review API. The earlier skills-only plugin remains in
`plugins/prompt-advisor/` and keeps its original identity and version.

## Start the preview

Install Node.js 22.18 or later and npm, then run from the repository root:

```sh
npm install
npm run dev
```

Open http://127.0.0.1:5173 for the website, or
http://127.0.0.1:5173/workspace for the reviewer. The sample API listens on
http://127.0.0.1:4318. Both bind only to loopback. Stop them with Ctrl+C.

For this development session, Node was unavailable on PATH, so a project-local
Node 24 runtime was installed in ignored `.tools/node`. If using that runtime:

```sh
export PATH="$PWD/.tools/node/bin:$PATH"
npm run dev
```

The local runner intentionally uses sample-only environment settings. Adding
keys to your shell will not silently enable paid AI calls or account services.
The Cloudflare Worker development path is separate, described below.

## Load the extension

```sh
npm run build:extension
```

1. Open `chrome://extensions` in Chrome.
2. Enable **Developer mode**, then choose **Load unpacked**.
3. Select this repository's `dist/extension` directory.
4. Pin Prompt Brio in the toolbar. Keep `npm run dev` running.
5. Open ChatGPT, Claude, Gemini, or Perplexity in Chrome and reload the page
   after loading/reloading the extension.
6. Type a draft and click **A little brio**. The side panel captures the draft
   at your request. The toolbar button also opens the panel.
7. Choose **Try samples**, then one of the three prepared examples, to exercise
   the review UI. Arbitrary live reviews require the next service connections.

Content-script selectors and editing behavior are tested on representative
synthetic pages, not signed-in versions of the live services. Interfaces can
change. If capture cannot identify one editor, the panel explains the issue and
supports manual paste. Replacement checks the original draft before writing;
it never clicks Send. Sample revisions cannot overwrite a captured real draft.

Saved prompts and preferences use explicit local saves. Captured drafts use
per-tab extension session storage and are removed when a tab closes. No
conversation history is collected. Browser permissions are limited to the
declared chat sites plus the configured API origin.

For a future hosted extension build, set `BRIO_API_ORIGIN` and
`BRIO_WEBSITE_ORIGIN` to verified HTTPS origins before building. Never put an
OpenAI key, Clerk secret, or Stripe secret in a frontend variable or extension.

## Checks and build artifacts

```sh
npm run typecheck
npm test
npm run test:browser
npm run build
npm run api:build
```

Browser tests require `npx playwright install chromium`. They use a clean test
profile. Builds produce `dist/web`, `dist/extension`, and the backend's
`apps/api/.cloudflare/output` bundle. Screenshots are in `artifacts/`.
With the local server running and the extension built, regenerate them using
`npm run preview:screenshots`.

## Worker development

The API's official Cloudflare CLI configuration is in
`apps/api/cloudflare.config.ts`. The schema migration is in
`apps/api/migrations/0001_accounts.sql`. Cloudflare Vite runs its local Worker
runtime through:

```sh
npm run api:dev
```

Bindings use local simulations by default. No `remote: true` binding is set.
Migrations must be applied to the local database before testing real usage
reservation. Use the installed CLI's migration discovery and help rather than
assuming the remote development database is the local database.

`apps/api/.env.example` lists the planned values. For Worker local development,
put secrets in ignored `apps/api/.dev.vars`; set nonsecret model, origin, and
Clerk publishable-key variables when evaluating the configuration. Deployment
uses Worker secrets, not the extension bundle. Production needs its own database
ID through `BRIO_DATABASE_ID`; the development database is not reused by default.
