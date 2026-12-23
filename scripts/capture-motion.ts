import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: { dir: '/private/tmp/brio-page-motion', size: { width: 1440, height: 1000 } },
});
try {
  const page = await context.newPage();
  const video = page.video()!;
  await page.goto('http://127.0.0.1:5173');
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.scrollTo({ top: 900, behavior: 'smooth' }));
  await page.waitForTimeout(2500);
  await page.evaluate(() =>
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }),
  );
  await page.waitForTimeout(2500);
  await page.goto('http://127.0.0.1:5173/integrations');
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'smooth' }));
  await page.waitForTimeout(2500);
  await page.goto('http://127.0.0.1:5173/for/claude');
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.scrollTo({ top: 950, behavior: 'smooth' }));
  await page.waitForTimeout(2500);
  await context.close();
  await video.saveAs('artifacts/prompt-brio-page-motion.webm');
} finally {
  await browser.close();
}
console.log('Page entrances and scroll reveals recorded in artifacts/prompt-brio-page-motion.webm');
