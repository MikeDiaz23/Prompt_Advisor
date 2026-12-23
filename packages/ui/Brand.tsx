export function Spark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M20 4v32M4 20h32M8.7 8.7l22.6 22.6M8.7 31.3 31.3 8.7"
        stroke="currentColor"
        strokeWidth="4.5"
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
