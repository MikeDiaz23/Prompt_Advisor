import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts/responsive', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const width of [390, 768, 960, 1120, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('http://127.0.0.1:5173/');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `artifacts/responsive/home-${width}.png`, fullPage: true });
  }
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [475, 680],
    [600, 680],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('http://127.0.0.1:5173/');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `artifacts/responsive/first-screen-${width}x${height}.png` });
  }
  for (const [route, name, width] of [
    ['/how-it-works', 'walkthrough', 768],
    ['/pricing', 'pricing', 768],
    ['/integrations', 'integrations', 700],
    ['/guides/reduce-ai-token-costs', 'guide', 390],
  ] as const) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(`http://127.0.0.1:5173${route}`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `artifacts/responsive/${name}-${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173/');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.screenshot({ path: 'artifacts/responsive/menu-390.png' });
} finally {
  await browser.close();
}
console.log('Responsive homepage and page-type previews saved in artifacts/responsive/.');
