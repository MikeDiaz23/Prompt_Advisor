import { siteForUrl } from './adapters';

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.type !== 'brio:open') return;
  const tabId = sender.tab?.id;
  if (
    typeof tabId !== 'number' ||
    !sender.url ||
    !siteForUrl(sender.url) ||
    typeof message.prompt !== 'string' ||
    message.prompt.length > 12000
  ) {
    reply({ error: 'This page is not supported.' });
    return;
  }
  // Do not await storage before open(): Chrome requires an active user gesture.
  const open = chrome.sidePanel.open({ tabId });
  Promise.all([
    open,
    chrome.storage.session.set({
      [`draft:${tabId}`]: {
        prompt: message.prompt,
        site: siteForUrl(sender.url),
        capturedAt: Date.now(),
      },
    }),
  ])
    .then(() => reply({ ok: true }))
    .catch(() => reply({ error: 'Open Prompt Brio from the toolbar, then choose Get draft.' }));
  return true;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  chrome.storage.session.remove(`draft:${tabId}`).catch(() => {});
});
