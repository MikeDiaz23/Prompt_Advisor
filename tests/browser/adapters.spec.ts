import { test, expect } from '@playwright/test';
import { buildSync } from 'esbuild';

const bundled = buildSync({
  entryPoints: ['apps/extension/src/adapters.ts'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'BrioAdapters',
}).outputFiles[0].text;

for (const [host, markup] of [
  ['chatgpt.com', '<textarea id="prompt-textarea">Original draft.</textarea>'],
  ['claude.ai', '<div class="ProseMirror" contenteditable="true">Original draft.</div>'],
  [
    'gemini.google.com',
    '<rich-textarea><div role="textbox" contenteditable="true">Original draft.</div></rich-textarea>',
  ],
  ['www.perplexity.ai', '<textarea id="ask-input">Original draft.</textarea>'],
]) {
  test(`${host} adapter reads, replaces, and blocks stale edits on a synthetic page`, async ({
    page,
  }) => {
    await page.setContent(
      `<main>${markup}<button id="send" onclick="document.body.dataset.sent='yes'">Send</button></main>`,
    );
    await page.addScriptTag({ content: bundled });
    const result = await page.evaluate((host) => {
      const adapter = (
        window as unknown as {
          BrioAdapters: {
            findEditor: (doc: Document, host: string) => HTMLElement;
            readEditor: (editor: HTMLElement) => string;
            replaceEditor: (editor: HTMLElement, text: string, expected: string) => void;
          };
        }
      ).BrioAdapters;
      const editor = adapter.findEditor(document, host);
      const original = adapter.readEditor(editor);
      adapter.replaceEditor(editor, 'Revised draft.', original);
      const revised = adapter.readEditor(editor);
      let staleBlocked = false;
      try {
        adapter.replaceEditor(editor, 'Should not replace.', 'Original draft.');
      } catch {
        staleBlocked = true;
      }
      return {
        original,
        revised,
        staleBlocked,
        final: adapter.readEditor(editor),
        sent: document.body.dataset.sent,
      };
    }, host);
    expect(result).toEqual({
      original: 'Original draft.',
      revised: 'Revised draft.',
      staleBlocked: true,
      final: 'Revised draft.',
      sent: undefined,
    });
  });
}
