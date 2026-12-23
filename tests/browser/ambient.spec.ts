import { test, expect } from '@playwright/test';

test('the tonal wash eases toward the pointer, stays bounded, and then rests', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const wash = page.locator('.ambient-wash');
  await expect(wash).toHaveAttribute('data-mode', 'pointer');
  await page.evaluate(() =>
    window.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerType: 'mouse',
        clientX: innerWidth,
        clientY: innerHeight,
      }),
    ),
  );
  await expect(wash).toHaveAttribute('data-moving', 'true');
  await page.clock.runFor(120);
  const interim = await wash.evaluate((e) => parseFloat(e.style.getPropertyValue('--wash-x')));
  expect(interim).toBeGreaterThan(0);
  expect(interim).toBeLessThan(180);
  await page.clock.runFor(2000);
  await expect(wash).toHaveAttribute('data-moving', 'false');
  expect(
    await wash.evaluate((e) => Math.abs(parseFloat(e.style.getPropertyValue('--wash-x')))),
  ).toBeLessThanOrEqual(180);
  expect(
    await wash.evaluate((e) => parseFloat(e.style.getPropertyValue('--wash-x'))),
  ).toBeGreaterThan(150);
  expect(
    await wash.evaluate((e) => Math.abs(parseFloat(e.style.getPropertyValue('--wash-y')))),
  ).toBeLessThanOrEqual(120);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() =>
    window.dispatchEvent(
      new PointerEvent('pointerout', { pointerType: 'mouse', relatedTarget: null }),
    ),
  );
  await page.clock.runFor(2000);
  expect(await wash.evaluate((e) => parseFloat(e.style.getPropertyValue('--wash-x')))).toBe(0);
});

test('reduced motion freezes the wash, including preference changes', async ({ page }) => {
  await page.goto('/');
  const wash = page.locator('.ambient-wash');
  await expect(wash).toHaveAttribute('data-mode', 'pointer');
  await page.mouse.move(100, 100);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(wash).toHaveAttribute('data-mode', 'static');
  await expect(wash).toHaveAttribute('data-moving', 'false');
  await page.mouse.move(1100, 600);
  expect(await wash.evaluate((e) => parseFloat(e.style.getPropertyValue('--wash-x')))).toBe(0);
  await expect(wash.locator('.ambient-tone').first()).toHaveCSS('transform', 'none');
  await page.reload();
  await expect(wash).toHaveAttribute('data-mode', 'static');
});

test('touch keeps the tones static and the overlay never blocks the CTA', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:5173');
    const wash = page.locator('.ambient-wash');
    await expect(wash).toHaveAttribute('data-mode', 'static');
    await expect(wash).toHaveCSS('pointer-events', 'none');
    await page.getByRole('link', { name: 'Try a little brio', exact: true }).tap();
    await expect(page).toHaveURL(/\/workspace$/);
  } finally {
    await context.close();
  }
});

test('the static wash preserves content without JavaScript and disappears for printing', async ({
  browser,
  page,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const staticPage = await context.newPage();
    await staticPage.goto('http://127.0.0.1:4173/');
    await expect(staticPage.getByRole('heading', { level: 1 })).toContainText('Good ideas.');
    await expect(staticPage.locator('.ambient-wash')).toHaveAttribute('aria-hidden', 'true');
  } finally {
    await context.close();
  }
  await page.goto('/');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.ambient-wash')).toHaveCSS('display', 'none');
});
