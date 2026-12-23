/* C6 IMPEDANCE AND ADMITTANCE v2.0.12 (C6_Impedance/lecture.js)
   The page "Impedance and Admittance: slide mockups" (89,574 bytes, SHA-256 56b003be…594c18; Week 2 briefing of 22 Dec
   2026): the opening, four teaching slides, a worked example, the summary with a checked exit ticket, the impedance
   builder lab and four experiments with a worksheet. The page markup is C6_Impedance/body.html; this script runs each
   player and its staged parts, drives slide 1's impedance plane from its R and X sliders, sweeps slide 4's frequency,
   solves the lab and keeps the worksheet. Built on shell v05 and core v2 (its complex-number helpers cx, cAdd, cMul,
   cDiv, cAbs), as C4 v2.0.0.
   Model: sinusoidal steady state at one frequency ω (rad/s), ideal R, L and C. Lecture circuit: R1 = 2 Ω, R2 = 3 Ω,
   R3 = 4 Ω in series with a 3 mH coil, ω = 1000 rad/s, node A at 15∠0° V. Impedances in Ω, admittances in ℧ (m℧ where
   the page says so), currents in A, voltages in V, angles in degrees.
   Sign conventions: Z = V/I with V across a branch and I through it, entering its + end (passive sign convention);
   θ = ∠Z, how far V leads I: θ > 0 inductive (X = ωL > 0, current lags), θ < 0 capacitive (X = −1/(ωC) < 0, current
   leads). Y = 1/Z = G + jB. On every plane drawn, real is to the right and imaginary (j) is UP: SVG y grows downwards,
   so a value v is drawn at y = y0 − v·scale. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const DEG = 180 / Math.PI;                /* degrees per radian */
const CIRCUIT = { R1: 2, R2: 3, R3: 4, L: 3e-3, W: 1000, VA: 15 };   /* Ω, Ω, Ω, H, rad/s, V (node A, the phasor 15∠0°) */
const C_S4 = 333.3e-6;                    /* F: slide 4's capacitor, as on the page; shown as "333 µF" (1/(ωC) = 3.0003 Ω at
                                             1000 rad/s, so every two-decimal readout shows 3.00) */
const SHOW_ZERO = 0.005;                  /* a two-decimal readout smaller than this in size shows as 0.00 */
/* Arrows: the page's marker heads (markers mk-*, 10 units, tip at 10, refX 8, markerWidth 5 stroke widths) on a 6 px solid
   arrow line. Dynamic arrows end one stroke width short of their value, so the head's tip lands on the value. */
const ARROW_W = 6;                        /* px: stroke width of a solid arrow (CSS svg line[marker-end]) */
const HEAD_LEN = 5 * ARROW_W;             /* px: head length, tip to base (10 units × ARROW_W/2) */
const HEAD_HALF = 2.5 * ARROW_W;          /* px: half the head's width at its base */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. Ω, ℧, m℧, A, V and
   degrees as named; each is compared at the decimals the page prints. */
const SHOWN = {
  z3: { re: 4, im: 3, mag: 5, deg: 36.87 },
  i3: { mag: 3, deg: -36.87 },
  y3: { re: 0.16, im: -0.12, mag: 0.2, deg: -36.87 },
  mS: { g3: 160, invR3: 250, y2: 333 },     /* m℧ (key name kept ASCII) */
  yA: { re: 0.493, im: -0.12 },
  zA: { re: 1.914, im: 0.466 },
  zin: { re: 3.914, im: 0.466, mag: 3.94, deg: 6.78 },
  i1: { re: 7.40, im: -1.80, mag: 7.62, deg: -13.67 },
  vs: { mag: 30.0, deg: -6.89 },
  zdc: 3.71,
  s4: { idc: 3.75, i1000: 3, apart: 73.7, ihigh: 3.75 },
  worked: { V: 100, z1: { re: 12, im: 16, mag: 20, deg: 53.13 }, z2: { re: 0, im: -25 }, y1: { re: 30, im: -40 }, y2: { im: 40 },
    y: 30, z: 33.3, g1wrong: 83.3, i1: { mag: 5, deg: -53.13 }, i2: { mag: 4, deg: 90 }, i: { mag: 3, deg: 0 }, peaks: 9 },
  exit: { q1: -53.13, q2: 100, q3: 30, q4: 20 },
  exp: { g1: 16, g1x0: 25, par: 200, pair: 33.3, ser: 20, ser1: 22.4 }
};
/* Slide 1: the impedance plane (px in the 680×340 viewBox). Origin (ox, oy), px per Ω, the θ arc radius and its label's
   offsets, the gaps of the R and X labels from their projections. */
