# Animated hero walkthrough

The hero is a real React UI with a timed, interactive walkthrough. It uses the
existing prepared examples; it makes no model calls and requires no account or
backend connection.

The primary sequence types a draft, moves a decorative pointer to Review,
shows a brief review state, reveals the revision, then places it in the sample
chat box. It explicitly leaves sending to the user. The next two examples
demonstrate consequential questions and a sufficient request left unchanged.
The clarification example never invents the user's answers.

Visitors can pause/resume from the top of the demo, replay, select an example, click Review, and accept a
revision or keep the original. The frame stays the same height across stages
and examples. Playback pauses when the hero is outside the viewport or the tab
is hidden or an interaction inside the demo has focus; no background time accumulates. The launch draft is shortened for this illustrative walkthrough. Reduced-motion preference disables
autoplay and typing effects, and offers a manual walkthrough instead.

Four focused browser checks cover the timed sequence, absence of API calls,
pause/resume/replay, manual reduced-motion steps, both alternative outcomes,
and stable mobile layout. Existing website checks cover navigation, account
dialog, local storage, and the independent sample workspace.

`artifacts/prompt-brio-hero-demo.webm` records actual local UI playback, not a
generated product mockup. Screenshots capture the static reduced-motion view.
