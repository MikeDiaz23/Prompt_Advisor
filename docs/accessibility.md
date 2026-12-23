# Accessibility review — December 23, 2026

The review targets WCAG 2.2 A/AA across the public website, sample workspace,
account preview dialog, and shared Chrome extension panel. It combines axe-core
checks with browser interaction tests and visual inspection. It is not a
conformance certification or a substitute for assistive-technology user testing.

## Changes

- Body and example text use 16px at default settings; compact labels and helper
  text use at least 14px. Sizes use rem so browser font preferences can enlarge
  them. These sizes are design choices, not a WCAG minimum-font-size rule.
- Darkened muted text, badges, links, and control borders. Removed color
  transitions and result fade-ins that briefly reduced text contrast.
- Added a skip link, visible focus indicators, route titles, descriptive form
  help, correctly named links, and larger interaction targets.
- Workspace tabs support arrow keys, Home, and End, with connected tab panels.
  Voice preferences use native radio buttons.
- Account dialog contains focus, makes background content inert, closes with
  Escape, and returns focus to its trigger. Mobile navigation returns focus
  when dismissed with Escape.
- Layouts reflow at 320px. Tabs wrap when text is enlarged. Browser tests cover
  200% text sizing together with increased line, letter, word, and paragraph
  spacing, without horizontal document or main-content overflow.
- Hero playback has early pause/replay controls, pauses during focused
  interaction, and switches to manual steps with reduced motion enabled.
- Applied shared readability fixes to the extension, including its floating
  launcher and notice text.

## Evidence and reproduction

Run the local development server with `npm run dev`, then:

```sh
npm run audit:accessibility
npm run test:browser
npm run typecheck
npm run build
npm test
```

The baseline scan of five desktop routes found 92 contrast and 10 accessible-name
element/rule instances (repeated shared elements count on each route).
[Baseline report](../artifacts/accessibility-before.json).

After the multipage website update, the report scans 24 route/state/viewport
combinations: 16 public routes, the workspace, a review result, saved prompt,
preferences, account dialog, mobile homepage, mobile navigation, and mobile workspace. No automatic violations were reported.
[Final report](../artifacts/accessibility-after.json).

Browser coverage includes 10 dedicated accessibility regressions and checks on
the actual unpacked extension at 320px, before and after reviewing a sample.
Existing tests also exercise reduced motion and pause/replay behavior.
All 70 browser tests and 12 unit tests passed, along with type checking,
format checking, production builds, and whitespace validation.

After the visual-system refinement, all 24 scanned states report zero automatic
violations and zero incomplete checks. The decorative floating star and
background overlays that previously required manual contrast review were removed.

Updated desktop, mobile, workspace, extension screenshots and the hero recording
are in `artifacts/`.

## Remaining validation

Test complete reading and interaction flows with VoiceOver/Safari and
NVDA/Firefox or Chrome before public launch. Real screen-reader output, speech
input, operating-system high-contrast rendering, and browser differences have
not been certified here. The inactive sign-in/payment flows must be reviewed
again when connected services become available.

Reference criteria: [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/),
[text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html),
and [minimum target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
