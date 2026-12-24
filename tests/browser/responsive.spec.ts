import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.use({ reducedMotion: 'reduce' });

for (const motion of ['reduce', 'no-preference'] as const) {
  test(`phone first view balances the headline and shows the product draft (${motion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [390, 664],
      [390, 844],
      [475, 680],
      [600, 680],
      [699, 600],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('.hero-art')).toHaveCSS('opacity', '1');
      const opening = (await page.locator('.hero-opening').boundingBox())!;
      const accent = (await page.locator('.hero-italic').boundingBox())!;
      expect(Math.abs(opening.x + opening.width / 2 - width / 2)).toBeLessThan(2);
      expect(Math.abs(accent.x + accent.width / 2 - width / 2)).toBeLessThan(2);
      const firstDraftLineBottom = await page
        .locator('.demo-draft > p')
        .evaluate(
          (p) => p.getBoundingClientRect().top + parseFloat(getComputedStyle(p).lineHeight),
        );
      expect(firstDraftLineBottom, `${width}×${height}: product draft above the fold`).toBeLessThan(
        height - 8,
      );
      await expect(page.getByRole('link', { name: 'Try Brio', exact: true })).toBeInViewport();
      expect(await page.evaluate(() => scrollY)).toBe(0);
    }
  });
}

test('header stays on one row through intermediate widths and enlarged text', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (let width = 320; width <= 1440; width += 20) {
    await page.setViewportSize({ width, height: 1000 });
    const nav = (await page.locator('.site-nav').boundingBox())!;
    const logo = (await page.locator('.site-nav > .brand').boundingBox())!;
    const actions = (await page.locator('.nav-actions').boundingBox())!;
    expect(nav.height, `${width}px header height`).toBeLessThan(90);
    expect(Math.abs(logo.y + logo.height / 2 - actions.y - actions.height / 2)).toBeLessThan(2);
    expect(logo.x + logo.width, `${width}px logo and actions`).toBeLessThan(actions.x);
    if (width <= 1120)
      await expect(page.getByRole('button', { name: 'Toggle navigation' })).toBeVisible();
  }
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.addStyleTag({ content: 'html {font-size:200%!important}' });
  await expect(page.getByRole('button', { name: 'Toggle navigation' })).toBeVisible();
  expect((await page.locator('.site-nav').boundingBox())!.height).toBeLessThan(150);
});

test('compact navigation retains sign in and the preview action with keyboard access', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Toggle navigation' });
  await toggle.click();
  expect((await new AxeBuilder({ page }).include('.site-header').analyze()).violations).toEqual([]);
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'How it works' }),
  ).toBeFocused();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('button', { name: 'Sign in' })
    .click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Find your brio' })
    .click();
  await expect(page).toHaveURL(/\/workspace$/);
});

test('hero uses the available width and keeps the demo close to its introduction', async ({
  page,
}) => {
  for (const width of [360, 390, 620, 700, 768, 900, 959, 960, 1024, 1100, 1280, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const copy = (await page.locator('.hero-copy').boundingBox())!;
    const art = (await page.locator('.hero-art').boundingBox())!;
    const heading = (await page.locator('.hero h1').boundingBox())!;
    if (width >= 960) {
      expect(copy.x + copy.width, `${width}px columns`).toBeLessThan(art.x);
      expect(art.y, `${width}px demo visible near the top`).toBeLessThan(240);
    } else {
      expect(art.y - copy.y - copy.height, `${width}px stacking gap`).toBeGreaterThanOrEqual(24);
      expect(art.y - copy.y - copy.height).toBeLessThanOrEqual(40);
      if (width >= 700) {
        const description = (await page.locator('.hero-description').boundingBox())!;
        expect(heading.x + heading.width).toBeLessThan(description.x);
        expect(Math.abs(heading.y - description.y)).toBeLessThan(2);
        expect(art.y, `${width}px tablet demo start`).toBeLessThan(600);
      }
    }
  }
});

test('tablet cards and footer groups form balanced grids instead of premature single columns', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto('/');
  const cards = page.locator('.home-explore .editorial-card');
  const first = (await cards.nth(0).boundingBox())!;
  const second = (await cards.nth(1).boundingBox())!;
  const third = (await cards.nth(2).boundingBox())!;
  expect(first.y).toBe(second.y);
  expect(third.width).toBeGreaterThan(first.width * 1.8);
  const groups = page.locator('.footer-links nav');
  expect((await groups.nth(0).boundingBox())!.y).toBe((await groups.nth(2).boundingBox())!.y);
  await page.setViewportSize({ width: 390, height: 844 });
  expect((await cards.nth(1).boundingBox())!.y).toBeGreaterThan(
    (await cards.nth(0).boundingBox())!.y,
  );
  await page.setViewportSize({ width: 768, height: 1000 });
  await page.goto('/pricing');
  const prices = page.locator('.plan-price');
  expect((await prices.nth(0).boundingBox())!.y).toBe((await prices.nth(1).boundingBox())!.y);
});
