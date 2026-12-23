# Pointer-driven tonal background

The homepage has an understated cool off-white, violet, and cyan wash. Two broad radial
layers drift in opposite directions in response to the mouse. The white demo
frame has a very light translucent surface; its text panels remain solid.

`AmbientBackdrop.tsx` is decorative and hidden from assistive technology. It
occupies a clipped fixed layer within the homepage stacking context, does not
intercept pointer events, and reserves no layout space. It is not added to
other routes.

## Motion and performance

Mouse coordinates are normalized and eased toward a bounded target using a
180ms time constant. The maximum translation is 180px horizontally and 120px
vertically; the cyan layer moves by a smaller inverse amount. Rendering uses
transform changes on prepainted gradients, without a canvas, shader, animation
library, or React state updates for each pointer move.

The color fields are concentrated enough to see around the preview. The larger
travel replaces the original 28px/20px drift, which was difficult to perceive.
Peak tint opacity is unchanged, preserving the existing contrast bound.

Animation frames stop once the target is reached. Leaving the window lets the
wash return gently to neutral; tabbing, window blur, a hidden document, inert
background content, and unmounting stop the frame loop. Reduced-motion and
coarse/touch input keep a static wash. Printing and forced colors hide it.
Without JavaScript, the background and page content remain readable.

## Contrast and verification

The strongest possible combination of both tint layers over the cool off-white canvas
has a conservative color bound near RGB(209, 226, 251). Calculated contrast is
about 4.77:1 for muted text, 4.65:1 for violet text, and over 13:1 for the main heading.
The actual radial peaks are separated; the bound assumes both are fully
superimposed. Text-bearing cards keep their opaque backgrounds.

The palette refresh passed all 90 browser checks and 108 layout audit cases.
The more visible wash passes 15 focused ambient/demo/layout checks, including
reduced motion, pointer easing, touch access, and static HTML. The 25 accessibility scans report no violations;
the voice banner's violet-to-cyan gradient requires manual contrast review,
recorded in `docs/color-system.md`. Build, type, format, and whitespace checks pass.

Recording also exposed a pre-existing paused-demo issue: manual example
selection could freeze a reveal at zero opacity. Paused result/question reveals
now show immediately, with a dedicated regression.

## Preview

With `npm run dev` running, execute `npm run preview:ambient`.
The recording at
[`artifacts/prompt-brio-ambient.webm`](../artifacts/prompt-brio-ambient.webm)
shows the real pointer response. Two endpoint screenshots and the regular
homepage/mobile previews are saved in `artifacts/`.
