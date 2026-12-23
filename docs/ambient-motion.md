# Pointer-driven tonal background

The homepage has an understated ivory, coral, and sage wash. Two broad radial
layers drift in opposite directions in response to the mouse. The white demo
frame has a very light translucent surface; its text panels remain solid.

`AmbientBackdrop.tsx` is decorative and hidden from assistive technology. It
occupies a clipped fixed layer within the homepage stacking context, does not
intercept pointer events, and reserves no layout space. It is not added to
other routes.

## Motion and performance

Mouse coordinates are normalized and eased toward a bounded target using a
180ms time constant. The maximum translation is 28px horizontally and 20px
vertically; the sage layer moves by a smaller inverse amount. Rendering uses
transform changes on prepainted gradients, without a canvas, shader, animation
library, or React state updates for each pointer move.

Animation frames stop once the target is reached. Leaving the window lets the
wash return gently to neutral; tabbing, window blur, a hidden document, inert
background content, and unmounting stop the frame loop. Reduced-motion and
coarse/touch input keep a static wash. Printing and forced colors hide it.
Without JavaScript, the background and page content remain readable.

## Contrast and verification

The strongest possible combination of both tint layers over the ivory canvas
has a conservative color bound near RGB(230, 227, 215). Calculated contrast is
about 4.8:1 for the homepage muted/coral text and over 11:1 for its main heading.
The actual radial peaks are separated; the bound assumes both are fully
superimposed. Text-bearing cards keep their opaque backgrounds.

The layout audit reports no overflow in 108 cases, and all 25 automated
accessibility scans report no violations or incomplete checks. Four new browser
regressions cover easing/settling, dynamic reduced motion, touch/CTA access,
static HTML, and print behavior. The full run passed 88 checks; its dynamic
preference-change check passed when rerun in isolation with the other eight
ambient/demo checks. Build, type, format, and whitespace checks pass.

Recording also exposed a pre-existing paused-demo issue: manual example
selection could freeze a reveal at zero opacity. Paused result/question reveals
now show immediately, with a dedicated regression.

## Preview

With `npm run dev` running, execute `npm run preview:ambient`.
The recording at
[`artifacts/prompt-brio-ambient.webm`](../artifacts/prompt-brio-ambient.webm)
shows the real pointer response. Two endpoint screenshots and the regular
homepage/mobile previews are saved in `artifacts/`.
