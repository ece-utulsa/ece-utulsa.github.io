/* C5 COMPLEX ALGEBRA AND PHASORS v2.1.0 (C5_Phasors/lecture.js)
   The page "Complex Algebra and Phasors: slide mockups" (SHA-256 90f1ace4…22870; Week 2 briefing of 22 Dec 2026): the
   opening, five staged slides (three forms of a complex number; complex algebra; Euler, the turning arrow and the phasor;
   KCL with phasors; a worked example), a Your-turn problem, the summary with a checked exit ticket, the phasor calculator
   lab and four experiments with a worksheet. Slide 3 shows in two steps why d/dt becomes jω (Doug, 29 Dec 2026). The page markup is C5_Phasors/body.html; this script runs each player and its staged
   parts, draws the complex planes, the turning arrow, the waves and the lab, places the moving labels clear of the arrows
   and keeps the worksheet. Built on shell v07 and core/v2 (its number format and DOM builders only: the complex arithmetic
   is this file's own, below: CQ-C5-003 kept, see the v2.1.0 spec).
   Model: sinusoidal steady state at one frequency ω. Cosine reference: v(t) = Vm cos(ωt + φ) ↔ the phasor V = Vm∠φ =
   Vm e^(jφ), so v(t) = Re{V e^(jωt)}. Peak values. Angles in degrees, anticlockwise from the positive real axis; the angle
   of z = x + jy is atan2(y, x), from −180° to 180°; the angle of 0 is undefined, and the page says so where it can occur.
   Slide 4: i2 = 5 cos ωt A and i3 = 3 cos(ωt − 36.87°) A leave node A, so KCL gives i1 = i2 + i3 (currents in A, the
   reference directions of the KCL lecture's circuit). Worked example: voltages in V, the ratio 5∠45° in Ω, the current in A.
   Screen geometry: every complex plane draws 1 unit as a fixed number of px, real part to the right and imaginary part UP
   (SVG y grows downwards, so y_px = cy − im·scale). Turning arrows are slowed down for display (ω on screen 1.2 rad/s). */

/* TABLE OF CONTENTS
   1. CONSTANTS        named numbers: planes, arrows, label placement, animation, the numbers the slides show, lab, worksheet
   2. COMPLEX NUMBERS  this lecture's own small complex helpers (rectangular pairs, polar in degrees)
   3. FIGURE HELPERS   number format, setting lines and text, arrow and label geometry, label placement
   4. STAGED SLIDES    the players: opening, slides 1 to 5
   5. ANIMATION        slide 3's turning arrow, slide 4's time cursor, the lab's waves; Freeze motion and reduced motion
   6. EXIT TICKET      the checked exit ticket
   7. LAB              the phasor calculator
   8. WORKSHEET        name, section, date and the four experiments: stored, restored with checks, exported
   9. START            the model check and startLecture() */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = Math.PI / 180;                /* rad per degree */
const ZERO = 0.005;                       /* a value smaller than this shows as 0 (half the last shown digit at 2 decimals) */
const ARG_EPS = 1e-12;                    /* relative size below which an imaginary part is rounding left-over: the angle
                                             of −5 + j1e−16 is 180°, not 180° − 1e−14° shown as −180.00° */
/* Complex planes (px in each figure's 680×340 viewBox): origin, px per unit, and the box of grid lines. */
const P1 = { cx: 190, cy: 170, s: 26, box: [34, 14, 346, 326], arcR: 34 };     /* slide 1: x and y −5 to 5 in steps of 0.5 */
const P2 = { cx: 108, cy: 170, s: 22, box: [20, 38, 350, 302] };                /* slide 2 */
const P3 = { cx: 150, cy: 170, r: 110, wave0: 290, waveDx: 3.6, waveN: 100, waveSpan: 6, axX0: 30, axX1: 660, axTop: 40, axBot: 300, h: 340 };   /* slide 3: circle radius px;
                                             the traced wave starts at x = 290 px, 3.6 px per step, 100 steps spanning 6 s */
const P4 = { x0: 350, cy: 170, dx: 2.63, n: 120, amp: 16, cycles: 2, cur: 315.6, cy0: 40, cy1: 300 };   /* slide 4's time panel:
                                             x from 350 px, 2.63 px per step, 120 steps over 2 periods, 16 px per A; cursor
                                             runs 315.6 px between y 40 and 300 px */
const PL = { cx: 170, cy: 170, s: 14, half: 154, w0: 350, wdx: 3.16, wn: 100, wAmp: 10, wMax: 12 };   /* lab: plane origin, 14 px
                                             per unit, grid ±154 px (±11 units); waves from x = 350 px, 3.16 px per step,
                                             100 steps over 2 periods, 10 px per unit, drawn up to 12 units */
/* Arrows: the page's markers (10×10 box, tip at 10, refX 8, size 5 stroke widths), so in stroke widths sw the head's tip is
   1 sw past the line's end, its back 4 sw before it, and it is 2.5 sw either side of the line. */
const HEAD = { tip: 1, back: 4, half: 2.5 };
const SW = { arrow: 6, dashed: 4, line: 3, curve: 4.2, thin: 2.6 };   /* px: stroke widths (c5.css .arr, .arr.dsh, .proj and
                                             .axis, .wv, .ring2) used to keep labels clear */
