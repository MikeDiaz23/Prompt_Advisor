import type { sites } from '../../../packages/core/review';
export type Site = (typeof sites)[number];

const definitions: Record<string, { site: Site; selectors: string[] }> = {
  'chatgpt.com': {
    site: 'ChatGPT',
    selectors: ['#prompt-textarea', 'textarea[data-testid="prompt-textarea"]'],
  },
  'claude.ai': {
    site: 'Claude',
    selectors: [
      '[data-testid="chat-input"][contenteditable="true"]',
      '.ProseMirror[contenteditable="true"]',
      '[role="textbox"][contenteditable="true"]',
    ],
  },
  'gemini.google.com': {
    site: 'Gemini',
    selectors: [
      'rich-textarea [contenteditable="true"]',
      '[role="textbox"][contenteditable="true"]',
    ],
  },
  'www.perplexity.ai': {
    site: 'Perplexity',
    selectors: ['#ask-input', 'textarea[placeholder]', '[role="textbox"][contenteditable="true"]'],
  },
  'perplexity.ai': {
    site: 'Perplexity',
    selectors: ['#ask-input', 'textarea[placeholder]', '[role="textbox"][contenteditable="true"]'],
  },
};

export function siteForUrl(url: string): Site | undefined {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? definitions[parsed.hostname]?.site : undefined;
  } catch {
    return undefined;
  }
}

export function findEditor(document: Document, hostname: string): HTMLElement | undefined {
  const definition = definitions[hostname];
  if (!definition) return undefined;
  for (const selector of definition.selectors) {
    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    const visible = elements.filter(
      (element) =>
        element.getBoundingClientRect().width > 0 &&
        element.getBoundingClientRect().height > 0 &&
        element.getAttribute('aria-hidden') !== 'true' &&
        !element.closest('[inert]'),
    );
    // Multiple matching fields can be ambiguous. Never pick a random editor.
    if (visible.length === 1) return visible[0];
  }
  return undefined;
}

export function readEditor(editor: HTMLElement): string {
  return editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement
    ? editor.value
    : editor.innerText;
}

export function replaceEditor(editor: HTMLElement, text: string, expected: string) {
  if (readEditor(editor) !== expected)
    throw new Error(
      'Your chat draft changed. Capture it again so Brio does not overwrite your newer words.',
    );
  editor.focus();
  if (editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement) {
    const prototype =
      editor instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototype, 'value')!.set!.call(editor, text);
    editor.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }),
    );
  } else {
    const selection = editor.ownerDocument.getSelection();
    const range = editor.ownerDocument.createRange();
    range.selectNodeContents(editor);
    selection?.removeAllRanges();
    selection?.addRange(range);
    // insertText cooperates with common controlled contenteditable editors and undo stacks.
    if (!editor.ownerDocument.execCommand('insertText', false, text)) {
      editor.innerText = text;
      editor.dispatchEvent(
        new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }),
      );
    }
  }
  if (readEditor(editor).replace(/\r\n/g, '\n') !== text.replace(/\r\n/g, '\n'))
    throw new Error('The chat editor did not accept the change. Copy the revision instead.');
}
