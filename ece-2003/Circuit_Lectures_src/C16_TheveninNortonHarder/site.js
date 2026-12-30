/* C16 v2.0.0 site addition, not on the page Doug played: on the page, a jump to a slide (the nav's links and Back to the
   lecture) stops 60 px (110 px on narrow screens) below the top, but the sticky nav is taller than that once its links
   wrap (85 px at 1130 px wide, 161 px on a phone), so the slide's kicker, and on a phone part of its heading, landed
   under the nav. The sections' scroll margin now follows the nav's measured height (additions.css adds the gap). */

// ── SITE ADDITIONS ───────────────────────────────────────────────────────────────────────────────
/** Store the sticky nav's height (px) as --nav-h, which the sections' scroll margin uses. */
function navMargin() { document.documentElement.style.setProperty('--nav-h', document.querySelector('nav').getBoundingClientRect().height + 'px'); }
navMargin();
addEventListener('resize', navMargin);
// ── END SITE ADDITIONS ───────────────────────────────────────────────────────────────────────────
