/* C5 COMPLEX ALGEBRA AND PHASORS v2.0.11 (C5_Phasors/lecture.js)
   The page "Complex Algebra and Phasors: slide mockups" (SHA-256 90f1ace4…22870; Week 2 briefing of 22 Dec 2026): the
   opening, five staged slides (three forms of a complex number; complex algebra; Euler, the turning arrow and the phasor;
   KCL with phasors; a worked example), the summary with a checked exit ticket, the phasor calculator lab and four
   experiments with a worksheet. The page markup is C5_Phasors/body.html; this script runs each player and its staged
   parts, draws the complex planes, the turning arrow, the waves and the lab, places the moving labels clear of the arrows
   and keeps the worksheet. Built on shell v05 and core/v2 (its number format and DOM builders only: the complex arithmetic
   is this file's own, below).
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
const P3 = { cx: 150, cy: 170, r: 110, wave0: 290, waveDx: 3.6, waveN: 100, waveSpan: 6 };   /* slide 3: circle radius px;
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
  exit: { q1: 5, q2: 45, q3: -20, q4: 7.62 },
  exp: { e1: 0, e2: [7.07, 45], e3: 90, e4: [11.18, 3.43] }
};
const KCL_SCALE = 26;                     /* px per A on slide 4's phasor plane (origin 120, 170) */
const KCL_O = [120, 170];
const WORK_SCALE = 26;                    /* px per V on the worked example's plane (origin 46, 176) */
const WORK_O = [46, 176];
/* Lab. */
const LAB_DEF = { Am: 5, Aa: 0, Bm: 3, Ba: -35, op: '+' };   /* as the lab opens */
const OPS = { '+': '+', '-': MINUS, '*': '×', '/': '÷' };
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const NUM_IN_RE = /^[+\-−]?(\d+(\.\d*)?|\.\d+)$/;   /* a plain decimal number, true minus allowed */
const WS_KEY = 'ece2003-C5-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C5_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Euler', 'Wessel and Argand', 'Heaviside', 'Steinmetz'],
  s1: ['j', 'x + jy', 'r∠θ', 're^jθ', 'Converting', 'Try it'],
  s2: ['A + B', 'A − B', 'A × B', 'A ÷ B', '× j', 'Conjugate'],
  s3: ['e^jθ', 'θ = ωt', 'Its shadow', 'Any sinusoid', 'The phasor', 'd/dt → jω'],
  s4: ['Two currents', 'Phasors', 'Add', 'Polar', 'In time', 'Not 8'],
  s5: ['Phasors', 'Rectangular', 'Add', 'Polar', 'In time', 'Divide']
};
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
function arcPts(cx, cy, r, a0, a1) {
  const n = Math.max(2, Math.ceil(RING_STEPS * Math.abs(a1 - a0) / 360)), out = [];
  for (let k = 0; k <= n; k++) { const a = (a0 + (a1 - a0) * k / n) * DEG; out.push([cx + r * Math.cos(a), cy - r * Math.sin(a)]); }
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
  for (let r = r0 || 16; r <= RING_MAX; r += 10) for (let k = 0; k < RING_DIRS; k++) { const a = k * 2 * Math.PI / RING_DIRS; out.push([x + r * Math.cos(a), y + 6 - r * Math.sin(a), 'middle']); }
  return out;
}
/** Spots just beyond the tip of an arrow from (x1, y1) to (x2, y2) drawn sw px wide, nearest first. */
function beyondTip(x1, y1, x2, y2, sw) {
  const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, out = [];
  for (let d = 14; d <= 40; d += 6) out.push([x2 + (HEAD.tip * sw + d) * ux, y2 + (HEAD.tip * sw + d) * uy + 6, 'middle']);
  return out;
}
/** Keep-clear boxes of the static labels of an SVG (the axis names). */
function staticObs(ids) { return ids.map(function (e) { return { b: textBox(e) }; }); }
// ── END FIGURE HELPERS ───────────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear); the current stage's side-panel row is ringed
   (.now) and its chip pressed. A chip plays its stage. */
