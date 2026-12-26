/* C20 OP-AMP CIRCUITS v1.0.1 (C20_OpAmp/lecture.js)
   The page "C20 Op-Amp Circuits" slide mockups (182,663 bytes, SHA-256 47bff5e9…e5283336, version 1798208084-bb5c):
   the opening (the 741 chip and its symbol, the two supplies and KCL for the whole op-amp, the rails, this lecture), six
   teaching slides (slide 1 the ideal rules and the three circuit types; slide 2 Type 1, the inverting amplifier, its
   finite-gain result and what happens past a rail; slide 3 Type 1, the summing amplifier; slide 4 Type 2, the
   non-inverting amplifier, the voltage follower and loading; slide 5 Type 3, the difference amplifier and common mode;
   slide 6 Type 3, two op-amps by node voltages), the summary with a checked exit ticket, the inverting-amplifier lab and
   four experiments with a worksheet. The first release of C20 (v1.0.0). The page markup is C20_OpAmp/body.html; this
   script runs each player and its staged parts, solves the lab and keeps the worksheet. Built on shell v05 (its players)
   and core v2 (its DOM helpers and number format), as C16 and C17. The page has no charge dots, so the shell's Freeze
   dots button is left out.
   Model: ideal op-amp (i_n = i_p = 0; with negative feedback and the output inside the rails, v_n = v_p), DC, linear
   resistors; the output clips at exactly ±V_CC, and then v_n = v_p no longer holds. The lab: slide 2's inverting
   amplifier, v_s (−5 to 5 V) through R_in (1 to 20 kΩ) to the − input, R_f (1 to 60 kΩ) from the output back to the −
   input, the + input grounded, rails ±V_CC (5 to 15 V). Voltages in V, resistances in kΩ, so currents come out in mA.
   Sign conventions: every voltage is measured from ground; the lab's current i is positive from the source towards
   node n and on from n towards the output (through R_in, then R_f), and a negative value flows the other way. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the page's sliders as the lab opens (slide 2's amplifier). */
const LAB_DEF = { vs: 0.8, Rin: 4, Rf: 20, Vcc: 12 };   /* V, kΩ, kΩ, V */
const A_OL = 2e5;                         /* V/V: open-loop gain of the lab's finite-gain line, as on slide 1 (a 741) */
const LIN_EPS = 1e-9;                     /* V: |ideal v_o| may equal V_CC and still count as linear */
const SIG = 3;                            /* significant figures of a lab readout (the page's f3) */
const SHOW_ZERO = 5e-13;                  /* a readout smaller than this in size prints 0 (the page's f3) */
const UV_PER_V = 1e6;                     /* µV in a volt: the finite-gain v_n is printed in µV */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py.
   Resistances in kΩ, so currents in mA; *_uA values in µA, *_uV values in µV; GA rows are [A, gain, decimals shown]. */
