/* ═══ C3b KIRCHHOFF'S VOLTAGE LAW v3.4.0 ═══
   Built to match Doug's approved mockup C3b_KVL_v3.3.0_mockups.html (14 Dec 2026) with the changes of his approved change
   page C3b_KVL_v3.4.0_approved_change_mockup.html (17 Dec 2026): opening, five slides, lab and four
   experiments on the C3a circuit. The page markup is C3b/body.html; this script draws the circuit, runs each player and
   the lab. Ported from the mockup's own script with DOM builders in place of HTML strings.
   Contents: CIRCUIT DATA · CIRCUIT DRAWING · LOOP WALKS · LABELS · OPENING · SLIDE 1 · SLIDE 2 · SLIDE 3 · SLIDE 4 ·
   SLIDE 5 · LAB · EXPERIMENTS · START
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω, solved by the circuit core through
   core/kcl_kit.js solveLadder (node voltages in V against the reference node, currents in A).
   Sign convention (KVL, as the course writes it): walking the loop, entering an element at its + mark adds +v (a drop),
   entering at its − mark adds −v (a rise). Colours: green = potential rise, orange = drop, grey dots = current. */

/* ═══ CIRCUIT DATA ═══ coordinates are px in the 680×310 circuit viewBox */
/* Slide 3 clockwise loop arrows (C3b v3.4.0 change E): loop 1 in the open lower half of the left window, centre (255, 212),
   r 24; loop 2 between the R2 label and v_R4, centre (488, 186), r 17; each with its loop number at its centre. */
const LOOP_ARROWS = [
  { d: 'M231.0,212.0 A24,24 0 1,1 243.0,232.8', n: '1', x: 255, y: 218 },
  { d: 'M471.0,186.0 A17,17 0 1,1 479.5,200.7', n: '2', x: 488, y: 192 }];
const LOOP_ARROW_W = 2.8;                  /* px, loop arrow stroke */
const BR = { s: ['R', '1'], 1: ['1', 'A'], 2: ['A', 'R'], 3: ['A', 'B'], 4: ['B', 'R'] };   /* branch end nodes (R = reference) */
const BP = { s: [[100, 260], [100, 60]], 1: [[100, 60], [420, 60]], 2: [[420, 60], [420, 260]], 3: [[420, 60], [560, 60], [560, 162]], 4: [[560, 162], [560, 260]] };
const EL = { s: [74, 126], 1: [70, 190], 2: [40, 160], 3: [160, 220], 4: [23, 83] };       /* px: element extent along each branch */
const PLUS = { s: '1', 1: '1', 2: 'A', 3: 'A', 4: 'B' };                                   /* node at the + mark of each element as drawn */
const NN = { 1: 'node 1', A: 'node A', B: 'node B', R: 'reference' };
const LOOPS = { L1: ['R', '1', 'A', 'R'], L2: ['R', 'A', 'B', 'R'], LO: ['R', '1', 'A', 'B', 'R'] };
const LNAME = { L1: 'loop 1', L2: 'loop 2', LO: 'outer loop' };
const MK = { 1: [[182, 42], [284, 42], [236, 110, 'middle']], 2: [[404, 114], [404, 216], [396, 172, 'end']],
  3: [[544, 92], [544, 138], [534, 121, 'end']], 4: [[544, 198], [544, 244], [534, 226, 'end']] };   /* + mark, − mark, label */
const ARR = { 1: { a: [305, 78, 350, 78], l: [328, 102, 'middle'], n: '1' }, 2: { a: [440, 78, 440, 116], l: [444, 178], n: '2' },
  3: { a: [542, 70, 542, 98], l: [600, 92], n: '3' } };                                     /* current arrows i1, i2, i3 */
const PATH = { s1: [[100, 260], [100, 60], [340, 60]], a2: [[340, 60], [420, 60], [420, 260], [100, 260]],
  a3: [[340, 60], [560, 60], [560, 260], [100, 260]] };                                      /* dot paths of i1, i2, i3 */
