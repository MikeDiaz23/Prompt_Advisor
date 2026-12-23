// Shared artwork for React, the favicon, and the extension launcher/icons.
export const BRIO_INK = '#67465d';
export const BRIO_BOWL =
  'M32 24a11 11 0 1 1-22 0 11 11 0 0 1 22 0Zm-6.5 0a4.5 4.5 0 1 0-9 0 4.5 4.5 0 0 0 9 0Z';
export const BRIO_MARK_ART = `<g fill="var(--brio-ink, ${BRIO_INK})"><rect x="8" y="5" width="7" height="30" rx="3.5"/><path d="${BRIO_BOWL}" fill-rule="evenodd"/><ellipse cx="26" cy="7" rx="6" ry="2.8" transform="rotate(-35 26 7)"/></g>`;
export const BRIO_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" aria-hidden="true">${BRIO_MARK_ART}</svg>`;
