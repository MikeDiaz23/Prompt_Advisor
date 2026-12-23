import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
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
        </nav>
        <div className="nav-actions">
          <button className="text-button sign-in" onClick={account}>
            Sign in
            <ArrowUpRight size={13} />
          </button>
          <a className="button button-primary nav-cta" href="/workspace">
            Find your brio
            <ArrowUpRight size={14} />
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
      <Brand />
      <span>Thoughtfully in development.</span>
      <nav aria-label="Footer">
        <a href="/how-it-works">How it works</a>
        <a href="/why-brio">Why Brio</a>
        <a href="/pricing">Plans</a>
        <a href="/integrations">Integrations</a>
        <a href="/guides">Guides</a>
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
