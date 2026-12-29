/* ═══ APP ═══ state, the four tabs, dragging, checking an answer.
   TOC: STATE · SMALL PARTS · AXES · TRANSFORM · INVERSE · DRAG A POLE · CHECK MY ANSWER · FACTORING · REFERENCE · PAGE · START */
{
  const { h } = Draw, E = LaplaceEngine, { m } = MT, $ = id => document.getElementById(id);

  /* ═══ STATE ═══ */
  const CIRC = {
    C25: { fwd: '(12 - 8e^(-5t))u(t)', inv: '(4s + 60)/(s(s + 5))', t: ['v', 'C'], s: 'V', unit: 'V', cls: 'blue', box: 'v', say: 'Lecture C25: capacitor voltage', about: 'C25’s RC circuit: 12 V, 2 kΩ and 100 µF, with the capacitor starting at 4 V.' },
    C26: { fwd: '-0.3203e^(-5000t)sin(31225t)u(t)', inv: '-10^4/(s^2 + 10^4 s + 10^9)', t: ['i', ''], s: 'I', unit: 'A', cls: 'red', box: 'i', say: 'Lecture C26: series RLC current', about: 'C26’s series RLC circuit: 10 Ω, 1 mH and 1 µF, with 10 V on the capacitor at the start.' }
  };
  const FNS = [['u(t)', 'u(t)'], ['e^(-at)u(t)', 'e^{−at}u(t)'], ['t u(t)', 't\u202fu(t)'], ['t^n u(t)', 't^{n}u(t)'], ['sin(ωt)u(t)', 'sin(ωt)u(t)'], ['cos(ωt)u(t)', 'cos(ωt)u(t)'], ['e^(-at)sin(ωt)u(t)', 'e^{−at}sin(ωt)u(t)'], ['e^(-at)cos(ωt)u(t)', 'e^{−at}cos(ωt)u(t)'], ['t e^(-at)u(t)', 't\u202fe^{−at}u(t)'], ['δ(t)', 'δ(t)']];
  const OPS = [[' + ', '+', 'Plus'], [' - ', '−', 'Minus'], ['*', '×', 'Times'], ['/', '÷', 'Divided by']];
  const INV = [['1/(s + 2)', 'One simple pole'], ['(2s + 3)/(s^2 + 5s + 6)', 'Two simple poles'], ['(3s + 1)/(s + 2)^3', 'A repeated pole'], ['(s + 3)/(s^2 + 2s + 5)', 'A complex pair'], ['(5s^2 + 3s + 2)/((s + 1)(s^2 + 4))', 'Mixed']];
  const FAC = [['s^2 + 5s + 6', 'Quadratic'], ['s^3 + 6s^2 + 11s + 6', 'Cubic'], ['s^3 + 6s^2 + 12s + 8', 'Triple root'], ['s^4 + 5s^3 + 9s^2 + 7s + 2', 'Degree 4'], ['s^2 + 2s + 5', 'Complex roots'], ['s^3 + s^2 + 4s + 4', 'Real and complex'], ['2s^3 + 10s^2 + 16s + 8', 'Leading 2']];
  const RANGE = { a: [.1, 10, 2, .1], α: [.1, 10, 2, .1], w: [.1, 20, 4, .1], n: [1, 10, 2, 1], b: [.1, 10, 1, .1], c: [.1, 10, 1, .1], d: [.1, 10, 1, .1] }, OTHER = [.1, 20, 1, .1];   /* min, max, start, step: today's slider ranges */
  let S = { view: 'fwd', fwd: 'e^(-at)sin(ωt)u(t)', inv: INV[1][0], fac: FAC[1][0], mine: '', env: {}, mode: 'show', ref: 'pairs', dark: false };
  const undo = {}, AX = {};
  let DR = null;        /* poles moved by hand: {text, orig, list, N, pre, before, G, at} */
  let held = null;      /* the drag under way */

  /* ═══ SMALL PARTS ═══ */
  const letterName = x => (x === 'w' ? 'ω' : x);
  /** Runs work and gives {ok} or {bad: message}; anything that is not a reading problem is reported as such. */
  function attempt(work) {
    try { return { ok: work() }; } catch (e) { if (!(e instanceof E.ReadError)) { console.error(e); return { bad: 'This tool could not work that one out. Try writing it another way.' }; } return { bad: e.message }; }
  }
  /** Shows what was read, or what stopped the reading. */
  function readBack(id, lhs, r, hint) {
    const el = $(id + 'Read'), f = $(id); el.replaceChildren(); el.classList.remove('bad');
    f.setAttribute('aria-invalid', !!r.bad && !hint);
    const tree = hint ? null : r.ok ? r.ok.tree : attempt(() => E.parse(S[id])).ok;
    if (hint) el.append(hint); else if (r.bad) el.append(h('div', { class: 'bad', style: 'flex-basis:100%' }, r.bad));
    if (tree) el.append(h('span', { class: 'small' }, 'Read as'), m(`${lhs} = ${MT.typed(tree)}`));
    if (r.bad && !hint) { const t = whole(S[id]); if (t && /degree is higher/.test(r.bad)) el.append(h('div', { style: 'flex-basis:100%' }, 'Did you mean the whole top over the whole bottom? ', h('button', { onclick: () => replace(id, t) }, 'Use ', m(MT.typed(E.parse(t)))))); }
    if (tree) for (const x of notices(tree, S[id])) el.append(h('div', { class: 'small', style: 'flex-basis:100%' }, x));
  }
  /** 3s+7/(s(s+1)) with the brackets it probably needs: (3s+7)/(s(s+1)). '' when there is no single "/" outside brackets. */
  function whole(text) {
    let d = 0, at = -1, sums = 0; for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === '(') d++; else if (c === ')') d--; else if (!d && c === '/') { if (at >= 0) return ''; at = i; } else if (!d && i && /[+\-−]/.test(c) && !/[*/^eE(]\s*$/.test(text.slice(0, i))) sums++; }
    if (at < 0 || !sums) return ''; const t = `(${text.slice(0, at).trim()})/(${text.slice(at + 1).trim()})`; return attempt(() => invert(t)).ok ? t : '';
  }
  const TURN = 2 * Math.PI;
  /** Two easy slips that still read as something: degrees typed bare, and 10k or 5m typed as a number. */
  function notices(tree, text) {
    const out = []; const go = n => { if (!n) return; if (n.o === 'f' && /^(sin|cos)$/.test(n.v) && /^[+-]$/.test(n.a.o)) for (const x of [n.a.a, n.a.b]) if (x.o === 'num' && +x.v > TURN) out.push(`${x.v} is read as ${x.v} radians. For degrees, type ${x.v}°.`); go(n.a); go(n.b); }; go(tree);
    const u = /\d([kmunpMG])(?![a-zA-Z(^])|\d([kmunp])[AVsFH](?![a-z(])/.exec(text); if (u) out.push(`The ${u[1] || u[2]} after the number is read as a letter with its own slider. Type sizes as powers of ten: 10k is 1e4, 10m is 1e-2.`);
    return out;
  }
  /** One slider for each letter in the entry; built again only when the letters change. */
  function sliders(id, letters, change) {
    const box = $(id + 'Sliders'), key = letters.join(); for (const x of letters) if (!(x in S.env)) S.env[x] = (RANGE[x] || OTHER)[2];
    if (box.dataset.key === key) { for (const x of letters) { const t = $(id + '-t-' + x), r = $(id + '-r-' + x); if (document.activeElement !== t) t.value = S.env[x]; if (document.activeElement !== r) { r.max = Math.max((RANGE[x] || OTHER)[1], S.env[x]); r.value = S.env[x]; } } return; }
    box.dataset.key = key; box.replaceChildren();
    for (const x of letters) {
      const [lo, hi, , st] = RANGE[x] || OTHER, v = S.env[x], name = letterName(x);
      const set = (y, from) => { if (!Number.isFinite(y) || (x === 'n' && (y < 0 || y > 20 || y % 1))) { from.setAttribute('aria-invalid', true); return; } from.setAttribute('aria-invalid', false); S.env[x] = y; change(); };
      const r = h('input', { type: 'range', id: `${id}-r-${x}`, min: Math.min(lo, v), max: Math.max(hi, v), step: st, value: v, 'aria-label': name + ' slider', oninput: e => set(+e.target.value, e.target) });
      const t = h('input', { type: 'text', inputmode: 'decimal', id: `${id}-t-${x}`, value: v, 'aria-label': name + ' value', autocomplete: 'off', oninput: e => { const y = e.target.value.trim() === '' ? NaN : Number(e.target.value.replace('−', '-')); if (Number.isFinite(y)) { r.max = Math.max(hi, y); r.min = Math.min(lo, y); r.value = y; } set(y, e.target); }, onblur: e => { e.target.value = S.env[x]; e.target.setAttribute('aria-invalid', false); } });
      box.append(h('div', { class: 'sl' }, h('b', {}, m(name)), r, t));
    }
  }
  /** Fills a steps box only while it is open, and keeps open lines open. */
  function steps(id, make) {
    const box = $(id + 'StepsBox'), el = $(id + 'Steps'); box.hidden = !make; box.make = make; if (!make || !box.open) { el.replaceChildren(); return; }
    const open = [...el.querySelectorAll('details.step')].map((d, i) => d.open ? i : -1).filter(i => i >= 0); open.first = !el.childElementCount;
    el.replaceChildren(...Steps.show(make(), open));
  }
  const swatch = (cls, dash, text) => h('span', {}, h('span', { class: `keyline ${dash ? 'dash ' : ''}k-${cls}` }), text);

  /* ═══ AXES ═══ */
  /** Time and height of the plot. While only a slider or a pole moves they stay put, so the curve is what moves. */
  function axes(id, key, need, fns, wmax, imp, frozen) {
    const a = AX[id], keep = a && a.key === key, T = keep && (frozen || (need <= a.T * 1.01 && need >= a.T / 5)) ? a.T : need;
    if (keep && frozen) return a;
    const [lo, hi] = Plots.limits(fns, T, wmax, imp);
    const y = keep && T === a.T && lo >= a.y[0] && hi <= a.y[1] && (hi - lo) > (a.y[1] - a.y[0]) / 3 ? a.y : [lo, hi];
    return (AX[id] = { key, T, y });
  }

  /* ═══ TRANSFORM ═══ */
  function doFwd() {
    const text = S.fwd, c = Object.values(CIRC).find(x => x.fwd === text), fn = c ? c.t[0] + (c.t[1] ? `_{${c.t[1]}}` : '') + '(t)' : 'f(t)', Fn = (c ? c.s : 'F') + '(s)';
    $('fwdName').replaceChildren(m(fn));
    const empty = !text.trim(), r = empty ? { bad: 1 } : attempt(() => { const tree = E.parse(text), L = E.letters(tree, 't'); return { tree, L }; });
    const L = r.ok ? r.ok.L : []; if (r.ok) sliders('fwd', L, doFwd); else if (empty) sliders('fwd', [], doFwd);
    const w = r.ok ? attempt(() => { const terms = E.readf(text, S.env); return { terms, T: E.transform(terms) }; }) : r;
    readBack('fwd', fn, w.bad ? w : r, empty && 'Type a function of t, or press one below.');
    const out = $('fwdOut'); out.replaceChildren();
    if (w.bad) { steps('fwd', null); $('fwdPlot').replaceChildren(); $('fwdCap').textContent = ''; return; }
    const { terms, T } = w.ok, W = T.groups.length ? Steps.forward(T, r.ok.tree, { f: fn, F: Fn }) : null;
    const ans = h('div', { class: 'answer ' + (c ? c.box : '') }, h('div', { class: 'name' }, 'The transform'), h('div', { class: 'big' }, m(`${Fn} = ${W ? W.text : '0'}`)));
    if (W && W.one) ans.append(h('div', { class: 'also' }, m(`= ${W.one}`), ' over one denominator'));
    if (W) ans.append(h('div', { class: 'also' }, 'Converges for ', m(W.region)));
    out.append(ans);
    if (W) out.append(h('div', { class: 'bar', style: 'margin-top:8px' }, h('button', { class: 'quiet', onclick: () => { const t = asText(T.F); if (c) S.inv = c.inv; else S.inv = t; DR = null; $('inv').value = S.inv; view('inv'); $('inv').focus(); } }, 'Take this to Inverse')));
    steps('fwd', W && (() => W.steps));
    const f = E.timeFn(terms), poles = T.groups.filter(g => g.kind !== 'impulse').map(g => ({ re: g.a.num(), im: g.w ? g.w.num() : 0, m: g.n + 1 })), del = T.groups.map(g => g.t0.num()), wmax = Math.max(0, ...poles.map(p => p.im));
    const imp = T.groups.filter(g => g.kind === 'impulse').map(g => ({ t: g.t0.num(), c: g.c.num(), text: Steps.plainImp(g) }));
    const A = axes('fwd', text, E.span(poles, del), [f], wmax, imp);
    Plots.time($('fwdPlot'), { ...A, wmax, curves: [{ f, cls: c ? c.cls : 'orange' }], jumps: del, impulses: imp, name: c ? c.t : ['f', ''], unit: c ? c.unit : '', cls: c ? c.cls : 'orange' });
    $('fwdCap').textContent = c ? c.about : L.length ? 'Move a slider: the curve moves and the axes stay put while it fits.' : '';
  }
  const late = t0 => MT.plainNum(t0).replace(/^1$/, '');
  /** F(s) as text for the Inverse entry. */
  const asText = F => F.length ? F.map(b => { const n = MT.plain(b.N), d = MT.plain(b.D), t = d === '1' ? n : `${/ /.test(n) ? `(${n})` : n}/(${d})`, z = b.t0.num(); return z ? `e^(-${late(b.t0)}s)*(${t})` : t; }).join(' + ') : '0';

  /* ═══ INVERSE ═══ */
  /** What was divided out or cancelled between the typed fraction and N/D. */
  function changed(tree, b) {
    try {
      let n = tree; while (n.o === 'neg') n = n.a; if (n.o !== '/') return null;
      const [t, d] = [n.a, n.b].map(x => E.readTree(x, S.env)); if (t.length !== 1 || d.length !== 1 || t[0].D.length > 1 || d[0].D.length > 1 || !d[0].t0.zero) return null;
      const p = d[0].N, lead = p[p.length - 1].div(d[0].D[0]), cut = p.length - b.D.length; return { lead: lead.eq(E.q(1)) ? null : lead, cut };
    } catch (e) { return null; }
  }
  /** Reads and inverts one F(s). */
  function invert(text) {
    const tree = E.parse(text), L = E.letters(tree, 's'); for (const x of L) if (!(x in S.env)) S.env[x] = (RANGE[x] || OTHER)[2];
    const F = E.readF(text, S.env), I = E.inverse(F); for (const b of I.blocks) b.x = Steps.expand(b);
    return { tree, L, F, I };
  }
  /** The two theorems beside the values the answer itself gives. */
  function ends(F, I, A) {
    const th = E.theorems(F); th.f0 = I.f(0); const slow = Math.min(...I.poles.map(p => -p.re).filter(x => x > 0)), last = Math.max(0, ...I.blocks.map(b => b.t0.num())); th.fEnd = I.f(last + (Number.isFinite(slow) ? 60 / slow : 1)); /* the answer itself, long after everything has died out */ th.scale = Math.max(Math.abs(A.y[0]), Math.abs(A.y[1])); return th;
  }
  function doInv() {
    const text = S.inv, c = Object.values(CIRC).find(x => x.inv === text), fn = c ? c.t[0] + (c.t[1] ? `_{${c.t[1]}}` : '') + '(t)' : 'f(t)', Fn = (c ? c.s : 'F') + '(s)', check = S.mode === 'check';
    if (DR && DR.text !== text) DR = null;
    $('invName').replaceChildren(m(Fn)); $('mineName').replaceChildren(m(fn));
    const empty = !text.trim(), w = empty ? { bad: 1 } : attempt(() => invert(text));
    let L = null; if (w.ok) L = w.ok.L; else if (empty) L = []; else { const t = attempt(() => E.letters(E.parse(text), 's')); if (t.ok) L = t.ok; }
    if (L) sliders('inv', L, doInv);
    readBack('inv', Fn, w, empty && 'Type F(s), or press an example.');
    document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === (check ? 'check' : 'show')));
    $('mineBox').hidden = !check; $('putBack').hidden = !DR || check; $('invOut').replaceChildren(); $('invLegend').replaceChildren();
    if (w.bad) { steps('inv', null); $('invPlot').replaceChildren(); $('invPlane').replaceChildren(); $('planeCap').textContent = ''; $('verdict').replaceChildren(); $('mineRead').replaceChildren(); return; }
    const { tree, F, I } = w.ok, cls = c ? c.cls : 'orange', wmax = Math.max(0, ...I.poles.map(p => p.im)), del = I.blocks.map(b => b.t0.num());
    const imp = I.blocks.filter(b => !b.impulse.zero).map(b => ({ t: b.t0.num(), c: b.impulse.num(), text: Steps.plainImp({ c: b.impulse, t0: b.t0 }) }));
    const mine = check ? readMine(L, fn) : null, showPlot = !check || mine;
    const fns = [I.f]; if (DR && !check) fns.push(DR.before); if (mine) fns.push(mine.f);
    const A = axes('inv', DR ? 'drag ' + DR.orig : text + (check ? ' check' : ''), E.span([...I.poles, ...(mine ? mine.poles : [])], [...del, ...(mine ? mine.del : [])]), fns, wmax, imp, !!held);
    const th = Object.assign(ends(F, I, A), { name: c ? fn.replace('(t)', '') : 'f', up: c ? c.s : 'F' }), ans = Steps.timeText(I);
    if (!check) {
      const box = h('div', { class: 'answer ' + (c ? c.box : '') }, h('div', { class: 'name' }, 'The inverse'), h('div', { class: 'big' }, m(`${fn} = ${ans}`)));
      const exact = Steps.fractionText(I); if (exact) box.append(h('div', { class: 'also' }, 'Exactly: ', m(`${fn} = ${exact}`)));
      if (F.length) box.append(h('div', { class: 'checks' }, Steps.theoremLine(th)));
      $('invOut').append(box);
      if (c) $('invOut').append(h('p', { class: 'small', style: 'margin:8px 0 0' }, c.about));
      steps('inv', F.length ? () => I.blocks.flatMap((b, i) => { const S1 = Steps.inverse(b, F.length === 1 ? changed(tree, b) : null, i === I.blocks.length - 1 ? th : null, () => { S.fac = MT.plain(b.D); $('fac').value = S.fac; view('fac'); }, I.blocks.length > 1 || !b.t0.zero ? { f: 'g(t)', F: 'G(s)' } : { f: fn, F: Fn }); if (I.blocks.length > 1) S1.forEach(x => { if (!/whole/.test(x.title)) x.title = (b.t0.zero ? 'No delay: ' : `Delay of ${late(b.t0) || 1} s: `) + x.title[0].toLowerCase() + x.title.slice(1); }); return S1; }) : null);
    } else steps('inv', null);
    if (!showPlot) { $('invPlot').replaceChildren(); $('invLegend').append(h('span', { class: 'small' }, 'The right curve appears here once your answer can be drawn.')); }
    else {
      const marks = !check && !DR && F.length;
      Plots.time($('invPlot'), { ...A, wmax: Math.max(wmax, ...(mine ? mine.poles.map(p => p.im) : [0])), curves: [...(DR && !check ? [{ f: DR.before, cls: 'ink', dash: true }] : []), { f: I.f, cls }, ...(mine ? [{ f: mine.f, cls: 'ink', dash: true }] : [])], jumps: [...del, ...(mine ? mine.del : [])], impulses: imp, name: c ? c.t : ['f', ''], unit: c ? c.unit : '', cls,
        start: marks && th.initial ? th.f0 : null, startText: th.initial && uni(MT.num(th.initial)), end: marks && th.final ? th.final.num() : null, endText: th.final && uni(MT.num(th.final)) });
      const k = cls[0]; if (mine) $('invLegend').append(swatch(k, false, 'the right curve'), swatch('i', true, 'yours')); else if (DR) $('invLegend').append(swatch(k, false, 'now'), swatch('i', true, 'before you moved a pole'));
    }
    if (mine) $('verdict').replaceChildren(judge(mine, F, I, A)); else if (check && !S.mine.trim()) $('verdict').replaceChildren(h('p', { class: 'small', style: 'margin:6px 0 0' }, 'Work it out on paper first, then type what you got. The answer and the steps stay hidden.')); else $('verdict').replaceChildren();
    drawPlane(I, F, check, L);
  }
  const uni = t => t.replace(/\^\{([^}]*)\}/g, (_, x) => x.replace(/./g, ch => ({ '−': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[ch]));

  /* ═══ DRAG A POLE ═══ the top of F(s) stays as typed; only the factor of the moved pole changes */
  const SNAP = 4, NEAR = 11, LIMIT = 8;       /* a move goes in steps of about 4 px; within 11 px of the σ axis a pair lands on it; most poles that can be dragged */
  const facText = p => p.im === 0 ? (p.re === 0 ? 's' : `(s ${p.re < 0 ? '+' : '-'} ${p.t[0]})`) : `(s^2${p.t[0] === '0' ? '' : ` ${p.re < 0 ? '+' : '-'} ${p.t[0]}s`} + ${p.t[1]})`;
  /** Poles of the answer as movable entries. */
  const movable = I => I.blocks[0].x.list.map(c => c.kind === 'real' ? { re: 0 - (c.p.num ? c.p.num() : c.p), im: 0, m: c.m, t: [MT.plainNum(c.p).replace('-', '')] }
    : { re: 0 - (c.al.num ? c.al.num() : c.al), im: c.w, m: c.m, t: [MT.plainNum(c.al.num ? c.al.mul(E.q(2)) : 2 * c.al).replace('-', ''), MT.plainNum(c.c0)] });
  function compose(d) {
    const L = d.list.filter(p => p.m), low = L.map(p => facText(p) + (p.m > 1 ? '^' + p.m : '')), one = low.length === 1 && L[0].m === 1;
    return `${d.pre}${/ /.test(d.N) ? `(${d.N})` : d.N}/${one ? (low[0] === 's' ? 's' : low[0]) : `(${low.join('')})`}`;
  }
  function drawPlane(I, F, check, L) {
    const svg = $('invPlane'), can = !check && F.length === 1 && I.poles.length > 0 && I.poles.length <= LIMIT;
    const list = DR ? DR.list : I.blocks.length ? I.blocks.flatMap(b => b.x.list.map(c => ({ re: 0 - (c.p !== undefined ? (c.p.num ? c.p.num() : c.p) : c.al.num ? c.al.num() : c.al), im: c.w || 0, m: c.m }))) : [];
    const G = DR && DR.G ? DR.G : Plots.planeRange(list, 640, 236);
    const left = I.blocks.flatMap(b => b.x.list.map(c => ({ re: 0 - (c.p !== undefined ? (c.p.num ? c.p.num() : c.p) : c.al.num ? c.al.num() : c.al), im: c.w || 0 }))), tol = 1e-7 / G.k;
    const shown = list.map(p => ({ ...p, drag: can, gone: !left.some(q => Math.abs(q.re - p.re) < tol * 1e3 && Math.abs(q.im - p.im) < tol * 1e3), text: uniPole(p) }));
    const hs = Plots.plane(svg, shown, G); svg.G = G; svg.handles = hs;
    hs.forEach(x => { x.g.dataset.i = x.i; if (DR && DR.at === x.i && held) x.g.classList.add('held'); });
    svg.setAttribute('aria-label', 'Poles on the s-plane: ' + (shown.map(p => p.text).join(', ') || 'none'));
    const cap = $('planeCap'), p = DR && shown[DR.at];
    if (check) cap.textContent = 'The poles of F(s). Each one gives a term of f(t).';
    else if (!can) cap.textContent = !I.poles.length ? 'No poles: F(s) is a number, so f(t) is an impulse.' : F.length > 1 ? 'The poles of F(s). They can be dragged when F(s) has one part, not a sum of delays.' : 'The poles of F(s).';
    else if (!p) cap.textContent = 'Drag a × and watch f(t). To the left it dies out sooner. Farther from the σ axis it swings faster.' + (shown.some(x => x.m > 1) ? ' ×' + Math.max(...shown.map(x => x.m)) + ' means poles on the same spot: pull one sideways, or pull up to make a pair.' : '');
    else {
      const e = Steps.expo(-p.re, 't') || '1', wv = p.im ? `\u202fcos(${uni(MT.freq(p.im))}t + θ)` : '';
      cap.replaceChildren(m(p.im ? `s = ${zeroTxt(p.re)}± j${MT.freq(p.im)}` : `s = ${MT.pole(p.re)}`), p.gone ? '. The top of F(s) is 0 there too, so this pole cancels and leaves no term.' : h('span', {}, ' gives ', m(p.im ? `K${p.re ? '\u202f' + e : ''}${wv}` : p.m > 1 ? `‹powers of› t ‹times› ${p.re ? e : '1'}` : p.re ? `K\u202f${e}` : '‹a constant›'),
        p.re > 0 ? ', which grows.' : p.im && p.re === 0 ? ', which never dies out.' : p.m > 1 && p.im === 0 ? '. Pull one off sideways, or pull up to make a pair.' : '.'));
    }
  }
  const zeroTxt = re => re ? MT.pole(re) + ' ' : '';
  const uniPole = p => (p.im ? `s = ${zeroTxt(p.re)}± j${MT.freq(p.im)}` : `s = ${MT.pole(p.re)}`).replace(/\^\{([^}]*)\}/g, '^$1');
  /** Starts moving pole i from what is on the page. */
  function grab(i) {
    const w = invert(S.inv); if (!DR) DR = { orig: S.inv, text: S.inv, list: movable(w.I), N: MT.plain(w.F[0].N), pre: w.F[0].t0.zero ? '' : `e^(-${late(w.F[0].t0)}s)*`, before: w.I.f, G: $('invPlane').G, at: i };
    DR.G = $('invPlane').G; AX.inv.key = 'drag ' + DR.orig;
    const p = DR.list[i]; return { base: DR.list.map(x => ({ ...x })), i, re: p.re, im: p.im };
  }
  /** Puts the grabbed pole at (x, y). A pair moves as a pair; two real poles pulled off the axis become a pair, and back. */
  function moveTo(g, x, y, keys) {
    const k = DR.G.k, st = Plots.nice(SNAP / k), d = Math.max(0, -Math.floor(Math.log10(st) + 1e-9)), sn = v => +(Math.round(v / st) * st).toFixed(d);
    const X = sn(x), p = g.base[g.i], L = g.base.map(q => ({ ...q })), text = (v, n) => String(+Math.abs(v).toFixed(n)); let Y = Math.abs(y) < (keys ? st / 2 : NEAR / k) ? 0 : Math.abs(sn(y));
    if (p.im === 0 && p.m < 2) Y = 0;
    const take = p.im === 0 && Y > 0 ? 2 : 1; L[g.i].m -= take;
    const now = Y > 0 ? { re: X, im: Y, m: 1, t: [text(2 * X, d), text(X * X + Y * Y, 2 * d)] } : { re: X, im: 0, m: p.im === 0 ? 1 : 2, t: [text(X, d)] };
    const same = L.findIndex(q => q.m && q.re === now.re && q.im === now.im);
    if (same >= 0) { L[same].m += now.m; now.m = 0; } else L.push(now);
    const keep = L.filter(q => q.m); DR.at = same >= 0 ? keep.indexOf(L[same]) : keep.indexOf(now); DR.list = keep; DR.text = compose(DR);
    if (S.inv !== DR.text) { S.inv = DR.text; $('inv').value = S.inv; } doInv();
  }
  const point = e => { const svg = $('invPlane'), r = svg.getBoundingClientRect(), G = svg.G; return { re: ((e.clientX - r.left) * G.W / r.width - G.ox) / G.k, im: (G.oy - (e.clientY - r.top) * G.H / r.height) / G.k }; };
  const inside = z => { const G = DR.G; return { re: Math.max((14 - G.ox) / G.k, Math.min((G.W - 14 - G.ox) / G.k, z.re)), im: Math.max(-(G.H / 2 - 12) / G.k, Math.min((G.H / 2 - 12) / G.k, z.im)) }; };
  function dragging(svg) {
    let next = null, asked = false;
    svg.addEventListener('pointerdown', e => { const t = e.target.closest('.drag'); if (!t || e.button) return; e.preventDefault(); const g = grab(+t.dataset.i), z = point(e); g.sign = z.im < 0 ? -1 : 1; g.dx = g.re - z.re; g.dy = g.im - z.im * g.sign; if (g.im === 0) g.dy = 0; held = g; svg.setPointerCapture(e.pointerId); DR.at = g.i; doInv(); });
    svg.addEventListener('pointermove', e => { if (!held) return; next = point(e); if (asked) return; asked = true; requestAnimationFrame(() => { asked = false; if (!held || !next) return; const z = inside({ re: next.re + held.dx, im: held.im === 0 ? Math.abs(next.im) : Math.max(0, next.im * held.sign + held.dy) }); moveTo(held, z.re, z.im); }); });
    /* a pole at the edge, or all of them near the origin, gets a new scale */
    const settle = () => { const G = DR.G, far = DR.list.some(p => Math.abs(p.im) * G.k > G.H / 2 - 24 || p.re * G.k + G.ox < 30 || p.re * G.k + G.ox > G.W - 30), small = DR.list.every(p => Math.hypot(p.re, p.im) * G.k < 40); if (far || small) DR.G = Plots.planeRange(DR.list, G.W, G.H); if (DR.text === DR.orig) DR = null; doInv(); };
    const drop = () => { if (!held) return; held = null; next = null; settle(); };
    svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
    svg.addEventListener('keydown', e => {
      const t = e.target.closest('.drag'), v = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!t || !v) return; e.preventDefault();
      const g = grab(+t.dataset.i), st = Plots.nice(SNAP / DR.G.k) * (e.shiftKey ? 5 : 1), z = inside({ re: g.re + v[0] * st, im: Math.max(0, g.im + v[1] * st) }); moveTo(g, z.re, z.im, true); if (DR) settle();
      const n = svg.querySelector(`.drag[data-i="${DR ? DR.at : 0}"][tabindex="0"]`); if (n) n.focus();
    });
  }

  /* ═══ CHECK MY ANSWER ═══ */
  const LIKE = .015, SLACK = .004, NEARLY = .05;   /* a number within 1.5 % is right to rounding, with a little slack against the biggest number of its pole; within 5 % it is close */
  /** Is v the value x, or x rounded or cut to three or more figures? Two figures drift off the curve within a few swings. */
  function rounded(v, x) {
    if (Math.abs(v - x) <= 1e-9 * Math.abs(x)) return true; if (!x || v * x < 0) return false;
    const a = Math.abs(v), b = Math.abs(x); for (let k = 3; k <= 9; k++) { const u = 10 ** (Math.floor(Math.log10(b)) - k + 1); if (Math.abs(a - Math.round(b / u) * u) <= 1e-9 * b || Math.abs(a - Math.floor(b / u) * u) <= 1e-9 * b) return true; } return false;
  }
  /** Reads the student's f(t); gives null and says why when it cannot be drawn. */
  function readMine(L, fn) {
    const text = S.mine, el = $('mineRead'), f = $('mine'); el.replaceChildren(); el.classList.remove('bad'); f.setAttribute('aria-invalid', false); if (!text.trim()) return null;
    const env = Object.fromEntries((L || []).map(x => [x, S.env[x]])), r = attempt(() => { const tree = E.parse(text), terms = E.readf(text, env), T = E.transform(terms); return { tree, terms, T, f: E.timeFn(terms), poles: T.groups.filter(g => g.kind !== 'impulse').map(g => ({ re: g.a.num(), im: g.w ? g.w.num() : 0, m: g.n + 1 })), del: T.groups.map(g => g.t0.num()) }; });
    if (r.bad) { el.classList.add('bad'); f.setAttribute('aria-invalid', true); el.append(r.bad); return null; }
    el.append(h('span', { class: 'small' }, 'Read as'), m(`${fn} = ${MT.typed(r.ok.tree)}`)); return r.ok;
  }
  /** Says whether it is right and, if not, which parts are and where the curves part. Never prints the answer. */
  function judge(mine, F, I, A) {
    const res = attempt(() => E.same(F, mine.T.F)), box = (ok, ...k) => h('div', { class: 'verdict' + (ok ? ' ok' : ''), role: 'status' }, k);
    if (res.ok === 'exact') return box(true, h('b', { class: 'good' }, 'Right. '), 'Your f(t) has exactly this transform.');
    const { list, wrong, imp, worst } = parts(mine, I, A.T);
    if (!wrong) return worst < 1e-9 ? box(true, h('b', { class: 'good' }, 'Right. '), 'Your f(t) is the inverse of this F(s), written another way.') : box(true, h('b', { class: 'good' }, 'Right, to rounding. '), 'Every part has the right form, and the numbers fit to about 1 %.');
    let top = 0, first = null; const N = 800, T = A.T, peak = Math.max(...Array.from({ length: N / 4 }, (_, i) => Math.abs(I.f(T * i / N)))); for (let i = 0; i <= N && first === null; i++) { const x = I.f(T * i / N), y = mine.f(T * i / N); top = Math.max(top, Math.abs(x), Math.abs(y)); if (Math.abs(x - y) > .05 * Math.max(top, peak * .05)) first = T * i / N; }
    const u = T >= .5 ? [1, 's'] : T >= .5e-3 ? [1e-3, 'ms'] : [1e-6, 'µs'];
    const part = first === null ? (imp ? 'The curves look alike, so look at the impulses.' : 'The curves nearly agree, but one part is off.') : first === 0 ? `The curves part right at the start: yours begins at ${uni(MT.num(+mine.f(0).toPrecision(6)))}.` : first < .04 * T ? 'The curves part soon after the start.' : `The curves agree until about t = ${uni(MT.num(+(first / u[0]).toPrecision(2)))} ${u[1]}, then part.`;
    return box(false, h('b', {}, 'Not yet. '), part, h('ul', {}, list.map(x => h('li', {}, x))));
  }
  const n1 = x => (x && x.num ? x.num() : x || 0);
  /** Compares the two answers pole by pole and power of t by power of t. A rounded pole counts as the pole it was rounded from, so 1.73 stands for √3. */
  function parts(mine, I, T) {
    const list = []; let wrong = 0, imp = false, worst = 0; const say = (ok, x) => { if (!ok) wrong++; list.push(x); };
    const used = new Set(), sameTime = (g, b) => rounded(g.t0.num(), b.t0.num()) || Math.abs(g.t0.num() - b.t0.num()) < 1e-6 * T;
    for (const b of I.blocks) {
      const mineB = mine.T.groups.filter(g => sameTime(g, b)), G = mineB.filter(g => g.kind !== 'impulse'), t0 = b.t0.num(), from = I.blocks.length > 1 || t0 ? `‹From› t = ${MT.pole(b.t0)} ‹s:› ` : '';
      const mi = mineB.filter(g => g.kind === 'impulse').reduce((x, g) => x + g.c.num(), 0), bi = b.impulse.num(); mineB.forEach(g => { if (g.kind === 'impulse') used.add(g); });
      if (Math.abs(mi - bi) > LIKE * Math.abs(bi)) { imp = true; say(false, m(from + (bi && !mi ? '‹there is no impulse in yours, but the top’s degree equals the bottom’s. Divide first.›' : !bi ? '‹yours has an impulse, but the top’s degree is less than the bottom’s, so there is none.›' : '‹the impulse has the wrong size.›'))); }
      const cs = b.x.list.map(c => ({ c, re: 0 - n1(c.kind === 'real' ? c.p : c.al), im: c.w || 0, near: [], off: [] })), size = Math.max(0, ...cs.map(x => Math.hypot(x.re, x.im)));
      for (const g of G) {
        const a = g.a.num(), w = g.w ? g.w.num() : 0, gap = x => Math.hypot(a - x.re, w - x.im);
        const fit = cs.filter(x => rounded(a, x.re) && rounded(w, x.im)).sort((x, y) => gap(x) - gap(y))[0]; if (fit) { fit.near.push(g); used.add(g); continue; }
        const near = cs.filter(x => (x.im > 0) === (w > 0) && gap(x) <= .06 * Math.hypot(x.re, x.im)).sort((x, y) => gap(x) - gap(y))[0]; if (near) { near.off.push(g); used.add(g); }
      }
      for (const { c, re, im, near, off } of cs) {
        const e = re ? Steps.expo(c.kind === 'real' ? c.p : c.al, 't') : '', wave = im ? `‹wave at› ${MT.freq(im)} ‹rad/s›` : '';
        if (off.length && !near.length) {
          const g = off[0], w = g.w ? g.w.num() : 0, w0 = Math.hypot(re, im);
          say(false, m(from + (im && re && Math.abs(w - w0) <= 2e-3 * w0 && rounded(g.a.num(), re) ? `‹yours swings at› ${MT.freq(w)} ‹rad/s. That is› ω_{0}‹. With damping it swings at› β = √(ω_{0}^{2} − α^{2})‹, a little slower.›` : im ? `‹yours has a wave close to the right one, but not at its frequency${re ? ' and damping' : ''}. Keep three figures.›` : `‹yours has› ${Steps.expo(g.a.neg(), 't')}‹, close to the right exponent but not on the pole. Keep three figures.›`))); continue;
        }
        if (!near.length) { say(false, m(`${from}‹yours has no part for the pole at› ${Steps.at(c) === '0' ? 's = 0' : 's = ' + Steps.at(c)}‹.›`)); continue; }
        /* coefficients of tⁿ, tⁿcos and tⁿsin on this pole */
        const right = [], yours = []; for (const x of b.shapes) if (Math.abs(x.a - re) <= 1e-9 * (Math.abs(re) + size) && Math.abs((x.w || 0) - im) <= 1e-9 * (im + size)) { if (x.type === 'exp') right[x.n] = [x.c, 0]; else for (let n = 0; n < Math.max(x.P.length, x.S.length); n++) right[n] = [x.P[n] || 0, x.S[n] || 0]; }
        for (const g of near) { const z = yours[g.n] || (yours[g.n] = [0, 0]); if (g.kind === 'exp') z[0] += g.c.re.num(); else { z[0] += g.cos.num(); z[1] += g.sin.num(); } }
        const N = Math.max(right.length, yours.length), most = Math.max(...right.flatMap(x => x ? x.map(Math.abs) : [0]));
        for (let n = 0; n < N; n++) {
          const R = right[n] || [0, 0], Y = yours[n] || [0, 0], tn = n ? (n > 1 ? `t^{${n}}` : 't') : '', name = im ? `‹the› ${tn}${e}${tn + e ? ' ' : ''}${wave}` : tn + e ? `‹the› ${tn}${e} ‹term›` : '‹the constant›';
          const size = Math.hypot(...R), scale = Math.max(size, most * 1e-9), err = R.map((x, i) => Math.abs(x - Y[i])); if (!size && !Math.hypot(...Y)) continue; if (Math.hypot(...R) <= 1e-9 * most && Math.hypot(...Y) <= 1e-9 * most) continue;
          const turn = im && R[0] && R[1] && Y[0] && Y[1] ? Math.abs(Math.atan2(Y[1] * R[0] - Y[0] * R[1], Y[0] * R[0] + Y[1] * R[1])) : 9, fits = R.map((x, i) => err[i] <= LIKE * Math.abs(x) + SLACK * scale), ok = fits.every(Boolean) || (turn < .0105 && Math.abs(Math.hypot(...Y) - size) <= LIKE * size);
          worst = Math.max(worst, ...err.map(x => x / scale));
          if (ok) { say(true, m(`${from}${name}‹: right.›`)); continue; }
          if (!Math.hypot(...Y)) { say(false, m(`${from}‹yours has no› ${tn}${e} ‹${im ? 'wave' : 'term'}. The pole is repeated, so there is one for each power.›`)); continue; }
          if (!size) { say(false, m(`${from}${name} ‹does not belong: that power of› t ‹is not in the answer.›`)); continue; }
          const word = i => fits[i] ? 'right' : Math.abs(R[i] + Y[i]) <= LIKE * Math.abs(R[i]) + SLACK * scale ? 'the right size with the wrong sign' : !R[i] ? 'not in the answer' : !Y[i] ? 'missing' : err[i] <= NEARLY * Math.abs(R[i]) ? 'close, so keep three figures' : 'wrong';
          const W = [word(0), word(1)];
          say(false, m(from + name + (!im ? `‹: ${W[0] === 'wrong' ? 'wrong number in front' : W[0]}.›` : !R[0] && !Y[0] ? `‹: right frequency; the sin part is ${W[1]}.›` : !R[1] && !Y[1] ? `‹: right frequency; the cos part is ${W[0]}.›` : `‹: right frequency; the cos part is ${W[0]} and the sin part is ${W[1]}.›`)));
        }
      }
    }
    const seen = new Set(); for (const g of mine.T.groups) if (!used.has(g)) { const t = !I.blocks.some(b => sameTime(g, b)) ? `‹yours has a part that starts at› t = ${MT.pole(g.t0)} ‹s, but nothing in› F(s) ‹starts then.›` : g.w && !g.w.zero ? `‹yours has a wave at› ${MT.freq(g.w.num())} ‹rad/s that no pole of› F(s) ‹gives.›` : g.a.zero ? '‹yours has a constant or a power of› t‹, but› F(s) ‹has no pole at› s = 0‹.›' : `‹yours has› ${Steps.expo(g.a.neg(), 't')}‹, but› F(s) ‹has no pole at› s = ${MT.pole(g.a)}‹.›`; if (!seen.has(t)) { seen.add(t); say(false, m(t)); } }
    list.forEach(x => { const f = x.firstChild; if (f && f.nodeType === 3) f.textContent = f.textContent[0].toUpperCase() + f.textContent.slice(1); });
    return { list, wrong, imp, worst };
  }

  /* ═══ FACTORING ═══ */
  function doFac() {
    const text = S.fac; $('facName').replaceChildren(m('P(s)'));
    const empty = !text.trim(), w = empty ? { bad: 1 } : attempt(() => { const tree = E.parse(text), L = E.letters(tree, 's'); for (const x of L) if (!(x in S.env)) S.env[x] = (RANGE[x] || OTHER)[2]; return { tree, L, p: E.readPoly(text, S.env) }; });
    if (w.ok) sliders('fac', w.ok.L, doFac); else if (empty) sliders('fac', [], doFac);
    readBack('fac', 'P(s)', w, empty && 'Type a polynomial in s, or press an example.'); $('facOut').replaceChildren();
    if (w.bad) { steps('fac', null); $('facPlane').replaceChildren(); $('facCap').textContent = ''; return; }
    const W = Steps.factoring(w.ok.p), poles = W.list.map(c => ({ re: 0 - (c.p !== undefined ? (c.p.num ? c.p.num() : c.p) : c.al.num ? c.al.num() : c.al), im: c.w || 0, m: c.m }));
    $('facOut').append(h('div', { class: 'answer' }, h('div', { class: 'name' }, 'Factored'), h('div', { class: 'big' }, m(`P(s) = ${W.text}`)), h('div', { class: 'also' }, 'Roots: ', m(W.roots))));
    steps('fac', () => W.steps);
    Plots.plane($('facPlane'), poles, Plots.planeRange(poles, 640, 380));
    const bad = poles.some(p => p.re > 0), edge = poles.some(p => p.re === 0);
    $('facCap').textContent = bad ? 'If this is the bottom of F(s), a root in the right half makes f(t) grow.' : edge ? (poles.some(p => p.re === 0 && p.m > 1) ? 'If this is the bottom of F(s), the repeated root on the jω axis gives a part that grows with t.' : 'If this is the bottom of F(s), the root on the jω axis gives a part that does not die out.') : 'If this is the bottom of F(s), every root is in the left half, so f(t) dies out.';
  }

  /* ═══ REFERENCE ═══ the thirteen pairs and thirteen properties of today's tool */
  const PAIRS = [['δ(t)', '1', '‹all› s'], ['u(t)', '⟮1∣s⟯', 0], ['t\u202fu(t)', '⟮1∣s^{2}⟯', 0], ['t^{n}u(t)', '⟮n!∣s^{n + 1}⟯', 0], ['e^{−at}u(t)', '⟮1∣s + a⟯', 1], ['t\u202fe^{−at}u(t)', '⟮1∣(s + a)^{2}⟯', 1], ['t^{n}e^{−at}u(t)', '⟮n!∣(s + a)^{n + 1}⟯', 1], ['sin(ωt)u(t)', '⟮ω∣s^{2} + ω^{2}⟯', 0], ['cos(ωt)u(t)', '⟮s∣s^{2} + ω^{2}⟯', 0], ['e^{−at}sin(ωt)u(t)', '⟮ω∣(s + a)^{2} + ω^{2}⟯', 1], ['e^{−at}cos(ωt)u(t)', '⟮s + a∣(s + a)^{2} + ω^{2}⟯', 1], ['t\u202fsin(ωt)u(t)', '⟮2ωs∣(s^{2} + ω^{2})^{2}⟯', 0], ['t\u202fcos(ωt)u(t)', '⟮s^{2} − ω^{2}∣(s^{2} + ω^{2})^{2}⟯', 0]];
  const PROPS = [['Linearity', 'a\u202ff(t) + b\u202fg(t)', 'a\u202fF(s) + b\u202fG(s)'], ['First derivative', '⟮df∣dt⟯', 'sF(s) − f(0^{−})'], ['Second derivative', '⟮d^{2}f∣dt^{2}⟯', 's^{2}F(s) − s\u202ff(0^{−}) − f′(0^{−})'], ['n-th derivative', '⟮d^{n}f∣dt^{n}⟯', 's^{n}F(s) − s^{n−1}f(0^{−}) − … − f^{(n−1)}(0^{−})'], ['Integration', '∫_{0^{−}}^{t} f(τ)\u202fdτ', '⟮F(s)∣s⟯'], ['Time shift', 'f(t − a)\u202fu(t − a)', 'e^{−as}F(s)', 'a ≥ 0'], ['Frequency shift', 'e^{at}f(t)', 'F(s − a)'], ['Time scaling', 'f(at)', '⟮1∣a⟯F(⟮s∣a⟯)', 'a > 0'], ['Multiplying by t', 't\u202ff(t)', '−⟮dF(s)∣ds⟯'], ['Multiplying by tⁿ', 't^{n}f(t)', '(−1)^{n}⟮d^{n}F(s)∣ds^{n}⟯'], ['Convolution', 'f(t) * g(t)', 'F(s)G(s)', '* here is convolution, not times'], ['Initial value theorem', 'f(0^{+})', 'lim_{s→∞} sF(s)', 'Only when F(s) is proper: the top’s degree is less than the bottom’s. Otherwise f(t) has an impulse at t = 0.'], ['Final value theorem', 'f(∞)', 'lim_{s→0} sF(s)', 'Only when every pole of sF(s) is in the left half-plane. Otherwise f(t) grows or never settles.']];
  function fillRef() {
    $('pairs').append(...PAIRS.map(([a, b, r], i) => h('tr', {}, h('td', {}, i + 1), h('td', {}, m(a)), h('td', {}, m(b)), h('td', {}, m(r === 0 ? 'Re{s} > 0' : r === 1 ? 'Re{s} > −a' : r)))));
    $('props').append(...PROPS.map(([n, a, b, c]) => h('tr', {}, h('td', {}, n, c ? h('span', { class: 'cond' }, c) : ''), h('td', {}, m(a)), h('td', {}, m(b)))));
  }
  const doRef = () => { for (const k of ['pairs', 'props']) { $('ref-' + k).hidden = k !== S.ref; } document.querySelectorAll('#refSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ref === S.ref)); };

  /* ═══ PAGE ═══ */
  const TABS = ['fwd', 'inv', 'fac', 'ref'], DO = { fwd: doFwd, inv: doInv, fac: doFac, ref: doRef };
  function view(name) {
    S.view = name; for (const k of TABS) { $('view-' + k).hidden = k !== name; $('tab-' + k).setAttribute('aria-selected', k === name); $('tab-' + k).tabIndex = k === name ? 0 : -1; } DO[name]();
  }
  const look = () => { document.documentElement.dataset.view = S.dark ? 'dark' : 'light'; $('darkBtn').setAttribute('aria-pressed', S.dark); $('darkBtn').textContent = S.dark ? 'Light view' : 'Dark view'; };
  /** Puts new text in an entry and remembers the old for Undo. */
  function replace(id, text) { if (S[id] !== text) { undo[id] = { text: S[id], now: text }; } S[id] = text; $(id).value = text; if (id === 'inv') DR = null; undoBtn(id); DO[id](); }
  const undoBtn = id => { $(id + 'Undo').hidden = !(undo[id] && undo[id].text && undo[id].now === S[id]); };
  /** A function button: goes in at the caret after an operator, and otherwise takes the entry's place. */
  function putFn(text) {
    const f = $('fwd'), p = f.selectionStart ?? S.fwd.length, a = S.fwd.slice(0, p), b = S.fwd.slice(f.selectionEnd ?? p);
    if (/[+\-−*/(]\s*$/.test(a)) { const t = a + text + b; replace('fwd', t); f.focus(); f.setSelectionRange(p + text.length, p + text.length); } else { replace('fwd', text); f.focus(); f.setSelectionRange(text.length, text.length); }
  }
  function putOp(text) { const f = $('fwd'), p = f.selectionStart ?? S.fwd.length, e = f.selectionEnd ?? p, t = S.fwd.slice(0, p).replace(/ $/, '') + text + S.fwd.slice(e).replace(/^ /, ''), q = S.fwd.slice(0, p).replace(/ $/, '').length + text.length; S.fwd = t; f.value = t; f.focus(); f.setSelectionRange(q, q); undoBtn('fwd'); doFwd(); }
  /** Puts the whole state on the page. */
  function refresh() { look(); for (const k of ['fwd', 'inv', 'fac', 'mine']) $(k).value = S[k]; view(S.view); }

  /* ═══ START ═══ */
  $('fwdFns').append(...FNS.map(([t, x]) => h('button', { onclick: () => putFn(t) }, m(x))));
  $('fwdOps').append(...OPS.map(([t, x, say]) => h('button', { 'aria-label': say, title: say, style: 'min-width:46px;font-size:20px', onclick: () => putOp(t) }, x)));
  const exBtn = (id, t, say) => h('button', { class: 'has', 'aria-label': say + ': ' + t, title: say, onclick: () => replace(id, t) }, m(MT.typed(E.parse(t))));
  $('invEx').append(...INV.map(([t, say]) => exBtn('inv', t, say))); $('facEx').append(...FAC.map(([t, say]) => exBtn('fac', t, say)));
  for (const id of ['fwd', 'inv']) $(id + 'Circ').append(...Object.values(CIRC).map(c => h('button', { onclick: () => replace(id, c[id]) }, c.say)));
  for (const id of ['fwd', 'inv', 'fac']) { $(id).addEventListener('input', e => { S[id] = e.target.value; undoBtn(id); DO[id](); }); $(id + 'Clear').addEventListener('click', () => { replace(id, ''); $(id).focus(); }); $(id + 'Undo').addEventListener('click', () => { const u = undo[id]; undo[id] = null; replace(id, u.text); undo[id] = null; undoBtn(id); $(id).focus(); }); $(id + 'StepsBox').addEventListener('toggle', () => { const b = $(id + 'StepsBox'); if (b.open && !$(id + 'Steps').childElementCount) steps(id, b.make); }); }
  $('mine').addEventListener('input', e => { S.mine = e.target.value; doInv(); });
  $('mode').addEventListener('click', e => { const k = e.target.closest('button')?.dataset.mode; if (k && k !== S.mode) { S.mode = k; doInv(); if (k === 'check') $('mine').focus(); } });
  $('putBack').addEventListener('click', () => { if (!DR) return; S.inv = DR.orig; DR = null; $('inv').value = S.inv; doInv(); });
  $('refSeg').addEventListener('click', e => { const k = e.target.closest('button')?.dataset.ref; if (k) { S.ref = k; doRef(); } });
  TABS.forEach((k, i) => { $('tab-' + k).addEventListener('click', () => view(k)); $('tab-' + k).addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const o = TABS[(i + d + TABS.length) % TABS.length]; view(o); $('tab-' + o).focus(); } }); });
  $('darkBtn').addEventListener('click', () => { S.dark = !S.dark; look(); });
  $('helpBtn').addEventListener('click', () => { const x = $('help'); x.hidden = !x.hidden; $('helpBtn').setAttribute('aria-expanded', !x.hidden); $('helpBtn').setAttribute('aria-pressed', !x.hidden); });
  dragging($('invPlane')); fillRef();
  refresh();
}
