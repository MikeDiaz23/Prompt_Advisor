import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { publicRoutes, marketingRoutes, pageMeta } from '../../apps/web/src/content';

for (const route of publicRoutes) {
  test(`static HTML and interactive page agree on ${route}`, async ({ page, request, browser }) => {
    const response = await request.get(`http://127.0.0.1:4173${route}`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('<title>' + pageMeta(route).title.replaceAll('&', '&amp;') + '</title>');
    expect(html).toContain('property="og:description"');
    const noJS = await browser.newContext({ javaScriptEnabled: false });
    try {
      const staticPage = await noJS.newPage();
      await staticPage.goto(`http://127.0.0.1:4173${route}`);
      await expect(staticPage.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(staticPage.getByRole('main')).toBeVisible();
    } finally {
      await noJS.close();
    }
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`http://127.0.0.1:4173${route}`);
    await expect(page).toHaveTitle(pageMeta(route).title);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    if (marketingRoutes.includes(route)) {
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.setViewportSize({ width: 320, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.addStyleTag({
        content:
          'html{font-size:200%!important}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}',
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    }
    expect(errors).toEqual([]);
  });
}

test('real page navigation replaces homepage anchors and unknown routes return 404', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const mainNav = page.getByRole('navigation', { name: 'Main', exact: true });
  await mainNav.getByRole('link', { name: 'How it works' }).click();
  await expect(page).toHaveURL(/\/how-it-works$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('How Prompt Brio works');
  await page.goto('/integrations');
  await page.getByRole('link', { name: /Prompt Brio for Claude/ }).click();
  await expect(page).toHaveURL(/\/for\/claude$/);
  const response = await request.get('http://127.0.0.1:4173/not-a-real-page');
  expect(response.status()).toBe(404);
  expect(await response.text()).toContain('That page wandered off.');
});

test('all internal static links resolve and private UI routes stay noindex', async ({
  request,
}) => {
  const links = new Set<string>();
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of publicRoutes) {
    const html = await (await request.get(`http://127.0.0.1:4173${route}`)).text();
    titles.add(html.match(/<title>(.*?)<\/title>/)![1]);
    descriptions.add(html.match(/name="description"\s+content="([^"]+)"/)![1]);
    for (const match of html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)) links.add(match[1]);
  }
  expect(titles.size).toBe(publicRoutes.length);
  expect(descriptions.size).toBe(publicRoutes.length);
  for (const link of links)
    expect((await request.get(`http://127.0.0.1:4173${link}`)).status(), link).toBe(200);
  for (const route of ['/workspace', '/account'])
    expect(await (await request.get(`http://127.0.0.1:4173${route}`)).text()).toContain(
      'name="robots" content="noindex, follow"',
    );
});

test('indexing controls, canonical URLs, sitemap and structured data match the build origin', async ({
  request,
}) => {
  const origin = process.env.PUBLIC_SITE_URL ? new URL(process.env.PUBLIC_SITE_URL).origin : null;
  const robots = await (await request.get('http://127.0.0.1:4173/robots.txt')).text();
  if (!origin) {
    expect(robots).toContain('Disallow: /');
    const html = await (await request.get('http://127.0.0.1:4173/')).text();
    expect(html).toContain('name="robots" content="noindex, follow"');
    expect(html).not.toContain('rel="canonical"');
    expect((await request.get('http://127.0.0.1:4173/sitemap.xml')).status()).toBe(404);
    return;
  }
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const response = await request.get('http://127.0.0.1:4173/sitemap.xml');
  expect(response.status()).toBe(200);
  const xml = await response.text();
  expect([...xml.matchAll(/<loc>/g)]).toHaveLength(publicRoutes.length);
  expect(xml).not.toContain('/workspace');
  expect(xml).not.toContain('/account');
  for (const route of publicRoutes) {
    const url = new URL(route, origin).href;
    const html = await (await request.get(`http://127.0.0.1:4173${route}`)).text();
    expect(html).toContain(`rel="canonical" href="${url}"`);
    expect(html).toContain(`property="og:url" content="${url}"`);
    expect(html).toContain('name="robots" content="index, follow"');
    expect(xml).toContain(`<loc>${url}</loc>`);
    const data = JSON.parse(
      html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1],
    );
    expect(data[0].url).toBe(url);
    if (route.startsWith('/guides/')) expect(data[0]['@type']).toBe('Article');
    if (route !== '/') expect(data[1]['@type']).toBe('BreadcrumbList');
  }
});
