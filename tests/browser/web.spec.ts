import { test, expect } from '@playwright/test';

test('landing page routes to a working sample review', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Good ideas.');
  await page.getByRole('link', { name: 'Try a little brio' }).click();
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await expect(page.getByRole('region', { name: 'Review result' })).toContainText(
    'ILLUSTRATIVE SAMPLE',
  );
  await expect(page.locator('.revised-prompt')).toContainText('Do not invent features');
});
test('clarification and ready cases do not execute their reviewed tasks', async ({ page }) => {
  await page.goto('/workspace');
  await page.getByRole('button', { name: 'Shape a big task' }).click();
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await expect(page.locator('.questions li')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Copy', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Keep it simple' }).click();
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await expect(page.getByRole('region', { name: 'Review result' })).toContainText(
    'Ready as written.',
  );
  await expect(page.locator('.revised-prompt')).toHaveCount(0);
});
test('explicitly saved prompts persist and can be deleted', async ({ page }) => {
  await page.goto('/workspace');
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await page.getByRole('button', { name: 'Save prompt on this device' }).click();
  await expect(page.getByRole('status')).toContainText('Saved on this device');
  await page.reload();
  await page.getByRole('tab', { name: /Saved/ }).click();
  await expect(page.locator('.saved-list article')).toHaveCount(1);
  await page.getByRole('button', { name: 'Delete saved prompt' }).click();
  await expect(page.locator('.saved-list article')).toHaveCount(0);
});
test('preferences persist locally and reset without a memory claim', async ({ page }) => {
  await page.goto('/workspace');
  await page.getByRole('tab', { name: 'Preferences', exact: true }).click();
  await page.getByRole('radio', { name: /A little leaner/ }).click();
  await page.getByLabel('Context you want to share').fill('Preserve ARR.');
  await page.getByRole('button', { name: 'Save preferences', exact: true }).click();
  await page.reload();
  await page.getByRole('tab', { name: 'Preferences', exact: true }).click();
  await expect(page.getByLabel('Context you want to share')).toHaveValue('Preserve ARR.');
  await page.getByRole('button', { name: 'Reset preferences' }).click();
  await expect(page.getByLabel('Context you want to share')).toHaveValue('');
});
test('own-prompt flow reports unavailable services without pretending to review', async ({
  page,
}) => {
  await page.goto('/workspace');
  await page.getByRole('button', { name: 'Use my own prompt' }).click();
  await page.getByLabel('Your draft').fill('Help me plan a launch.');
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await expect(page.getByRole('alert')).toContainText('Account services are not connected');
  await expect(page.getByRole('region', { name: 'Review result' })).toHaveCount(0);
});
test('sign-in dialog is honest about setup and keyboard dismissible', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeDisabled();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});
test('mobile layouts do not overflow and navigation works', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Main', exact: true })
      .getByRole('link', { name: 'How it works', exact: true }),
  ).toBeVisible();
  await page.goto('/workspace');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
