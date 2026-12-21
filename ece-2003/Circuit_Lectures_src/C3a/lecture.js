/* C3a KIRCHHOFF'S CURRENT LAW v3.5.0 (C3a/lecture.js)
   The page of Doug's approved C3a_KCL_v3.3.0_approved_mockups.html with the changes of his approved change page
   C3a_KCL_v3.4.0_approved_change_mockup.html (17 Dec 2026) and the v3.5.0 fix pass (briefing 2026-12-21, gate
   findings): opening, four teaching slides, a Your-turn problem, the summary with a checked exit ticket, the lab and
   four experiments, all on one circuit. The page markup is C3a/body.html; this script draws the circuit, runs each
   player, the what-if stage, the lab and the experiments. Built on shell v05 and core/v2 (circuit core, ladder circuit).
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω, solved by the circuit core through
   solveLadder (currents in A, node voltages in V against the reference node).
   Sign convention (KCL, as the course writes it): currents entering a node count +, leaving −. Branch arrows as drawn:
   i_s up through the source, i1 left to right, i2, i3 and i4 downward (slide 4 draws i2 up on purpose).
   Colours, one meaning each (key on the page): green = current entering the node in focus, orange = leaving it, purple =
   the right-hand path (R3, R4), blue = the node or closed surface in focus, grey = the reference node or a step set
   aside, red = impossible. Dot spacing shows current (closer dots, more current); schematic, not to scale. */

// ── CIRCUIT DATA ─────────────────────────────────────────────────────────────────────────────────
/* Coordinates are px in the 680×310 circuit viewBox. */
const BR = { s: ['R', '1'], 1: ['1', 'A'], 2: ['A', 'R'], 3: ['A', 'B'], 4: ['B', 'R'] };   /* arrow tail → head node of each branch */
const NODES = ['1', 'A', 'B', 'R'];
const BRANCHES = ['s', '1', '2', '3', '4'];
const NN = { 1: 'node 1', A: 'node A', B: 'node B', R: 'reference node' };
const ARR = { s: { a: [140, 232, 140, 192], l: [152, 216], cls: 'in' }, 1: { a: [305, 78, 350, 78], l: [328, 102, 'middle'], cls: 'in' },
  2: { a: [440, 78, 440, 116], l: [444, 174], cls: 'out' }, 3: { a: [542, 70, 542, 98], l: [584, 92], cls: 'pur' },
  4: { a: [542, 192, 542, 220], l: [532, 212, 'end'], cls: 'pur' } };                       /* current arrows: line, label, colour */
