import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  recordVideo: {
    dir: '/private/tmp/brio-companion-recording',
    size: { width: 1440, height: 1000 },
  },
});
try {
  const page = await context.newPage();
  const video = page.video()!;
  await page.goto('http://127.0.0.1:5173/why-brio');
  await page.locator('.manifesto').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2800);
  const button = page.locator('.manifesto-art .companion-button');
  await button.hover();
  await page.waitForTimeout(800);
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * 0.8, bounds.y + bounds.height * 0.35, {
    steps: 20,
  });
  await page.waitForTimeout(700);
  await page.locator('.manifesto').screenshot({ path: 'artifacts/prompt-brio-companion.png' });
  await button.click();
  await page.waitForTimeout(900);
  await page.mouse.move(bounds.x + bounds.width * 0.2, bounds.y + bounds.height * 0.7, {
    steps: 20,
  });
  await page.waitForTimeout(700);
  await page.mouse.move(0, 0, { steps: 20 });
  await page.waitForTimeout(700);
  await button.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(800);
  await page.keyboard.press('Space');
  await page.waitForTimeout(800);
  await page.locator('.brio-companion-compact .companion-button').hover();
  await page.waitForTimeout(1000);
  await context.close();
  await video.saveAs('artifacts/prompt-brio-companion.webm');
} finally {
  await browser.close();
}
console.log('Interactive companion recording and banner screenshot saved in artifacts/.');
