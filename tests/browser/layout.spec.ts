import { test, expect } from '@playwright/test';
import { publicRoutes } from '../../apps/web/src/content';
import { findLayoutIssues } from '../../scripts/layout-checks';
test.use({ baseURL: 'http://127.0.0.1:4173' });

for (const width of [320, 768, 1440]) {
  test(`content stays within its boxes at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [...publicRoutes, '/workspace']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(findLayoutIssues), route).toEqual([]);
    }
  });
}

test('step markers fit their numbers and labels when shown and enlarged', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    await expect(page.locator('.preview-sticker')).toHaveCount(0);
    await page.locator('.demo-steps').evaluate((e) => e.classList.remove('sr-only'));
    for (const scale of [100, 200]) {
      await page.evaluate(
        (scale) => (document.documentElement.style.fontSize = `${scale}%`),
        scale,
      );
      for (const marker of await page.locator('.demo-steps > span > span').all()) {
        expect(
          await marker.evaluate(
            (e) => e.scrollWidth <= e.clientWidth + 1 && e.scrollHeight <= e.clientHeight + 1,
          ),
        ).toBe(true);
      }
      expect(
        await page.locator('.demo-steps').evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
      ).toBe(true);
    }
  }
});

test('saved counts, long prompts, preferences, and dialogs fit small screens', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.goto('/workspace');
  await page.evaluate(() =>
    localStorage.setItem(
      'brio-workspace',
      JSON.stringify({
        saved: Array.from({ length: 30 }, (_, i) => ({
          id: String(i),
          date: '12/23/2026',
          text: `https://example.com/${'long-unbroken-text'.repeat(15)}-${i}`,
        })),
      }),
    ),
  );
  await page.reload();
  await expect(page.locator('.count')).toHaveText('30');
  await page.getByRole('tab', { name: /Saved/ }).click();
  expect(await page.evaluate(findLayoutIssues)).toEqual([]);
  await page.getByRole('tab', { name: 'Preferences' }).click();
  expect(await page.evaluate(findLayoutIssues)).toEqual([]);
  await page.goto('/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  expect(await page.evaluate(findLayoutIssues)).toEqual([]);
});

test('all routes preserve their containers with doubled text and extra spacing', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 1000 });
  for (const route of [...publicRoutes, '/workspace']) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content:
        'html{font-size:200%!important}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}',
    });
    expect(await page.evaluate(findLayoutIssues), route).toEqual([]);
  }
});
