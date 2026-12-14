/* ═══ KCL KIT ═══
   ECE 2003 Circuit Analysis Lectures — reusable pieces for Kirchhoff's current law, first used by C3a v3.2.0 and meant
   for later lectures and tools: (1) a circuit description (netlist + drawing layout) solved with the circuit core;
   (2) a node-by-node KCL builder (any branch list, any reference arrows, arrows the student flips); (3) closed-surface
   sums; (4) a schematic view with nodes lit, branches lit, reference arrows, charge dots (density ∝ current) whose
   colour can mark charge entering (green) and leaving (orange) a chosen node, and a closed surface around any set of
   nodes.
   TOC: CONSTANTS · TEXT HELPERS · LADDER CIRCUIT · KCL BUILDER · CLOSED SURFACE · SCHEMATIC VIEW
   Sign conventions: a branch's reference arrow runs from node `from` to node `to`; its current i is positive when
   charge flows along the arrow. KCL is written entering +, leaving −. The circuit core's own convention (current a → b
   through each element) is converted here, branch by branch. Units: V, A, Ω; drawing in px of a 700 × 320 viewBox. */
/* ═══ CONSTANTS ═══ */
const KCLKIT_VERSION = '0.1.0';
const KCL_DOT = { plain: '#2563eb', enter: '#16a34a', leave: '#ea580c' };   /* dot fills: current, entering, leaving (non-text) */
const KCL_TEXT = { enter: 't-enter', leave: 't-leave' };                     /* CSS classes for entering / leaving text */
const KCL_ZERO = 1e-9;          /* A: a KCL sum below this is shown as exactly 0 */

/* ═══ TEXT HELPERS ═══ */
/** Replace an SVG text's content, with _{sub} markup. */
function setSvgText(t, text) {
  while (t.firstChild) t.removeChild(t.firstChild);
  const re = /_\{([^}]*)\}|\^\{([^}]*)\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) t.appendChild(document.createTextNode(text.slice(last, m.index)));
    const s = svgEl('tspan', { 'baseline-shift': m[1] !== undefined ? 'sub' : 'super', 'class': 'subsup' }, t);
    s.textContent = m[1] !== undefined ? m[1] : m[2];
    last = re.lastIndex;
  }
  if (last < text.length) t.appendChild(document.createTextNode(text.slice(last)));
}
/** Current in amperes with one decimal ("3.0 A", "−2.0 A"). */
function fmtA(x) { return num(Math.abs(x) < KCL_ZERO ? 0 : x, 1) + ' A'; }

/* ═══ LADDER CIRCUIT ═══ v_s with R1 in series, then R2 in parallel with (R3 in series with R4).
   Nodes: '1' (source + and R1), 'A' (R1, R2, R3), 'B' (R3, R4), '0' (reference). Five branches. */
const LADDER = { VS: 12, R1: 2, R2: 3, R3: 4, R4: 2 };   /* V, Ω: currents i_s = i1 = 3 A, i2 = 2 A, i3 = i4 = 1 A */
const LADDER_NODES = ['1', 'A', 'B', '0'];
const LADDER_NODE_NAMES = { '1': 'node 1', A: 'node A', B: 'node B', '0': 'reference node' };
/** The five branches with their default reference arrows (from → to) and labels. */
function ladderBranches() {
  return [
    { id: 's', label: 'i_{s}', from: '0', to: '1', el: 'source' },    /* up through the source, out of + */
    { id: '1', label: 'i_{1}', from: '1', to: 'A', el: 'R_{1}' },
    { id: '2', label: 'i_{2}', from: 'A', to: '0', el: 'R_{2}' },
    { id: '3', label: 'i_{3}', from: 'A', to: 'B', el: 'R_{3}' },
    { id: '4', label: 'i_{4}', from: 'B', to: '0', el: 'R_{4}' }
  ];
}
/** Netlist for the circuit core (element a → b is the default arrow, except the source: a = +). */
function ladderNet(p) {
  return { elements: [
    { id: 's', type: 'V', a: '1', b: '0', value: p.VS },
    { id: '1', type: 'R', a: '1', b: 'A', value: p.R1 },
    { id: '2', type: 'R', a: 'A', b: '0', value: p.R2 },
    { id: '3', type: 'R', a: 'A', b: 'B', value: p.R3 },
    { id: '4', type: 'R', a: 'B', b: '0', value: p.R4 }
  ] };
}
/** Solve the ladder: node voltages (V) and the physical current of each branch along its DEFAULT arrow (A). */
function solveLadder(p) {
  const s = solveDC(ladderNet(p));
  return { p: p, V: { '1': s.V('1'), A: s.V('A'), B: s.V('B'), '0': 0 },
    i: { s: -s.i('s'), '1': s.i('1'), '2': s.i('2'), '3': s.i('3'), '4': s.i('4') } };   /* source: core gives + → − inside */
}