const C3A_I = { 1: 3, 2: 2, 3: 1 };       /* A: the currents C3a found, drawn on slides 2–4 */
const V0 = { R: 0, 1: 12, A: 6, B: 2 };   /* V: node voltages of the default circuit (checked against solveLadder at start) */
const SUB_DY = 5, SUB_SIZE = 12;          /* px: subscript drop and size in SVG labels */
const LAB_DEF = { V: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: the lab's Reset values */

/* ═══ CIRCUIT DRAWING ═══ */
/** SVG text at (x, y) with children, class, anchor and optional id. */
function T(x, y, kids, cls, anchor, id) { return S('text', { x: x, y: y, 'class': cls || 'tl', 'text-anchor': anchor || 'start', id: id || null }, kids); }
/** SVG subscript tspan followed by text raised back to the line. */
function sub(s) { return S('tspan', { dy: SUB_DY, 'font-size': SUB_SIZE }, [s]); }
/** Raised text after a subscript, with optional id. */
function up(s, id) { return S('tspan', { dy: -SUB_DY, id: id || null }, [s]); }
/** Italic v with the element's subscript (s or R1..R4). */
function vsym(k) { return [S('tspan', { 'font-style': 'italic' }, ['v']), sub(k === 's' ? 's' : 'R' + k)]; }
/** The circuit SVG with ids prefixed p; o: volts, nl (node labels), arrows [[k, label]], cw (loop arrows), aria. */
function circuit(p, o) {
  o = o || {};
  const rl = function (k, x, y, val, anchor) { return T(x, y, ['R', sub(String(k)), up(val, p + '-r' + k)], 'tl', anchor); };
  return S('svg', { viewBox: '0 0 680 310', role: 'img', 'aria-label': o.aria || 'Circuit: 12 V source, R1 2 ohm, R2 3 ohm, R3 4 ohm in series with R4 2 ohm' }, [
    S('path', { id: p + '-lg0', 'class': 'glow fade s-blue', opacity: 0 }), S('path', { id: p + '-lg1', 'class': 'glow fade s-pur', opacity: 0 }),
    S('g', { 'class': 'wire' }, [
      S('path', { d: 'M100,60 V134 M100,186 V260 M100,60 H170 M290,60 H560 M420,60 V100 M420,220 V260 M560,60 V80 M560,140 V185 M560,245 V260 M100,260 H560' }),
      S('polyline', { points: '170,60 180,49 195,71 210,49 225,71 240,49 255,71 270,49 280,60 290,60' }),
      S('polyline', { points: '420,100 409,110 431,125 409,140 431,155 409,170 431,185 409,200 420,210 420,220' }),
      S('polyline', { points: '560,80 551,86 569,96 551,106 569,116 551,126 560,134 560,140' }),
      S('polyline', { points: '560,185 551,191 569,201 551,211 569,221 551,231 560,239 560,245' }),
      S('circle', { cx: 100, cy: 160, r: 26, 'class': 'bgf' })]),
    T(100, 154, ['+'], 'tl', 'middle', p + '-sp'), T(100, 176, ['−'], 'tl', 'middle', p + '-sm'),
    rl(1, 230, 34, ' = 2 Ω', 'middle'), rl(2, 442, 150, ' = 3 Ω'), rl(3, 580, 114, ' = 4 Ω'), rl(4, 580, 222, ' = 2 Ω'),
    S('circle', { cx: 420, cy: 60, r: 4.5, 'class': 'f-ink' }), S('circle', { cx: 420, cy: 260, r: 4.5, 'class': 'f-ink' }),
    S('g', { id: p + '-vs' }, [T(136, 168, [vsym('s'), up(' = 12 V', p + '-vts')], 'tl', 'start', p + '-vls')]),
    S('g', { id: p + '-volts', 'class': 'fade', opacity: o.volts ? 1 : 0 }, [1, 2, 3, 4].map(function (k) {
      const m = MK[k];
      return [T(m[0][0], m[0][1], ['+'], 'tl', 'middle', p + '-vp' + k), T(m[1][0], m[1][1], ['−'], 'tl', 'middle', p + '-vm' + k),
        T(m[2][0], m[2][1], [vsym(k), up('', p + '-vt' + k)], 'tl', m[2][2], p + '-vl' + k)];
    })),
    S('g', { id: p + '-nl', 'class': 'fade', opacity: o.nl ? 1 : 0 }, [T(108, 86, ['node 1'], 'tl f-gray', 'start', p + '-n1'),
      T(370, 44, ['node A'], 'tl f-gray', 'middle', p + '-nA'), T(572, 168, ['node B'], 'tl f-gray', 'start', p + '-nB'),
      T(330, 296, ['reference node'], 'tl f-gray', 'middle', p + '-nR')]),
    S('g', { id: p + '-dots' }),
    o.arrows ? S('g', { id: p + '-arrows', 'class': 'fade', opacity: 0 }, o.arrows.map(function (a) {
      const A = ARR[a[0]];
      return [S('line', { x1: A.a[0], y1: A.a[1], x2: A.a[2], y2: A.a[3], 'class': 's-gray', 'stroke-width': 2.4, 'marker-end': 'url(#mk-gray)' }),
        T(A.l[0], A.l[1], [S('tspan', { 'font-style': 'italic' }, ['i']), sub(A.n), up(a[1])], 'tl f-gray', A.l[2] || 'start')];
    })) : null,
    o.cw ? S('g', { id: p + '-cw', 'class': 'fade', opacity: 0 }, [
      LOOP_ARROWS.map(function (L) {
        return [S('path', { d: L.d, fill: 'none', 'class': 's-acc', 'stroke-width': LOOP_ARROW_W, 'marker-end': 'url(#mk-acc)' }),
          T(L.x, L.y, [L.n], 'tl f-acc', 'middle')];
      })]) : null,
    S('g', { id: p + '-walk' })]);
}
/** Mount a circuit into the element id host. */
function mountCircuit(host, p, o) { setKids($(host), [circuit(p, o)]); }
/** Grey current dots for i1, i2, i3 (A). */
function addFlows(p, c) {
  c = c || C3A_I;
  const L = $(p + '-dots');
  return { f1: Flow(L, PATH.s1, c[1]), f2: Flow(L, PATH.a2, c[2]), f3: Flow(L, PATH.a3, c[3]) };
}

/* ═══ LOOP WALKS ═══ */
/** The branch joining nodes a and b, or null. */
function branchOf(a, b) { for (const k in BR) { const x = BR[k][0], y = BR[k][1]; if ((x === a && y === b) || (x === b && y === a)) return k; } return null; }
/** Walk a closed node sequence (e.g. R,1,A,R) at node voltages V: path points, length, and one segment per element. */
function walkPath(seq, V) {
  const pts = [], segs = [];
  let L = 0;
  const add = function (q) { if (pts.length) { const p = pts[pts.length - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < 0.01) return; L += l; } pts.push(q); };
  for (let i = 0; i < seq.length - 1; i++) {
    const a = seq[i], b = seq[i + 1], k = branchOf(a, b), fw = BR[k][0] === a, bp = BP[k].slice();
    if (!fw) bp.reverse();
    const bl = polyLen(bp);
    let e0 = EL[k][0], e1 = EL[k][1];
    if (!fw) { const t = e0; e0 = bl - e1; e1 = bl - t; }
    add(bp[0]);
    const base = L;
    bp.slice(1).forEach(add);
    segs.push({ k: k, from: a, to: b, d0: base + e0, d1: base + e1, dv: V[b] - V[a] });
  }
  add(pts[0]);
  return { pts: pts, L: L, segs: segs, seq: seq,
    levels: function (v0) { let v = v0; const o = [v0]; segs.forEach(function (s) { v += s.dv; o.push(v); }); return o; } };
}
/** Walk of a named loop on the default circuit. */
function W(k) { return walkPath(LOOPS[k], V0); }
/** Node voltages and currents for source V (V) and R1..R4 (Ω), from the circuit core. */
function solve(o) {
  const s = solveLadder({ VS: o.V, R1: o.R1, R2: o.R2, R3: o.R3, R4: o.R4 });
  return { i: s.i, V: { R: 0, 1: s.V['1'], A: s.V.A, B: s.V.B } };
}
/** Element k's voltage, + mark minus − mark as drawn (V). */
function elemV(k, V) { const a = BR[k][0], b = BR[k][1], pl = PLUS[k], mi = pl === a ? b : a; return V[pl] - V[mi]; }

/* ═══ LABELS ═══ */
/** Each element's label: value, marks (flipped or not), colour by rise or drop on the walk o.walk. */
function setVolts(p, V, o) {
  o = o || {};
  const flip = o.flip || {}, seg = {};
  (o.walk ? o.walk.segs : []).forEach(function (s) { seg[s.k] = s; });
  const col = function (k) { return seg[k] ? (Math.abs(seg[k].dv) < 1e-9 ? 'f-ink' : seg[k].dv > 0 ? 'f-in' : 'f-out') : (o.walk ? 'f-gray' : 'f-ink'); };
  [1, 2, 3, 4].forEach(function (k) {
    const val = (flip[k] ? -1 : 1) * elemV(k, V), c = 'tl ' + col(k);
    $(p + '-vp' + k).textContent = flip[k] ? '−' : '+'; $(p + '-vm' + k).textContent = flip[k] ? '+' : '−';
    [p + '-vp' + k, p + '-vm' + k, p + '-vl' + k].forEach(function (id) { $(id).setAttribute('class', c); });
    const u = o.unknown && o.unknown[k];
    $(p + '-vt' + k).textContent = u ? ' = ' + u : ' = ' + fmtV(val) + ' V';
  });
  const cs = 'tl ' + col('s');
  [p + '-sp', p + '-sm', p + '-vls'].forEach(function (id) { $(id).setAttribute('class', cs); });
  $(p + '-vts').textContent = ' = ' + fmtV(V[1]) + ' V';
}
/** Node labels, with their voltages when show is true. */
function setNodes(p, V, show) {
  [['1', 'node 1'], ['A', 'node A'], ['B', 'node B'], ['R', 'reference node']].forEach(function (x) {
    $(p + '-n' + x[0]).textContent = show ? x[1] + ' · ' + fmtV(V[x[0]]) + ' V' : x[1];
  });
}
/** Light up to two loops (glow layers 0 and 1). */
function setLoops(p, walks) {
  [0, 1].forEach(function (j) {
    const e = $(p + '-lg' + j);
    if (walks[j]) { e.setAttribute('d', pathD(walks[j].pts) + ' Z'); e.setAttribute('opacity', 1); } else e.setAttribute('opacity', 0);
  });
}
/** Glow layer 0 in red (the outer loop) or blue. */
function glowRed(p, red) { $(p + '-lg0').setAttribute('class', red ? 'glow fade s-red' : 'glow fade s-blue'); }

/* ═══ OPENING ═══ */
/** Opening player: Ohm 1827, then Kirchhoff's two laws. */
function opening() {
  Player('op', NOTES[0], CLIPS[0], function (st, rows) { vis('op-n', st === 1); vis('op-l', st === 2); vis('op-loop', st === 2); rowsUpTo(rows, st); });
  $('preBtn').onclick = function () { $('preAns').hidden = false; };
}

/* ═══ SLIDE 1 ═══ a four-branch loop: px in its 680×250 viewBox, potentials in V */
const W1 = { pts: [[150, 210], [150, 40], [530, 40], [530, 210], [150, 210]], L: 1100,
  segs: [{ d0: 61, d1: 109, dv: 9 }, { d0: 336, d1: 384, dv: -7 }, { d0: 611, d1: 659, dv: 3 }, { d0: 886, d1: 934, dv: -5 }],
  levels: function () { return [0, 9, 2, 5, 0]; } };
const W1_VMAX = 10;                       /* V, top of the slide 1 graph */
/** Slide 1 player: why KVL holds. */
function slide1() {
  const g1 = Graph($('s1-graph')), w1 = Walker($('s1-walk')), how = Array.prototype.slice.call($('s1-how').children);
  let on = false;
  Player('s1', NOTES[1], CLIPS[1], function (st, rows) {
    vis('s1-glow', st === 0 || st === 3); vis('s1-def', st === 0); vis('s1-v', st >= 1); $('s1-leg').style.opacity = st >= 1 ? 1 : 0;
    vis('s1-cw', st === 2); vis('s1-start', st >= 3);
    if (st >= 2 && !on) { g1.set(W1, 0, W1_VMAX); w1.set(W1, g1); on = true; } else if (st < 2 && on) { g1.set(null); w1.set(null); on = false; }
    $('s1-eq').classList.toggle('hi', st === 4);
    rowsUpTo(rows, st - 1);
    const hi = st === 0 ? 0 : st < 4 ? 1 : 2;
    how.forEach(function (d, k) { d.classList.toggle('on', k === hi); });
  });
}

/* ═══ SLIDE 2 ═══ */
/** Slide 2 player: element voltages and loops. */
function slide2() {
  mountCircuit('s2-svg', 's2', { nl: true, arrows: [['1', ' = 3 A'], ['2', ' = 2 A'], ['3', ' = 1 A']] });
  addFlows('s2'); setVolts('s2', V0);
  Player('s2', NOTES[2], CLIPS[2], function (st, rows) {
    vis('s2-arrows', st === 0); vis('s2-volts', st >= 1);
    setLoops('s2', st === 2 ? [W('L1')] : st === 3 ? [null, W('L2')] : st === 4 ? [W('LO')] : []);
    glowRed('s2', st === 4);
    [1, 2, 3, 4].forEach(function (k) { $('s2-t' + k).textContent = st >= 1 ? fmtV(elemV(k, V0)) + ' V' : '?'; });
    $('s2-tl').textContent = st >= 4 ? '3' : st >= 3 ? '2' : st >= 2 ? '1' : '?';
    rowsUpTo(rows, st >= 1 ? 0 : -1);
  });
}

/* ═══ SLIDE 3 ═══ */
/** Slide 3 player: KVL around every loop, and why one loop is spare. */
function slide3() {
  mountCircuit('s3-svg', 's3', { volts: true, cw: true });
  addFlows('s3');
  const w3 = Walker($('s3-walk'));
  Player('s3', NOTES[3], CLIPS[3], function (st, rows) {
    const key = [null, 'L1', 'L2', 'LO', null][st], wk = key ? W(key) : null;
    vis('s3-cw', st === 0);
    setLoops('s3', st === 1 ? [wk] : st === 2 ? [null, wk] : st === 3 ? [wk] : st === 4 ? [W('L1'), W('L2')] : []);
    glowRed('s3', st === 3);
    setVolts('s3', V0, { walk: wk }); w3.set(wk);
    rowsUpTo(rows, st, st < 4 ? st : 4);
    if (st === 4) { rows[1].classList.add('cur'); rows[2].classList.add('cur'); }
  });
}

/* ═══ SLIDE 4 ═══ */
const S4_VMAX = 12;                       /* V, top of the slide 4 graph */
/** Slide 4 player: negative voltages and node voltages. */
function slide4() {
  mountCircuit('s4-svg', 's4', { volts: true, nl: true });
  addFlows('s4');
  const w4 = Walker($('s4-walk')), g4 = Graph($('s4-graph'));
  let gOn = false;
  Player('s4', NOTES[4], CLIPS[4], function (st, rows) {
    const wk = st < 2 ? W('L1') : st === 3 ? W('LO') : null;
    setLoops('s4', st < 2 ? [wk] : st === 3 ? [W('LO')] : []);
    glowRed('s4', st === 3);
    setVolts('s4', V0, { walk: wk, flip: st < 2 ? { 2: true } : {}, unknown: st === 0 ? { 2: '?' } : null });
    setNodes('s4', V0, st >= 2);
    ['n1', 'nA', 'nB', 'nR'].forEach(function (n) { $('s4-' + n).setAttribute('class', st >= 2 ? 'tl f-acc' : 'tl f-gray'); });
    if (st === 2) [1, 2, 4].forEach(function (k) { ['vp', 'vm', 'vl'].forEach(function (x) { $('s4-' + x + k).setAttribute('class', 'tl f-gray'); }); });
    if (st === 3 && !gOn) { g4.set(wk, 0, S4_VMAX); gOn = true; } else if (st !== 3 && gOn) { g4.set(null); gOn = false; }
    $('s4-graph').setAttribute('opacity', st === 3 ? 1 : 0);
    w4.set(wk, st === 3 ? g4 : null);
    rowsUpTo(rows, st);
  });
}

/* ═══ SLIDE 5 ═══ */
/** Slide 5 player: summary, and the exit ticket's Answer buttons. */
function slide5() {
  const li = Array.prototype.slice.call(document.querySelectorAll('#slide-5 .sum li'));
  Player('s5', NOTES[5], CLIPS[5], function (st) { li.forEach(function (e, k) { e.classList.toggle('on', k <= st); e.classList.toggle('cur', k === st); }); });
  document.querySelectorAll('#s5-ticket button').forEach(function (b) { b.onclick = function () { b.replaceWith(H('span', { 'class': 'ans' }, [b.dataset.a])); }; });
}

/* ═══ LAB ═══ */
const LAB = Object.assign({}, LAB_DEF);
let flip = { 1: false, 2: false, 3: false, 4: false }, sel = 'L1', rev = false, trace = [], closed = false, msg = '';
let LF = null, LW = null, LG = null;
/** "Loop 1" from "loop 1". */
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
/** MathML v with the element's subscript. */
function msub(k) { return k === 's' ? M('msub', {}, [M('mi', {}, ['v']), M('mi', {}, ['s'])]) : M('msub', {}, [M('mi', {}, ['v']), M('mrow', {}, [M('mi', { mathvariant: 'normal' }, ['R']), M('mn', {}, [k])])]); }
/** MathML sign before term i: + (not first), or −. */
function msign(g, i) { return g > 0 ? (i ? M('mo', {}, ['+']) : null) : M('mo', {}, ['−']); }
/** KVL terms of a walk against the drawn marks: enter at + → +v, enter at − → −v. */
function terms(walk, V) {
  return walk.segs.map(function (s) {
    const k = s.k, f = k !== 's' && flip[k], pl = f ? (BR[k][0] === PLUS[k] ? BR[k][1] : BR[k][0]) : PLUS[k];
    const val = (f ? -1 : 1) * elemV(k, V), g = s.from === pl ? 1 : -1;
    return { k: k, g: g, val: val, t: g * val };
  });
}
/** The symbol terms only, as MathML children. */
function symTerms(ts) { return ts.map(function (x, i) { return [msign(x.g, i), msub(x.k)]; }); }
/** The KVL equation of a walk: symbols = numbers = sum; split puts "= numbers = sum" on a second line (the narrow side panel). */
function eqMath(ts, split) {
  const nums = ts.map(function (x, i) {
    const n = Math.abs(x.val) < ZERO_V ? 0 : x.val;
    return [msign(x.g, i), n < 0 ? [M('mo', {}, ['(']), M('mo', {}, ['−']), M('mn', {}, [fmtV(-n)]), M('mo', {}, [')'])] : M('mn', {}, [fmtV(n)])];
  });
  const sum = ts.reduce(function (a, x) { return a + x.t; }, 0);
  const rest = [M('mo', {}, ['=']), nums, M('mo', {}, ['=']), M('mn', {}, [fmtV(sum)])];
  return split ? [M('math', {}, [symTerms(ts)]), H('span', { 'class': 'eq2' }, [M('math', {}, rest)])] : M('math', {}, [symTerms(ts), rest]);
}
/** Node sequence being walked: the traced loop once closed, else the chosen loop (null while tracing). */
function activeSeq() { if (closed) return trace.concat([trace[0]]); if (trace.length) return null; const s = LOOPS[sel].slice(); return rev ? s.reverse() : s; }
/** Redraw the lab from LAB, flip, sel, rev and trace. */
function labDraw() {
  const c = solve(LAB), V = c.V;
  ['V', 'R1', 'R2', 'R3', 'R4'].forEach(function (k) { $('lab-' + k).value = LAB[k]; $('lab-' + k + 'o').textContent = LAB[k] + (k === 'V' ? ' V' : ' Ω'); });
  [1, 2, 3, 4].forEach(function (k) { $('lab-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  LF.f1.set(c.i[1]); LF.f2.set(c.i[2]); LF.f3.set(c.i[3]);
  const seq = activeSeq(), wk = seq ? walkPath(seq, V) : null;
  setVolts('lab', V, { walk: wk, flip: flip }); setNodes('lab', V, true); setLoops('lab', wk ? [wk] : []);
  LG.set(wk, wk ? V[wk.seq[0]] : 0, Math.max(1, LAB.V)); LW.set(wk, LG);
  setKids($('lab-kvl'), Object.keys(LOOPS).map(function (k) {
    return H('div', { 'class': 'kcl' }, [H('b', {}, [cap(LNAME[k])]), H('br'), eqMath(terms(walkPath(LOOPS[k], V), V), true), ' ', H('span', { 'class': 'ok' }, ['✓'])]);
  }));
  const out = [];
  if (!trace.length) {
    out.push(H('b', {}, ['Walking ' + LNAME[sel] + ', ' + (rev ? 'counterclockwise' : 'clockwise') + '.']), ' ', eqMath(terms(wk, V)), ' ', H('span', { 'class': 'ok' }, ['✓']));
  } else {
    const seqT = closed ? trace.concat([trace[0]]) : trace;
    out.push(H('b', {}, ['Your path:']), ' ' + seqT.map(function (n) { return NN[n]; }).join(' → '));
    if (seqT.length > 1) {
      const ts = terms({ segs: seqT.slice(0, -1).map(function (a, i) { return { k: branchOf(a, seqT[i + 1]), from: a, to: seqT[i + 1] }; }) }, V);
      out.push(H('br'));
      if (closed) out.push(eqMath(ts), ' ', H('span', { 'class': 'ok' }, ['✓ closed path sums to zero']));
      else out.push('terms so far: ', M('math', {}, [symTerms(ts)]));
    }
    if (!closed) out.push(H('br'), H('span', { 'class': 'small' }, ['Choose the next node. Choose the first node again to close the loop.']));
    if (msg) out.push(H('br'), H('span', { 'class': 'warn' }, [msg]));
  }
  setKids($('lab-trace'), out);
  document.querySelectorAll('#lab-flip button').forEach(function (b) { b.setAttribute('aria-pressed', flip[b.dataset.k]); });
  document.querySelectorAll('#lab-loops button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === 'rev' ? rev : (!trace.length && b.dataset.l === sel)); });
}
/** Choose a node while tracing your own loop; refusals say why and change nothing else. */
function traceNode(n) {
  msg = '';
  if (n === 'clear') { trace = []; closed = false; }
  else if (closed) { trace = [n]; closed = false; }
  else if (!trace.length) trace = [n];
  else {
    const last = trace[trace.length - 1];
    if (n === trace[0]) {
      if (trace.length < 3) msg = 'A loop here needs at least three nodes.';
      else if (!branchOf(last, n)) msg = 'No single branch joins ' + NN[last] + ' and ' + NN[n] + '.';
      else closed = true;
    } else if (n === last) msg = 'You are already at ' + NN[n] + '.';
    else if (trace.indexOf(n) >= 0) msg = 'A loop passes through each node only once.';
    else if (!branchOf(last, n)) msg = 'No single branch joins ' + NN[last] + ' and ' + NN[n] + '.';
    else trace.push(n);
  }
  labDraw();
}
/** Set the lab: values o over the defaults, flipped marks fl, and opt.sel / opt.rev / opt.trace. */
function labSet(o, fl, opt) {
  opt = opt || {};
  Object.assign(LAB, LAB_DEF, o);
  flip = Object.assign({ 1: false, 2: false, 3: false, 4: false }, fl || {});
  sel = opt.sel || 'L1'; rev = !!opt.rev; trace = opt.trace || []; closed = !!opt.trace; msg = '';
  labDraw();
}
/** Build the lab: circuit, graph, chips, sliders. */
function lab() {
  mountCircuit('lab-svg', 'lab', { volts: true, nl: true });
  LF = addFlows('lab'); LW = Walker($('lab-walk')); LG = Graph($('lab-graph'));
  setKids($('lab-flip'), [1, 2, 3, 4].map(function (k) { return H('button', { 'data-k': k, 'aria-pressed': 'false' }, ['R', H('sub', {}, [String(k)])]); }));
  setKids($('lab-loops'), Object.keys(LOOPS).map(function (k) { return H('button', { 'data-l': k, 'aria-pressed': 'false' }, [cap(LNAME[k])]); })
    .concat([H('button', { 'data-l': 'rev', 'aria-pressed': 'false' }, ['Reverse direction'])]));
  setKids($('lab-nodes'), ['1', 'A', 'B', 'R'].map(function (k) { return H('button', { 'data-n': k }, [NN[k]]); }).concat([H('button', { 'data-n': 'clear' }, ['Clear'])]));
  ['V', 'R1', 'R2', 'R3', 'R4'].forEach(function (k) { $('lab-' + k).addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); }); });
  $('lab-flip').onclick = function (e) { const b = e.target.closest('button'); if (!b) return; flip[b.dataset.k] = !flip[b.dataset.k]; labDraw(); };
  $('lab-loops').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l === 'rev') rev = !rev; else sel = b.dataset.l;
    trace = []; closed = false; msg = ''; labDraw();
  };
  $('lab-nodes').onclick = function (e) { const b = e.target.closest('button'); if (b) traceNode(b.dataset.n); };
  $('lab-reset').onclick = function () { labSet({}); };
  labDraw();
}

