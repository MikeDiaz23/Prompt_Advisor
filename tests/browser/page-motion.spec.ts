import { test, expect } from '@playwright/test';
import { publicRoutes } from '../../apps/web/src/content';

for (const route of publicRoutes) {
  test(`shared entrances cover ${route}`, async ({ page }) => {
    await page.goto(`http://127.0.0.1:4173${route}`);
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'ready');
    await expect(page.locator('main h1')).toHaveAttribute('data-reveal', /entering|settled/);
    await expect(page.locator('.site-footer')).toHaveAttribute('data-reveal', 'pending');
    expect(await page.locator('main [data-reveal]').count()).toBeGreaterThan(2);
  });
}

test('first-load content is staggered, moves gently, and preserves layout space', async ({
  page,
}) => {
  await page.goto('/');
  const heading = page.locator('.hero h1');
  await expect(heading).toHaveAttribute('data-reveal', 'entering');
  expect(
    await heading.evaluate((e) => parseInt(e.style.getPropertyValue('--reveal-delay'))),
  ).toBeGreaterThan(0);
  await expect(heading).toHaveCSS('transition-property', 'opacity, translate');
  const before = await heading.evaluate((e) => ({
    height: e.offsetHeight,
    top: e.offsetTop,
    scroll: document.documentElement.scrollHeight,
  }));
  await expect(heading).toHaveAttribute('data-reveal', 'settled');
  await expect(heading).toHaveCSS('opacity', '1');
  const after = await heading.evaluate((e) => ({
    height: e.offsetHeight,
    top: e.offsetTop,
    scroll: document.documentElement.scrollHeight,
  }));
  expect(after).toEqual(before);
});

test('below-fold cards enter on scroll, stagger, and stay revealed on return', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('.editorial-card');
  await expect(cards.first()).toHaveAttribute('data-reveal', 'pending');
  await expect(cards.first()).toHaveCSS('opacity', '0');
  await cards
    .first()
    .evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 180));
  await expect(cards.first()).toHaveAttribute('data-reveal', 'entering');
  expect(
    await cards.nth(1).evaluate((e) => parseInt(e.style.getPropertyValue('--reveal-delay'))),
  ).toBeGreaterThan(0);
  await expect(cards.first()).toHaveAttribute('data-reveal', 'settled');
  await page.evaluate(() => window.scrollTo(0, 0));
  await cards
    .first()
    .evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 180));
  await expect(cards.first()).toHaveAttribute('data-reveal', 'settled');
});

test('new sections inherit motion without special attributes or wrappers', async ({ page }) => {
  await page.goto('/');
  await page.locator('main').evaluate((main) => {
    const section = document.createElement('section');
    section.innerHTML =
      '<h2 id="future-heading">A future feature</h2><p id="future-copy">New page content uses the same entrance.</p>';
    main.append(section);
  });
  const heading = page.locator('#future-heading');
  await expect(heading).toHaveAttribute('data-reveal', 'pending');
  await heading.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 180));
  await expect(heading).toHaveAttribute('data-reveal', /entering|settled/);
  await expect(page.locator('#future-copy')).toHaveAttribute('data-reveal', /entering|settled/);
});

test('keyboard focus immediately reveals an offscreen control', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.editorial-card').last();
  await expect(card).toHaveAttribute('data-reveal', 'pending');
  await card.focus();
  await expect(card).toBeFocused();
  await expect(card).toHaveAttribute('data-reveal', 'settled');
  await expect(card).toHaveCSS('opacity', '1');
  await expect(card).toHaveCSS('translate', 'none');
});

test('reduced-motion preference disables entrances at load and when changed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/integrations');
  await expect(page.locator('[data-reveal="pending"]')).toHaveCount(0);
  for (const card of await page.locator('.integration-card').all())
    await expect(card).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  await expect(page.locator('.editorial-card').first()).toHaveAttribute('data-reveal', 'pending');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('[data-reveal="pending"]')).toHaveCount(0);
  await expect(page.locator('.editorial-card').first()).toHaveCSS('opacity', '1');
});

test('hash targets and printing expose content without waiting for scroll', async ({ page }) => {
  await page.goto('/guides/write-better-ai-prompts#note-4');
  await expect(page.locator('#note-4 h2')).toHaveAttribute('data-reveal', 'settled');
  await expect(page.locator('#note-4 p')).toHaveCSS('opacity', '1');
  await page.goto('/');
  await expect(page.locator('.editorial-card').first()).toHaveAttribute('data-reveal', 'pending');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.editorial-card').first()).toHaveCSS('opacity', '1');
});

test('blocked application scripts fail open and leave static content readable', async ({
  page,
}) => {
  await page.route('**/assets/*.js', (route) => route.abort());
  await page.goto('http://127.0.0.1:4173/for/claude');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'boot', { timeout: 3000 });
  await expect(page.locator('[data-page-content]')).toHaveCSS('opacity', '1');
  await expect(page.locator('main h1')).toContainText('Claude prompts');
});

test('unavailable observer support leaves the page visible', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'IntersectionObserver', { value: undefined, configurable: true });
  });
  await page.goto('/');
  await expect(page.locator('[data-page-content]')).toHaveCSS('opacity', '1');
  await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'boot');
});
