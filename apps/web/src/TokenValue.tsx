import { ArrowRight } from 'lucide-react';
import { BrioCompanion } from './BrioCompanion';

export function TokenValue() {
  return (
    <section className="token-value page-width" aria-labelledby="token-value-title">
      <div className="token-value-copy">
        <span className="eyebrow">A clearer brief. A better use of your budget.</span>
        <h2 id="token-value-title">
          Less back-and-forth.
          <br />
          <em>Less token waste.</em>
        </h2>
        <p>
          Useful context helps AI understand the job before it starts. That can mean fewer
          corrections, less unwanted output, and a quicker path to an answer you can use.
        </p>
        <p>
          When you pay by token usage, avoiding that extra work can lower the cost of the whole
          task—even if the first prompt is a little richer.
        </p>
        <a className="text-link" href="/guides/reduce-ai-token-costs">
          See how clearer prompts can reduce token costs <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
      <div className="token-value-card" data-motion-unit>
        <div className="token-value-card-heading">
          <BrioCompanion compact />
          <p>
            Useful detail.
            <br />
            <strong>A clearer direction.</strong>
          </p>
        </div>
        <ul className="token-value-list">
          <li>
            <h3>Give the right context.</h3>
            <p>Share the goal, audience, and facts that change the answer.</p>
          </li>
          <li>
            <h3>Ask for the output you need.</h3>
            <p>A concise draft, a focused comparison, or clear steps—not an unnecessary essay.</p>
          </li>
          <li>
            <h3>Catch meaningful gaps early.</h3>
            <p>Resolve a missing detail before it sends the whole answer in the wrong direction.</p>
          </li>
        </ul>
        <p className="token-value-note">
          Savings depend on the task, model, and total usage. A clearer prompt still needs your
          judgment.
        </p>
      </div>
    </section>
  );
}
