/* C18 MESH-CURRENT ANALYSIS v1.0.1 (C18_MeshCurrent/lecture.js)
   The approved page "Mesh-Current Analysis: slide mockups" (version 1798053428-afa6): the opening, eight teaching slides
   (slides 4 to 6 the worked cases), the summary with a checked exit ticket, the supermesh lab and four experiments with a
   worksheet. v1.0.1: mesh currents named i_1, i_2, i_3 and element
   currents I_0, I_1, … (Doug, 23 Dec 2026). The page markup is C18_MeshCurrent/body.html; this script runs each player and its
   staged parts, moves the charge dots, solves the lab and keeps the worksheet. Built on shell v05 (its players and its
   Freeze dots) and core v2 (its number format num and DOM helpers), as C14 Source Transformation v1.0.1.
   Model: ideal, linear, lumped elements, DC steady state, planar circuits. Voltages in V, currents in A, resistances in
   Ω, powers in W.
   Sign conventions: every mesh current clockwise; passive sign convention; in a clockwise KVL sum a drop counts + and a
   rise counts −. The lab's circuit is slide 6's: mesh 1 (4, 10 and 2 Ω), mesh 2 (V_s and 10 Ω), mesh 3 (2 Ω and R), the
   dependent source k I_0 between meshes 2 and 3, pushing up, with I_0 = i_1. */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const MINUS = '−';                        /* U+2212, the minus sign as the page prints it */
/* Lab: the sliders as the lab opens, and the resistors that stay (Ω). */
const LAB_DEF = { V: 35, k: 3, R: 8 };    /* V, no unit, Ω */
const R4 = 4, R10 = 10, R2 = 2;           /* Ω: in the outside of mesh 1, shared 1–2, shared 1–3 */
const DP_A = 3, DP_W = 2, DP_V = 2;       /* decimals shown: currents, powers, voltages */
const I_ZERO = 0.0005, V_ZERO = 0.005;    /* A, V: smaller magnitudes show as 0 */
/* Charge dots: one run per path.fp of the markup, whose data-i is the current (A). */
const DOT_R = 5, DOT_GAP = 62;            /* px: dot radius, spacing along the path */
const DOT_V0 = 14, DOT_V1 = 18;           /* px/s: speed = DOT_V0 + DOT_V1 √i, so a small current still moves */
const DOT_PH = 13;                        /* px: start offset between successive runs */
/* Numbers the slides show, checked against the model in checkModel and by tests/independent_check.py. A holds each set of
   mesh equations as printed, b its right side, i the mesh currents i_1, i_2, i_3 (A), i2 and el element currents I_n (A). */
