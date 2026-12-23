import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
  });
  await page.goto('http://127.0.0.1:5173');
  await page.getByRole('heading', { level: 1 }).waitFor();
  await page.screenshot({ path: 'artifacts/prompt-brio-website.png', fullPage: true });
  await page.screenshot({ path: 'artifacts/prompt-brio-hero.png' });
  for (const [route, name] of [
    ['/integrations', 'integrations'],
    ['/why-brio', 'why-brio'],
    ['/for/claude', 'claude-landing'],
    ['/guides/write-better-ai-prompts', 'guide'],
    ['/guides/reduce-ai-token-costs', 'token-cost-guide'],
    ['/pricing', 'pricing'],
  ]) {
    await page.goto('http://127.0.0.1:5173' + route);
    await page.screenshot({ path: `artifacts/prompt-brio-${name}.png`, fullPage: true });
  }
  await page.goto('http://127.0.0.1:5173/workspace');
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await page.getByRole('region', { name: 'Review result' }).waitFor();
  await page.screenshot({ path: 'artifacts/prompt-brio-workspace.png', fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:5173');
  await page.screenshot({ path: 'artifacts/prompt-brio-mobile.png', fullPage: true });
} finally {
  await browser.close();
}

const extensionPath = path.resolve('dist/extension');
const extension = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless: true,
  viewport: { width: 390, height: 1000 },
  reducedMotion: 'reduce',
  args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
});
try {
  const worker = extension.serviceWorkers()[0] || (await extension.waitForEvent('serviceworker'));
  const panel = await extension.newPage();
  await panel.goto(`chrome-extension://${worker.url().split('/')[2]}/panel.html`);
  await panel.getByRole('button', { name: 'Launch an idea' }).click();
  await panel.getByRole('button', { name: 'Give it a little brio' }).click();
  await panel.getByRole('region', { name: 'Review result' }).waitFor();
  await panel.screenshot({ path: 'artifacts/prompt-brio-extension.png', fullPage: true });
} finally {
  await extension.close();
}
console.log(
  'Local website, workspace, mobile, and actual extension-panel screenshots saved in artifacts/.',
);
