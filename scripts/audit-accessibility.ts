import { chromium, type Page } from '@playwright/test';
import { publicRoutes } from '../apps/web/src/content';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, writeFile } from 'node:fs/promises';

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1100 },
  reducedMotion: 'reduce',
});
const checks: unknown[] = [];
let violations = 0;
async function audit(page: Page, name: string) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  violations += result.violations.reduce((sum, item) => sum + item.nodes.length, 0);
  checks.push({
    name,
    url: page.url(),
    viewport: page.viewportSize(),
    violations: result.violations.map((item) => ({
      id: item.id,
      impact: item.impact,
      help: item.help,
      helpUrl: item.helpUrl,
      nodes: item.nodes.map((node) => ({
        target: node.target,
        failureSummary: node.failureSummary,
      })),
    })),
    incomplete: result.incomplete.map((item) => ({
      id: item.id,
      help: item.help,
      nodes: item.nodes.map((node) => ({
        target: node.target,
        failureSummary: node.failureSummary,
      })),
    })),
  });
  console.log(
    `${name}: ${result.violations.length} rules with violations, ${result.incomplete.length} rules requiring manual review.`,
  );
}
try {
  for (const path of [...publicRoutes, '/workspace']) {
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:5173${path}`);
    await audit(page, `Desktop ${path}`);
    await page.close();
  }
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:5173/workspace');
  await page.getByRole('button', { name: 'Give it a little brio' }).click();
  await page.getByRole('region', { name: 'Review result' }).waitFor();
  await audit(page, 'Review result');
  await page.getByRole('button', { name: 'Save prompt on this device' }).click();
  await page.getByRole('tab', { name: /Saved/ }).click();
  await audit(page, 'Saved prompt');
  await page.getByRole('tab', { name: 'Preferences' }).click();
  await audit(page, 'Preferences');
  await page.goto('http://127.0.0.1:5173');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await audit(page, 'Account dialog');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 320, height: 900 });
  await audit(page, 'Mobile 320px homepage');
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await audit(page, 'Mobile navigation');
  await page.goto('http://127.0.0.1:5173/workspace');
  await audit(page, 'Mobile 320px workspace');
} finally {
  await browser.close();
}
await mkdir('artifacts', { recursive: true });
await writeFile(
  'artifacts/accessibility-after.json',
  JSON.stringify(
    {
      date: '2026-12-23',
      standard: 'Automated WCAG 2.2 A/AA rule checks; not a conformance certification',
      checks,
    },
    null,
    2,
  ) + '\n',
);
if (violations) {
  console.error(`${violations} failing element/rule instances require fixes.`);
  process.exitCode = 1;
}