const SHOWN = {
  s2: { A: [[8, -6], [-6, 10]], b: [32, -2], i: [7, 4], i2: 3, wrong: [4, -0.2, 33.2] },
  s4: { A: [[6, -1, -5], [-1, 16, -9], [-5, -9, 21]], b: [5, 0, -3], i: [0.989, 0.150, 0.157], el: [0.839, 0.832, 0.007], loop: 2 },
  s5: { i: [5, -2], i2: 7, v2: 28, vx: 38 },
  s6: { A: [[16, -10, -2], [-3, -1, 1], [-12, 10, 10]], b: [0, 0, 35], i: [1.010, 0.841, 3.870], el: [-0.168, 2.861] },
  s7: { V: 29.45, D: 111.11, r4: 4.08, r10: 0.28, r2: 16.37, r8: 119.83, tot: 140.55, vm: 36.68 },
  exit: { q1: -2, q2: -4, q3: 2, q4: 3 },
  exp: { e2: 3.182, e3k: 2, e4: { V: 50, k: 1, R: 2, i: [6, 7, 13] } }
};
/* Exit ticket and worksheet. */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric answer (2 %, as on the page) */
const WS_KEY = 'ece2003-C18-worksheet';   /* localStorage key this lecture writes (the worksheet answers) */
const WS_MAX = 5000;                      /* characters: longest stored answer accepted on load */
const DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;
const WS_FILE = 'C18_worksheet.txt';
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
/* Chip names: one per stage of each player (the page's "Watch:" buttons). */
const CHIPS_OF = {
  op: ['Kirchhoff', 'Maxwell, 1873', 'Maxwell, 1881', 'This lecture'],
  s1: ['Meshes', 'Mesh currents', 'Outside', 'Shared', 'KCL'],
  s2: ['The circuit', 'Mesh currents', 'KVL', 'Ohm', 'Collect', 'Solve'],
  s3: ['Case 1', 'Case 2', 'Case 3', 'Dependent'],
  s4: ['The circuit', 'Mesh 1', 'Mesh 2', 'Mesh 3', 'Matrix', 'Solve'],
  s5: ['The circuit', 'The difficulty', 'Mesh 1', 'Mesh 2', 'Solve'],
  s6: ['The circuit', 'Mesh 1', 'Supermesh', 'Source', 'Control', 'Solve'],
  s7: ['Row 1', 'Row 2', 'Row 3', 'Matrix', 'Power'],
  s8: ['Crossed', 'Redrawn', 'Non-planar', 'Which method']
};
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── NUMBERS AND HELPERS ──────────────────────────────────────────────────────────────────────────
/** x at dp decimals with a true minus; magnitudes under zero show as 0. */
function fz(x, dp, zero) { return num(Math.abs(x) < zero ? 0 : x, dp); }
/** A current (A) as the page prints it. */
function fA(x) { return fz(x, DP_A, I_ZERO); }
/** Put text t into element id (only when it changes). */
function putText(id, t) { const e = $(id); if (e.textContent !== t) e.textContent = t; }
/** HTML symbol i with subscript n. */
function iSub(n) { return ['i', H('sub', {}, [n])]; }
/** SVG label parts: symbol s (i a mesh current, I an element current) with subscript n, then the text after. */
function iSvg(s, n, after) { return [s, S('tspan', { dy: 5, 'font-size': 12 }, [n]), S('tspan', { dy: -5 }, ['\u200b' + after])]; }
/** Solve A x = b for a small real system (Gaussian elimination with row pivoting). */
function solveReal(A, b) {
  const n = b.length, M1 = A.map(function (r, k) { return r.concat([b[k]]); });
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M1[r][c]) > Math.abs(M1[p][c])) p = r;
    const t = M1[c]; M1[c] = M1[p]; M1[p] = t;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M1[r][c] / M1[c][c];
      for (let q = c; q <= n; q++) M1[r][q] -= f * M1[c][q];
    }
  }
  return M1.map(function (r, k) { return r[n] / r[k]; });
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
  const chips = CHIPS_OF[p].map(function (nm, i) {
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + nm }, [(i + 1) + ' ' + nm]);
  });
  append(chipBox, chips);
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) playStage(box, NOTES[k].length, +b.dataset.k); };
  return Player(p, NOTES[k], CLIPS[k], function (st) {
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
  });
}
/** Make button b show and hide element id. */
function reveals(b, id, toggle) {
  b.onclick = function () { const e = $(id); e.hidden = toggle ? !e.hidden : false; b.setAttribute('aria-expanded', !e.hidden); };
}
/** Every player, the predict question and slide 2's "Show me the mistake". */
function slides() {
  Object.keys(CHIPS_OF).forEach(function (p, k) { staged(p, k); });
  $('preBtn').setAttribute('aria-expanded', 'false');
  reveals($('preBtn'), 'preAns', false);
  reveals($('wrongbtn'), 'wrong', true);
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/* The page's dots: evenly spaced on each path, faster in a larger current. The shell moves everything in tickers while
   motion is on (not under reduced motion, not after Freeze dots). */
/** Put dots on path p and add them to the shell's tickers; k numbers the run. */
function dotRun(p, k) {
  const len = p.getTotalLength(), n = Math.max(1, Math.round(len / DOT_GAP)), v = DOT_V0 + DOT_V1 * Math.sqrt(+p.dataset.i);
  const g = p.closest('.st'), dots = [];
  for (let j = 0; j < n; j++) dots.push(p.parentNode.appendChild(S('circle', { r: DOT_R, 'class': 'f-pur cdot' })));
  const run = {};
  /** Put the dots where they are at time t (s). */
  run.place = function (t) {
    if (g.classList.contains('off') && t > 0) return;
    const off = k * DOT_PH + v * t;
    dots.forEach(function (c, j) { const q = p.getPointAtLength((off + j * len / n) % len); c.setAttribute('cx', q.x.toFixed(1)); c.setAttribute('cy', q.y.toFixed(1)); });
  };
  run.place(0);
  tickers.push(run);
}
/** Dots on every path the markup marks. */
function chargeDots() { document.querySelectorAll('path.fp').forEach(dotRun); }
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── ANSWERS ──────────────────────────────────────────────────────────────────────────────────────
/** Judge the text v against the right number a: 'ok', 'no' or 'nan' (not a number). */
function judge(v, a) {
  const s = v.trim().replace(MINUS, '-');
  if (!NUM_RE.test(s)) return 'nan';
  return Math.abs(parseFloat(s) - a) <= EXIT_TOL * Math.abs(a) + 1e-9 ? 'ok' : 'no';
}
/** Wire the Check button of the exit ticket: a wrong answer names the slide to look at again. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  $('exitchk').onclick = function () {
    let ok = 0;
    boxes.forEach(function (el, k) {
      const r = judge(el.value, +el.dataset.ans);
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    $('exitres').textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
/** Experiment 4: Check, Hint and Show solution. */
function yourTurnCheck() {
  $('ychk').onclick = function () {
    const bad = ['1', '2', '3'].filter(function (n, k) { const e = $('y' + (k + 1)); return judge(e.value, +e.dataset.y) !== 'ok'; });
    let msg = ['✓ All three right.'];
    if (bad.length === 3) msg = ['Not yet. Start from the source equation.'];
    else if (bad.length) msg = ['Check '].concat(iSub(bad[0]), bad.length > 1 ? [' and '].concat(iSub(bad[1])) : [], [' again.']);
    setKids($('yres'), msg);
  };
  ['yhint', 'ysol'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); });
  reveals($('yhint'), 'yh', false);
  reveals($('ysol'), 'ys', false);
}
// ── END ANSWERS ──────────────────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
/* Slide 6's circuit with V_s (V), the multiplier k and the right-hand resistor R (Ω) free. Three equations: KVL in mesh
   1, the source equation i_3 − i_2 = k I_0 with I_0 = i_1, and KVL round the supermesh. */