/* ═══ KCL BUILDER ═══ */
/** Current of branch b along its CURRENT arrow, from currents along the default arrows (a flipped arrow negates). */
function branchI(b, iDefault) { return b.flip ? -iDefault[b.id] : iDefault[b.id]; }
/** Arrow ends of branch b as drawn now (a flipped arrow swaps from and to). */
function arrowEnds(b) { return b.flip ? { from: b.to, to: b.from } : { from: b.from, to: b.to }; }
/** KCL at one node, entering +: {node, terms: [{b, sign, i}], sum}. */
function kclAt(node, branches, iDefault) {
  const terms = [];
  branches.forEach(function (b) {
    const e = arrowEnds(b);
    if (e.to === node) terms.push({ b: b, sign: 1, i: branchI(b, iDefault) });
    else if (e.from === node) terms.push({ b: b, sign: -1, i: branchI(b, iDefault) });
  });
  const sum = terms.reduce(function (s, t) { return s + t.sign * t.i; }, 0);
  return { node: node, terms: terms, sum: Math.abs(sum) < KCL_ZERO ? 0 : sum };
}
/** The KCL equation in symbols, e.g. "i_{1} − i_{2} − i_{3} = 0" (markup for eq()). */
function kclSymbols(k) {
  return k.terms.map(function (t, n) { return (t.sign > 0 ? (n ? ' + ' : '') : (n ? ' − ' : '−')) + t.b.label; }).join('') + ' = 0';
}
/** The KCL equation with numbers, e.g. "3.0 − 2.0 − 1.0 = 0" (a negative current in brackets). */
function kclNumbers(k, dec) {
  const d = dec === undefined ? 1 : dec;
  return k.terms.map(function (t, n) {
    const v = Math.abs(t.i) < KCL_ZERO ? 0 : t.i, s = v < 0 ? '(' + num(v, d) + ')' : num(v, d);
    return (t.sign > 0 ? (n ? ' + ' : '') : (n ? ' − ' : '−')) + s;
  }).join('') + ' = ' + num(k.sum, d);
}
/** Sum of the KCL equations of every node in the list: each branch's terms (+ and −) and the total (should be 0 = 0). */
function kclSumAll(nodes, branches, iDefault) {
  const rows = nodes.map(function (n) { return kclAt(n, branches, iDefault); });
  const total = rows.reduce(function (s, r) { return s + r.sum; }, 0);
  return { rows: rows, total: Math.abs(total) < KCL_ZERO ? 0 : total };
}

/* ═══ CLOSED SURFACE ═══ */
/** KCL over a closed surface around the node set: crossing branches (entering +) and inside branches (they cancel). */
function surfaceAt(set, branches, iDefault) {
  const inside = [], terms = [];
  branches.forEach(function (b) {
    const e = arrowEnds(b), fi = set.indexOf(e.from) >= 0, ti = set.indexOf(e.to) >= 0;
    if (fi && ti) inside.push(b);
    else if (ti) terms.push({ b: b, sign: 1, i: branchI(b, iDefault) });
    else if (fi) terms.push({ b: b, sign: -1, i: branchI(b, iDefault) });
  });
  const sum = terms.reduce(function (s, t) { return s + t.sign * t.i; }, 0);
  return { set: set, terms: terms, inside: inside, sum: Math.abs(sum) < KCL_ZERO ? 0 : sum };
}