const LABEL_GAP = 3;                      /* px: the least gap between a label and an arrow, a line or another label */
const EDGE_GAP = 3;                       /* px: the least gap between a label and the edge of its plane */
const RING_DIRS = 24;                     /* directions tried on each ring of label spots */
const RING_MAX = 176;                     /* px: the farthest ring of label spots */
const RING_STEPS = 48;                    /* segments used for a circle or arc when labels are kept clear of it */
/* Animation (display only: slowed down, not to scale). */
const W_DISP = 1.2;                       /* rad/s: how fast the arrows turn on screen */
const S3_PHI = 40;                        /* °: slide 3's starting angle φ from stage 4 */
const S3_VM = 0.8;                        /* slide 3's amplitude Vm from stage 4 (the circle is 1) */
const S3_THETA1 = 45;                     /* °: slide 3's fixed angle at stage 1 */
const S3_DER = 0.85;                      /* slide 3: the jωV arrow is drawn at 0.85 of the arrow's length (not to scale) */
const S3_STEP1 = 6, S3_STEP2 = 7;         /* slide 3's stages: why d/dt becomes jω, step 1 (turning) and step 2 (frozen) */
const S3_FROZEN = [5, 7];                 /* slide 3's stages drawn at t = 0 */
const SUP = { dy: -8, subDy: 5, size: 15 };   /* px: a superscript's raise, a subscript's drop and their size in an SVG label */
const AXIS_HW = 1.5;                      /* px: half an axis's width, kept clear by labels */
const NEAR_MARGIN = '200px';              /* a section this close to the screen counts as on it (CQ-C5-001) */
const LAB_LABEL_R = 22;                   /* px: first ring of spots tried around a lab arrow's tip for its label */
const BEYOND = { d0: 14, d1: 40, step: 6, dy: 6 };   /* px: label spots beyond an arrow's tip (from, to, step; baseline drop) */
const AROUND = { step: 16, r0: 10, dy: 6 };          /* px: label rings around a point (ring step, first ring, baseline drop) */
const CURSOR_RATE = 0.15;                 /* slide 4: cursor sweeps per second of animation time */
const DT_MAX = 0.05;                      /* s: the most animation time one frame may add (after a pause or a slow frame) */
/* Numbers the slides show, checked against this file's complex arithmetic in checkModel and against Python by hand
   (tests/independent_check.py). Rectangular as [re, im]; polar as [magnitude, angle in degrees]. */
const SHOWN = {
  z: { x: 4, y: 3, r: 5, deg: 36.87, rad: 0.64 },
  alg: { A: [4, 3], B: [1, -2], polA: [5, 36.87], polB: [2.24, -63.43], add: [5, 1], sub: [3, 5], mul: [10, -5], polMul: [11.18, -26.57],
    div: [-0.4, 2.2], polDiv: [2.24, 100.3], jA: [-3, 4], conj: [4, -3], AconjA: 25 },
  kcl: { I2: [5, 0], I3: [3, -36.87], I3r: [2.4, -1.8], I1r: [7.4, -1.8], I1: [7.62, -13.67], peaks: 8 },
  worked: { V1: [10, 30], V2: [5, -60], V1r: [8.660, 5.000], V2r: [2.500, -4.330], Vr: [11.160, 0.670], V: [11.18, 3.43], Z: [5, 45], I: [2.24, -41.57] },
  exit: { q1: 5, q2: 45, q3: -20, q4: 8.72, q4A: [6, 0], q4B: [4, -60] },   /* PPR-C5-006: q4 no longer repeats slide 4 */
  exp: { e1: 0, e2: [7.07, 45], e3: 90, e4: [11.18, 3.43] }
};
const KCL_SCALE = 26;                     /* px per A on slide 4's phasor plane (origin 120, 170) */
const KCL_O = [120, 170];
const WORK_SCALE = 26;                    /* px per V on the worked example's plane (origin 46, 176) */
const WORK_O = [46, 176];
/* Lab. */
const LAB_DEF = { Am: 5, Aa: 0, Bm: 3, Ba: -35, op: '+' };   /* as the lab opens */
const OPS = { '+': '+', '-': MINUS, '*': '×', '/': '÷' };
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Euler', 'Wessel and Argand', 'Heaviside', 'Steinmetz'],
  s1: ['j', 'x + jy', 'r∠θ', 'Exponential', 'Converting', 'Try it'],
  s2: ['A + B', 'A − B', 'A × B', 'A ÷ B', '× j', 'Conjugate'],
  s3: ['Euler', 'θ = ωt', 'Its shadow', 'Any sinusoid', 'The phasor', 'Why jω: 1', 'Why jω: 2'],
  s4: ['Two currents', 'Phasors', 'Add', 'Polar', 'In time', 'Not 8'],
  s5: ['Phasors', 'Rectangular', 'Add', 'Polar', 'In time', 'Divide']
};
/* Your-turn problem for the shell's yourTurns() (decision D1; schema: shell/v07/shell.js, YOUR TURN). Answers in V and
   degrees, recomputed by tests/independent_check_c5_phasors.py: 10∠30° + 10∠−90° = 8.660 − j5 = 10∠−30° V. */
