/* C31 MESH ANALYSIS IN THE s-DOMAIN v1.0.0 (C31_SMesh/lecture.js)
   The page "C31 Mesh Analysis in the s-Domain" slide mockups (187,440 bytes, SHA-256 28920d75…d212b2ad), the first
   Week 15 lecture: the opening (a two-mesh circuit with a capacitor and an inductor, and the recipe, steps 0 to 5), six
   teaching slides (slide 1 transform the circuit; slide 2 the mesh equations by KVL in s; slide 3 A x = b and Cramer's
   rule; slide 4 the poles and partial fractions, with the completed square and the complex cover-up; slide 5 back to
   time and the initial- and final-value checks; slide 6 stored energy as a series source in a switched circuit), the
   summary with a checked exit ticket, the two-mesh lab and four experiments with a worksheet. The first release of C31
   (v1.0.0). The page markup is C31_SMesh/body.html; this script runs each player and its staged parts, solves and
   plots the lab's two-mesh circuit with live equations, and keeps the worksheet. Built on shell v05 (its players) and
   core v2 (its DOM helpers), as C22 and C30. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: linear, time-invariant circuits for t > 0; the transform runs from 0⁻, and stored energy enters as C29's
   series sources (Li_L(0⁻), + where i_L(0⁻) leaves the inductor; v_C(0⁻)/s, + on the side of the capacitor's + plate).
   Lab: v₁ = V₁e^{−a₁t}u(t) (+ at the top, left), C in mesh 1, R shared, L in mesh 2, v₂ = V₂e^{−a₂t}u(t) (− at the top,
   right). Voltages in V, currents in A, R in Ω, L in H, C in F, time in s, poles and decay rates in s⁻¹; a transform is
   shown without a unit. Sign conventions: mesh currents I₁, I₂ (i₁, i₂) are positive clockwise; R carries i₁ − i₂
   downward; v_C(0⁻) is + on the left plate; i_L(0⁻) flows left to right (the direction of i₂). A negative value flows
   against its arrow. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SIG = 3;                            /* significant figures of a shown number (the page's f3) */
