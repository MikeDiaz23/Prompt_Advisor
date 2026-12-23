import { test, expect, chromium } from '@playwright/test';
import path from 'node:path';
import { findLayoutIssues } from '../../scripts/layout-checks';
import AxeBuilder from '@axe-core/playwright';

test('unpacked extension loads and captures only the requested draft', async () => {
  const extensionPath = path.resolve('dist/extension');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
  });
  try {
    const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
    const errors: string[] = [];
    await context.route('https://chatgpt.com/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<main><p id="private-history">Private historical message must not be captured.</p><textarea id="prompt-textarea" style="width:600px;height:100px">Draft for review only.</textarea><button id="send" onclick="document.body.dataset.sent=\'yes\'">Send</button></main>',
      }),
    );
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('https://chatgpt.com/');
    await expect(page.locator('prompt-brio-launcher')).toBeVisible();
    expect(await worker.evaluate(() => chrome.runtime.getManifest().name)).toBe(
      'Prompt Brio — development preview',
    );
    expect(await worker.evaluate(() => chrome.storage.session.get(null))).toEqual({});
    await page.locator('prompt-brio-launcher').click();
    await expect
      .poll(async () => {
        const data = await worker.evaluate(() => chrome.storage.session.get(null));
        return Object.values(data).map((value) => (value as { prompt?: string }).prompt);
      })
      .toContain('Draft for review only.');
    const data = await worker.evaluate(() => chrome.storage.session.get(null));
    expect(JSON.stringify(data)).not.toContain('Private historical');
    expect(await page.locator('body').getAttribute('data-sent')).toBeNull();
    const id = worker.url().split('/')[2];
    const panel = await context.newPage();
    await panel.goto(`chrome-extension://${id}/panel.html`);
    await panel.setViewportSize({ width: 320, height: 900 });
    expect(
      (
        await new AxeBuilder({ page: panel })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    expect(await panel.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await expect(panel.getByRole('button', { name: 'Give it a little brio' })).toBeVisible();
    await panel.getByRole('button', { name: 'Keep it simple' }).click();
    await panel.getByRole('button', { name: 'Give it a little brio' }).click();
    await expect(panel.getByRole('region', { name: 'Review result' })).toContainText(
      'Ready as written.',
    );
    expect(
      (
        await new AxeBuilder({ page: panel })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
    expect(await panel.evaluate(findLayoutIssues)).toEqual([]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test('extension applies and undoes a synthetic AI revision without sending', async () => {
  const extensionPath = path.resolve('dist/extension');
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${extensionPath}`, `--load-extension=${extensionPath}`],
  });
  try {
    const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
    await context.route('https://chatgpt.com/**', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<main><textarea id="prompt-textarea" style="width:600px;height:100px">My original draft.</textarea><button onclick="document.body.dataset.sent=\'yes\'">Send</button></main>',
      }),
    );
    // This mocked AI response tests UI mechanics only. No model or paid account is used.
    await context.route('http://127.0.0.1:4318/api/reviews', (route) =>
      route.fulfill({
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'revised',
          summary: 'Synthetic review for the editor test.',
          revisedPrompt: 'My revised draft.',
          changes: ['Synthetic fixture change.'],
          questions: [],
          source: 'ai',
          requestId: 'browser-fixture',
        }),
      }),
    );
    const chat = await context.newPage();
    await chat.goto('https://chatgpt.com/');
    await chat.locator('prompt-brio-launcher').click();
    await expect
      .poll(
        async () =>
          Object.keys(await worker.evaluate(() => chrome.storage.session.get(null))).length,
      )
      .toBe(1);
    const panel = await context.newPage();
    await panel.goto(`chrome-extension://${worker.url().split('/')[2]}/panel.html`);
    await chat.bringToFront();
    await expect(panel.getByLabel('Your draft')).toHaveValue('My original draft.');
    await panel.getByRole('button', { name: 'Give it a little brio' }).click();
    await panel.getByRole('button', { name: 'Use in ChatGPT' }).click();
    await expect(chat.locator('#prompt-textarea')).toHaveValue('My revised draft.');
    expect(await chat.locator('body').getAttribute('data-sent')).toBeNull();
    await panel.getByRole('button', { name: 'Undo', exact: true }).click();
    await expect(chat.locator('#prompt-textarea')).toHaveValue('My original draft.');
  } finally {
    await context.close();
  }
});