const YT_V = { A: [10, 30], B: [10, -90] };   /* the two phasors, [V, °] */
const YOUR_TURN = [{
  id: 'yt5',
  problem: ['Two voltages in series add: v_1 = 10 cos(ωt + 30°) V and v_2 = 10 cos(ωt − 90°) V.',
    'Find v = v_1 + v_2 as a phasor V = |V|∠θ: its magnitude |V| and its angle θ.'],
  tol: 0.1,
  fields: [{ k: 'a', name: '|V|', ans: 10, unit: 'V' }, { k: 'b', name: 'θ', ans: -30, unit: '°' }],
  wrong: [
    { k: 'a', val: 20, msg: '20 V adds the peaks. The phasors are 120° apart: add them as complex numbers.' },
    { k: 'a', val: 0, msg: 'The two do not cancel: they are 120° apart, not 180°.' },
    { k: 'b', val: -60, msg: '−60° adds the angles. Adding phasors adds their real and imaginary parts, not their angles.' },
    { k: 'b', val: 30, msg: '+30° is the angle of v_1 alone. Add the imaginary parts: 5 − 10 = −5.' },
    { k: 'b', val: 150, msg: '150° is 180° from the answer: x = 8.66 is positive, so no 180° is added.' }
  ],
  hints: ['Write each phasor in rectangular form: 10∠30° = 8.66 + j5 and 10∠−90° = −j10.',
    'Add the parts, then go back to polar: |V| = √(x² + y²), θ = tan⁻¹(y/x) (here x > 0).'],
  retry: 'Not yet. Convert both to rectangular form, add, and convert back.'
}];
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── COMPLEX NUMBERS ──────────────────────────────────────────────────────────────────────────────
/* A complex number is a pair [re, im]; polar values are [magnitude, angle in degrees]. */
/** Sum p + q. */
function zAdd(p, q) { return [p[0] + q[0], p[1] + q[1]]; }
/** Difference p − q. */
function zSub(p, q) { return [p[0] - q[0], p[1] - q[1]]; }
/** Product p q. */
function zMul(p, q) { return [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]]; }
/** Quotient p / q, or null when q is 0 (no quotient). */
function zDiv(p, q) { const d = q[0] * q[0] + q[1] * q[1]; return d === 0 ? null : [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; }
/** Conjugate of p. */
function zConj(p) { return [p[0], -p[1]]; }
/** Magnitude |p|. */
function zAbs(p) { return Math.hypot(p[0], p[1]); }
/** Angle of p in degrees, atan2 (−180° to 180°); an imaginary part that is only rounding left-over counts as 0. */
function zDeg(p) { const im = Math.abs(p[1]) <= ARG_EPS * Math.abs(p[0]) ? 0 : p[1]; return Math.atan2(im, p[0]) / DEG; }
/** The number of magnitude m at angle a degrees. */
function zPol(m, a) { return [m * Math.cos(a * DEG), m * Math.sin(a * DEG)]; }
// ── END COMPLEX NUMBERS ──────────────────────────────────────────────────────────────────────────

// ── FIGURE HELPERS ───────────────────────────────────────────────────────────────────────────────
/** x to 2 decimals with a true minus; below ZERO it shows as 0.00. */
function f2(x) { return num(Math.abs(x) < ZERO ? 0 : x, 2); }
/** A slider value as typed (4, 0.5, −35), with a true minus. */
function sv(x) { return String(x).replace('-', MINUS); }
/** z as "a + jb" or "a − jb", both parts to 2 decimals. */
function rect2(z) { const im = Math.abs(z[1]) < ZERO ? 0 : z[1]; return f2(z[0]) + (im < 0 ? ' ' + MINUS + ' ' : ' + ') + 'j' + f2(Math.abs(im)); }
/** Set the end points of line id (px). */
function setLine(id, x1, y1, x2, y2) { const e = $(id); e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', x2); e.setAttribute('y2', y2); }
/** Set the text of id, and its position if x is given (px). */
function setTxt(id, t, x, y) { const e = $(id); if (e.textContent !== t) e.textContent = t; if (x !== undefined) { e.setAttribute('x', x); e.setAttribute('y', y); } }
/** Distance (px) from point (px, py) to segment s = [x1, y1, x2, y2]. */
function ptSeg(px, py, s) {
  const dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy;
  const u = L2 ? Math.max(0, Math.min(1, ((px - s[0]) * dx + (py - s[1]) * dy) / L2)) : 0;
  return Math.hypot(px - s[0] - u * dx, py - s[1] - u * dy);
}
/** Distance (px) from point (px, py) to box b = {x, y, w, h}; 0 inside. */
function ptBox(px, py, b) { return Math.hypot(Math.max(b.x - px, 0, px - b.x - b.w), Math.max(b.y - py, 0, py - b.y - b.h)); }
/** Whether segment s crosses box b (Liang–Barsky clipping). */
function segCrosses(s, b) {
  const dx = s[2] - s[0], dy = s[3] - s[1];
  const p = [-dx, dx, -dy, dy], q = [s[0] - b.x, b.x + b.w - s[0], s[1] - b.y, b.y + b.h - s[1]];
  let t0 = 0, t1 = 1;
  for (let k = 0; k < 4; k++) {
    if (p[k] === 0) { if (q[k] < 0) return false; continue; }
    const t = q[k] / p[k];
    if (p[k] < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t0 > t1) return false;
  }
  return true;
}
/** Distance (px) between segment s and box b; 0 if they touch. */
function segBox(s, b) {
  if (segCrosses(s, b)) return 0;
  return Math.min(ptBox(s[0], s[1], b), ptBox(s[2], s[3], b), ptSeg(b.x, b.y, s), ptSeg(b.x + b.w, b.y, s), ptSeg(b.x, b.y + b.h, s), ptSeg(b.x + b.w, b.y + b.h, s));
}
/** Keep-clear shapes of an arrow from (x1, y1) to (x2, y2) drawn sw px wide: its shaft and its head (the head as a band
    2.5 sw either side, from 4 sw before the end to 1 sw past it). */
function arrowObs(x1, y1, x2, y2, sw) {
  const L = Math.hypot(x2 - x1, y2 - y1);
  if (!L) return [];
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  return [{ s: [x1, y1, x2, y2], hw: sw / 2 },
    { s: [x2 - HEAD.back * sw * ux, y2 - HEAD.back * sw * uy, x2 + HEAD.tip * sw * ux, y2 + HEAD.tip * sw * uy], hw: HEAD.half * sw }];
}
/** Keep-clear segments of a polyline pts [[x, y], ...] drawn sw px wide. */
function polyObs(pts, sw) { const out = []; for (let k = 1; k < pts.length; k++) out.push({ s: [pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]], hw: sw / 2 }); return out; }
/** Points of an arc of radius r (px) about (cx, cy) from angle a0 to a1 (degrees, anticlockwise on screen). */
function arcPts(ox, oy, r, a0, a1) {
  const n = Math.max(2, Math.ceil(RING_STEPS * Math.abs(a1 - a0) / 360)), out = [];
  for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * DEG; out.push([ox + r * Math.cos(a), oy - r * Math.sin(a)]); }
  return out;
}
/** Box of a shown text element (its own SVG units), or null when it holds nothing. */
function textBox(el) { if (!el.textContent) return null; const b = el.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }
/** Whether box b keeps clear of every shape in obs and stays inside area [x0, y0, x1, y1]. */
function clear(b, obs, area) {
  if (b.x < area[0] + EDGE_GAP || b.y < area[1] + EDGE_GAP || b.x + b.w > area[2] - EDGE_GAP || b.y + b.h > area[3] - EDGE_GAP) return false;
  return obs.every(function (o) {
    if (o.b) return b.x + b.w + LABEL_GAP <= o.b.x || o.b.x + o.b.w + LABEL_GAP <= b.x || b.y + b.h + LABEL_GAP <= o.b.y || o.b.y + o.b.h + LABEL_GAP <= b.y;
    return segBox(o.s, b) >= o.hw + LABEL_GAP;
  });
}
/** Put label el at the first candidate [x, y, anchor] where it keeps clear of obs inside area; returns its box (added to
    obs, so later labels keep clear of it). If none is clear (no case on this page), the first candidate is used. */
