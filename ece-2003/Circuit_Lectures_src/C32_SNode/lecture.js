/* C32 NODE-VOLTAGE ANALYSIS IN THE s-DOMAIN v1.0.0 (C32_SNode/lecture.js)
   The page "C32 Node-Voltage Analysis in the s-Domain" slide mockups (181,290 bytes, SHA-256 0bc5a553…3a92ac), the second
   Week 15 lecture and the last of the series: the opening (a current source that holds 2 A and then fires an impulse,
   with R₁ and C at one node and R₂ and L at another), seven teaching slides (slide 1 the values at 0⁻ from the DC
   circuit; slide 2 transform with C29's parallel models and admittances in ℧; slide 3 the node equations by KCL in s;
   slide 4 Y V = J, Cramer's rule and the inverse; slide 5 the checks: the jump Q/C in v_C, no jump in i_L, v_L at 0⁺
   and t → ∞; slide 6 an op-amp low-pass filter in s; slide 7 one method, A x = b, for DC, AC and transients), the
   summary with a checked exit ticket, the node lab and four experiments with a worksheet. The first release of C32
   (v1.0.0). The page markup is C32_SNode/body.html; this script runs each player and its staged parts, solves and plots
   the lab's circuit with live equations, and keeps the worksheet. Built on shell v05 (its players) and core v2 (its DOM
   helpers), as C22 and C30. The page has no charge dots, so the shell's Freeze dots button is left out.
   Model: linear, time-invariant circuits for t > 0; the transform runs from 0⁻, and stored energy enters as C29's
   parallel sources (Cv_C(0⁻) pointing towards the + plate; i_L(0⁻)/s in the direction of i_L). Lab: a current source
   i_s = I₀u(−t) + Qδ(t) up into node V_C, R₁ and C from V_C to the reference, R₂ from V_C to node V_L, L from V_L to the
   reference; before t = 0 the source is DC (C open, L a short). Voltages in V, currents in A, R in Ω, conductances and
   admittances in ℧, C in F, L in H, charge in C (coulomb), time in s, poles in s⁻¹; a transform is shown without a unit.
   Sign conventions: v_C is + at the top; i_L flows down through L; the source's current and the impulse point up, into
   node V_C. A negative value flows against its arrow. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SIG = 3;                            /* significant figures of a shown number (the page's f3) */
