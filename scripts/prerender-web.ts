import { build } from 'vite';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { publicRoutes, pageMeta, guides, platforms } from '../apps/web/src/content';

// The deployment origin is deliberately supplied by the publisher. Do not invent
// a domain or submit localhost URLs to search engines.
const configuredOrigin = process.env.PUBLIC_SITE_URL;
const origin = configuredOrigin ? new URL(configuredOrigin) : undefined;
if (
  origin &&
  (origin.protocol !== 'https:' ||
    origin.pathname !== '/' ||
    origin.search ||
    origin.hash ||
    origin.username ||
    origin.password)
) {
  throw new Error('PUBLIC_SITE_URL must be a public HTTPS origin, e.g. https://your-domain.com');
}
const out = path.resolve('dist/web');
const serverOut = path.resolve('dist/prerender');
await build({
  configFile: 'apps/web/vite.config.ts',
  build: { ssr: path.resolve('apps/web/src/server.tsx'), outDir: serverOut, emptyOutDir: true },
});
const { render } = await import(pathToFileURL(path.join(serverOut, 'server.js')).href);
const template = await readFile(path.join(out, 'index.html'), 'utf8');
const escape = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
const url = (route: string) => new URL(route, origin).href;
for (const route of [...publicRoutes, '/workspace', '/account', '/404']) {
  const meta = pageMeta(route);
  const indexable = !!origin && !meta.noindex;
  const guide = guides.find((g) => route === `/guides/${g.slug}`);
  const platform = platforms.find((p) => route === `/for/${p.slug}`);
  const crumbs =
    route === '/'
      ? []
      : [
          { name: 'Home', route: '/' },
          ...(guide
            ? [{ name: 'Guides', route: '/guides' }]
            : platform
              ? [{ name: 'Integrations', route: '/integrations' }]
              : []),
          {
            name: guide?.title || platform?.name || meta.title.replace(' — Prompt Brio', ''),
            route,
          },
        ];
  const schema =
    origin && !meta.noindex
      ? [
          {
            '@context': 'https://schema.org',
            '@type': guide ? 'Article' : 'WebPage',
            name: meta.title,
            ...(guide
              ? {
                  headline: guide.title,
                  author: { '@type': 'Organization', name: 'Prompt Brio' },
                  dateModified: '2026-12-23',
                  datePublished: '2026-12-23',
                }
              : {}),
            description: meta.description,
            url: url(route),
            isPartOf: { '@type': 'WebSite', name: 'Prompt Brio', url: url('/') },
          },
          ...(crumbs.length
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'BreadcrumbList',
                  itemListElement: crumbs.map((crumb, i) => ({
                    '@type': 'ListItem',
                    position: i + 1,
                    name: crumb.name,
                    item: url(crumb.route),
                  })),
                },
              ]
            : []),
        ]
      : [];
  const head = [
    `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, follow'}" />`,
    '<meta property="og:type" content="' + (guide ? 'article' : 'website') + '" />',
    '<meta property="og:site_name" content="Prompt Brio" />',
    `<meta property="og:title" content="${escape(meta.title)}" />`,
    `<meta property="og:description" content="${escape(meta.description)}" />`,
    '<meta name="twitter:card" content="summary" />',
    `<meta name="twitter:title" content="${escape(meta.title)}" />`,
    `<meta name="twitter:description" content="${escape(meta.description)}" />`,
    ...(origin && !meta.noindex
      ? [
          `<link rel="canonical" href="${escape(url(route))}" />`,
          `<meta property="og:url" content="${escape(url(route))}" />`,
        ]
      : []),
    ...(schema.length
      ? [
          `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
        ]
      : []),
  ].join('\n');
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escape(meta.description)}" />`,
    )
    .replace('</head>', `${head}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${render(route)}</div>`);
  const target =
    route === '/'
      ? path.join(out, 'index.html')
      : route === '/404'
        ? path.join(out, '404.html')
        : path.join(out, route.slice(1), 'index.html');
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html);
}
await writeFile(
  path.join(out, 'robots.txt'),
  origin
    ? `User-agent: *\nAllow: /\nSitemap: ${url('/sitemap.xml')}\n`
    : 'User-agent: *\nDisallow: /\n',
);
if (origin)
  await writeFile(
    path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${publicRoutes.map((route) => `<url><loc>${escape(url(route))}</loc></url>`).join('')}</urlset>\n`,
  );
await rm(serverOut, { recursive: true, force: true });
console.log(
  `Generated ${publicRoutes.length} public pages, workspace, account, and 404 HTML. ${origin ? 'Canonical URLs and sitemap configured for ' + origin.origin : 'Preview build: noindex, no invented canonical domain. Set PUBLIC_SITE_URL for a search-ready production build.'}`,
);
