# Website visual direction

The design review compared the local Brio website with the public
[PrePrompt website](https://www.preprompt.org/) on December 23, 2026. The reference
informed hierarchy, restraint, and product presentation. Brio retains its own
warm canvas, editorial voice, coral actions, and multipage structure.

## Shared system

`apps/web/src/site-theme.css` defines the website’s visual layer. It loads after
the shared UI/accessibility styles and before the progressive-motion styles.

- DM Sans handles interface text, reading copy, navigation, and card titles.
- Instrument Serif handles the main display and editorial headings.
- Warm ivory backgrounds, white product surfaces, quiet borders, and restrained
  shadows establish depth. Coral remains the primary action color.
- The mark is a simple rounded asterisk. The favicon and shared wordmark use
  the same form. The filled star in illustrated banners is a separate
  [interactive companion](interactive-illustrations.md). Floating slogans and
  extra hero decorations were removed.
- The preview has a consistent identity bar, legible drafting/result regions,
  and stable outcome frames. Primary, secondary, and example-selection actions
  have distinct treatments.
- The footer groups Product, Explore, and context links. Interior pages use the
  same typography, card, example, and spacing rules as the homepage.

Fonts are bundled locally using `@fontsource-variable/dm-sans` and
`@fontsource/instrument-serif`. There are no runtime Google Fonts requests.
Their SIL Open Font License notices are distributed under `public/fonts/`.

## Interaction and accessibility

Existing entrance and scroll behavior remains shared across all pages. The
controller waits for the actual font metrics before starting, bounded to 900ms;
the existing 1.8-second fail-open bootstrap still protects slow or failed app
loads. Reduced motion and static HTML remain supported.

Settled entrance states explicitly stop opacity/translation transitions, so
focusing a control immediately makes current-screen content fully readable.
Platform links wrap under text enlargement, and flexible workspace headings
can shrink and wrap within their column.

The full browser suite passes 70 checks, including every public route, static
HTML, hydration, SEO, motion, keyboard controls, 320px layouts, 200% text sizing,
and increased text spacing. The accessibility report covers 24 page/state/
viewport combinations. This does not replace assistive-technology user testing.

## Review artifacts

The regular `artifacts/prompt-brio-*.png` files show the final layouts with
reduced motion. `artifacts/prompt-brio-page-motion.webm` records normal-motion
entrances on the homepage and interior pages. Recreate them with
`npm run preview:screenshots` and `npm run preview:motion` while the development
server is running.