const SHOW_ZERO = 5e-13;                  /* a number smaller than this in size prints 0 */
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
const RICH_RE = /(_\{[^}]*\}|_[A-Za-z0-9]+|\^\{[^}]*\})/;   /* _x, _{xy} a subscript, ^{xy} a superscript (the page's rich()) */
const SVG_SUB_DY = 4, SVG_SUP_DY = 7;     /* SVG user units: subscript drop and superscript rise, as the page's figures */
const SVG_SCRIPT_FS = '85%';              /* SVG sub- and superscript size, as the page's figures */
const EPS_ZERO = 1e-9;                    /* a coefficient smaller than this in size counts as zero */
const EPS_UNIT = 1e-12;                   /* a coefficient this close to ±1 is written without its 1 */
/* Lab: the page's sliders as the lab opens (slides 1 to 5: 1 Ω, 1 F, 1 Ω, 1 H, I₀ = 2 A, Q = 1 C). */
const LAB_DEF = { R1: 1, Ci: 4, R2: 1, L: 1, I0: 2, Q: 1 };   /* Ω, index, Ω, H, A, C */
const C_LIST = [0.1, 0.2, 0.25, 0.5, 1, 2];   /* F: the capacitor slider's steps (index 0 to 5) */
const N_PLOT = 300;                       /* samples per plotted curve after t = 0 */
const RK_MIN = 6000;                      /* RK4 steps over the plot window, at least */
const RK_PER_TAU = 40;                    /* RK4 steps per shortest time constant, at least */
const TOL_REP = 1e-9;                     /* relative size of the discriminant under which the poles count as repeated */
const T_MIN = 2, T_MAX = 60;              /* s: limits of the plot window after t = 0 */
const N_SLOW = 5;                         /* the plot window holds this many of the slower decay times */
const WIN_STEPS = [1, 2, 5, 10];          /* the window length is one of these times a power of ten */
const PRE = 0.15;                         /* fraction of the time axis drawn before t = 0 */
const NICE = [1, 2, 2.5, 5, 10];          /* an axis top or step is one of these times a power of ten */
const TP = { x0: 384, y0: 210, w: 266, h: 180 };   /* time plot frame, SVG user units (origin bottom left) */
const SPF = { x0: 46, y0: 26, w: 250, h: 170 };    /* s-plane frame, SVG user units (top left, width, height) */
const TICK = 6, TICK_LBL_X = 10, TICK_LBL_Y = 24, TICK_LBL_DY = 5;   /* SVG units: tick length, label offsets */
const SP_TICK = 5, SP_X_HALF = 7, SP_SMIN = -3, SP_SMAX = 0.5, SP_WMIN = 1.5, SP_PAD = 1.15, SP_WPAD = 1.2;   /* s-plane: tick half-length, × half-size (SVG units); σ range at least −3 to 0.5 s⁻¹, ω at least ±1.5 rad/s, padding factors */
const SP_YLBL_DX = 8;                     /* SVG units: the jω label's offset right of the jω axis */
const N_YTICK_HALF = [-1, -0.5, 0, 0.5, 1];   /* time-plot ticks, as fractions of the axis top */
const N_TSTEP = 4;                        /* about this many time-axis steps */
const OK_REL = 1e-6;                      /* relative agreement of the lab's two routes to the values at 0⁺ */
const DIFF_SHOW = 1e-9;                   /* a partial-fraction to time-step difference below this prints "below 10^{−9}" */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. */
const SHOWN = {
  s1: { I0: 2, R1: 1, R2: 1, Rp: 0.5, v0: 1, i0: 1 },
  s4: { den: [2, 2], VC: [2, 1], A: 2, B: -1 },
  s5: { vc0: 2, jump: 1, il0: 1, vl0: 1, IL: [1, 3], VL: [1, -2], Ail: 1, Bil: 2, Avl: 1, Bvl: -3 },
  s6: { R1: 10e3, R2: 20e3, C: 50e-6, Vin: 2, Y1: 0.1, Y2: 0.05, Cm: 0.05, gain: -2, pole: -1, vinf: -4, tau: 1 },
  exit: { q1: 7, q2: 3, q3: 1, q4: -8 },
  exp: { e1: { vc0: 1, il0: 0 }, e3: { vc0: 1.5, sig: -0.75, w: 0.661 }, e4: { v0: 1.5, i0: 0.5, R2: 3, pole: -2 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const EXIT_TOL_ABS = 0.011;               /* absolute tolerance for answers near zero (the answer's unit), as on the page */
const WS_KEY = 'ece2003-C32-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C32_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The question', 'The tools', 'The recipe', 'The plan'],
  s1: ['The source', 'DC models', 'The split', 'Values at 0⁻'],
  s2: ['The source', 'Capacitor', 'Inductor', 'Admittances'],
  s3: ['The rule', 'Node V_C', 'Collect', 'Node V_L', 'Collect'],
  s4: ['Y V = J', 'Δ', 'Δ_C', 'V_C(s)', 'v_C(t)'],
  s5: ['Theorem at 0⁺', 'The jump', 'No jump in i_L', 'v_L at 0⁺', 'As t → ∞'],
  s6: ['The circuit', 'Virtual ground', 'KCL', 'Solve', 'Check'],
  s7: ['One equation', 'DC', 'AC', 'Transients', 'Mesh or node?']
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
/** "cos ωt" with ω = 1 written as "cos t". */
function wt(w) { return (Math.abs(w - 1) < EPS_UNIT ? '' : f3(w)) + 't'; }
/** A coefficient in front of a function: "" or "−" for ±1, else the number (first) or a signed term. */
function cf(x, first) { return Math.abs(Math.abs(x) - 1) < EPS_UNIT ? (x < 0 ? (first ? MINUS : ' − ') : (first ? '' : ' + ')) : (first ? f3(x) : term(x)) + ' '; }
/** A pole [re, im] as text: "−1" or "−0.15 ± j0.853". */
function ptxt(z) { return z[1] === 0 ? f3(z[0]) : f3(z[0]) + ' ± j' + f3(Math.abs(z[1])); }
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
/** A bracketed matrix from rows of cells (CSS class mx draws the brackets). */
function Mmat(rows) { return M('mtable', { 'class': 'mx' }, rows.map(function (r) { return M('mtr', {}, r.map(function (c) { return M('mtd', {}, [c]); })); })); }
/** A display-style math line of nodes kids inside a div of class cls. */
function mline(cls, kids) { return H('div', { 'class': cls }, [M('math', {}, [M('mstyle', { displaystyle: 'true' }, [M('mrow', {}, kids)])])]); }
/** k·s in MathML ("s" when k = 1). */
function Mks(k) { return Math.abs(k - 1) < EPS_UNIT ? Mi('s') : Mrow(Mn(f3(k)), Mi('s')); }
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
/** The players of slide 1 (initial conditions), slide 2 (transform), slide 3 (node equations), slide 4 (solve), slide 5
    (check: the jump), slide 6 (an op-amp in s) and slide 7 (one method). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6', 's7'].forEach(function (p, i) { staged(p, i + 1); });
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
/* The lecture's circuit in s (pure functions), built from the 0⁻ form (C29's parallel models): KCL with
   J = [Q + Cv_C(0⁻), −i_L(0⁻)/s]. Node V_C: (G₁ + G₂ + sC)V_C − G₂V_L = Q + Cv_C(0⁻); node V_L: −G₂V_C + (G₂ + 1/(sL))V_L
   = −i_L(0⁻)/s. V_C, V_L and I_L = V_L/(sL) + i_L(0⁻)/s each come out as (c₁s + c₀)/(s² + ps + q); R₂ = 0 merges the
   two nodes. The jump and continuity are not built in: they are what the initial value theorem then has to confirm.
   Polynomials are coefficient arrays, lowest power first. */
/** Sum of polynomials a and b. */
function padd(a, b) { const n = Math.max(a.length, b.length), o = []; for (let k = 0; k < n; k++) o.push((a[k] || 0) + (b[k] || 0)); return o; }
/** Polynomial a times the number k. */
function psc(a, k) { return a.map(function (x) { return x * k; }); }
/** The s-domain solution at p = {R1 (Ω), C (F), R2 (Ω), L (H), I0 (A), Q (C)}: the DC values before t = 0, the
    transforms V_C, I_L, V_L as [c₁, c₀] over s² + ps + q, the poles and their kind, the state just after the impulse
    (x1, x2: used only to start the time-step check) and the jump Q/C. NI0 is the constant term of I_L's numerator
    before the division by s (zero: checked). */
function node32(p) {
  const R1 = p.R1, C = p.C, R2 = p.R2, L = p.L, I0 = p.I0, Q = p.Q, G1 = 1 / R1;
  const v0 = I0 * R1 * R2 / (R1 + R2), i0 = I0 * R1 / (R1 + R2);   /* DC before t = 0: C open, L a short, I0 splits between R1 and R2 */
  const J1 = Q + C * v0;                                           /* node V_C: the impulse Q plus the capacitor's parallel source Cv0 (A·s) */
  let D, NC, NL;                                                   /* the node equations × sL */
  if (R2 > 0) {
    const G2 = 1 / R2;
    D = [G1 + G2, G1 * G2 * L + C, C * G2 * L];                    /* (G1 + G2 + sC)(G2 sL + 1) − G2² sL */
    NC = padd(psc([1, G2 * L], J1), [-G2 * i0 * L]);               /* Cramer, column 1: J1(G2 sL + 1) + G2(−i0 L) */
    NL = padd(psc([G1 + G2, C], -i0 * L), [0, G2 * L * J1]);       /* Cramer, column 2: (G1 + G2 + sC)(−i0 L) + G2 sL J1 */
  } else { D = [1, G1 * L, L * C]; NC = [-i0 * L, L * J1]; NL = NC; }   /* one node: (G1 + sC + 1/(sL))V = J1 − i0/s, × sL */
  const NI = padd(NL, psc(D, i0 * L));                             /* I_L = (V_L + i0 L)/(sL): numerator V_L·D + i0 L·D, over sL·D */
  const lead = D[2], pp = D[1] / lead, qq = D[0] / lead;           /* s² + ps + q */
  const VC = [(NC[1] || 0) / lead, NC[0] / lead], VL = [(NL[1] || 0) / lead, NL[0] / lead];
  const IL = [(NI[2] || 0) / (L * lead), (NI[1] || 0) / (L * lead)];   /* NI[0] = 0, so divide by s */
  const x1 = v0 + Q / C, x2 = i0;                                  /* the circuit at 0⁺ (charge Q dumped on C): the RK4 start only */
  const disc = pp * pp - 4 * qq;
  let poles, kind;
  if (Math.abs(disc) <= TOL_REP * pp * pp) { poles = [[-pp / 2, 0], [-pp / 2, 0]]; kind = 'repeated'; }
  else if (disc > 0) { const r = Math.sqrt(disc); poles = [[(-pp + r) / 2, 0], [(-pp - r) / 2, 0]]; kind = 'real'; }
  else { const w = Math.sqrt(-disc) / 2; poles = [[-pp / 2, w], [-pp / 2, -w]]; kind = 'complex'; }
  return { v0: v0, i0: i0, x1: x1, x2: x2, p: pp, q: qq, VC: VC, IL: IL, VL: VL, NI0: NI[0], poles: poles, kind: kind, jump: Q / C };
}
/** x(t), t > 0, for X(s) = (c₁s + c₀)/(s² + ps + q) with the poles of r: {f(t)} plus the terms of its formula. */
function inv32(X, r) {
  const c1 = X[0], c0 = X[1];
  if (r.kind === 'complex') {
    const a = -r.poles[0][0], w = r.poles[0][1], A = c1, B = (c0 - c1 * a) / w;
    return { f: function (t) { return Math.exp(-a * t) * (A * Math.cos(w * t) + B * Math.sin(w * t)); }, kind: 'complex', a: a, w: w, A: A, B: B };
  }
  if (r.kind === 'real') {
    const p1 = r.poles[0][0], p2 = r.poles[1][0], K1 = (c1 * p1 + c0) / (p1 - p2), K2 = (c1 * p2 + c0) / (p2 - p1);
    return { f: function (t) { return K1 * Math.exp(p1 * t) + K2 * Math.exp(p2 * t); }, kind: 'real', p1: p1, p2: p2, K1: K1, K2: K2 };
  }
  const pr = r.poles[0][0], A = c1, B = c0 + c1 * pr;
  return { f: function (t) { return (A + B * t) * Math.exp(pr * t); }, kind: 'repeated', pr: pr, A: A, B: B };
}
/** A direct time-step (RK4) solution of the circuit over 0..T at n + 1 samples, from the state just after the impulse:
    [t, v_C, i_L] rows. */
function rk32(p, T, n) {
  const R1 = p.R1, C = p.C, R2 = p.R2, L = p.L, r = node32(p);
  const f = function (x) { return [(-x[0] / R1 - x[1]) / C, (x[0] - R2 * x[1]) / L]; };
  const tau = Math.min(R1 * C, R2 > 0 ? L / R2 : Infinity, Math.sqrt(L * C));
  const m = Math.max(RK_MIN, Math.ceil(RK_PER_TAU * T / tau)), per = Math.ceil(m / n), h = T / (n * per);
  let x = [r.x1, r.x2], t = 0;
  const out = [[0, x[0], x[1]]];
  for (let k = 0; k < n; k++) {
    for (let j = 0; j < per; j++) {
      const k1 = f(x), k2 = f([x[0] + h / 2 * k1[0], x[1] + h / 2 * k1[1]]), k3 = f([x[0] + h / 2 * k2[0], x[1] + h / 2 * k2[1]]), k4 = f([x[0] + h * k3[0], x[1] + h * k3[1]]);
      x = [x[0] + h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), x[1] + h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])];
      t += h;
    }
    out.push([t, x[0], x[1]]);
  }
  return out;
}
/** The plot window (s): N_SLOW of the slower decay times, held in T_MIN..T_MAX, rounded up to 1, 2 or 5 times a power of ten. */
function window32(poles) {
  const slow = Math.min.apply(null, poles.map(function (z) { return -z[0]; }));
  const T = Math.min(T_MAX, Math.max(T_MIN, N_SLOW / slow)), e = Math.pow(10, Math.floor(Math.log10(T)));
  return WIN_STEPS.map(function (k) { return k * e; }).find(function (x) { return x >= T - EPS_ZERO; });
}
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
/** The time plot: v_C (blue, solid) and i_L (dark red, dashed) from a little before t = 0, the axis symmetric about zero. */
function drawTime(smp, T, r) {
  let m = Math.max(Math.abs(r.v0), Math.abs(r.i0));
  smp.forEach(function (q) { m = Math.max(m, Math.abs(q[1]), Math.abs(q[2])); });
  const top = niceTop(m || 1), t0 = -PRE / (1 - PRE) * T;
  const X = function (t) { return TP.x0 + (t - t0) / (T - t0) * TP.w; }, Y = function (y) { return TP.y0 - TP.h / 2 - y / top * TP.h / 2; };
  const pts = function (k, pre) { return [[t0, pre], [0, pre]].map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[1]).toFixed(1); }).concat(smp.map(function (q) { return X(q[0]).toFixed(1) + ',' + Y(q[k]).toFixed(1); })).join(' '); };
  $('lc1').setAttribute('points', pts(1, r.v0)); $('lc2').setAttribute('points', pts(2, r.i0));
  $('ltz').setAttribute('y1', Y(0)); $('ltz').setAttribute('y2', Y(0));
  $('lt0').setAttribute('x1', X(0)); $('lt0').setAttribute('x2', X(0));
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
/** The time function as text from inv32's terms z. */
function formula(z) {
  const nz = function (x) { return Math.abs(x) > EPS_ZERO; };
  if (z.kind === 'complex') {
    if (!nz(z.A) && !nz(z.B)) return '0';
    let s = 'e^{' + ex(-z.a) + '}(';
    if (nz(z.A)) s += cf(z.A, true) + 'cos ' + wt(z.w);
    if (nz(z.B)) s += cf(z.B, !nz(z.A)) + 'sin ' + wt(z.w);
    return s + ')';
  }
  if (z.kind === 'real') {
    let s = '';
    [[z.K1, z.p1], [z.K2, z.p2]].forEach(function (q) { if (nz(q[0])) s += (s ? term(q[0]) : f3(q[0])) + 'e^{' + ex(q[1]) + '}'; });
    return s || '0';
  }
  let s = '';
  if (nz(z.A)) s += f3(z.A);
  if (nz(z.B)) s += (s ? term(z.B) : f3(z.B)) + 't';
  const both = nz(z.A) && nz(z.B);
  return s ? (both ? '(' : '') + s + (both ? ')' : '') + 'e^{' + ex(z.pr) + '}' : '0';
}
/** The current slider values (Ω, F, Ω, H, A, C). */
function params() {
  const g = function (id) { return +$(id).value; };
  return { R1: g('R1'), C: C_LIST[g('Ci')], R2: g('R2'), L: g('L'), I0: g('I0'), Q: g('Q') };
}
/** Show the slider readouts and their spoken values, and the figure's labels. */
function labReadouts(p, r) {
  const outs = [['R1', f3(p.R1) + ' Ω', f3(p.R1) + ' ohms'], ['Ci', f3(p.C) + ' F', f3(p.C) + ' farads'], ['R2', f3(p.R2) + ' Ω', f3(p.R2) + ' ohms'],
    ['L', f3(p.L) + ' H', f3(p.L) + ' henries'], ['I0', f3(p.I0) + ' A', f3(p.I0) + ' amperes'], ['Q', f3(p.Q) + ' C', f3(p.Q) + ' coulombs']];
  outs.forEach(function (q) { putText('v' + q[0], q[1]); $(q[0]).setAttribute('aria-valuetext', q[2].replace(MINUS, 'minus ')); });
  putText('lR1', f3(p.R1) + ' Ω'); putText('lC', f3(p.C) + ' F'); putText('lR2', f3(p.R2) + ' Ω'); putText('lL', f3(p.L) + ' H');
  rich($('lis'), f3(p.I0) + 'u(−t) + ' + f3(p.Q) + 'δ(t) A');
  rich($('lic1'), 'v_C(0⁻) = ' + f3(r.v0) + ' V'); rich($('lic2'), 'i_L(0⁻) = ' + f3(r.i0) + ' A');
}
/** Draw the lab: readouts, the time plot and the s-plane, the live equations, checks and warnings. */
function labDraw() {
  const p = params(), r = node32(p), G1 = 1 / p.R1, G2 = p.R2 > 0 ? 1 / p.R2 : null;
  labReadouts(p, r);
  const T = window32(r.poles), smp = rk32(p, T, N_PLOT), zv = inv32(r.VC, r), zi = inv32(r.IL, r), zl = inv32(r.VL, r);
  let diff = 0;
  smp.forEach(function (q) { diff = Math.max(diff, Math.abs(q[1] - zv.f(q[0])), Math.abs(q[2] - zi.f(q[0]))); });
  drawTime(smp, T, r); drawPlane(r.poles);
  const out = [];
  /* node equations: with R2 = 0 the two nodes merge, so the 2 × 2 form needs R2 > 0 */
  if (G2 !== null) {
    const y11 = Mrow(Mn(f3(G1 + G2)), Mo('+'), Mks(p.C)), y22 = Mrow(Mn(f3(G2)), Mo('+'), Mfrac(Mn('1'), Mks(p.L)));
    const j1 = Mn(f3(p.C * r.v0 + p.Q)), j2 = Math.abs(r.i0) < EPS_UNIT ? Mn('0') : Mrow(Mo(r.i0 > 0 ? MINUS : ''), Mfrac(Mn(f3(Math.abs(r.i0))), Mi('s')));
    out.push(mline('lm lk', [Mmat([[y11, Mn(f3(-G2))], [Mn(f3(-G2)), y22]]), Mmat([[Msub('V', 'C')], [Msub('V', 'L')]]), Mo('='), Mmat([[j1], [j2]])]),
      line('lsm', 'Y V = J: admittances in ℧. J holds the impulse Q, the capacitor’s parallel source Cv_C(0⁻) (up, into V_C) and the inductor’s i_L(0⁻)/s (down, out of V_L)'));
  } else out.push(line('lsm', 'R_2 = 0 joins V_L to V_C: one node, with R_1, C and L in parallel. The curves and formulas below still hold.'));
  out.push(line('lo', 'poles: ' + ptxt(r.poles[0]) + (r.kind === 'complex' ? '' : ', ' + ptxt(r.poles[1])) + ' s⁻¹, the roots of s^{2} + ' + (Math.abs(r.p - 1) < EPS_UNIT ? '' : f3(r.p)) + 's + ' + f3(r.q)
    + ' (' + (r.kind === 'complex' ? 'complex: it rings' : r.kind === 'real' ? 'real: no ringing' : 'repeated: critically damped') + ')'),
  line('lv', 'v_C(t) = ' + formula(zv) + ' V, t > 0'), line('li', 'i_L(t) = ' + formula(zi) + ' A, t > 0'), line('lv', 'v_L(t) = ' + formula(zl) + ' V, t > 0'));
  /* the checks at 0⁺ and as t → ∞ */
  const okc = function (a, b) { return Math.abs(a - b) <= OK_REL * (1 + Math.abs(b)); };
  out.push(line('lo', 't = 0⁺: v_C = ' + f3(r.VC[0]) + ' V by the initial value theorem, ' + f3(zv.f(0)) + ' V from the formula; before the impulse v_C(0⁻) = ' + f3(r.v0) + ' V, so it jumps by'),
    mline('lm lo', [Mfrac(Mi('Q'), Mi('C')), Mo('='), Mfrac(Mn(f3(p.Q)), Mn(f3(p.C))), Mo('='), Mn(f3(r.jump)), Mt('\u00a0V ' + (okc(r.VC[0], r.v0 + r.jump) && okc(zv.f(0), r.VC[0]) ? '✓' : '✗'))]),
    line('lo', 't = 0⁺: i_L = ' + f3(r.IL[0]) + ' A by the theorem, ' + f3(zi.f(0)) + ' A from the formula; it must equal i_L(0⁻) = ' + f3(r.i0) + ' A ' + (okc(r.IL[0], r.i0) && okc(zi.f(0), r.i0) ? '✓' : '✗')),
    line('lo', 't → ∞: v_C → 0 and i_L → 0 (final value theorem: both poles have a negative real part; nothing drives the circuit after t = 0)'),
    line('lsm', 'partial fractions against a direct time-step solution: largest difference ' + (diff < DIFF_SHOW ? 'below 10^{−9}' : f3(diff))));
  /* plain-words warning */
  const warn = [];
  if (p.I0 === 0 && p.Q === 0) warn.push('Nothing stored and no impulse: every voltage and current stays 0.');
  warn.forEach(function (w) { out.push(line('warn', w)); });
  setKids($('liveeq'), out);
  $('liveeq').classList.toggle('clip', warn.length > 0);
}
/** Build the lab: the six sliders, at their starting values. */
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
    const lines = ['ECE 2003 · Node-Voltage Analysis in the s-Domain ' + $('badge').textContent + ' · Experiments', '',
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
  /* Slide 1: 2 A into R₁ ∥ R₂ (C open, L a short). Slides 2 to 5: the lab's opening circuit. */
  const A = SHOWN.s1, P = { R1: A.R1, C: 1, R2: A.R2, L: 1, I0: A.I0, Q: 1 }, r = node32(P);
  if (!at(A.R1 * A.R2 / (A.R1 + A.R2), A.Rp) || !at(r.v0, A.v0) || !at(r.i0, A.i0) || !at(A.I0 * A.Rp, A.v0)) fail('slide 1');
  const D = SHOWN.s4, zv = inv32(r.VC, r);
  if (!at(r.p, D.den[0]) || !at(r.q, D.den[1]) || !at(r.VC[0], D.VC[0]) || !at(r.VC[1], D.VC[1]) || !at(zv.A, D.A) || !at(zv.B, D.B) || r.kind !== 'complex') fail('slide 4');
  const E = SHOWN.s5, zi = inv32(r.IL, r), zl = inv32(r.VL, r);
  if (!at(r.VC[0], E.vc0) || !at(r.jump, E.jump) || !at(r.v0 + r.jump, E.vc0) || !at(r.IL[0], E.il0) || !at(r.VL[0], E.vl0) || !at(E.vc0 - P.R2 * E.il0, E.vl0)
    || !at(r.IL[0], E.IL[0]) || !at(r.IL[1], E.IL[1]) || !at(r.VL[0], E.VL[0]) || !at(r.VL[1], E.VL[1])
    || !at(zi.A, E.Ail) || !at(zi.B, E.Bil) || !at(zl.A, E.Avl) || !at(zl.B, E.Bvl) || Math.abs(r.NI0) > 1e-12) fail('slide 5');
  /* Slide 6: V_o = −Y₁V_in/(Y₂ + sC) with V_in = 2/s: H = −2/(s + 1), v_o(∞) = −4 V, τ = R₂C. */
  const F = SHOWN.s6, Y1 = 1 / F.R1, Y2 = 1 / F.R2;
  if (!at(1e3 * Y1, F.Y1) || !at(1e3 * Y2, F.Y2) || !at(1e3 * F.C, F.Cm) || !at(-Y1 / Y2, F.gain) || !at(-Y2 / F.C, F.pole) || !at(-Y1 / Y2 * F.Vin, F.vinf) || !at(F.R2 * F.C, F.tau)) fail('slide 6');
  /* Exit ticket: 3 V plus 2 C on 0.5 F; IVT of (3s + 5)/(s² + 4s + 8); parallel source, R, C, L: two nodes, one equation;
     slide 6 with R₂ = 40 kΩ. */
  const X = SHOWN.exit;
  if (!at(3 + 2 / 0.5, X.q1) || !at(3 / 1, X.q2) || !at(2 - 1, X.q3) || !at(-Y1 * 40e3 * F.Vin, X.q4)) fail('exit ticket');
  const Q = SHOWN.exp, e1 = node32(Object.assign({}, P, { I0: 0 })), e3 = node32(Object.assign({}, P, { C: 2 })), e4 = node32(Object.assign({}, P, { R2: Q.e4.R2 }));
  if (!at(e1.VC[0], Q.e1.vc0) || Math.abs(e1.IL[0] - Q.e1.il0) > 1e-12) fail('experiment 1');
  if (!at(e3.VC[0], Q.e3.vc0) || !at(e3.poles[0][0], Q.e3.sig) || !at(e3.poles[0][1], Q.e3.w)) fail('experiment 3');
  if (!at(e4.v0, Q.e4.v0) || !at(e4.i0, Q.e4.i0) || e4.kind !== 'repeated' || !at(e4.poles[0][0], Q.e4.pole)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