function place(el, cands, obs, area) {
  if (!el.textContent) return null;
  for (let k = 0; k < cands.length; k++) {
    el.setAttribute('x', cands[k][0].toFixed(1)); el.setAttribute('y', cands[k][1].toFixed(1)); el.setAttribute('text-anchor', cands[k][2]);
    const b = textBox(el);
    if (clear(b, obs, area)) { obs.push({ b: b }); return b; }
  }
  el.setAttribute('x', cands[0][0].toFixed(1)); el.setAttribute('y', cands[0][1].toFixed(1)); el.setAttribute('text-anchor', cands[0][2]);
  const b = textBox(el); obs.push({ b: b }); return b;
}
/** Candidate label spots around point (x, y): the preferred ones first, then rings of RING_DIRS directions at growing
    distance out to RING_MAX px. Each is [x, y, 'middle'] with the text's middle at that point (baseline 6 px below it). */
function around(x, y, first, r0) {
  const out = (first || []).slice();
  for (let r = r0 || AROUND.step; r <= RING_MAX; r += AROUND.r0) for (let k = 0; k < RING_DIRS; k++) { const a = k * 2 * Math.PI / RING_DIRS; out.push([x + r * Math.cos(a), y + AROUND.dy - r * Math.sin(a), 'middle']); }
  return out;
}
/** Spots just beyond the tip of an arrow from (x1, y1) to (x2, y2) drawn sw px wide, nearest first. */
function beyondTip(x1, y1, x2, y2, sw) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, out = [];
  for (let d = BEYOND.d0; d <= BEYOND.d1; d += BEYOND.step) out.push([x2 + (HEAD.tip * sw + d) * ux, y2 + (HEAD.tip * sw + d) * uy + BEYOND.dy, 'middle']);
  return out;
}
/** Set an SVG label to parts: each a string, {sup: text} drawn raised and smaller (a true exponent, PPR-C5-003) or
    {sub: text} drawn lowered and smaller (a subscript, item 12). */
