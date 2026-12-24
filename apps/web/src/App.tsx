import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck, X } from 'lucide-react';
import { BrioMark } from '../../../packages/ui/Brand';
import { Workspace } from '../../../packages/ui/Workspace';
import { HeroDemo } from './HeroDemo';
import { TokenValue } from './TokenValue';
import { WhySection } from './PageSections';
import { AmbientBackdrop } from './AmbientBackdrop';
import { Nav, Footer } from './SiteChrome';
import { MarketingPage, HomeExplore } from './MarketingPages';
import { pageMeta, marketingRoutes } from './content';
import { usePageMotion } from './page-motion';

const localStore = {
  async load() {
    return JSON.parse(localStorage.getItem('brio-workspace') || '{}');
  },
  async save(data: object) {
    const previous = await this.load();
    localStorage.setItem('brio-workspace', JSON.stringify({ ...previous, ...data }));
  },
};

function AccountDialog({ close }: { close: () => void }) {
  const dialog = useRef<HTMLElement>(null);
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const background = document.querySelector<HTMLElement>('[data-page-content]');
    const wasInert = background?.inert || false;
    const previousOverflow = document.body.style.overflow;
    if (background) background.inert = true;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const listener = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'Tab') {
        const items = Array.from(
          dialog.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]') || [],
        );
        const first = items[0],
          last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', listener);
    return () => {
      document.removeEventListener('keydown', listener);
      if (background) background.inert = wasInert;
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [close]);
  return (
    <div className="modal-backdrop" onClick={close}>
      <section
        ref={dialog}
        className="account-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="icon-button modal-close"
          aria-label="Close account dialog"
          onClick={close}
        >
          <X size={20} />
        </button>
        <BrioMark className="account-spark" />
        <span className="eyebrow">A little more possibility</span>
        <h2 id="account-title">
          Good to see
          <br />
          your next idea.
        </h2>
        <p>One account for your reviews, preferences, and future plan.</p>
        <button className="button button-outline google-button" disabled>
          <span className="google-letter">G</span>Continue with Google
        </button>
        <div className="account-status">
          <span className="status-dot" />
          <p>
            Sign-in and subscriptions are being connected. No account or payment is needed for the
            sample preview.
          </p>
        </div>
        <a className="button button-primary" href="/workspace">
          Explore the preview
          <ArrowRight size={16} />
        </a>
        <p className="account-fine">No pretend sign-ins. No surprise charges.</p>
      </section>
    </div>
  );
}