/** Go to stage k (from 0) of the player in box and play it, through the player's own buttons. */
function playStage(box, n, k) {
  const back = box.querySelector('.ctl .b'), nx = box.querySelector('.ctl .n');
  for (let j = 0; j < n; j++) back.click();
  for (let j = 0; j < k; j++) nx.click();
  box.querySelector('.ctl .pl').click();
}
const stageOf = {};                       /* the current stage (from 1) of each player, by its data-p */
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip, then calls extra(st). */
function staged(p, k, extra) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) { return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]); });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  stageOf[p] = 1;
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    stageOf[p] = st + 1;
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
    if (extra) extra(st + 1);
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** Slide 1: the number z = x + jy from the sliders, its projections, angle arc, length, and the three forms. */
function z1() {
  const zx = $('zx'), zy = $('zy'), x = +zx.value, y = +zy.value, z = [x, y], r = zAbs(z), th = zDeg(z);
  const cx = P1.cx, cy = P1.cy, X = cx + x * P1.s, Y = cy - y * P1.s, none = r < ZERO;
  zx.setAttribute('aria-valuetext', sv(x)); zy.setAttribute('aria-valuetext', sv(y));
  setLine('z1v', cx, cy, X, Y); $('z1v').classList.toggle('away', none);
  $('z1d').setAttribute('cx', X); $('z1d').setAttribute('cy', Y);
  setLine('z1px', X, cy, X, Y); setLine('z1py', cx, Y, X, Y);
  const R = P1.arcR, a = th * DEG;
  $('z1arc').setAttribute('d', none ? '' : 'M' + (cx + R) + ',' + cy + ' A' + R + ',' + R + ' 0 0,' + (th >= 0 ? 0 : 1) + ' ' + (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy - R * Math.sin(a)).toFixed(1));
  setTxt('fr', 'z = ' + sv(x) + (y < 0 ? ' ' + MINUS + ' ' : ' + ') + 'j' + Math.abs(y));
  setTxt('fp', none ? 'z = 0, angle undefined' : 'z = ' + f2(r) + ' ∠ ' + f2(th) + '°');
  setTxt('fe', none ? 'z = 0, angle undefined' : 'z = ' + f2(r) + ' e^(j ' + f2(th * DEG) + ')');
  setTxt('z1xt', 'x = ' + sv(x)); setTxt('z1yt', 'y = ' + sv(y));
  setTxt('z1th', none ? '' : 'θ = ' + f2(th) + '°'); setTxt('z1rt', 'r = ' + f2(r));
  /* labels: keep clear of the arrow, the projections, the arc, the axes, the point and each other */
  const box = P1.box, obs = arrowObs(cx, cy, X, Y, SW.arrow).concat(
    { s: [X, cy, X, Y], hw: SW.line / 2 }, { s: [cx, Y, X, Y], hw: SW.line / 2 },
    { s: [box[0], cy, box[2], cy], hw: SW.line / 2 }, { s: [cx, box[1], cx, box[3]], hw: SW.line / 2 },
    { b: { x: X - 7, y: Y - 7, w: 14, h: 14 } }, staticObs([$('z1real'), $('z1imag')]),
    none ? [] : polyObs(arcPts(cx, cy, R, 0, th), SW.thin));
  const mx = (cx + X) / 2, my = (cy + Y) / 2, side = y >= 0 ? 1 : -1;
  const xs = [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, -100];
  place($('z1xt'), around(mx, cy, xs.map(function (d) { return [mx + d, cy + (side > 0 ? 22 : -10), 'middle']; })
    .concat(xs.map(function (d) { return [mx + d, cy + (side > 0 ? -10 : 22), 'middle']; })), 24), obs, box);
  const ys = [0, 18, -18, 36, -36, 54, -54, 72, -72];
  place($('z1yt'), around(X, my, ys.map(function (d) { return [X + 8, my + 5 + d, 'start']; }).concat(ys.map(function (d) { return [X - 8, my + 5 + d, 'end']; })), 24), obs, box);
  if (!none) {
    const b = th / 2 * DEG;
    place($('z1th'), around(cx + 58 * Math.cos(b), cy - 58 * Math.sin(b), [[cx + 40, cy + (th >= 0 ? -8 : 22), 'start']], 20), obs, box);
  }
  const L = Math.hypot(X - cx, Y - cy) || 1, nx = -(Y - cy) / L, ny = (X - cx) / L;   /* unit normal to the arrow */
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
  staged('s4', 4, drawMoving);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── ANIMATION ────────────────────────────────────────────────────────────────────────────────────
/* One clock for every moving figure, advanced by the shell's frame loop only while motion is on (not under reduced motion,
   not after Freeze motion); every figure is redrawn from it at each frame, stage change and slider move. */
let animT = 0;                            /* s of animation time */
let animLast = null;                      /* s: time of the last frame counted, null after a pause */
/** Slide 3 at its stage: the turning arrow, its shadow and traced cosine, and from stage 6 the jωV arrow. */
function drawS3() {
  const s = stageOf.s3, Vm = s >= 4 ? S3_VM : 1, phi = s >= 4 ? S3_PHI * DEG : 0, R = P3.r * Vm;
  const a0 = s === 5 ? phi : W_DISP * animT + phi, ang = s === 1 ? S3_THETA1 * DEG : a0;
  const x = P3.cx + R * Math.cos(ang), y = P3.cy - R * Math.sin(ang);
  setLine('rv', P3.cx, P3.cy, x.toFixed(1), y.toFixed(1));
  setTxt('rlab', s === 1 ? 'e^(jθ) = cos θ + j sin θ, θ = 45°' : s < 4 ? 'e^(jωt): turning at ω' : s === 4 ? 'Vm e^(jφ) e^(jωt), φ = 40°'
    : s === 5 ? 'phasor V = Vm∠φ: the arrow at t = 0' : 'd/dt → × jω: 90° ahead');
  setTxt('rfrozen', s === 5 ? 'frozen at t = 0: the phasor' : '');
  if (s >= 3) {
    setLine('rproj', x.toFixed(1), y.toFixed(1), x.toFixed(1), P3.cy);
    $('rdot').setAttribute('cx', x.toFixed(1)); $('rdot').setAttribute('cy', P3.cy);
    let d = '';
    for (let k = 0; k <= P3.waveN; k++) { const a2 = a0 + k / P3.waveN * P3.waveSpan * W_DISP;   /* time to the right: x = 0 is now, later times further right */ d += (k ? 'L' : 'M') + (P3.wave0 + k * P3.waveDx).toFixed(1) + ',' + (P3.cy - R * Math.cos(a2)).toFixed(1); }
    $('rwave').setAttribute('d', d);
  }
  if (s >= 6) {
    const a3 = ang + Math.PI / 2, R2 = R * S3_DER, dx = P3.cx + R2 * Math.cos(a3), dy = P3.cy - R2 * Math.sin(a3);
    setLine('rder', P3.cx, P3.cy, dx.toFixed(1), dy.toFixed(1));
    const obs = arrowObs(P3.cx, P3.cy, x, y, SW.arrow).concat(arrowObs(P3.cx, P3.cy, dx, dy, SW.arrow), polyObs(arcPts(P3.cx, P3.cy, P3.r, 0, 360), SW.thin),
      { s: [x, y, x, P3.cy], hw: SW.thin / 2 }, staticObs([$('rlab')]));
    place($('rdert'), beyondTip(P3.cx, P3.cy, dx, dy, SW.arrow).concat(around(dx, dy, [], 22)), obs, [0, 0, P3.wave0, 340]);
  }
}
/** Slide 4 from stage 5: the time cursor and the sum it reads (i2 and i3 rounded to 0.01 A; i1 shown as their sum). */
function drawS4() {
  if (!(stageOf.s4 >= 5)) return;
  const u = (animT * CURSOR_RATE) % 1, x = P4.x0 + u * P4.cur, t = u * P4.cycles * 2 * Math.PI;
  const I2 = zPol(SHOWN.kcl.I2[0], SHOWN.kcl.I2[1]), I3 = zPol(SHOWN.kcl.I3[0], SHOWN.kcl.I3[1]);
  const at = function (I) { return Math.round((I[0] * Math.cos(t) - I[1] * Math.sin(t)) * 100) / 100; };
  const a = at(I2), b = at(I3);
  setLine('tcur', x.toFixed(1), P4.cy0, x.toFixed(1), P4.cy1);
  setTxt('tsum', 'i₂ + i₃ = ' + f2(a) + ' + ' + (b < 0 ? '(' + f2(b) + ')' : f2(b)) + ' = ' + f2(a + b) + ' = i₁ (A)');
}
/** Redraw everything that moves. */
function drawMoving() { drawS3(); drawS4(); labWaves(); }
/** Hook the clock into the shell's frame loop; Freeze motion stops it where it is. */
function animation() {
  tickers.push({ place: function (t) { if (animLast !== null) animT += Math.min(DT_MAX, Math.max(0, t - animLast)); animLast = t; drawMoving(); },
    motion: function () { animLast = null; } });
}
// ── END ANIMATION ────────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_IN_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - a) <= EXIT_TOL * Math.abs(a) ? 'ok' : 'no';
}
/** Wire the Check button of the exit ticket. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  $('exitchk').onclick = function () {
    let ok = 0;
    boxes.forEach(function (el, k) {
      const r = judge(el);
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
// ── END EXIT TICKET ──────────────────────────────────────────────────────────────────────────────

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
  $('liveeq').textContent = line;
  setKids($('labnote'), notes.length ? [H('span', { 'class': 'warn2' }, [notes.join(' ')])] : []);
  $('labsvg').setAttribute('aria-label', 'Phasor calculator: A = ' + sv(LAB.Am) + '∠' + sv(LAB.Aa) + '°, B = ' + sv(LAB.Bm) + '∠' + sv(LAB.Ba) + '°; ' + line);
  labWaves();
}
/** Build the lab: sliders for |A|, ∠A, |B|, ∠B and the four operation buttons. */
function lab() {
  ['Am', 'Aa', 'Bm', 'Ba'].forEach(function (id) { $(id).addEventListener('input', function (ev) { LAB[id] = +ev.target.value; labDraw(); }); });
  document.querySelectorAll('.tog button').forEach(function (b) { b.onclick = function () { LAB.op = b.dataset.o; labDraw(); }; });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Name, section, date and the four experiment answers, kept in this browser under WS_KEY and exported as a text file to
   hand in. Stored data is checked before it fills a box; anything that fails the check is left out and the reason shown. */
/** The worksheet boxes by field. */
function wsBoxes() { const o = {}; document.querySelectorAll('#experiments [data-k]').forEach(function (e) { o[e.dataset.k] = e; }); return o; }
/** Check stored worksheet text s: returns {data} or {why}. */
function wsParse(s) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return { why: 'they are not in the worksheet format' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { why: 'they are not in the worksheet format' };
  const bad = Object.keys(d).filter(function (k) { return WS_FIELDS.indexOf(k) < 0 || typeof d[k] !== 'string' || d[k].length > WS_MAX; });
  if (bad.length) return { why: 'a field is unknown, not text or too long (' + bad.slice(0, 3).join(', ') + ')' };
  if (d.date !== undefined && !DATE_RE.test(d.date)) return { why: 'the date is not a date' };
  return { data: d };
}
/** Load saved answers, save on every change, and wire Export. */
function worksheet() {
  const B = wsBoxes(), note = $('wsnote');
  let saved = null;
  try { saved = localStorage.getItem(WS_KEY); } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved);
    if (r.data) WS_FIELDS.forEach(function (k) { if (r.data[k] !== undefined && B[k]) B[k].value = r.data[k]; });
    else note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
  }
  /** Store every box. */
  function save() {
    const d = {};
    WS_FIELDS.forEach(function (k) { if (B[k]) d[k] = B[k].value; });
    try { localStorage.setItem(WS_KEY, JSON.stringify(d)); } catch (e) { note.textContent = 'This browser would not save the answers; Export them before you leave the page.'; }
  }
  WS_FIELDS.forEach(function (k) { if (B[k]) B[k].addEventListener('input', save); });
  $('wsexp').onclick = function () {
    const heads = Array.prototype.slice.call(document.querySelectorAll('#experiments .xp > b')).map(function (b) { return b.textContent; });
    const lines = ['ECE 2003 · Complex Algebra and Phasors ' + LECTURE_VERSION + ' · Experiments', '',
      'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, ''];
    ['e1', 'e2', 'e3', 'e4'].forEach(function (k, n) { lines.push(heads[n] || 'Experiment ' + (n + 1)); lines.push(B[k].value, ''); });
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' })), a = H('a', { href: url, download: WS_FILE });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, URL_HOLD_MS);
    note.textContent = 'Exported to ' + WS_FILE + '.';
  };
}
// ── END WORKSHEET ────────────────────────────────────────────────────────────────────────────────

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
  if (!at(zAbs([3, 4]), E.q1, 9) || !at(zDeg(zMul(zPol(2, 30), zPol(3, 15))), E.q2, 9) || !at(zDeg(zPol(10, -20)), E.q3, 9) || !at(zAbs(I1), E.q4, 2)) fail('exit ticket');
  const X = N.exp;
  if (!at(zAbs(zAdd(zPol(5, 0), zPol(5, 180))), X.e1, 9) || !pol(zAdd(zPol(5, 0), zPol(5, 90)), X.e2, 2, 2)
    || !at(zDeg(zMul(zPol(5, 0), zPol(1, 90))) - zDeg(zPol(5, 0)), X.e3, 9) || !pol(zAdd(zPol(10, 30), zPol(5, -60)), X.e4, 2, 2)) fail('experiments');
  /* the drawn phasors of slides 4 and 5 sit where the numbers put them (px, to 0.05) */
  const drawn = function (sel, o, sc, zz) {
    const ln = document.querySelector(sel), x = o[0] + zz[0] * sc, y = o[1] - zz[1] * sc;
    return Math.abs(+ln.getAttribute('x2') - x) < 0.05 && Math.abs(+ln.getAttribute('y2') - y) < 0.05;
  };
  if (!drawn('#kclsvg line.s-blue', KCL_O, KCL_SCALE, I2) || !drawn('#kclsvg line.s-pur', KCL_O, KCL_SCALE, I3) || !drawn('#kclsvg line.s-out', KCL_O, KCL_SCALE, I1)) fail('slide 4 drawing');
  if (!drawn('#worked line.s-blue', WORK_O, WORK_SCALE, V1) || !drawn('#worked line.s-pur', WORK_O, WORK_SCALE, V2) || !drawn('#worked line.s-out', WORK_O, WORK_SCALE, V)) fail('worked example drawing');
}
/** Place the labels that depend on text width again once the page's font has loaded. */
function relabel() { z1(); z2(stageOf.s2); drawMoving(); }
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slide1(); slide2(); staged('s3', 3, drawS3); slide4(); staged('s5', 5);
  exitCheck(); lab(); worksheet(); animation();
  if (document.fonts) document.fonts.ready.then(relabel);
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