const Z1P = { ox: 52, oy: 170, px: 26, arc: 34, thGap: 14, thDx: -4, thDy: 6, rBelow: 20, rAbove: -8, xGap: 8 };
const Z1_R_DY = [0, 10, 20];              /* px: further moves of the R label away from the axis, tried in turn */
const Z1_X_SPOTS = [[0, 0], [14, 0], [0, -16], [0, 16], [28, 0], [28, -16], [28, 16], [42, 0], [56, 0]];   /* px: moves of the X label (right, down), tried in turn */
const Z1_TH_OUT = [0, 10, 20, 30];        /* px: further distances of the θ label along the arc's bisector, tried in turn */
const Z1_ARC_N = 64;                      /* points sampled along the θ arc in the label test (under 1 px apart) */
const Z1_LINE_PAD = 2;                    /* px: clearance kept from a projection line or the arc (half their width, 1.5, and 0.5) */
const Z1_TH_MID = 6;                      /* px: baseline below a point that centres the θ label's box on it */
const Z1_W = 680, Z1_H = 340;             /* px: slide 1's viewBox; a label stays inside it */
const Z1_PRESET = { R: 4, X: 3 };         /* Ω: R3 and the coil at 1000 rad/s, stages 1–5 */
const Z1_TRY = 5;                         /* stage index (from 0) of "Try it": the sliders keep their values */
/* Slide 4 (px in the 680×340 viewBox). Z plane: origin, px per Ω, largest |X| drawn (Ω). Current plot: ω axis from x
   w0 at pxPerRad px per rad/s, |I₃| axis from y i0 at pxPerA px per A; the sweep cursor runs from curTop to i0 (below
   the "|I₃|, A" label). */
const S4P = { ox: 70, oy: 170, px: 20, xMax: 7, w0: 330, pxPerRad: 0.11, i0: 300, pxPerA: 50, curTop: 106 };
/* Slide 4's ω per stage (rad/s; null: swept). Sweep: ω = wMin + (T·rate mod span); last stage: ω = mid + amp·sin(k·T).
   T is display time (page: 0.016 per 60 Hz frame = 0.96 per s), advanced only while the page moves (Freeze dots). */
const S4_W = [CIRCUIT.W, 0, CIRCUIT.W, null, null, null];
const SWEEP = { wMin: 100, span: 2900, rate: 350, mid: 1000, amp: 600, k: 0.8, tPerS: 0.96, dtMax: 0.05 };
const S4_CAP = 4;                         /* stage index (from 0) from which the capacitor is shown */
const S4_SWING = 5;                       /* stage index (from 0) of the ±600 rad/s swing */
/* Lab: both planes (px in the 680×340 viewBox). Origins, the longest arrow's length, label distance beyond a tip and the
   label's offset from that point (the page's), the half-planes labels must stay in, and the label search. */
const LABP = { zx: 170, yx: 510, oy: 180, len: 130, gap: 18, dx: -8, dy: 6, split: 340, w: 680, h: 340, edge: 4 };
const LABEL_TURNS = [0, 25, -25, 50, -50, 80, -80, 110, -110];   /* degrees: label positions tried around the tip direction */
const LABEL_OUT = [0, 14, 28];            /* px: extra distances tried beyond the tip */
const LABEL_STEP = 2;                     /* px: sampling step along a shaft or a head edge in the overlap test */
const LAB_DEF = { con: 'p', R1: 12, X1: 16, R2: 0, X2: -25 };     /* the lab as it opens: Parallel, Ω */
const OPEN_Z = 1e6;                       /* Ω: a larger |Z| reads "an open circuit" (the page's limit) */
const MS = 1000;                          /* m℧ per ℧ */
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C6-worksheet';    /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C6_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['Ohm', 'Impedance', 'Admittance', 'R + jX'],
  s1: ['Z = V/I', 'R', 'X', '|Z|∠θ', 'The plane', 'Try it'],
  s2: ['Y = 1/Z', 'G + jB', 'Conjugate', 'Y₃', 'G ≠ 1/R', 'R₂'],
  s3: ['Series', 'Parallel', 'Invert', 'Add R₁', 'Check I₁', 'The source'],
  s4: ['Z₃(ω)', 'DC', 'ω = 1000', 'ω grows', 'With C', 'Sign of θ'],
  s5: ['Z₁', 'Y₁', 'Y₂', 'Y adds', 'Currents', 'KCL']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND DRAWING HELPERS ──────────────────────────────────────────────────────────────────
