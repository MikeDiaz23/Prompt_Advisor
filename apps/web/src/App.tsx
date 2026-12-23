import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronDown,
  CircleHelp,
  Copy,
  Download,
  Feather,
  Globe2,
  Menu,
  MousePointer2,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  WandSparkles,
  X,
} from 'lucide-react';
import { Brand, Spark } from '../../../packages/ui/Brand';
import { Workspace } from '../../../packages/ui/Workspace';
import { samples } from '../../../packages/core/review';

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
        <Spark className="account-spark" />
        <span className="eyebrow">A LITTLE MORE POSSIBILITY</span>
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
        <a className="button button-dark" href="/workspace">
          Explore the preview
          <ArrowRight size={16} />
        </a>
        <p className="account-fine">No pretend sign-ins. No surprise charges.</p>
      </section>
    </div>
  );
}

function Nav({ account }: { account: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="site-nav">
        <Brand />
        <nav className={open ? 'nav-links nav-open' : 'nav-links'} aria-label="Main">
          <a href="/#how-it-works">How it works</a>
          <a href="/#made-for-you">Why Brio</a>
          <a href="/#plans">Plans</a>
        </nav>
        <div className="nav-actions">
          <button className="text-button sign-in" onClick={account}>
            Sign in
            <ArrowUpRight size={13} />
          </button>
          <a className="button button-dark nav-cta" href="/workspace">
            Find your brio
            <ArrowUpRight size={14} />
          </a>
          <button
            className="icon-button mobile-menu"
            aria-label="Toggle navigation"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

function HeroPreview() {
  const [active, setActive] = useState(0);
  const [show, setShow] = useState(true);
  const sample = samples[active];
  return (
    <div className="hero-preview">
      <div className="preview-titlebar">
        <span className="window-dots">
          <i />
          <i />
          <i />
        </span>
        <span>A LITTLE BRIO IN YOUR CHAT</span>
        <span className="tiny-lock">
          <ShieldCheck size={12} />
        </span>
      </div>
      <div className="preview-content">
        <div className="preview-chat-label">
          <span className="chat-mark">✳</span> Your next good idea <span>Sample preview</span>
        </div>
        <div className="preview-draft">{sample.prompt}</div>
        <div className="review-divider">
          <span />
          <button onClick={() => setShow(!show)}>
            <Sparkles size={13} /> {show ? 'A little brio, added' : 'Review this sample'}{' '}
            <ChevronDown size={12} />
          </button>
          <span />
        </div>
        {show && (
          <div className="mini-result">
            <div className="mini-result-heading">
              <Spark />
              <div>
                <strong>
                  {sample.review.status === 'ready'
                    ? 'Already a great ask.'
                    : sample.review.status === 'clarify'
                      ? 'Let’s find the right question.'
                      : 'Same idea. Clearer direction.'}
                </strong>
                <span>Your voice stays. The guesswork goes.</span>
              </div>
            </div>
            <p>
              {sample.review.revisedPrompt ||
                (sample.review.status === 'ready'
                  ? sample.prompt
                  : sample.review.questions.join('\n\n'))}
            </p>
            <div className="mini-result-footer">
              <span>
                <Check size={12} />{' '}
                {sample.review.status === 'clarify'
                  ? 'Only the questions that matter'
                  : 'Your intent, intact'}
              </span>
              <a href="/workspace">
                Try it yourself
                <ArrowUpRight size={12} />
              </a>
            </div>
          </div>
        )}
        <div className="preview-switcher">
          {['A little structure', 'A better question', 'Already enough'].map((label, index) => (
            <button
              key={label}
              onClick={() => {
                setActive(index);
                setShow(true);
              }}
              className={active === index ? 'active' : ''}
            >
              <span />
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="preview-sticker sticker-round">
        Your ideas.
        <br />
        <em>With oomph.</em>
        <Spark />
      </div>
    </div>
  );
}

function Landing({ account }: { account: () => void }) {
  const [faq, setFaq] = useState<number | null>(0);
  const faqs = [
    [
      'Is this another AI chatbot?',
      'Brio helps shape the request before you send it. You keep using the AI tools you already like. The extension’s review service will be separate from your chatbot subscription.',
    ],
    [
      'Will Brio rewrite everything I type?',
      'No. You choose when to review. A clear, sufficient request can stay exactly as it is. You decide whether to use a revision, and Brio never sends your chat automatically.',
    ],
    [
      'Can I try it right now?',
      'Yes. The website preview includes three prepared examples. You can also load the development extension locally. Live AI reviews, sign-in, and payments are not connected yet.',
    ],
    [
      'Does it work with my favorite AI?',
      'We’re building browser integrations for ChatGPT, Claude, Gemini, and Perplexity. They need individual testing as each site changes. Desktop apps and mobile browsers are outside this first version.',
    ],
    [
      'Will it save my conversations?',
      'This version does not read or save your conversation history. It captures the current draft when you request it. Saved prompts and preferences are stored on your device only when you choose to save them.',
    ],
  ];
  return (
    <>
      <Nav account={account} />
      <main>
        <section className="hero page-width">
          <div className="hero-copy">
            <div className="launch-label">
              <span className="status-dot" />A NEW LITTLE COMPANION FOR BIG IDEAS
              <span className="label-line" />
            </div>
            <h1>
              Good ideas.
              <br />
              Better asks.
              <br />
              <span className="hero-italic">A little brio.</span>
              <Spark className="hero-spark" />
            </h1>
            <p className="hero-description">
              You bring the thought. We help it land.
              <br />
              Clearer prompts for the AI tools you already love,
              <br className="desktop-break" /> without losing what makes them <em>you.</em>
            </p>
            <div className="hero-actions">
              <a className="button button-dark button-large" href="/workspace">
                Try a little brio
                <ArrowUpRight size={18} />
              </a>
              <a className="hero-secondary" href="#how-it-works">
                <span className="play-circle">
                  <Play size={12} fill="currentColor" />
                </span>
                See how it works
              </a>
            </div>
            <div className="hero-fine">
              <Check size={13} />
              Explore the sample preview. No sign-up needed.
            </div>
            <div className="hand-note">
              Less second-guessing.
              <br />
              More getting somewhere.
              <svg viewBox="0 0 70 40" aria-hidden="true">
                <path d="M2 5C45 0 63 10 57 33m-8-8 9 10 9-10" />
              </svg>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-dot-grid" />
            <div className="orbit-word">a thought, well put.</div>
            <HeroPreview />
            <div className="floating-note">
              <span>✦</span> A sidekick, not a scriptwriter.
            </div>
          </div>
        </section>

        <section className="platform-band">
          <div className="page-width platform-inner">
            <span>
              ONE LITTLE SPARK.
              <br />
              <strong>FOUR PLACES TO THINK.</strong>
            </span>
            <div className="platform-name">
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
            </div>
            <div className="platform-name">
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
            </div>
            <div className="platform-name">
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
            </div>
            <div className="platform-name">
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
            </div>
          </div>
          <p>Browser integrations in development. Compatibility testing is underway.</p>
        </section>

        <section className="how-section page-width" id="how-it-works">
          <div className="section-top">
            <div>
              <span className="eyebrow">THOUGHTFUL. NOT OVERTHOUGHT.</span>
              <h2>
                From “you know what I mean”
                <br />
                to <em>exactly what you mean.</em>
              </h2>
            </div>
            <p>
              No prompt-engineering degree.
              <br />
              Just your idea, with a clearer path.
            </p>
          </div>
          <div className="steps-grid">
            <article>
              <div className="step-number">
                01
                <span />
                <Feather size={24} />
              </div>
              <h3>Start with your thought.</h3>
              <p>
                A rough draft. A big question. That thing you can’t quite put into words. Start
                wherever you are.
              </p>
              <div className="step-example">
                “Help me shape this launch email…”
                <span className="typing-cursor" />
              </div>
            </article>
            <article>
              <div className="step-number">
                02
                <span />
                <Sparkles size={24} />
              </div>
              <h3>Add a little brio.</h3>
              <p>
                Ask for a review. Brio spots the meaningful gaps, keeps your voice, and leaves
                good-enough alone.
              </p>
              <div className="step-tags">
                <span>
                  <Check size={12} />
                  Your intent
                </span>
                <span>
                  <Check size={12} />
                  Your voice
                </span>
              </div>
            </article>
            <article>
              <div className="step-number">
                03
                <span />
                <ArrowUpRight size={26} />
              </div>
              <h3>Make it yours. Then send.</h3>
              <p>
                Use the revision, tweak a word, or keep your original. Your next move is always your
                choice.
              </p>
              <div className="step-ready">
                <span className="status-dot" />
                READY WHEN YOU ARE
                <CornerArrow />
              </div>
            </article>
          </div>
        </section>

        <section className="manifesto" id="made-for-you">
          <div className="page-width manifesto-inner">
            <div className="manifesto-art">
              <div className="large-spark-wrap">
                <Spark />
                <span className="spark-orbit orbit-one">a little wit</span>
                <span className="spark-orbit orbit-two">a clear direction</span>
                <span className="spark-orbit orbit-three">still your voice</span>
              </div>
            </div>
            <div className="manifesto-copy">
              <span className="eyebrow">A HELPER WITH A LIGHT TOUCH</span>
              <h2>
                Your voice isn’t
                <br />a bug to <em>fix.</em>
              </h2>
              <p>
                Brio is being built around a simple idea: better prompts should sound more like you,
                not more like a template.
              </p>
              <ul>
                <li>
                  <Check size={16} />
                  Useful detail stays. Unnecessary fuss goes.
                </li>
                <li>
                  <Check size={16} />
                  Questions only when the answers matter.
                </li>
                <li>
                  <Check size={16} />
                  No made-up facts. No automatic sending.
                </li>
              </ul>
              <a href="/workspace" className="text-link">
                Meet your new sidekick
                <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </section>

        <section className="plans-section page-width" id="plans">
          <div className="section-top">
            <div>
              <span className="eyebrow">A LITTLE NOW. MORE TO COME.</span>
              <h2>
                Room to find <em>your flow.</em>
              </h2>
            </div>
            <p>
              Explore the idea today.
              <br />
              Choose a plan when we’re ready.
            </p>
          </div>
          <div className="plan-grid">
            <article className="plan-card">
              <span className="eyebrow">THE FIRST SPARK</span>
              <h3>Take a look around.</h3>
              <p className="plan-price">
                Free <span>sample preview</span>
              </p>
              <ul>
                <li>
                  <Check size={15} />
                  Three interactive review examples
                </li>
                <li>
                  <Check size={15} />A feel for the extension workspace
                </li>
                <li>
                  <Check size={15} />
                  Local saved prompts and preferences
                </li>
              </ul>
              <a className="button button-outline" href="/workspace">
                Explore the preview
                <ArrowUpRight size={15} />
              </a>
            </article>
            <article className="plan-card plan-plus">
              <div className="plan-badge">ON THE DRAWING BOARD</div>
              <span className="eyebrow">A LITTLE EXTRA BRIO</span>
              <h3>Your everyday sidekick.</h3>
              <p className="plan-price">
                Plus <span>pricing to be announced</span>
              </p>
              <ul>
                <li>
                  <Plus size={15} />
                  Live reviews of your own prompts
                </li>
                <li>
                  <Plus size={15} />
                  One account across supported sites
                </li>
                <li>
                  <Plus size={15} />A monthly allowance that’s easy to understand
                </li>
              </ul>
              <button className="button button-dark" onClick={account}>
                See what’s coming
                <ArrowUpRight size={15} />
              </button>
            </article>
          </div>
          <p className="plans-note">
            Subscriptions aren’t open yet. No checkout, no card, no charges.
          </p>
        </section>

        <section className="faq-section page-width">
          <div>
            <span className="eyebrow">GOOD QUESTIONS</span>
            <h2>
              A little
              <br />
              <em>more clarity.</em>
            </h2>
            <Spark className="faq-spark" />
          </div>
          <div className="faq-list">
            {faqs.map(([question, answer], index) => (
              <article key={question}>
                <button
                  aria-expanded={faq === index}
                  aria-controls={`faq-${index}`}
                  onClick={() => setFaq(faq === index ? null : index)}
                >
                  {question}
                  {faq === index ? <X size={17} /> : <Plus size={17} />}
                </button>
                {faq === index && <p id={`faq-${index}`}>{answer}</p>}
              </article>
            ))}
          </div>
        </section>
        <section className="closing-section">
          <div className="page-width">
            <span className="eyebrow">YOUR NEXT GOOD IDEA IS WAITING</span>
            <h2>
              Let’s give it
              <br />
              <em>a little brio.</em>
              <Spark />
            </h2>
            <a className="button button-dark button-large" href="/workspace">
              Find your brio
              <ArrowUpRight size={18} />
            </a>
            <p>Start with a sample. See what clicks.</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function CornerArrow() {
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M1 1v10h20m-5-5 6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
function Footer() {
  return (
    <footer className="site-footer page-width">
      <Brand />
      <span>Thoughtfully in development.</span>
      <nav aria-label="Footer">
        <a href="/extension">Local extension</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
        <a href="https://github.com/MikeDiaz23/Prompt_Advisor" target="_blank" rel="noreferrer">
          GitHub
          <ArrowUpRight size={12} />
        </a>
      </nav>
    </footer>
  );
}

function ExtensionPage({ account }: { account: () => void }) {
  return (
    <>
      <Nav account={account} />
      <main className="info-page page-width">
        <span className="eyebrow">YOUR BROWSER. A LITTLE MORE BRIO.</span>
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
            <Spark />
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
            <a className="button button-dark" href="/workspace">
              Try the web preview
              <ArrowUpRight size={15} />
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
      <main className="info-page policy-page page-width">
        <span className="eyebrow">DEVELOPMENT PREVIEW</span>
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
          Back to Brio
          <ArrowUpRight size={15} />
        </a>
      </main>
      <Footer />
    </>
  );
}

export function App() {
  const [account, setAccount] = useState(window.location.pathname === '/account');
  const path = window.location.pathname;
  return (
    <>
      {path === '/workspace' ? (
        <div className="workspace-page">
          <aside className="workspace-side">
            <a href="/" className="back-home">
              ← Back to Brio
            </a>
            <Spark />
            <h2>
              Big thought?
              <br />
              Little nudge.
            </h2>
            <p>Try a prepared example, save a favorite, or explore your voice preferences.</p>
            <a className="text-link" href="/extension">
              Load the local extension
              <ArrowUpRight size={15} />
            </a>
            <span className="side-note">Same idea. A clearer way to ask.</span>
          </aside>
          <main className="workspace-main">
            <Workspace
              apiBase={import.meta.env.VITE_API_ORIGIN || ''}
              storage={localStore}
              onAccount={() => setAccount(true)}
            />
          </main>
        </div>
      ) : path === '/extension' ? (
        <ExtensionPage account={() => setAccount(true)} />
      ) : path === '/privacy' || path === '/terms' ? (
        <PolicyPage type={path.slice(1) as 'privacy' | 'terms'} account={() => setAccount(true)} />
      ) : (
        <Landing account={() => setAccount(true)} />
      )}{' '}
      {account && <AccountDialog close={() => setAccount(false)} />}
    </>
  );
}
