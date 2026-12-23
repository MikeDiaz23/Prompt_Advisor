import { useLayoutEffect } from 'react';

// Content units animate as a whole. Never sequence the controls or live output
// inside a workspace/demo, or individual words inside a paragraph.
const units = [
  '.site-header',
  '.site-footer',
  '.hero-art',
  '.workspace-main',
  '.workspace-side',
  '.section-top',
  '.editorial-card',
  '.integration-card',
  '.plan-card',
  '.worked-example',
  '.editorial-note',
  '.editorial-next',
  '.manifesto-art',
  '.install-aside',
  '.steps-grid > article',
  '.advice-grid > article',
  '.faq-list > article',
  '.install-steps > li',
  '.platform-name',
  '.hero-actions',
  '.editorial-actions',
  '.launch-label',
  '.hero-fine',
  '.hand-note',
  '.eyebrow',
  '[data-motion-unit]',
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'blockquote',
  'ul',
  'ol',
  'form',
  'table',
  'figure',
  'a',
  'button',
  'input',
  'textarea',
  'select',
].join(',');
const ignored =
  'script, style, svg, [hidden], [aria-hidden="true"], .skip-link, [data-motion-skip]';

export function installPageMotion(page: HTMLElement) {
  const html = document.documentElement;
  const previous = html.dataset.motion;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (typeof window.IntersectionObserver !== 'function') {
    delete html.dataset.motion;
    return () => {};
  }
  const targets = new Set<HTMLElement>();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  let disposed = false;
  let reduced = media.matches;
  const settle = (element: HTMLElement) => {
    element.dataset.reveal = 'settled';
    element.style.removeProperty('--reveal-delay');
    observer.unobserve(element);
  };
  const reveal = (elements: HTMLElement[], immediately = false) => {
    elements.forEach((element, index) => {
      if (element.dataset.reveal !== 'pending') return;
      observer.unobserve(element);
      if (immediately || reduced) {
        settle(element);
        return;
      }
      const delay = Math.min(index, 4) * 75;
      element.style.setProperty('--reveal-delay', `${delay}ms`);
      element.dataset.reveal = 'entering';
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!disposed) settle(element);
      }, delay + 850);
      timers.add(timer);
    });
  };
  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
      reveal(entering);
    },
    { threshold: 0, rootMargin: '0px 0px -24px 0px' },
  );

  const booting = previous === 'boot';
  const collect = (element: HTMLElement, initial: boolean) => {
    if (
      element.matches(ignored) ||
      element.parentElement?.closest('[data-reveal], [data-motion-skip]')
    )
      return;
    if (element.matches(units)) {
      if (targets.has(element)) return;
      targets.add(element);
      const rect = element.getBoundingClientRect();
      // A slow/blocked app must not hide content that was already painted by the
      // fail-open bootstrap. Content above a restored scroll position stays read.
      const alreadyRead = rect.bottom <= 0;
      const alreadyPainted = initial && !booting && rect.top < innerHeight && rect.bottom > 0;
      if (reduced || alreadyRead || alreadyPainted) settle(element);
      else {
        element.dataset.reveal = 'pending';
        observer.observe(element);
      }
      return;
    }
    for (const child of element.children) if (child instanceof HTMLElement) collect(child, initial);
  };
  collect(page, true);
  html.dataset.motion = reduced ? 'off' : 'ready';
  // Existing elements are intentionally not rescanned on text updates. New
  // sections/cards inherit the same treatment without page-by-page opt-in.
  const additions = new MutationObserver((records) => {
    for (const record of records)
      for (const node of record.addedNodes) if (node instanceof HTMLElement) collect(node, false);
  });
  additions.observe(page, { childList: true, subtree: true });

  const showAll = () => {
    for (const element of targets) settle(element);
  };
  const focus = (event: FocusEvent) => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest<HTMLElement>('[data-reveal]');
    if (target) settle(target);
    // Once someone starts interacting, current-screen content should be fully
    // readable immediately. Later sections can still enter as they scroll.
    for (const element of targets) {
      const rect = element.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) settle(element);
    }
  };
  const find = (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') showAll();
  };
  const hash = () => {
    let id: string;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    for (const element of targets)
      if (target.contains(element) || element.contains(target)) settle(element);
  };
  const preference = () => {
    reduced = media.matches;
    if (reduced) {
      showAll();
      html.dataset.motion = 'off';
    } else html.dataset.motion = 'ready';
  };
  document.addEventListener('focusin', focus);
  document.addEventListener('keydown', find);
  window.addEventListener('hashchange', hash);
  window.addEventListener('beforeprint', showAll);
  media.addEventListener('change', preference);
  hash();
  if (document.activeElement instanceof HTMLElement && page.contains(document.activeElement)) {
    focus({ target: document.activeElement } as unknown as FocusEvent);
  }
  return () => {
    disposed = true;
    observer.disconnect();
    additions.disconnect();
    for (const timer of timers) clearTimeout(timer);
    document.removeEventListener('focusin', focus);
    document.removeEventListener('keydown', find);
    window.removeEventListener('hashchange', hash);
    window.removeEventListener('beforeprint', showAll);
    media.removeEventListener('change', preference);
    for (const element of targets) {
      delete element.dataset.reveal;
      element.style.removeProperty('--reveal-delay');
    }
    if (previous) html.dataset.motion = previous;
    else delete html.dataset.motion;
  };
}

export function usePageMotion() {
  useLayoutEffect(() => {
    const page = document.querySelector<HTMLElement>('[data-page-content]');
    if (!page) return;
    let disposed = false;
    let initialized = false;
    let cleanup: (() => void) | undefined;
    const initialize = () => {
      if (disposed || initialized) return;
      initialized = true;
      clearTimeout(fallback);
      try {
        cleanup = installPageMotion(page);
      } catch {
        delete document.documentElement.dataset.motion;
      }
    };
    // Start the entrance with the actual type metrics. A bounded wait preserves
    // the readable fallback when fonts are unavailable or the network is slow.
    const fallback = setTimeout(initialize, 900);
    Promise.all([
      document.fonts.load('400 16px "DM Sans Variable"'),
      document.fonts.load('400 48px "Instrument Serif"'),
      document.fonts.load('italic 400 48px "Instrument Serif"'),
    ]).then(initialize, initialize);
    return () => {
      disposed = true;
      clearTimeout(fallback);
      cleanup?.();
    };
  }, []);
}
