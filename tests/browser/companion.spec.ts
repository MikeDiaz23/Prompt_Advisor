import { test, expect } from '@playwright/test';
import { findLayoutIssues } from '../../scripts/layout-checks';

const character = '.manifesto-art .brio-companion';
test('homepage keeps the voice banner alongside token benefits and its interactive character', async ({
  page,
}) => {
  await page.goto('/');
  const banner = page.locator('#made-for-you');
  await expect(banner.getByRole('heading', { name: 'Your voice isn’t a bug to fix.' })).toHaveCount(
    1,
  );
  await expect(page.getByRole('heading', { name: /Less back-and-forth/ })).toHaveCount(1);
  const root = banner.locator('.brio-companion');
  const button = root.getByRole('button', { name: 'Say hello to Brio' });
  await button.hover();
  await expect(root).toHaveAttribute('data-expression', 'wink-right');
  await page.mouse.move(0, 0);
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(root).toHaveAttribute('data-expression', 'delighted');
  await expect(root.getByRole('status')).toHaveText('Brio looks delighted.');
  await expect(banner.getByRole('link', { name: 'Meet your new sidekick' })).toHaveAttribute(
    'href',
    '/workspace',
  );
});

test('banner character greets once when visible, then rests', async ({ page }) => {
  await page.clock.install();
  await page.goto('/why-brio');
  const root = page.locator(character);
  await root.scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute('data-intro', 'playing');
  await page.clock.runFor(2800);
  await expect(root).toHaveAttribute('data-intro', 'done');
  await expect(root.locator('.companion-welcome')).toHaveCSS('animation-name', 'none');
  await page.evaluate(() => scrollTo(0, 0));
  await root.scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute('data-intro', 'done');
});

test('hover expressions and pointer tilt stay bounded and reset', async ({ page }) => {
  await page.goto('/why-brio');
  const root = page.locator(character),
    button = root.getByRole('button', { name: 'Say hello to Brio' });
  await button.hover();
  await expect(root).toHaveAttribute('data-expression', 'wink-right');
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * 0.8, bounds.y + bounds.height * 0.35);
  expect(
    await button.evaluate((e) =>
      Math.abs(parseFloat(e.style.getPropertyValue('--companion-tilt'))),
    ),
  ).toBeLessThanOrEqual(5);
  expect(
    await button.evaluate((e) => parseFloat(e.style.getPropertyValue('--face-x'))),
  ).toBeGreaterThan(0);
  await page.mouse.move(0, 0);
  await expect(root).toHaveAttribute('data-expression', 'smile');
  expect(await button.evaluate((e) => e.style.getPropertyValue('--companion-tilt'))).toBe('');
});

test('keyboard and repeated activations change expressions with a status message', async ({
  page,
}) => {
  await page.goto('/why-brio');
  const root = page.locator(character),
    button = root.getByRole('button', { name: 'Say hello to Brio' });
  await button.focus();
  await expect(root).toHaveAttribute('data-expression', 'delighted');
  await page.keyboard.press('Enter');
  await expect(root).toHaveAttribute('data-expression', 'wink-right');
  await expect(root.getByRole('status')).toContainText('wink');
  await page.keyboard.press('Space');
  await expect(root).toHaveAttribute('data-expression', 'delighted');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('outline-style', 'solid');
});

test('touch works without hover and remains inside the small-screen banner', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 320, height: 900 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:5173/why-brio');
    const root = page.locator(character);
    await root.getByRole('button', { name: 'Say hello to Brio' }).tap();
    await expect(root).toHaveAttribute('data-expression', 'wink-right');
    await root.getByRole('button', { name: 'Say hello to Brio' }).tap();
    await expect(root).toHaveAttribute('data-expression', 'delighted');
    expect(await page.evaluate(findLayoutIssues)).toEqual([]);
  } finally {
    await context.close();
  }
});

test('reduced motion keeps facial interaction and removes movement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/why-brio');
  const root = page.locator(character);
  await root.getByRole('button', { name: 'Say hello to Brio' }).hover();
  await expect(root).toHaveAttribute('data-intro', 'done');
  await expect(root).toHaveAttribute('data-expression', 'wink-right');
  for (const selector of ['.companion-welcome', '.companion-react', '.eye-dot'])
    await expect(root.locator(selector).first()).toHaveCSS('animation-name', 'none');
  await expect(root.locator('.companion-tilt')).toHaveCSS('transform', 'none');
});

test('compact companions inherit interaction without enlarging their containers', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/for/claude');
  const root = page.locator('.brio-companion-compact');
  await root.getByRole('button', { name: 'Say hello to Brio' }).focus();
  await page.keyboard.press('Enter');
  await expect(root).toHaveAttribute('data-expression', 'wink-right');
  await page.addStyleTag({ content: 'html{font-size:200%!important}' });
  expect(await page.evaluate(findLayoutIssues)).toEqual([]);
});
