import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
for (const path of ['/', '/workspace', '/extension', '/privacy', '/terms']) {
  test(`WCAG rule checks pass on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(tags).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('small copy is readable and keyboard skip navigation reaches main content', async ({
  page,
}) => {
  await page.goto('/');
  for (const selector of ['.launch-label', '.hero-fine']) {
    expect(
      await page
        .locator(selector)
        .evaluate((element) => parseFloat(getComputedStyle(element).fontSize)),
    ).toBeGreaterThanOrEqual(14);
  }
  await page.goto('/how-it-works');
  expect(
    await page.locator('.step-example').evaluate((e) => parseFloat(getComputedStyle(e).fontSize)),
  ).toBeGreaterThanOrEqual(14);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('workspace tabs and voice choices support keyboard navigation', async ({ page }) => {
  await page.goto('/workspace');
  await page.getByRole('tab', { name: 'Review', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: /^Saved/ })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('tab', { name: 'Preferences' })).toBeFocused();
  await expect(page.getByRole('tab', { name: 'Preferences' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('radio', { name: /Keep my voice/ }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: /A little leaner/ })).toBeChecked();
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
});

test('account dialog contains focus, hides background, and restores the trigger', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Sign in', exact: true });
  await trigger.click();
  await expect(page.getByRole('button', { name: 'Close account dialog' })).toBeFocused();
  expect(
    await page.locator('[data-page-content]').evaluate((element) => (element as HTMLElement).inert),
  ).toBe(true);
  await page.keyboard.press('Shift+Tab');
  await expect(
    page.getByRole('dialog').getByRole('link', { name: 'Explore the preview' }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close account dialog' })).toBeFocused();
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  expect(
    await page.locator('[data-page-content]').evaluate((element) => (element as HTMLElement).inert),
  ).toBe(false);
});

test('320px reflow, 200% text resize, and increased spacing preserve the pages', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 900 });
  for (const path of ['/', '/workspace', '/extension', '/privacy', '/terms']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of ['/', '/workspace', '/extension', '/privacy', '/terms']) {
    await page.goto(path);
    await page.addStyleTag({
      content:
        'html { font-size: 200% !important; } * { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-bottom: 2em !important; }',
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    expect(
      await page.locator('main').evaluate((main) => main.scrollWidth <= main.clientWidth + 1),
    ).toBe(true);
  }
});

test('small-screen controls are large enough and mobile menu returns focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Toggle navigation' });
  await toggle.click();
  await expect(
    page
      .getByRole('navigation', { name: 'Main', exact: true })
      .getByRole('link', { name: 'How it works', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  for (const selector of ['.mobile-menu', '.demo-controls button', '.preview-switcher button']) {
    for (const control of await page.locator(selector).all()) {
      if (!(await control.isVisible())) continue;
      const bounds = (await control.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.height).toBeGreaterThanOrEqual(44);
    }
  }
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
});
