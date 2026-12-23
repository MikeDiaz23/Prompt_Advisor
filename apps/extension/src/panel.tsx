import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Workspace } from '../../../packages/ui/Workspace';
import { type sites } from '../../../packages/core/review';
import { siteForUrl } from './adapters';
import '../../../packages/ui/styles.css';
import '../../../packages/ui/accessibility.css';

declare const BRIO_API_ORIGIN: string;
declare const BRIO_WEBSITE_ORIGIN: string;

const storage = {
  async load() {
    return (await chrome.storage.local.get('brio-workspace'))['brio-workspace'] || {};
  },
  async save(data: object) {
    const previous = await this.load();
    await chrome.storage.local.set({ 'brio-workspace': { ...previous, ...data } });
  },
};
type Draft = { prompt: string; site: (typeof sites)[number] };
function isDraft(value: unknown): value is Draft {
  if (!value || typeof value !== 'object') return false;
  const draft = value as Partial<Draft>;
  return (
    typeof draft.prompt === 'string' &&
    draft.prompt.length <= 12000 &&
    ['ChatGPT', 'Claude', 'Gemini', 'Perplexity'].includes(draft.site || '')
  );
}

function Panel() {
  const [tabId, setTabId] = useState<number>();
  const [draft, setDraft] = useState<Draft>({ prompt: '', site: 'ChatGPT' });
  const [applied, setApplied] = useState<{ text: string; original: string; tabId: number }>();
  const [generation, setGeneration] = useState(0);
  useEffect(() => {
    async function refresh() {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setTabId(tab?.id);
      setApplied(undefined);
      setGeneration((value) => value + 1);
      if (tab?.id === undefined) {
        setDraft({ prompt: '', site: 'ChatGPT' });
        return;
      }
      const cached = (await chrome.storage.session.get(`draft:${tab.id}`))[`draft:${tab.id}`];
      setDraft(
        isDraft(cached)
          ? cached
          : { prompt: '', site: tab.url ? siteForUrl(tab.url) || 'ChatGPT' : 'ChatGPT' },
      );
    }
    refresh().catch(() => {});
    const activate = () => {
      refresh().catch(() => {});
    };
    const changed = (changes: Record<string, chrome.storage.StorageChange>, area: string) => {
      const captured = tabId === undefined ? undefined : changes[`draft:${tabId}`]?.newValue;
      if (area === 'session' && isDraft(captured)) {
        setDraft(captured);
        setApplied(undefined);
        setGeneration((value) => value + 1);
      }
    };
    chrome.tabs.onActivated.addListener(activate);
    chrome.storage.onChanged.addListener(changed);
    return () => {
      chrome.tabs.onActivated.removeListener(activate);
      chrome.storage.onChanged.removeListener(changed);
    };
  }, [tabId]);

  async function currentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id === undefined || tab.id !== tabId)
      throw new Error('The active tab changed. Capture its draft again.');
    return tab.id;
  }
  async function capture() {
    const id = await currentTab();
    const response = await chrome.tabs.sendMessage(id, { type: 'brio:capture' }).catch(() => {
      throw new Error(
        'Open a supported chat website and reload it after loading the extension. You can also paste a draft here.',
      );
    });
    if (response.error) throw new Error(response.error);
    await chrome.storage.session.set({ [`draft:${id}`]: response });
  }
  async function apply(text: string) {
    const id = await currentTab();
    if (!draft.prompt) throw new Error('Capture your chat draft before applying a revision.');
    const response = await chrome.tabs.sendMessage(id, {
      type: 'brio:replace',
      text,
      expected: draft.prompt,
    });
    if (response.error) throw new Error(response.error);
    setApplied({ text, original: draft.prompt, tabId: id });
  }
  async function undo() {
    const id = await currentTab();
    if (!applied || id !== applied.tabId)
      throw new Error('The original draft is not available in this tab.');
    const response = await chrome.tabs.sendMessage(id, {
      type: 'brio:replace',
      text: applied.original,
      expected: applied.text,
    });
    if (response.error) throw new Error(response.error);
    setApplied(undefined);
  }
  return (
    <main id="main-content">
      <Workspace
        key={`${tabId}:${generation}`}
        extension
        homeUrl={BRIO_WEBSITE_ORIGIN}
        initialPrompt={draft.prompt}
        initialSite={draft.site}
        apiBase={BRIO_API_ORIGIN}
        storage={storage}
        onCapture={capture}
        onApply={apply}
        onUndo={undo}
        onAccount={() => chrome.tabs.create({ url: `${BRIO_WEBSITE_ORIGIN}/account` })}
      />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Panel />);
