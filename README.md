# Prompt Brio

A thoughtful prompt-review companion for ChatGPT, Claude, Gemini, and
Perplexity in Chrome. The new product direction is a branded website and
Chrome extension, with accounts, live AI reviews, and subscriptions planned.

**Current state:** working local website and extension UI, three clearly labeled
sample reviews, explicit local saves and preferences, and an initial backend
scaffold. Live AI, sign-in, payments, and live-site compatibility are not yet
verified. No public website deployment or Chrome Web Store submission has occurred.

The user is deferring account/service connections while traveling. Development
can continue with the account-free local preview. A development Cloudflare D1
database has already been created and initialized; no paid account connections
or user records have been added.

## Try it locally

Requires Node.js 22.18 or later and npm.

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:5173** for the website or
**http://127.0.0.1:5173/workspace** for the reviewer. Sample reviews need no
account, API key, subscription, or paid inference.

To load the Chrome extension:

```sh
npm run build:extension
```

Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and
select `dist/extension`. Keep the local dev server running. Open a supported
chat website, reload it, type a draft, and click **A little brio**. In the panel,
choose **Try samples** to explore reviews. Captured real drafts cannot be
replaced with prepared sample revisions.

The extension captures only the current draft at your request. It does not
read chat history or send your message automatically. Live reviews will require
the later account and AI connections; an unconfigured service is reported
honestly instead of returning a pretend AI review.

See [pointer-driven background](docs/ambient-motion.md),
[token-cost and prompt-quality content](docs/token-cost-content.md),
[interactive illustrations](docs/interactive-illustrations.md),
[container/layout review](docs/layout-review.md),
[responsive composition review](docs/responsive-layout.md),
[website design system](docs/design-system.md),
[shared page entrances](docs/page-motion.md),
[website pages and SEO setup](docs/seo-pages.md),
[local setup](docs/brio-development.md),
[backend connection plan](docs/brio-backend.md), and
[validation evidence](docs/brio-validation.md).

## Verify and build

```sh
npm run typecheck
npm test
npx playwright install chromium
npm run test:browser
npm run build
npm run api:build
```

`npm run build` creates prerendered pages in `dist/web` and the extension in `dist/extension`.
`npm run preview:web` serves the static pages locally at port 4173. Set
`PUBLIC_SITE_URL` in the build environment when the public domain is chosen;
default builds stay noindex previews. The API build uses the
official Cloudflare CLI and Vite plugin; it does not deploy anything. Browser
checks use local fixtures and an isolated Chromium extension profile, not your
real chat accounts. Design previews are in [artifacts](artifacts/).

## Repository layout

- `apps/web/`: responsive website, interactive preview, account UI, development notices.
- `apps/extension/`: Manifest V3 extension, side panel, and four site adapters.
- `apps/api/`: review API, Cloudflare configuration, and database migration.
- `packages/core/`: review schemas, sample fixtures, and shared review instructions.
- `packages/ui/`: shared reviewer UI, branding, and styles.
- `tests/`: API, extension, browser, and original plugin checks.
- `plugins/prompt-advisor/`: preserved skills-only ChatGPT plugin prototype.

The original plugin keeps its existing identity and version. Its private account
package is separate from the extension and website. See
[plugin development](docs/plugin-development.md) for its Python validation and
packaging workflow. The extension's future API inference has its own costs;
ChatGPT subscription usage is not a shared token wallet for our service.

Publisher policies, support arrangements, pricing, domain, store listing,
real-account testing, and service connections remain development work. No
savings percentages, invented testimonials, or product-accuracy scores are claimed.