/* ═══ SCHEMATIC VIEW ═══ layout data for the ladder, then a view that draws any layout of the same form:
   wires (polylines), elements (kind, ends, labels), nodes (wire polylines to light, label), branch arrows (a segment in
   the default direction plus a label point), routes (closed loops for the dots, one branch id per segment). */
const LADDER_GEO = { XS: 90, XA: 330, XB: 540, YT: 52, YB: 166, YG: 282 };   /* px */
/** Point where a resistor's zig-zag body starts and ends between two points (same rule as symResistor). */
function resBody(x1, y1, x2, y2) {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const body = Math.min(len - 2 * SYM.lead, 60), start = (len - body) / 2;
  return [[x1 + ux * start, y1 + uy * start], [x1 + ux * (start + body), y1 + uy * (start + body)]];
}
/** The ladder's drawing layout. */
function ladderLayout() {
  const G = LADDER_GEO, XS = G.XS, XA = G.XA, XB = G.XB, YT = G.YT, YB = G.YB, YG = G.YG;
  const SRC = [XS, (YT + YG) / 2];
  const r1 = resBody(XS, YT, XA, YT), r2 = resBody(XA, YT, XA, YG), r3 = resBody(XB, YT, XB, YB), r4 = resBody(XB, YB, XB, YG);
  return {
    elements: [
      { id: 's', kind: 'V', a: [XS, SRC[1] - SYM.srcR - 2], b: [XS, SRC[1] + SYM.srcR + 2], name: 'v_{s}', value: function (p) { return num(p.VS, 1) + ' V'; }, lx: XS - 28, ly: SRC[1] + 5, anchor: 'end' },
      { id: '1', kind: 'R', a: [XS, YT], b: [XA, YT], name: 'R_{1}', value: function (p) { return num(p.R1, 1) + ' Ω'; }, lx: (XS + XA) / 2, ly: YT - 16, anchor: 'middle', inline: true },
      { id: '2', kind: 'R', a: [XA, YT], b: [XA, YG], name: 'R_{2}', value: function (p) { return num(p.R2, 1) + ' Ω'; }, lx: XA - 16, ly: (YT + YG) / 2 + 5, anchor: 'end' },
      { id: '3', kind: 'R', a: [XB, YT], b: [XB, YB], name: 'R_{3}', value: function (p) { return num(p.R3, 1) + ' Ω'; }, lx: XB + 16, ly: (YT + YB) / 2 + 5, anchor: 'start' },
      { id: '4', kind: 'R', a: [XB, YB], b: [XB, YG], name: 'R_{4}', value: function (p) { return num(p.R4, 1) + ' Ω'; }, lx: XB + 16, ly: (YB + YG) / 2 + 5, anchor: 'start' }
    ],
    wires: [
      [[XS, SRC[1] - SYM.srcR - 2], [XS, YT]],
      [[XA, YT], [XB, YT]],
      [[XS, SRC[1] + SYM.srcR + 2], [XS, YG], [XB, YG]]
    ],
    junctions: [[XA, YT], [XA, YG], [XB, YB]],
    nodes: {
      '1': { wires: [[[XS, SRC[1] - SYM.srcR], [XS, YT], r1[0]]], label: [XS - 12, YT - 10, 'end'], name: '1' },
      A: { wires: [[r1[1], [XA, YT], [XB, YT], r3[0]], [[XA, YT], r2[0]]], label: [XA, YT - 30, 'middle'], name: 'A' },
      B: { wires: [[r3[1], [XB, YB], r4[0]]], label: [XB - 14, YB + 5, 'end'], name: 'B' },
      '0': { wires: [[[XS, SRC[1] + SYM.srcR], [XS, YG], [XB, YG], r4[1]], [[XA, YG], r2[1]]], label: [(XA + XB) / 2, YG + 26, 'middle'], name: 'ref' }
    },
    /* reference arrows in the default direction, beside the element, and where the current label goes */
    arrows: {
      s: { seg: [XS + 22, SRC[1] + 26, XS + 22, SRC[1] - 26], lx: XS + 30, ly: SRC[1] + 46, anchor: 'start' },
      '1': { seg: [(XS + XA) / 2 - 24, YT + 18, (XS + XA) / 2 + 24, YT + 18], lx: (XS + XA) / 2, ly: YT + 40, anchor: 'middle' },
      '2': { seg: [XA + 20, (YT + YG) / 2 - 24, XA + 20, (YT + YG) / 2 + 24], lx: XA + 30, ly: (YT + YG) / 2 + 5, anchor: 'start' },
      '3': { seg: [XB - 20, (YT + YB) / 2 - 20, XB - 20, (YT + YB) / 2 + 20], lx: XB - 30, ly: (YT + YB) / 2 + 5, anchor: 'end' },
      '4': { seg: [XB - 20, (YB + YG) / 2 - 20, XB - 20, (YB + YG) / 2 + 20], lx: XB - 30, ly: (YB + YG) / 2 + 5, anchor: 'end' }
    },
    /* dot routes: closed loops; i(iDefault) is the loop's current along pts; segs names the branch each segment is in */
    routes: [
      { key: 'L2', pts: [[XS, YG], [XS, YT], [XA, YT], [XA, YG], [XS, YG]], segs: ['s', '1', '2', '0'], i: function (I) { return I['2']; } },
      { key: 'L3', pts: [[XS, YG], [XS, YT], [XA, YT], [XB, YT], [XB, YB], [XB, YG], [XA, YG], [XS, YG]], segs: ['s', '1', '3', '3', '4', '0', '0'], i: function (I) { return I['3']; }, offset: 0.5 }
    ]
  };
}