/** x to two decimals with a true minus sign; a size below SHOW_ZERO shows as 0.00 (the page's f2). */
function f2(x) { return (Math.abs(x) < SHOW_ZERO ? 0 : x).toFixed(2).replace('-', MINUS); }
/** x as the page writes a slider value: a true minus sign, no trailing zeros. */
function sgn(x) { return x < 0 ? MINUS + String(-x) : String(Math.abs(x)); }
/** "+ " or "− " before the size of an imaginary part b shown to two decimals ("+" when it shows as 0.00). */
function jSign(b) { return b < 0 && f2(-b) !== '0.00' ? MINUS + ' ' : '+ '; }
/** Angle of z in degrees, from the real axis, counter-clockwise positive. */
function angDeg(z) { return Math.atan2(z.im, z.re) * DEG; }
/** Whether both parts of z are finite numbers. */
function finite(z) { return isFinite(z.re) && isFinite(z.im); }
/** Set a line's two ends (px). */
function setLine(e, x1, y1, x2, y2) { e.setAttribute('x1', x1); e.setAttribute('y1', y1); e.setAttribute('x2', x2); e.setAttribute('y2', y2); }
/** Draw vector e from (x1, y1) to (x2, y2) px. At least HEAD_LEN long: with its marker head, the line stopping ARROW_W
    short so that the head's tip lands on (x2, y2). Shorter: no head (it would reach back past the start), and the line
    ends on (x2, y2). Returns whether the head is drawn. */
function arrowTo(e, x1, y1, x2, y2) {
  if (!e.dataset.mk) e.dataset.mk = e.getAttribute('marker-end');
  const L = Math.hypot(x2 - x1, y2 - y1), head = L >= HEAD_LEN, k = head ? (L - ARROW_W) / L : 1;
  if (head) e.setAttribute('marker-end', e.dataset.mk); else e.removeAttribute('marker-end');
  setLine(e, x1, y1, (x1 + (x2 - x1) * k).toFixed(1), (y1 + (y2 - y1) * k).toFixed(1));
  return head;
}
/** Outline of vector e drawn from (ox, oy) to the value (x, y), px: {a, b (shaft ends), pad (half its width), tri (the
    head's corners, tip first; null without a head)}. */
function arrowShape(e, ox, oy, x, y) {
  const L = Math.hypot(x - ox, y - oy);
  if (L < HEAD_LEN) return { a: [ox, oy], b: [x, y], pad: +e.getAttribute('stroke-width') / 2, tri: null };
  const ux = (x - ox) / L, uy = (y - oy) / L, bx = x - ux * HEAD_LEN, by = y - uy * HEAD_LEN;
  return { a: [ox, oy], b: [x - ux * ARROW_W, y - uy * ARROW_W], pad: ARROW_W / 2, tri: [[x, y], [bx - uy * HEAD_HALF, by + ux * HEAD_HALF], [bx + uy * HEAD_HALF, by - ux * HEAD_HALF]] };
}
/** Whether point (x, y) is inside box r ({x, y, width, height}) grown by pad px. */
function inBox(r, x, y, pad) { return x >= r.x - pad && x <= r.x + r.width + pad && y >= r.y - pad && y <= r.y + r.height + pad; }
/** Whether box r meets the segment p–q grown by pad px: sampled every LABEL_STEP px. */
function segHit(r, p, q, pad) {
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / LABEL_STEP));
  for (let k = 0; k <= n; k++) if (inBox(r, p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, pad)) return true;
  return false;
}
/** Whether box r meets arrow shape a: its shaft or its head. */
function boxHitsArrow(r, a) {
  const t = a.tri;
  if (t) {
    const cxm = r.x + r.width / 2, cym = r.y + r.height / 2;
    const side = function (p, q) { return (q[0] - p[0]) * (cym - p[1]) - (q[1] - p[1]) * (cxm - p[0]); };
    const s1 = side(t[0], t[1]), s2 = side(t[1], t[2]), s3 = side(t[2], t[0]);
    if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) return true;
    if (segHit(r, t[0], t[1], 0) || segHit(r, t[1], t[2], 0) || segHit(r, t[2], t[0], 0)) return true;
  }
  return segHit(r, a.a, a.b, a.pad);
}
/** Whether boxes r and q overlap. */
function boxesMeet(r, q) { return r.x < q.x + q.width && q.x < r.x + r.width && r.y < q.y + q.height && q.y < r.y + r.height; }
/** Move text e to the first of spots [x, y, anchor] whose box meets nothing (hits(box) false); returns that box, or null
    (e left at the first spot) when none is clear. */
function firstClear(e, spots, hits) {
  for (let i = 0; i < spots.length; i++) {
    e.setAttribute('x', spots[i][0].toFixed(1)); e.setAttribute('y', spots[i][1].toFixed(1)); e.setAttribute('text-anchor', spots[i][2]);
    const r = e.getBBox();
    if (!hits(r)) return r;
  }
  e.setAttribute('x', spots[0][0].toFixed(1)); e.setAttribute('y', spots[0][1].toFixed(1)); e.setAttribute('text-anchor', spots[0][2]);
  return null;
}
/** Put text t into element e and, if given, move it to (x, y). */
function putText(e, t, x, y) { e.textContent = t; if (x !== undefined) { e.setAttribute('x', x); e.setAttribute('y', y); } }
// ── END NUMBERS AND DRAWING HELPERS ──────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* Each slide's parts carry data-s (the stage, from 1, at which they appear) and, if they leave again, data-to (the last
   stage they show at); the current stage's side-panel row is ringed (.now) and its chip pressed. A chip plays its stage. */
