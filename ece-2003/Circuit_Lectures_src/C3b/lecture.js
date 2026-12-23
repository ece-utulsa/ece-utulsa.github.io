/* C3b KIRCHHOFF'S VOLTAGE LAW v3.6.0 (C3b/lecture.js)
   The page of Doug's approved mockup C3b_KVL_v3.3.0_mockups.html with the changes of his approved change page
   C3b_KVL_v3.4.0_approved_change_mockup.html (17 Dec 2026), the v3.5.0 fix pass (briefing 2026-12-21) and the v3.6.0
   fix pass (briefing 2026-12-23, Doug's 13 rulings): opening with a one-tap prediction, four teaching slides, a
   Your-turn problem with its own figure, the summary with a checked exit ticket, the lab and four experiments, on the
   circuit of the KCL lecture. The page markup is C3b/body.html; this script draws the circuit, runs each player, the
   lab and the experiments. Built on shell v06 and core/v2 (circuit core, ladder circuit).
   Model: 12 V source, R1 = 2 Ω, R2 = 3 Ω, R3 = 4 Ω in series with R4 = 2 Ω, solved by the circuit core through
   solveLadder (node voltages in V against the reference node, currents in A).
   Sign convention (KVL, as the course writes it): walking the loop, entering an element at its + mark write +v, at its −
   mark write −v; a term with a positive value is a drop, a negative one a rise. Loops are named KVL1 (left window), KVL2
   (right window) and KVL3 (outer loop); the narration may still say "loop 1".
   Colours, one meaning each (key on the page): green = potential rise, orange = potential drop, blue = the loop being
   walked and the positive test charge, purple = a second loop shown with it, grey = current dots and elements off the
   walk, red = an error. Dots and the walking charge are schematic, not to scale. */

// ── CIRCUIT DATA ─────────────────────────────────────────────────────────────────────────────────
/* Coordinates are px in the 680×310 circuit viewBox. */
const BR = { s: ['R', '1'], 1: ['1', 'A'], 2: ['A', 'R'], 3: ['A', 'B'], 4: ['B', 'R'] };   /* branch end nodes (R = reference) */
const BP = { s: [[100, 260], [100, 60]], 1: [[100, 60], [420, 60]], 2: [[420, 60], [420, 260]], 3: [[420, 60], [560, 60], [560, 162]], 4: [[560, 162], [560, 260]] };   /* branch paths */
const ON_PATH = 0.5;                      /* px: a symbol end this close to a branch path lies on it */
/** Distance (px) along polyline path to point q, which must lie on it (throws otherwise: drawing and walk disagree). */
function distOn(path, q) {
  let d = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / (l * l);
    if (t >= 0 && t <= 1 && Math.hypot(a[0] + t * (b[0] - a[0]) - q[0], a[1] + t * (b[1] - a[1]) - q[1]) < ON_PATH) return d + t * l;
    d += l;
  }
  throw new Error('symbol end ' + q + ' is not on its branch path');
}
/** Each element's extent [from, to] (px) along its branch path, from the ladder drawing's resistor ends and source circle
    (CQ-C3B-016: one source for the geometry). */
function elementExtents() {
  const ends = { s: [[LADDER_SRC[0], LADDER_SRC[1] + LADDER_SRC[2]], [LADDER_SRC[0], LADDER_SRC[1] - LADDER_SRC[2]]] };
  [1, 2, 3, 4].forEach(function (k) { const r = LADDER_RES[k]; ends[k] = [[r[0], r[1]], [r[2], r[3]]]; });
  const o = {};
  Object.keys(BP).forEach(function (k) { const a = distOn(BP[k], ends[k][0]), b = distOn(BP[k], ends[k][1]); o[k] = [Math.min(a, b), Math.max(a, b)]; });
  return o;
}
const EL = elementExtents();              /* px: element extent along each branch path */
const PLUS = { s: '1', 1: '1', 2: 'A', 3: 'A', 4: 'B' };                                   /* node at the + mark of each element as drawn */
const NODES = ['1', 'A', 'B', 'R'];
const NN = { 1: 'node 1', A: 'node A', B: 'node B', R: 'reference node' };
const LOOPS = { L1: ['R', '1', 'A', 'R'], L2: ['R', 'A', 'B', 'R'], LO: ['R', '1', 'A', 'B', 'R'] };
const LNAME = { L1: 'KVL1', L2: 'KVL2', LO: 'KVL3' };                                       /* loop labels (PPR-C3B-001) */
const LWHERE = { L1: 'left window', L2: 'right window', LO: 'outer loop' };
/* Element voltage marks: + mark, − mark, label [x, y, anchor]. R2's marks sit 6 px clear of its zigzag (VIS-C3B-006). */
const MK = { 1: [[182, 42], [284, 42], [236, 110, 'middle']], 2: [[398, 114], [398, 216], [396, 172, 'end']],
  3: [[544, 92], [544, 138], [534, 121, 'end']], 4: [[544, 198], [544, 244], [534, 226, 'end']] };
/* px: source + and − marks, v_s label. The marks sit 14 px left of the wire (x 100), inside the source circle, so the
   current dots and the test charge on the wire never cross them (VIS-C3B-002). */
const SRC_MARK = { plus: [86, 154], minus: [86, 176], val: [136, 168] };
const NL = { 1: [108, 86, 'start'], A: [370, 44, 'middle'], B: [572, 168, 'start'], R: [330, 296, 'middle'] };   /* node labels */
const NL_LINE2 = 18;                      /* px: node B's voltage goes on a second line, clear of the right edge (VIS-C3B-003) */
const ARR = { 1: { a: [305, 78, 350, 78], l: [328, 102, 'middle'] }, 2: { a: [440, 78, 440, 116], l: [444, 178] },
  3: { a: [542, 70, 542, 98], l: [600, 92] } };                                             /* current arrows i1, i2, i3 */