function setRich(id, parts) {
  const e = $(id), key = JSON.stringify(parts);
  if (e.dataset.rich === key) return;
  e.dataset.rich = key;
  while (e.firstChild) e.removeChild(e.firstChild);
  let off = 0;                            /* px: the baseline offset so far */
  parts.forEach(function (p) {
    const t = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'), to = typeof p === 'string' ? 0 : p.sup !== undefined ? SUP.dy : SUP.subDy;
    if (to !== off) t.setAttribute('dy', to - off);
    off = to;
    if (typeof p !== 'string') t.setAttribute('font-size', SUP.size);
    t.textContent = typeof p === 'string' ? p : p.sup !== undefined ? p.sup : p.sub;
    e.appendChild(t);
  });
}
/** Keep-clear boxes of the static labels of an SVG (the axis names). */
function staticObs(ids) { return ids.map(function (e) { return { b: textBox(e) }; }); }
// ── END FIGURE HELPERS ───────────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear); the current stage's side-panel row is ringed
   (.now) and its chip pressed. A chip plays its stage. */
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** Slide 1: the number z = x + jy from the sliders, its projections, angle arc, length, and the three forms. */
function z1() {
  const zx = $('zx'), zy = $('zy'), x = +zx.value, y = +zy.value, z = [x, y], r = zAbs(z), th = zDeg(z);
  const ox = P1.cx, oy = P1.cy, X = ox + x * P1.s, Y = oy - y * P1.s, none = r < ZERO;   /* px: origin (ox, oy; CQ-C5-004) */
  zx.setAttribute('aria-valuetext', sv(x)); zy.setAttribute('aria-valuetext', sv(y));
  setLine('z1v', ox, oy, X, Y); $('z1v').classList.toggle('away', none);
  $('z1d').setAttribute('cx', X); $('z1d').setAttribute('cy', Y);
  setLine('z1px', X, oy, X, Y); setLine('z1py', ox, Y, X, Y);
  const R = P1.arcR, a = th * DEG;
  $('z1arc').setAttribute('d', none ? '' : 'M' + (ox + R) + ',' + oy + ' A' + R + ',' + R + ' 0 0,' + (th >= 0 ? 0 : 1) + ' ' + (ox + R * Math.cos(a)).toFixed(1) + ',' + (oy - R * Math.sin(a)).toFixed(1));
  setTxt('fr', 'z = ' + sv(x) + (y < 0 ? ' ' + MINUS + ' ' : ' + ') + 'j' + Math.abs(y));
  setTxt('fp', none ? 'z = 0, angle undefined' : 'z = ' + f2(r) + ' ∠ ' + f2(th) + '°');
  setRich('fe', none ? ['z = 0, angle undefined'] : ['z = ' + f2(r) + ' e', { sup: 'j' + f2(th * DEG) + ' rad' }, '  (θ in radians)']);
  setTxt('z1xt', 'x = ' + sv(x)); setTxt('z1yt', 'y = ' + sv(y));
  setTxt('z1th', none ? '' : 'θ = ' + f2(th) + '°'); setTxt('z1rt', 'r = ' + f2(r));
  /* labels: keep clear of the arrow, the projections, the arc, the axes, the point and each other */
  const box = P1.box, obs = arrowObs(ox, oy, X, Y, SW.arrow).concat(
    { s: [X, oy, X, Y], hw: SW.line / 2 }, { s: [ox, Y, X, Y], hw: SW.line / 2 },
    { s: [box[0], oy, box[2], oy], hw: SW.line / 2 }, { s: [ox, box[1], ox, box[3]], hw: SW.line / 2 },
    { b: { x: X - 7, y: Y - 7, w: 14, h: 14 } }, staticObs([$('z1real'), $('z1imag')]),
    none ? [] : polyObs(arcPts(ox, oy, R, 0, th), SW.thin));
  const mx = (ox + X) / 2, my = (oy + Y) / 2, side = y >= 0 ? 1 : -1;
  const xs = [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, -100];
  place($('z1xt'), around(mx, oy, xs.map(function (d) { return [mx + d, oy + (side > 0 ? 22 : -10), 'middle']; })
    .concat(xs.map(function (d) { return [mx + d, oy + (side > 0 ? -10 : 22), 'middle']; })), 24), obs, box);
  const ys = [0, 18, -18, 36, -36, 54, -54, 72, -72];
  place($('z1yt'), around(X, my, ys.map(function (d) { return [X + 8, my + 5 + d, 'start']; }).concat(ys.map(function (d) { return [X - 8, my + 5 + d, 'end']; })), 24), obs, box);
  if (!none) {
    const b = th / 2 * DEG;
    place($('z1th'), around(ox + 58 * Math.cos(b), oy - 58 * Math.sin(b), [[ox + 40, oy + (th >= 0 ? -8 : 22), 'start']], 20), obs, box);
  }
  const L = Math.hypot(X - ox, Y - oy) || 1, nx = -(Y - oy) / L, ny = (X - ox) / L;   /* unit normal to the arrow */
  const rc = [[mx - 60, my - 6, 'start']];
  for (let d = 22; d <= 70; d += 12) { rc.push([mx + nx * d, my + ny * d + 6, 'middle'], [mx - nx * d, my - ny * d + 6, 'middle']); }
  place($('z1rt'), around(mx, my, rc, 30), obs, box);
}
/** Slide 1: the sliders (from stage 6; before that each stage shows 4 + j3, as on the page). */
function slide1() {
  const zx = $('zx'), zy = $('zy');
  zx.addEventListener('input', z1); zy.addEventListener('input', z1);
  staged('s1', 1, function (s) { if (s < 6) { zx.value = SHOWN.z.x; zy.value = SHOWN.z.y; } z1(); });
}
/** Slide 2 at stage s: A and B, the stage's operation and its result, drawn and in both forms. */
function z2(s) {
  const A = SHOWN.alg.A, B = SHOWN.alg.B, P = function (z) { return [P2.cx + z[0] * P2.s, P2.cy - z[1] * P2.s]; };
  const a = P(A), b = P(B);
  let R, op, l3 = '', l4 = '';
  if (s === 1) { R = zAdd(A, B); op = 'A + B: add parts'; }
  else if (s === 2) { R = zSub(A, B); op = 'A ' + MINUS + ' B: subtract parts'; }
  else if (s === 3) { R = zMul(A, B); op = 'A × B: × magnitudes, + angles'; }
  else if (s === 4) { R = zDiv(A, B); op = 'A ÷ B: ÷ magnitudes, ' + MINUS + ' angles'; }
  else if (s === 5) { R = zMul([0, 1], A); op = 'j A: turned 90°'; l3 = 'j = 1∠90°'; l4 = '1/j = ' + MINUS + 'j'; }
  else { R = zConj(A); op = 'A*: the conjugate'; l3 = 'A A* = |A|² = ' + num(zMul(A, zConj(A))[0], 0); }
  const r = P(R), hideB = s >= 5, tail = s === 1, bt = [a[0] + B[0] * P2.s, a[1] - B[1] * P2.s];
  setLine('vA', P2.cx, P2.cy, a[0], a[1]); setLine('vB', P2.cx, P2.cy, b[0], b[1]); setLine('vBt', a[0], a[1], bt[0], bt[1]);
  setLine('vR', P2.cx, P2.cy, r[0], r[1]);
  $('vB').classList.toggle('away', hideB); $('lB').classList.toggle('away', hideB); $('vBt').classList.toggle('away', !tail);
  setTxt('lR', s === 6 ? 'A*' : s === 5 ? 'jA' : '');
  setTxt('op', op); setTxt('r1', '= ' + rect2(R)); setTxt('r2', '= ' + f2(zAbs(R)) + ' ∠ ' + f2(zDeg(R)) + '°'); setTxt('r3', l3); setTxt('r4', l4);
  const box = P2.box, obs = arrowObs(P2.cx, P2.cy, a[0], a[1], SW.arrow).concat(arrowObs(P2.cx, P2.cy, r[0], r[1], SW.arrow),
    hideB ? [] : arrowObs(P2.cx, P2.cy, b[0], b[1], SW.arrow), tail ? arrowObs(a[0], a[1], bt[0], bt[1], SW.dashed) : [],
    { s: [box[0], P2.cy, box[2], P2.cy], hw: SW.line / 2 }, { s: [P2.cx, box[1], P2.cx, box[3]], hw: SW.line / 2 }, staticObs([$('z2real'), $('z2j')]));
  place($('lR'), around(r[0], r[1], beyondTip(P2.cx, P2.cy, r[0], r[1], SW.arrow)), obs, box);
  place($('lA'), around(a[0], a[1], beyondTip(P2.cx, P2.cy, a[0], a[1], SW.arrow)), obs, box);
  if (!hideB) place($('lB'), around(b[0], b[1], beyondTip(P2.cx, P2.cy, b[0], b[1], SW.arrow)), obs, box);
}
/** Slide 2: the six operations, one per stage. */
function slide2() { staged('s2', 2, z2); }
/** Slide 4: the static waves i2 and i3 and their sum i1 (A, drawn 16 px per A over two periods). */
function slide4() {
  const I2 = zPol(SHOWN.kcl.I2[0], SHOWN.kcl.I2[1]), I3 = zPol(SHOWN.kcl.I3[0], SHOWN.kcl.I3[1]), I1 = zAdd(I2, I3);
  /** Path of the wave of phasor I over the time panel. */
  const wave = function (I) {
    let d = '';
    for (let k = 0; k <= P4.n; k++) { const t = k / P4.n * P4.cycles * 2 * Math.PI; d += (k ? 'L' : 'M') + (P4.x0 + k * P4.dx).toFixed(1) + ',' + (P4.cy - P4.amp * (I[0] * Math.cos(t) - I[1] * Math.sin(t))).toFixed(1); }
    return d;
  };
  $('w2').setAttribute('d', wave(I2)); $('w3').setAttribute('d', wave(I3)); $('w1').setAttribute('d', wave(I1));
  staged('s4', 4, drawS4);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── ANIMATION ────────────────────────────────────────────────────────────────────────────────────
/* One clock for every moving figure, advanced by the shell's frame loop only while motion is on (not under reduced motion,
   not after Freeze motion); every figure is redrawn from it at each frame, stage change and slider move. */
let animT = 0;                            /* s of animation time */
let animLast = null;                      /* s: time of the last frame counted, null after a pause */
/* Slide 3's fixed keep-clear parts for the moving label (CQ-C5-001: found once, not each frame): the ring, the three axes. */
const S3_FIXED = [];
/** Slide 3's fixed keep-clear parts, made once (the ring and the axes; VIS-C5-002: the label stays off the j axis). */
function s3Fixed() {
  if (!S3_FIXED.length) {
    polyObs(arcPts(P3.cx, P3.cy, P3.r, 0, 360), SW.thin).forEach(function (o) { S3_FIXED.push(o); });
    S3_FIXED.push({ s: [P3.axX0, P3.cy, P3.axX1, P3.cy], hw: AXIS_HW }, { s: [P3.cx, P3.axTop, P3.cx, P3.axBot], hw: AXIS_HW }, { s: [P3.wave0, P3.axTop, P3.wave0, P3.axBot], hw: AXIS_HW });
  }
  return S3_FIXED;
}
let s3Label = { stage: 0, box: null };    /* the stage whose title box was last measured, and that box */
/** Slide 3 at its stage: the turning arrow, its shadow and traced cosine; at stage 6 (why d/dt becomes jω, step 1) the
    derivative arrow turning 90° ahead; at stage 7 (step 2) both frozen at t = 0: the phasors V and jωV. */
function drawS3() {
  const s = stageOf.s3, Vm = s >= 4 ? S3_VM : 1, phi = s >= 4 ? S3_PHI * DEG : 0, R = P3.r * Vm;
  const a0 = S3_FROZEN.indexOf(s) >= 0 ? phi : W_DISP * animT + phi, ang = s === 1 ? S3_THETA1 * DEG : a0;
  const x = P3.cx + R * Math.cos(ang), y = P3.cy - R * Math.sin(ang);
  setLine('rv', P3.cx, P3.cy, x.toFixed(1), y.toFixed(1));
  setRich('rlab', s === 1 ? ['e', { sup: 'jθ' }, ' = cos θ + j sin θ,  θ = 45°'] : s < 4 ? ['e', { sup: 'jωt' }, ': turning at ω']
    : s === 4 ? ['V', { sub: 'm' }, ' e', { sup: 'jφ' }, ' e', { sup: 'jωt' }, ',  φ = 40°'] : s === 5 ? ['phasor V = V', { sub: 'm' }, '∠φ: the arrow at t = 0']
    : s === S3_STEP1 ? ['d/dt e', { sup: 'jωt' }, ' = jω e', { sup: 'jωt' }, ': the arrow jωV e', { sup: 'jωt' }, ' turns 90° ahead'] : ['d/dt ↔ × jω: the phasors V and jωV at t = 0']);
  setTxt('rfrozen', s === 5 ? 'frozen at t = 0: the phasor' : s === S3_STEP2 ? 'frozen at t = 0: V and jωV' : '');
  if (s >= 3) {
    setLine('rproj', x.toFixed(1), y.toFixed(1), x.toFixed(1), P3.cy);
    $('rdot').setAttribute('cx', x.toFixed(1)); $('rdot').setAttribute('cy', P3.cy);
    let d = '';
    for (let k = 0; k <= P3.waveN; k++) { const a2 = a0 + k / P3.waveN * P3.waveSpan * W_DISP;   /* time to the right: x = 0 is now, later times further right */ d += (k ? 'L' : 'M') + (P3.wave0 + k * P3.waveDx).toFixed(1) + ',' + (P3.cy - R * Math.cos(a2)).toFixed(1); }
    $('rwave').setAttribute('d', d);
  }
  if (s >= S3_STEP1) {
    const a3 = ang + Math.PI / 2, R2 = R * S3_DER, dx = P3.cx + R2 * Math.cos(a3), dy = P3.cy - R2 * Math.sin(a3);
    setLine('rder', P3.cx, P3.cy, dx.toFixed(1), dy.toFixed(1));
    setRich('rdert', s === S3_STEP1 ? ['jωV e', { sup: 'jωt' }] : ['jωV']);
    if (s3Label.stage !== s) s3Label = { stage: s, box: textBox($('rlab')) };
    const obs = arrowObs(P3.cx, P3.cy, x, y, SW.arrow).concat(arrowObs(P3.cx, P3.cy, dx, dy, SW.arrow), s3Fixed(),
      { s: [x, y, x, P3.cy], hw: SW.thin / 2 }, s3Label.box ? [{ b: s3Label.box }] : []);
    place($('rdert'), beyondTip(P3.cx, P3.cy, dx, dy, SW.arrow).concat(around(dx, dy, [], LAB_LABEL_R)), obs, [0, 0, P3.wave0, P3.h]);
  }
}
/** Slide 4 from stage 5: the time cursor and the sum it reads (i2 and i3 rounded to 0.01 A; i1 shown as their sum). */
function drawS4() {
  if (!(stageOf.s4 >= 5)) return;   /* the cursor and sum show from stage 5 */
  const u = (animT * CURSOR_RATE) % 1, x = P4.x0 + u * P4.cur, t = u * P4.cycles * 2 * Math.PI;
  const I2 = zPol(SHOWN.kcl.I2[0], SHOWN.kcl.I2[1]), I3 = zPol(SHOWN.kcl.I3[0], SHOWN.kcl.I3[1]);
  const at = function (I) { return Math.round((I[0] * Math.cos(t) - I[1] * Math.sin(t)) * 100) / 100; };
  const a = at(I2), b = at(I3);
  setLine('tcur', x.toFixed(1), P4.cy0, x.toFixed(1), P4.cy1);
  setTxt('tsum', 'i₂ + i₃ = ' + f2(a) + ' + ' + (b < 0 ? '(' + f2(b) + ')' : f2(b)) + ' = ' + f2(a + b) + ' = i₁ (A)');
}
/* Which moving sections are near the screen (CQ-C5-001, item 17: a frame redraws only what moves and can be seen). */
const NEAR = { 'slide-3': true, 'slide-4': true, lab: true };   /* until the observer reports */
/** Whether slide 3 moves at its current stage (stages 2–4 and step 1 turn; 1, 5 and step 2 stand still). */
function s3Moves() { const s = stageOf.s3; return s >= 2 && S3_FROZEN.indexOf(s) < 0; }
/** Redraw every moving figure once (a stage change, the font loading). */
function drawAll() { drawS3(); drawS4(); labWaves(); }
/** Redraw the figures that move and are near the screen. */
function drawMoving() {
  if (NEAR['slide-3'] && s3Moves()) drawS3();
  if (NEAR['slide-4'] && stageOf.s4 >= 5) drawS4();
  if (NEAR.lab) labWaves();
}
/** Hook the clock into the shell's frame loop; Freeze motion stops it where it is. Watch which sections are near the
    screen and draw a section once as it comes near. */
function animation() {
  const draw = { 'slide-3': drawS3, 'slide-4': drawS4, lab: labWaves };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (es) { es.forEach(function (e) { NEAR[e.target.id] = e.isIntersecting; if (e.isIntersecting) draw[e.target.id](); }); }, { rootMargin: NEAR_MARGIN });
    Object.keys(draw).forEach(function (id) { io.observe($(id)); });
  }
  tickers.push({ place: function (t) { if (animLast !== null) animT += Math.min(DT_MAX, Math.max(0, t - animLast)); animLast = t; drawMoving(); },
    motion: function () { animLast = null; } });
}
// ── END ANIMATION ────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
const LAB = { Am: LAB_DEF.Am, Aa: LAB_DEF.Aa, Bm: LAB_DEF.Bm, Ba: LAB_DEF.Ba, op: LAB_DEF.op };
const labNow = { R: null, rm: 0, ra: 0 };  /* the result (null: no quotient), its magnitude and angle (°) for the waves */
/** End of an arrow for z on the lab plane (px), shortened along its true angle so the arrowhead stays on the grid;
    returns [x, y, shortened?]. */
