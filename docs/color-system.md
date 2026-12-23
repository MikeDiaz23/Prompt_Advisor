# Brio color system

Shared tokens live in `packages/ui/palette.css` and load in both the website
and extension workspace. The logo fallback, favicon, generated extension PNGs,
and isolated extension launcher use the same violet. Actual AI platform logos
retain their own artwork and colors.

| Role | Color |
| --- | --- |
| Canvas | Cool off-white `#f7f8ff` |
| Text | Ink navy `#141a31` |
| Secondary text | Slate `#566078` |
| Primary action / logo | Electric violet `#5b3df5` |
| Action hover | Deep violet `#4828d6` |
| Accent surfaces | Violet `#eeeaff`, cyan `#e9f9fc` |
| Cards | White `#ffffff` |

The content, editorial typefaces, existing sections, character interactions,
progressive entrances, and finite pointer-responsive background are preserved.
Error colors remain distinct from the brand and pair with explanatory text.

## Contrast review

White on the primary action is 6.12:1. Over the conservative combined bound
of the two ambient tints (RGB 209, 226, 251), slate text is 4.77:1, violet text
is 4.65:1, and ink text exceeds 13:1. The true tint peaks are separated.

Automated audits found no WCAG A/AA rule violations across 25 states and no
overflow across 108 route/viewport/text-size cases. Axe cannot resolve the
voice banner's background gradient, so its contrast is reviewed separately.
All gradient channels remain at least RGB(233, 234, 252); this conservative
lower bound is lighter than the combined ambient bound in every channel.
The banner uses slate and ink text, which therefore exceed 4.77:1 and 13:1
respectively across the complete gradient. No contrast exceptions were added
to the audit or test configuration.

All 90 existing browser tests pass, including the actual unpacked extension,
reduced motion, touch, keyboard access, SEO content, and both homepage sections.