/** Go to stage k (from 0) of the player in box and play it, through the player's own buttons. */
function playStage(box, n, k) {
  const back = box.querySelector('.ctl .b'), nx = box.querySelector('.ctl .n');
  for (let j = 0; j < n; j++) back.click();
  for (let j = 0; j < k; j++) nx.click();
  box.querySelector('.ctl .pl').click();
}
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip, then calls extra(st). */
function staged(p, k, extra) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) { return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]); });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
    if (extra) extra(st);
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
  $('preBtn').setAttribute('aria-expanded', 'false');
}
/** Slide 1: Z = R + jX on the impedance plane, with its projections, θ arc and readouts, from the R and X sliders. */
function slide1() {
  const zR = $('zR'), zX = $('zX'), P = Z1P;
  /** Redraw the plane and the card from the sliders. */
  function z1() {
    const R = +zR.value, X = +zX.value, z = cx(R, X), m = cAbs(z), th = angDeg(z);
    const x = P.ox + R * P.px, y = P.oy - X * P.px;           /* px: the point R + jX (imaginary up) */
    const v = $('z1v');
    v.classList.toggle('away', m === 0);                       /* Z = 0: no vector */
    arrowTo(v, P.ox, P.oy, x, y);
    setLine($('z1px'), P.ox, P.oy, x, P.oy); setLine($('z1py'), x, P.oy, x, y);
    const t = th / DEG, r = P.arc, arc = m > 0 && X !== 0;   /* no arc and no θ label when θ = 0 (they would sit on Z) */
    $('z1arc').setAttribute('d', arc ? 'M' + (P.ox + r) + ',' + P.oy + ' A' + r + ',' + r + ' 0 0,' + (th >= 0 ? 0 : 1) + ' '
      + (P.ox + r * Math.cos(t)).toFixed(1) + ',' + (P.oy - r * Math.sin(t)).toFixed(1) : '');
    z1Labels(R, X, x, y, m, t, arc);
    putText($('fr'), 'Z = ' + sgn(R) + ' ' + (X < 0 ? MINUS : '+') + ' j' + Math.abs(X) + ' Ω');
    putText($('fp'), 'Z = ' + f2(m) + ' ∠ ' + f2(th) + '° Ω');
    putText($('fk'), X > 0 ? 'inductive: I lags V' : X < 0 ? 'capacitive: I leads V' : 'resistive: in phase');
    putText($('fv'), m > 0 ? 'at 15∠0° V: I = ' + f2(CIRCUIT.VA / m) + '∠' + f2(-th) + '° A' : 'a short circuit');
    zR.setAttribute('aria-valuetext', sgn(R) + ' ohms'); zX.setAttribute('aria-valuetext', sgn(X) + ' ohms');
    $('z1svg').setAttribute('aria-label', 'Impedance plane: Z = ' + $('fr').textContent.slice(4) + ', ' + $('fp').textContent.slice(4) + ', ' + $('fk').textContent);
  }
  /** Place the R, θ and X labels, in that order, where they meet no line, no arrow and no other label (the page's spots
      first). The θ label is left out when no spot in the arc's wedge is clear: the readout gives θ. */
  function z1Labels(R, X, x, y, m, t, arc) {
    const svg = $('z1svg'), xt = $('z1xt'), yt = $('z1yt'), tt = $('z1th');
    const fixed = Array.prototype.filter.call(svg.querySelectorAll('text'), function (e) {
      return e !== xt && e !== yt && e !== tt && !e.closest('g[transform]') && !e.closest('.st.off');
    }).map(function (e) { return e.getBBox(); });
    const shapes = m > 0 ? [arrowShape($('z1v'), P.ox, P.oy, x, y)] : [];
    const segs = [[[P.ox, P.oy], [x, P.oy]], [[x, P.oy], [x, y]]], arcPts = [];
    if (arc) for (let k = 0; k <= Z1_ARC_N; k++) arcPts.push([P.ox + P.arc * Math.cos(t * k / Z1_ARC_N), P.oy - P.arc * Math.sin(t * k / Z1_ARC_N)]);
    const placed = [];
    const hits = function (b) {
      return b.x < 0 || b.y < 0 || b.x + b.width > Z1_W || b.y + b.height > Z1_H
        || fixed.concat(placed).some(function (q) { return boxesMeet(b, q); })
        || shapes.some(function (s) { return boxHitsArrow(b, s); })
        || segs.some(function (s) { return segHit(b, s[0], s[1], Z1_LINE_PAD); })
        || arcPts.some(function (p) { return inBox(b, p[0], p[1], Z1_LINE_PAD); });
    };
    xt.textContent = 'R = ' + sgn(R); yt.textContent = 'X = ' + sgn(X);
    const below = X >= 0 ? 1 : -1, rSpots = [];
    [below, -below].forEach(function (sd) { Z1_R_DY.forEach(function (d) { rSpots.push([(P.ox + x) / 2, P.oy + (sd > 0 ? P.rBelow + d : P.rAbove - d), 'middle']); }); });
    const rb = firstClear(xt, rSpots, hits); if (rb) placed.push(rb);
    tt.textContent = arc ? 'θ' : '';
    if (arc) {
      const a = Math.abs(x - P.ox), c = Math.abs(y - P.oy), ri = (a + c - Math.hypot(a, c)) / 2;   /* px: the triangle's inradius */
      const spots = Z1_TH_OUT.map(function (d) { const q = P.arc + P.thGap + d; return [P.ox + q * Math.cos(t / 2) + P.thDx, P.oy - q * Math.sin(t / 2) + P.thDy, 'start']; });
      spots.push([x - ri, P.oy - Math.sign(X) * ri + Z1_TH_MID, 'middle']);   /* the centre of the triangle's inscribed circle */
      const tb = firstClear(tt, spots, hits);
      if (tb) placed.push(tb); else tt.textContent = '';
    }
    const ySpots = Z1_X_SPOTS.map(function (d) { return [x + P.xGap + d[0], (P.oy + y) / 2 + d[1], 'start']; })
      .concat(Z1_X_SPOTS.map(function (d) { return [x - P.xGap - d[0], (P.oy + y) / 2 + d[1], 'end']; }));
    firstClear(yt, ySpots, hits);
  }
  zR.addEventListener('input', z1); zX.addEventListener('input', z1);
  staged('s1', 1, function (s) { if (s < Z1_TRY) { zR.value = Z1_PRESET.R; zX.value = Z1_PRESET.X; } z1(); });
}
/** Slides 2, 3 and 5 (the worked example): staged parts only; every number is in the markup. */
function plainSlide(p, k) { staged(p, k); }
/** Slide 4: Z3 of the coil (and, from stage 5, of the capacitor) and |I3| at node A = 15 V against ω; swept stages move
    ω with display time while the page moves. */
