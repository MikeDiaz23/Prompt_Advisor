# Interactive Brio illustrations

`apps/web/src/BrioCompanion.tsx` is a reusable character for illustrated banners.
The main brand mark remains the quiet asterisk; the filled star supplies the
expressive personality in the marketing illustration.

The character now appears in the Why Brio banner and in a compact form in the
closing banners on interior pages. Future illustrated banners should reuse
this treatment rather than introduce static decorative images or unrelated
animation implementations.

```tsx
<BrioCompanion />
<BrioCompanion compact />
```

## Behavior

- First visibility starts a short greeting with a tilt and blink. It finishes
  after 2.6 seconds, then rests. It does not loop indefinitely or replay on
  every scroll back into view.
- Mouse entry cycles expressive reactions. Pointer movement produces a bounded
  tilt and a small change in the face's gaze; leaving resets the pose.
- Clicking, tapping, Enter, and Space cycle a right wink, delighted smile,
  left wink, and relaxed smile. A native button supplies keyboard interaction.
- Focus shows a happy expression and a visible focus outline. Activations
  announce a short status; decorative hover reactions do not create live-region
  announcements.
- Reduced motion disables physical movement and animated transitions. Expression
  changes still work immediately. The illustration is readable without JS.

The SVG has internal margins for every pose. Fixed aspect ratios reserve layout
space, and the compact variant wraps naturally with the closing-banner content.
The status/help text is screen-reader-only. No animation library, image service,
provider request, or backend connection is involved.

While testing the compact variant at 320px with 200% text, the surrounding page
needed stronger wrapping. Mobile gutters now stay bounded; navigation branding,
platform metadata, example columns, and eyebrow rows can wrap rather than
pushing outside the page.

## Validation and preview

Six companion regressions verify first visibility/rest, hover/gaze, keyboard
activation/status, touch, reduced motion, and compact containment. In the full
run, 80 checks passed and two extension checks timed out; both extension checks
passed when rerun in isolation. All 82 browser checks were therefore verified.
The layout audit still passes all 102 cases, and all 24 accessibility scan states
report zero violations or incomplete checks. Type and format checks also pass.

With the development server running:

```sh
npm run preview:companion
```

The recording at
[`artifacts/prompt-brio-companion.webm`](../artifacts/prompt-brio-companion.webm)
shows the greeting, hover, gaze, click, and keyboard reactions. The banner
screenshot and full Why Brio screenshot are also in `artifacts/`.
