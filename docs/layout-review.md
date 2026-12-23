# Container and overflow review

The reported step numbers used 14–16px circles even after their text grew.
Their markers now use text-relative dimensions, refuse to shrink, center their
contents, and let the surrounding steps wrap. Check icons also scale with text.
The retired decorative sticker and its fixed-size/responsive rules were removed
from the component and styles rather than left hidden by a CSS override.

The broader review found footer columns and pricing cards could overflow their
own boxes when text was doubled and spacing increased. Their grids now derive
the column count from the space available to the content. Footer links and plan
badges can wrap within their containers.

## Repeatable coverage

With `npm run dev` running, run `npm run audit:layout`. The report at
[`artifacts/layout-audit.json`](../artifacts/layout-audit.json) covers:

- All 16 public routes and the workspace at 320, 390, 768, 1024, and 1440px.
- Those same 17 routes at 1280px with 200% text sizing and increased line,
  letter, word, and paragraph spacing.

All **102 checks** report zero overflow findings. The audit checks element
scroll dimensions as well as document width, so overflow inside a column is not
missed merely because the whole page has no horizontal scrollbar. It excludes
screen-reader-only content and intentional scrolling inputs. Vertical checks
focus on painted, bordered, or clipped boxes; natural display-font ink outside
an unboxed line-height is not automatically treated as clipping.

Six browser regressions cover route layouts, enlarged text, the numeric markers
with their visual layout enabled, a 30-item saved count, long unbroken saved
text, preferences, and the account dialog. The actual extension panel also runs
the shared containment check. All **76 browser tests** pass, along with the
production build, type checking, format checking, and whitespace validation.

New layouts should use intrinsic sizing, text-relative number markers, and
wrapping grids. Do not mask meaningful overflow with `overflow: hidden` or
smaller text. Keep the shared layout audit in addition to accessibility checks.
