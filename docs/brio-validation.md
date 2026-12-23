# Prompt Brio validation — development build 0.2.0

Recorded December 23, 2026. These results describe local functional checks,
not a production launch or measured product-quality improvement.

- Website and extension build successfully; TypeScript checks pass.
- Backend builds using the installed official Cloudflare Vite plugin and `cf`.
- Twelve API and manifest unit checks passed. They exercise prepared outcomes, unavailable-service
  boundaries, input size/type limits, exact origins, output-state constraints,
  destination matching, and narrow browser permissions.
- Thirteen browser tests passed. They exercise sample review, consequential questions, sufficient
  requests, explicit local save/delete, preferences/reset, truthful sign-in
  status, unavailable live reviews, and mobile overflow/navigation.
- An isolated Chromium profile loads the actual unpacked extension, starts its
  service worker, captures a requested draft on an intercepted synthetic
  ChatGPT page, and renders its actual extension panel with a sample response.
  Historical fixture content is excluded; no Send action occurs.
- Four editor-adapter tests read, replace, and reject stale replacement on
  synthetic ChatGPT, Claude, Gemini, and Perplexity page structures.
- Actual extension apply/undo was also exercised with a mocked AI response on a
  synthetic page; no real model call or Send action occurred.
- The original skills-only plugin package validation and all seven Python
  package tests still pass.
- The remote development database exists; its initial three table names were
  read back after applying the schema. No real user or prompt records added.

Pending: signed-in live-site compatibility, model-backed review fidelity,
account sign-in/session sharing, deployed runtime integration, quota concurrency
and provider-failure recovery against D1, billing, accessibility audit, public
policies, Chrome review, and measurable cost or time savings.

Screenshots in `artifacts/` show the locally rendered design. Prepared sample
reviews are illustrative, not outputs from a live AI provider.

The animated hero adds four focused browser checks for playback, pause/replay,
no API calls, alternative sample outcomes, reduced motion, and stable layout.
See [hero walkthrough](hero-demo.md) for behavior and the recorded UI preview.
