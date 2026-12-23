export function Spark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="m20 1 4.8 12.2L37 8l-5.2 12L39 27l-13.4 1.7L23 39l-7-9.5L3 33l5.3-12L1 14l13.3-.7L20 1Z"
        fill="currentColor"
      />
      <circle cx="17" cy="19" r="1.5" fill="var(--paper, #fff9ef)" />
      <circle cx="24" cy="18" r="1.5" fill="var(--paper, #fff9ef)" />
      <path
        d="M17 24c2.5 2 5 1.8 7-1"
        stroke="var(--paper, #fff9ef)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Brand({ small = false, href = '/' }: { small?: boolean; href?: string }) {
  const external = href.startsWith('http');
  return (
    <a
      href={href}
      className={`brand ${small ? 'brand-small' : ''}`}
      aria-label={`promptbrio. home${external ? ' (opens in a new tab)' : ''}`}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
    >
      <Spark />
      <span>
        prompt<span className="brand-brio">brio</span>
        <span className="brand-dot">.</span>
      </span>
    </a>
  );
}
