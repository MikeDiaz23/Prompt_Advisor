# Prompt Brio project conventions

## Website motion is a standing product requirement

The user requires elegant progressive entrances on initial page load and as the
visitor scrolls. Apply this by default to every new website page, section, and
content card; do not wait for the user to ask again.

- Keep the shared motion controller mounted once in `apps/web/src/App.tsx`.
  `apps/web/src/page-motion.ts` automatically sequences semantic content and
  shared layouts; `page-motion.css` owns the visual timing.
- Ordinary headings, paragraphs, sections, and existing card layouts inherit
  this behavior. Use `data-motion-unit` for a new composite that should enter
  together. Use `data-motion-skip` only for content that must update immediately,
  such as live controls, errors, status announcements, or an interactive widget.
- Use a small upward entrance with short, capped stagger; reveal once. Preserve
  layout space and do not animate every word or repeatedly hide content.
- Respect reduced motion, keyboard focus, hash links, printing, and readable
  HTML without JavaScript. Never delay fetching/rendering SEO content to create
  the effect. The bootstrap must fail open if application scripts fail.
- Verify new page types with the progressive-motion browser regressions and
  existing accessibility checks. Update the shared rules if a new layout needs
  coverage rather than adding unrelated animation implementations per page.

## Primary calls to action

Use the shared `button-primary` class and Brio violet color tokens for primary
actions across the site and extension. Preserve accessible foreground contrast,
hover and focus treatment, and distinct disabled states.

## Website visual direction

Keep the site inviting and refined: cool off-white canvas, ink navy text, white
product surfaces, electric violet actions, and restrained cyan accents. Use
`packages/ui/palette.css` as the shared color source. Keep DM Sans for
interface/body text and Instrument Serif for the main editorial headings. Use `apps/web/src/site-theme.css` as the website theme.
Keep product/card headings precise, avoid floating slogans and decorative
clutter, and preserve the grouped footer and multipage hierarchy. Self-host
fonts and retain their license notices. All visual changes must preserve the
existing readability, enlarged-text reflow, keyboard access, and shared motion.

## Product copy casing

Use sentence case for labels, badges, eyebrow text, and UI headings. Do not
force uppercase in CSS or transform platform names with `toUpperCase()`.
Preserve proper brand names and standard acronyms such as AI, API, and ARR.

## Container safety

Size number markers and badges relative to their text and keep them from
shrinking. Let text wrap and grid columns stack under enlarged text. Check
individual containers as well as whole-page scroll width with `audit:layout`
and the layout browser tests. Do not conceal meaningful text with clipping or
reduce text sizes to make an overflow report pass.

## Responsive composition

Website layout refinements belong in `apps/web/src/responsive.css`, loaded after
the website theme and shared product styles. Review actual page composition at
phone, tablet, intermediate desktop widths, and either side of changed breakpoints.
Overflow checks alone do not verify spacing, hierarchy, or sensible stacking.
Keep the header on one row before switching to its compact menu; retain sign-in
and preview actions inside that menu on phones. Preserve text enlargement using
container queries and flexible content widths. Keep the demo frame stable across
examples, refine tablet grids and footer groups, and preserve every existing
section. Run responsive geometry tests, the expanded layout audit, and visual
captures when changing shared layouts.

On phones, prioritize the product in the first viewport: use the balanced
two-line hero, compact copy, and one row of actions. Verify short screens too;
the Brio in action title and at least the first draft line must be visible
without scrolling at ordinary text size, with and without motion. Preserve
natural reflow for enlarged text rather than clipping content to force a fit.

## Illustrated banners

Preserve existing homepage sections when refining their illustration or interaction;
adding a dedicated page does not authorize removing the homepage section.

Illustrations in marketing banners should have a thoughtful animated and
interactive treatment rather than remain static. Reuse `BrioCompanion` for
character-led banners: bounded one-time greetings, varied hover/focus/tap
expressions, and subtle pointer response. Keep the brand wordmark quiet.
Preserve keyboard access and instant expression changes under reduced motion.
Avoid endless decorative loops; keep artwork and labels inside their container.

## Action and navigation icons

Reserve external-link/up-right icons for links that actually leave the website.
Use right arrows for internal forward navigation, left arrows for back links,
and remove outward-link indicators from in-place actions such as sign-in,
switching samples, or reacting to the character. Keep external/new-tab behavior clear in accessible
link names. Apply this convention to new buttons and cards by default.

Use play/pause icons only for controls that actually start or pause media or
an animation. Links to written guides or steps should use navigation icons.

## Cost and quality messaging

Explain how useful context can reduce retries, unwanted output, and whole-task
cost for usage-billed AI. Keep the benefit visible without claiming guaranteed
savings or factual accuracy. A richer prompt may add input tokens; compare the
full workflow, including review costs. Distinguish token-based API charges from
a fixed chatbot subscription, and cite current provider sources in guides.

## Typography spacing

Keep Instrument Serif and DM Sans, with natural, open spacing. Avoid negative
letter spacing that compresses the headings or wordmark. Preserve comfortable
word and line spacing, and verify wrapping at narrow widths when changing type.

## Brand identity

Use the violet lowercase b with its rising accent from `packages/ui/Brand.tsx`
and `packages/ui/brand-mark.ts`. Keep the favicon and extension icons consistent.
Avoid radial asterisk marks that resemble Claude. The interactive star companion
is a separate illustration; preserve it and its existing sections.

## Ambient backgrounds

Keep ambient effects understated and behind the content. Use bounded, eased
pointer response that settles when input stops, rather than an endless loop.
Honor reduced motion, coarse/touch input, keyboard use, and print/forced colors.
Keep text surfaces readable and verify contrast against the combined tint bound.
