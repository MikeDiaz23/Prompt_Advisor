import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Menu, X } from 'lucide-react';
import { Brand } from '../../../packages/ui/Brand';

export function Nav({ account, currentPath = '/' }: { account: () => void; currentPath?: string }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) navigation.current?.querySelector<HTMLAnchorElement>('a')?.focus();
  }, [open]);
  return (
    <header
      className="site-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className="site-nav">
        <Brand />
        <nav
          ref={navigation}
          id="primary-navigation"
          className={open ? 'nav-links nav-open' : 'nav-links'}
          aria-label="Main"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest('a')) setOpen(false);
          }}
        >
          {[
            ['/how-it-works', 'How it works'],
            ['/why-brio', 'Why Brio'],
            ['/pricing', 'Plans'],
            ['/integrations', 'Integrations'],
            ['/guides', 'Guides'],
          ].map(([href, label]) => (
            <a key={href} href={href} aria-current={currentPath === href ? 'page' : undefined}>
              {label}
            </a>
          ))}
          <div className="nav-menu-actions">
            <button className="button button-outline" onClick={account}>
              Sign in
            </button>
            <a className="button button-primary" href="/workspace">
              Find your brio <ArrowRight size={14} />
            </a>
          </div>
        </nav>
        <div className="nav-actions">
          <button className="text-button sign-in" onClick={account}>
            Sign in
          </button>
          <a className="button button-primary nav-cta" href="/workspace">
            Find your brio
            <ArrowRight size={14} />
          </a>
          <button
            className="icon-button mobile-menu"
            ref={menu}
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="primary-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer page-width">
      <div className="footer-intro">
        <Brand />
        <p>
          A little clarity.
          <br />A lot more possibility.
        </p>
        <span className="footer-status">
          <span className="status-dot" /> Thoughtfully in development.
        </span>
      </div>
      <div className="footer-links">
        <nav aria-label="Product">
          <h2>Product</h2>
          <a href="/how-it-works">How it works</a>
          <a href="/why-brio">Why Brio</a>
          <a href="/pricing">Plans</a>
          <a href="/extension">Chrome extension</a>
        </nav>
        <nav aria-label="Resources">
          <h2>Explore</h2>
          <a href="/integrations">Integrations</a>
          <a href="/guides">Prompt guides</a>
          <a href="/guides/reduce-ai-token-costs">Token costs</a>
          <a href="/workspace">Try the preview</a>
        </nav>
        <nav aria-label="Company">
          <h2>A little context</h2>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="https://github.com/MikeDiaz23/Prompt_Advisor" target="_blank" rel="noreferrer">
            GitHub <ExternalLink size={14} aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>Prompt Brio</span>
        <span>For your next good idea.</span>
      </div>
    </footer>
  );
}
