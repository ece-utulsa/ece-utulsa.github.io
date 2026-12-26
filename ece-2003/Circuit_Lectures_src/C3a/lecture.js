/* C3a KIRCHHOFF'S CURRENT LAW v3.6.4 (C3a/lecture.js)
   The page of Doug's approved C3a_KCL_v3.3.0_approved_mockups.html with the changes of his approved change page
   C3a_KCL_v3.4.0_approved_change_mockup.html (17 Dec 2026), the v3.5.0 fix pass (briefing 2026-12-21) and the v3.6.0
   fix pass (briefing 2026-12-23, Doug's 13 rulings): opening, four teaching slides, a Your-turn problem, the summary
   with a checked exit ticket, the lab and four experiments, all on one circuit. The page markup is C3a/body.html; this
   script draws the circuit, runs each player, the what-if stage, the Your-turn figure, the lab and the experiments.
   Built on shell v06 and core/v2 (circuit core, ladder circuit).
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω, solved by the circuit core through
   solveLadder (currents in A, node voltages in V against the reference node).
   Sign convention (KCL, as the course writes it): currents entering a node count +, leaving −. Branch arrows as drawn:
   i_s up through the source, i1 left to right, i2, i3 and i4 downward (slide 4 draws i2 up on purpose).
   Colour key (ruling 2 of 2026-12-23, one line on the page): green = a term counted + (its arrow enters the node or
   closed surface in focus), orange = a term counted − (its arrow leaves it), recoloured as the focus moves, each with a
   "+" or "−" tag at the arrow; every other arrow and the moving charge dots are solid ink; blue = the node or closed
   surface in focus; grey = a step set aside; red = impossible. The reference node has its own mark (the ground symbol).
   Dot spacing shows current (closer dots, more current); schematic, not to scale. */

// ── CIRCUIT DATA ─────────────────────────────────────────────────────────────────────────────────
/* Coordinates are px in the 680×310 circuit viewBox. */
const BR = { s: ['R', '1'], 1: ['1', 'A'], 2: ['A', 'R'], 3: ['A', 'B'], 4: ['B', 'R'] };   /* arrow tail → head node of each branch */
const NODES = ['1', 'A', 'B', 'R'];
const BRANCHES = ['s', '1', '2', '3', '4'];
const NN = { 1: 'node 1', A: 'node A', B: 'node B', R: 'reference node' };
/* Current arrows: a = line [x1, y1, x2, y2] tail to head as drawn; l = label [x, y, anchor]; tag = centre of the "+"/"−"
   sign tag shown while the branch touches the node or surface in focus. */
const ARR = { s: { a: [140, 232, 140, 192], l: [152, 216], tag: [124, 212] }, 1: { a: [305, 78, 350, 78], l: [328, 102, 'middle'], tag: [289, 82] },
  2: { a: [440, 78, 440, 116], l: [444, 174], tag: [458, 85] }, 3: { a: [542, 70, 542, 98], l: [584, 92], tag: [524, 84] },
  4: { a: [542, 192, 542, 220], l: [532, 212, 'end'], tag: [540, 240] } };
const TAG_R = 9, TAG_DY = 5, TAG_FONT = 16, TAG_WEIGHT = 800;   /* px: sign tag disc radius, glyph baseline drop, size; weight */
const SIGN = { 1: { cls: 'in', glyph: '+' }, '-1': { cls: 'out', glyph: '−' }, 0: { cls: 'ink', glyph: '' } };   /* counted +, counted −, not in the sum in focus */
const GLOW = { 1: 'M100,134 V60 H170', A: 'M290,60 H560 V80 M420,60 V100', B: 'M560,140 V185', R: 'M100,186 V260 H560 V245 M420,260 V220' };
const NL = { 1: [116, 44, 'start'], A: [360, 44, 'middle'], B: [580, 168, 'start'], R: [330, 296, 'middle'] };   /* node labels [x, y, anchor] */
/* The reference node's own mark (ground symbol, IEEE 315), hung below the bottom wire: stub from the wire, then three
   bars of falling width, px. */
