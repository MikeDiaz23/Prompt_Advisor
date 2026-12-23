import { chromium, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: { dir: '/private/tmp/brio-ambient-recording', size: { width: 1440, height: 1000 } },
});
try {
  const page = await context.newPage();
  const video = page.video()!;
  await page.goto('http://127.0.0.1:5173');
  await page.getByRole('button', { name: 'Pause demo' }).click();
  await page.getByRole('button', { name: 'A little structure', exact: true }).click();
  await page.mouse.move(120, 180, { steps: 25 });
  await expect(page.locator('.ambient-wash')).toHaveAttribute('data-moving', 'false');
  await page.screenshot({ path: 'artifacts/prompt-brio-ambient-left.png' });
  await page.waitForTimeout(700);
  await page.mouse.move(1300, 760, { steps: 100 });
  await expect(page.locator('.ambient-wash')).toHaveAttribute('data-moving', 'false');
  await page.screenshot({ path: 'artifacts/prompt-brio-ambient-right.png' });
  await page.waitForTimeout(700);
  await page.mouse.move(240, 720, { steps: 100 });
  await page.waitForTimeout(1500);
  await page.mouse.move(1200, 220, { steps: 100 });
  await page.waitForTimeout(1500);
  await context.close();
  await video.saveAs('artifacts/prompt-brio-ambient.webm');
} finally {
  await browser.close();
}
console.log('Pointer-driven tonal wash recording and endpoint screenshots saved in artifacts/.');
