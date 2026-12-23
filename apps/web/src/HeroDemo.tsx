import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  LoaderCircle,
  MousePointer2,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Spark } from '../../../packages/ui/Brand';
import { samples } from '../../../packages/core/review';

const scenes = [
  {
    sample: {
      ...samples[0],
      prompt:
        'Need an Orbit launch email. Freelance designers. Friendly. Under 150 words. Don’t invent features.',
      review: {
        ...samples[0].review,
        revisedPrompt:
          'Write a friendly launch email introducing Orbit to freelance designers. Keep it under 150 words. Do not invent features.',
      },
    },
    label: 'A little structure',
    title: 'Same idea. Clearer direction.',
  },
  {
    sample: samples[1],
    label: 'A better question',
    title: 'Two details. A better starting point.',
  },
  { sample: samples[2], label: 'Already enough', title: 'Already a great ask.' },
];

export const demoTiming = {
  typed: 2600,
  review: 3500,
  result: 5100,
  revealed: 7800,
  apply: 12500,
  complete: 13500,
  end: 17500,
};

type Phase = 'typing' | 'draft' | 'reviewing' | 'result' | 'applying' | 'complete';
export function demoPhase(elapsed: number): Phase {
  if (elapsed < demoTiming.typed) return 'typing';
  if (elapsed < demoTiming.review) return 'draft';
  if (elapsed < demoTiming.result) return 'reviewing';
  if (elapsed < demoTiming.apply) return 'result';
  if (elapsed < demoTiming.complete) return 'applying';
  return 'complete';
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function HeroDemo() {
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [elapsed, setElapsed] = useState(() => (reducedMotion ? demoTiming.revealed : 0));
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const card = useRef<HTMLDivElement>(null);
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;
  const scene = scenes[active];
  const { sample } = scene;
  const phase = demoPhase(elapsed);
  const isClarify = sample.review.status === 'clarify';
  const isReady = sample.review.status === 'ready';
  // The clarification example stops at questions. It never invents the user's
  // answers or pretends a task was performed.
  const showingResult = ['result', 'applying', 'complete'].includes(phase);
  const applied = phase === 'complete' && !isClarify;
  const finalPrompt = sample.review.revisedPrompt || sample.prompt;
  const draft = applied ? finalPrompt : sample.prompt;
  const draftLength =
    reducedMotion || elapsed >= demoTiming.typed
      ? draft.length
      : Math.floor((draft.length * elapsed) / demoTiming.typed);
  const response = isClarify ? '' : finalPrompt;
  const reveal = reducedMotion
    ? 1
    : Math.min(
        1,
        Math.max(0, (elapsed - demoTiming.result) / (demoTiming.revealed - demoTiming.result)),
      );
  const responseText = response.slice(0, Math.floor(response.length * reveal));
  const stage = applied ? 2 : showingResult || phase === 'reviewing' ? 1 : 0;
  const status = applied
    ? isReady
      ? 'Original kept. Ready when you are.'
      : 'Revision in the chat box. You choose when to send.'
    : isClarify && showingResult
      ? 'Only the questions that matter.'
      : phase === 'reviewing'
        ? 'Reviewing the example…'
        : showingResult
          ? isReady
            ? 'Clear enough already. No rewrite needed.'
            : 'Your voice stays. The guesswork goes.'
          : 'Start with your own words.';

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener('visibilitychange', update);
    const observer =
      typeof window.IntersectionObserver === 'function'
        ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.1 })
        : undefined;
    if (card.current) observer?.observe(card.current);
    return () => {
      document.removeEventListener('visibilitychange', update);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setElapsed(demoTiming.revealed);
      return;
    }
  }, [reducedMotion]);

  useEffect(() => {
    if (paused || focused || reducedMotion || !visible || !inView) return;
    let frame = 0;
    let previous: number | undefined;
    const tick = (now: number) => {
      // Reset the frame baseline whenever playback resumes, so hidden tabs and
      // off-screen demos don't jump to the end or accumulate background work.
      if (previous === undefined) previous = now;
      const next = elapsedRef.current + Math.min(now - previous, 100);
      previous = now;
      if (next >= demoTiming.end) {
        elapsedRef.current = 0;
        setElapsed(0);
        setActive((value) => (value + 1) % scenes.length);
      } else {
        elapsedRef.current = next;
        setElapsed(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, focused, reducedMotion, visible, inView]);

  function jump(time: number) {
    elapsedRef.current = time;
    setElapsed(time);
  }
  function choose(index: number) {
    setActive(index);
    jump(reducedMotion || paused || focused ? demoTiming.revealed : 0);
  }
  function replay() {
    jump(0);
    if (!reducedMotion) setPaused(false);
  }
  function reviewNow() {
    jump(reducedMotion || paused || focused ? demoTiming.revealed : demoTiming.review);
  }
  function usePrompt() {
    jump(demoTiming.complete);
  }

  return (
    <div
      className="hero-preview hero-demo"
      ref={card}
      data-phase={phase}
      data-paused={paused || focused || !visible || !inView}
      onFocusCapture={(event) =>
        setFocused(!(event.target as HTMLElement).closest('[data-playback-control]'))
      }
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      data-example={sample.id}
      role="region"
      aria-label="Animated Prompt Brio example"
      aria-describedby="hero-demo-description"
    >
      <p id="hero-demo-description" className="sr-only">
        Prepared example, with no AI call. Watch a draft get reviewed, then choose whether to use
        the revision. Switch examples, pause the animation, or replay it. Brio never sends the
        message. With reduced motion, click Review and Use to step through.
      </p>
      <div className="preview-titlebar">
        <div className="preview-identity">
          <Spark />
          <span>Brio in action</span>
          <span className="preview-session">Prompt workspace</span>
        </div>
        <div className="demo-controls">
          <span className="sr-only">
            {reducedMotion ? 'Click through at your pace' : 'Animated example · no AI call'}
          </span>
          <div>
            {!reducedMotion && (
              <button
                onClick={() => setPaused(!paused)}
                data-playback-control
                aria-label={paused ? 'Resume demo' : 'Pause demo'}
              >
                {paused ? <Play size={11} /> : <Pause size={11} />}
                <span className="sr-only">{paused ? 'Resume' : 'Pause'}</span>
              </button>
            )}
            <button onClick={replay} aria-label="Replay demo" data-playback-control>
              <RotateCcw size={11} />
              <span className="sr-only">Replay</span>
            </button>
          </div>
        </div>
      </div>
      <div className="preview-content">
        <div className="demo-steps sr-only" role="group" aria-label="Demo progress">
          {['Your draft', 'A little brio', 'Your choice'].map((label, index) => (
            <span
              key={label}
              className={stage === index ? 'current' : stage > index ? 'finished' : ''}
              aria-current={stage === index ? 'step' : undefined}
            >
              <span>{stage > index ? <Check size={9} /> : `0${index + 1}`}</span>
              {label}
            </span>
          ))}
        </div>
        <div className={`preview-draft demo-draft ${applied ? 'demo-draft-applied' : ''}`}>
          <div className="demo-field-label">
            <span>{applied ? 'Ready in your chat box' : 'Your draft'}</span>
            {applied && <CheckCheck size={13} />}
          </div>
          <p>
            <span aria-hidden="true">
              {draft.slice(0, draftLength)}
              {phase === 'typing' && !reducedMotion && <span className="demo-caret" />}
            </span>
            <span className="sr-only">{draft}</span>
          </p>
          <div className="demo-draft-bottom">
            <span>
              {applied ? 'Nothing sent automatically' : 'Your words. Your starting point.'}
            </span>
            <span className={`demo-send ${applied ? 'ready' : ''}`} aria-hidden="true">
              <ArrowUpRight size={13} />
            </span>
          </div>
        </div>

        <div className="review-divider demo-review-divider">
          <span />
          <button
            onClick={reviewNow}
            className={phase === 'reviewing' ? 'demo-review-active' : ''}
            aria-label={`Review this demo draft: ${phase === 'reviewing' ? 'Finding the right shape…' : showingResult ? 'A little brio, added' : 'Give it a little brio'}`}
          >
            {phase === 'reviewing' ? (
              <LoaderCircle className="spin" size={13} />
            ) : (
              <Sparkles size={13} />
            )}{' '}
            {phase === 'reviewing'
              ? 'Finding the right shape…'
              : showingResult
                ? 'A little brio, added'
                : 'Give it a little brio'}
          </button>
          <span />
          {!reducedMotion && !paused && phase === 'draft' && (
            <MousePointer2
              className="demo-pointer demo-pointer-review"
              size={23}
              fill="#292e29"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="demo-result-slot">
          {showingResult ? (
            <div
              className={`mini-result demo-result ${isReady ? 'demo-ready-result' : ''}`}
              key={`${active}-result`}
            >
              <div className="mini-result-heading">
                <Spark />
                <div>
                  <strong>{scene.title}</strong>
                  <span>
                    {isClarify
                      ? 'A useful question beats a wild guess.'
                      : isReady
                        ? 'A lighter touch is sometimes the right one.'
                        : 'Keep the idea. Lose the ambiguity.'}
                  </span>
                </div>
              </div>
              {isClarify ? (
                <ol className="demo-questions">
                  {sample.review.questions.map((question, index) => (
                    <li key={question} style={{ animationDelay: `${index * 180}ms` }}>
                      {question}
                    </li>
                  ))}
                </ol>
              ) : (
                <p>
                  <span aria-hidden="true">
                    {responseText}
                    {reveal < 1 && !reducedMotion && <span className="demo-caret" />}
                  </span>
                  <span className="sr-only">{response}</span>
                </p>
              )}
              <div
                className={`mini-result-footer ${reveal < 1 && !isClarify ? 'demo-footer-pending' : ''}`}
              >
                <span>
                  <Check size={12} />
                  {isClarify
                    ? 'No invented context'
                    : isReady
                      ? 'No rewrite needed'
                      : 'Your intent, intact'}
                </span>
                {isClarify ? (
                  <a href="/workspace">
                    Try this example
                    <ArrowUpRight size={12} />
                  </a>
                ) : (
                  <button
                    className={phase === 'applying' ? 'demo-use-active' : ''}
                    onClick={usePrompt}
                    disabled={applied || reveal < 1}
                  >
                    {applied ? (
                      <>
                        <Check size={11} />
                        {isReady ? 'Original kept' : 'Added to draft'}
                      </>
                    ) : (
                      <>
                        {isReady ? 'Keep my original' : 'Use this version'}
                        <ArrowRight size={11} />
                      </>
                    )}
                  </button>
                )}
                {!reducedMotion && !paused && phase === 'applying' && !isClarify && (
                  <MousePointer2
                    className="demo-pointer demo-pointer-apply"
                    size={23}
                    fill="#292e29"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>
          ) : phase === 'reviewing' ? (
            <div className="demo-thinking">
              <Spark className="demo-thinking-spark" />
              <strong>A little thought, before the big task.</strong>
              <span>Checking the goal, the gaps, and your voice.</span>
              <div className="demo-thinking-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
            </div>
          ) : (
            <div className="demo-waiting">
              <Spark />
              <p>
                Every good answer starts
                <br />
                with <em>your next good question.</em>
              </p>
            </div>
          )}
        </div>

        <p className={`demo-status ${applied ? 'demo-status-done' : ''}`}>
          {applied ? <CheckCheck size={12} /> : <span className="status-dot" />}
          {status}
        </p>
        <div className="preview-switcher">
          {scenes.map((scene, index) => (
            <button
              key={scene.label}
              onClick={() => choose(index)}
              className={active === index ? 'active' : ''}
              aria-pressed={active === index}
            >
              <span />
              {scene.label}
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