const SHOW_ZERO = 5e-13;                  /* a number smaller than this in size prints 0 */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const RICH_RE = /(_\{[^}]*\}|_[A-Za-z0-9]+|\^\{[^}]*\})/;   /* _x, _{xy} a subscript, ^{xy} a superscript (the page's rich()) */
const SVG_SUB_DY = 4, SVG_SUP_DY = 7;     /* SVG user units: subscript drop and superscript rise, as the page's figures */
const SVG_SCRIPT_FS = '85%';              /* SVG sub- and superscript size, as the page's figures */
const EPS_ZERO = 1e-9;                    /* a coefficient or residue smaller than this in size counts as zero */
const EPS_UNIT = 1e-12;                   /* a coefficient this close to ±1 is written without its 1 */
/* Lab: the page's sliders as the lab opens (slides 1 to 5: 4e^{−2t} V, 2e^{−t} V, 10 Ω, ⅓ F, 4 H, nothing stored). */
const LAB_DEF = { V1: 4, a1: 2, V2: 2, a2: 1, R: 10, Ci: 4, L: 4, v0: 0, i0: 0 };   /* V, s⁻¹, V, s⁻¹, Ω, index, H, V, A */
const C_LIST = [0.05, 0.1, 0.2, 0.25, 1 / 3, 0.5, 1];   /* F: the capacitor slider's steps (index 0 to 6) */
const N_PLOT = 300;                       /* samples per plotted curve */
const RK_MIN = 6000;                      /* RK4 steps over the plot window, at least */
const RK_PER_TAU = 40;                    /* RK4 steps per shortest time constant, at least */
const TOL_POLE = 1e-6;                    /* relative gap under which two poles count as one (a repeated pole) */
const T_MIN = 2, T_MAX = 60;              /* s: limits of the plot window */
const N_SLOW = 5;                         /* the plot window holds this many of the slowest decay times */
const WIN_STEPS = [1, 2, 5, 10];          /* the window length is one of these times a power of ten */
const NICE = [1, 2, 2.5, 5, 10];          /* an axis top or step is one of these times a power of ten */
const TP = { x0: 384, y0: 210, w: 266, h: 180 };   /* time plot frame, SVG user units (origin bottom left) */
const SPF = { x0: 46, y0: 26, w: 250, h: 170 };    /* s-plane frame, SVG user units (top left, width, height) */
const TICK = 6, TICK_LBL_X = 10, TICK_LBL_Y = 24, TICK_LBL_DY = 5;   /* SVG units: tick length, label offsets */
const SP_TICK = 5, SP_X_HALF = 7, SP_SMIN = -3, SP_SMAX = 0.5, SP_WMIN = 1.5, SP_PAD = 1.15, SP_WPAD = 1.2;   /* s-plane: tick half-length, × half-size (SVG units); σ range at least −3 to 0.5 s⁻¹, ω at least ±1.5 rad/s, padding factors */
const SP_YLBL_DX = 8;                     /* SVG units: the jω label's offset right of the jω axis */
const N_YTICK_HALF = [-1, -0.5, 0, 0.5, 1];   /* time-plot current ticks, as fractions of the axis top */
const N_TSTEP = 5;                        /* about this many time-axis steps */
const OK_REL = 1e-6;                      /* relative agreement of the lab's two routes to i(0⁺) */
const DIFF_SHOW = 1e-9;                   /* A: a partial-fraction to time-step difference below this prints "below 10^{−9}" */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  pre: { i10: 0.4 },
  s3: { D: [30, 12, 40], N1: [0, 80, 76, 16], N2: [12, 86, 60] },
  s4: { sig: -0.15, w2: 0.7275, w: 0.853, K11: -0.345, K12: -0.0964, K21: -0.241, K22: -0.482, A1: 0.841, B1: 0.198, A2: 0.723, B2: 0.473,
    G1: [0.1686, 0.7175], G2: [0.4033, 0.6169] },
  s5: { i10: 0.4, i20: 0, i1inf: 0, i2inf: 0 },
  s6: { Vold: 12, V: 24, R: 2, L: 1, iL0: 2, i1m: 4, i1p: 7, i2p: 2, K1: [8, -1], K2: [4, -2], pole: -3 },
  exit: { q1: 1.5, q2: 0.223, q3: 3, q4: 0.8 },
  exp: { e1: { i20: 0.5, i10: 0.9 }, e2: { i10: 0 }, e3: { Rc: 1.73 }, e4: { i2inf: 0.2, i1inf: 0 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const EXIT_TOL_ABS = 0.011;               /* absolute tolerance for answers near zero (the answer's unit), as on the page */
const WS_KEY = 'ece2003-C31-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C31_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The question', 'The tools', 'The recipe', 'The plan'],
  s1: ['In time', 'Initial conditions', 'Sources', 'Elements', 'In s'],
  s2: ['The rule', 'Mesh 1', 'Collect', 'Mesh 2', 'Collect'],
  s3: ['A x = b', 'Cramer’s rule', 'Δ', 'Δ_1', 'I_1(s)', 'I_2(s)'],
  s4: ['Source poles', 'Circuit poles', 'The form', 'Cover-up', 'Complex pair', 'I_2'],
  s5: ['The table', 'i_1(t)', 'i_2(t)', 'Check at 0⁺', 'Check at ∞'],
  s6: ['The circuit', 'i_L(0⁻)', 'Series model', 'Mesh equations', 'Solve', 'Time, check']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND TEXT ─────────────────────────────────────────────────────────────────────────────
/** A number to SIG significant figures (the page's f3): 0 below SHOW_ZERO in size, true minus, no "-0", ∞ if not finite. */
function f3(x) {
  if (!isFinite(x)) return '∞';
  if (Math.abs(x) < SHOW_ZERO) return '0';
  return String(+x.toPrecision(SIG)).replace('-', MINUS);
}
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Fill element el with text t in which _x or _{xy} marks a subscript and ^{xy} a superscript (DOM nodes only). */
function rich(el, t) {
  const svg = el.namespaceURI === SVG_NS, kids = [];
  String(t).split(RICH_RE).forEach(function (p, i) {
    if (!p) return;
    if (i % 2 === 0) { kids.push(document.createTextNode(p)); return; }
    const sub = p[0] === '_', v = p.replace(/^[_^]\{?/, '').replace(/\}$/, '');
    if (!svg) { kids.push(H(sub ? 'sub' : 'sup', {}, [v])); return; }
    const dy = sub ? SVG_SUB_DY : -SVG_SUP_DY;
    kids.push(S('tspan', { dy: dy, 'font-size': SVG_SCRIPT_FS }, [v]), S('tspan', { dy: -dy }, ['\u200b']));
  });
  setKids(el, kids);
}
/** Text t with its sub- and superscript marks removed (for an aria-label). */
function plain(t) { return t.replace(/[_^{}]/g, ''); }
/** A div of class cls holding rich text t. */
function line(cls, t) { const d = H('div', { 'class': cls }); rich(d, t); return d; }
/** A number written as a following term: " + 0.2" or " − 0.2". */
function term(x) { return x < 0 ? ' − ' + f3(-x) : ' + ' + f3(x); }
/** An exponent a·t as text: "−t" for a = −1, "−2t" otherwise. */
function ex(a) { return (Math.abs(Math.abs(a) - 1) < EPS_UNIT ? (a < 0 ? MINUS : '') : f3(a)) + 't'; }
/** A pole [re, im] as text: "−1" or "−0.15 ± j0.853". */
function ptxt(z) { return z[1] === 0 ? f3(z[0]) : f3(z[0]) + ' ± j' + f3(Math.abs(z[1])); }
/** The capacitor's value as the page writes it: "⅓ F" for one third. */
function cText(C) { return Math.abs(C - 1 / 3) < EPS_UNIT ? '⅓ F' : f3(C) + ' F'; }
/** A source V e^{−at}u(t) as text ("4e^{−2t}u(t) V", "2u(t) V" for a = 0, "0 V (off)" for V = 0). */
function srcText(V, a) { return V === 0 ? '0 V (off)' : f3(V) + (a === 0 ? 'u(t) V' : 'e^{' + (a === 1 ? MINUS : MINUS + f3(a)) + 't}u(t) V'); }
// ── END NUMBERS AND TEXT ─────────────────────────────────────────────────────────────────────────

// ── MATHML BUILDERS ──────────────────────────────────────────────────────────────────────────────
/* The lab's live equations, with real fractions and bracketed matrices, built as MathML DOM nodes. */
/** An identifier. */
function Mi(x) { return M('mi', {}, [x]); }
/** A number (true minus). */
function Mn(x) { return M('mn', {}, [String(x).replace('-', MINUS)]); }
/** An operator. */
function Mo(x) { return M('mo', {}, [x]); }
/** Text; its edge spaces kept as no-break spaces (MathML trims plain spaces). */
function Mt(x) { return M('mtext', {}, [x.replace(/^ +| +$/g, function (m) { return '\u00a0'.repeat(m.length); })]); }
/** A row of nodes. */
function Mrow() { return M('mrow', {}, Array.prototype.slice.call(arguments)); }
/** A fraction a over b. */
function Mfrac(a, b) { return M('mfrac', {}, [Mrow(a), Mrow(b)]); }
/** Symbol b with subscript s. */
function Msub(b, s) { return M('msub', {}, [Mi(b), Mi(s)]); }
/** Base b raised to s. */
function Msup(b, s) { return M('msup', {}, [Mrow(b), Mrow(s)]); }
/** A bracketed matrix from rows of cells (CSS class mx draws the brackets). */
function Mmat(rows) { return M('mtable', { 'class': 'mx' }, rows.map(function (r) { return M('mtr', {}, r.map(function (c) { return M('mtd', {}, [c]); })); })); }
/** A display-style math line of nodes kids inside a div of class cls. */
function mline(cls, kids) { return H('div', { 'class': cls }, [M('math', {}, [M('mstyle', { displaystyle: 'true' }, [M('mrow', {}, kids)])])]); }
/** The fraction v_C(0⁻)/s. */
function mVc0s() { return Mfrac(Mrow(Msub('v', 'C'), Mo('('), Msup(Mn('0'), Mo(MINUS)), Mo(')')), Mi('s')); }
/** A source term V/(s + a) (V/s for a step), or null when V = 0. */
function mSrc(V, a) { return V === 0 ? null : Mfrac(Mn(f3(V)), a === 0 ? Mi('s') : Mrow(Mi('s'), Mo('+'), Mn(f3(a)))); }
// ── END MATHML BUILDERS ──────────────────────────────────────────────────────────────────────────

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
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip. */
function staged(p, k) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) {
    const b = H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + plain(nm) });
    rich(b, (i + 1) + ' ' + nm);
    return b;
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Opening: the player and the predict question. */
function opening() {
  staged('op', 0);
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slide 1 (transform), slide 2 (mesh equations), slide 3 (Cramer's rule), slide 4 (poles and partial
    fractions), slide 5 (back to time, and check) and slide 6 (stored energy). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6'].forEach(function (p, i) { staged(p, i + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again. */
/** Whether answer box el holds the right answer: 'ok', 'no' or 'nan' (not a number). */
function judge(el) {
  const a = +el.dataset.ans, v = el.value.trim().replace(MINUS, '-');
  if (!NUM_RE.test(v)) return 'nan';
  return Math.abs(parseFloat(v) - a) <= Math.max(EXIT_TOL * Math.abs(a), EXIT_TOL_ABS) ? 'ok' : 'no';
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

// ── LAB SOLVER ───────────────────────────────────────────────────────────────────────────────────
/* The two-mesh circuit in s (pure functions). Polynomials are coefficient arrays, lowest power first; complex numbers
   are [re, im]. With S(s) = Π(s + a) over the distinct source poles, KVL in s with the series models gives
   I₁ = N₁/D, I₂ = N₂/D, D = S(s)(RLCs² + Ls + R); the time functions come from the residues at the simple poles. */
/** Sum of polynomials a and b. */
function padd(a, b) { const n = Math.max(a.length, b.length), o = []; for (let k = 0; k < n; k++) o.push((a[k] || 0) + (b[k] || 0)); return o; }
/** Product of polynomials a and b. */
function pmul(a, b) { const o = new Array(a.length + b.length - 1).fill(0); a.forEach(function (x, i) { b.forEach(function (y, j) { o[i + j] += x * y; }); }); return o; }
/** Polynomial a times the number k. */
function psc(a, k) { return a.map(function (x) { return x * k; }); }
/** Product of complex numbers a and b. */
function cmul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
/** Quotient of complex numbers a and b. */
function cdiv(a, b) { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; }
/** Value of polynomial p at complex z (Horner). */
function pev(p, z) { let r = [0, 0]; for (let k = p.length - 1; k >= 0; k--) { r = cmul(r, z); r[0] += p[k]; } return r; }
/** Derivative of polynomial p. */
function pder(p) { return p.slice(1).map(function (x, k) { return x * (k + 1); }); }
/** Roots of c2 s² + c1 s + c0 (c2 > 0) as [re, im] pairs (the root with +ω first). */
function roots2(c2, c1, c0) {
  const d = c1 * c1 - 4 * c2 * c0;
  if (d >= 0) { const q = Math.sqrt(d); return [[(-c1 + q) / (2 * c2), 0], [(-c1 - q) / (2 * c2), 0]]; }
  const w = Math.sqrt(-d) / (2 * c2);
  return [[-c1 / (2 * c2), w], [-c1 / (2 * c2), -w]];
}
/** Product of (s + a) over the list xs. */
function prodS(xs) { return xs.reduce(function (q, a) { return pmul(q, [a, 1]); }, [1]); }
/** The s-domain solution at p = {V1, a1, V2, a2 (V, s⁻¹), R (Ω), C (F), L (H), v0 (V), i0 (A)}: N₁, N₂, D, the poles,
    the residues K1 and K2 at them (null for a repeated pole), i(0⁺) by the initial value theorem (ivt), i(∞) by the
    final value theorem (fv), and i(0⁺) from the circuit at 0⁺ (c1, c2). */
function mesh31(p) {
  const V1 = p.V1, a1 = p.a1, V2 = p.V2, a2 = p.a2, R = p.R, C = p.C, L = p.L, v0 = p.v0, i0 = p.i0;
  const src = [];                                                          /* distinct source poles at −a */
  if (V1 !== 0) src.push(a1);
  if (V2 !== 0 && src.indexOf(a2) < 0) src.push(a2);
  const Sp = prodS(src);                                                   /* S(s) = Π(s + a) */
  const B1 = V1 !== 0 ? psc(prodS(src.filter(function (a) { return a !== a1; })), V1) : [0];   /* V1/(s + a1) = B1/S */
  const B2 = V2 !== 0 ? psc(prodS(src.filter(function (a) { return a !== a2; })), V2) : [0];   /* V2/(s + a2) = B2/S */
  const Q = [R, L, R * L * C];                                             /* RLCs² + Ls + R = s × Δ × C */
  const T1 = padd(pmul([0, 1], B1), psc(Sp, -v0)), T2 = padd(B2, psc(Sp, L * i0));   /* s·b₁·S and b₂·S */
  const N1 = psc(padd(pmul([R, L], T1), pmul([0, R], T2)), C);             /* C[(R + sL)(sB1 − v0 S) + R s(B2 + L i0 S)] */
  const N2 = padd(pmul([1, R * C], T2), psc(T1, R * C));                   /* (1 + sRC)(B2 + L i0 S) + RC(sB1 − v0 S) */
  const D = pmul(Sp, Q);
  const poles = src.map(function (a) { return [-a, 0]; }).concat(roots2(R * L * C, L, R));
  let repeated = false;
  for (let i = 0; i < poles.length; i++) for (let j = i + 1; j < poles.length; j++) {
    if (Math.hypot(poles[i][0] - poles[j][0], poles[i][1] - poles[j][1]) <= TOL_POLE * (1 + Math.hypot(poles[i][0], poles[i][1]))) repeated = true;
  }
  const dD = pder(D), deg = D.length - 1;
  const res = function (N) { return poles.map(function (z) { return cdiv(pev(N, z), pev(dD, z)); }); };
  const top = function (N) { return (N[deg - 1] || 0) / D[deg]; };         /* lim s·N/D as s → ∞ */
  const fin = function (N) { const z = src.indexOf(0); return z < 0 ? 0 : res(N)[z][0]; };   /* residue at s = 0 (a step), else 0 */
  return { src: src, S: Sp, Q: Q, N1: N1, N2: N2, D: D, poles: poles, repeated: repeated, K1: repeated ? null : res(N1), K2: repeated ? null : res(N2),
    ivt1: top(N1), ivt2: top(N2), fv1: repeated ? null : fin(N1), fv2: repeated ? null : fin(N2), c1: (V1 - v0) / R + i0, c2: i0 };
}
/** i(t) from the residues K at the poles (simple poles only): a real pole gives K e^{pt}, a complex pair 2 Re(K e^{pt}). */
function fromRes(poles, K, t) {
  let v = 0;
  poles.forEach(function (z, k) {
    if (z[1] < 0) return;
    const e = Math.exp(z[0] * t);
    v += z[1] > 0 ? 2 * e * (K[k][0] * Math.cos(z[1] * t) - K[k][1] * Math.sin(z[1] * t)) : K[k][0] * e;
  });
  return v;
}
/** A direct time-step (RK4) solution of the circuit over 0..T at n + 1 samples: states v_C (V) and i_L (A); returns
    [t, i₁, i₂] rows. */
function rk31(p, T, n) {
  const V1 = p.V1, a1 = p.a1, V2 = p.V2, a2 = p.a2, R = p.R, C = p.C, L = p.L;
  const f = function (t, x) {
    const v1 = V1 * Math.exp(-a1 * t), v2 = V2 * Math.exp(-a2 * t), i1 = x[1] + (v1 - x[0]) / R;
    return [i1 / C, (v1 + v2 - x[0]) / L];
  };
  const tau = Math.min(R * C, L / R, a1 > 0 ? 1 / a1 : Infinity, a2 > 0 ? 1 / a2 : Infinity);
  const m = Math.max(RK_MIN, Math.ceil(RK_PER_TAU * T / tau)), per = Math.ceil(m / n), h = T / (n * per);
  let x = [p.v0, p.i0], t = 0;
  const out = [];
  const rec = function () { out.push([t, x[1] + (V1 * Math.exp(-a1 * t) - x[0]) / R, x[1]]); };
  rec();
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < per; j++) {
      const k1 = f(t, x), k2 = f(t + h / 2, [x[0] + h / 2 * k1[0], x[1] + h / 2 * k1[1]]);
      const k3 = f(t + h / 2, [x[0] + h / 2 * k2[0], x[1] + h / 2 * k2[1]]), k4 = f(t + h, [x[0] + h * k3[0], x[1] + h * k3[1]]);
      x = [x[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), x[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      t += h;
    }
    rec();
  }
  return out;
}
/** The plot window (s): N_SLOW of the slowest decay times, held in T_MIN..T_MAX, rounded up to 1, 2 or 5 times a power of ten. */
function window31(poles) {
  const r = poles.map(function (z) { return -z[0]; }).filter(function (x) { return x > EPS_ZERO; });
  const slow = r.length ? Math.min.apply(null, r) : 1;
  const T = Math.min(T_MAX, Math.max(T_MIN, N_SLOW / slow)), e = Math.pow(10, Math.floor(Math.log10(T)));
  return WIN_STEPS.map(function (k) { return k * e; }).find(function (x) { return x >= T - EPS_ZERO; });
}
/** Whether the drawn circuit could not hold these initial values: both sources are V e^{−at}u(t), zero before t = 0, so
    at 0⁻ it is at rest (v_C(0⁻) = 0, i_L(0⁻) = 0); anything else was set by a circuit not shown. */
function icNotDrawn(p) { return p.v0 !== 0 || p.i0 !== 0; }
// ── END LAB SOLVER ───────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/** A "nice" top at or above y: 1, 2, 2.5, 5 or 10 times a power of ten (1 if y is not positive). */
function niceTop(y) {
  if (!(y > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(y)));
  return NICE.map(function (k) { return k * p; }).find(function (k) { return k >= y - EPS_UNIT; });
}
/** An SVG text label at (x, y) with anchor a. */
function svgLabel(x, y, t, a) { return S('text', { x: x, y: y, 'class': 'ts', 'text-anchor': a || 'start' }, [t]); }
/** The time plot: i₁ solid and i₂ dashed, the current axis symmetric about zero, from samples smp over 0..T. */
function drawTime(smp, T) {
  let m = 0;
  smp.forEach(function (r) { m = Math.max(m, Math.abs(r[1]), Math.abs(r[2])); });
  const top = niceTop(m || 1);
  const X = function (t) { return TP.x0 + t / T * TP.w; }, Y = function (i) { return TP.y0 - TP.h / 2 - i / top * TP.h / 2; };
  $('lc1').setAttribute('points', smp.map(function (r) { return X(r[0]).toFixed(1) + ',' + Y(r[1]).toFixed(1); }).join(' '));
  $('lc2').setAttribute('points', smp.map(function (r) { return X(r[0]).toFixed(1) + ',' + Y(r[2]).toFixed(1); }).join(' '));
  $('ltz').setAttribute('y1', Y(0)); $('ltz').setAttribute('y2', Y(0));
  const g = [];
  N_YTICK_HALF.forEach(function (k) {
    const y = Y(k * top);
    g.push(S('line', { x1: TP.x0 - TICK, y1: y, x2: TP.x0, y2: y, 'class': 'axis' }), svgLabel(TP.x0 - TICK_LBL_X, y + TICK_LBL_DY, f3(k * top), 'end'));
  });
  const dt = niceTop(T / N_TSTEP);
  for (let k = 0; k * dt <= T + EPS_ZERO; k++) {
    const x = X(k * dt);
    g.push(S('line', { x1: x, y1: TP.y0, x2: x, y2: TP.y0 + TICK, 'class': 'axis' }), svgLabel(x, TP.y0 + TICK_LBL_Y, f3(k * dt), 'middle'));
  }
  setKids($('ltk'), g);
}
/** The s-plane: axes scaled to the poles, an orange × at each. */
function drawPlane(poles) {
  const smin = Math.min(SP_SMIN, SP_PAD * Math.min.apply(null, poles.map(function (z) { return z[0]; })));
  const wm = Math.max(SP_WMIN, SP_WPAD * Math.max.apply(null, poles.map(function (z) { return Math.abs(z[1]); })));
  const X = function (x) { return SPF.x0 + (x - smin) / (SP_SMAX - smin) * SPF.w; }, Y = function (w) { return SPF.y0 + SPF.h / 2 - w / wm * SPF.h / 2; };
  $('lsy').setAttribute('x1', X(0)); $('lsy').setAttribute('x2', X(0)); $('lsyl').setAttribute('x', X(0) + SP_YLBL_DX);
  const g = [], st = niceTop(-smin / 3);
  for (let v = -st; v >= smin; v -= st) {
    const x = X(v);
    g.push(S('line', { x1: x, y1: Y(0) - SP_TICK, x2: x, y2: Y(0) + SP_TICK, 'class': 'axis' }), svgLabel(x, Y(0) + TICK_LBL_Y, f3(v), 'middle'));
  }
  const wt = niceTop(wm / 2);
  [wt, -wt].forEach(function (w) {
    g.push(S('line', { x1: X(0) - SP_TICK, y1: Y(w), x2: X(0) + SP_TICK, y2: Y(w), 'class': 'axis' }), svgLabel(X(0) + TICK_LBL_X, Y(w) + TICK_LBL_DY, (w < 0 ? MINUS + 'j' : 'j') + f3(Math.abs(w))));
  });
  setKids($('lsx'), g);
  setKids($('lpz'), poles.map(function (z) {
    const a = X(z[0]), b = Y(z[1]), r = SP_X_HALF;
    return S('path', { d: 'M' + (a - r) + ',' + (b - r) + ' L' + (a + r) + ',' + (b + r) + ' M' + (a - r) + ',' + (b + r) + ' L' + (a + r) + ',' + (b - r), 'class': 'pz' });
  }));
}
/** The time function as text from the poles and residues K: complex pairs first, then real poles (slowest first). */
function formula(poles, K) {
  const pr = [], re = [];
  poles.forEach(function (z, k) { if (z[1] > 0) pr.push(k); else if (z[1] === 0) re.push(k); });
  re.sort(function (a, b) { return poles[b][0] - poles[a][0]; });
  let s = '';
  pr.forEach(function (k) {
    const z = poles[k], A = 2 * K[k][0], B = -2 * K[k][1];
    if (Math.abs(A) < EPS_ZERO && Math.abs(B) < EPS_ZERO) return;
    s += (s ? ' + ' : '') + 'e^{' + ex(z[0]) + '}(' + f3(A) + ' cos ' + f3(z[1]) + 't' + term(B) + ' sin ' + f3(z[1]) + 't)';
  });
  re.forEach(function (k) {
    const c = K[k][0], z = poles[k];
    if (Math.abs(c) < EPS_ZERO) return;
    s += (s ? term(c) : f3(c)) + (Math.abs(z[0]) < EPS_UNIT ? '' : 'e^{' + ex(z[0]) + '}');
  });
  return s || '0';
}
/** The current slider values (V, s⁻¹, V, s⁻¹, Ω, F, H, V, A). */
function params() {
  const g = function (id) { return +$(id).value; };
  return { V1: g('V1'), a1: g('a1'), V2: g('V2'), a2: g('a2'), R: g('R'), C: C_LIST[g('Ci')], L: g('L'), v0: g('v0'), i0: g('i0') };
}
/** Show the slider readouts and their spoken values, and the figure's labels. */
function labReadouts(p) {
  const outs = [['V1', f3(p.V1) + ' V', f3(p.V1) + ' volts'], ['a1', f3(p.a1) + ' s⁻¹', f3(p.a1) + ' per second'], ['V2', f3(p.V2) + ' V', f3(p.V2) + ' volts'],
    ['a2', f3(p.a2) + ' s⁻¹', f3(p.a2) + ' per second'], ['R', f3(p.R) + ' Ω', f3(p.R) + ' ohms'], ['Ci', cText(p.C), f3(p.C) + ' farads'],
    ['L', f3(p.L) + ' H', f3(p.L) + ' henries'], ['v0', f3(p.v0) + ' V', f3(p.v0) + ' volts'], ['i0', f3(p.i0) + ' A', f3(p.i0) + ' amperes']];
  outs.forEach(function (q) { putText('v' + q[0], q[1]); $(q[0]).setAttribute('aria-valuetext', q[2].replace(MINUS, 'minus ')); });
  rich($('lv1'), srcText(p.V1, p.a1)); rich($('lv2'), srcText(p.V2, p.a2));
  putText('lC', cText(p.C)); putText('lR', f3(p.R) + ' Ω'); putText('lL', f3(p.L) + ' H');
  rich($('lic1'), 'v_C(0⁻) = ' + f3(p.v0) + ' V'); rich($('lic2'), 'i_L(0⁻) = ' + f3(p.i0) + ' A');
}
/** Draw the lab: readouts, the time plot and the s-plane, the live equations, checks and warnings. */
function labDraw() {
  const p = params(), r = mesh31(p);
  labReadouts(p);
  /* time window, direct solution and the partial-fraction formula */
  const T = window31(r.poles), smp = rk31(p, T, N_PLOT);
  let diff = null;
  if (!r.repeated) {
    diff = 0;
    smp.forEach(function (q) { diff = Math.max(diff, Math.abs(q[1] - fromRes(r.poles, r.K1, q[0])), Math.abs(q[2] - fromRes(r.poles, r.K2, q[0]))); });
  }
  drawTime(smp, T); drawPlane(r.poles);
  /* the mesh equations A x = b */
  const Z11 = Mrow(Mfrac(Mn(f3(1 / p.C)), Mi('s')), Mo('+'), Mn(f3(p.R)));
  const Z22 = Mrow.apply(null, (p.L === 1 ? [] : [Mn(f3(p.L))]).concat([Mi('s'), Mo('+'), Mn(f3(p.R))]));
  const b1 = [mSrc(p.V1, p.a1)].concat(p.v0 !== 0 ? [Mo(p.v0 > 0 ? MINUS : '+'), Mfrac(Mn(f3(Math.abs(p.v0))), Mi('s'))] : []).filter(Boolean);
  const b2 = [mSrc(p.V2, p.a2)].concat(p.i0 !== 0 ? [Mo(p.i0 > 0 ? '+' : MINUS), Mn(f3(Math.abs(p.L * p.i0)))] : []).filter(Boolean);
  const cell = function (xs) { return xs.length ? Mrow.apply(null, xs) : Mn('0'); };
  const note = H('div', { 'class': 'lsm' });
  rich(note, 'A x = b: impedances in Ω; b holds the sources and the initial-condition sources (');
  append(note, [M('math', {}, [M('mstyle', { displaystyle: 'true' }, [mVc0s()])]), document.createTextNode(' in mesh 1, Li')]);
  append(note, [H('sub', {}, ['L']), document.createTextNode('(0⁻) in mesh 2)')]);
  const out = [mline('lm lk', [Mmat([[Z11, Mn(f3(-p.R))], [Mn(f3(-p.R)), Z22]]), Mmat([[Msub('I', '1')], [Msub('I', '2')]]), Mo('='), Mmat([[cell(b1)], [cell(b2)]])]),
    note, line('lo', 'poles: ' + r.poles.filter(function (z) { return z[1] >= 0; }).map(ptxt).join(',  ') + ' s⁻¹ (sources: −a; circuit: RLCs^{2} + Ls + R = 0)')];
  /* plain-words warnings */
  const warn = [];
  if (icNotDrawn(p)) warn.push('v_C(0⁻) = ' + f3(p.v0) + ' V and i_L(0⁻) = ' + f3(p.i0) + ' A: both sources are 0 before t = 0, so the circuit as drawn cannot store this. It was set by a circuit not shown before t = 0 (switched out at t = 0).');
  if (p.V1 === 0 && p.V2 === 0 && p.v0 === 0 && p.i0 === 0) warn.push('Nothing drives the circuit: both sources are off and nothing is stored, so i_1 = i_2 = 0.');
  if (r.repeated) warn.push('Two poles coincide: a repeated pole. Its partial fractions need C28’s repeated-pole rule (a t e^{pt} term), so the formula is not listed; the curves are still the direct solution.');
  else out.push(line('li', 'i_1(t) = ' + formula(r.poles, r.K1) + ' A, t > 0'), line('li', 'i_2(t) = ' + formula(r.poles, r.K2) + ' A, t > 0'));
  /* the checks at 0⁺ and as t → ∞ */
  const okc = function (a, b) { return Math.abs(a - b) <= OK_REL * (1 + Math.abs(b)); };
  const f01 = r.repeated ? null : fromRes(r.poles, r.K1, 0), f02 = r.repeated ? null : fromRes(r.poles, r.K2, 0);
  const ck1 = okc(r.ivt1, r.c1) && (f01 === null || okc(f01, r.c1)), ck2 = okc(r.ivt2, r.c2) && (f02 === null || okc(f02, r.c2));
  const z0m = function () { return [Mo('('), Msup(Mn('0'), Mo(MINUS)), Mo(')')]; };
  out.push(line('lo', 't = 0⁺: i_1 = ' + f3(r.ivt1) + ' A by the initial value theorem' + (f01 === null ? '' : ', ' + f3(f01) + ' A from the formula') + '; the circuit at 0⁺ gives'),
    mline('lm lo', [Msub('i', '1'), Mo('='), Mfrac(Mrow.apply(null, [Msub('V', '1'), Mo(MINUS), Msub('v', 'C')].concat(z0m())), Mi('R')), Mo('+'), Msub('i', 'L')].concat(z0m(), [Mo('='), Mn(f3(r.c1)), Mt('\u00a0A ' + (ck1 ? '✓' : '✗'))])),
    line('lo', 't = 0⁺: i_2 = ' + f3(r.ivt2) + ' A by the theorem' + (f02 === null ? '' : ', ' + f3(f02) + ' A from the formula') + '; it must equal i_L(0⁻) = ' + f3(r.c2) + ' A ' + (ck2 ? '✓' : '✗')));
  if (!r.repeated) out.push(line('lo', 't → ∞: i_1 → ' + f3(r.fv1) + ' A, i_2 → ' + f3(r.fv2) + ' A (final value theorem: every pole of sI has a negative real part)'));
  if (diff !== null) out.push(line('lsm', 'partial fractions against a direct time-step solution: largest difference ' + (diff < DIFF_SHOW ? 'below 10^{−9}' : f3(diff)) + ' A'));
  warn.forEach(function (w) { out.push(line('warn', w)); });
  setKids($('liveeq'), out);
  $('liveeq').classList.toggle('clip', warn.length > 0);
}
/** Build the lab: the nine sliders, at their starting values. */
function lab() {
  Object.keys(LAB_DEF).forEach(function (id) {
    $(id).value = LAB_DEF[id];
    $(id).addEventListener('input', labDraw);
  });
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
    const lines = ['ECE 2003 · Mesh Analysis in the s-Domain ' + $('badge').textContent + ' · Experiments', '',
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
/** Throw if a number the page shows disagrees with the model (each compared at the figures the page prints). */
function checkModel() {
  const at = function (x, y) { return Math.abs(x - y) <= 0.5 * Math.pow(10, Math.floor(Math.log10(Math.abs(y) || 1)) - SIG + 1) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const same = function (a, b) { return padd(a, psc(b, -1)).every(function (x, k) { return Math.abs(x) < 1e-9 * (1 + Math.abs(b[k] || 0)); }); };   /* equal polynomials (a zero top coefficient ignored) */
  /* Slides 1 to 5: the lab's opening circuit; the polynomials scaled by 3 (C = ⅓ F) are the page's. */
  const P = { V1: 4, a1: 2, V2: 2, a2: 1, R: 10, C: 1 / 3, L: 4, v0: 0, i0: 0 }, r = mesh31(P);
  if (!at(P.V1 / P.R, SHOWN.pre.i10)) fail('predict');
  const C3 = SHOWN.s3;
  if (!same(psc(r.Q, 3), C3.D) || !same(psc(r.N1, 3), C3.N1) || !same(psc(r.N2, 3), C3.N2)) fail('slide 3');
  const C4 = SHOWN.s4, w = r.poles[2][1];
  if (!at(r.poles[2][0], C4.sig) || Math.abs(r.Q[0] / r.Q[2] - C4.sig * C4.sig - C4.w2) > 1e-12 || !at(w, C4.w)
    || !at(r.K1[1][0], C4.K11) || !at(r.K1[0][0], C4.K12) || !at(r.K2[1][0], C4.K21) || !at(r.K2[0][0], C4.K22)
    || !at(2 * r.K1[2][0], C4.A1) || !at(-2 * r.K1[2][1], C4.B1) || !at(2 * r.K2[2][0], C4.A2) || !at(-2 * r.K2[2][1], C4.B2)
    || !at(w * -2 * r.K1[2][1], C4.G1[0]) || !at(w * 2 * r.K1[2][0], C4.G1[1]) || !at(w * -2 * r.K2[2][1], C4.G2[0]) || !at(w * 2 * r.K2[2][0], C4.G2[1])) fail('slide 4');
  const C5 = SHOWN.s5;
  if (!at(r.ivt1, C5.i10) || Math.abs(r.ivt2) > 1e-12 || Math.abs(fromRes(r.poles, r.K1, 0) - r.c1) > 1e-9 || Math.abs(fromRes(r.poles, r.K2, 0)) > 1e-9
    || Math.abs(r.fv1 - C5.i1inf) > 1e-12 || Math.abs(r.fv2 - C5.i2inf) > 1e-12) fail('slide 5');
  /* Slide 6: 12 V then 24 V through 2 Ω to node b, 2 Ω from b down, 2 Ω and 1 H from b down. Before t = 0 (L a short):
     4 A from the source, 2 A in L. After: 4I₁ − 2I₂ = 24/s, −2I₁ + (s + 4)I₂ = Li_L(0⁻) = 2; Δ = 4(s + 3). */
  const E = SHOWN.s6, Rp = E.R * E.R / (2 * E.R), i1m = E.Vold / (E.R + Rp), iL0 = i1m / 2;
  const Dl = function (s) { return 2 * E.R * (s * E.L + 2 * E.R) - E.R * E.R; };
  const I1 = function (s) { return (E.V / s * (s * E.L + 2 * E.R) + E.R * E.L * iL0) / Dl(s); }, I2 = function (s) { return (2 * E.R * E.L * iL0 + E.R * E.V / s) / Dl(s); };
  const pole = -(2 * E.R * 2 * E.R - E.R * E.R) / (2 * E.R * E.L);
  if (!at(i1m, E.i1m) || !at(iL0, E.iL0) || !at(pole, E.pole) || !at(I1(1e9) * 1e9, E.i1p) || !at(I2(1e9) * 1e9, E.i2p)
    || !at(I1(1e-9) * 1e-9, E.K1[0]) || !at(I2(1e-9) * 1e-9, E.K2[0]) || !at(E.K1[0] + E.K1[1], E.i1p) || !at(E.K2[0] + E.K2[1], E.i2p)) fail('slide 6');
  /* Exit ticket: (2s + 5)/((s + 1)² + 4) gives B = (5 − 2)/2; slide 6 with the source off gives i₁ = e^{−3t}; IVT 6/2;
     slide 1's circuit with R = 5 Ω. */
  const X = SHOWN.exit;
  if (!at((5 - 2 * 1) / 2, X.q1) || !at(iL0 / 2 * Math.exp(pole * 0.5), X.q2) || !at(6 / 2, X.q3) || !at(mesh31(Object.assign({}, P, { R: 5 })).ivt1, X.q4)) fail('exit ticket');
  const Q = SHOWN.exp, e1 = mesh31(Object.assign({}, P, { i0: 0.5 })), e2 = mesh31(Object.assign({}, P, { v0: 4 })), e4 = mesh31(Object.assign({}, P, { a2: 0 }));
  if (!at(e1.ivt2, Q.e1.i20) || !at(e1.ivt1, Q.e1.i10)) fail('experiment 1');
  if (Math.abs(e2.ivt1 - Q.e2.i10) > 1e-12) fail('experiment 2');
  if (!at(Math.sqrt(P.L / (4 * P.C)), Q.e3.Rc)) fail('experiment 3');
  if (!at(e4.fv2, Q.e4.i2inf) || Math.abs(e4.fv1 - Q.e4.i1inf) > 1e-12) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
