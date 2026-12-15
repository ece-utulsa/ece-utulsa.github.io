/* ═══ CHARGE DOTS v0.1 ═══
   Coloured moving charge dots, as Doug's approved C3a mockup (C3a_KCL_v3.3.0_approved_mockups.html) draws them: green for
   charge entering the node in focus, orange for charge leaving, purple for a second path. Spacing follows the current
   (closer dots, more current). Runs on the page shell's animation frame (shell v04: flows, lastT, Pause motion).
   Contents: CONSTANTS · COLOURED FLOW
   Uses from the shell: S, polyLen, ptAt, flows, lastT, DOT_SPEED (px/s). Schematic, not to scale. */

/* ═══ CONSTANTS ═══ */
const DOTS_VERSION = '0.1.0';
const CD_GAP_MIN = 11;                    /* px: smallest spacing of the coloured dots */
const CD_GAP_PER_A = 90;                  /* px·A: spacing is max(CD_GAP_MIN, CD_GAP_PER_A / i), more current = denser dots */
const CD_I_MIN = 1e-6;                    /* A: below this a path shows no dots */
const CD_R = 4.6;                         /* px, dot radius */
const CD_RING = 1.2;                      /* px, the background-coloured ring that keeps touching dots apart */
const CD_PHASE = 40;                      /* px: largest random start offset, so paths do not move in step */

/* ═══ COLOURED FLOW ═══ */
/** Dots of class cls ('f-in', 'f-out', 'f-pur') moving along polyline pts in layer, at a density set by the current I (A). */
function ChargeFlow(layer, pts, I, cls) {
  const f = { pts: pts, len: polyLen(pts), dots: [], ph: Math.random() * CD_PHASE, on: true };
  /** Set the current (A): the number of dots follows it. */
  f.set = function (i) {
    const want = i > CD_I_MIN ? Math.round(f.len / Math.max(CD_GAP_MIN, CD_GAP_PER_A / i)) : 0;
    while (f.dots.length < want) {
      f.dots.push(layer.appendChild(S('circle', { r: CD_R, 'class': cls, stroke: 'var(--bg)', 'stroke-width': CD_RING, opacity: f.on ? 1 : 0 })));
    }
    while (f.dots.length > want) f.dots.pop().remove();
    f.place(lastT);
  };
  /** Show or hide the dots. */
  f.show = function (on) { f.on = on; f.dots.forEach(function (c) { c.setAttribute('opacity', on ? 1 : 0); }); };
  /** Put the dots where they are at time t (s). */
  f.place = function (t) {
    const n = f.dots.length; if (!n) return;
    const g = f.len / n, off = (t * DOT_SPEED + f.ph) % f.len;
    f.dots.forEach(function (c, k) { const q = ptAt(f.pts, (off + k * g) % f.len); c.setAttribute('cx', q[0].toFixed(1)); c.setAttribute('cy', q[1].toFixed(1)); });
  };
  f.set(I);
  flows.push(f);
  return f;
}
