# Responsive layout refinement

Website composition lives in `apps/web/src/responsive.css`, loaded after the
shared product and website theme styles. The extension retains its shared
workspace styles. All homepage sections and character interactions remain.

## Layout decisions

- The header uses one row until a container query switches to the compact menu.
  Container em units account for enlarged text. Phone sign-in and preview actions
  move into the menu, with focus, Escape, and account-dialog access preserved.
- The hero stays side by side from 960px upward, with fluid type and gutters.
  At 700–959px, the headline and introduction share a row above the demo.
  Phones use a centered two-line headline, concise benefit copy, and a single
  action row so the product is visible in the first viewport.
- The mobile demo uses tighter stable frame sizes and equal-width example tabs
  where space permits. The narrowest screens keep full-width labels. No content
  is clipped to achieve these sizes.
- Tablet editorial cards use two columns, with the final odd card spanning both.
  Pricing cards share content rows so prices and actions align. Supporting token
  details form three tablet columns and stack on phones.
- Platform and footer groups reflow with text size as well as viewport width.
  The footer's company links become a separate row on phones. Closing character
  banners wrap their text and action without leaving an orphaned right-hand CTA.

## Measured improvements

Measurements use loaded fonts, reduced motion, and the launch example.

| Measurement | Before | After |
| --- | ---: | ---: |
| 960px closed header height | 139px | 73px |
| 1024px demo start from page top | 764px | 140px |
| 768px demo start from page top | 764px | 407px |
| 390px demo frame height | 938px | 808px |

## Verification

The complete 96-test browser suite passed. The two new first-viewport tests
also passed after the final short-screen type adjustment. They check seven phone
width/height combinations with normal and reduced motion, with no scrolling: the
headline is centered, the primary action is visible, and the first draft line
sits inside the viewport. The product panel starts at 394px on a 320×568 screen
and at 445px on a 390×844 screen. Enlarged text retains natural reflow. Header geometry is checked every 20px from 320 to 1440
(57 widths), including enlarged text and compact-menu keyboard access.

The expanded layout audit covers 13 viewport widths across 18 routes, plus
18 enlarged-text cases: 252 checks with no overflow findings. All 25 automated
accessibility scans report no violations. The existing banner-gradient contrast
review remains in `docs/color-system.md`; axe cannot measure that gradient.

Visual captures include the homepage at 390, 768, 960, 1120, and 1440px, the
768px walkthrough and pricing page, 700px integrations page, 390px guide, and
open phone menu. First-screen-only captures at 320×568, 390×844, 475×680, and
600×680 show the actual initial product visibility. Run `npm run preview:responsive` with the local dev server
running to refresh `artifacts/responsive/`.
