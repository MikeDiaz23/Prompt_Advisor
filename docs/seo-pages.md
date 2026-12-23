# Multipage website and SEO landing pages

The homepage now introduces the product and directs readers to dedicated pages.
The navigation uses page URLs rather than links to sections on the homepage.

## Page map

| Route | Purpose |
| --- | --- |
| `/` | Brand introduction, animated walkthrough, and next destinations |
| `/how-it-works` | Review workflow, three possible outcomes, and product questions |
| `/why-brio` | Voice preservation, user control, and the product approach |
| `/pricing` | Free preview and honest status of planned paid subscriptions |
| `/integrations` | Directory of browser integrations in development |
| `/for/chatgpt` | Email-writing prompt brief, example, and practical advice |
| `/for/claude` | Document-review brief, example, and context boundaries |
| `/for/gemini` | Workshop brainstorming example and usable constraints |
| `/for/perplexity` | Research scope, evidence expectations, and verification |
| `/guides` | Practical prompt-writing guide directory |
| `/guides/reduce-ai-token-costs` | Relevant context, retries, whole-task cost, and billing differences |
| `/guides/write-better-ai-prompts` | Task, context, constraints, and output format |
| `/guides/when-to-ask-a-clarifying-question` | Consequential unknowns and useful questions |
| `/guides/keep-your-voice-in-ai-prompts` | Tone preservation and sufficient requests |
| `/extension` | Local extension setup |
| `/privacy`, `/terms` | Development privacy and product-status notes |

The workspace and account preview have their own routes but are excluded from
indexing and the sitemap. Unknown URLs show a dedicated missing-page view.

The platform pages have distinct examples and guidance rather than merely
swapping a platform name. These are initial editorial targets, not claims of
measured keyword volume or search rankings.

## Rendering and metadata

`npm run build:web` builds assets, renders React on the build machine, and writes
a complete HTML document for each route under `dist/web`. Content, headings,
navigation, titles, and descriptions are readable without JavaScript. React
hydrates the rendered page to enable the interactive preview and dialogs.

Each public route has a unique title and description, social metadata, and
internal links. With a public origin configured, the build also includes:

- Absolute, route-specific canonical URLs and Open Graph URLs.
- A sitemap containing the 17 public routes, with no workspace/account URLs.
- A `robots.txt` that points to that sitemap.
- WebPage or Article JSON-LD, plus breadcrumb structured data on interior pages.

There are no fabricated reviews, ratings, prices, download counts, or product
availability claims in the structured data.

## Domain and hosting

No domain is assumed or purchased. By default builds are local previews:
`noindex` metadata, robots disallow, no canonical URLs, and no sitemap.

When the public domain is chosen, supply the real origin in the hosting build
environment or the shell command (replace the example):

```sh
PUBLIC_SITE_URL=https://your-domain.com npm run build:web
```

This variable is read by the Node build step. Export it in the environment;
putting it only in a Vite `.env` file does not configure that step.

Publish **`dist/web`** to a static host that serves directory `index.html` files,
serves the generated `404.html` with HTTP 404 for unknown URLs, and keeps assets
available under `/assets/`. Do not add an all-paths SPA rewrite to the homepage;
that can hide the route-specific HTML and turn missing pages into HTTP 200s.
Keep URL aliases consistent with the canonical URLs on the selected host.

Production hosting and Search Console are not configured in this change. After
publishing, verify the actual response HTML, redirects, 404 status, robots file,
and sitemap on that domain, then submit the sitemap in Search Console.

## Local verification

```sh
npm run dev
npm run build
npm run preview:web
```

The development UI is at `http://127.0.0.1:5173`. The static, hydrated build is at
`http://127.0.0.1:4173`, and works with JavaScript disabled. `preview:web` is a
local inspection server, not a production hosting service.

`npm run test:browser` builds both products and starts the two preview servers
as needed. SEO regressions check every public route with and without JavaScript,
unique metadata, internal links, real page navigation, 404 responses, hydration
errors, accessibility rules, mobile reflow, and enlarged text. Indexing checks
also verify sitemap URLs, canonical URLs, and structured data when
`PUBLIC_SITE_URL` is set for both the build and test process. A reserved
`https://prompt-brio.example` origin was used only for local production-mode
verification; nothing was registered, deployed, or submitted.

The expanded accessibility scan is saved in
[`artifacts/accessibility-after.json`](../artifacts/accessibility-after.json).

Google recommends static/server rendering or hydration for this type of site:
[JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).
Content and technical improvements do not guarantee rankings or indexing:
[SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide).
