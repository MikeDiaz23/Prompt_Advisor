import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
import { publicRoutes } from '../apps/web/src/content';
import { findLayoutIssues } from './layout-checks';
const browser = await chromium.launch();
const page = await browser.newPage({ reducedMotion: 'reduce' });
const checks: unknown[] = [];
let failures = 0;
try {
  for (const width of [320, 360, 390, 480, 620, 700, 768, 900, 960, 1024, 1120, 1280, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [...publicRoutes, '/workspace']) {
      await page.goto('http://127.0.0.1:5173' + route);
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(findLayoutIssues);
      checks.push({ route, width, issues });
      failures += issues.length;
      if (issues.length) console.log(route, width, JSON.stringify(issues));
    }
  }
  await page.setViewportSize({ width: 1280, height: 1000 });
  for (const route of [...publicRoutes, '/workspace']) {
    await page.goto('http://127.0.0.1:5173' + route);
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content:
        'html{font-size:200%!important}*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}',
    });
    const issues = await page.evaluate(findLayoutIssues);
    checks.push({ route, width: 1280, textSize: '200% with increased spacing', issues });
    failures += issues.length;
    if (issues.length) console.log(route, 'enlarged', JSON.stringify(issues));
  }
} finally {
  await browser.close();
}
await mkdir('artifacts', { recursive: true });
await writeFile(
  'artifacts/layout-audit.json',
  JSON.stringify({ date: '2026-12-23', checks }, null, 2) + '\n',
);
console.log(`${checks.length} page/viewport checks; ${failures} overflow findings.`);
if (failures) process.exitCode = 1;
