# Shared page entrances

Progressive entrances are a standing product requirement, recorded in the root
[`AGENTS.md`](../AGENTS.md). New pages and content should inherit this behavior
without another request from the user.

The website mounts one controller through `usePageMotion()` in `App.tsx`.
It discovers headings, paragraphs, shared cards, and other content units across
the page. Initial visible content enters in reading order. Later units enter
when they reach the viewport, then remain visible when revisited. Newly inserted
sections are discovered through a MutationObserver.

The treatment is a small 18px upward movement and opacity entrance, using a
620ms fade and 780ms movement with a gentle ease-out. Siblings stagger by 75ms,
capped at 300ms. Layout space is preserved throughout. Settled elements remove
the animation hints so the page does not retain unnecessary compositing layers.

## Future additions

- Use ordinary semantic headings, paragraphs, and the shared card layouts.
  These already participate in the global behavior.
- Add `data-motion-unit` to a new composite that should enter together, rather
  than animating all its contents separately.
- Use `data-motion-skip` for live content or widgets that must update immediately.
  Workspaces and the hero demo already animate only their containing frame;
  their live text, controls, and announcements are not repeatedly animated.
- Extend the shared rules for a new layout type. Avoid page-specific motion
  libraries or repeated animation implementations.

## Accessibility, content, and resilience

The bootstrap in `apps/web/index.html` prevents a content flash before hydration.
The controller also waits for the self-hosted typefaces, bounded to 900ms, so
entrances start with stable text metrics.
If application scripts fail or are slow, it releases the initial gate after
1.8 seconds. If the page was already painted by that fallback, initialization
leaves visible content alone rather than hiding it again.

All SEO content stays in the prerendered HTML. There is no loading spinner,
artificial fetch delay, or deferred rendering of article content. Without
JavaScript, the complete static page is readable. Missing observer support
also leaves content visible.

Reduced-motion preference disables the entrance treatment, including changes
to that preference during a visit. Keyboard/programmatic focus immediately
settles the focused unit and current-screen content. Hash targets, browser Find,
and printing expose content without waiting for an animation. Focus rings and
live interaction feedback keep their existing behavior.

The static contrast scans use reduced motion. Normal-motion tests separately
cover sequencing, preserved layout space, scrolling, one-time reveals, new
unannotated sections, focus, preference changes, hash links, printing, and
script/observer failures. All 70 browser tests pass, including the existing
accessibility, static HTML, SEO, workspace, extension, and demo regressions.

## Preview

Run `npm run dev`, then browse any public page or run:

```sh
npm run preview:motion
```

[`artifacts/prompt-brio-page-motion.webm`](../artifacts/prompt-brio-page-motion.webm)
records the real homepage and two interior pages, including first load and
scroll reveals. The regular screenshot captures continue to use reduced motion
so exported full-page screenshots show all content.