function Landing({ account }: { account: () => void }) {
  return (
    <div className="home-landing">
      <AmbientBackdrop />
      <Nav account={account} />
      <main id="main-content" tabIndex={-1}>
        <section className="hero page-width">
          <div className="hero-copy">
            <div className="launch-label">
              <span className="status-dot" />A thoughtful prompt companion
              <span className="label-line" />
            </div>
            <h1>
              <span className="hero-opening">
                Good ideas. <br className="hero-first-break" />
                Better asks.
              </span>
              <br />
              <span className="hero-italic">A little brio.</span>
            </h1>
            <p className="hero-description">
              A clearer prompt can mean fewer retries, less wasted output, and a better use of your
              AI budget.
            </p>
            <div className="hero-actions">
              <a className="button button-primary button-large" href="/workspace">
                Try Brio
                <ArrowRight size={18} />
              </a>
              <a className="hero-secondary" href="/how-it-works">
                How it works
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
            <div className="hero-fine">
              <Check size={13} />
              <span>Free sample preview. No sign-up.</span>
            </div>
          </div>
          <div className="hero-art">
            <HeroDemo />
          </div>
        </section>

        <section className="platform-band">
          <div className="page-width platform-inner">
            <span>Made for the way you think</span>
            <a className="platform-name" href="/for/chatgpt">
              <span className="platform-mark">
                <img
                  className="platform-logo chatgpt-logo"
                  src="/platform-logos/chatgpt.svg"
                  alt=""
                  width="32"
                  height="32"
                />
              </span>
              ChatGPT
            </a>
            <a className="platform-name" href="/for/claude">
              <span className="platform-mark">
                <img
                  className="platform-logo claude-logo"
                  src="/platform-logos/claude.svg"
                  alt=""
                  width="28"
                  height="28"
                />
              </span>
              Claude
            </a>
            <a className="platform-name" href="/for/gemini">
              <span className="platform-mark">
                <img
                  className="platform-logo gemini-logo"
                  src="/platform-logos/gemini.png"
                  alt=""
                  width="32"
                  height="32"
                />
              </span>
              Gemini
            </a>
            <a className="platform-name" href="/for/perplexity">
              <span className="platform-mark">
                <img
                  className="platform-logo perplexity-logo"
                  src="/platform-logos/perplexity.svg"
                  alt=""
                  width="44"
                  height="46"
                />
              </span>
              Perplexity
            </a>
          </div>
          <p>Browser integrations in development. Compatibility testing is underway.</p>
        </section>

        <TokenValue />
        <WhySection />
        <HomeExplore />
        <section className="closing-section">
          <div className="page-width">
            <span className="eyebrow">Your next good idea is waiting</span>
            <h2>
              Let’s give it
              <br />
              <em>a little brio.</em>
              <BrioMark />
            </h2>
            <a className="button button-primary button-large" href="/workspace">
              Find your brio
              <ArrowRight size={18} />
            </a>
            <p>Start with a sample. See what clicks.</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function ExtensionPage({ account }: { account: () => void }) {
  return (
    <>
      <Nav account={account} />
      <main id="main-content" tabIndex={-1} className="info-page page-width">
        <span className="eyebrow">Your browser. A little more Brio.</span>
        <h1>
          Meet your
          <br />
          <em>new sidekick.</em>
        </h1>
        <p className="info-lead">
          The development extension is ready to load locally. It is not yet published in the Chrome
          Web Store.
        </p>
        <div className="install-layout">
          <div>
            <h2>Try it on your computer.</h2>
            <ol className="install-steps">
              <li>
                <strong>Build the development extension.</strong>
                <p>
                  In the repository, run <code>npm install</code> and{' '}
                  <code>npm run build:extension</code>.
                </p>
              </li>
              <li>
                <strong>Open Chrome’s extensions page.</strong>
                <p>
                  Go to <code>chrome://extensions</code> and enable Developer mode.
                </p>
              </li>
              <li>
                <strong>Choose “Load unpacked”.</strong>
                <p>
                  Select the <code>dist/extension</code> folder. Pin Prompt Brio in your toolbar.
                </p>
              </li>
              <li>
                <strong>Start the local services.</strong>
                <p>
                  Run <code>npm run dev</code>. Open a supported chat site, type a draft, and click
                  the Brio button.
                </p>
              </li>
            </ol>
          </div>
          <aside className="install-aside">
            <BrioMark />
            <h3>
              A real interface.
              <br />
              An honest preview.
            </h3>
            <p>
              Capture a draft, explore sample reviews, save a prompt locally, and set your
              preferences.
            </p>
            <p>Live AI, sign-in, and subscriptions need service connections before they work.</p>
            <a className="button button-primary" href="/workspace">
              Try the web preview
              <ArrowRight size={15} />
            </a>
          </aside>
        </div>
      </main>
      <Footer />
    </>
  );
}

function PolicyPage({ type, account }: { type: 'privacy' | 'terms'; account: () => void }) {
  return (
    <>
      <Nav account={account} />
      <main id="main-content" tabIndex={-1} className="info-page policy-page page-width">
        <span className="eyebrow">Development preview</span>
        <h1>{type === 'privacy' ? 'Your ideas.\nYour choice.' : 'A little context.'}</h1>
        {type === 'privacy' ? (
          <>
            <p className="info-lead">
              These notes describe this local development build. A publisher-approved policy is
              needed before a public launch.
            </p>
            <h2>What the preview does</h2>
            <p>
              Prepared sample reviews do not call an AI provider. The extension reads the current
              chat draft only when you ask it to. It does not read conversation history. Captured
              drafts are held in extension session storage.
            </p>
            <h2>What you choose to keep</h2>
            <p>
              Saved prompts and preferences are stored on this device when you save them. You can
              delete saved prompts and reset preferences in the workspace.
            </p>
            <h2>Future live reviews</h2>
            <p>
              Live reviews require configured account and AI services. The submitted draft and any
              preferences you include will be sent to the review service and its AI provider. The
              scaffold does not store raw prompts in its database. Provider policies and final
              retention, account-deletion, and support arrangements must be confirmed before launch.
            </p>
          </>
        ) : (
          <>
            <p className="info-lead">
              Prompt Brio is an unfinished development preview. This page is a product-status
              notice, not finalized commercial terms.
            </p>
            <h2>What is available</h2>
            <p>
              The preview shows illustrative reviews and local browser features. It does not offer a
              paid subscription or a promise of compatibility with every version of a third-party
              website.
            </p>
            <h2>Your judgment stays essential</h2>
            <p>
              Review suggestions before using them. Better wording cannot guarantee correct AI
              output or measured usage savings. Prompt Brio does not automatically send your
              request.
            </p>
            <h2>Before public launch</h2>
            <p>
              Publisher identity, support, commercial terms, billing and cancellation policies, and
              service availability will need to be finalized before accounts or payments open.
            </p>
          </>
        )}
        <a className="text-link" href="/">
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Brio
        </a>
      </main>
      <Footer />
    </>
  );
}

export function App({ pathname }: { pathname?: string } = {}) {
  usePageMotion();
  const path =
    pathname ||
    (typeof window === 'undefined' ? '/' : window.location.pathname.replace(/\/$/, '') || '/');
  const [account, setAccount] = useState(path === '/account');
  useEffect(() => {
    const meta = pageMeta(path);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  }, [path]);
  return (
    <>
      <div data-page-content>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        {path === '/workspace' ? (
          <div className="workspace-page">
            <aside className="workspace-side">
              <a href="/" className="back-home">
                ← Back to Brio
              </a>
              <BrioMark />
              <h2>
                Big thought?
                <br />
                Little nudge.
              </h2>
              <p>Try a prepared example, save a favorite, or explore your voice preferences.</p>
              <a className="text-link" href="/extension">
                Load the local extension
                <ArrowRight size={15} />
              </a>
              <span className="side-note">Same idea. A clearer way to ask.</span>
            </aside>
            <main id="main-content" tabIndex={-1} className="workspace-main">
              <Workspace
                apiBase={import.meta.env.VITE_API_ORIGIN || ''}
                storage={localStore}
                onAccount={() => setAccount(true)}
              />
            </main>
          </div>
        ) : marketingRoutes.includes(path) ? (
          <MarketingPage path={path} account={() => setAccount(true)} />
        ) : path === '/extension' ? (
          <ExtensionPage account={() => setAccount(true)} />
        ) : path === '/privacy' || path === '/terms' ? (
          <PolicyPage
            type={path.slice(1) as 'privacy' | 'terms'}
            account={() => setAccount(true)}
          />
        ) : path === '/' || path === '/account' ? (
          <Landing account={() => setAccount(true)} />
        ) : (
          <>
            <Nav account={() => setAccount(true)} />
            <main id="main-content" tabIndex={-1} className="info-page page-width">
              <span className="eyebrow">A small detour</span>
              <h1>That page wandered off.</h1>
              <p>Find a prompt guide, explore the integrations, or head back to Brio.</p>
              <a className="button button-primary" href="/">
                Back to Brio
              </a>
            </main>
            <Footer />
          </>
        )}
      </div>
      {account && <AccountDialog close={() => setAccount(false)} />}
    </>
  );
}