function labEnd(z) {
  const lim = (PL.half - HEAD.tip * SW.arrow) / PL.s, big = Math.max(Math.abs(z[0]), Math.abs(z[1])), k = big > lim ? lim / big : 1;
  return [PL.cx + z[0] * k * PL.s, PL.cy - z[1] * k * PL.s, k < 1];
}
/** Path of the lab wave of magnitude m at angle a (°) at the animation time, time to the right (a window that moves on in time, so the wave slides left); taller than the panel's limit it is drawn at
    the limit. */
function labWave(m, a) {
  const amp = Math.min(PL.wMax, m) * PL.wAmp;
  let d = '';
  for (let k = 0; k <= PL.wn; k++) { const t = k / PL.wn * 4 * Math.PI; d += (k ? 'L' : 'M') + (PL.w0 + k * PL.wdx).toFixed(1) + ',' + (PL.cy - amp * Math.cos(t + W_DISP * animT + a * DEG)).toFixed(1); }
  return d;
}
/** The lab's waves at the animation time: A, B, and the result for + and − only. */
function labWaves() {
  $('lwA').setAttribute('d', labWave(LAB.Am, LAB.Aa)); $('lwB').setAttribute('d', labWave(LAB.Bm, LAB.Ba));
  $('lwR').setAttribute('d', (LAB.op === '+' || LAB.op === '-') && labNow.R ? labWave(labNow.rm, labNow.ra) : '');
}
/** Recompute the lab from its sliders and operation; redraw arrows, readouts, the live line and the notes. */
function labDraw() {
  [['Am', ''], ['Aa', '°'], ['Bm', ''], ['Ba', '°']].forEach(function (q) {
    const v = LAB[q[0]], s = $(q[0]);
    s.value = v; $('v' + q[0]).textContent = sv(v) + q[1];
    s.setAttribute('aria-valuetext', sv(v) + (q[1] ? ' degrees' : ''));
  });
  document.querySelectorAll('.tog button').forEach(function (b) { const on = b.dataset.o === LAB.op; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const A = zPol(LAB.Am, LAB.Aa), B = zPol(LAB.Bm, LAB.Ba);
  const R = LAB.op === '+' ? zAdd(A, B) : LAB.op === '-' ? zSub(A, B) : LAB.op === '*' ? zMul(A, B) : zDiv(A, B);
  const ea = labEnd(A), eb = labEnd(B);
  setLine('lA2', PL.cx, PL.cy, ea[0].toFixed(1), ea[1].toFixed(1)); setLine('lB2', PL.cx, PL.cy, eb[0].toFixed(1), eb[1].toFixed(1));
  const notes = [];
  const name = 'A ' + OPS[LAB.op] + ' B';
  labNow.R = R;
  let line;
  if (!R) {
    line = 'B is zero: no quotient';
    $('lR2').classList.add('away');
  } else {
    const rm = zAbs(R), er = labEnd(R);
    labNow.rm = rm; labNow.ra = zDeg(R);
    $('lR2').classList.toggle('away', rm < ZERO);
    setLine('lR2', PL.cx, PL.cy, er[0].toFixed(1), er[1].toFixed(1));
    line = name + ' = ' + rect2(R) + ' = ' + (rm < ZERO ? '0: the angle of zero is undefined' : f2(rm) + ' ∠ ' + f2(labNow.ra) + '°');
    if (er[2]) notes.push('The result arrow (length ' + f2(rm) + ') is longer than the plane: it is drawn shortened, along its true angle.');
    if ((LAB.op === '+' || LAB.op === '-') && rm > PL.wMax) notes.push('The result wave (peak ' + f2(rm) + ') is taller than the panel: it is drawn at the panel\'s limit of ' + PL.wMax + '.');
  }
  if (LAB.op === '*' || LAB.op === '/') notes.push('No result wave for ' + name + ': multiplying or dividing phasors is not multiplying or dividing the two waves.');
  labLabels(ea, eb, R && zAbs(R) >= ZERO ? labEnd(R) : null);
  $('liveeq').textContent = line;
  setKids($('labnote'), notes.length ? [H('span', { 'class': 'warn2' }, [notes.join(' ')])] : []);
  $('labsvg').setAttribute('aria-label', 'Phasor calculator: A = ' + sv(LAB.Am) + '∠' + sv(LAB.Aa) + '°, B = ' + sv(LAB.Bm) + '∠' + sv(LAB.Ba) + '°; ' + line);
  labWaves();
}
/** Label the lab's arrows A, B and the result (VIS-C5-001) beyond their tips, clear of every arrow and of each other;
    a zero-length arrow gets no label. ea, eb, er: arrow ends [x, y] (px), er null when there is no result arrow. */
function labLabels(ea, eb, er) {
  const box = [PL.cx - PL.half, PL.cy - PL.half, PL.cx + PL.half, PL.cy + PL.half], ends = [ea, eb, er];
  const obs = [], ids = ['labA', 'labB', 'labR'];
  ends.forEach(function (e) { if (e) arrowObs(PL.cx, PL.cy, e[0], e[1], SW.arrow).forEach(function (o) { obs.push(o); }); });
  obs.push({ s: [box[0], PL.cy, box[2], PL.cy], hw: AXIS_HW }, { s: [PL.cx, box[1], PL.cx, box[3]], hw: AXIS_HW });
  setTxt('labR', 'A ' + OPS[LAB.op] + ' B');
  ids.forEach(function (id, k) {
    const e = ends[k], on = !!e && Math.hypot(e[0] - PL.cx, e[1] - PL.cy) >= ZERO * PL.s;
    $(id).classList.toggle('away', !on);
    if (!on) return;
    place($(id), beyondTip(PL.cx, PL.cy, e[0], e[1], SW.arrow).concat(around(e[0], e[1], [], LAB_LABEL_R)), obs, box);   /* place() keeps its box clear for the next */
  });
}
/** Build the lab: sliders for |A|, ∠A, |B|, ∠B and the four operation buttons. */
function lab() {
  ['Am', 'Aa', 'Bm', 'Ba'].forEach(function (id) { $(id).addEventListener('input', function (ev) { LAB[id] = +ev.target.value; labDraw(); }); });
  document.querySelectorAll('.tog button').forEach(function (b) { b.onclick = function () { LAB.op = b.dataset.o; labDraw(); }; });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a number the page shows disagrees with this file's complex arithmetic. */
function checkModel() {
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const at = function (x, want, dp) { return Math.abs(x - want) <= 0.5 * Math.pow(10, -dp) + 1e-9; };   /* agrees to dp decimals */
  const pol = function (z, p, dm, da) { return at(zAbs(z), p[0], dm) && at(zDeg(z), p[1], da); };
  const rect = function (z, r, dp) { return at(z[0], r[0], dp) && at(z[1], r[1], dp); };
  const N = SHOWN, z = [N.z.x, N.z.y];
  if (!at(zAbs(z), N.z.r, 2) || !at(zDeg(z), N.z.deg, 2) || !at(zDeg(z) * DEG, N.z.rad, 2)) fail('slide 1');
  const G = N.alg, A = G.A, B = G.B;
  if (!pol(A, G.polA, 2, 2) || !pol(B, G.polB, 2, 2)) fail('slide 2 A and B');
  if (!rect(zAdd(A, B), G.add, 2) || !rect(zSub(A, B), G.sub, 2) || !rect(zMul(A, B), G.mul, 2) || !pol(zMul(A, B), G.polMul, 2, 2)) fail('slide 2 + − ×');
  if (!at(zAbs(A) * zAbs(B), G.polMul[0], 2) || !at(zDeg(A) + zDeg(B), G.polMul[1], 2)) fail('slide 2 × in polar form');   /* 5 × 2.236, not × 2.24 */
  if (!rect(zDiv(A, B), G.div, 2) || !pol(zDiv(A, B), G.polDiv, 2, 1)) fail('slide 2 ÷');
  if (!rect(zMul([0, 1], A), G.jA, 9) || !rect(zConj(A), G.conj, 9) || !at(zMul(A, zConj(A))[0], G.AconjA, 9)) fail('slide 2 × j and conjugate');
  const K = N.kcl, I2 = zPol(K.I2[0], K.I2[1]), I3 = zPol(K.I3[0], K.I3[1]), I1 = zAdd(I2, I3);
  if (!rect(I3, K.I3r, 2) || !rect(I1, K.I1r, 2) || !pol(I1, K.I1, 2, 2) || K.I2[0] + K.I3[0] !== K.peaks) fail('slide 4 KCL');
  const W = N.worked, V1 = zPol(W.V1[0], W.V1[1]), V2 = zPol(W.V2[0], W.V2[1]), V = zAdd(V1, V2), I = zDiv(V, zPol(W.Z[0], W.Z[1]));
  if (!rect(V1, W.V1r, 3) || !rect(V2, W.V2r, 3) || !rect(V, W.Vr, 3) || !pol(V, W.V, 2, 2) || !pol(I, W.I, 2, 2)) fail('worked example');
  const E = N.exit;
  if (!at(zAbs([3, 4]), E.q1, 9) || !at(zDeg(zMul(zPol(2, 30), zPol(3, 15))), E.q2, 9) || !at(zDeg(zPol(10, -20)), E.q3, 9) || !at(zAbs(zAdd(zPol(E.q4A[0], E.q4A[1]), zPol(E.q4B[0], E.q4B[1]))), E.q4, 2)) fail('exit ticket');
  const yt = YOUR_TURN[0], ys = zAdd(zPol(YT_V.A[0], YT_V.A[1]), zPol(YT_V.B[0], YT_V.B[1]));
  if (!at(zAbs(ys), yt.fields[0].ans, 9) || !at(zDeg(ys), yt.fields[1].ans, 9)) fail('your turn');
  const X = N.exp;
  if (!at(zAbs(zAdd(zPol(5, 0), zPol(5, 180))), X.e1, 9) || !pol(zAdd(zPol(5, 0), zPol(5, 90)), X.e2, 2, 2)
    || !at(zDeg(zMul(zPol(5, 0), zPol(1, 90))) - zDeg(zPol(5, 0)), X.e3, 9) || !pol(zAdd(zPol(10, 30), zPol(5, -60)), X.e4, 2, 2)) fail('experiments');
  /* the drawn phasors of slides 4 and 5 sit where the numbers put them (px, to 0.05) */
  const drawn = function (sel, o, sc, zz) {
    const ln = document.querySelector(sel), x = o[0] + zz[0] * sc, y = o[1] - zz[1] * sc;
    return Math.abs(+ln.getAttribute('x2') - x) < 0.05 && Math.abs(+ln.getAttribute('y2') - y) < 0.05;
  };
  if (!drawn('#kI2', KCL_O, KCL_SCALE, I2) || !drawn('#kI3', KCL_O, KCL_SCALE, I3) || !drawn('#kI1', KCL_O, KCL_SCALE, I1)) fail('slide 4 drawing');
  if (!drawn('#wV1', WORK_O, WORK_SCALE, V1) || !drawn('#wV2', WORK_O, WORK_SCALE, V2) || !drawn('#wV', WORK_O, WORK_SCALE, V)) fail('worked example drawing');
}
/** Place the labels that depend on text width again once the page's font has loaded. */
function relabel() { z1(); z2(stageOf.s2); drawAll(); labDraw(); }
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slide1(); slide2(); staged('s3', 3, drawS3); slide4(); staged('s5', 5);
  exitCheck(); lab(); yourTurns(YOUR_TURN); worksheet(); animation();
  if (document.fonts) document.fonts.ready.then(relabel);
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