const SHOWN = {
  pre: { A: 2e5, vo: 5, dv_uV: 25 },
  s1: { A: 2e5, Vcc: 15, band_uV: 75 },
  s2: { vs: 0.8, Rin: 4, Rf: 20, Vcc: 12, vn: 0, i: 0.2, vo: -4, G: -5, lin: 2.4, vnA_uV: 20.0, voA: -3.99988,
    GA: [[1e5, -4.9997, 4], [1e6, -4.99997, 5]], clip: { vs: 3, ideal: -15, vo: -12, vn: 0.5, i: 0.625, i0: 0.75 } },
  s3: { v: [1, 0.5, -0.2], R: [30, 20, 12], Rf: 60, Vcc: 15, i_uA: [33.33, 25.00, -16.67], if_uA: 41.67, vo: -2.5, w: [-2, -3, -5],
    vcNeg: 2.3, vcPos: -3.7 },
  s4: { vs: 3, R1: 10, R2: 20, Rin: 5, Rf: 10, Vcc: 15, idiv: 0.1, vp: 2, Rth: 6.67, i: 0.4, vo: 6, Gp: 3, Gs: 2,
    load: { Vs: 5, Rs: 10, RL: 10, vLd: 2.5, iLd: 0.25, vLf: 5, iLf: 0.5 } },
  s5: { va: 1, vb: 1.5, R1: 10, R2: 40, R3: 10, R4: 40, Vcc: 15, i3_uA: 30, vp: 1.2, i1_uA: -20, vo: 2,
    cm: { v: 1, vp: 0.8, i1_uA: 20, vo: 0 }, unb: { R3: 20, R4: 30, vp: 0.9, vo: 0.5, cmvp: 0.6, cmvo: -1 } },
  s6: { vs: 0.5, R1: 10, Rf1: 30, R2: 15, R3: 10, Rf2: 30, Vcc: 15, i1_uA: 50, vo1: -1.5, i2_uA: -100, i3_uA: 50, if2_uA: -50,
    vo2: 1.5, vn1_uV: 7.5, vn2_uV: -7.5, sink_uA: 150 },
  exit: { q1: -0.45, q2: 10, q3: 0.2, q4: 1.5 },
  exp: { e1: { edge: 1.67, vo16: -9.6, vn: 0.0286 }, e2: { edge: 2, vo: 6, vn: -0.75, i: -1.13 }, e3: { vo: 10, i: -0.5 },
    e4: { vo2: -6, vo35: -9, vn: 0.375 } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C20-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_FIELDS = ['name', 'section', 'date', 'e1', 'e2', 'e3', 'e4'];
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C20_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const RICH_SUB_RE = /_([A-Za-z0-9]+)/;    /* in a chip name or a lab line, _xx marks a subscript (the page's rich()) */
const SVG_SUB_DY = 4;                     /* px: an SVG subscript's drop, as the page's static labels draw it */
const SVG_SUB_SIZE = '85%';               /* an SVG subscript's size, as the page's static labels draw it */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS = {
  op: ['The device', 'The supplies', 'Rails', 'This lecture'],
  s1: ['The symbol', 'Open loop: 75 µV', 'i_n = i_p = 0', 'v_n = v_p', 'Three types'],
  s2: ['Type 1', 'Step 1: v_n = 0', 'Step 2: KCL at n', 'Step 3: v_o', 'Step 4: rails', 'Finite gain', 'Past the rail'],
  s3: ['Type 1, three inputs', 'Step 1: v_n = 0', 'Step 2: currents', 'KCL, Step 3', 'Step 4: rails'],
  s4: ['Type 2', 'Step 1: v_p', 'Steps 2, 3: KCL at n', 'v_o, rails', 'Follower', 'Loading'],
  s5: ['Type 3', 'Step 1: v_p', 'Steps 2, 3: KCL at n', 'Step 4: rails', 'In symbols', 'Common mode', 'Unbalanced'],
  s6: ['Type 3, two op-amps', 'Steps 1, 2: rules', 'KCL at n1', 'KCL at n2', 'Step 4: rails']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** A lab readout to three significant figures, no trailing zeros, true minus, 0 when tiny (the page's f3). */
function f3(x) {
  if (Math.abs(x) < SHOW_ZERO) return '0';
  return String(+x.toPrecision(SIG)).replace('-', MINUS);
}
/** Three significant figures keeping trailing zeros, true minus (the page's f3z: "20.0", as slide 2 prints it). */
function f3z(x) { return x.toPrecision(SIG).replace('-', MINUS); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** Fill element el with text t in which _xx marks a subscript (DOM nodes only). */
function rich(el, t) {
  const svg = el.namespaceURI === SVG_NS, kids = [];
  t.split(RICH_SUB_RE).forEach(function (p, i) {
    if (!p) return;
    if (i % 2 === 0) { kids.push(document.createTextNode(p)); return; }
    if (!svg) { kids.push(H('sub', {}, [p])); return; }
    const a = document.createElementNS(SVG_NS, 'tspan'), b = document.createElementNS(SVG_NS, 'tspan');
    a.setAttribute('dy', SVG_SUB_DY); a.setAttribute('font-size', SVG_SUB_SIZE); a.textContent = p;
    b.setAttribute('dy', -SVG_SUB_DY); b.textContent = '\u200b';
    kids.push(a, b);
  });
  setKids(el, kids);
}
// ── END NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────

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
    const b = H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm.replace(/_/g, ' ') });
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
  $('preBtn').setAttribute('aria-expanded', 'false');
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
}
/** The players of slide 1 (the ideal rules), slides 2 and 3 (Type 1), slide 4 (Type 2) and slides 5 and 6 (Type 3). */
function slides() {
  ['s1', 's2', 's3', 's4', 's5', 's6'].forEach(function (p, i) { staged(p, i + 1); });
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Each answer box carries data-ans (a number) and data-slide (the slide that teaches it). A box that does not hold a
   number is refused with that reason; a wrong answer names the slide to look at again (the page's wording). */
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
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' enter a number' : ' ✗ see slide ' + el.dataset.slide;
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
// ── END EXIT TICKET ──────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Slide 2's inverting amplifier with an ideal op-amp (kΩ, V, mA):
     linear (|−(R_f/R_in) v_s| ≤ V_CC):  v_n = 0,  v_o = −(R_f/R_in) v_s
     clipped:                             v_o = ±V_CC (the sign of the ideal output),
                                          v_n = (R_f v_s + R_in v_o)/(R_in + R_f)   (i_n = 0: R_in and R_f carry one current)
   then i = (v_s − v_n)/R_in, from the source towards n. The finite-gain line: the same circuit with v_o = −A v_n,
   KCL at n gives v_n = (v_s/R_in)/(1/R_in + (1 + A)/R_f) (linear settings only). */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab at v_s (V), R_in (kΩ), R_f (kΩ), V_CC (V): the ideal output, whether it clips, v_o, v_n, i (mA), and the
    finite-gain v_n (V). */
function labSolve(o) {
  const ideal = -o.Rf / o.Rin * o.vs;
  const clip = Math.abs(ideal) > o.Vcc + LIN_EPS;
  const vo = clip ? Math.sign(ideal) * o.Vcc : ideal;
  const vn = clip ? (o.vs * o.Rf + vo * o.Rin) / (o.Rin + o.Rf) : 0;
  const vnA = clip ? vn : (o.vs / o.Rin) / (1 / o.Rin + (1 + A_OL) / o.Rf);
  return { ideal: ideal, clip: clip, vo: vo, vn: vn, i: (o.vs - vn) / o.Rin, vnA: vnA };
}
/** The live lines under the figure (the page's, with each condition on its own line so each line holds one equation),
    each [text with _xx subscripts, class]. */
function labLines(o, s) {
  const L = [['KCL at n, i_n = 0:', 'li'],
    ['i = (v_s − v_n)/R_in = (' + f3(o.vs) + ' − ' + f3(s.vn) + ')/' + o.Rin + ' kΩ = ' + f3(s.i) + ' mA', 'li'],
    ['direction: ' + (s.i >= 0 ? 'from the source towards n, then from n towards the output' : 'from n towards the source, and from the output towards n'), 'li'],
    ['v_o = v_n − i R_f = ' + f3(s.vo) + ' V', 'lv']];
  if (s.clip) {
    L.push(['i_n = 0 still:', 'lv']);
    L.push(['v_n = (R_f v_s + R_in v_o)/(R_in + R_f)', 'lv']);
    L.push(['v_n = (' + o.Rf + ' × ' + f3(o.vs) + ' + ' + o.Rin + ' × (' + f3(s.vo) + '))/' + (o.Rin + o.Rf) + ' = ' + f3(s.vn) + ' V', 'lv']);
    L.push(['v_n ≠ v_p: the virtual ground is lost', 'lv']);
    L.push(['Clipped: v_o is held at ' + f3(s.vo) + ' V, not the ideal ' + f3(s.ideal) + ' V.', 'warn']);
  } else {
    L.push(['finite A = 2 × 10⁵:', 'lv']);
    L.push(['v_n = −v_o/A = ' + f3z(s.vnA * UV_PER_V) + ' µV, not quite 0', 'lv']);
  }
  return L;
}
/** Give element id the colour class on and take the class off away. */
function tint(id, on, off) { $(id).classList.add(on); $(id).classList.remove(off); }
/** Draw the lab: slider readouts, the figure's values, the readouts and their colours, the warning and the live lines. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vvs', f3(o.vs) + ' V'); $('vs').setAttribute('aria-valuetext', f3(o.vs) + (Math.abs(o.vs) === 1 ? ' volt' : ' volts'));
  putText('vRin', o.Rin + ' kΩ'); $('Rin').setAttribute('aria-valuetext', o.Rin + (o.Rin === 1 ? ' kilohm' : ' kilohms'));
  putText('vRf', o.Rf + ' kΩ'); $('Rf').setAttribute('aria-valuetext', o.Rf + (o.Rf === 1 ? ' kilohm' : ' kilohms'));
  putText('vVcc', '±' + o.Vcc + ' V'); $('Vcc').setAttribute('aria-valuetext', 'plus and minus ' + o.Vcc + ' volts');
  putText('lvs', f3(o.vs) + ' V'); putText('lRin', o.Rin + ' kΩ'); putText('lRf', o.Rf + ' kΩ');
  putText('lVp', '+' + o.Vcc + ' V'); putText('lVn', MINUS + o.Vcc + ' V');
  rich($('lrn'), 'v_n = ' + f3(s.vn) + ' V'); tint('lrn', s.clip ? 'f-out' : 'f-blue', s.clip ? 'f-blue' : 'f-out');
  rich($('lri'), 'i = ' + f3(s.i) + ' mA');
  rich($('lro'), 'v_o = ' + f3(s.vo) + ' V'); tint('lro', s.clip ? 'f-out' : 'f-blue', s.clip ? 'f-blue' : 'f-out');
  rich($('lrg'), s.clip ? 'gain v_o/v_s = ' + f3(s.vo / o.vs) + ': clipped, not linear' : 'gain v_o/v_s = −R_f/R_in = ' + f3(-o.Rf / o.Rin));
  tint('lrg', s.clip ? 'f-out' : 'fink', s.clip ? 'fink' : 'f-out');
  rich($('lwarn'), s.clip ? 'clipped at the ' + (s.vo < 0 ? MINUS : '+') + o.Vcc + ' V rail: ideal ' + f3(s.ideal) + ' V' : 'linear: |v_o| ≤ V_CC');
  tint('lwarn', s.clip ? 'f-out' : 'f-in', s.clip ? 'f-in' : 'f-out');
  const lines = labLines(o, s).map(function (q) { const d = H('div', { 'class': q[1] }); rich(d, q[0]); return d; });
  setKids($('liveeq'), lines);
  $('liveeq').classList.toggle('clip', s.clip);
  $('flab').setAttribute('aria-label', 'Lab: the slide 2 inverting amplifier with live values. ' + lines.map(function (e) { return e.textContent; }).join('; '));
}
/** Build the lab: the four sliders. */
function lab() {
  ['vs', 'Rin', 'Rf', 'Vcc'].forEach(function (k) {
    const sl = $(k);
    sl.value = LAB[k];
    sl.addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); });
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
    const lines = ['ECE 2003 · Op-Amp Circuits ' + $('badge').textContent + ' · Experiments', '',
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
  const at = function (x, y, dp) { return Math.abs(x - y) <= 0.5 * Math.pow(10, -dp) + 1e-9; };
  const fail = function (what) { throw new Error(what + ' disagrees with the model'); };
  const inv = function (vs, Rin, Rf, Vcc) { return labSolve({ vs: vs, Rin: Rin, Rf: Rf, Vcc: Vcc }); };
  /* Finite gain, inverting: v_o/v_s = −K/(1 + (1 + K)/A), K = R_f/R_in. */
  const gA = function (K, A) { return -K / (1 + (1 + K) / A); };
  const P = SHOWN.pre, O = SHOWN.s1;
  if (!at(P.vo / P.A * UV_PER_V, P.dv_uV, 9) || !at(O.Vcc / O.A * UV_PER_V, O.band_uV, 9)) fail('predict or slide 1');
  /* Slide 2: inverting, linear, finite gain, and past the rail. */
  const B = SHOWN.s2, b = inv(B.vs, B.Rin, B.Rf, B.Vcc), K = B.Rf / B.Rin, voA = gA(K, O.A) * B.vs;
  if (b.clip || !at(b.vn, B.vn, 9) || !at(b.i, B.i, 9) || !at(b.vo, B.vo, 9) || !at(-K, B.G, 9) || !at(B.Vcc / K, B.lin, 9)
    || !at(voA, B.voA, 5) || !at(-voA / O.A * UV_PER_V, B.vnA_uV, 1) || !B.GA.every(function (g) { return at(gA(K, g[0]), g[1], g[2]); })) fail('slide 2');
  const c = inv(B.clip.vs, B.Rin, B.Rf, B.Vcc);
  if (!c.clip || !at(c.ideal, B.clip.ideal, 9) || !at(c.vo, B.clip.vo, 9) || !at(c.vn, B.clip.vn, 9) || !at(c.i, B.clip.i, 9) || !at(B.clip.vs / B.Rin, B.clip.i0, 9)) fail('slide 2 past the rail');
  /* Slide 3: summing, v_n = 0, each current v_k/R_k into n, i_f = their sum, v_o = −i_f R_f. */
  const C = SHOWN.s3, ic = C.v.map(function (v, k) { return v / C.R[k] * 1e3; }), ifc = ic[0] + ic[1] + ic[2], vo3 = -ifc * 1e-3 * C.Rf;
  const vEdge = function (vo) { return (vo + C.Rf * (C.v[0] / C.R[0] + C.v[1] / C.R[1])) / (-C.Rf / C.R[2]); };
  if (!ic.every(function (x, k) { return at(x, C.i_uA[k], 2); }) || !at(ifc, C.if_uA, 2) || !at(vo3, C.vo, 9) || Math.abs(vo3) > C.Vcc
    || !C.R.every(function (r, k) { return at(-C.Rf / r, C.w[k], 9); }) || !at(vEdge(-C.Vcc), C.vcNeg, 9) || !at(vEdge(C.Vcc), C.vcPos, 9)) fail('slide 3');
  /* Slide 4: v_p from the unloaded divider, v_n = v_p, i = v_n/R_in, v_o = v_n + i R_f; the follower and loading. */
  const D = SHOWN.s4, vp = D.vs * D.R2 / (D.R1 + D.R2), i4 = vp / D.Rin, vo4 = vp + i4 * D.Rf, L = D.load;
  if (!at(D.vs / (D.R1 + D.R2), D.idiv, 9) || !at(vp, D.vp, 9) || !at(D.R1 * D.R2 / (D.R1 + D.R2), D.Rth, 2) || !at(i4, D.i, 9) || !at(vo4, D.vo, 9)
    || !at(1 + D.Rf / D.Rin, D.Gp, 9) || !at(vo4 / D.vs, D.Gs, 9) || Math.abs(vo4) > D.Vcc
    || !at(L.Vs * L.RL / (L.Rs + L.RL), L.vLd, 9) || !at(L.Vs / (L.Rs + L.RL), L.iLd, 9) || !at(L.Vs, L.vLf, 9) || !at(L.Vs / L.RL, L.iLf, 9)) fail('slide 4');
  /* Slide 5: difference amplifier, v_o = (1 + R2/R1) v_p − (R2/R1) v_a with v_p = v_b R4/(R3 + R4). */
  const E = SHOWN.s5, dif = function (va, vb, R3, R4) { const p = vb * R4 / (R3 + R4); return { vp: p, vo: (1 + E.R2 / E.R1) * p - E.R2 / E.R1 * va, i1: (va - p) / E.R1 * 1e3 }; };
  const e0 = dif(E.va, E.vb, E.R3, E.R4), ecm = dif(E.cm.v, E.cm.v, E.R3, E.R4), eu = dif(E.va, E.vb, E.unb.R3, E.unb.R4), eucm = dif(E.cm.v, E.cm.v, E.unb.R3, E.unb.R4);
  if (!at(E.vb / (E.R3 + E.R4) * 1e3, E.i3_uA, 9) || !at(e0.vp, E.vp, 9) || !at(e0.i1, E.i1_uA, 9) || !at(e0.vo, E.vo, 9) || !at(E.R2 / E.R1 * (E.vb - E.va), E.vo, 9)
    || !at(ecm.vp, E.cm.vp, 9) || !at(ecm.i1, E.cm.i1_uA, 9) || !at(ecm.vo, E.cm.vo, 9)
    || !at(eu.vp, E.unb.vp, 9) || !at(eu.vo, E.unb.vo, 9) || !at(eucm.vp, E.unb.cmvp, 9) || !at(eucm.vo, E.unb.cmvo, 9)) fail('slide 5');
  /* Slide 6: two op-amps, v_n1 = v_n2 = 0; KCL at n1 and n2; finite gain v_n = −v_o/A; output 1 sinks i_2 and i_f1. */
  const F = SHOWN.s6, i1 = F.vs / F.R1 * 1e3, vo1 = -i1 * 1e-3 * F.Rf1, i2 = vo1 / F.R2 * 1e3, i3 = F.vs / F.R3 * 1e3, if2 = i2 + i3, vo2 = -if2 * 1e-3 * F.Rf2;
  if (!at(i1, F.i1_uA, 9) || !at(vo1, F.vo1, 9) || !at(i2, F.i2_uA, 9) || !at(i3, F.i3_uA, 9) || !at(if2, F.if2_uA, 9) || !at(vo2, F.vo2, 9)
    || !at(-vo1 / O.A * UV_PER_V, F.vn1_uV, 1) || !at(-vo2 / O.A * UV_PER_V, F.vn2_uV, 1) || !at(-i2 + i1, F.sink_uA, 9)) fail('slide 6');
  /* Exit ticket. */
  const X = SHOWN.exit;
  if (!at(inv(-1.5, 2, 18, 9).vn, X.q1, 9) || !at(Math.min(10, 3 * (1 + 12 / 4)), X.q2, 9) || !at(-(20 / 10 * 0.3 + 20 / 5 * -0.2), X.q3, 9) || !at(3 * (2.5 - 2), X.q4, 9)) fail('exit ticket');
  /* Experiments, in the lab. */
  const Q = SHOWN.exp, x1 = inv(1.7, 5, 30, 10), x2 = inv(-3, 2, 6, 6), x3 = inv(-2, 4, 20, 12), x4 = inv(3.5, 5, 15, 9);
  if (!at(10 / 6, Q.e1.edge, 2) || !at(inv(1.6, 5, 30, 10).vo, Q.e1.vo16, 9) || !x1.clip || !at(x1.vn, Q.e1.vn, 4)) fail('experiment 1');
  if (!at(6 / 3, Q.e2.edge, 9) || !x2.clip || !at(x2.vo, Q.e2.vo, 9) || !at(x2.vn, Q.e2.vn, 9) || f3(x2.i) !== String(Q.e2.i).replace('-', MINUS)) fail('experiment 2');
  if (x3.clip || !at(x3.vo, Q.e3.vo, 9) || !at(x3.i, Q.e3.i, 9)) fail('experiment 3');
  if (!at(inv(2, 5, 15, 9).vo, Q.e4.vo2, 9) || !x4.clip || !at(x4.vo, Q.e4.vo35, 9) || !at(x4.vn, Q.e4.vn, 9)) fail('experiment 4');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  opening(); slides(); exitCheck(); lab(); worksheet();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
