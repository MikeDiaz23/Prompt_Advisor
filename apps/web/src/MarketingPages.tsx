import { ArrowRight, ExternalLink } from 'lucide-react';
import { Nav, Footer } from './SiteChrome';
import { HowSection, WhySection, PlansSection, FaqSection } from './PageSections';
import { BrioCompanion } from './BrioCompanion';
import { platforms, guides } from './content';

function LinkCard({
  href,
  label,
  text,
  number,
}: {
  href: string;
  label: string;
  text: string;
  number?: string;
}) {
  return (
    <a className="editorial-card" href={href}>
      <span className="eyebrow">{number || 'A little direction'}</span>
      <h3>{label}</h3>
      <p>{text}</p>
      <span className="editorial-card-action">
        Take a look <ArrowRight aria-hidden="true" size={16} />
      </span>
    </a>
  );
}
export function HomeExplore() {
  return (
    <section className="home-explore page-width">
      <div className="section-top">
        <div>
          <span className="eyebrow">Find your way to a better ask</span>
          <h2>
            A little more <em>to explore.</em>
          </h2>
        </div>
        <p>
          Get to know the idea.
          <br />
          Then make it your own.
        </p>
      </div>
      <div className="editorial-grid">
        <LinkCard
          href="/how-it-works"
          number="01 / The idea"
          label="A draft. A nudge. Your call."
          text="See what a thoughtful prompt review looks like, from first thought to your next move."
        />
        <LinkCard
          href="/integrations"
          number="02 / Your tools"
          label="Right where you think."
          text="Explore the four browser integrations and a practical prompt example for each."
        />
        <LinkCard
          href="/guides"
          number="03 / A little know-how"
          label="Good questions start here."
          text="Short, useful guides to clearer requests, fewer assumptions, and keeping your voice."
        />
      </div>
    </section>
  );
}
function PlatformCards() {
  return (
    <div className="integration-grid">
      {platforms.map((p) => (
        <a key={p.slug} className="integration-card" href={`/for/${p.slug}`}>
          <img src={`/platform-logos/${p.logo}`} alt="" width="44" height="44" />
          <span className="eyebrow">In development</span>
          <h2>Prompt Brio for {p.name}</h2>
          <p>{p.intro}</p>
          <span className="editorial-card-action">
            Explore {p.name} prompts <ArrowRight size={18} aria-hidden="true" />
          </span>
        </a>
      ))}
    </div>
  );
}
function GuideCards({ exclude }: { exclude?: string }) {
  return (
    <div className="editorial-grid guide-grid">
      {guides
        .filter((g) => g.slug !== exclude)
        .map((g, i) => (
          <LinkCard
            key={g.slug}
            href={`/guides/${g.slug}`}
            label={g.title}
            text={g.description}
            number={`0${i + 1} / Prompt notes`}
          />
        ))}
    </div>
  );
}
function Example({ before, after, reason }: { before: string; after: string; reason: string }) {
  return (
    <section className="worked-example">
      <div className="example-heading">
        <span className="eyebrow">A worked example</span>
        <p>A practical before and after. Adapt the details to your own work.</p>
      </div>
      <div className="example-pair">
        <div>
          <h3>The first thought</h3>
          <blockquote>{before}</blockquote>
        </div>
        <div>
          <h3>A clearer request</h3>
          <blockquote>{after}</blockquote>
        </div>
      </div>
      <p className="example-reason">{reason}</p>
    </section>
  );
}
function PageIntro({ eyebrow, title, intro }: { eyebrow: string; title: string; intro: string }) {
  return (
    <header className="editorial-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p className="editorial-lead">{intro}</p>
    </header>
  );
}
function NextStep() {
  return (
    <section className="editorial-next">
      <BrioCompanion compact />
      <div>
        <h2>A little practice?</h2>
        <p>Explore three prepared reviews. No sign-up needed.</p>
      </div>
      <a className="button button-primary" href="/workspace">
        Try the sample preview <ArrowRight size={18} />
      </a>
    </section>
  );
}
export function MarketingPage({ path, account }: { path: string; account: () => void }) {
  const platform = platforms.find((p) => path === `/for/${p.slug}`);
  const guide = guides.find((g) => path === `/guides/${g.slug}`);
  const crumbs = platform
    ? ['Integrations', '/integrations', platform.name]
    : guide
      ? ['Guides', '/guides', 'Prompt notes']
      : null;
  return (
    <>
      <Nav account={account} currentPath={path} />
      <main id="main-content" tabIndex={-1} className="marketing-main">
        <div className="page-width editorial-shell">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <ol>
              <li>
                <a href="/">Home</a>
              </li>
              {crumbs && (
                <li>
                  <a href={crumbs[1]}>{crumbs[0]}</a>
                </li>
              )}
              <li aria-current="page">
                {crumbs
                  ? crumbs[2]
                  : (
                      {
                        '/how-it-works': 'How it works',
                        '/why-brio': 'Why Brio',
                        '/pricing': 'Plans',
                        '/integrations': 'Integrations',
                        '/guides': 'Guides',
                      } as Record<string, string>
                    )[path]}
              </li>
            </ol>
          </nav>
          {path === '/how-it-works' && (
            <PageIntro
              eyebrow="A small nudge. A clearer next step."
              title="How Prompt Brio works."
              intro="Start with the request you would actually write. A thoughtful review can tighten the wording, ask a useful question, or tell you it is already enough."
            />
          )}
          {path === '/why-brio' && (
            <PageIntro
              eyebrow="Less fuss. More you."
              title="Better prompts should still sound like you."
              intro="You bring the idea. Brio is being built to help you express it clearly, with a light touch and room for your own judgment."
            />
          )}
          {path === '/pricing' && (
            <PageIntro
              eyebrow="Start with a little curiosity"
              title="A preview now. Plans when they’re ready."
              intro="Explore prepared examples for free. Live reviews and paid subscriptions are planned, with pricing and allowances still to be finalized."
            />
          )}
          {path === '/integrations' && (
            <>
              <PageIntro
                eyebrow="Four places to think"
                title="Your tools. A little more brio."
                intro="Find a clearer starting point for writing, document review, brainstorming, and research. Explore the browser integrations we’re building and examples you can use today."
              />
              <PlatformCards />
              <section className="editorial-note">
                <h2>A browser companion in development.</h2>
                <p>
                  The unpacked Chrome extension has draft adapters for these four sites.
                  Compatibility testing is underway; this is not a promise of support for every site
                  version. Desktop apps and mobile browsers are outside the first version.
                </p>
                <p>
                  Live AI reviews, accounts, and billing are not connected yet. The prepared web
                  examples work without those services.
                </p>
                <a className="text-link" href="/extension">
                  Local extension setup <ArrowRight size={18} />
                </a>
              </section>
            </>
          )}
          {path === '/guides' && (
            <>
              <PageIntro
                eyebrow="Prompt notes"
                title="Good questions. Clearer beginnings."
                intro="Practical advice for the moment before you ask AI. No elaborate formulas—just useful context, thoughtful boundaries, and examples worth adapting."
              />
              <GuideCards />
            </>
          )}
          {platform && (
            <>
              <PageIntro
                eyebrow={`Prompt Brio for ${platform.name}`}
                title={platform.title}
                intro={platform.intro}
              />
              <div className="platform-page-meta">
                <img src={`/platform-logos/${platform.logo}`} alt="" width="40" height="40" />
                <span>Browser integration in development</span>
              </div>
              <div className="editorial-actions">
                <a className="button button-primary" href="/workspace">
                  Try a sample review <ArrowRight size={18} />
                </a>
                <a className="text-link" href="/extension">
                  Explore local extension setup <ArrowRight size={18} />
                </a>
              </div>
              <section className="editorial-section">
                <span className="eyebrow">Make the request useful</span>
                <h2>{platform.task}</h2>
                <Example before={platform.before} after={platform.after} reason={platform.reason} />
              </section>
              <section className="editorial-section">
                <h2>Three things to try in your next {platform.name} prompt.</h2>
                <div className="advice-grid">
                  {platform.tips.map(([title, text], i) => (
                    <article key={title}>
                      <span className="eyebrow">0{i + 1}</span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </article>
                  ))}
                </div>
              </section>
              <section className="editorial-note">
                <h2>{platform.question}</h2>
                <p>{platform.answer}</p>
                <p>
                  Prompt Brio is an independent product and is not affiliated with or endorsed by{' '}
                  {platform.name}. The sample preview illustrates the review workflow; it does not
                  call {platform.name} or review arbitrary drafts.
                </p>
              </section>
              <section className="editorial-related">
                <h2>Keep exploring.</h2>
                <div className="editorial-grid">
                  <LinkCard
                    href={`/guides/${platform.guide}`}
                    label={guides.find((g) => g.slug === platform.guide)!.title}
                    text="Read the practical guide and adapt its example to your own work."
                  />
                  <LinkCard
                    href="/integrations"
                    label="A different place to think?"
                    text="Explore all four browser integrations and the kinds of request each example demonstrates."
                  />
                </div>
              </section>
            </>
          )}
          {guide && (
            <article className="guide-article">
              <PageIntro
                eyebrow="Prompt notes / Practical guide"
                title={guide.title}
                intro={guide.intro}
              />
              <p className="guide-byline">By Prompt Brio · Updated December 23, 2026</p>
              <nav className="guide-contents" aria-label="In this guide">
                <h2>In this guide</h2>
                <ol>
                  {guide.sections.map(([title], i) => (
                    <li key={title}>
                      <a href={`#note-${i + 1}`}>{title}</a>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="guide-body">
                {guide.sections.map(([title, text], i) => (
                  <section key={title} id={`note-${i + 1}`}>
                    <h2>{title}</h2>
                    <p>{text}</p>
                  </section>
                ))}
              </div>
              <Example before={guide.before} after={guide.after} reason={guide.takeaway} />
              {guide.sources && (
                <aside className="guide-references">
                  <h2>Further reading</h2>
                  <p>Provider documentation for token usage, response length, and billing.</p>
                  <ul>
                    {guide.sources.map((source) => (
                      <li key={source.href}>
                        <a href={source.href} target="_blank" rel="noreferrer">
                          <span>{source.title}</span>
                          <ExternalLink size={16} aria-hidden="true" />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}

              <section className="editorial-note">
                <h2>Try the workflow, then use your judgment.</h2>
                <p>
                  Prompt Brio’s three prepared reviews show a revision, clarifying questions, and a
                  request left unchanged. They are illustrative samples, not a live review of your
                  text. Any AI output still needs your review.
                </p>
                <a className="text-link" href="/how-it-works">
                  See how prompt review works <ArrowRight size={18} />
                </a>
              </section>
              <section className="editorial-related">
                <h2>Another useful nudge.</h2>
                <GuideCards exclude={guide.slug} />
              </section>
            </article>
          )}
        </div>
        {path === '/how-it-works' && (
          <>
            <HowSection />
            <section className="page-width editorial-note">
              <h2>Three useful outcomes. No obligatory rewrite.</h2>
              <div className="advice-grid">
                <article>
                  <h3>A clearer draft</h3>
                  <p>
                    Reshape the request without changing the intention. You choose whether to use
                    the suggestion.
                  </p>
                </article>
                <article>
                  <h3>A meaningful question</h3>
                  <p>
                    Leave consequential unknowns for you to answer. A missing audience or goal is
                    not an invitation to invent one.
                  </p>
                </article>
                <article>
                  <h3>Ready as written</h3>
                  <p>
                    A sufficient prompt stays sufficient. A review does not need to produce a longer
                    request to be useful.
                  </p>
                </article>
              </div>
            </section>
            <FaqSection />
          </>
        )}
        {path === '/why-brio' && (
          <>
            <WhySection />
            <section className="page-width editorial-note">
              <h2>A helper before the conversation.</h2>
              <p>
                Brio focuses on the request, rather than replacing your chatbot or collecting your
                conversation history. In the development extension, draft capture happens when you
                ask for it. Saved prompts and preferences stay on this device when you choose to
                save them.
              </p>
              <p>
                A clearer request can reduce avoidable corrections and unwanted output. For
                usage-based AI, that can mean a lower total cost across a task. Useful context helps
                the answer fit your goal; important results still need your review.
              </p>
              <p>
                <a className="text-link" href="/guides/reduce-ai-token-costs">
                  How clearer prompts can reduce token costs <ArrowRight size={18} />
                </a>
              </p>
              <a className="text-link" href="/privacy">
                Read the preview privacy notes <ArrowRight size={18} />
              </a>
            </section>
          </>
        )}
        {path === '/pricing' && (
          <>
            <PlansSection account={account} />
            <section className="page-width editorial-note">
              <h2>Before choosing a plan.</h2>
              <h3>Do I need a card for the preview?</h3>
              <p>
                No. The three prepared web examples do not need an account, a card, or an AI
                subscription.
              </p>
              <h3>Is a chatbot subscription included?</h3>
              <p>
                No chatbot subscription is offered here. The planned review service is separate from
                the tools you use to run your prompts.
              </p>
              <h3>When will paid plans open?</h3>
              <p>
                No launch date is announced. Accounts, live reviews, usage allowances, and checkout
                need to be connected and tested before subscriptions open.
              </p>
            </section>
          </>
        )}
        <div className="page-width">
          <NextStep />
        </div>
      </main>
      <Footer />
    </>
  );
}