/* ═══ EXPERIMENTS ═══ */
/** R with subscript k. */
function Rk(k) { return ['R', H('sub', {}, [String(k)])]; }
/** Italic v with subscript Rk. */
function vRk(k) { return [H('i', {}, ['v']), H('sub', {}, ['R' + k])]; }
const EXP = [
  { h: '1. Double the source', p: ['Raise the source from 12 V to 24 V. Before you look: what happens to each resistor\'s voltage, and do the loop sums stay at zero?'],
    set: function () { labSet({ V: 24 }, {}, { sel: 'LO' }); },
    a: ['Every voltage doubles: 12, 12, 8 and 4 V. Node A goes to 12 V and node B to 4 V. All three loop sums stay at zero.'] },
  { h: '2. Share the right-hand path equally', p: ['Choose ', Rk(3), ' and ', Rk(4), ' so they get equal voltages while ', vRk(2), ' stays at 6 V. What values work? Set the sliders and check.'],
    set: function () { labSet({ R3: 3, R4: 3 }, {}, { sel: 'L2' }); },
    a: [Rk(3), ' = ', Rk(4), ' with ', Rk(3), ' + ', Rk(4), ' = 6 Ω, so 3 Ω each: ', vRk(3), ' = ', vRk(4), ' = 3 V and ', vRk(2), ' stays 6 V, as loop 2 requires.'] },
  { h: '3. Flip two polarity marks', p: ['Flip the marks on ', Rk(2), ' and ', Rk(3), '. Predict the value each one shows, then check the loop sums.'],
    set: function () { labSet({}, { 2: true, 3: true }, { sel: 'L2' }); },
    a: [vRk(2), ' = −6 V and ', vRk(3), ' = −4 V. The marks changed, the circuit did not, and every loop sum is still zero.'] },
  { h: '4. Trace a loop the other way', p: ['Trace node A → reference → node B → node A. Predict each term and the total. Is this a new independent equation?'],
    set: function () { labSet({}, {}, { trace: ['A', 'R', 'B'] }); },
    a: ['+', vRk(2), ' − ', vRk(4), ' − ', vRk(3), ' = 6 − 2 − 4 = 0. It is loop 2 walked the other way, the same equation times −1, so it adds nothing new.'] }
];
/** Build the experiment cards. */
function experiments() {
  setKids($('exps'), EXP.map(function (x, i) {
    return H('div', { 'class': 'card' }, [H('h4', {}, [x.h]), H('p', {}, x.p),
      H('p', {}, [H('button', { 'class': 'pri', 'data-set': i }, ['Set up in the lab']), ' ', H('button', { 'data-ans': i }, ['Show result'])]),
      H('p', { 'class': 'ans', id: 'ea' + i, hidden: '' }, x.a)]);
  }));
  $('exps').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) { EXP[+b.dataset.set].set(); $('lab').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
    if (b.dataset.ans) $('ea' + b.dataset.ans).hidden = false;
  };
}

/* ═══ START ═══ */
/** Check the drawn default values against the circuit core, then build every part of the page. */
function startLecture() {
  const s = solve(LAB_DEF);
  Object.keys(V0).forEach(function (k) { if (Math.abs(s.V[k] - V0[k]) > ZERO_V) throw new Error('default node voltage ' + k + ' disagrees with the circuit core'); });
  initTheme(); initMotion();
  opening(); slide1(); slide2(); slide3(); slide4(); slide5(); lab(); experiments();
}
