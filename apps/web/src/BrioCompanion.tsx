import { useEffect, useId, useRef, useState, type PointerEvent } from 'react';

type Expression = 'smile' | 'wink-right' | 'delighted' | 'wink-left';
const expressions: Expression[] = ['wink-right', 'delighted', 'wink-left', 'smile'];
const descriptions: Record<Expression, string> = {
  smile: 'Brio gives you a smile.',
  'wink-right': 'Brio gives you a wink.',
  delighted: 'Brio looks delighted.',
  'wink-left': 'Brio gives you another wink.',
};
const silhouette =
  'M99 16 119 62 163 41 150 87 188 110 142 127 144 178 102 149 61 181 62 132 15 112 58 87 38 42 82 62Z';

export function BrioCompanion({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const [expression, setExpression] = useState<Expression>('smile');
  const [reaction, setReaction] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [intro, setIntro] = useState<'waiting' | 'playing' | 'done'>('waiting');
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const sequence = useRef(0);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let started = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const preference = () => {
      setReduced(media.matches);
      if (media.matches) {
        started = true;
        setIntro('done');
        if (timer) clearTimeout(timer);
        resetPose();
      }
    };
    preference();
    const enter = (visible: boolean) => {
      setInView(visible);
      if (visible && !started) {
        started = true;
        setIntro('playing');
        timer = setTimeout(() => setIntro('done'), 2600);
      }
    };
    const observer =
      typeof window.IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => enter(entry.isIntersecting), { threshold: 0.25 })
        : undefined;
    if (observer && button.current) observer.observe(button.current);
    else enter(true);
    media.addEventListener('change', preference);
    return () => {
      observer?.disconnect();
      media.removeEventListener('change', preference);
      if (timer) clearTimeout(timer);
    };
  }, []);

  function resetPose() {
    const style = button.current?.style;
    for (const property of [
      '--companion-x',
      '--companion-y',
      '--companion-tilt',
      '--face-x',
      '--face-y',
    ])
      style?.removeProperty(property);
  }
  function react(announce = false) {
    const next = expressions[sequence.current++ % expressions.length];
    setExpression(next);
    setReaction((value) => value + 1);
    if (announce) setAnnouncement(descriptions[next]);
  }
  function look(event: PointerEvent<HTMLButtonElement>) {
    if (reduced || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
    const y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
    const style = event.currentTarget.style;
    style.setProperty('--companion-x', `${x * 3}px`);
    style.setProperty('--companion-y', `${y * 2}px`);
    style.setProperty('--companion-tilt', `${x * 5}deg`);
    style.setProperty('--face-x', `${x * 2}px`);
    style.setProperty('--face-y', `${y * 1.5}px`);
  }

  return (
    <div
      className={`brio-companion${compact ? ' brio-companion-compact' : ''}`}
      data-intro={intro}
      data-expression={expression}
      data-reduced={reduced}
      data-in-view={inView}
    >
      <button
        ref={button}
        className="companion-button"
        aria-label="Say hello to Brio"
        aria-describedby={`${id}-help`}
        onPointerMove={look}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') react();
        }}
        onPointerLeave={() => {
          resetPose();
          if (!button.current?.matches(':focus-visible')) setExpression('smile');
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) {
            setExpression('delighted');
            setReaction((value) => value + 1);
          }
        }}
        onBlur={() => {
          resetPose();
          setExpression('smile');
        }}
        onClick={() => react(true)}
      >
        <span className="companion-stage" aria-hidden="true">
          <svg className="companion-art" viewBox="0 0 200 200" fill="none" aria-hidden="true">
            <path className="companion-shadow" d={silhouette} transform="translate(3 4)" />
            <g className="companion-tilt">
              <g className="companion-welcome">
                <g key={reaction} className={reaction ? 'companion-react' : ''}>
                  <path className="companion-shape" d={silhouette} strokeLinejoin="round" />
                  <g className="companion-face">
                    <g className="companion-eye companion-eye-left">
                      <circle className="eye-dot" cx="85" cy="98" r="4.5" />
                      <path className="eye-curve" d="M79 99q6-7 12 0" />
                    </g>
                    <g className="companion-eye companion-eye-right">
                      <circle className="eye-dot" cx="116" cy="96" r="4.5" />
                      <path className="eye-curve" d="M110 97q6-7 12 0" />
                    </g>
                    <path className="companion-smile" d="M85 117q16 17 32-2" />
                    <path className="companion-grin" d="M85 115q16 8 32-2c-3 22-27 24-32 2Z" />
                    <circle className="companion-cheek" cx="75" cy="111" r="5" />
                    <circle className="companion-cheek" cx="127" cy="109" r="5" />
                  </g>
                </g>
              </g>
            </g>
          </svg>
        </span>
        <span className="companion-label">
          Say hello <span aria-hidden="true">↗</span>
        </span>
      </button>
      <span id={`${id}-help`} className="sr-only">
        A playful Brio character. Hover to get a reaction, or activate to change its expression.
      </span>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}