function slide4() {
  const P = S4P, W = SWEEP, L = CIRCUIT.L, R = CIRCUIT.R3;
  let st = 0, T = 0, last = null;
  /** ω (rad/s) at the current stage and display time. */
  function omega() {
    if (S4_W[st] !== null) return S4_W[st];
    return st === S4_SWING ? W.mid + W.amp * Math.sin(T * W.k) : W.wMin + (T * W.rate) % W.span;
  }
  /** Redraw arrows, dots, cursor and readouts at the current ω, taken to whole rad/s so every readout is computed at the
      ω it shows. */
  function w4() {
    const w = Math.round(omega()), cap = st >= S4_CAP, XL = w * L, XC = w > 0 ? -1 / (w * C_S4) : -Infinity;
    const clip = function (X) { return Math.max(-P.xMax, Math.min(P.xMax, X)); };
    arrowTo($('w4zl'), P.ox, P.oy, P.ox + R * P.px, P.oy - clip(XL) * P.px);
    arrowTo($('w4zc'), P.ox, P.oy, P.ox + R * P.px, P.oy - clip(XC) * P.px);
    const IL = CIRCUIT.VA / Math.hypot(R, XL), IC = w > 0 ? CIRCUIT.VA / Math.hypot(R, XC) : 0, x = P.w0 + w * P.pxPerRad;
    $('w4dl').setAttribute('cx', x.toFixed(1)); $('w4dl').setAttribute('cy', (P.i0 - IL * P.pxPerA).toFixed(1));
    $('w4dc').setAttribute('cx', x.toFixed(1)); $('w4dc').setAttribute('cy', (P.i0 - IC * P.pxPerA).toFixed(1));
    setLine($('w4cur'), x.toFixed(1), P.curTop, x.toFixed(1), P.i0);
    putText($('w4t0'), 'ω = ' + w.toFixed(0) + ' rad/s');
    putText($('w4t'), 'coil: 4 + j' + f2(XL) + ' Ω,  ' + f2(IL) + ' A,  θ = ' + f2(Math.atan2(XL, R) * DEG) + '°');
    putText($('w4t2'), cap ? (w > 0 ? 'with C: 4 − j' + f2(-XC) + ' Ω,  ' + f2(IC) + ' A,  θ = ' + f2(Math.atan2(XC, R) * DEG) + '°' : 'with C: an open circuit, 0 A') : '');
    const cut = Math.abs(XL) > P.xMax || (cap && Math.abs(XC) > P.xMax);
    putText($('w4clip'), cut ? 'An arrow stops at the plot edge: its |X| is over ' + P.xMax + ' Ω (see the readout).' : '');
  }
  tickers.push({ place: function (t) {
    if (last !== null && S4_W[st] === null) { T += Math.min(W.dtMax, t - last) * W.tPerS; w4(); }
    last = t;
  } });
  staged('s4', 4, function (s) { st = s; w4(); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_RE.test(v)) return 'nan';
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
/* Two branches Z1 = R1 + jX1 and Z2 = R2 + jX2, in series (Z = Z1 + Z2) or in parallel (Y = Y1 + Y2), drawn on a Z plane
   and a Y plane that each rescale so the longest arrow is LABP.len px. A branch of 0 Ω is a short: its Y is infinite and
   not drawn. Admittances that cancel (Y = 0) make an open circuit: Z is infinite and not drawn. The page says each. */
const LAB = { con: LAB_DEF.con, R1: LAB_DEF.R1, X1: LAB_DEF.X1, R2: LAB_DEF.R2, X2: LAB_DEF.X2 };
/** Solve the lab: Z1, Z2, Y1, Y2, Z, Y (Ω, ℧; a short's Y and an open's Z have non-finite parts). */
function labSolve(o) {
  const one = cx(1, 0), Z1 = cx(o.R1, o.X1), Z2 = cx(o.R2, o.X2);
  const inv = function (z) { return z.re === 0 && z.im === 0 ? cx(NaN, NaN) : cDiv(one, z); };
  const Y1 = inv(Z1), Y2 = inv(Z2);
  let Z, Y;
  if (o.con === 's') { Z = cAdd(Z1, Z2); Y = inv(Z); }
  else if (!finite(Y1) || !finite(Y2)) { Y = cx(NaN, NaN); Z = cx(0, 0); }   /* a short in parallel: Z = 0, Y infinite */
  else { Y = cAdd(Y1, Y2); Z = inv(Y); }
  return { Z1: Z1, Z2: Z2, Y1: Y1, Y2: Y2, Z: Z, Y: Y };
}
/** The live line: "Series: Z = a ± jb = m ∠ θ° Ω;  Y = g ± jb m℧" (the page's), with its open and short wording. */
function labLine(o, s) {
  const Z = s.Z, Y = s.Y, mZ = cAbs(Z);
  const zs = finite(Z) && mZ <= OPEN_Z ? 'Z = ' + f2(Z.re) + ' ' + jSign(Z.im) + 'j' + f2(Math.abs(Z.im)) + ' = ' + f2(mZ) + ' ∠ ' + f2(angDeg(Z)) + '° Ω' : 'an open circuit';
  const ys = finite(Y) ? 'Y = ' + f2(Y.re * MS) + ' ' + jSign(Y.im) + 'j' + f2(Math.abs(Y.im) * MS) + ' m℧' : 'Y: infinite, a short circuit';
  return (o.con === 's' ? 'Series: ' : 'Parallel: ') + zs + ';  ' + ys;
}
/** Place the labels of one plane: items [{t (text element), on, ox, x, y (tip, px)}], shapes of every drawn arrow, boxes
    to keep clear and the plane's x range. Each label goes to the page's spot beyond its tip, or else to the first spot
    around it that meets no arrow, no other label and no kept box. */
function placeLabels(items, shapes, keep, xmin, xmax) {
  const placed = keep.slice();
  items.forEach(function (it) {
    it.t.classList.toggle('away', !it.on);
    if (!it.on) return;
    const L = Math.hypot(it.x - it.ox, it.y - it.oy), base = Math.atan2(-(it.y - it.oy), it.x - it.ox);
    let best = null;
    for (let i = 0; i < LABEL_OUT.length && !best; i++) {
      for (let j = 0; j < LABEL_TURNS.length && !best; j++) {
        const a = base + LABEL_TURNS[j] / DEG, d = L + LABP.gap + LABEL_OUT[i];
        it.t.setAttribute('x', (it.ox + Math.cos(a) * d + LABP.dx).toFixed(1)); it.t.setAttribute('y', (it.oy - Math.sin(a) * d + LABP.dy).toFixed(1));
        const r = it.t.getBBox();
        const clear = r.x >= xmin && r.x + r.width <= xmax && r.y >= LABP.edge && r.y + r.height <= LABP.h - LABP.edge
          && !shapes.some(function (s) { return boxHitsArrow(r, s); }) && !placed.some(function (q) { return boxesMeet(r, q); });
        if (clear) best = r;
      }
    }
    if (!best) {                          /* nowhere clear: the page's spot */
      it.t.setAttribute('x', (it.ox + (it.x - it.ox) / L * (L + LABP.gap) + LABP.dx).toFixed(1)); it.t.setAttribute('y', (it.oy + (it.y - it.oy) / L * (L + LABP.gap) + LABP.dy).toFixed(1));
      best = it.t.getBBox();
    }
    placed.push(best);
  });
}
/** Draw one plane: branch 1, branch 2 and the combination (complex values v, in the plane's unit) from origin ox, scaled
    so the longest finite non-zero one is LABP.len px. Ids of vectors too short for a head go into short. Returns the
    longest length (unit) or 0 when nothing is drawn. */
function labPlane(ids, v, ox, keep, xmin, xmax, short) {
  const len = v.map(function (z) { return finite(z) ? cAbs(z) : 0; }), big = Math.max.apply(null, len);
  const sc = big > 0 ? LABP.len / big : 0, shapes = [], items = [];
  ids.forEach(function (id, k) {
    const on = len[k] > 0, e = $(id);
    e.classList.toggle('away', !on);
    const x = ox + (on ? v[k].re * sc : 0), y = LABP.oy - (on ? v[k].im * sc : 0);
    if (on) { if (!arrowTo(e, ox, LABP.oy, x, y)) short.push(id); shapes.push(arrowShape(e, ox, LABP.oy, x, y)); }
    items.push({ t: $('t' + id.slice(1)), on: on, ox: ox, oy: LABP.oy, x: x, y: y });
  });
  placeLabels(items, shapes, keep, xmin, xmax);
  return big;
}
/** Solve the lab and redraw both planes, captions, slider readouts, toggles, the live line and the notes. */
function labDraw() {
  const s = labSolve(LAB);
  [['R1', LAB.R1], ['X1', LAB.X1], ['R2', LAB.R2], ['X2', LAB.X2]].forEach(function (q) {
    $(q[0]).value = q[1]; $(q[0]).setAttribute('aria-valuetext', sgn(q[1]) + ' ohms'); $('v' + q[0]).textContent = sgn(q[1]) + ' Ω';
  });
  document.querySelectorAll('.tog button').forEach(function (b) { const on = b.dataset.c === LAB.con; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const keepZ = [$('labzt').getBBox(), $('bzs').getBBox()], keepY = [$('labyt').getBBox(), $('bys').getBBox()];
  const short = [];
  const mz = labPlane(['bZ1', 'bZ2', 'bZ'], [s.Z1, s.Z2, s.Z], LABP.zx, keepZ, LABP.edge, LABP.split - LABP.edge, short);
  const my = labPlane(['bY1', 'bY2', 'bY'], [s.Y1, s.Y2, s.Y], LABP.yx, keepY, LABP.split + LABP.edge, LABP.w - LABP.edge, short);
  putText($('bzs'), mz > 0 ? 'longest arrow: ' + f2(mz) + ' Ω' : 'no arrow to draw');
  putText($('bys'), my > 0 ? 'longest arrow: ' + f2(my * MS) + ' m℧' : 'no arrow to draw');
  const line = labLine(LAB, s);
  $('liveeq').textContent = line;
  $('labsvg').setAttribute('aria-label', 'Impedance builder. ' + line);
  const note = [];
  [[s.Z1, '1'], [s.Z2, '2']].forEach(function (q) {
    if (cAbs(q[0]) === 0) note.push('Z' + (q[1] === '1' ? '₁' : '₂') + ' = 0 Ω, a short circuit: its arrow has no length and Y' + (q[1] === '1' ? '₁' : '₂') + ' is infinite, so neither is drawn. ');
  });
  if (finite(s.Z) && cAbs(s.Z) === 0) note.push('Z = 0 Ω: the combination is a short circuit, so Z has no arrow and Y is infinite (not drawn). ');
  if (!finite(s.Z) || cAbs(s.Z) > OPEN_Z) note.push('Y = 0: an open circuit, so Z is infinite and not drawn. ');
  if (short.length) note.push(short.map(function (id) { return id.slice(1).replace('1', '₁').replace('2', '₂'); }).join(', ')
    + (short.length > 1 ? ' are' : ' is') + ' too short beside the longest arrow for an arrowhead: drawn as a plain line. ');
  $('labnote').textContent = note.join('').trim();
}
/** Build the lab: sliders, the Series/Parallel toggle, both planes. */
function lab() {
  ['R1', 'X1', 'R2', 'X2'].forEach(function (k) { $(k).addEventListener('input', function (ev) { LAB[k] = +ev.target.value; labDraw(); }); });
  document.querySelectorAll('.tog button').forEach(function (b) { b.onclick = function () { LAB.con = b.dataset.c; labDraw(); }; });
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
    const lines = ['ECE 2003 · Impedance and Admittance ' + LECTURE_VERSION + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the model (each compared at the decimals the page prints). */
function checkModel() {
  const at = function (x, y, dp) { return Math.abs(x - y) <= 0.5 * Math.pow(10, -dp) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const C = CIRCUIT, N = SHOWN, one = cx(1, 0);
  const pol = function (z, n, dm, da, what) { if (!at(cAbs(z), n.mag, dm) || !at(angDeg(z), n.deg, da)) fail(what); };
  const rect = function (z, n, dp, what) { if (!at(z.re, n.re, dp) || !at(z.im, n.im, dp)) fail(what); };
  const z3 = cx(C.R3, C.W * C.L), i3 = cDiv(cx(C.VA, 0), z3), y3 = cDiv(one, z3);
  rect(z3, N.z3, 9, 'Z3'); pol(z3, N.z3, 9, 2, 'Z3 polar'); pol(i3, N.i3, 9, 2, 'I3');
  rect(y3, N.y3, 9, 'Y3'); pol(y3, N.y3, 9, 2, 'Y3 polar');
  if (!at(y3.re * MS, N.mS.g3, 9) || !at(MS / C.R3, N.mS.invR3, 9) || !at(MS / C.R2, N.mS.y2, 0)) fail('slide 2 conductances');
  const yA = cAdd(cx(1 / C.R2, 0), y3), zA = cDiv(one, yA), zin = cAdd(cx(C.R1, 0), zA), i1 = cMul(cx(C.VA, 0), yA), vs = cMul(zin, i1);
  rect(yA, N.yA, 3, 'Y_A'); rect(zA, N.zA, 3, 'Z_A'); rect(zin, N.zin, 3, 'Z_in'); pol(zin, N.zin, 2, 2, 'Z_in polar');
  rect(i1, N.i1, 2, 'I1'); pol(i1, N.i1, 2, 2, 'I1 polar'); pol(vs, N.vs, 1, 2, 'V_s');
  if (!at(C.R1 + C.R2 * C.R3 / (C.R2 + C.R3), N.zdc, 2)) fail('DC input resistance');
  const zc = cx(C.R3, -1 / (C.W * C_S4)), ic = cDiv(cx(C.VA, 0), zc);
  if (!at(C.VA / C.R3, N.s4.idc, 9) || !at(cAbs(ic), N.s4.i1000, 2) || !at(angDeg(ic) - angDeg(i3), N.s4.apart, 1) || !at(C.VA / C.R3, N.s4.ihigh, 9)) fail('slide 4');
  const W = N.worked, z1 = cx(W.z1.re, W.z1.im), z2 = cx(W.z2.re, W.z2.im), y1 = cDiv(one, z1), y2 = cDiv(one, z2), y = cAdd(y1, y2), V = cx(W.V, 0);
  rect(z1, W.z1, 9, 'worked Z1'); pol(z1, W.z1, 9, 2, 'worked Z1 polar');
  if (!at(y1.re * MS, W.y1.re, 9) || !at(y1.im * MS, W.y1.im, 9) || !at(y2.im * MS, W.y2.im, 9) || !at(y.re * MS, W.y, 9) || !at(y.im, 0, 9)) fail('worked admittances');
  if (!at(1 / y.re, W.z, 1) || !at(MS / W.z1.re, W.g1wrong, 1)) fail('worked Z and the wrong 1/R');
  pol(cMul(V, y1), W.i1, 9, 2, 'worked I1'); pol(cMul(V, y2), W.i2, 9, 2, 'worked I2'); pol(cMul(V, y), W.i, 9, 2, 'worked I');
  if (W.i1.mag + W.i2.mag !== W.peaks) fail('worked peaks');
  const E = N.exit;
  if (!at(angDeg(cx(6, -8)), E.q1, 2) || !at(MS / cAbs(cx(6, -8)), E.q2, 9) || !at(cDiv(one, z1).re * MS, E.q3, 9) || !at(cAbs(cAdd(cx(10, 20), cx(10, -20))), E.q4, 9)) fail('exit ticket');
  const X = N.exp, lab = function (o) { return labSolve(o); };
  if (!at(lab({ con: 's', R1: 40, X1: 30, R2: 0, X2: 0 }).Y.re * MS, X.g1, 9) || !at(lab({ con: 's', R1: 40, X1: 0, R2: 0, X2: 0 }).Y.re * MS, X.g1x0, 9)) fail('experiment 1');
  if (!at(cAbs(lab({ con: 'p', R1: 0, X1: 50, R2: 0, X2: -40 }).Z), X.par, 9)) fail('experiment 2');
  const e3 = lab({ con: 'p', R1: 12, X1: 16, R2: 0, X2: -25 }).Z;
  if (!at(cAbs(e3), X.pair, 1) || !at(angDeg(e3), 0, 9)) fail('experiment 3');
  if (!at(cAbs(lab({ con: 's', R1: 10, X1: 20, R2: 10, X2: -20 }).Z), X.ser, 9) || !at(cAbs(cx(10, 20)), X.ser1, 1)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slide1(); plainSlide('s2', 2); plainSlide('s3', 3); slide4(); plainSlide('s5', 5); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