const ARROW_W = 2.6;                      /* px, current arrow stroke */
const GLOW = { 1: 'M100,134 V60 H170', A: 'M290,60 H560 V80 M420,60 V100', B: 'M560,140 V185', R: 'M100,186 V260 H560 V245 M420,260 V220' };
const GCLS = { 1: 'blue', A: 'blue', B: 'blue', R: 'gray' };                               /* node glow: in focus blue, reference grey */
const NL = { 1: [116, 44, 'start'], A: [360, 44, 'middle'], B: [580, 168, 'start'], R: [330, 296, 'middle'] };   /* node labels [x, y, anchor] */
const BADGES = [[52, 210, '1'], [230, 96, '2'], [386, 160, '3'], [526, 110, '4'], [526, 215, '5']];   /* branch numbers, slide 2 */
const BADGE_R = 14, BADGE_DY = 6, BADGE_FONT = 16;   /* px: branch number disc radius, text baseline drop, font size */
const SRC_MARK = { plus: [100, 154], minus: [100, 176], val: [66, 166] };                  /* px: source + and − marks, value label */
const I0 = { s: 3, 1: 3, 2: 2, 3: 1, 4: 1 };   /* A: currents of the default circuit (checked against solveLadder at start) */
const V0 = { A: 6, B: 2 };                /* V: node voltages of the default circuit (checked at start) */
const LAB_DEF = { V: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: the lab's Reset values */
// ── END CIRCUIT DATA ─────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT DRAWING ──────────────────────────────────────────────────────────────────────────────
/** Current arrow k of circuit p with label text after "i_k", reversed if flip. */
function arrow(p, k, label, flip) {
  const A = ARR[k], a = flip ? [A.a[2], A.a[3], A.a[0], A.a[1]] : A.a;
  return S('g', { id: p + '-a' + k }, [
    S('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3], 'class': 's-' + A.cls, 'stroke-width': ARROW_W, 'marker-end': 'url(#mk-' + A.cls + ')' }),
    svgT(A.l[0], A.l[1], svgSym('i', k, label), 'tl f-' + A.cls, A.l[2] || 'start', p + '-l' + k)]);
}
/** The circuit SVG with ids prefixed p; o: nl (node labels shown), nlA / nlB (node A / B label [x, y, anchor]), bl (branch
    numbers), arrows [[k, label, flip]], extra0 (under the wires), extra (over the dots), aria (accessible name). */
function circuit(p, o) {
  o = o || {};
  const nl = Object.assign({}, NL, o.nlA ? { A: o.nlA } : {}, o.nlB ? { B: o.nlB } : {});
  return S('svg', { viewBox: LADDER_VIEW, role: 'img', 'aria-label': o.aria || LADDER_ARIA, id: p + '-svgel' }, [
    NODES.map(function (k) { return S('path', { id: p + '-g' + k, d: GLOW[k], 'class': 'glow fade s-' + GCLS[k], opacity: 0 }); }),
    o.extra0 || null,
    ladderBody(p, LAB_DEF),
    S('g', { id: p + '-dots' }),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl', 'middle'), svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl', 'middle'),
    svgT(SRC_MARK.val[0], SRC_MARK.val[1], ['12 V'], 'tl', 'end', p + '-vl'),
    S('g', { id: p + '-nl', 'class': 'fade', opacity: o.nl ? 1 : 0 }, NODES.map(function (k) {
      return svgT(nl[k][0], nl[k][1], [NN[k]], 'tl ' + (k === 'R' ? 'f-gray' : 'f-blue'), nl[k][2]);
    })),
    o.bl ? S('g', { id: p + '-bl', 'class': 'fade', opacity: 0 }, BADGES.map(function (b) {
      return [S('circle', { cx: b[0], cy: b[1], r: BADGE_R, 'class': 'f-acc' }),
        S('text', { x: b[0], y: b[1] + BADGE_DY, 'text-anchor': 'middle', 'font-size': BADGE_FONT, 'font-weight': 700, 'class': 'bgf' }, [b[2]])];
    })) : null,
    o.extra || null,
    S('g', { id: p + '-arrows' }, (o.arrows || []).map(function (a) { return arrow(p, a[0], a[1], a[2]); }))]);
}
/** Coloured dots for i1 (green), i2 (orange) and i3 (purple), in A (defaults: the circuit's currents). */
function addFlows(p, i) {
  const L = $(p + '-dots'), c = i || I0;
  return { 1: Flow(L, LADDER_PATH.s1, c[1], DOT_STYLE.colour, 'f-in'), 2: Flow(L, LADDER_PATH.a2, c[2], DOT_STYLE.colour, 'f-out'),
    3: Flow(L, LADDER_PATH.a3, c[3], DOT_STYLE.colour, 'f-pur') };
}
/** Show or hide each of a flow set's dot streams. */
function showFlows(F, on) { Object.keys(F).forEach(function (k) { F[k].show(on); }); }
/** Italic i with subscript k, as HTML. */
function ik(k) { return hSym('i', k); }
// ── END CIRCUIT DRAWING ──────────────────────────────────────────────────────────────────────────

// ── OPENING ──────────────────────────────────────────────────────────────────────────────────────
const OP_GAP = 1, OP_KIRCHHOFF = 2;       /* stages (from 0): the gap (networks), Kirchhoff 1845 */
/** Opening player: Ohm 1827, the gap (networks), Kirchhoff 1845, his 1847 result (side-panel row only). */
function opening() {
  Player('op', NOTES[0], CLIPS[0], function (st, rows) {
    vis('op-t2', st >= OP_GAP); vis('op-net', st >= OP_GAP); vis('op-q', st === OP_GAP); vis('op-k', st >= OP_KIRCHHOFF); rowsUpTo(rows, st);
  });
  $('preBtn').onclick = function () { $('preAns').hidden = false; };
}
// ── END OPENING ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 1 ──────────────────────────────────────────────────────────────────────────────────────
/* The node: px in its 680×300 viewBox, illustrative currents in A. */
const S1_I = [3, 2, 4, 1];                /* A: i1, i2 enter; i3, i4 leave */
const S1_PATHS = [[[90, 50], [340, 150]], [[90, 250], [340, 150]], [[340, 150], [590, 50]], [[340, 150], [590, 250]]];
const S1_FLOW = 1, S1_BALANCE = 2, S1_WHATIF = 3, S1_ZERO = 4, S1_LAW = 5;   /* stages (from 0) */
const S1_ROW0 = 2;                        /* stage at which the first derivation row appears */
/** Slide 1 player: why KCL holds. */
function slide1() {
  const L = $('s1-dots');
  const f = S1_PATHS.map(function (p, k) { return Flow(L, p, S1_I[k], DOT_STYLE.colour, k < 2 ? 'f-in' : 'f-out'); });
  const how = Array.prototype.slice.call($('s1-how').children), qt = $('s1-qt'), eq = $('s1-eq'), leg = $('s1-leg'), wrow = $('s1-wrow');
  const wi = WhatIf(f[2]);
  wi.player = Player('s1', NOTES[1], CLIPS[1], function (st, rows) {
    vis('s1-glow', st === 0); vis('s1-bl', st === 0); f.forEach(function (x) { x.show(st >= S1_FLOW); }); vis('s1-arr', st >= S1_FLOW);
    leg.classList.toggle('gone0', st < S1_FLOW);
    vis('s1-q', st >= S1_BALANCE);
    if (st === S1_WHATIF) wi.start(); else wi.stop();
    if (st !== S1_WHATIF) { qt.textContent = st >= S1_ZERO ? 'dq/dt = 0' : 'charge q(t)'; qt.setAttribute('class', 'tl'); }
    eq.classList.toggle('hi', st === S1_LAW);
    rowsUpTo(rows, st - S1_ROW0);
    wrow.classList.toggle('dim', st >= S1_ZERO);
    const hi = st === 0 ? 0 : st < S1_LAW ? 1 : 2;
    how.forEach(function (d, k) { d.classList.toggle('on', k === hi); });
  });
}
// ── END SLIDE 1 ──────────────────────────────────────────────────────────────────────────────────

// ── WHAT IF ──────────────────────────────────────────────────────────────────────────────────────
/* Slide 1's slowed thought experiment: 1 A more enters than leaves, for 1 µs. Order-of-magnitude values are shown to one
   significant figure with ≈ (briefing rule): C = 4π ε0 r ≈ 1.11 pF is shown as ≈ 1 pF, and v = q/C with C ≈ 1 pF. */
const WI_I = 1;                           /* A, the imbalance: branch 3 carries 3 A instead of 4 */
const WI_I3 = 3;                          /* A, branch 3's current during the thought experiment */
const WI_T = 1e-6;                        /* s, how long the imbalance lasts */
const EPS0 = 8.854e-12;                   /* F/m, permittivity of free space */
const WI_R_SPHERE = 0.01;                 /* m: the junction modelled as a conducting sphere of radius 1 cm (order of magnitude) */
const WI_C = 4 * Math.PI * EPS0 * WI_R_SPHERE;   /* F: C = 4π ε0 r ≈ 1.11 pF */
const WI_C_SHOWN = Number(WI_C.toPrecision(1));  /* F: C to one significant figure, ≈ 1 pF */
const WI_Q = WI_I * WI_T;                 /* C: 1 µC */
/* The stage runs on a fraction p (0–1) of its length: slide 1's own clip's play position while it speaks (so the picture
   follows the voice), else the clock over WI_SPAN_S. Cue fractions from the voice's word timings for clip s2_4 (v3.5.0
   recording, 46.3 s): "microsecond" 12.8 s, "piles up" 15.4 s, "Not possible" 30.2 s, "back into balance" 35.3 s,
   "back out along the branches" 43.8 s. */
const WI_SPAN_S = 7;                      /* s: the stage's length without the voice (the player holds a stage 7.5 s) */
const WI_RAMP0_F = 0.27, WI_RAMP1_F = 0.34;   /* fractions: charge piles up from 0 to 1 µC (1 µs shown slowed down) */
const WI_NO_F = 0.65;                     /* fraction: "Not possible" appears */
const WI_COL0_F = 0.76, WI_COL1_F = 0.95; /* fractions: the potential drives the charge back out along the branches */
const WI_STILL_F = WI_NO_F;               /* fraction shown with motion off: the full cloud and "Not possible" */
const WI_CLOUD_R = 34;                    /* px, cloud radius at 1 µC (schematic) */
const WI_QBOX_W = 140;                    /* px, q box fill width at 1 µC */
const US = 1e6, MV = 1e-6;                /* µs or µC per s or C; MV per V */
/** Clamp x to 0–1. */
function unit(x) { return Math.min(1, Math.max(0, x)); }
/** One significant figure with true minus ("0.5", "1"); 0 shows as "0". */
function sig1(x) { return x === 0 ? '0' : num(Number(x.toPrecision(1)), Math.max(0, -Math.floor(Math.log10(Math.abs(Number(x.toPrecision(1))))))); }
/** The what-if animation, moved by the shell's frame; f3 is branch 3's dot stream. Its player is set by slide1(). */
function WhatIf(f3) {
  const cloud = $('s1-cloud'), qf = $('s1-qf'), qt = $('s1-qt'), wv = $('s1-wv'), i3 = $('s1-i3');
  const w = { on: false, t0: 0, voiced: false, player: null };
  /** Draw the state at fraction p of the stage. */
  w.draw = function (p) {
    const fr = unit((p - WI_RAMP0_F) / (WI_RAMP1_F - WI_RAMP0_F)), c = unit((p - WI_COL0_F) / (WI_COL1_F - WI_COL0_F)), no = p >= WI_NO_F;
    const q = WI_Q * fr * (1 - c), v = q / WI_C_SHOWN;
    cloud.setAttribute('r', (WI_CLOUD_R * fr * (1 - c)).toFixed(1));
    qf.setAttribute('width', (WI_QBOX_W * fr * (1 - c)).toFixed(1));
    qt.textContent = no ? 'Not possible' : 'q = ' + num(q * US, 2) + ' µC';
    qt.setAttribute('class', no ? 'tl f-red' : 'tl');
    wv.textContent = 't = ' + num(fr * WI_T * US, 2) + ' µs, v = q/C ≈ ' + sig1(v * MV) + ' MV';
  };
  /** Frame hook: follow this slide's own clip while it plays, else the clock. */
  w.place = function (t) {
    if (!w.on) return;
    const f = w.player ? w.player.clipFrac() : null;
    if (f !== null) { w.voiced = true; w.draw(f); } else w.draw(w.voiced ? 1 : Math.max(0, t - w.t0) / WI_SPAN_S);
  };
  /** Freeze dots pressed: show the still picture, or go on from the clock. */
  w.motion = function () { if (w.on) { w.t0 = performance.now() / 1000; w.draw(motionOn ? 0 : WI_STILL_F); } };
  /** Start the thought experiment: branch 3 drops to 3 A; with motion off, show the full cloud and "Not possible". */
  w.start = function () {
    if (w.on) return;
    w.on = true; w.voiced = false; w.t0 = performance.now() / 1000;
    f3.set(WI_I3); i3.textContent = ' = ' + WI_I3 + ' A'; vis('s1-wi', 1);
    w.draw(motionOn ? 0 : WI_STILL_F);
  };
  /** Leave it: branch 3 back to 4 A, no cloud. */
  w.stop = function () {
    if (!w.on) return;
    w.on = false;
    f3.set(S1_I[2]); i3.textContent = ' = ' + S1_I[2] + ' A'; vis('s1-wi', 0);
    cloud.setAttribute('r', 0); qf.setAttribute('width', 0);
  };
  tickers.push(w);
  return w;
}
// ── END WHAT IF ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 2 ──────────────────────────────────────────────────────────────────────────────────────
const S2_NODES = 1, S2_BRANCHES = 2, S2_CURRENTS = 3, S2_KCL_A = 4;   /* stages (from 0) */
/** Slide 2 player: nodes, branches and currents. */
function slide2() {
  mountCircuit('s2-svg', circuit, 's2', { bl: true, arrows: [['s', ''], ['1', ' = 3 A'], ['2', ' = 2 A'], ['3', ' = 1 A'], ['4', '']] });
  const F = addFlows('s2'), tn = $('s2-tn'), tb = $('s2-tb'), tk = ['1', '2', '3'].map(function (k) { return $('s2-t' + k); });
  Player('s2', NOTES[2], CLIPS[2], function (st, rows) {
    NODES.forEach(function (k) { vis('s2-g' + k, st === S2_NODES || (st === S2_KCL_A && k === 'A')); });
    vis('s2-nl', st >= S2_NODES); vis('s2-bl', st === S2_BRANCHES); vis('s2-arrows', st >= S2_CURRENTS);
    showFlows(F, st >= S2_CURRENTS);
    tn.textContent = st >= S2_NODES ? '4' : '?'; tb.textContent = st >= S2_BRANCHES ? '5' : '?';
    tk.forEach(function (e, i) { e.textContent = st >= S2_CURRENTS ? I0[i + 1] + ' A' : '?'; });
    rowsUpTo(rows, st === S2_KCL_A ? 1 : -1);
  });
}
// ── END SLIDE 2 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 3 ──────────────────────────────────────────────────────────────────────────────────────
const S3_LIT = [null, '1', 'A', 'B', 'R'];   /* node in focus at stages 0–4 */
const S3_NODE_B = 3, S3_REF = 4, S3_ALL = 5, S3_DROP = 6;   /* stages (from 0) */
const S3_ROW_SUM = 5;                     /* side-panel row of 0 = 0 */
/** Slide 3 player: KCL at every node, and why one equation is spare. */
function slide3() {
  mountCircuit('s3-svg', circuit, 's3', { nl: true, arrows: [['s', ' = 3 A'], ['1', ' = 3 A'], ['2', ' = 2 A'], ['3', ''], ['4', '']] });
  addFlows('s3');
  const i4 = $('s3-i4'), l3 = $('s3-l3').lastChild, l4 = $('s3-l4').lastChild, ref = $('s3-ref');
  Player('s3', NOTES[3], CLIPS[3], function (st, rows) {
    NODES.forEach(function (k) { vis('s3-g' + k, S3_LIT[st] === k || st === S3_ALL); });
    setKids(i4, st >= S3_REF ? ['node B: ', ik(4), ' = ', ik(3), ' = 1 A'] : ['node B: ', ik(4), ' = ?']);
    l3.textContent = st >= S3_NODE_B ? ' = 1 A' : '';
    l4.textContent = st >= S3_REF ? ' = 1 A' : '';
    rowsUpTo(rows, st < S3_DROP ? Math.min(st, S3_REF) : S3_ROW_SUM, st < S3_ALL ? st : -1);
    if (st === S3_ALL) rows.forEach(function (r) { if (+r.dataset.r >= 1 && +r.dataset.r <= S3_REF) r.classList.add('cur'); });
    ref.classList.toggle('dim', st === S3_DROP);
    if (st === S3_DROP) rows[S3_ROW_SUM].classList.add('cur');
  });
}
// ── END SLIDE 3 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 4 ──────────────────────────────────────────────────────────────────────────────────────
/* px in the circuit viewBox. The closed surface encloses nodes A and B and crosses the wires of R1, R2 and R4 only; it
   keeps clear of every label (Visual finding VIS-C3A-007). */
const S4_SURF = 'M372,30 H664 V180 H528 V100 H372 Z';
const S4_NODE_A = [420, 60], S4_NODE_B = [560, 162];  /* node markers: A at the junction of R1, R2 and R3; B between R3 and R4 */
const NODE_MARK_R = 11;                               /* px: node marker ring radius */
const S4_SOLVED = 1, S4_SURFACE = 2;                  /* stages (from 0) */
/** Slide 4 player: a negative current (i2 drawn up and kept up), and KCL over a closed surface. */
function slide4() {
  const mark = function (q) { return [S('circle', { cx: q[0], cy: q[1], r: NODE_MARK_R, 'class': 'node-a' }), S('circle', { cx: q[0], cy: q[1], r: JUNCTION_R, 'class': 'f-ink' })]; };
  const surf = S('g', { id: 's4-surf', 'class': 'fade', opacity: 0 }, [
    S('path', { d: S4_SURF, 'class': 'surf s-blue', 'stroke-width': 2.4, 'stroke-dasharray': '8 6' })]);
  mountCircuit('s4-svg', circuit, 's4', { nl: true, nlA: [420, 20, 'middle'], nlB: [590, 168, 'start'], extra0: surf,
    arrows: [['1', ' = 3 A'], ['2', ' = ?', true], ['3', ' = 1 A'], ['4', ' = 1 A']],
    extra: [S('g', { id: 's4-nodes' }, [mark(S4_NODE_A), mark(S4_NODE_B)])] });
  addFlows('s4');
  const l2 = $('s4-l2').lastChild;
  Player('s4', NOTES[4], CLIPS[4], function (st, rows) {
    l2.textContent = st >= S4_SOLVED ? ' = −2 A' : ' = ?';
    vis('s4-surf', st >= S4_SURFACE); vis('s4-gA', st < S4_SURFACE);
    rowsUpTo(rows, st);
  });
}
// ── END SLIDE 4 ──────────────────────────────────────────────────────────────────────────────────

// ── YOUR TURN AND SUMMARY ────────────────────────────────────────────────────────────────────────
/* Your turn (KCL only): new values on the lecture circuit, v_s = 7 V, R1 = 2 Ω, R2 = 2 Ω, R3 = 4 Ω, R4 = 2 Ω. Given
   i2 = 1.5 A and i3 = 0.5 A (arrows as on slide 3), KCL gives i_s = i1 = i2 + i3 = 2 A, i4 = i3 = 0.5 A, and the
   closed surface around nodes A and B (entering +) i1 − i2 − i4 = 0 A. Checked against the circuit core at start. */
const YT = { V: 7, R1: 2, R2: 2, R3: 4, R4: 2 };          /* V, Ω */
const YT_GIVEN = { 2: 1.5, 3: 0.5 };                      /* A */
const YT_ANS = { s: 2, 1: 2, 4: 0.5, surf: 0 };          /* A */
const YT_TOL = 0.01;                                      /* A, the tolerance of a right answer */
/** The Your-turn problem. */
function yourTurnKCL() {
  yourTurn('yt', { tol: YT_TOL, done: 'All four right. KCL alone found them: no resistor values were needed.',
    fields: [{ k: 's', name: 'i_s', label: [ik('s'), ' ='], ans: YT_ANS.s, unit: 'A' },
      { k: '1', name: 'i1', label: [ik(1), ' ='], ans: YT_ANS[1], unit: 'A' },
      { k: '4', name: 'i4', label: [ik(4), ' ='], ans: YT_ANS[4], unit: 'A' },
      { k: 'surf', name: 'surface sum', label: ['Sum entering the surface ='], ans: YT_ANS.surf, unit: 'A' }],
    wrong: [{ k: '1', val: 1, msg: 'Sign error: you subtracted i3. At node A, i1 enters and both i2 and i3 leave, so i1 − i2 − i3 = 0 gives i1 = i2 + i3 (slide 3).' },
      { k: 's', val: -2, msg: 'Sign error: i_s enters node 1 and i1 leaves it, so i_s − i1 = 0 and i_s = i1, positive (slide 3).' },
      { k: '4', val: -0.5, msg: 'Sign error: at node B, i3 enters and i4 leaves, so i3 − i4 = 0 and i4 = +i3 (slide 3).' },
      { k: 'surf', val: 4, msg: 'Sign error: only i1 enters the surface; i2 and i4 leave it and count −. The sum is i1 − i2 − i4 (slide 4).' },
      { k: 'surf', val: 3, msg: 'Sign error: i2 leaves the surface, so it counts −, and i3 does not cross it at all (slide 4).' }],
    hint: function (k) { return k === 'surf' ? 'List the branches that cross the surface around A and B: R1, R2 and R4. Entering +, leaving − (slide 4).' : 'Write KCL at the node where this current meets a known one, entering +, leaving − (slide 3).'; },
    solution: [H('p', {}, ['Node A: ', ik(1), ' − ', ik(2), ' − ', ik(3), ' = 0, so ', ik(1), ' = 1.5 + 0.5 = 2 A.']),
      H('p', {}, ['Node 1: ', ik('s'), ' − ', ik(1), ' = 0, so ', ik('s'), ' = 2 A. Node B: ', ik(3), ' − ', ik(4), ' = 0, so ', ik(4), ' = 0.5 A.']),
      H('p', {}, ['Surface around A and B: ', ik(1), ' − ', ik(2), ' − ', ik(4), ' = 2 − 1.5 − 0.5 = 0 A.'])] });
}
/** Slide 5 player: summary, and the checked exit ticket. */
function slide5() { summaryPlayer('s5', NOTES[5], CLIPS[5], '#slide-5 .sum'); exitTicket('s5-ticket'); }
// ── END YOUR TURN AND SUMMARY ────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
const LAB = Object.assign({}, LAB_DEF);
const UNIT = { V: ' V', R1: ' Ω', R2: ' Ω', R3: ' Ω', R4: ' Ω' }, UNIT_WORD = { V: ' volts', R1: ' ohms', R2: ' ohms', R3: ' ohms', R4: ' ohms' };
const LAB_ROUND = 100;                    /* per A: lab currents are rounded once to 0.01 A */
let flip = { s: false, 1: false, 2: false, 3: false, 4: false }, inside = new Set(), LF = null;
/** Lab currents along the default arrows (A), rounded so every KCL row balances exactly as shown: i2 and i3 are rounded
    once to 0.01 A, then i4 = i3 (series) and i1 = i_s = i2 + i3 (KCL at node A). So i2, i3 and i4 are within 0.005 A of
    the exact value, and i_s and i1 within 0.01 A (disclosed under the rows). Rounding the branches, not i_s, keeps equal
    branch currents equal on screen (Experiment 2). exact: unrounded. */
function labCurrents(o) {
  const c = solveLadder(o).i, r2 = Math.round(c[2] * LAB_ROUND) / LAB_ROUND, r3 = Math.round(c[3] * LAB_ROUND) / LAB_ROUND;
  const rs = Math.round((r2 + r3) * LAB_ROUND) / LAB_ROUND;
  return { s: rs, 1: rs, 2: r2, 3: r3, 4: r3, exact: c };
}
/** MathML sign before term n: + (not first) or −. */
function msign(g, n) { return g > 0 ? (n ? M('mo', {}, ['+']) : null) : M('mo', {}, ['−']); }
/** MathML i with branch subscript k. */
function mi(k) { return M('msub', {}, [M('mi', {}, ['i']), k === 's' ? M('mi', {}, ['s']) : M('mn', {}, [k])]); }
/** MathML number term (a negative value in brackets). */
function mval(v) { return v < 0 && fmtA(v) !== '0.00' ? [M('mo', {}, ['(']), M('mo', {}, ['−']), M('mn', {}, [fmtA(-v)]), M('mo', {}, [')'])] : M('mn', {}, [fmtA(v)]); }
/** KCL equation of terms [k, sign] (entering + first): symbols = numbers = sum; split puts "= numbers = sum" on a second
    line (the narrow side panel). */
function kclMath(ts, val, split) {
  const sum = ts.reduce(function (s, t) { return s + t[1] * val(t[0]); }, 0);
  const syms = ts.map(function (t, n) { return [msign(t[1], n), mi(t[0])]; });
  const rest = [M('mo', {}, ['=']), ts.map(function (t, n) { return [msign(t[1], n), mval(val(t[0]))]; }), M('mo', {}, ['=']), M('mn', {}, [fmtA(sum)])];
  return split ? [M('math', {}, [syms]), H('span', { 'class': 'eq2' }, [M('math', {}, rest)])] : M('math', {}, [syms, rest]);
}
/** KCL terms [k, sign], entering first: test(tail, head) gives +1 for a branch whose arrow enters, −1 leaves, 0 neither. */
function kclTerms(test) {
  const ts = [];
  BRANCHES.forEach(function (k) { const g = test(BR[k][0], BR[k][1]); if (g) ts.push([k, flip[k] ? -g : g]); });
  return ts.sort(function (x, y) { return y[1] - x[1]; });
}
/** Redraw the lab from LAB, flip and inside. */
function labDraw() {
  const c = labCurrents(LAB);
  Object.keys(UNIT).forEach(function (k) {
    const s = $('lab-' + k); s.value = LAB[k]; s.setAttribute('aria-valuetext', LAB[k] + UNIT_WORD[k]);
    $('lab-' + k + 'o').textContent = LAB[k] + UNIT[k];
  });
  $('lab-vl').textContent = LAB.V + ' V';
  [1, 2, 3, 4].forEach(function (k) { $('lab-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  $('lab-svgel').setAttribute('aria-label', 'Lab circuit: source ' + LAB.V + ' V, R1 ' + LAB.R1 + ' ohm, R2 ' + LAB.R2 + ' ohm, R3 ' + LAB.R3
    + ' ohm, R4 ' + LAB.R4 + ' ohm; i1 ' + fmtA(c[1]) + ' A, i2 ' + fmtA(c[2]) + ' A, i3 ' + fmtA(c[3]) + ' A');
  LF[1].set(c.exact[1]); LF[2].set(c.exact[2]); LF[3].set(c.exact[3]);
  const val = function (k) { return (flip[k] ? -1 : 1) * c[k]; };
  setKids($('lab-arrows'), BRANCHES.map(function (k) { return arrow('lab', k, ' = ' + fmtA(val(k)) + ' A', flip[k]); }));
  NODES.forEach(function (k) { vis('lab-g' + k, inside.has(k)); });
  setKids($('lab-kcl'), NODES.map(function (n) {
    const ts = kclTerms(function (a, b) { return b === n ? 1 : a === n ? -1 : 0; });
    return H('div', { 'class': 'kcl' }, [H('b', {}, [NN[n]]), H('br'), kclMath(ts, val, true), ' ', H('span', { 'class': 'ok' }, ['✓ sums to zero'])]);
  }));
  const sEl = $('lab-surf');
  if (!inside.size || inside.size === NODES.length) {
    setKids(sEl, [H('b', {}, ['Closed surface.']), ' ' + (inside.size ? 'All four nodes are inside, so no branch crosses the surface.'
      : 'Pick one or more nodes on the right to put them inside a closed surface.')]);
  } else {
    const ts = kclTerms(function (a, b) { const ia = inside.has(a), ib = inside.has(b); return ia === ib ? 0 : ib ? 1 : -1; });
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
  mountCircuit('lab-svg', circuit, 'lab', { nl: true, arrows: [] });
  LF = addFlows('lab');
  setKids($('lab-flip'), BRANCHES.map(function (k) { return H('button', { 'data-k': k, 'aria-pressed': 'false', 'aria-label': 'Flip the arrow of i sub ' + k }, [ik(k)]); }));
  setKids($('lab-in'), NODES.map(function (k) { return H('button', { 'data-n': k, 'aria-pressed': 'false' }, [NN[k]]); }));
  Object.keys(UNIT).forEach(function (k) { $('lab-' + k).addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); }); });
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
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── EXPERIMENTS ──────────────────────────────────────────────────────────────────────────────────
/* Each prediction can be made with KCL alone from what the card gives (PPR-C3A-015). Values from the circuit core:
   R2 = 6 Ω gives i1 = 2.4 A, i2 = 1.2 A, i3 = i4 = 1.2 A; R3 = 2 Ω, R4 = 1 Ω gives i1 = 3.43 A, i2 = i3 = 1.71 A. */
const EXP = [
  { h: ['1. Raise ', hR(2)], p: ['Raise ', hR(2), ' from 3 Ω to 6 Ω. The lab then shows ', ik(1), ' = 2.4 A and ', ik(2), ' = 1.2 A. Before you look: what must ', ik(3), ' and ', ik(4), ' be?'],
    set: function () { labSet({ R2: 6 }); },
    a: ['KCL at node A: ', ik(3), ' = ', ik(1), ' − ', ik(2), ' = 2.4 − 1.2 = 1.2 A, and at node B ', ik(4), ' = ', ik(3), ' = 1.2 A. Every node sum stays at zero.'] },
  { h: ['2. Equal split at node A'], p: ['Set ', hR(3), ' = 2 Ω and ', hR(4), ' = 1 Ω. Now ', ik(1), ' ≈ 3.43 A and the two paths carry equal currents. Before you look: what is each of ', ik(2), ' and ', ik(3), '?'],
    set: function () { labSet({ R3: 2, R4: 1 }); },
    a: ['KCL at node A: ', ik(2), ' + ', ik(3), ' = ', ik(1), ', and they are equal, so each is 3.43 / 2 ≈ 1.71 A. The lab shows ', ik(1), ' as 1.71 + 1.71 = 3.42 A so that its row adds up as shown (the note under the KCL rows). (Why ', hR(3), ' + ', hR(4), ' = ', hR(2), ' gives an equal split comes with the current divider, a later lecture.)'] },
  { h: ['3. Flip two arrows'], p: ['Flip the arrows for ', ik(2), ' and ', ik(4), '. Predict the sign each one shows, then check the KCL sums.'],
    set: function () { labSet({}, { 2: true, 4: true }); },
    a: [ik(2), ' = −2 A and ', ik(4), ' = −1 A. The arrows changed, the currents did not, and every sum is still zero.'] },
  { h: ['4. Surface around A, B and the reference'], p: ['Put nodes A, B and the reference inside a closed surface. Which branches cross it, and what do their currents add to?'],
    set: function () { labSet({}, {}, ['A', 'B', 'R']); },
    a: ['Only ', hR(1), ' and the source cross it: ', ik(1), ' enters and ', ik('s'), ' leaves, so ', ik(1), ' − ', ik('s'), ' = 3 − 3 = 0.'] }
];
// ── END EXPERIMENTS ──────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a drawn or given value disagrees with the circuit core. */
function checkModel() {
  const s = solveLadder(LAB_DEF), y = solveLadder(YT);
  Object.keys(I0).forEach(function (k) { if (Math.abs(s.i[k] - I0[k]) > ZERO_I) throw new Error('default current ' + k + ' disagrees with the circuit core'); });
  Object.keys(V0).forEach(function (k) { if (Math.abs(s.V[k] - V0[k]) > ZERO_V) throw new Error('default node voltage ' + k + ' disagrees with the circuit core'); });
  Object.keys(YT_GIVEN).forEach(function (k) { if (Math.abs(y.i[k] - YT_GIVEN[k]) > ZERO_I) throw new Error('Your-turn given current ' + k + ' disagrees with the circuit core'); });
  ['s', '1', '4'].forEach(function (k) { if (Math.abs(y.i[k] - YT_ANS[k]) > ZERO_I) throw new Error('Your-turn answer ' + k + ' disagrees with the circuit core'); });
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  opening(); slide1(); slide2(); slide3(); slide4(); yourTurnKCL(); slide5(); lab(); experimentCards(EXP);
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
