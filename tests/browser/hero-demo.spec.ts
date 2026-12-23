import { test, expect } from '@playwright/test';

test('hero demo types, reviews, and applies the revision without an API call', async ({ page }) => {
  const apiRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/api/')) apiRequests.push(request.url());
  });
  await page.clock.install();
  await page.goto('/');
  const demo = page.getByRole('region', { name: 'Animated Prompt Brio example' });
  await expect(demo).toHaveAttribute('data-phase', 'typing');
  const initial = await demo.boundingBox();
  await page.clock.runFor(2800);
  await expect(demo).toHaveAttribute('data-phase', 'draft');
  await expect(demo.locator('.demo-draft p > [aria-hidden]')).toContainText(
    'Don’t invent features.',
  );
  await page.clock.runFor(1500);
  await expect(demo).toHaveAttribute('data-phase', 'reviewing');
  await page.clock.runFor(4100);
  await expect(demo).toHaveAttribute('data-phase', 'result');
  await expect(demo.getByRole('button', { name: 'Use this version' })).toBeEnabled();
  await page.clock.runFor(5500);
  await expect(demo).toHaveAttribute('data-phase', 'complete');
  await expect(demo.locator('.demo-draft p > [aria-hidden]')).toContainText(
    'Write a friendly launch email introducing Orbit',
  );
  await expect(demo.locator('.demo-status')).toContainText('You choose when to send.');
  expect(Math.abs((await demo.boundingBox())!.height - initial!.height)).toBeLessThan(1);
  expect(apiRequests).toEqual([]);
});

test('pause freezes playback, resume continues, and replay restarts', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const demo = page.locator('.hero-demo');
  await page.clock.runFor(1000);
  await demo.getByRole('button', { name: 'Pause demo' }).click();
  const draft = await demo.locator('.demo-draft p > [aria-hidden]').textContent();
  await page.clock.runFor(6000);
  await expect(demo.locator('.demo-draft p > [aria-hidden]')).toHaveText(draft!);
  await demo.getByRole('button', { name: 'Resume demo' }).click();
  await page.clock.runFor(3000);
  await expect(demo).toHaveAttribute('data-phase', 'reviewing');
  await demo.getByRole('button', { name: 'Replay demo' }).click();
  await expect(demo).toHaveAttribute('data-phase', 'typing');
});

test('reduced motion uses manual steps and preserves the clarification and ready cases', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  const demo = page.locator('.hero-demo');
  await expect(demo).toHaveAttribute('data-phase', 'result');
  await expect(demo.getByRole('button', { name: 'Pause demo' })).toHaveCount(0);
  await page.clock.runFor(20000);
  await expect(demo).toHaveAttribute('data-example', 'launch');
  await demo.getByRole('button', { name: 'A better question', exact: true }).click();
  await expect(demo.locator('.demo-questions li')).toHaveCount(2);
  await expect(demo.getByRole('button', { name: 'Use this version' })).toHaveCount(0);
  await demo.getByRole('button', { name: 'Already enough', exact: true }).click();
  await expect(demo).toContainText('No rewrite needed');
  await demo.getByRole('button', { name: 'Keep my original' }).click();
  await expect(demo).toHaveAttribute('data-phase', 'complete');
  await expect(demo.locator('.demo-draft p > [aria-hidden]')).toHaveText(
    'Give me three short subject lines for a team lunch invitation.',
  );
  await demo.getByRole('button', { name: 'Replay demo' }).click();
  await demo.getByRole('button', { name: 'Review this demo draft' }).click();
  await expect(demo).toHaveAttribute('data-phase', 'result');
});

test('mobile demo stays within the page and keeps a stable frame across examples', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const demo = page.locator('.hero-demo');
  const initial = await demo.boundingBox();
  for (const name of ['A better question', 'Already enough', 'A little structure']) {
    await demo.getByRole('button', { name, exact: true }).click();
    expect(Math.abs((await demo.boundingBox())!.height - initial!.height)).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
  }
});

test('paused manual examples reveal their result and question text', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('.hero-demo');
  await demo.getByRole('button', { name: 'Pause demo' }).click();
  await demo.getByRole('button', { name: 'A little structure', exact: true }).click();
  await expect(demo.locator('.demo-result')).toHaveCSS('opacity', '1');
  await expect(demo.getByRole('button', { name: 'Use this version' })).toBeEnabled();
  await demo.getByRole('button', { name: 'A better question', exact: true }).click();
  await expect(demo.locator('.demo-result')).toHaveCSS('opacity', '1');
  for (const question of await demo.locator('.demo-questions li').all())
    await expect(question).toHaveCSS('opacity', '1');
});