/** Draw a schematic from a layout. Returns the view: parts (for cues), setFlow(iDefault, colourNode), litNodes(ids),
    litBranches(ids), setArrows(branches, iDefault, show, colourNode), setSurface(set, branches), setValues(p). */
function schematicView(st, L, o) {
  o = o || {};
  const parts = { surf: st.part(true), glow: st.part(true), wires: st.part(true), flow: st.part(true), els: {}, arrows: st.part(true), labels: st.part(true), nodeLbl: st.part(true) };
  L.wires.forEach(function (w) { symWire(parts.wires, w); });
  L.junctions.forEach(function (p) { symDot(parts.wires, p[0], p[1]); });
  const valT = {}, elG = {};
  L.elements.forEach(function (e) {
    const g = st.part(); parts.els[e.id] = g; elG[e.id] = g;
    if (e.kind === 'V') symVSource(g, e.a[0], e.a[1], e.b[0], e.b[1]); else symResistor(g, e.a[0], e.a[1], e.b[0], e.b[1]);
    const nameT = svgText(g, e.lx, e.ly - (e.inline ? 0 : 9), '', 'lbl', e.anchor);
    valT[e.id] = svgText(g, e.lx + (e.inline ? 0 : 0), e.ly + (e.inline ? 0 : 9), '', 'small', e.anchor);
    if (e.inline) { setSvgText(nameT, ''); valT[e.id].setAttribute('class', 'lbl'); valT[e.id].dataset.name = e.name; }
    else setSvgText(nameT, e.name);
  });
  const nodeT = {};
  Object.keys(L.nodes).forEach(function (id) { const n = L.nodes[id]; nodeT[id] = svgText(parts.nodeLbl, n.label[0], n.label[1], n.name, 'nodeLbl', n.label[2]); });
  const flow = flowLayer(parts.flow);
  let arrowEls = [];
  /** Show element values for parameters p. */
  function setValues(p) {
    L.elements.forEach(function (e) {
      const v = e.value(p);
      setSvgText(valT[e.id], valT[e.id].dataset.name ? valT[e.id].dataset.name + ' = ' + v : v);
    });
  }
  /** Dots for the default-arrow currents; with colourNode, segments in branches entering it are green, leaving orange. */
  function setFlow(iDefault, colourNode, branches) {
    flow.set(L.routes.map(function (r) {
      const i = r.i(iDefault);
      let cols = KCL_DOT.plain;
      if (colourNode && branches) {
        cols = r.segs.map(function (bid, k) {
          const b = branches.find(function (x) { return x.id === bid; });
          if (!b) return KCL_DOT.plain;
          /* physical direction of this segment's charge: along the route if i > 0; the branch enters the node when the
             physical flow in the branch runs toward it */
          const phys = iDefault[b.id] >= 0 ? { from: b.from, to: b.to } : { from: b.to, to: b.from };
          return phys.to === colourNode ? KCL_DOT.enter : phys.from === colourNode ? KCL_DOT.leave : KCL_DOT.plain;
        });
      }
      return { key: r.key, pts: r.pts, colors: cols, i: i, offset: r.offset || 0 };
    }));
  }
  /** Light the wires of the listed nodes. */
  function litNodes(ids) {
    clear(parts.glow);
    (ids || []).forEach(function (id) { L.nodes[id].wires.forEach(function (w) { symWire(parts.glow, w, 'nodeGlow'); }); });
    Object.keys(nodeT).forEach(function (id) { nodeT[id].classList.toggle('lit', (ids || []).indexOf(id) >= 0); });
  }
  /** Light the listed branches (their elements). */
  function litBranches(ids) { Object.keys(elG).forEach(function (id) { elG[id].classList.toggle('brLit', (ids || []).indexOf(id) >= 0); }); }
  /** Reference arrows of the branches with labels; values when show = 'values', '?' for ids in hide; colourNode marks
      the arrows entering (green) and leaving (orange) that node. */
  function setArrows(branches, iDefault, show, colourNode, hide) {
    clear(parts.arrows); clear(parts.labels); arrowEls = [];
    if (!show) return;
    branches.forEach(function (b) {
      const a = L.arrows[b.id], s = a.seg, e = arrowEnds(b);
      const cls = colourNode ? (e.to === colourNode ? ' enterA' : e.from === colourNode ? ' leaveA' : '') : '';
      const g = b.flip ? symArrow(parts.arrows, s[2], s[3], s[0], s[1], 'iarrow' + cls) : symArrow(parts.arrows, s[0], s[1], s[2], s[3], 'iarrow' + cls);
      arrowEls.push(g);
      const t = svgText(parts.labels, a.lx, a.ly, '', 'lbl bold' + (cls ? (cls === ' enterA' ? ' t-enter' : ' t-leave') : ''), a.anchor);
      const val = hide && hide.indexOf(b.id) >= 0 ? '?' : show === 'values' ? fmtA(branchI(b, iDefault)) : '';
      setSvgText(t, b.label + (val ? ' = ' + val : ''));
    });
  }
  /** A closed surface around the node set: the union of a band over the nodes' wires and every branch with both ends
      inside, drawn as an outlined region (all edge strokes first, then all fills, so only the outer boundary shows). */
  function setSurface(set, branches) {
    clear(parts.surf);
    if (!set || !set.length) return;
    const segs = [];
    set.forEach(function (id) { L.nodes[id].wires.forEach(function (w) { segs.push(w); }); });
    (branches || []).forEach(function (b) {
      if (set.indexOf(b.from) >= 0 && set.indexOf(b.to) >= 0) {
        const e = L.elements.find(function (x) { return x.id === b.id; });
        segs.push([e.a, e.b]);
      }
    });
    segs.forEach(function (w) { symWire(parts.surf, w, 'surfEdge'); });
    segs.forEach(function (w) { symWire(parts.surf, w, 'surfFill'); });
  }
  return { parts: parts, flow: flow, setValues: setValues, setFlow: setFlow, litNodes: litNodes, litBranches: litBranches, setArrows: setArrows, setSurface: setSurface, nodeT: nodeT };
}
