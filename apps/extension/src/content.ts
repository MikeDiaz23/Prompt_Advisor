import { BRIO_MARK_SVG } from '../../../packages/ui/brand-mark';
import { findEditor, readEditor, replaceEditor, siteForUrl } from './adapters';

const site = siteForUrl(location.href);
const MAX_PROMPT = 12000;

if (site && !document.querySelector('prompt-brio-launcher')) {
  const host = document.createElement('prompt-brio-launcher');
  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent =
    ':host{all:initial;position:fixed;right:24px;bottom:22px;z-index:2147483000}button{font:1rem/1.5 Arial,sans-serif;min-height:44px;color:#fbf7ef;background:#292e29;border:1px solid #565e4e;box-shadow:0 3px 14px #0002;border-radius:24px;padding:11px 15px;display:flex;align-items:center;gap:8px;cursor:pointer}button:hover{background:#414b3c}button:focus-visible{outline:3px solid #873721;outline-offset:3px}.brio-mark{width:24px;height:24px;display:block;flex-shrink:0;--brio-ink:#e9dce6}.brio-mark svg{display:block;width:100%;height:100%}.notice{font:1rem/1.5 Arial,sans-serif;background:#fbf7ef;color:#59644d;box-shadow:0 2px 12px #0001;border:1px solid #dcded0;padding:10px;border-radius:6px;max-width:230px;margin-bottom:9px;display:none}.notice.visible{display:block}';
  const notice = document.createElement('div');
  notice.className = 'notice';
  notice.setAttribute('role', 'status');
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'A little brio: review your current draft with Prompt Brio');
  const mark = document.createElement('span');
  mark.className = 'brio-mark';
  mark.innerHTML = BRIO_MARK_SVG;
  mark.setAttribute('aria-hidden', 'true');
  button.append(mark, document.createTextNode('A little brio'));
  shadow.append(style, notice, button);
  document.documentElement.append(host);
  button.addEventListener('click', () => {
    // The panel is opened by the background immediately, while the user gesture is active.
    const editor = findEditor(document, location.hostname);
    const prompt = editor ? readEditor(editor) : '';
    if (prompt.length > MAX_PROMPT) {
      notice.textContent = 'Keep the draft under 12,000 characters to review it.';
      notice.classList.add('visible');
      return;
    }
    chrome.runtime
      .sendMessage({ type: 'brio:open', prompt, site })
      .then((response) => {
        if (response?.error) {
          notice.textContent = response.error;
          notice.classList.add('visible');
        } else {
          notice.classList.remove('visible');
        }
      })
      .catch(() => {
        notice.textContent = 'Reload this page after reloading the extension, then try again.';
        notice.classList.add('visible');
      });
  });
  chrome.runtime.onMessage.addListener((message, _sender, reply) => {
    if (!message || !['brio:capture', 'brio:replace'].includes(message.type)) return;
    try {
      const editor = findEditor(document, location.hostname);
      if (!editor)
        throw new Error(
          'Brio could not identify one chat input. You can paste your draft into the panel instead.',
        );
      if (message.type === 'brio:capture') {
        const prompt = readEditor(editor);
        if (prompt.length > MAX_PROMPT) throw new Error('Keep the draft under 12,000 characters.');
        reply({ prompt, site });
      } else {
        if (
          typeof message.text !== 'string' ||
          message.text.length > 18000 ||
          typeof message.expected !== 'string'
        )
          throw new Error('Invalid revision.');
        replaceEditor(editor, message.text, message.expected);
        reply({ ok: true });
      }
    } catch (error) {
      reply({ error: error instanceof Error ? error.message : 'The chat input is unavailable.' });
    }
  });
}
