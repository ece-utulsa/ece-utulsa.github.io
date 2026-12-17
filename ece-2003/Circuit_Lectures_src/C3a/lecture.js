/* ═══ C3a KIRCHHOFF'S CURRENT LAW v3.4.0 ═══
   Built to match Doug's approved page C3a_KCL_v3.3.0_approved_mockups.html (15 Dec 2026), with the changes of his approved
   change page C3a_KCL_v3.4.0_approved_change_mockup.html (17 Dec 2026): opening, five slides, lab and
   four experiments on one circuit. The page markup is C3a/body.html; this script draws the circuit, runs each player and
   the lab. Ported from the page's own script with DOM builders in place of HTML strings. One addition, not on the page:
   slide 1's slowed "what if" stage (charge piling up on the node), between the charge balance and dq/dt = 0.
   Contents: CIRCUIT DATA · CIRCUIT DRAWING · OPENING · SLIDE 1 · WHAT IF · SLIDE 2 · SLIDE 3 · SLIDE 4 · SLIDE 5 · LAB ·
   EXPERIMENTS · START
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω, solved by the circuit core through
   core/kcl_kit.js solveLadder (currents in A, node voltages in V against the reference node).
   Sign convention (KCL, as the course writes it): currents entering a node count +, leaving −. Branch arrows as drawn:
   i_s up through the source, i1 left to right, i2, i3 and i4 downward. Colours: green = charge entering the node in focus,
   orange = leaving, purple = the right-hand path. Dot spacing shows current (closer dots, more current); schematic, not to scale. */

/* ═══ CIRCUIT DATA ═══ coordinates are px in the 680×310 circuit viewBox */
const BR = { s: ['R', '1'], 1: ['1', 'A'], 2: ['A', 'R'], 3: ['A', 'B'], 4: ['B', 'R'] };   /* arrow tail → head node of each branch */
const NN = { 1: 'node 1', A: 'node A', B: 'node B', R: 'reference' };
const ARR = { s: { a: [140, 232, 140, 192], l: [152, 216], cls: 'in', n: 's' }, 1: { a: [305, 78, 350, 78], l: [328, 102, 'middle'], cls: 'in', n: '1' },
  2: { a: [440, 78, 440, 116], l: [444, 174], cls: 'out', n: '2' }, 3: { a: [542, 70, 542, 98], l: [532, 90, 'end'], cls: 'pur', n: '3' },
  4: { a: [542, 192, 542, 220], l: [532, 212, 'end'], cls: 'pur', n: '4' } };              /* current arrows: line, label, colour */
const GLOW = { 1: 'M100,134 V60 H170', A: 'M290,60 H560 V80 M420,60 V100', B: 'M560,140 V185', R: 'M100,186 V260 H560 V245 M420,260 V220' };
const GCLS = { 1: 'pur', A: 'blue', B: 'in', R: 'gray' };                                   /* node glow colours */
const BADGES = [[52, 210, '1'], [230, 96, '2'], [386, 160, '3'], [526, 110, '4'], [526, 215, '5']];   /* branch numbers, slide 2 */
const BADGE_R = 14, BADGE_DY = 6;         /* px: branch number disc radius, text baseline drop */
const PATH = { s1: [[100, 260], [100, 60], [340, 60]], a2: [[340, 60], [420, 60], [420, 260], [100, 260]],
  a3: [[340, 60], [560, 60], [560, 260], [100, 260]] };                                      /* dot paths of i1, i2, i3 */