const ARROW_W = 2.4;                      /* px, current arrow stroke */
/* Slide 3 clockwise loop arrows: KVL1 in the left window, labelled above its arc; KVL2 in the right window below the
   "R2 = 3 Ω" label, labelled to the right of its arc so the label clears R2's (VIS-C3B-010, ruling 8: arc centre
   (456, 188), r 16; label centred at (500, 194)). */
const LOOP_ARROWS = [
  { d: 'M231.0,212.0 A24,24 0 1,1 243.0,232.8', loop: 'L1', x: 255, y: 182 },
  { d: 'M440.0,188.0 A16,16 0 1,1 448.0,201.9', loop: 'L2', x: 500, y: 194 }];
const LOOP_ARROW_W = 2.8;                 /* px, loop arrow stroke */
const LOOP_LABEL_SIZE = 17;               /* px, loop arrow labels: the element labels' size (class tl), ruling 8 */
const C3A_I = { 1: 3, 2: 2, 3: 1 };       /* A: the currents the KCL lecture found, drawn on slides 2–4 */
const V0 = { R: 0, 1: 12, A: 6, B: 2 };   /* V: node voltages of the default circuit (checked against solveLadder at start) */
const LAB_DEF = { V: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: the lab's Reset values */
const NO_FLIP = { 1: false, 2: false, 3: false, 4: false };   /* every element marked as drawn (+ where the current enters) */
// ── END CIRCUIT DATA ─────────────────────────────────────────────────────────────────────────────

// ── CIRCUIT DRAWING ──────────────────────────────────────────────────────────────────────────────
/** SVG v with element k's subscript (s, R1 … R4), then text after (in a tspan with id, if given). */
function vsym(k, after, id) { return svgSym('v', k === 's' ? 's' : 'R' + k, after, id); }
/** The circuit SVG with ids prefixed p; o: volts (element voltages shown), nl (node labels shown), arrows [[k, label]],
    cw (slide 3's loop arrows), R (resistances, Ω; default LAB_DEF), view (viewBox), aria (its accessible name). Current
    dots and the test charge pass under every label and polarity mark, and clear the source's marks (VIS-C3B-002). */
function circuit(p, o) {
  o = o || {};
  const R = o.R || LAB_DEF;
  return S('svg', { viewBox: o.view || LADDER_VIEW, role: 'img', 'aria-label': o.aria || LADDER_ARIA, id: p + '-svgel' }, [
    S('path', { id: p + '-lg0', 'class': 'glow fade s-blue', opacity: 0 }), S('path', { id: p + '-lg1', 'class': 'glow fade s-pur', opacity: 0 }),
    ladderBody(p, R),
    S('g', { id: p + '-dots' }), S('g', { id: p + '-walk' }),
    svgT(SRC_MARK.plus[0], SRC_MARK.plus[1], ['+'], 'tl', 'middle', p + '-sp'), svgT(SRC_MARK.minus[0], SRC_MARK.minus[1], ['−'], 'tl', 'middle', p + '-sm'),
    S('g', { id: p + '-vs' }, [svgT(SRC_MARK.val[0], SRC_MARK.val[1], vsym('s', ' = ' + fmtV(R.V) + ' V', p + '-vts'), 'tl', 'start', p + '-vls')]),
    S('g', { id: p + '-volts', 'class': 'fade', opacity: o.volts ? 1 : 0 }, [1, 2, 3, 4].map(function (k) {
      const m = MK[k];
      return [svgT(m[0][0], m[0][1], ['+'], 'tl', 'middle', p + '-vp' + k), svgT(m[1][0], m[1][1], ['−'], 'tl', 'middle', p + '-vm' + k),
        svgT(m[2][0], m[2][1], vsym(k, '', p + '-vt' + k), 'tl', m[2][2], p + '-vl' + k)];
    })),
    S('g', { id: p + '-nl', 'class': 'fade', opacity: o.nl ? 1 : 0 }, NODES.map(function (k) {
      return svgT(NL[k][0], NL[k][1], [NN[k]], 'tl f-gray', NL[k][2], p + '-n' + k);
    })),
    o.arrows ? S('g', { id: p + '-arrows', 'class': 'fade', opacity: 0 }, o.arrows.map(function (a) {
      const A = ARR[a[0]];
      return [S('line', { x1: A.a[0], y1: A.a[1], x2: A.a[2], y2: A.a[3], 'class': 's-gray', 'stroke-width': ARROW_W, 'marker-end': 'url(#mk-gray)' }),
        svgT(A.l[0], A.l[1], svgSym('i', a[0], a[1]), 'tl f-gray', A.l[2] || 'start')];
    })) : null,
    o.cw ? S('g', { id: p + '-cw', 'class': 'fade', opacity: 0 }, LOOP_ARROWS.map(function (L) {
      return [S('path', { d: L.d, fill: 'none', 'class': 's-blue', 'stroke-width': LOOP_ARROW_W, 'marker-end': 'url(#mk-blue)' }),
        S('text', { x: L.x, y: L.y, 'class': 'tl f-blue', 'text-anchor': 'middle', 'font-size': LOOP_LABEL_SIZE }, [LNAME[L.loop]])];
    })) : null]);
}
/** Grey current dots for i1, i2, i3 (A). */
function addFlows(p, c) {
  c = c || C3A_I;
  const L = $(p + '-dots');
  return { 1: Flow(L, LADDER_PATH.s1, c[1]), 2: Flow(L, LADDER_PATH.a2, c[2]), 3: Flow(L, LADDER_PATH.a3, c[3]) };
}
// ── END CIRCUIT DRAWING ──────────────────────────────────────────────────────────────────────────

// ── LOOP WALKS ───────────────────────────────────────────────────────────────────────────────────
const MIN_STEP = 0.01;                    /* px: a walk point closer than this to the last one is skipped */
/** The branch joining nodes a and b, or null. */
function branchOf(a, b) { for (const k in BR) { const x = BR[k][0], y = BR[k][1]; if ((x === a && y === b) || (x === b && y === a)) return k; } return null; }
/** Walk a closed node sequence (e.g. R,1,A,R) at node voltages V: path points, length, and one segment per element. */
function walkPath(seq, V) {
  const pts = [], segs = [];
  let L = 0;
  /** Append point q to the walk (skipping a repeat), adding its distance to L. */
  const add = function (q) { if (pts.length) { const p = pts[pts.length - 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < MIN_STEP) return; L += l; } pts.push(q); };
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
  return { pts: pts, L: L, segs: segs, seq: seq, levels: levelsOf(segs) };
}
/** levels(v0): the potentials along a walk, from v0 through each segment's change dv (V). */
function levelsOf(segs) { return function (v0) { let v = v0; const o = [v0]; segs.forEach(function (s) { v += s.dv; o.push(v); }); return o; }; }
/** Walk of a named loop on the default circuit. */
function W(k) { return walkPath(LOOPS[k], V0); }
/** Element k's voltage, + mark minus − mark as drawn (V). */
function elemV(k, V) { const a = BR[k][0], b = BR[k][1], pl = PLUS[k], mi = pl === a ? b : a; return V[pl] - V[mi]; }
// ── END LOOP WALKS ───────────────────────────────────────────────────────────────────────────────

// ── LABELS ───────────────────────────────────────────────────────────────────────────────────────
/** Each element's label: value, marks (flipped or not), colour by rise or drop on the walk o.walk; an element named in
    o.unknown shows that text in neutral ink (PPR-C3B-003). */
function setVolts(p, V, o) {
  o = o || {};
  const flip = o.flip || {}, seg = {};
  (o.walk ? o.walk.segs : []).forEach(function (s) { seg[s.k] = s; });
  /** Colour class of element k: rise green, drop orange, zero ink on the walk; grey off it; ink with no walk. */
  const col = function (k) { return seg[k] ? (Math.abs(seg[k].dv) < ZERO_V ? 'f-ink' : seg[k].dv > 0 ? 'f-in' : 'f-out') : (o.walk ? 'f-gray' : 'f-ink'); };
  [1, 2, 3, 4].forEach(function (k) {
    const val = (flip[k] ? -1 : 1) * elemV(k, V), u = o.unknown && o.unknown[k], c = 'tl ' + (u ? 'f-ink' : col(k));
    $(p + '-vp' + k).textContent = flip[k] ? '−' : '+'; $(p + '-vm' + k).textContent = flip[k] ? '+' : '−';
    [p + '-vp' + k, p + '-vm' + k, p + '-vl' + k].forEach(function (id) { $(id).setAttribute('class', c); });
    $(p + '-vt' + k).textContent = u ? ' = ' + u : ' = ' + fmtV(val) + ' V';
  });
  const cs = 'tl ' + col('s');
  [p + '-sp', p + '-sm', p + '-vls'].forEach(function (id) { $(id).setAttribute('class', cs); });
  $(p + '-vts').textContent = ' = ' + fmtV(V[1]) + ' V';
}
/** Node labels in class cls, with their voltages when show is true (node B's on a second line). */
function setNodes(p, V, show, cls) {
  NODES.forEach(function (k) {
    const t = $(p + '-n' + k), v = fmtV(V[k]) + ' V';
    t.setAttribute('class', 'tl ' + (cls || 'f-gray'));
    if (!show) setKids(t, [NN[k]]);
    else if (k === 'B') setKids(t, [NN[k], S('tspan', { x: NL.B[0], dy: NL_LINE2 }, [v])]);
    else setKids(t, [NN[k] + ' · ' + v]);
  });
}
/** Light the loop being walked in blue and, if given, a second loop in purple. */
function setLoops(p, walk, second) {
  [walk, second].forEach(function (w, j) {
    const e = $(p + '-lg' + j);
    if (w) { e.setAttribute('d', pathD(w.pts) + ' Z'); e.setAttribute('opacity', 1); } else e.setAttribute('opacity', 0);
  });
}
// ── END LABELS ───────────────────────────────────────────────────────────────────────────────────

// ── OPENING ──────────────────────────────────────────────────────────────────────────────────────
const OP_KCL = 1, OP_KVL = 2;             /* stages (from 0) */
/* The prediction's answer, shown after any tap (PPR J2, ruling 6); it names the misconception and points to the same
   slides as the misconception line under the objectives ("Slides 3 and 4"). */
const PRE_WHY = 'The voltage between two nodes is the same along every path: each node has one potential, so every path from X '
  + 'to Y adds up to the same difference. Thinking it depends on the path is a common misconception; slides 3 and 4 show why.';
/** Opening player: Ohm 1827, then Kirchhoff's two laws; and the one-tap prediction before it. */
function opening() {
  Player('op', NOTES[0], CLIPS[0], function (st, rows) { vis('op-n', st === OP_KCL); vis('op-l', st === OP_KVL); vis('op-loop', st === OP_KVL); rowsUpTo(rows, st); });
  /** A prediction tapped: mark it chosen, then reveal the answer, saying whether the choice was right. */
  $('preOpts').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelectorAll('#preOpts button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    const ok = b.hasAttribute('data-ok');
    setKids($('preAns'), [H('b', { 'class': ok ? 'ok' : 'warn' }, [ok ? '✓ Right. ' : '✗ Not this one. ']), PRE_WHY]);
  };
}
// ── END OPENING ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 1 ──────────────────────────────────────────────────────────────────────────────────────
/* A four-branch loop (px in its 680×250 viewBox), walked clockwise from the bottom-left corner. Each element is S1_EL_LEN
   px long, centred on its side; its potential change is S1_DV (V, illustration values): rises 9 and 3, drops 7 and 5. */
const S1_PTS = [[150, 210], [150, 40], [530, 40], [530, 210], [150, 210]];
const S1_EL_LEN = 48;                     /* px */
const S1_DV = [9, -7, 3, -5];             /* V: a, b, c, d */
const W1_VMAX = 10;                       /* V, top of the slide 1 graph */
const S1_DEF = 0, S1_VOLTS = 1, S1_WALK = 2, S1_BACK = 3, S1_LAW = 4;   /* stages (from 0) */
/** The slide 1 walk, built from the loop's corners and element values. */
function walk1() {
  const P = prepPath(S1_PTS), segs = S1_DV.map(function (dv, k) {
    const mid = (P.cum[k] + P.cum[k + 1]) / 2;
    return { d0: mid - S1_EL_LEN / 2, d1: mid + S1_EL_LEN / 2, dv: dv };
  });
  return { pts: S1_PTS, L: P.L, segs: segs, levels: levelsOf(segs) };
}
/** Slide 1 player: why KVL holds. */
function slide1() {
  const g1 = Graph($('s1-graph')), w1 = Walker($('s1-walk')), how = Array.prototype.slice.call($('s1-how').children), W1 = walk1();
  const leg = $('s1-leg'), eq = $('s1-eq');
  let on = false;
  Player('s1', NOTES[1], CLIPS[1], function (st, rows) {
    vis('s1-glow', st === S1_DEF || st === S1_BACK); vis('s1-def', st === S1_DEF); vis('s1-v', st >= S1_VOLTS); leg.classList.toggle('gone0', st < S1_VOLTS);
    vis('s1-cw', st === S1_WALK); vis('s1-start', st >= S1_BACK);
    if (st >= S1_WALK && !on) { g1.set(W1, 0, W1_VMAX); w1.set(W1, g1); on = true; } else if (st < S1_WALK && on) { g1.set(null); w1.set(null); on = false; }
    eq.classList.toggle('hi', st === S1_LAW);
    rowsUpTo(rows, st - 1);
    const hi = st === S1_DEF ? 0 : st < S1_LAW ? 1 : 2;
    how.forEach(function (d, k) { d.classList.toggle('on', k === hi); });
  });
}
// ── END SLIDE 1 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 2 ──────────────────────────────────────────────────────────────────────────────────────
const S2_VOLTS = 1, S2_L1 = 2, S2_L2 = 3, S2_LO = 4;   /* stages (from 0) */
const S2_LOOP_AT = [null, null, 'L1', 'L2', 'LO'];       /* loop lit at each stage */
/** Slide 2 player: element voltages and loops. */
function slide2() {
  mountCircuit('s2-svg', circuit, 's2', { nl: true, arrows: [1, 2, 3].map(function (k) { return [String(k), ' = ' + C3A_I[k] + ' A']; }) });
  addFlows('s2'); setVolts('s2', V0);
  const tk = [1, 2, 3, 4].map(function (k) { return $('s2-t' + k); }), tl = $('s2-tl');
  Player('s2', NOTES[2], CLIPS[2], function (st, rows) {
    vis('s2-arrows', st === 0); vis('s2-volts', st >= S2_VOLTS);
    setLoops('s2', S2_LOOP_AT[st] ? W(S2_LOOP_AT[st]) : null);
    tk.forEach(function (e, i) { e.textContent = st >= S2_VOLTS ? fmtV(elemV(i + 1, V0)) + ' V' : '?'; });
    tl.textContent = st >= S2_LO ? '3' : st >= S2_L2 ? '2' : st >= S2_L1 ? '1' : '?';
    rowsUpTo(rows, st >= S2_VOLTS ? 0 : -1);
  });
}
// ── END SLIDE 2 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 3 ──────────────────────────────────────────────────────────────────────────────────────
const S3_LOOP_AT = [null, 'L1', 'L2', 'LO', null];       /* loop walked at each stage */
const S3_SUM = 4;                                        /* stage (from 0): KVL1 + KVL2 = KVL3 */
/** Slide 3 player: KVL around every loop, and why one loop is spare. */
function slide3() {
  mountCircuit('s3-svg', circuit, 's3', { volts: true, cw: true });
  addFlows('s3');
  const w3 = Walker($('s3-walk'));
  Player('s3', NOTES[3], CLIPS[3], function (st, rows) {
    const key = S3_LOOP_AT[st], wk = key ? W(key) : null;
    vis('s3-cw', st === 0);
    if (st === S3_SUM) setLoops('s3', W('L1'), W('L2')); else setLoops('s3', wk);
    setVolts('s3', V0, { walk: wk }); w3.set(wk);
    rowsUpTo(rows, st, st < S3_SUM ? st : S3_SUM);
    if (st === S3_SUM) { rows[1].classList.add('cur'); rows[2].classList.add('cur'); }
  });
}
// ── END SLIDE 3 ──────────────────────────────────────────────────────────────────────────────────

// ── SLIDE 4 ──────────────────────────────────────────────────────────────────────────────────────
const S4_VMAX = 12;                       /* V, top of the slide 4 graph */
const S4_SOLVED = 1, S4_NODES = 2, S4_OUTER = 3;   /* stages (from 0) */
const S4_FLIP = { 2: true };              /* R2 marked + at the bottom, kept for the whole slide (PPR-C3B-007) */
/** Slide 4 player: negative voltages and node voltages. */
function slide4() {
  mountCircuit('s4-svg', circuit, 's4', { volts: true, nl: true });
  addFlows('s4');
  const w4 = Walker($('s4-walk')), g4 = Graph($('s4-graph')), gEl = $('s4-graph');
  let gOn = false;
  Player('s4', NOTES[4], CLIPS[4], function (st, rows) {
    const wk = st < S4_NODES ? W('L1') : st === S4_OUTER ? W('LO') : null;
    setLoops('s4', wk);
    setVolts('s4', V0, { walk: wk, flip: S4_FLIP, unknown: st < S4_SOLVED ? { 2: '?' } : null });
    setNodes('s4', V0, st >= S4_NODES, st >= S4_NODES ? 'f-ink' : 'f-gray');
    if (st === S4_NODES) [1, 2, 4].forEach(function (k) { ['vp', 'vm', 'vl'].forEach(function (x) { $('s4-' + x + k).setAttribute('class', 'tl f-gray'); }); });
    if (st === S4_OUTER && !gOn) { g4.set(wk, 0, S4_VMAX); gOn = true; } else if (st !== S4_OUTER && gOn) { g4.set(null); gOn = false; }
    gEl.setAttribute('opacity', st === S4_OUTER ? 1 : 0);
    w4.set(wk, st === S4_OUTER ? g4 : null);
    rowsUpTo(rows, st);
  });
}
// ── END SLIDE 4 ──────────────────────────────────────────────────────────────────────────────────

// ── YOUR TURN AND SUMMARY ────────────────────────────────────────────────────────────────────────
/* Your turn (Experiment 5, PPR J4): v_s = 18 V, R1 = 2 Ω, R2 = 5 Ω, R3 = 3.5 Ω, R4 = 1.5 Ω. Given v_R1 = 8 V and
   v_R4 = 3 V, KVL1 gives v_R2 = 18 − 8 = 10 V and KVL2 gives v_R3 = 10 − 3 = 7 V. Checked against the circuit core. */
const YT = { V: 18, R1: 2, R2: 5, R3: 3.5, R4: 1.5 };   /* V, Ω */
const YT_GIVEN = { 1: 8, 4: 3 };                         /* V */
const YT_ANS = { 2: 10, 3: 7 };                          /* V */
const YT_TOL = 0.05;                                     /* V, the tolerance of a right answer */
const YT_ADD_VR1 = YT.V + YT_GIVEN[1];                   /* V: v_R2 if v_R1 is added to the source instead of subtracted */
const YT_ADD_VR4 = YT_ANS[2] + YT_GIVEN[4];              /* V: v_R3 if v_R4 is added instead of subtracted */
const YT_FIG_VIEW = '64 12 596 258';                     /* px: the Your-turn figure's viewBox, the circuit with its labels */
/** Element voltage v of the Your-turn circuit as drawn (V). */
function ytV(k) { const s = solveLadder(YT); return elemV(k, s.V); }
/** HTML italic v with subscript Rk. */
function vRk(k) { return hSym('v', 'R' + k); }
/** The Your-turn figure: the circuit with the new values and slide 3's marks, v_R1 and v_R4 given, v_R2 and v_R3 "?"
    (PPR-C3B-015). */
function ytFigure() {
  const aria = 'Your-turn circuit: a ' + fmtV(YT.V) + ' V source; R1 ' + fmtV(YT.R1) + ' ohm, R2 ' + fmtV(YT.R2) + ' ohm, R3 ' + fmtV(YT.R3)
    + ' ohm, R4 ' + fmtV(YT.R4) + ' ohm, polarity marks as on slide 3; v R1 = ' + fmtV(YT_GIVEN[1]) + ' V and v R4 = ' + fmtV(YT_GIVEN[4])
    + ' V given; v R2 and v R3 unknown';
  return H('figure', { 'class': 'yt-fig', 'aria-label': aria }, [circuit('ytf', { volts: true, R: YT, view: YT_FIG_VIEW, aria: aria })]);
}
/** The Your-turn problem with its figure; its lab button follows the answer step (VIS-C3B-013). Every number in the
    feedback and solution comes from YT, YT_GIVEN and YT_ANS (CQ-C3B-004). */
function yourTurnKVL() {
  const vs = hSym('v', 's'), n = fmtV;
  yourTurn('yt', { tol: YT_TOL, figure: ytFigure(), done: ['Both right. KVL1 gave ', vRk(2), ' and KVL2 gave ', vRk(3), ': no currents were needed.'],
    fields: [{ k: '2', name: 'v_R2', label: [vRk(2), ' ='], ans: YT_ANS[2], unit: 'V' }, { k: '3', name: 'v_R3', label: [vRk(3), ' ='], ans: YT_ANS[3], unit: 'V' }],
    wrong: [{ k: '2', val: YT_ADD_VR1, msg: ['You added ', vRk(1), ' to the source. Around KVL1, −', vs, ' + ', vRk(1), ' + ', vRk(2), ' = 0, so ', vRk(2), ' = ', hSym('v', 's'), ' − ', vRk(1), ' = ' + n(YT.V) + ' − ' + n(YT_GIVEN[1]) + ' (slide 3).'] },
      { k: '3', val: YT_ADD_VR4, msg: ['You added ', vRk(4), ' instead of subtracting it. Around KVL2, −', vRk(2), ' + ', vRk(3), ' + ', vRk(4), ' = 0, so ', vRk(3), ' = ', vRk(2), ' − ', vRk(4), ' = ' + n(YT_ANS[2]) + ' − ' + n(YT_GIVEN[4]) + ' (slide 3).'] },
      { k: '2', val: -YT_ANS[2], msg: ['Check the sign of each term. Walking KVL1 clockwise you enter the source at its − mark (−', hSym('v', 's'), ') and ', hR(1), ' and ', hR(2),
        ' at their + marks, so −' + n(YT.V) + ' + ' + n(YT_GIVEN[1]) + ' + ', vRk(2), ' = 0 and ', vRk(2), ' = +' + n(YT_ANS[2]) + ' V (slide 3).'] },
      { k: '3', val: -YT_ANS[3], msg: ['Check the sign of each term. Walking KVL2 clockwise you enter ', hR(2), ' at its − mark (−', vRk(2), ') and ', hR(3), ' and ', hR(4),
        ' at their + marks, so −' + n(YT_ANS[2]) + ' + ', vRk(3), ' + ' + n(YT_GIVEN[4]) + ' = 0 and ', vRk(3), ' = +' + n(YT_ANS[3]) + ' V (slide 3).'] }],
    hint: function (k) { return k === '2' ? ['Walk KVL1 clockwise: entering at + write +v, at − write −v (slide 3).'] : ['Walk KVL2 clockwise, using ', vRk(2), ' from the first box (slide 3).']; },
    solution: [H('p', {}, ['KVL1: −', hSym('v', 's'), ' + ', vRk(1), ' + ', vRk(2), ' = 0, so ', vRk(2), ' = ' + n(YT.V) + ' − ' + n(YT_GIVEN[1]) + ' = ' + n(YT_ANS[2]) + ' V.']),
      H('p', {}, ['KVL2: −', vRk(2), ' + ', vRk(3), ' + ', vRk(4), ' = 0, so ', vRk(3), ' = ' + n(YT_ANS[2]) + ' − ' + n(YT_GIVEN[4]) + ' = ' + n(YT_ANS[3]) + ' V.'])] });
  setVolts('ytf', solveLadder(YT).V, { unknown: { 2: '?', 3: '?' } });
  $('yt').appendChild($('yt-lab').parentNode);
  /** Set it up in the lab: load the Your-turn values with KVL2 walked, and scroll to the lab. */
  $('yt-lab').onclick = function () { labSet(YT, {}, { sel: 'L2' }); $('lab').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };
}
/** Slide 5 player: summary, and the checked exit ticket. */
function slide5() { summaryPlayer('s5', NOTES[5], CLIPS[5], '#slide-5 .sum'); exitTicket('s5-ticket'); }
// ── END YOUR TURN AND SUMMARY ────────────────────────────────────────────────────────────────────

// ── LAB ──────────────────────────────────────────────────────────────────────────────────────────
const LAB = Object.assign({}, LAB_DEF);
const UNIT = { V: ' V', R1: ' Ω', R2: ' Ω', R3: ' Ω', R4: ' Ω' }, UNIT_WORD = { V: ' volts', R1: ' ohms', R2: ' ohms', R3: ' ohms', R4: ' ohms' };
const LAB_ROUND = 100;                    /* per V: lab node voltages are rounded once to 0.01 V */
const LAB_GRAPH_VMIN = 1;                 /* V: smallest top of the lab graph (a 0 V source still gets an axis) */
const MIN_LOOP_NODES = 3;                 /* nodes: the fewest a traced loop can close with (no two-node loops here) */
let flip = Object.assign({}, NO_FLIP), sel = 'L1', rev = false, trace = [], closed = false, msg = '', lastWalk = '';
let LF = null, LW = null, LG = null;
/** Lab solution: node voltages rounded once to 0.01 V, so every element voltage (a difference of two of them) and every
    loop sum balances exactly as shown (PPR-C3B-006); currents unrounded (they set the dot spacing only). */
function solveLab(o) {
  const s = solveLadder(o), V = {};
  NODES.forEach(function (k) { V[k] = Math.round(s.V[k] * LAB_ROUND) / LAB_ROUND; });
  return { V: V, i: s.i };
}
/** MathML v with the element's subscript. */
function msub(k) { return k === 's' ? M('msub', {}, [M('mi', {}, ['v']), M('mi', {}, ['s'])]) : M('msub', {}, [M('mi', {}, ['v']), M('mrow', {}, [M('mi', { mathvariant: 'normal' }, ['R']), M('mn', {}, [k])])]); }
/** MathML sign before term i: + (not first), or −. */
function msign(g, i) { return g > 0 ? (i ? M('mo', {}, ['+']) : null) : M('mo', {}, ['−']); }
/** KVL terms of a walk against the drawn marks: enter at + write +v, at − write −v. */
function terms(walk, V) {
  return walk.segs.map(function (s) {
    const k = s.k, f = k !== 's' && flip[k], pl = f ? (BR[k][0] === PLUS[k] ? BR[k][1] : BR[k][0]) : PLUS[k];
    const val = (f ? -1 : 1) * elemV(k, V), g = s.from === pl ? 1 : -1;
    return { k: k, g: g, val: val, t: g * val };
  });
}
/** Whether the shown terms (each to 0.01 V) add to zero: the ✓ is written only then (DEFECT-C3B-015). */
function sumsToZero(ts) { return Math.abs(ts.reduce(function (a, x) { return a + Math.round(x.t * LAB_ROUND) / LAB_ROUND; }, 0)) < ZERO_V; }
/** The mark after a KVL row: okText when its shown terms add to zero, else a warning that they do not. */
function sumMark(ts, okText) { return sumsToZero(ts) ? H('span', { 'class': 'ok' }, [okText]) : H('span', { 'class': 'warn' }, ['✗ does not sum to zero']); }
/** The symbol terms only, as MathML children. */
function symTerms(ts) { return ts.map(function (x, i) { return [msign(x.g, i), msub(x.k)]; }); }
/** The KVL equation of a walk: symbols = numbers = sum; split puts "= numbers = sum" on a second line (the narrow side
    panel). A term of value 0 is written + 0, never − 0 (DEFECT-C3B-005). */
function eqMath(ts, split) {
  const nums = ts.map(function (x, i) {
    const n = Math.abs(x.val) < ZERO_V ? 0 : x.val, g = n === 0 ? 1 : x.g;
    return [msign(g, i), n < 0 ? [M('mo', {}, ['(']), M('mo', {}, ['−']), M('mn', {}, [fmtV(-n)]), M('mo', {}, [')'])] : M('mn', {}, [fmtV(n)])];
  });
  const sum = ts.reduce(function (a, x) { return a + x.t; }, 0);
  const rest = [M('mo', {}, ['=']), nums, M('mo', {}, ['=']), M('mn', {}, [fmtV(sum)])];
  return split ? [M('math', {}, [symTerms(ts)]), H('span', { 'class': 'eq2' }, [M('math', {}, rest)])] : M('math', {}, [symTerms(ts), rest]);
}
/** Node sequence being walked: the traced loop once closed, else the chosen loop (null while tracing). */
function activeSeq() { if (closed) return trace.concat([trace[0]]); if (trace.length) return null; const s = LOOPS[sel].slice(); return rev ? s.reverse() : s; }
/** Redraw the lab from LAB, flip, sel, rev and trace. A slider move keeps the test charge walking (DEFECT-C3B-010). */
function labDraw() {
  const c = solveLab(LAB), V = c.V;
  Object.keys(UNIT).forEach(function (k) {
    const s = $('lab-' + k); s.value = LAB[k]; s.setAttribute('aria-valuetext', LAB[k] + UNIT_WORD[k]);
    $('lab-' + k + 'o').textContent = LAB[k] + UNIT[k];
  });
  [1, 2, 3, 4].forEach(function (k) { $('lab-r' + k).textContent = ' = ' + LAB['R' + k] + ' Ω'; });
  $('lab-svgel').setAttribute('aria-label', 'Lab circuit: source ' + LAB.V + ' V, R1 ' + LAB.R1 + ' ohm, R2 ' + LAB.R2 + ' ohm, R3 ' + LAB.R3
    + ' ohm, R4 ' + LAB.R4 + ' ohm; node 1 ' + fmtV(V[1]) + ' V, node A ' + fmtV(V.A) + ' V, node B ' + fmtV(V.B) + ' V');
  LF[1].set(c.i[1]); LF[2].set(c.i[2]); LF[3].set(c.i[3]);
  const seq = activeSeq(), wk = seq ? walkPath(seq, V) : null, key = seq ? seq.join() : '';
  setVolts('lab', V, { walk: wk, flip: flip }); setNodes('lab', V, true); setLoops('lab', wk);
  LG.set(wk, wk ? V[wk.seq[0]] : 0, Math.max(LAB_GRAPH_VMIN, LAB.V)); LW.set(wk, LG, key === lastWalk);
  lastWalk = key;
  setKids($('lab-kvl'), Object.keys(LOOPS).map(function (k) {
    const ts = terms(walkPath(LOOPS[k], V), V);
    return H('div', { 'class': 'kcl' }, [H('b', {}, [LNAME[k] + ', ' + LWHERE[k]]), H('br'), eqMath(ts, true), ' ', sumMark(ts, '✓ sums to zero')]);
  }));
  const out = [];
  if (!trace.length) {
    const ts = terms(wk, V);
    out.push(H('b', {}, ['Walking ' + LNAME[sel] + ' (' + LWHERE[sel] + '), ' + (rev ? 'counterclockwise' : 'clockwise') + '.']), ' ', eqMath(ts), ' ', sumMark(ts, '✓'));
  } else {
    const seqT = closed ? trace.concat([trace[0]]) : trace;
    out.push(H('b', {}, ['Your path:']), ' ' + seqT.map(function (n) { return NN[n]; }).join(' → '));
    if (seqT.length > 1) {
      const ts = terms({ segs: seqT.slice(0, -1).map(function (a, i) { return { k: branchOf(a, seqT[i + 1]), from: a, to: seqT[i + 1] }; }) }, V);
      out.push(H('br'));
      if (closed) out.push(eqMath(ts), ' ', sumMark(ts, '✓ closed path sums to zero'));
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
      if (trace.length < MIN_LOOP_NODES) msg = 'A loop here needs at least three nodes.';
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
  flip = Object.assign({}, NO_FLIP, fl || {});
  sel = opt.sel || 'L1'; rev = !!opt.rev; trace = opt.trace || []; closed = !!opt.trace; msg = '';
  labDraw();
}
/** Build the lab: circuit, graph, chips, sliders. */
function lab() {
  mountCircuit('lab-svg', circuit, 'lab', { volts: true, nl: true });
  LF = addFlows('lab'); LW = Walker($('lab-walk')); LG = Graph($('lab-graph'));
  setKids($('lab-flip'), [1, 2, 3, 4].map(function (k) { return H('button', { 'data-k': k, 'aria-pressed': 'false', 'aria-label': 'Flip the polarity marks of R ' + k }, [hR(k)]); }));
  setKids($('lab-loops'), Object.keys(LOOPS).map(function (k) { return H('button', { 'data-l': k, 'aria-pressed': 'false' }, [LNAME[k] + ', ' + LWHERE[k]]); })
    .concat([H('button', { 'data-l': 'rev', 'aria-pressed': 'false' }, ['Reverse direction'])]));
  setKids($('lab-nodes'), NODES.map(function (k) { return H('button', { 'data-n': k }, [NN[k]]); }).concat([H('button', { 'data-n': 'clear' }, ['Clear'])]));
  /** A slider moved: take its value and redraw. */
  Object.keys(UNIT).forEach(function (k) { $('lab-' + k).addEventListener('input', function (e) { LAB[k] = +e.target.value; labDraw(); }); });
  /** A flip chip pressed: reverse that element's marks. */
  $('lab-flip').onclick = function (e) { const b = e.target.closest('button'); if (!b) return; flip[b.dataset.k] = !flip[b.dataset.k]; labDraw(); };
  /** A loop chip pressed: walk that loop, or reverse the direction; ends any trace. */
  $('lab-loops').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.l === 'rev') rev = !rev; else sel = b.dataset.l;
    trace = []; closed = false; msg = ''; labDraw();
  };
  /** A node chip pressed: add it to the traced loop (or Clear). */
  $('lab-nodes').onclick = function (e) { const b = e.target.closest('button'); if (b) traceNode(b.dataset.n); };
  /** Reset: the default values, marks and loop. */
  $('lab-reset').onclick = function () { labSet({}); };
  labDraw();
}
// ── END LAB ──────────────────────────────────────────────────────────────────────────────────────

// ── EXPERIMENTS ──────────────────────────────────────────────────────────────────────────────────
const EXP = [
  { h: ['1. Double the source'], p: ['Raise the source from 12 V to 24 V. Before you look: what happens to each resistor\'s voltage, and do the loop sums stay at zero?'],
    /** Load this experiment into the lab. */
    set: function () { labSet({ V: 24 }, {}, { sel: 'LO' }); },
    a: ['Every voltage doubles: 12, 12, 8 and 4 V. Node A goes to 12 V and node B to 4 V. All three loop sums stay at zero.'] },
  { h: ['2. Share the right-hand path equally'], p: ['Choose ', hR(3), ' and ', hR(4), ' so they get equal voltages while ', vRk(2), ' stays at 6 V. What values work? Set the sliders and check.'],
    /** Load this experiment into the lab. */
    set: function () { labSet({ R3: 3, R4: 3 }, {}, { sel: 'L2' }); },
    a: ['With ', vRk(2), ' = 6 V, Ohm\'s law gives ', hSym('i', 2), ' = 6 / 3 = 2 A. KVL1 gives ', vRk(1), ' = 12 − 6 = 6 V, so ', hSym('i', 1), ' = 6 / 2 = 3 A. KCL at node A gives ',
      hSym('i', 3), ' = 3 − 2 = 1 A. KVL2 gives ', vRk(3), ' + ', vRk(4), ' = 6 V, so ', hR(3), ' + ', hR(4), ' = 6 Ω. Equal voltages with equal current need equal resistors: 3 Ω each, 3 V each.'] },
  { h: ['3. Flip two polarity marks'], p: ['Flip the marks on ', hR(2), ' and ', hR(3), '. Predict the value each one shows, then check the loop sums.'],
    /** Load this experiment into the lab. */
    set: function () { labSet({}, { 2: true, 3: true }, { sel: 'L2' }); },
    a: [vRk(2), ' = −6 V and ', vRk(3), ' = −4 V. The marks changed, the circuit did not, and every loop sum is still zero.'] },
  { h: ['4. Trace a loop the other way'], p: ['Trace node A → reference → node B → node A. Predict each term and the total. Is this a new independent equation?'],
    /** Load this experiment into the lab. */
    set: function () { labSet({}, {}, { trace: ['A', 'R', 'B'] }); },
    a: ['+', vRk(2), ' − ', vRk(4), ' − ', vRk(3), ' = 6 − 2 − 4 = 0. It is KVL2 walked the other way, the same equation times −1, so it adds nothing new.'] }
];
// ── END EXPERIMENTS ──────────────────────────────────────────────────────────────────────────────

// ── START ────────────────────────────────────────────────────────────────────────────────────────
/** Throw if a drawn or given value disagrees with the circuit core. */
function checkModel() {
  const s = solveLadder(LAB_DEF);
  Object.keys(V0).forEach(function (k) { if (Math.abs(s.V[k] - V0[k]) > ZERO_V) throw new Error('default node voltage ' + k + ' disagrees with the circuit core'); });
  Object.keys(C3A_I).forEach(function (k) { if (Math.abs(s.i[k] - C3A_I[k]) > ZERO_I) throw new Error('default current ' + k + ' disagrees with the circuit core'); });
  Object.keys(YT_GIVEN).forEach(function (k) { if (Math.abs(ytV(+k) - YT_GIVEN[k]) > ZERO_V) throw new Error('Your-turn given v_R' + k + ' disagrees with the circuit core'); });
  Object.keys(YT_ANS).forEach(function (k) { if (Math.abs(ytV(+k) - YT_ANS[k]) > ZERO_V) throw new Error('Your-turn answer v_R' + k + ' disagrees with the circuit core'); });
}
/** Check the model, then build every part of the page. */
function startLecture() {
  checkModel();
  initTheme(); initMotion();
  opening(); slide1(); slide2(); slide3(); slide4(); yourTurnKVL(); slide5(); lab(); experimentCards(EXP);
}
// ── END START ────────────────────────────────────────────────────────────────────────────────────
