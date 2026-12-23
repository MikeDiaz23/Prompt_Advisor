import { useState } from 'react';
import { ArrowUpRight, Check, Feather, Plus, Sparkles, X } from 'lucide-react';
import { Spark } from '../../../packages/ui/Brand';

export function HowSection() {
  return (
    <section className="how-section page-width" id="how-it-works">
      <div className="section-top">
        <div>
          <span className="eyebrow">Thoughtful. Not overthought.</span>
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
            A rough draft. A big question. That thing you can’t quite put into words. Start wherever
            you are.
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
            Ready when you are
            <CornerArrow />
          </div>
        </article>
      </div>
    </section>
  );
}
export function WhySection() {
  return (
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
          <span className="eyebrow">A helper with a light touch</span>
          <h2>
            Your voice isn’t
            <br />a bug to <em>fix.</em>
          </h2>
          <p>
            Brio is being built around a simple idea: better prompts should sound more like you, not
            more like a template.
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
  );
}
export function PlansSection({ account }: { account: () => void }) {
  return (
    <section className="plans-section page-width" id="plans">
      <div className="section-top">
        <div>
          <span className="eyebrow">A little now. More to come.</span>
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
          <span className="eyebrow">The first spark</span>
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
          <div className="plan-badge">On the drawing board</div>
          <span className="eyebrow">A little extra brio</span>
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
          <button className="button button-primary" onClick={account}>
            See what’s coming
            <ArrowUpRight size={15} />
          </button>
        </article>
      </div>
      <p className="plans-note">Subscriptions aren’t open yet. No checkout, no card, no charges.</p>
    </section>
  );
}
export function FaqSection() {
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
    <section className="faq-section page-width">
      <div>
        <span className="eyebrow">Good questions</span>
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
              id={`faq-trigger-${index}`}
              aria-expanded={faq === index}
              aria-controls={`faq-${index}`}
              onClick={() => setFaq(faq === index ? null : index)}
            >
              {question}
              {faq === index ? <X size={17} /> : <Plus size={17} />}
            </button>
            <p id={`faq-${index}`} hidden={faq !== index}>
              {answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

function CornerArrow() {
  return (
    <svg width="24" height="18" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M1 1v10h20m-5-5 6 5-6 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