const I0 = { s: 3, 1: 3, 2: 2, 3: 1, 4: 1 };   /* A: currents of the default circuit (checked against solveLadder at start) */
const V0 = { A: 6, B: 2 };                /* V: node voltages of the default circuit (checked at start) */
const NL_A = [360, 44, 'middle'], NL_B = [580, 168, 'start'];   /* px: node A and B labels, [x, y, anchor] */
const SUB_DY = 5, SUB_SIZE = 12;          /* px: subscript drop and size in SVG labels */
const ARROW_W = 2.6;                      /* px, current arrow stroke */
const LAB_DEF = { V: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: the lab's Reset values */
const ZERO_I = 0.005;                     /* A: smaller magnitudes show as 0.00 */

/* ═══ CIRCUIT DRAWING ═══ */
/** SVG text at (x, y) with children, class, anchor and optional id. */
function T(x, y, kids, cls, anchor, id) { return S('text', { x: x, y: y, 'class': cls || 'tl', 'text-anchor': anchor || 'start', id: id || null }, kids); }
/** SVG subscript tspan. */
function sub(s) { return S('tspan', { dy: SUB_DY, 'font-size': SUB_SIZE }, [s]); }
/** Text raised back to the line after a subscript, with optional id. */
function up(s, id) { return S('tspan', { dy: -SUB_DY, id: id || null }, [s]); }
/** Current arrow k (s, 1–4) with label text after "i_k"; flipped arrows point the other way. Ids p-a<k>, p-l<k>. */
function arrow(p, k, label, flip) {
  const A = ARR[k];
  let x1 = A.a[0], y1 = A.a[1], x2 = A.a[2], y2 = A.a[3];
  if (flip) { x1 = A.a[2]; y1 = A.a[3]; x2 = A.a[0]; y2 = A.a[1]; }
  return S('g', { id: p + '-a' + k }, [
    S('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'class': 's-' + A.cls, 'stroke-width': ARROW_W, 'marker-end': 'url(#mk-' + A.cls + ')' }),
    T(A.l[0], A.l[1], [S('tspan', { 'font-style': 'italic' }, ['i']), sub(A.n), up(label)], 'tl f-' + A.cls, A.l[2] || 'start', p + '-l' + k)]);
}
/** The circuit SVG with ids prefixed p; o: nl (node labels shown), nlA/nlB ([x, y, anchor] of the node A / B labels),
    bl (branch numbers), arrows [[k, label, flip]], extra0 (under the wires) / extra (over the dots). */
function circuit(p, o) {
  o = o || {};
  const la = o.nlA || NL_A, lb = o.nlB || NL_B;
  const rl = function (k, x, y, val, anchor) { return T(x, y, ['R', sub(String(k)), up(val, p + '-r' + k)], 'tl', anchor); };
  return S('svg', { viewBox: '0 0 680 310', role: 'img', 'aria-label': o.aria || 'Circuit: 12 V source, R1 2 ohm, R2 3 ohm, R3 4 ohm in series with R4 2 ohm' }, [
    Object.keys(GLOW).map(function (k) { return S('path', { id: p + '-g' + k, d: GLOW[k], 'class': 'glow fade s-' + GCLS[k], opacity: 0 }); }),
    o.extra0 || null,
    S('g', { 'class': 'wire' }, [
      S('path', { d: 'M100,60 V134 M100,186 V260 M100,60 H170 M290,60 H560 M420,60 V100 M420,220 V260 M560,60 V80 M560,140 V185 M560,245 V260 M100,260 H560' }),
      S('polyline', { points: '170,60 180,49 195,71 210,49 225,71 240,49 255,71 270,49 280,60 290,60' }),
      S('polyline', { points: '420,100 409,110 431,125 409,140 431,155 409,170 431,185 409,200 420,210 420,220' }),
      S('polyline', { points: '560,80 551,86 569,96 551,106 569,116 551,126 560,134 560,140' }),
      S('polyline', { points: '560,185 551,191 569,201 551,211 569,221 551,231 560,239 560,245' }),
      S('circle', { cx: 100, cy: 160, r: 26, 'class': 'bgf' })]),
    T(100, 154, ['+'], 'tl', 'middle'), T(100, 176, ['−'], 'tl', 'middle'),
    T(66, 166, ['12 V'], 'tl', 'end', p + '-vl'),
    rl(1, 230, 34, ' = 2 Ω', 'middle'), rl(2, 442, 150, ' = 3 Ω'), rl(3, 580, 114, ' = 4 Ω'), rl(4, 580, 222, ' = 2 Ω'),
    S('circle', { cx: 420, cy: 60, r: 4.5, 'class': 'f-ink' }), S('circle', { cx: 420, cy: 260, r: 4.5, 'class': 'f-ink' }),
    S('g', { id: p + '-nl', 'class': 'fade', opacity: o.nl ? 1 : 0 }, [T(116, 44, ['node 1'], 'tl f-pur'), T(la[0], la[1], ['node A'], 'tl f-blue', la[2]),
      T(lb[0], lb[1], ['node B'], 'tl f-in', lb[2]), T(330, 296, ['reference node'], 'tl f-gray', 'middle')]),
    o.bl ? S('g', { id: p + '-bl', 'class': 'fade', opacity: 0 }, BADGES.map(function (b) {
      return [S('circle', { cx: b[0], cy: b[1], r: BADGE_R, 'class': 'f-acc' }),
        S('text', { x: b[0], y: b[1] + BADGE_DY, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, 'class': 'bgf' }, [b[2]])];
    })) : null,
    S('g', { id: p + '-dots' }),
    o.extra || null,
    S('g', { id: p + '-arrows' }, (o.arrows || []).map(function (a) { return arrow(p, a[0], a[1], a[2]); }))]);
}
/** Mount a circuit into the element id host. */
function mountCircuit(host, p, o) { setKids($(host), [circuit(p, o)]); }
/** Coloured dots for i1 (green), i2 (orange) and i3 (purple), in A. */
function addFlows(p, i1, i2, i3) {
  const L = $(p + '-dots');
  return { f1: ChargeFlow(L, PATH.s1, i1 === undefined ? I0[1] : i1, 'f-in'), f2: ChargeFlow(L, PATH.a2, i2 === undefined ? I0[2] : i2, 'f-out'),
    f3: ChargeFlow(L, PATH.a3, i3 === undefined ? I0[3] : i3, 'f-pur') };
}
/** Italic i with subscript k, as HTML. */
function ik(k) { return [H('i', {}, ['i']), H('sub', {}, [String(k)])]; }
/** R with subscript k, as HTML. */
function Rk(k) { return ['R', H('sub', {}, [String(k)])]; }

/* ═══ OPENING ═══ */
/** Opening player: Ohm 1827, the gap (networks), Kirchhoff 1845, his 1847 result (side-panel row only). */
function opening() {
  Player('op', NOTES[0], CLIPS[0], function (st, rows) {
    vis('op-t1', 1); vis('op-ohm', 1); vis('op-t2', st >= 1); vis('op-net', st >= 1); vis('op-q', st === 1); vis('op-k', st >= 2); rowsUpTo(rows, st);
  });
  $('preBtn').onclick = function () { $('preAns').hidden = false; };
}

/* ═══ SLIDE 1 ═══ the node: px in its 680×300 viewBox, illustrative currents in A */
const S1_I = [3, 2, 4, 1];                /* A: i1, i2 enter; i3, i4 leave */
const S1_PATHS = [[[90, 50], [340, 150]], [[90, 250], [340, 150]], [[340, 150], [590, 50]], [[340, 150], [590, 250]]];
const S1_WHATIF = 3, S1_ZERO = 4, S1_LAW = 5;   /* stage numbers (from 0): the what-if, dq/dt = 0, KCL with numbers */
/** Slide 1 player: why KCL holds. */
function slide1() {
  const L = $('s1-dots');
  const f = S1_PATHS.map(function (p, k) { return ChargeFlow(L, p, S1_I[k], k < 2 ? 'f-in' : 'f-out'); });
  const how = Array.prototype.slice.call($('s1-how').children);
  const wi = WhatIf(f[2]);
  Player('s1', NOTES[1], CLIPS[1], function (st, rows) {
    vis('s1-glow', st === 0); vis('s1-bl', st === 0); f.forEach(function (x) { x.show(st >= 1); }); vis('s1-arr', st >= 1);
    $('s1-leg').style.opacity = st >= 1 ? 1 : 0;
    vis('s1-q', st >= 2);
    if (st === S1_WHATIF) wi.start(); else wi.stop();
    if (st !== S1_WHATIF) { $('s1-qt').textContent = st >= S1_ZERO ? 'dq/dt = 0' : 'charge q(t)'; $('s1-qt').setAttribute('class', 'tl'); }
    $('s1-eq').classList.toggle('hi', st === S1_LAW);
    rowsUpTo(rows, st - 2);
    $('s1-wrow').classList.toggle('dim', st >= S1_ZERO);
    const hi = st === 0 ? 0 : st < S1_LAW ? 1 : 2;
    how.forEach(function (d, k) { d.classList.toggle('on', k === hi); });
  });
}

/* ═══ WHAT IF ═══ slide 1's slowed thought experiment: 1 A more enters than leaves, for 1 µs */
const WI_I = 1;                           /* A, the imbalance: branch 3 carries 3 A instead of 4 */
const WI_I3 = 3;                          /* A, branch 3's current during the thought experiment */
const WI_T = 1e-6;                        /* s, how long the imbalance lasts */
const EPS0 = 8.854e-12;                   /* F/m, permittivity of free space */
const WI_R_SPHERE = 0.01;                 /* m: the junction modelled as a conducting sphere of radius 1 cm (order of magnitude) */
const WI_C = 4 * Math.PI * EPS0 * WI_R_SPHERE;   /* F: C = 4π ε0 r ≈ 1.11 pF */
const WI_Q = WI_I * WI_T;                 /* C: 1 µC */
/* The stage runs on a fraction p (0–1) of its length: the clip's own play position when Voice on is ticked (so the picture
   follows the voice, whatever the clip's length), else the clock over WI_SPAN_S. Cue fractions measured on clip s2_4
   (36.0 s): "In one microsecond" 12.5 s, "Not possible" 31.6 s, "The charge cloud collapses" 33.4 s. */
const WI_SPAN_S = 7;                      /* s: the stage's length without the voice (the player holds a stage 7.5 s) */
const WI_RAMP0_F = 0.35, WI_RAMP1_F = 0.47;   /* fractions: charge piles up from 0 to 1 µC (1 µs shown slowed down) */
const WI_NO_F = 0.88;                     /* fraction: "Not possible" appears */
const WI_COL0_F = 0.93, WI_COL1_F = 0.98; /* fractions: the charge cloud collapses */
const WI_CLOUD_R = 34;                    /* px, cloud radius at 1 µC (schematic) */
const WI_QBOX_W = 140;                    /* px, q box fill width at 1 µC */
const US = 1e6, MV = 1e-6;                /* µs or µC per s or C; MV per V */
/** Clamp x to 0–1. */
function unit(x) { return Math.min(1, Math.max(0, x)); }
/** The what-if animation on the shell's frame; f3 is branch 3's dot stream. */
function WhatIf(f3) {
  const w = { on: false, t0: 0, voiced: false };
  /** Draw the state at fraction p of the stage. */
  w.draw = function (p) {
    const fr = unit((p - WI_RAMP0_F) / (WI_RAMP1_F - WI_RAMP0_F)), c = unit((p - WI_COL0_F) / (WI_COL1_F - WI_COL0_F)), no = p >= WI_NO_F;
    const q = WI_Q * fr, v = q / WI_C;
    $('s1-cloud').setAttribute('r', (WI_CLOUD_R * fr * (1 - c)).toFixed(1));
    $('s1-qf').setAttribute('width', (WI_QBOX_W * fr * (1 - c)).toFixed(1));
    $('s1-qt').textContent = no ? 'Not possible' : 'q = ' + num(q * US, 2) + ' µC';
    $('s1-qt').setAttribute('class', no ? 'tl f-red' : 'tl');
    $('s1-wv').textContent = 't = ' + num(fr * WI_T * US, 2) + ' µs, v = q/C = ' + num(v * MV, 2) + ' MV';
  };
  /** Frame hook (the shell calls place on every frame while motion is on): follow the clip if one plays, else the clock. */
  w.place = function (t) {
    if (!w.on) return;
    if (audio && audio.duration > 0) { w.voiced = true; w.draw(audio.currentTime / audio.duration); }
    else w.draw(w.voiced ? 1 : (t - w.t0) / WI_SPAN_S);
  };
  /** Start the thought experiment: branch 3 drops to 3 A; with motion off, show the end state. */
  w.start = function () {
    if (w.on) return;
    w.on = true; w.voiced = false; w.t0 = performance.now() / 1000;
    f3.set(WI_I3); $('s1-i3').textContent = ' = ' + WI_I3 + ' A'; vis('s1-wi', 1);
    w.draw(motionOn ? 0 : 1);
  };
  /** Leave it: branch 3 back to 4 A, no cloud. */
  w.stop = function () {
    w.on = false;
    f3.set(S1_I[2]); $('s1-i3').textContent = ' = ' + S1_I[2] + ' A'; vis('s1-wi', 0);
    $('s1-cloud').setAttribute('r', 0); $('s1-qf').setAttribute('width', 0);
  };
  flows.push(w);
  return w;
}

/* ═══ SLIDE 2 ═══ */
/** Slide 2 player: nodes, branches and currents. */
function slide2() {
  mountCircuit('s2-svg', 's2', { bl: true, arrows: [['s', ''], ['1', ' = 3 A'], ['2', ' = 2 A'], ['3', ' = 1 A'], ['4', '']] });
  const F = addFlows('s2');
  Player('s2', NOTES[2], CLIPS[2], function (st, rows) {
    ['1', 'A', 'B', 'R'].forEach(function (k) { vis('s2-g' + k, st === 1 || (st === 4 && k === 'A')); });
    vis('s2-nl', st >= 1); vis('s2-bl', st === 2); vis('s2-arrows', st >= 3);
    Object.keys(F).forEach(function (k) { F[k].show(st >= 3); });
    $('s2-tn').textContent = st >= 1 ? '4' : '?'; $('s2-tb').textContent = st >= 2 ? '5' : '?';
    ['1', '2', '3'].forEach(function (k, i) { $('s2-t' + k).textContent = st >= 3 ? ['3 A', '2 A', '1 A'][i] : '?'; });
    rowsUpTo(rows, st === 4 ? 1 : -1);
  });
}

/* ═══ SLIDE 3 ═══ */
/** Slide 3 player: KCL at every node, and why one equation is spare. */
function slide3() {
  mountCircuit('s3-svg', 's3', { nl: true, arrows: [['s', ' = 3 A'], ['1', ' = 3 A'], ['2', ' = 2 A'], ['3', ''], ['4', '']] });
  addFlows('s3');
  Player('s3', NOTES[3], CLIPS[3], function (st, rows) {
    const lit = [null, '1', 'A', 'B', 'R'][st];
    ['1', 'A', 'B', 'R'].forEach(function (k) { vis('s3-g' + k, lit === k || st === 5); });
    setKids($('s3-i4'), st >= 4 ? ['node B: ', ik(4), ' = ', ik(3), ' = 1 A'] : ['node B: ', ik(4), ' = ?']);
    $('s3-l3').lastChild.textContent = st >= 3 ? ' = 1 A' : '';
    $('s3-l4').lastChild.textContent = st >= 4 ? ' = 1 A' : '';
    rowsUpTo(rows, st < 6 ? Math.min(st, 4) : 5, st < 5 ? st : -1);
    if (st === 5) rows.forEach(function (r) { if (+r.dataset.r >= 1 && +r.dataset.r <= 4) r.classList.add('cur'); });
    rows.forEach(function (r) { r.classList.toggle('dim', st === 6 && r.id === 's3-ref'); });
    if (st === 6) rows[5].classList.add('cur');
  });
}

/* ═══ SLIDE 4 ═══ px in the circuit viewBox, as on Doug's change page (block E) */
const S4_SURF = 'M330,30 H664 V178 H500 V86 H330 Z';   /* the closed surface around nodes A and B: i1, i2 and i4 cross it */
const S4_NODE_A = [420, 60], S4_NODE_B = [560, 162];  /* node markers: A at the junction of R1, R2 and R3; B between R3 and R4 */
const NODE_MARK_R = 11, NODE_DOT_R = 4.5;             /* px: node marker ring radius, junction dot radius */
/** Slide 4 player: a negative current, and KCL over a closed surface. */
function slide4() {
  const mark = function (q, cls) { return [S('circle', { cx: q[0], cy: q[1], r: NODE_MARK_R, 'class': cls }), S('circle', { cx: q[0], cy: q[1], r: NODE_DOT_R, 'class': 'f-ink' })]; };
  const surf = S('g', { id: 's4-surf', 'class': 'fade', opacity: 0 }, [
    S('path', { d: S4_SURF, fill: 'var(--c-out)', 'fill-opacity': '.08', 'class': 's-out', 'stroke-width': 2.4, 'stroke-dasharray': '8 6' })]);
  mountCircuit('s4-svg', 's4', { nl: true, nlA: [420, 20, 'middle'], nlB: [590, 168, 'start'], extra0: surf, arrows: [['1', ' = 3 A'], ['3', ' = 1 A'], ['4', ' = 1 A']],
    extra: [S('g', { id: 's4-nodes' }, [mark(S4_NODE_A, 'node-a'), mark(S4_NODE_B, 'node-b')]),
      S('g', { id: 's4-up', 'class': 'fade' }, [arrow('s4u', '2', ' = ?', true)]),
      S('g', { id: 's4-dn', 'class': 'fade', opacity: 0 }, [arrow('s4d', '2', ' = 2 A')])] });
  addFlows('s4');
  Player('s4', NOTES[4], CLIPS[4], function (st, rows) {
    vis('s4-up', st < 2); vis('s4-dn', st >= 2);
    $('s4u-l2').lastChild.textContent = st >= 1 ? ' = −2 A' : ' = ?';
    vis('s4-surf', st >= 2); vis('s4-gA', st < 2);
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
let flip = { s: false, 1: false, 2: false, 3: false, 4: false }, inside = new Set(), LF = null;
/** Currents along the default arrows (A) and node voltages (V), from the circuit core. */
function solve(o) {
  const s = solveLadder({ VS: o.V, R1: o.R1, R2: o.R2, R3: o.R3, R4: o.R4 });
  return { i: { s: s.i.s, 1: s.i['1'], 2: s.i['2'], 3: s.i['3'], 4: s.i['4'] }, V: { A: s.V.A, B: s.V.B } };
}
/** Amperes to 2 decimals, as the page shows them (true minus, no −0.00). */
function fmtA(x) { return num(Math.abs(x) < ZERO_I ? 0 : x, 2); }
/** MathML sign before term n: + (not first) or −. */
function msign(g, n) { return g > 0 ? (n ? M('mo', {}, ['+']) : null) : M('mo', {}, ['−']); }
/** MathML i with branch subscript k. */
function mi(k) { return M('msub', {}, [M('mi', {}, ['i']), k === 's' ? M('mi', {}, ['s']) : M('mn', {}, [k])]); }
/** MathML number term (a negative value in brackets). */
function mval(v) { return v < 0 && fmtA(v) !== '0.00' ? [M('mo', {}, ['(']), M('mo', {}, ['−']), M('mn', {}, [fmtA(-v)]), M('mo', {}, [')'])] : M('mn', {}, [fmtA(v)]); }
/** KCL equation of terms [k, sign] (entering + first): symbols = numbers = sum; split puts "= numbers = sum" on a second
    line (the narrow side panel, as in C3b's lab). */
function kclMath(ts, val, split) {
  const sum = ts.reduce(function (s, t) { return s + t[1] * val(t[0]); }, 0);
  const syms = ts.map(function (t, n) { return [msign(t[1], n), mi(t[0])]; });
  const rest = [M('mo', {}, ['=']), ts.map(function (t, n) { return [msign(t[1], n), mval(val(t[0]))]; }), M('mo', {}, ['=']), M('mn', {}, [fmtA(sum)])];
  return split ? [M('math', {}, [syms]), H('span', { 'class': 'eq2' }, [M('math', {}, rest)])] : M('math', {}, [syms, rest]);
}
/** Redraw the lab from LAB, flip and inside. */
function labDraw() {
  const c = solve(LAB).i;
  ['V', 'R1', 'R2', 'R3', 'R4'].forEach(function (k) { $('lab-' + k).value = LAB[k]; $('lab-' + k + 'o').textContent = LAB[k] + (k === 'V' ? ' V' : ' Ω'); });
  $('lab-vl').textContent = LAB.V + ' V';
  ['1', '2', '3', '4'].forEach(function (k) { $('lab-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  LF.f1.set(c[1]); LF.f2.set(c[2]); LF.f3.set(c[3]);
  const val = function (k) { return (flip[k] ? -1 : 1) * c[k]; };
  setKids($('lab-arrows'), ['s', '1', '2', '3', '4'].map(function (k) { return arrow('lab', k, ' = ' + fmtA(val(k)) + ' A', flip[k]); }));
  ['1', 'A', 'B', 'R'].forEach(function (k) { vis('lab-g' + k, inside.has(k)); });
  const order = function (x, y) { return y[1] - x[1]; };
  setKids($('lab-kcl'), ['1', 'A', 'B', 'R'].map(function (n) {
    const ts = [];
    Object.keys(BR).forEach(function (k) { const a = BR[k][0], b = BR[k][1]; if (a !== n && b !== n) return; ts.push([k, (b === n) !== flip[k] ? 1 : -1]); });
    ts.sort(order);
    return H('div', { 'class': 'kcl' }, [H('b', {}, [NN[n]]), H('br'), kclMath(ts, val, true), ' ', H('span', { 'class': 'ok' }, ['✓'])]);
  }));
  const sEl = $('lab-surf');
  if (!inside.size || inside.size === 4) {
    setKids(sEl, [H('b', {}, ['Closed surface.']), ' ' + (inside.size ? 'All four nodes are inside, so no branch crosses the surface.'
      : 'Pick one or more nodes on the right to put them inside a closed surface.')]);
  } else {
    const ts = [];
    Object.keys(BR).forEach(function (k) { const ia = inside.has(BR[k][0]), ib = inside.has(BR[k][1]); if (ia === ib) return; ts.push([k, ib !== flip[k] ? 1 : -1]); });
    ts.sort(order);
    setKids(sEl, [H('b', {}, ['Closed surface around ' + Array.from(inside).map(function (n) { return NN[n]; }).join(', ') + '.']),
      ' ' + ts.length + ' branch' + (ts.length > 1 ? 'es' : '') + ' cross it.', H('br'), kclMath(ts, val), ' ',
      H('span', { 'class': 'ok' }, ['✓ net current crossing is zero'])]);
  }
  document.querySelectorAll('#lab-flip button').forEach(function (b) { b.setAttribute('aria-pressed', flip[b.dataset.k]); });
  document.querySelectorAll('#lab-in button').forEach(function (b) { b.setAttribute('aria-pressed', inside.has(b.dataset.n)); });
}
/** Set the lab: values o over the defaults, flipped arrows fl, nodes ins inside the surface. */
function labSet(o, fl, ins) {
  Object.assign(LAB, LAB_DEF, o);
  flip = Object.assign({ s: false, 1: false, 2: false, 3: false, 4: false }, fl || {});
  inside = new Set(ins || []);
  labDraw();
}
/** Build the lab: circuit, chips, sliders. */
function lab() {
  mountCircuit('lab-svg', 'lab', { nl: true, arrows: [] });
  LF = addFlows('lab');
  setKids($('lab-flip'), ['s', '1', '2', '3', '4'].map(function (k) { return H('button', { 'data-k': k, 'aria-pressed': 'false' }, [ik(k)]); }));
  setKids($('lab-in'), ['1', 'A', 'B', 'R'].map(function (k) { return H('button', { 'data-n': k, 'aria-pressed': 'false' }, [NN[k]]); }));
  ['V', 'R1', 'R2', 'R3', 'R4'].forEach(function (k) { $('lab-' + k).addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); }); });
  $('lab-flip').onclick = function (e) { const b = e.target.closest('button'); if (!b) return; flip[b.dataset.k] = !flip[b.dataset.k]; labDraw(); };
  $('lab-in').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    const n = b.dataset.n;
    if (inside.has(n)) inside.delete(n); else inside.add(n);
    labDraw();
  };
  $('lab-reset').onclick = function () { labSet({}); };
  labDraw();
}

/* ═══ EXPERIMENTS ═══ */
const EXP = [
  { h: ['1. Raise ', Rk(2)], p: ['Raise ', Rk(2), ' from 3 Ω to 6 Ω. Before you look: which currents go up, which go down, and does KCL still hold at every node?'],
    set: function () { labSet({ R2: 6 }); },
    a: [ik(1), ' falls to 2.4 A and ', ik(2), ' falls to 1.2 A, while ', ik(3), ' = ', ik(4), ' rises to 1.2 A. Every node sum stays at zero.'] },
  { h: ['2. Make ', ik(2), ' equal ', ik(3)], p: ['Choose ', Rk(3), ' and ', Rk(4), ' so that ', ik(2), ' = ', ik(3), '. What must ', Rk(3), ' + ', Rk(4), ' be? Set the sliders and check.'],
    set: function () { labSet({ R3: 2, R4: 1 }); },
    a: [Rk(3), ' + ', Rk(4), ' = 3 Ω, equal to ', Rk(2), '. Set up uses ', Rk(3), ' = 2 Ω and ', Rk(4), ' = 1 Ω: ', ik(2), ' = ', ik(3), ' = 1.71 A.'] },
  { h: ['3. Flip two arrows'], p: ['Flip the arrows for ', ik(2), ' and ', ik(4), '. Predict the sign each one shows, then check the KCL sums.'],
    set: function () { labSet({}, { 2: true, 4: true }); },
    a: [ik(2), ' = −2 A and ', ik(4), ' = −1 A. The arrows changed, the currents did not, and every sum is still zero.'] },
  { h: ['4. Surface around A, B and the reference'], p: ['Put nodes A, B and the reference inside a closed surface. Which branches cross it, and what do their currents add to?'],
    set: function () { labSet({}, {}, ['A', 'B', 'R']); },
    a: ['Only ', Rk(1), ' and the source cross it: ', ik(1), ' enters and ', ik('s'), ' leaves, so ', ik(1), ' − ', ik('s'), ' = 3 − 3 = 0.'] }
];
/** Build the experiment cards. */
function experiments() {
  setKids($('exps'), EXP.map(function (x, i) {
    return H('div', { 'class': 'card' }, [H('h4', {}, x.h), H('p', {}, x.p),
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
  Object.keys(I0).forEach(function (k) { if (Math.abs(s.i[k] - I0[k]) > ZERO_I) throw new Error('default current ' + k + ' disagrees with the circuit core'); });
  Object.keys(V0).forEach(function (k) { if (Math.abs(s.V[k] - V0[k]) > ZERO_V) throw new Error('default node voltage ' + k + ' disagrees with the circuit core'); });
  initTheme(); initMotion();
  opening(); slide1(); slide2(); slide3(); slide4(); slide5(); lab(); experiments();
}
