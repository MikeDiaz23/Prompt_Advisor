import { BRIO_BOWL, BRIO_INK } from './brand-mark';

export function BrioMark({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <g fill={`var(--brio-ink, ${BRIO_INK})`}>
        <rect x="8" y="5" width="7" height="30" rx="3.5" />
        <path d={BRIO_BOWL} fillRule="evenodd" />
        <ellipse cx="26" cy="7" rx="6" ry="2.8" transform="rotate(-35 26 7)" />
      </g>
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
      <BrioMark />
      <span>
        prompt<span className="brand-brio">brio</span>
        <span className="brand-dot">.</span>
      </span>
    </a>
  );
}