const LAB = Object.assign({}, LAB_DEF);
/** Solve the lab: mesh currents a, b, c = i_1, i_2, i_3 (A), power delivered and absorbed (W) and the supermesh's three drops (V). */
function labSolve(o) {
  const x = solveReal([[R4 + R10 + R2, -R10, -R2], [-o.k, -1, 1], [-(R10 + R2), R10, R2 + o.R]], [0, 0, o.V]);
  const a = x[0], b = x[1], c = x[2];
  const drops = [R10 * (b - a), R2 * (c - a), o.R * c];
  const src = [o.V * b, (o.V - drops[0]) * o.k * a];       /* W delivered: V_s, then the dependent source (its voltage × its current) */
  const res = R4 * a * a + R10 * (b - a) * (b - a) + R2 * (c - a) * (c - a) + o.R * c * c;
  const sum = function (sg) { return src.reduce(function (s, p) { return s + Math.max(sg * p, 0); }, 0); };
  return { a: a, b: b, c: c, drops: drops, del: sum(1), abs: res + sum(-1) };
}
/** The live line, one equation to a line: KVL round the supermesh with its three drops, then the source equation. */
function labLine(o, s) {
  const terms = s.drops.map(function (d, j) {
    const neg = d < -V_ZERO, sg = j ? (neg ? ' − ' : ' + ') : (neg ? MINUS : '');
    return sg + num(Math.abs(d), DP_V);
  }).join('');
  return [
    H('span', { 'class': 'eq' }, ['KVL around the supermesh: ' + terms + ' = ' + num(o.V, DP_V) + ' V = V', H('sub', {}, ['s'])]),
    H('span', { 'class': 'eq' }, ['Source equation: '].concat(iSub('3'), [' − '], iSub('2'), [' = ' + fA(s.c - s.b) + ' A = ' + o.k + ' × ' + fA(s.a) + ' A']))
  ];
}
/** A row of "s_n = value A" labels, comma separated, for SVG text. */
function iList(s, pairs) {
  return pairs.reduce(function (out, q, k) { return out.concat(iSvg(s, q[0], ' = ' + fA(q[1]) + ' A' + (k < pairs.length - 1 ? ',  ' : ''))); }, []);
}
/** Draw the lab: slider readouts, the circuit's values, the currents, the powers and the live line. */
function labDraw() {
  const o = LAB, s = labSolve(o);
  putText('vVs', o.V + ' V'); $('Vs').setAttribute('aria-valuetext', o.V + ' volts');
  putText('vk', String(o.k)); $('kk').setAttribute('aria-valuetext', String(o.k));
  putText('vR', o.R + ' Ω'); $('RR').setAttribute('aria-valuetext', o.R + ' ohms');
  putText('lV', o.V + ' V'); putText('lR', o.R + ' Ω');
  setKids($('lK'), [String(o.k)].concat(iSvg('I', '0', '')));
  setKids($('lv'), iList('i', [['1', s.a], ['2', s.b], ['3', s.c]]));
  setKids($('li'), iList('I', [['0', s.a], ['1', s.b - s.a], ['2', s.c - s.a], ['3', s.c]]));
  putText('oab', fA(o.k * s.a) + ' A');
  putText('opd', num(s.del, DP_W) + ' W'); putText('opa', num(s.abs, DP_W) + ' W');
  const eqs = labLine(o, s);
  setKids($('liveeq'), eqs);
  $('flab').setAttribute('aria-label', 'Supermesh lab: the slide 6 circuit with live values. ' + eqs.map(function (e) { return e.textContent; }).join('; ') + '.');
}
/** Build the lab: the three sliders. */
function lab() {
  [['Vs', 'V'], ['kk', 'k'], ['RR', 'R']].forEach(function (q) {
    const sl = $(q[0]);
    sl.value = LAB[q[1]];
    sl.addEventListener('input', function (e) { LAB[q[1]] = +e.target.value; labDraw(); });
  });
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Name, section, date and every experiment box (data-k), kept in this browser under WS_KEY and exported as a text file to
   hand in. Stored data is checked before it fills a box; anything that fails the check is left out and the reason shown. */
/** The worksheet boxes by field. */
function wsBoxes() { const o = {}; document.querySelectorAll('#experiments [data-k]').forEach(function (e) { o[e.dataset.k] = e; }); return o; }
/** Check stored worksheet text s against the boxes B: returns {data} or {why}. */
function wsParse(s, B) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return { why: 'they are not in the worksheet format' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { why: 'they are not in the worksheet format' };
  const bad = Object.keys(d).filter(function (k) { return !Object.prototype.hasOwnProperty.call(B, k) || typeof d[k] !== 'string' || d[k].length > WS_MAX; });
  if (bad.length) return { why: 'a field is unknown, not text or too long (' + bad.slice(0, 3).join(', ').slice(0, 60) + ')' };
  if (d.date !== undefined && !DATE_RE.test(d.date)) return { why: 'the date is not a date' };
  return { data: d };
}
/** The text file: the heading, then each experiment's title, table boxes and answer. */
function wsText(B) {
  const lines = ['ECE 2003 · Mesh-Current Analysis ' + LECTURE_VERSION + ' · Experiments', '',
    'Name: ' + B.name.value, 'Section: ' + B.section.value, 'Date: ' + B.date.value, ''];
  document.querySelectorAll('#experiments .xp').forEach(function (x) {
    lines.push(x.querySelector('b').textContent);
    const heads = Array.prototype.map.call(x.querySelectorAll('th'), function (h) { return h.textContent; });
    if (heads.length) lines.push(heads.join('\t'));
    x.querySelectorAll('.dt tr').forEach(function (tr) {
      const boxes = tr.querySelectorAll('input');
      if (boxes.length) lines.push([tr.cells[0].textContent].concat(Array.prototype.map.call(boxes, function (b) { return b.value; })).join('\t'));
    });
    x.querySelectorAll('label input').forEach(function (b) { lines.push(b.getAttribute('aria-label') + ': ' + b.value); });
    x.querySelectorAll('textarea').forEach(function (b) { lines.push(b.value); });
    lines.push('');
  });
  return lines.join('\n');
}
/** Load saved answers, save on every change, and wire Export. */
function worksheet() {
  const B = wsBoxes(), keys = Object.keys(B), note = $('wsnote');
  let saved = null;
  try { saved = localStorage.getItem(WS_KEY); } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved, B);
    if (r.data) keys.forEach(function (k) { if (r.data[k] !== undefined) B[k].value = r.data[k]; });
    else note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
  }
  /** Store every box. */
  function save() {
    const d = {};
    keys.forEach(function (k) { d[k] = B[k].value; });
    try { localStorage.setItem(WS_KEY, JSON.stringify(d)); } catch (e) { note.textContent = 'This browser would not save the answers; Export them before you leave the page.'; }
  }
  keys.forEach(function (k) { B[k].addEventListener('input', save); });
  $('wsexp').onclick = function () {
    const url = URL.createObjectURL(new Blob([wsText(B)], { type: 'text/plain' })), a = H('a', { href: url, download: WS_FILE });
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
  const need = function (what, list) { list.forEach(function (q) { if (!at(q[0], q[1], q[2])) throw new Error(what + ' disagrees with the model: ' + q[0] + ', shown ' + q[1]); }); };
  const a = SHOWN.s2, x2 = solveReal(a.A, a.b), w1 = 32 / (2 + 6), w2 = -2 / (6 + 4);
  need('slide 2', [[x2[0], a.i[0], 9], [x2[1], a.i[1], 9], [x2[0] - x2[1], a.i2, 9], [w1, a.wrong[0], 9], [w2, a.wrong[1], 9], [2 * w1 + 6 * (w1 - w2), a.wrong[2], 9]]);
  const c = SHOWN.s4, x4 = solveReal(c.A, c.b);
  need('slide 4', x4.map(function (v, k) { return [v, c.i[k], 3]; }).concat([[x4[0] - x4[1], c.el[0], 3], [x4[0] - x4[2], c.el[1], 3], [x4[2] - x4[1], c.el[2], 3], [6 * x4[1] + 7 * x4[2], c.loop, 9]]));
  const d = SHOWN.s5;
  need('slide 5', [[d.i[0] - d.i[1], d.i2, 9], [4 * d.i2, d.v2, 9], [2 * d.i[0] + 4 * d.i2, d.vx, 9]]);
  const e = SHOWN.s6, x6 = solveReal(e.A, e.b), L = labSolve(LAB_DEF);
  need('slide 6', x6.map(function (v, k) { return [v, e.i[k], 3]; }).concat([[x6[1] - x6[0], e.el[0], 3], [x6[2] - x6[0], e.el[1], 3], [L.a, x6[0], 9], [L.b, x6[1], 9], [L.c, x6[2], 9]]));
  const p = SHOWN.s7, vm = 35 - 10 * (x6[1] - x6[0]);
  need('slide 7', [[35 * x6[1], p.V, 2], [vm, p.vm, 2], [vm * 3 * x6[0], p.D, 2], [4 * x6[0] * x6[0], p.r4, 2], [10 * Math.pow(x6[1] - x6[0], 2), p.r10, 2],
    [2 * Math.pow(x6[2] - x6[0], 2), p.r2, 2], [8 * x6[2] * x6[2], p.r8, 2], [L.del, p.tot, 2], [L.abs, p.tot, 2]]);
  need('exit ticket', [[3 - 5, SHOWN.exit.q1, 9], [-4, SHOWN.exit.q2, 9], [solveReal(a.A, [10, -2])[0], SHOWN.exit.q3, 9], [4 - 1, SHOWN.exit.q4, 9]]);
  const X = SHOWN.exp, e2 = labSolve({ V: 35, k: 0, R: 8 }), e3 = labSolve({ V: 35, k: X.e3k, R: 8 }), e4 = labSolve(X.e4);
  need('experiments', [[e2.b, X.e2, 3], [e2.c, X.e2, 3], [e3.b - e3.a, 0, 9], [e4.a, X.e4.i[0], 9], [e4.b, X.e4.i[1], 9], [e4.c, X.e4.i[2], 9]]);
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme();
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
  slides(); chargeDots(); exitCheck(); lab(); yourTurnCheck(); worksheet();
  initMotion();
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