const REF_MARK = { x: 200, y: 260, stub: 12, bars: [26, 16, 6], gap: 6 };
const BADGES = [[52, 210, '1'], [230, 96, '2'], [386, 160, '3'], [526, 110, '4'], [526, 215, '5']];   /* branch numbers, slide 2 */
const BADGE_R = 14, BADGE_DY = 6, BADGE_FONT = 16, BADGE_WEIGHT = 700;   /* px: branch number disc radius, text baseline drop, font size; weight */
const SRC_MARK = { plus: [100, 154], minus: [100, 176], val: [66, 166] };                  /* px: source + and − marks, value label */
const DOT_CLS = 'f-ink';                  /* moving charge dots: solid ink in both views (ruling 2) */
const I0 = { s: 3, 1: 3, 2: 2, 3: 1, 4: 1 };   /* A: currents of the default circuit (checked against solveLadder at start) */
const V0 = { A: 6, B: 2 };                /* V: node voltages of the default circuit (checked at start) */
const LAB_DEF = { V: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: the lab's Reset values */
// ── END CIRCUIT DATA ─────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT DRAWING ──────────────────────────────────────────────────────────────────────────────
/** Accessible name of the circuit with source o.V (V) and resistors o.R1..o.R4 (Ω). */
function circuitAria(o) {
  return 'Circuit: a ' + o.V + ' V source; R1 ' + o.R1 + ' ohm from node 1 to node A; R2 ' + o.R2 + ' ohm from node A to the reference node; R3 '
    + o.R3 + ' ohm from node A to node B; R4 ' + o.R4 + ' ohm from node B to the reference node (marked with the ground symbol)';
}
/** Label text after "i_k": " = v A" with a true minus (v in A), or " = ?" for an unknown (v null). */
function aLabel(v) { return v === null ? ' = ?' : ' = ' + (v < 0 ? '−' : '') + Math.abs(v) + ' A'; }
/** Current arrow k of circuit p with label text after "i_k", reversed if flip; g is its sign in the sum in focus (+1, −1, 0). */
function arrow(p, k, label, flip, g) {
  const A = ARR[k], a = flip ? [A.a[2], A.a[3], A.a[0], A.a[1]] : A.a;
  const grp = S('g', { id: p + '-a' + k }, [
    S('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3] }),
    svgT(A.l[0], A.l[1], svgSym('i', k, label), 'tl', A.l[2] || 'start', p + '-l' + k),
    S('g', { 'class': 'tag' }, [S('circle', { cx: A.tag[0], cy: A.tag[1], r: TAG_R }),
      S('text', { x: A.tag[0], y: A.tag[1] + TAG_DY, 'text-anchor': 'middle', 'font-size': TAG_FONT, 'font-weight': TAG_WEIGHT, 'class': 'bgf' }, [''])])]);
  paintArrow(grp, g || 0);
  return grp;
}
/** Colour arrow group grp by its sign g in the sum in focus: green and "+" tag counted +, orange and "−" counted −,
    solid ink and no tag otherwise (ruling 2). */
function paintArrow(grp, g) {
  const m = SIGN[g], line = grp.firstChild, label = line.nextSibling, tag = label.nextSibling;
  line.setAttribute('class', 'arrow s-' + m.cls);
  line.setAttribute('marker-end', 'url(#mk-' + m.cls + ')');
  label.setAttribute('class', 'tl f-' + m.cls);
  tag.setAttribute('opacity', g ? 1 : 0);
  tag.firstChild.setAttribute('class', 'f-' + m.cls);
  tag.lastChild.textContent = m.glyph;
}
/** Paint every arrow of circuit p by terms {k: +1 | −1} (missing branches: 0, not in the sum in focus). */
function paintArrows(p, terms) {
  BRANCHES.forEach(function (k) { const grp = $(p + '-a' + k); if (grp) paintArrow(grp, terms[k] || 0); });
}
/** Signs {k: +1 | −1} of the branches crossing a boundary: test(tail, head) is +1 when the arrow enters, −1 leaves, 0
    neither; fl reverses flipped arrows. */
function signsAt(test, fl) {
  const g = {};
  BRANCHES.forEach(function (k) { const t = test(BR[k][0], BR[k][1]); if (t) g[k] = fl && fl[k] ? -t : t; });
  return g;
}
/** Signs at node n (entering +, leaving −) with flipped arrows fl. */
function nodeSigns(n, fl) { return signsAt(function (a, b) { return b === n ? 1 : a === n ? -1 : 0; }, fl); }
/** Signs at the closed surface around the nodes in set ins (entering +, leaving −) with flipped arrows fl. */
function surfSigns(ins, fl) { return signsAt(function (a, b) { const ia = ins.has(a), ib = ins.has(b); return ia === ib ? 0 : ib ? 1 : -1; }, fl); }
/** The ground symbol marking the reference node. */
function refMark() {
  const m = REF_MARK, y0 = m.y + m.stub;
  return S('path', { 'class': 'wire', d: 'M' + m.x + ',' + m.y + ' V' + y0 + m.bars.map(function (w, n) {
    return ' M' + (m.x - w / 2) + ',' + (y0 + n * m.gap) + ' h' + w; }).join('') });
}
/** The circuit SVG with ids prefixed p; o: vals (source V and R1..R4, default LAB_DEF), nl (node labels shown), nlA / nlB
    (node A / B label [x, y, anchor]), bl (branch numbers), arrows [[k, label, flip, sign]], extra0 (under the wires),
    extra (over the dots), aria (accessible name). */
function circuit(p, o) {
  o = o || {};
  const vals = o.vals || LAB_DEF, nl = Object.assign({}, NL, o.nlA ? { A: o.nlA } : {}, o.nlB ? { B: o.nlB } : {});
  return S('svg', { viewBox: LADDER_VIEW, role: 'img', 'aria-label': o.aria || circuitAria(vals), id: p + '-svgel' }, [
    NODES.map(function (k) { return S('path', { id: p + '-g' + k, d: GLOW[k], 'class': 'glow fade s-blue', opacity: 0 }); }),
    o.extra0 || null,
    ladderBody(p, vals), refMark(),
    S('g', { id: p + '-dots' }),
    /* the source circle again, over the dots: charge passes through the source unseen, so the polarity marks stay clear
       (VIS-C3A-006) */
    S('circle', { cx: LADDER_SRC[0], cy: LADDER_SRC[1], r: LADDER_SRC[2], 'class': 'wire bgf' }),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl', 'middle'), svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl', 'middle'),
    svgT(SRC_MARK.val[0], SRC_MARK.val[1], [vals.V + ' V'], 'tl', 'end', p + '-vl'),
    S('g', { id: p + '-nl', 'class': 'fade', opacity: o.nl ? 1 : 0 }, NODES.map(function (k) { return svgT(nl[k][0], nl[k][1], [NN[k]], 'tl', nl[k][2]); })),
    o.bl ? S('g', { id: p + '-bl', 'class': 'fade', opacity: 0 }, BADGES.map(function (b) {
      return [S('circle', { cx: b[0], cy: b[1], r: BADGE_R, 'class': 'f-ink' }),
        S('text', { x: b[0], y: b[1] + BADGE_DY, 'text-anchor': 'middle', 'font-size': BADGE_FONT, 'font-weight': BADGE_WEIGHT, 'class': 'bgf' }, [b[2]])];
    })) : null,
    o.extra || null,
    S('g', { id: p + '-arrows' }, (o.arrows || []).map(function (a) { return arrow(p, a[0], a[1], a[2], a[3]); }))]);
}
/** Ink dots for i1, i2 and i3, in A (defaults: the circuit's currents). */
function addFlows(p, i) {
  const L = $(p + '-dots'), c = i || I0;
  return { 1: Flow(L, LADDER_PATH.s1, c[1], DOT_STYLE.colour, DOT_CLS), 2: Flow(L, LADDER_PATH.a2, c[2], DOT_STYLE.colour, DOT_CLS),
    3: Flow(L, LADDER_PATH.a3, c[3], DOT_STYLE.colour, DOT_CLS) };
}
/** Show or hide each of a flow set's dot streams. */
function showFlows(F, on) { Object.keys(F).forEach(function (k) { F[k].show(on); }); }
/** Italic i with subscript k, as HTML. */
function ik(k) { return hSym('i', k); }
/** A number for text: at most 2 decimals, trailing zeros dropped, true minus ("2.4", "−2", "1.71"). */
function fmtT(x) { const v = Number(x.toFixed(2)); return num(v, Number.isInteger(v) ? 0 : String(v).split('.')[1].length); }
// ── END CIRCUIT DRAWING ──────────────────────────────────────────────────────────────────────────

// ── OPENING ──────────────────────────────────────────────────────────────────────────────────────
const OP_GAP = 1, OP_KIRCHHOFF = 2;       /* stages (from 0): the gap (networks), Kirchhoff 1845 */
/** Opening player: Ohm 1827, the gap (networks), Kirchhoff 1845, his 1847 result (side-panel row only). */
function opening() {
  Player('op', NOTES[0], CLIPS[0], function (st, rows) {
    vis('op-t2', st >= OP_GAP); vis('op-net', st >= OP_GAP); vis('op-q', st === OP_GAP); vis('op-k', st >= OP_KIRCHHOFF); rowsUpTo(rows, st);
  });
  /** Show answer: reveal the predict box's answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; };
}
// ── END OPENING ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 1 ──────────────────────────────────────────────────────────────────────────────────────
/* The node: px in its 680×300 viewBox, illustrative currents in A. */
const S1_I = [3, 2, 4, 1];                /* A: i1, i2 enter; i3, i4 leave */
const S1_PATHS = [[[90, 50], [340, 150]], [[90, 250], [340, 150]], [[340, 150], [590, 50]], [[340, 150], [590, 250]]];
const S1_DEFS = 0, S1_FLOW = 1, S1_BALANCE = 2, S1_WHATIF = 3, S1_ZERO = 4, S1_LAW = 5;   /* stages (from 0) */
const S1_ROW0 = 2;                        /* stage at which the first derivation row appears */
const HOW_WATCH = 0, HOW_STEP = 1, HOW_ANSWER = 2;   /* "How this lecture works" items lit: stage 0, stages 1–4, the law */
/** Slide 1 player: why KCL holds. */
function slide1() {
  const L = $('s1-dots');
  const f = S1_PATHS.map(function (p, k) { return Flow(L, p, S1_I[k], DOT_STYLE.colour, DOT_CLS); });
  const how = Array.prototype.slice.call($('s1-how').children), qt = $('s1-qt'), eq = $('s1-eq'), leg = $('s1-leg'), wrow = $('s1-wrow');
  const wi = WhatIf(f[2]);
  wi.player = Player('s1', NOTES[1], CLIPS[1], function (st, rows) {
    vis('s1-glow', st === S1_DEFS); vis('s1-bl', st === S1_DEFS); f.forEach(function (x) { x.show(st >= S1_FLOW); }); vis('s1-arr', st >= S1_FLOW);
    leg.classList.toggle('gone0', st < S1_FLOW);
    vis('s1-q', st >= S1_BALANCE);
    if (st === S1_WHATIF) wi.start(); else wi.stop();
    if (st !== S1_WHATIF) { qt.textContent = st >= S1_ZERO ? 'dq/dt = 0' : 'charge q(t)'; qt.setAttribute('class', 'tl'); }
    eq.classList.toggle('hi', st === S1_LAW);
    rowsUpTo(rows, st - S1_ROW0);
    wrow.classList.toggle('dim', st >= S1_ZERO);
    const hi = st === S1_DEFS ? HOW_WATCH : st < S1_LAW ? HOW_STEP : HOW_ANSWER;
    how.forEach(function (d, k) { d.classList.toggle('on', k === hi); });
  });
}
// ── END SLIDE 1 ──────────────────────────────────────────────────────────────────────────────────

// ── WHAT IF ──────────────────────────────────────────────────────────────────────────────────────
/* Slide 1's slowed thought experiment: 1 A more enters than leaves, for 1 µs. Order-of-magnitude values are shown to one
   significant figure with ≈ (briefing rule): C = 4π ε0 r ≈ 1.11 pF is shown as ≈ 1 pF, and v = q/C with C ≈ 1 pF.
   Ruling 1 (2026-12-23, DEFECT-C3A-009 with PPR-C3A-004): every t, q, v shown obeys the model. While the charge piles up,
   q = (1 A)·t and v = q/C, with v worked from the q shown (so 0.00 µC shows v ≈ 0 MV). At 1 µs the readout holds
   t = 1.00 µs, v ≈ 1 MV. At "Not possible" the picture returns at once to the balanced state (i3 = 4 A, no charge at the
   node, no animated removal of the cloud), and the 1 µs state stays on screen marked as what would happen: the cloud as
   a dashed red outline (red = impossible) and the readout "would be: t = 1.00 µs, q = 1.00 µC, v ≈ 1 MV". */
const WI_I = 1;                           /* A, the imbalance: branch 3 carries 3 A instead of 4 */
const WI_I3 = 3;                          /* A, branch 3's current during the thought experiment */
const WI_T = 1e-6;                        /* s, how long the imbalance lasts */
const EPS0 = 8.854e-12;                   /* F/m, permittivity of free space */
const WI_R_SPHERE = 0.01;                 /* m: the junction modelled as a conducting sphere of radius 1 cm (order of magnitude) */
const WI_C = 4 * Math.PI * EPS0 * WI_R_SPHERE;   /* F: C = 4π ε0 r ≈ 1.11 pF */
const WI_C_SHOWN = Number(WI_C.toPrecision(1));  /* F: C to one significant figure, ≈ 1 pF */
const WI_Q = WI_I * WI_T;                 /* C: 1 µC */
/* The stage runs on a fraction p (0–1) of its length: slide 1's own clip's play position while it speaks (so the picture
   follows the voice), else the clock over WI_SPAN_S. Cue fractions from the voice's word timings for clip s2_4 (46.3 s):
   "microsecond" 12.8 s, "piles up" 15.4 s, "Not possible" 30.2 s. */
const WI_SPAN_S = 7;                      /* s: the stage's length without the voice (the player holds a stage 7.5 s) */
const WI_RAMP0_F = 0.27, WI_RAMP1_F = 0.34;   /* fractions: charge piles up from 0 to 1 µC (1 µs shown slowed down) */
const WI_NO_F = 0.65;                     /* fraction: "Not possible"; the picture returns to balance */
const WI_STILL_F = WI_NO_F;               /* fraction shown with motion off: "Not possible" with the 1 µs state marked */
const WI_CLOUD_R = 34;                    /* px, cloud radius at 1 µC (schematic) */
const WI_QBOX_W = 140;                    /* px, q box bar width at 1 µC */
const WI_Q_DEC = 2, WI_T_DEC = 2;         /* decimals shown for q (µC) and t (µs) */
const US = 1e6, MV = 1e-6;                /* µs or µC per s or C; MV per V */
/** Clamp x to 0–1. */
function unit(x) { return Math.min(1, Math.max(0, x)); }
/** One significant figure with true minus ("0.5", "1"); 0 shows as "0". */
function sig1(x) { return x === 0 ? '0' : num(Number(x.toPrecision(1)), Math.max(0, -Math.floor(Math.log10(Math.abs(Number(x.toPrecision(1))))))); }
/** Readout text for time t (µs, shown) and charge q (µC, shown): v = q/C from the q shown. */
function wiReadout(t, q) { return 't = ' + num(t, WI_T_DEC) + ' µs, v = q/C ≈ ' + sig1(q / US / WI_C_SHOWN * MV) + ' MV'; }
/** The what-if animation, moved by the shell's frame; f3 is branch 3's dot stream. Its player is set by slide1(). */
function WhatIf(f3) {
  const cloud = $('s1-cloud'), qf = $('s1-qf'), qt = $('s1-qt'), wv = $('s1-wv'), i3 = $('s1-i3');
  const w = { on: false, t0: 0, voiced: false, player: null, drawn: '' };
  /** Branch 3 at i (A): its dots and its label. */
  const branch3 = function (i) { f3.set(i); i3.textContent = aLabel(i); };
  /** Draw the state at fraction p of the stage; the page is written only when the shown state changes (CQ-C3A-020). */
  w.draw = function (p) {
    const fr = unit((p - WI_RAMP0_F) / (WI_RAMP1_F - WI_RAMP0_F)), no = p >= WI_NO_F;
    const qs = num(WI_Q * fr * US, WI_Q_DEC), key = no ? 'no' : qs;
    if (key === w.drawn) return;
    if (no) {
      branch3(S1_I[2]);
      cloud.setAttribute('r', WI_CLOUD_R); cloud.setAttribute('class', 'cloud would');
      qf.setAttribute('width', 0);
      qt.textContent = 'Not possible'; qt.setAttribute('class', 'tl f-red');
      wv.textContent = 'would be: t = ' + num(WI_T * US, WI_T_DEC) + ' µs, q = ' + num(WI_Q * US, WI_Q_DEC) + ' µC, v ≈ ' + sig1(WI_Q / WI_C_SHOWN * MV) + ' MV';
    } else {
      if (w.drawn === 'no' || w.drawn === '') branch3(WI_I3);
      cloud.setAttribute('r', (WI_CLOUD_R * fr).toFixed(1)); cloud.setAttribute('class', 'cloud');
      qf.setAttribute('width', (WI_QBOX_W * fr).toFixed(1));
      qt.textContent = 'q = ' + qs + ' µC'; qt.setAttribute('class', 'tl');
      wv.textContent = wiReadout(Number(num(WI_T * fr * US, WI_T_DEC)), Number(qs));
    }
    w.drawn = key;
  };
  /** Frame hook: follow this slide's own clip while it plays, else the clock. */
  w.place = function (t) {
    if (!w.on) return;
    const f = w.player ? w.player.clipFrac() : null;
    if (f !== null) { w.voiced = true; w.draw(f); } else w.draw(w.voiced ? 1 : Math.max(0, t - w.t0) / WI_SPAN_S);
  };
  /** Freeze dots pressed: show the still picture, or go on from the clock. */
  w.motion = function () { if (w.on) { w.t0 = performance.now() / MS_PER_S; w.drawn = '-'; w.draw(motionOn ? 0 : WI_STILL_F); } };
  /** Start the thought experiment: branch 3 drops to 3 A; with motion off, show the still picture. */
  w.start = function () {
    if (w.on) return;
    w.on = true; w.voiced = false; w.t0 = performance.now() / MS_PER_S; w.drawn = '';
    vis('s1-wi', 1);
    w.draw(motionOn ? 0 : WI_STILL_F);
  };
  /** Leave it: branch 3 back to 4 A, no cloud. */
  w.stop = function () {
    if (!w.on) return;
    w.on = false;
    branch3(S1_I[2]); vis('s1-wi', 0);
    cloud.setAttribute('r', 0); qf.setAttribute('width', 0);
  };
  tickers.push(w);
  return w;
}
// ── END WHAT IF ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 2 ──────────────────────────────────────────────────────────────────────────────────────
const S2_NODES = 1, S2_BRANCHES = 2, S2_CURRENTS = 3, S2_KCL_A = 4;   /* stages (from 0) */
const S2_ROW_LAST = 1, NO_ROWS = -1;      /* side-panel rows: both shown at node A; none before */
/** Slide 2 player: nodes, branches and currents. */
function slide2() {
  mountCircuit('s2-svg', circuit, 's2', { bl: true, arrows: [['s', ''], ['1', aLabel(I0[1])], ['2', aLabel(I0[2])], ['3', aLabel(I0[3])], ['4', '']] });
  const F = addFlows('s2'), tn = $('s2-tn'), tb = $('s2-tb'), tk = ['1', '2', '3'].map(function (k) { return $('s2-t' + k); });
  Player('s2', NOTES[2], CLIPS[2], function (st, rows) {
    NODES.forEach(function (k) { vis('s2-g' + k, st === S2_NODES || (st === S2_KCL_A && k === 'A')); });
    vis('s2-nl', st >= S2_NODES); vis('s2-bl', st === S2_BRANCHES); vis('s2-arrows', st >= S2_CURRENTS);
    paintArrows('s2', st === S2_KCL_A ? nodeSigns('A') : {});
    showFlows(F, st >= S2_CURRENTS);
    tn.textContent = st >= S2_NODES ? String(NODES.length) : '?'; tb.textContent = st >= S2_BRANCHES ? String(BRANCHES.length) : '?';
    tk.forEach(function (e, i) { e.textContent = st >= S2_CURRENTS ? I0[i + 1] + ' A' : '?'; });
    rowsUpTo(rows, st === S2_KCL_A ? S2_ROW_LAST : NO_ROWS);
  });
}
// ── END SLIDE 2 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 3 ──────────────────────────────────────────────────────────────────────────────────────
const S3_LIT = [null, '1', 'A', 'B', 'R'];   /* node in focus at stages 0–4 */
const S3_NODE_B = 3, S3_REF = 4, S3_ALL = 5, S3_DROP = 6;   /* stages (from 0) */
const S3_ROW_NODE1 = 1, S3_ROW_SUM = 5;   /* side-panel rows: node 1 (first node row), 0 = 0 */
/** Slide 3 player: KCL at every node, and why one equation is spare. */
function slide3() {
  mountCircuit('s3-svg', circuit, 's3', { nl: true, arrows: [['s', aLabel(I0.s)], ['1', aLabel(I0[1])], ['2', aLabel(I0[2])], ['3', ''], ['4', '']] });
  addFlows('s3');
  const i4 = $('s3-i4'), l3 = $('s3-l3').lastChild, l4 = $('s3-l4').lastChild, ref = $('s3-ref');
  Player('s3', NOTES[3], CLIPS[3], function (st, rows) {
    NODES.forEach(function (k) { vis('s3-g' + k, S3_LIT[st] === k || st === S3_ALL); });
    paintArrows('s3', S3_LIT[st] ? nodeSigns(S3_LIT[st]) : {});
    setKids(i4, st >= S3_REF ? ['node B: ', ik(4), ' = ', ik(3), ' = ' + I0[4] + ' A'] : ['node B: ', ik(4), ' = ?']);
    l3.textContent = st >= S3_NODE_B ? aLabel(I0[3]) : '';
    l4.textContent = st >= S3_REF ? aLabel(I0[4]) : '';
    rowsUpTo(rows, st < S3_DROP ? Math.min(st, S3_REF) : S3_ROW_SUM, st < S3_ALL ? st : -1);
    if (st === S3_ALL) rows.forEach(function (r) { if (+r.dataset.r >= S3_ROW_NODE1 && +r.dataset.r <= S3_REF) r.classList.add('cur'); });
    ref.classList.toggle('dim', st === S3_DROP);
    if (st === S3_DROP) rows[S3_ROW_SUM].classList.add('cur');
  });
}
// ── END SLIDE 3 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 4 ──────────────────────────────────────────────────────────────────────────────────────
/* px in the circuit viewBox. The closed surface encloses nodes A and B and crosses the wires of R1, R2 and R4 only; it
   keeps clear of every label (Visual finding VIS-C3A-007). Drawn heavier than a wire (VIS-C3A-022). */
const S4_SURF = 'M372,30 H664 V180 H528 V100 H372 Z';
const SURF_W = 3.6, SURF_DASH = '12 6';   /* px: closed-surface outline stroke and dash pattern */
const S4_NL_A = [420, 20, 'middle'], S4_NL_B = [590, 168, 'start'];   /* node labels moved clear of the surface [x, y, anchor] */
const S4_NODE_A = [420, 60], S4_NODE_B = [560, 162];  /* node markers: A at the junction of R1, R2 and R3; B between R3 and R4 */
const NODE_MARK_R = 11;                               /* px: node marker ring radius */
const S4_FLIP = { 2: true };                          /* i2 drawn up on this slide */
const S4_SOLVED = 1, S4_SURFACE = 2;                  /* stages (from 0) */
/** Slide 4 player: a negative current (i2 drawn up and kept up), and KCL over a closed surface. */
function slide4() {
  /** A node marker at q: ring in the focus colour, junction dot in ink. */
  const mark = function (q) { return [S('circle', { cx: q[0], cy: q[1], r: NODE_MARK_R, 'class': 'node-a' }), S('circle', { cx: q[0], cy: q[1], r: JUNCTION_R, 'class': 'f-ink' })]; };
  const surf = S('g', { id: 's4-surf', 'class': 'fade', opacity: 0 }, [
    S('path', { d: S4_SURF, 'class': 'surf s-blue', 'stroke-width': SURF_W, 'stroke-dasharray': SURF_DASH })]);
  mountCircuit('s4-svg', circuit, 's4', { nl: true, nlA: S4_NL_A, nlB: S4_NL_B, extra0: surf,
    arrows: [['1', aLabel(I0[1])], ['2', aLabel(null), true], ['3', aLabel(I0[3])], ['4', aLabel(I0[4])]],
    extra: [S('g', { id: 's4-nodes' }, [mark(S4_NODE_A), mark(S4_NODE_B)])] });
  addFlows('s4');
  const l2 = $('s4-l2').lastChild;
  Player('s4', NOTES[4], CLIPS[4], function (st, rows) {
    l2.textContent = aLabel(st >= S4_SOLVED ? -I0[2] : null);
    vis('s4-surf', st >= S4_SURFACE); vis('s4-gA', st < S4_SURFACE);
    paintArrows('s4', st < S4_SURFACE ? nodeSigns('A', S4_FLIP) : surfSigns(new Set(['A', 'B']), S4_FLIP));
    rowsUpTo(rows, st);
  });
}
// ── END SLIDE 4 ──────────────────────────────────────────────────────────────────────────────────

// ── YOUR TURN AND SUMMARY ────────────────────────────────────────────────────────────────────────
/* Your turn (KCL only): new values on the lecture circuit, v_s = 7 V, R1 = 2 Ω, R2 = 2 Ω, R3 = 4 Ω, R4 = 2 Ω. Given
   i2 = 1.5 A and i3 = 0.5 A (arrows as on slide 3), KCL gives i_s = i1 = i2 + i3 = 2 A, i4 = i3 = 0.5 A, and the
   closed surface around nodes A and B (entering +) i1 − i2 − i4 = 0 A. Checked against the circuit core at start. The
   figure beside the inputs shows the circuit with these values, the slide 3 arrows and the surface (PPR-C3A-018); its
   arrows are ink, since finding their signs is the exercise. */
const YT = { V: 7, R1: 2, R2: 2, R3: 4, R4: 2 };          /* V, Ω */
const YT_GIVEN = { 2: 1.5, 3: 0.5 };                      /* A */
const YT_ANS = { s: 2, 1: 2, 4: 0.5, surf: 0 };          /* A */
const YT_TOL = 0.01;                                      /* A, the tolerance of a right answer */
/** The Your-turn figure: the circuit with the Your-turn values, unknowns marked "?", and the A–B closed surface. */
function yourTurnFigure() {
  const surf = S('path', { d: S4_SURF, 'class': 'surf-n', 'stroke-width': SURF_W, 'stroke-dasharray': SURF_DASH });
  return H('figure', { 'class': 'yt-fig', 'aria-label': 'The Your-turn circuit: ' + circuitAria(YT) + '; i2 = ' + YT_GIVEN[2] + ' A and i3 = '
    + YT_GIVEN[3] + ' A as on slide 3; a dashed closed surface around nodes A and B' }, [circuit('ytf', { vals: YT, nl: true, nlA: S4_NL_A, nlB: S4_NL_B, extra0: surf,
    arrows: [['s', aLabel(null)], ['1', aLabel(null)], ['2', aLabel(YT_GIVEN[2])], ['3', aLabel(YT_GIVEN[3])], ['4', aLabel(null)]] })]);
}
/** The Your-turn problem. Wrong-answer values and the solution are worked from YT_GIVEN and YT_ANS (CQ-C3A-025). */
function yourTurnKCL() {
  const g2 = YT_GIVEN[2], g3 = YT_GIVEN[3], A = YT_ANS;
  yourTurn('yt', { tol: YT_TOL, figure: yourTurnFigure(), done: 'All four right. KCL alone found them: no resistor values were needed.',
    fields: [{ k: 's', name: 'i_s', label: [ik('s'), ' ='], ans: A.s, unit: 'A' },
      { k: '1', name: 'i_1', label: [ik(1), ' ='], ans: A[1], unit: 'A' },
      { k: '4', name: 'i_4', label: [ik(4), ' ='], ans: A[4], unit: 'A' },
      { k: 'surf', name: 'surface sum', label: ['Sum entering the surface ='], ans: A.surf, unit: 'A' }],
    wrong: [{ k: '1', val: g2 - g3, msg: 'Sign error: you subtracted i_3. At node A, i_1 enters and both i_2 and i_3 leave, so i_1 − i_2 − i_3 = 0 gives i_1 = i_2 + i_3 (slide 3).' },
      { k: 's', val: -A.s, msg: 'Sign error: i_s enters node 1 and i_1 leaves it, so i_s − i_1 = 0 and i_s = i_1, positive (slide 3).' },
      { k: '4', val: -A[4], msg: 'Sign error: at node B, i_3 enters and i_4 leaves, so i_3 − i_4 = 0 and i_4 = +i_3 (slide 3).' },
      { k: 'surf', val: A[1] + g2 + A[4], msg: 'Sign error: only i_1 enters the surface; i_2 and i_4 leave it and count −. The sum is i_1 − i_2 − i_4 (slide 4).' },
      { k: 'surf', val: A[1] + g2 - g3, msg: 'Sign error: i_2 leaves the surface, so it counts −, and i_3 does not cross it at all (slide 4).' }],
    /** Hint for any other wrong value of field k. */
    hint: function (k) { return k === 'surf' ? 'List the branches that cross the surface around A and B: R1, R2 and R4. Entering +, leaving − (slide 4).' : 'Write KCL at the node where this current meets a known one, entering +, leaving − (slide 3).'; },
    solution: [H('p', {}, ['Node A: ', ik(1), ' − ', ik(2), ' − ', ik(3), ' = 0, so ', ik(1), ' = ' + fmtT(g2) + ' + ' + fmtT(g3) + ' = ' + fmtT(A[1]) + ' A.']),
      H('p', {}, ['Node 1: ', ik('s'), ' − ', ik(1), ' = 0, so ', ik('s'), ' = ' + fmtT(A.s) + ' A. Node B: ', ik(3), ' − ', ik(4), ' = 0, so ', ik(4), ' = ' + fmtT(A[4]) + ' A.']),
      H('p', {}, ['Surface around A and B: ', ik(1), ' − ', ik(2), ' − ', ik(4), ' = ' + fmtT(A[1]) + ' − ' + fmtT(g2) + ' − ' + fmtT(A[4]) + ' = ' + fmtT(A.surf) + ' A.'])] });
}
/** Slide 5 player: summary, and the checked exit ticket. */
function slide5() { summaryPlayer('s5', NOTES[5], CLIPS[5], '#slide-5 .sum'); exitTicket('s5-ticket'); }
// ── END YOUR TURN AND SUMMARY ────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
const LAB = Object.assign({}, LAB_DEF);
const UNIT = { V: ' V', R1: ' Ω', R2: ' Ω', R3: ' Ω', R4: ' Ω' }, UNIT_WORD = { V: ' volts', R1: ' ohms', R2: ' ohms', R3: ' ohms', R4: ' ohms' };
const LAB_ROUND = 100;                    /* per A: lab currents are rounded once to 0.01 A */
const LAB_DEC = 2;                        /* decimals of a lab current that is not a whole number of amperes */
const NO_FLIPS = { s: false, 1: false, 2: false, 3: false, 4: false };
let flip = Object.assign({}, NO_FLIPS), inside = new Set(), LF = null;
/** Lab currents along the default arrows (A), rounded so every KCL row balances exactly as shown: i2 and i3 are rounded
    once to 0.01 A, then i4 = i3 (series) and i1 = i_s = i2 + i3 (KCL at node A). So i2, i3 and i4 are within 0.005 A of
    the exact value, and i_s and i1 within 0.01 A (disclosed under the rows). Rounding the branches, not i_s, keeps equal
    branch currents equal on screen (Experiment 2). exact: unrounded. */
function labCurrents(o) {
  const c = solveLadder(o).i, r2 = Math.round(c[2] * LAB_ROUND) / LAB_ROUND, r3 = Math.round(c[3] * LAB_ROUND) / LAB_ROUND;
  const rs = Math.round((r2 + r3) * LAB_ROUND) / LAB_ROUND;
  return { s: rs, 1: rs, 2: r2, 3: r3, 4: r3, exact: c };
}
/** A lab current (A, already rounded to 0.01 A) as shown: a whole number without decimals ("6"), else 2 decimals
    ("1.71"); below ZERO_I shows as "0", never "−0" (ruling 7). */
function fmtLab(x) {
  const v = Math.abs(x) < ZERO_I ? 0 : x, whole = Math.abs(Math.round(v * LAB_ROUND) % LAB_ROUND) === 0;
  return num(v, whole ? 0 : LAB_DEC);
}
/** MathML sign before term n: + (not first) or −. */
function msign(g, n) { return g > 0 ? (n ? M('mo', {}, ['+']) : null) : M('mo', {}, ['−']); }
/** MathML i with branch subscript k, coloured by its sign g in the sum (green +, orange −). */
function mi(k, g) { return M('mrow', { 'class': g > 0 ? 'c-in' : 'c-out' }, [M('msub', {}, [M('mi', {}, ['i']), k === 's' ? M('mi', {}, ['s']) : M('mn', {}, [k])])]); }
/** MathML number term (a negative value in brackets). */
function mval(v) { return v < 0 && fmtLab(v) !== '0' ? [M('mo', {}, ['(']), M('mo', {}, ['−']), M('mn', {}, [fmtLab(-v)]), M('mo', {}, [')'])] : M('mn', {}, [fmtLab(v)]); }
/** KCL equation of terms [k, sign] (entering + first): symbols = numbers = sum; split puts "= numbers = sum" on a second
    line (the narrow side panel). Returns {el, zero}: zero is whether the sum of the shown values is zero (CQ-C3A-026). */
function kclMath(ts, val, split) {
  const sum = ts.reduce(function (s, t) { return s + t[1] * val(t[0]); }, 0);
  const syms = ts.map(function (t, n) { return [msign(t[1], n), mi(t[0], t[1])]; });
  const rest = [M('mo', {}, ['=']), ts.map(function (t, n) { return [msign(t[1], n), mval(val(t[0]))]; }), M('mo', {}, ['=']), M('mn', {}, [fmtLab(sum)])];
  return { el: split ? [M('math', {}, [syms]), H('span', { 'class': 'eq2' }, [M('math', {}, rest)])] : M('math', {}, [syms, rest]), zero: Math.abs(sum) < ZERO_I };
}
/** KCL terms [k, sign] of a sign map {k: ±1}, entering first. */
function kclTerms(g) { return BRANCHES.filter(function (k) { return g[k]; }).map(function (k) { return [k, g[k]]; }).sort(function (x, y) { return y[1] - x[1]; }); }
/** The verdict after a row: ✓ when its shown values sum to zero, else ✗ (never printed without the sum, CQ-C3A-026). */
function verdict(m, yes, no) { return H('span', { 'class': m.zero ? 'ok' : 'warn' }, [m.zero ? '✓ ' + yes : '✗ ' + no]); }
/** Redraw the lab from LAB, flip and inside. */
function labDraw() {
  const c = labCurrents(LAB);
  Object.keys(UNIT).forEach(function (k) {
    const s = $('lab-' + k); s.value = LAB[k]; s.setAttribute('aria-valuetext', LAB[k] + UNIT_WORD[k]);
    $('lab-' + k + 'o').textContent = LAB[k] + UNIT[k];
  });
  $('lab-vl').textContent = LAB.V + ' V';
  [1, 2, 3, 4].forEach(function (k) { $('lab-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  $('lab-svgel').setAttribute('aria-label', circuitAria(LAB) + '; i1 ' + fmtLab(c[1]) + ' A, i2 ' + fmtLab(c[2]) + ' A, i3 ' + fmtLab(c[3]) + ' A');
  LF[1].set(c.exact[1]); LF[2].set(c.exact[2]); LF[3].set(c.exact[3]);
  /** Shown current of branch k along its arrow as drawn (A). */
  const val = function (k) { return (flip[k] ? -1 : 1) * c[k]; };
  const partial = inside.size > 0 && inside.size < NODES.length, sg = partial ? surfSigns(inside, flip) : {};
  setKids($('lab-arrows'), BRANCHES.map(function (k) { return arrow('lab', k, ' = ' + fmtLab(val(k)) + ' A', flip[k], sg[k]); }));
  NODES.forEach(function (k) { vis('lab-g' + k, inside.has(k)); });
  setKids($('lab-kcl'), NODES.map(function (n) {
    const m = kclMath(kclTerms(nodeSigns(n, flip)), val, true);
    return H('div', { 'class': 'kcl' }, [H('b', {}, [NN[n]]), H('br'), m.el, ' ', verdict(m, 'sums to zero', 'does not sum to zero')]);
  }));
  const sEl = $('lab-surf');
  if (!partial) {
    setKids(sEl, [H('b', {}, ['Closed surface.']), ' ' + (inside.size ? 'All four nodes are inside, so no branch crosses the surface.'
      : 'Pick one or more nodes on the right to put them inside a closed surface.')]);
  } else {
    const ts = kclTerms(sg), m = kclMath(ts, val);
    setKids(sEl, [H('b', {}, ['Closed surface around ' + Array.from(inside).map(function (n) { return NN[n]; }).join(', ') + '.']),
      ' ' + ts.length + ' branch' + (ts.length > 1 ? 'es' : '') + ' cross it.', H('br'), m.el, ' ', verdict(m, 'net current crossing is zero', 'net current crossing is not zero')]);
  }
  document.querySelectorAll('#lab-flip button').forEach(function (b) { b.setAttribute('aria-pressed', flip[b.dataset.k]); });
  document.querySelectorAll('#lab-in button').forEach(function (b) { b.setAttribute('aria-pressed', inside.has(b.dataset.n)); });
}
/** Set the lab: values o over the defaults, flipped arrows fl, nodes ins inside the surface. */
function labSet(o, fl, ins) {
  Object.assign(LAB, LAB_DEF, o);
  flip = Object.assign({}, NO_FLIPS, fl || {});
  inside = new Set(ins || []);
  labDraw();
}
/** Build the lab: circuit, chips, sliders. */
function lab() {
  mountCircuit('lab-svg', circuit, 'lab', { nl: true, arrows: [] });
  LF = addFlows('lab');
  setKids($('lab-flip'), BRANCHES.map(function (k) { return H('button', { 'data-k': k, 'aria-pressed': 'false', 'aria-label': 'Flip the arrow of i sub ' + k }, [ik(k)]); }));
  setKids($('lab-in'), NODES.map(function (k) { return H('button', { 'data-n': k, 'aria-pressed': 'false' }, [NN[k]]); }));
  /** A slider moved: take its value and redraw. */
  Object.keys(UNIT).forEach(function (k) { $('lab-' + k).addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); }); });
  /** A flip chip pressed: reverse that arrow and redraw. */
  $('lab-flip').onclick = function (e) { const b = e.target.closest('button'); if (!b) return; flip[b.dataset.k] = !flip[b.dataset.k]; labDraw(); };
  /** A node chip pressed: put that node inside the surface, or take it out, and redraw. */
  $('lab-in').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    const n = b.dataset.n;
    if (inside.has(n)) inside.delete(n); else inside.add(n);
    labDraw();
  };
  /** Reset: the default values, no flips, no surface. */
  $('lab-reset').onclick = function () { labSet({}); };
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── EXPERIMENTS ──────────────────────────────────────────────────────────────────────────────────
/* Each prediction can be made with KCL alone from what the card gives (PPR-C3A-015). Every value on a card is worked
   from the circuit core and the lab's rounding (CQ-C3A-025): Experiment 1 R2 = 6 Ω gives i1 = 2.4 A, i2 = i3 = i4 =
   1.2 A; Experiment 2 R3 = 2 Ω, R4 = 1 Ω gives i1 ≈ 3.43 A, i2 = i3 ≈ 1.71 A (the lab shows i1 as 1.71 + 1.71 = 3.42 A). */
const EXP1 = { R2: 6 }, EXP2 = { R3: 2, R4: 1 };          /* Ω: the experiments' lab settings */
const E1 = solveLadder(Object.assign({}, LAB_DEF, EXP1)).i, E2 = solveLadder(Object.assign({}, LAB_DEF, EXP2)).i;
const E2_LAB = labCurrents(Object.assign({}, LAB_DEF, EXP2));
const EXP = [
  { h: ['1. Raise ', hR(2)], p: ['Raise ', hR(2), ' from ' + LAB_DEF.R2 + ' Ω to ' + EXP1.R2 + ' Ω. The lab then shows ', ik(1), ' = ' + fmtT(E1[1]) + ' A and ', ik(2), ' = ' + fmtT(E1[2]) + ' A. Before you look: what must ', ik(3), ' and ', ik(4), ' be?'],
    /** Load this experiment into the lab. */
    set: function () { labSet(EXP1); },
    a: ['KCL at node A: ', ik(3), ' = ', ik(1), ' − ', ik(2), ' = ' + fmtT(E1[1]) + ' − ' + fmtT(E1[2]) + ' = ' + fmtT(E1[3]) + ' A, and at node B ', ik(4), ' = ', ik(3), ' = ' + fmtT(E1[4]) + ' A. Every node sum stays at zero.'] },
  { h: ['2. Equal split at node A'], p: ['Set ', hR(3), ' = ' + EXP2.R3 + ' Ω and ', hR(4), ' = ' + EXP2.R4 + ' Ω. Now ', ik(1), ' ≈ ' + fmtT(E2[1]) + ' A and the two paths carry equal currents. Before you look: what is each of ', ik(2), ' and ', ik(3), '?'],
    /** Load this experiment into the lab. */
    set: function () { labSet(EXP2); },
    a: ['KCL at node A: ', ik(2), ' + ', ik(3), ' = ', ik(1), ', and they are equal, so each is ' + fmtT(E2[1]) + ' / 2 ≈ ' + fmtT(E2[2]) + ' A. The lab shows ', ik(1), ' as ' + fmtLab(E2_LAB[2]) + ' + ' + fmtLab(E2_LAB[3]) + ' = ' + fmtLab(E2_LAB[1]) + ' A so that its row adds up as shown (the note under the KCL rows). (Why ', hR(3), ' + ', hR(4), ' = ', hR(2), ' gives an equal split comes with the current divider, a later lecture.)'] },
  { h: ['3. Flip two arrows'], p: ['Flip the arrows for ', ik(2), ' and ', ik(4), '. Predict the sign each one shows, then check the KCL sums.'],
    /** Load this experiment into the lab. */
    set: function () { labSet({}, { 2: true, 4: true }); },
    a: [ik(2), aLabel(-I0[2]) + ' and ', ik(4), aLabel(-I0[4]) + '. The arrows changed, the currents did not, and every sum is still zero.'] },
  { h: ['4. Surface around A, B and the reference'], p: ['Put nodes A, B and the reference inside a closed surface. Which branches cross it, and what do their currents add to?'],
    /** Load this experiment into the lab. */
    set: function () { labSet({}, {}, ['A', 'B', 'R']); },
    a: ['Only ', hR(1), ' and the source cross it: ', ik(1), ' enters and ', ik('s'), ' leaves, so ', ik(1), ' − ', ik('s'), ' = ' + I0[1] + ' − ' + I0.s + ' = ' + (I0[1] - I0.s) + '.'] }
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
  if (Math.abs(y.i[1] - y.i[2] - y.i[4] - YT_ANS.surf) > ZERO_I) throw new Error('Your-turn surface sum disagrees with the circuit core');
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  opening(); slide1(); slide2(); slide3(); slide4(); yourTurnKCL(); slide5(); lab(); experimentCards(EXP);
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
