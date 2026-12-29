/* ═══ APP ═══ the Plot screen, and what all three screens share.
   TOC: STATE · SMALL HELPERS · SLIDER ROW · READ THE CURVES · CURVE CARDS · AXES AND STYLE · DRAW · NOTES · READ-OUT · MOUSE · EXAMPLES AND UNDO · SAVE · SCREENS
   Nothing is drawn while nothing changes: later() draws at most once per screen frame, and only after a change. */
const { h } = Draw, E = PlotEngine, $ = q => document.getElementById(q);

/* ═══ STATE ═══ */
const STYLE = { lineW: 4.5, dash: 'auto', marker: 5.5, font: 15, titleFont: 20, axisW: 3, nums: true, grid: true, gridW: 1.2, gridColor: '', minor: false, legend: true, legendPos: 'above', legendFont: 16, bg: '', border: 0 };
const UNITS = { '': 'No unit', V: 'Volts (V)', A: 'Amps (A)', W: 'Watts (W)' }, UNIT_CLS = { V: 'blue', A: 'red', W: 'green' }, UNIT_LABEL = { V: 'Voltage', A: 'Current', W: 'Power' };
const PALETTE = ['blue', 'red', 'green', 'orange', 'purple', 'ink'], X_HOME = { x: [-10, 10], t: [0, 10] };
const PLAY_MS = 7000, LOG_RATIO = 50, STEPS = 200;
let nextId = 1;
const S = { deg: false, curves: [], params: {}, ax: 'x', x: [-10, 10], home: null, y: {}, title: '', xlabel: '', ylabel: '', st: { ...STYLE }, sets: [], example: '' };
let hold = null, last = null, cursor = null, undo = [], playing = null, due = false;

/* ═══ SMALL HELPERS ═══ */
const sayTimers = {};
/** Short message under the figure that clears itself after 6 s. */
function say(text, bad, where = 'say') { const e = $(where); e.textContent = text; e.classList.toggle('no', !!bad); clearTimeout(sayTimers[where]); sayTimers[where] = setTimeout(() => { e.textContent = ''; }, 6000); }
const withUnit = (v, unit) => unit ? E.formatEng(v, 4).replace(/([pnµmkMGT]?)$/, ' $1') + unit : E.formatSig(v, 5);
const short = v => String(Number(v.toPrecision(6)));
/** A number typed in a box: 4.7k, -2pi, 3/4. */
function typed(text) { const v = E.parseEng(text); if (v === v) return v; try { const c = E.compile(text); if (c.params.length || c.axis.length) return NaN; return c.run({}, { deg: false, why: {} }); } catch { return NaN; } }
const later = () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; paint(); }); } };
const cssHex = v => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; return c.fillStyle; };

/* ═══ SLIDER ROW ═══ one per letter, used by the plot and by the surfaces */
const isLog = p => p.min > 0 && p.max / p.min >= LOG_RATIO;
const toPos = p => isLog(p) ? Math.log(p.value / p.min) / Math.log(p.max / p.min) * STEPS : (p.value - p.min) / (p.max - p.min) * STEPS;
/** Slider position (0…STEPS) to a parameter value, on a log scale for wide ranges. */
function fromPos(p, q) { if (q <= 0) return p.min; if (q >= STEPS) return p.max; if (isLog(p)) return Number((p.min * (p.max / p.min) ** (q / STEPS)).toPrecision(3)); const st = (p.max - p.min) / STEPS, d = Math.max(0, 1 - Math.floor(Math.log10(st))); return Number((p.min + st * q).toFixed(Math.min(15, d))); }
const showVal = (p, v) => { const a = Math.abs(v); return a !== 0 && (a >= 1000 || a < .1) ? E.formatEng(v, 4) : E.formatSig(v, 4); };
/** o = {change(), hold(on), play(name, button)} */
function sliderRow(name, p, o) {
  const plain = Pretty.plain(name), range = h('input', { type: 'range', min: 0, max: STEPS, step: 1, 'aria-label': plain + ' slider' }), val = h('input', { class: 'val', 'aria-label': `${plain} value` + (p.unit ? `, ${p.unit}` : ''), autocomplete: 'off', spellcheck: 'false' });
  const play = h('button', { 'aria-label': `Play ${plain}`, title: 'Sweep this value' }, '▶'), more = h('button', { class: 'more', 'aria-label': `Lowest and highest ${plain}`, 'aria-expanded': 'false', title: 'Lowest and highest value' }, '⋯');
  const lo = h('input', { 'aria-label': `Lowest ${plain}` }), hi = h('input', { 'aria-label': `Highest ${plain}` }), lims = h('div', { class: 'lims', hidden: true }, h('label', {}, 'lowest ', lo), h('label', {}, 'highest ', hi)), bad = h('div', { class: 'bad', role: 'alert', hidden: true });
  const row = h('div', { class: 'sl' }, h('span', { class: 'sn' }, Pretty.sym(name), p.unit ? h('small', { class: 'un' }, ` (${p.unit})`) : null), range, val, play, more, lims, bad);
  const fail = t => { bad.textContent = t || ''; bad.hidden = !t; };
  row.show = () => { range.value = toPos(p); if (document.activeElement !== val) val.value = showVal(p, p.value); range.setAttribute('aria-valuetext', showVal(p, p.value) + (p.unit || '')); if (document.activeElement !== lo) lo.value = showVal(p, p.min); if (document.activeElement !== hi) hi.value = showVal(p, p.max); };
  range.oninput = () => { stopPlay(); o.hold(true); p.value = fromPos(p, +range.value); row.show(); o.change(); };
  range.onchange = () => { o.hold(false); o.change(); };
  const readVal = () => { const v = typed(val.value); if (v !== v) { val.setAttribute('aria-invalid', 'true'); fail('Type a number, like 4.7k, 10u or 0.5.'); return; } val.removeAttribute('aria-invalid'); fail(); stopPlay(); p.value = v; if (v < p.min) p.min = p.min > 0 && v > 0 ? Number((v / 10).toPrecision(3)) : 2 * v - Math.min(0, v) || -1; if (v > p.max) p.max = v > 0 ? Number((v * (p.min > 0 ? 10 : 2)).toPrecision(3)) : 0; row.show(); o.change(); };
  val.oninput = readVal; val.onblur = () => { val.removeAttribute('aria-invalid'); fail(); row.show(); }; val.onkeydown = e => { if (e.key === 'Enter') val.blur(); };
  const readLim = () => { const a = typed(lo.value), b = typed(hi.value); if (!(a < b)) { fail('The lowest value has to be a number smaller than the highest.'); return; } fail(); p.min = a; p.max = b; p.value = Math.min(b, Math.max(a, p.value)); row.show(); o.change(); };
  lo.onchange = hi.onchange = readLim; more.onclick = () => { lims.hidden = !lims.hidden; more.setAttribute('aria-expanded', !lims.hidden); };
  play.onclick = () => o.play(name, p, play, row); row.show(); return row;
}
const stopPlay = () => { if (playing) { Draw.stop(); const q = playing; playing = null; q.button.textContent = '▶'; q.button.setAttribute('aria-label', `Play ${Pretty.plain(q.name)}`); q.end(); } };
/** Sweep up to the highest value, down to the lowest and back to where it started, once. */
function startPlay(name, p, button, row, o) {
  if (playing && playing.button === button) { stopPlay(); return; } stopPlay();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { o.say('This computer is set to reduce motion, so drag the slider instead.'); return; }
  const from = p.value, u0 = toPos(p) / STEPS; o.before(); playing = { name, button, end: o.end }; button.textContent = '■'; button.setAttribute('aria-label', `Stop ${Pretty.plain(name)}`);
  const at = u => isLog(p) ? p.min * (p.max / p.min) ** u : p.min + (p.max - p.min) * u;
  Draw.motion(t => { if (!playing) return; const d = t * 2, u = d < 1 - u0 ? u0 + d : d < 2 - u0 ? 1 - (d - (1 - u0)) : d - (2 - u0); p.value = t === 1 ? from : Number(at(Math.max(0, Math.min(1, u))).toPrecision(4)); row.show(); o.change(); if (t === 1) stopPlay(); }, PLAY_MS);
}

/* ═══ READ THE CURVES ═══ */
const newCurve = (text = '', name = '', unit = '') => { if (!name) { let n = 1; while (S.curves.some(c => c.name === 'f_' + n)) n++; name = 'f_' + n; } return { id: nextId++, name, text, unit, color: null, on: true }; };
const live = new Map(); /* id → {c: compiled, err} */
const isPhase = (n, p) => /^(phi|theta)/.test(n) && p.unit !== '°';
/** Compiles every curve, linking curves that use each other by name. */
function analyse() {
  live.clear(); const refs = Object.create(null);
  for (const c of S.curves) { try { refs[c.name] = E.parse(c.text); } catch (e) { refs[c.name] = { error: e.message }; } }
  for (const c of S.curves) { const n = c.name.replace('_', ''); if (n !== c.name && !refs[n]) refs[n] = { sym: c.name }; } /* f1 means f₁, vC means v with subscript C */
  let ax = null;
  for (const c of S.curves) {
    const L = {}; live.set(c.id, L); if (!c.text.trim()) { L.empty = true; continue; }
    try { L.c = E.compile(c.text, { refs, self: c.name }); } catch (e) { L.err = e.message; continue; }
    const a = L.c.axis[0]; if (!a || !c.on) continue; if (!ax) ax = a; else if (a !== ax) { L.err = `The curve above uses ${ax}, so use ${ax} here too.`; L.c = null; }
  }
  if (ax && ax !== S.ax) { const was = S.home || X_HOME[S.ax]; if (!S.example && S.x[0] === was[0] && S.x[1] === was[1] && !S.sets.length) { S.x = [...X_HOME[ax]]; S.home = null; } S.ax = ax; }
  const list = [...new Set(S.curves.flatMap(c => c.on && live.get(c.id).c ? live.get(c.id).c.params : []))];
  for (const n of list) if (!S.params[n]) { const p = E.defaultParam(n, S.ax === 't'); if (S.deg && isPhase(n, p)) { p.min = -180; p.max = 180; } S.params[n] = p; }
  return list;
}
/** Colour class for each curve: volts blue, amps red, watts green, others from the palette. */
function colours() {
  const n = {}, used = new Set(S.curves.filter(c => !c.unit && c.auto).map(c => c.auto));
  for (const c of S.curves) { if (c.unit) { const k = n[c.unit] = (n[c.unit] || 0) + 1; c.cls = k < 3 ? UNIT_CLS[c.unit] : ['purple', 'ink', 'orange'][(k - 3) % 3]; c.dash = k === 2; } else { if (!c.auto) { c.auto = PALETTE.find(q => !used.has(q)) || PALETTE[c.id % PALETTE.length]; used.add(c.auto); } c.cls = c.auto; c.dash = false; } }
}

/* ═══ CURVE CARDS ═══ */
let shownSliders = '';
/** Why a curve name cannot be used, or empty if it can. */
function badName(name, c) {
  if (!/^([A-Za-z]|[α-ωϕ])[A-Za-z0-9]*(_[A-Za-z0-9]+)?$/.test(name)) return 'A name is a letter, like v or v_C.';
  if (['x', 't', 'e', 'pi'].includes(name) || E.FUNCTIONS.includes(name)) return `${name} already has a meaning here. Pick another name.`;
  if (S.curves.some(q => q !== c && q.name === name)) return `Another curve is already called ${name}.`; return '';
}
const nameWidth = n => Math.max(50, Math.min(92, n.length * 11 + 12)) + 'px';
/** Rebuilds the curve cards in the side panel. */
function buildCurves() {
  colours();
  $('curves').replaceChildren(...S.curves.map(c => {
    const nm = h('input', { class: 'nm', style: 'width:' + nameWidth(c.name), value: c.name, 'aria-label': 'Name of this curve', autocomplete: 'off', spellcheck: 'false' }), fx = h('input', { class: 'fx', value: c.text, 'aria-label': `Function for ${Pretty.plain(c.name)}`, placeholder: 'sin(x)', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const eye = h('button', { class: 'eye', title: 'Show or hide', 'aria-label': `Show ${Pretty.plain(c.name)}`, 'aria-pressed': String(c.on) }), more = h('button', { 'aria-label': `More for ${Pretty.plain(c.name)}`, 'aria-expanded': String(!!c.open), title: 'Unit, color, remove' }, '⋯');
    const unit = h('select', { 'aria-label': 'Unit' }, Object.entries(UNITS).map(([k, t]) => h('option', { value: k, selected: k === c.unit }, t))), color = h('input', { type: 'color', 'aria-label': 'Color' }), rm = h('button', {}, 'Remove');
    const tools = h('div', { class: 'tools', hidden: !c.open }, unit, color, rm), read = h('div', { class: 'read', 'aria-live': 'polite' }), of = h('span', { class: 'of' });
    const card = h('div', { class: 'curve' }, h('div', { class: 'crow' }, eye, nm, of, fx), h('div', { class: 'cread' }, read, more), tools);
    card.show = () => {
      const L = live.get(c.id); card.className = `curve c-${c.cls}` + (c.on ? '' : ' off'); if (c.color) card.style.setProperty('--c', c.color); else card.style.removeProperty('--c');
      if (c.open) color.value = c.color || cssHex(getComputedStyle(card).borderLeftColor);
      of.textContent = `(${S.ax}) =`; read.className = 'read' + (L.err ? ' bad' : ''); fx.toggleAttribute('aria-invalid', false); if (L.err && fx.value.trim()) fx.setAttribute('aria-invalid', 'true');
      if (L.err) read.textContent = L.err; else if (L.empty) read.textContent = 'Type a function, like sin(x) or 5*exp(-t/2).'; else read.replaceChildren(Pretty.sym(c.name), ' = ', Pretty.show(L.c.own));
    };
    fx.oninput = () => {
      stopPlay(); c.text = fx.value; const m = /^\s*([A-Za-z]\w*)\s*(?:\(\s*[tx]\s*\))?\s*=(?!=)/.exec(c.text); /* "v = 10cos(377t)" names the curve v */
      if (m && m[1] !== c.name) { const why = badName(m[1], c); if (!why) { c.name = nm.value = m[1]; nm.style.width = nameWidth(c.name); } else if (m[1] !== 'x' && m[1] !== 't') say(why, true); }
      touched(); update();
    };
    nm.onchange = () => { const n = nm.value.trim(), why = badName(n, c); if (why) { say(why, true); nm.value = c.name; return; } const old = new RegExp(`(?<![A-Za-z0-9_])${c.name}(?![A-Za-z0-9_])`, 'g'); for (const q of S.curves) if (q !== c) q.text = q.text.replace(old, n); c.name = n; c.text = c.text.replace(/^\s*[A-Za-z]\w*\s*(\([tx]\))?\s*=\s*/, ''); touched(); buildCurves(); };
    eye.onclick = () => { c.on = !c.on; eye.setAttribute('aria-pressed', String(c.on)); update(); };
    more.onclick = () => { c.open = !c.open; tools.hidden = !c.open; more.setAttribute('aria-expanded', String(c.open)); card.show(); };
    unit.onchange = () => { c.unit = unit.value; c.color = null; colours(); update(); }; color.oninput = () => { c.color = color.value; update(); };
    rm.onclick = () => { remember(); S.curves = S.curves.filter(q => q !== c); touched(); buildCurves(); };
    return card;
  }));
  update();
}
const touched = () => { S.example = ''; $('example').value = ''; };
const sliderHooks = { change: later, hold: on => { hold = on ? hold || {} : null; }, play: (n, p, b, r) => startPlay(n, p, b, r, { change: later, say, before: () => { hold = {}; const keep = p.value; for (let i = 0; i <= 8; i++) { p.value = fromPos(p, STEPS * i / 8); figure(); } p.value = keep; }, end: () => { hold = null; later(); } }) };
/** After any change to a function, name, unit or colour. */
function update() {
  const list = analyse(), key = list.join() + '|' + S.deg; for (const k of $('curves').children) k.show?.();
  if (key !== shownSliders) { shownSliders = key; stopPlay(); $('sliders').replaceChildren(...(list.length ? [h('div', { class: 'lab' }, 'Values'), ...list.map(n => sliderRow(n, S.params[n], sliderHooks))] : [])); }
  showAxes(); later();
}

/* ═══ AXES AND STYLE ═══ */
function showAxes() {
  for (const [i, q] of [[0, 'x0'], [1, 'x1']]) if (document.activeElement !== $(q)) $(q).value = short(S.x[i]);
  $('xunit').textContent = S.ax === 't' ? 'seconds' : ''; $('undo').hidden = !undo.length; const ex = S.example && EXAMPLES[S.example.split('.')[0]][1][S.example.split('.')[1]].note; $('exNote').textContent = ex || ''; $('exNote').hidden = !ex;
  for (const k of ['title', 'xlabel', 'ylabel']) if (document.activeElement !== $(k)) $(k).value = S[k];
}
/** Reads the horizontal axis ends and says what is wrong with them. */
function readX() { const a = typed($('x0').value), b = typed($('x1').value), why = a !== a || b !== b ? 'Type a number for both ends, like 0 and 5m.' : a >= b ? 'The left end has to be smaller than the right end.' : ''; $('xbad').textContent = why; $('x0').toggleAttribute('aria-invalid', false); if (!why) { S.x = [a, b]; later(); } }
$('x0').oninput = $('x1').oninput = readX; $('x0').onblur = $('x1').onblur = () => { $('xbad').textContent = ''; showAxes(); };
for (const k of ['title', 'xlabel', 'ylabel']) $(k).oninput = () => { S[k] = $(k).value; later(); };
let shownPanes = null;
/** Vertical-axis inputs, one row per pane (V, A, W, other). */
function showYaxes(panes) {
  const key = panes.map(p => p.unit).join(); if (key === shownPanes) return; shownPanes = key;
  $('yaxes').replaceChildren(...panes.map(({ unit: u }) => {
    const q = () => S.y[u], name = UNIT_LABEL[u] || 'Vertical axis', lo = h('input', { 'aria-label': `${name} from`, placeholder: 'auto', value: q() ? short(q()[0]) : '' }), hi = h('input', { 'aria-label': `${name} to`, placeholder: 'auto', value: q() ? short(q()[1]) : '' }), bad = h('span', { class: 'bad' });
    lo.oninput = hi.oninput = () => { const a = typed(lo.value), b = typed(hi.value), none = !lo.value.trim() && !hi.value.trim(); bad.textContent = none || a < b ? '' : 'Fill in both, smaller first.'; if (none) delete S.y[u]; else if (a < b) S.y[u] = [a, b]; else return; later(); };
    return h('div', { class: 'axisrow' }, h('b', {}, name + (u ? ` (${u})` : '')), h('label', {}, 'from ', lo), h('label', {}, 'to ', hi), bad);
  }));
}
const STYLE_FORM = [['lineW', 'Line width', 'range', 1, 10, .5], ['dash', 'Line type', { auto: 'Automatic', solid: 'Solid', dashed: 'Dashed', dotted: 'Dotted', dashdot: 'Dash and dot' }], ['marker', 'Point size', 'range', 2, 12, .5], ['font', 'Number size', 'range', 11, 24, 1], ['titleFont', 'Title size', 'range', 14, 36, 1], ['axisW', 'Axis width', 'range', 0, 6, .5],
  ['legendPos', 'Key', { above: 'Above the plot', 'top right': 'Top right', 'top left': 'Top left', 'bottom right': 'Bottom right', 'bottom left': 'Bottom left', none: 'None' }], ['legendFont', 'Key text size', 'range', 11, 24, 1], ['gridW', 'Grid line width', 'range', .5, 3, .25], ['border', 'Border width', 'range', 0, 6, 1],
  ['nums', 'Numbers on the axes', 'check'], ['grid', 'Grid lines', 'check'], ['minor', 'Fine grid lines', 'check'], ['gridColor', 'Grid color', 'color'], ['bg', 'Background', 'color']];
/** Builds the Style form from STYLE_FORM. */
function buildStyle() {
  $('style').replaceChildren(...STYLE_FORM.map(([k, t, type, a, b, st]) => {
    let i; if (typeof type === 'object') { i = h('select', {}, Object.entries(type).map(([v, q]) => h('option', { value: v, selected: v === (k === 'legendPos' && !S.st.legend ? 'none' : S.st[k]) }, q))); i.onchange = () => { if (k === 'legendPos') { S.st.legend = i.value !== 'none'; if (S.st.legend) S.st.legendPos = i.value; } else S.st[k] = i.value; later(); }; }
    else if (type === 'check') { i = h('input', { type: 'checkbox', checked: S.st[k] }); i.onchange = () => { S.st[k] = i.checked; later(); }; return h('label', { class: 'chk' }, i, t); }
    else if (type === 'color') { i = h('input', { type: 'color', value: S.st[k] || (k === 'bg' ? '#ffffff' : '#8794a2') }); i.oninput = () => { S.st[k] = i.value; later(); }; }
    else { i = h('input', { type: 'range', min: a, max: b, step: st }); i.value = S.st[k]; i.oninput = () => { S.st[k] = +i.value; later(); }; }
    return h('label', {}, t + ' ', i);
  }), h('button', { onclick: () => { S.st = { ...STYLE }; buildStyle(); later(); } }, 'Reset the style'));
}

/* ═══ DRAW ═══ */
const GREEK_WORD = new RegExp(`(?<![A-Za-z])(${Object.keys(E.SHOW).join('|')}|pi)(?![A-Za-z])`, 'g');
const legendText = c => { const t = c.text.replace(/^\s*[A-Za-z]\w*\s*(\([a-z]\))?\s*=/, '').trim().replace(/\s*\*\s*/g, '·').replace(/\s*-\s*/g, m => /\s/.test(m) ? ' − ' : '−').replace(GREEK_WORD, m => m === 'pi' ? 'π' : E.SHOW[m]), n = c.name.replace(GREEK_WORD, m => E.SHOW[m] || m); return t.length <= 36 && !/\^/.test(t) ? `${n} = ${t}` : n; };
/** Samples every curve and works out each pane's range. Also used ahead of a sweep, to hold the axis still. */
function figure() {
  const pv = Object.fromEntries(Object.entries(S.params).map(([k, p]) => [k, p.value])), byUnit = new Map(), runs = [];
  const pane = u => { if (!byUnit.has(u)) byUnit.set(u, { unit: u, items: [], lo: Infinity, hi: -Infinity, names: [] }); return byUnit.get(u); };
  for (const u of ['V', 'A', 'W', '']) if (S.curves.some(c => c.on && c.unit === u && live.get(c.id)?.c) || S.sets.some(d => d.on && d.unit === u)) pane(u);
  for (const c of S.curves) {
    const L = live.get(c.id); if (!c.on || !L?.c) continue;
    const r = E.sample(L.c, S.x[0], S.x[1], pv, { deg: S.deg }), p = pane(c.unit); runs.push({ curve: c, r, L });
    if (r.range && r.y.some(v => v === v)) { p.lo = Math.min(p.lo, r.range[0]); p.hi = Math.max(p.hi, r.range[1]); }
    p.items.push({ x: r.x, y: r.y, cls: c.cls, hex: c.color, dash: c.dash, label: legendText(c), curve: c, run: L.c }); p.names.push(c.name.replace(GREEK_WORD, m => E.SHOW[m] || m));
  }
  for (const d of S.sets) if (d.on) {
    const p = pane(d.unit), inX = d.y.filter((_, i) => d.x[i] >= S.x[0] && d.x[i] <= S.x[1]); if (inX.length) { const q = E.yRange(inX, 0); p.lo = Math.min(p.lo, q[0]); p.hi = Math.max(p.hi, q[1]); }
    if (d.fit && !d.line.error) p.items.push({ x: S.x, y: S.x.map(v => d.line.m * v + d.line.b), cls: 'orange', dash: false, label: 'Best fit: ' + d.fitText, line: d.line });
    p.items.push({ x: d.x, y: d.y, cls: d.cls, hex: d.color, points: true, label: d.label, set: d }); p.names.push(d.ylab);
  }
  const panes = [...byUnit.values()];
  for (const p of panes) {
    if (p.lo === Infinity) { p.lo = -1; p.hi = 1; }
    /* zero stays in view unless the values sit far from it */
    if (p.lo > 0 && p.lo < .7 * p.hi) p.lo = -.05 * p.hi; else if (p.hi < 0 && p.hi > .7 * p.lo) p.hi = -.05 * p.lo;
    if (hold) { const q = hold[p.unit] || (hold[p.unit] = [p.lo, p.hi]); q[0] = Math.min(q[0], p.lo); q[1] = Math.max(q[1], p.hi); [p.lo, p.hi] = q; }
    if (S.y[p.unit]) [p.lo, p.hi] = S.y[p.unit];
    p.label = UNIT_LABEL[p.unit] || (p.names.length === 1 ? (p.items.at(-1).set ? p.names[0] : `${p.names[0]}(${S.ax})`) : 'Value');
  }
  if (!panes.length) panes.push({ unit: '', items: [], lo: -1, hi: 1, label: 'y' });
  return { panes, runs, pv };
}
/** Draws the 2D figure and its read-out from the current state. */
function paint() {
  if ($('view-2d').hidden) return;
  const f = figure(), xi = xAxis(f.runs);
  last = { ...f, xi, geo: Plot.draw($('plot'), { x: { lo: S.x[0], hi: S.x[1], name: xi.name, unit: xi.unit }, panes: f.panes, title: S.title, xlabel: S.xlabel, ylabel: S.ylabel, st: S.st }) };
  const seen = f.runs.map(q => Pretty.plain(q.curve.name)).join(', '); $('plot').setAttribute('aria-label', seen ? `Plot of ${seen} from ${short(S.x[0])} to ${short(S.x[1])}. Arrow keys read values.` : 'Empty plot');
  showYaxes(f.panes); notes(f); readout();
}

/** What runs along the bottom: the curves' letter, or the data's own heading when only data shows. */
function xAxis(runs) { const d = S.sets.find(q => q.on); if (runs.some(r => r.L.c.axis.length) || !d) return { name: S.ax, unit: S.ax === 't' ? 's' : '' }; return d.time ? { name: 't', unit: 's' } : { name: d.xlab, unit: '' }; }

/* ═══ NOTES ═══ what the plot can't show, in plain words, with a button that fixes it */
function goX(lo, hi) { S.x = [lo, hi]; showAxes(); later(); }
/** Start and width of the part of the curve that holds 98% of its change. */
function change(r) { let tot = 0; const c = [0]; for (let i = 1; i < r.y.length; i++) { const d = Math.abs(r.y[i] - r.y[i - 1]); tot += d === d ? d : 0; c.push(tot); } if (!tot) return null; const a = r.x[c.findIndex(v => v > tot * .01) - 1], b = r.x[c.findIndex(v => v >= tot * .99)]; return { a, w: b - a }; }
let shownNotes = null;
/** Plain-language notes under the plot: poles, gaps, too many cycles, a change squeezed into a small part. */
function notes({ runs }) {
  if (playing || hold) return; const N = [], span = S.x[1] - S.x[0];
  for (const { curve: c, r, L } of runs) {
    const n = Pretty.plain(c.name);
    if (r.msg) N.push([n + ': ' + r.msg, r.zoom && ['Show 3 cycles', () => goX(S.x[0] < 0 && S.x[1] > 0 ? 0 : S.x[0], (S.x[0] < 0 && S.x[1] > 0 ? 0 : S.x[0]) + r.zoom)]]);
    else {
      if (r.poles) N.push([`${n} runs off to infinity at ${r.poles === 1 ? 'one place' : r.poles + ' places'}, so the curve breaks there.`]);
      const why = r.reasons.filter(q => !/divides by zero/.test(q) || !r.poles); if (why.length && r.y.filter(v => v !== v).length > 2) N.push([`${n} has a gap: ${why[0]}.`]);
      const ch = !r.poles && r.cycles < 2 && change(r); if (ch && ch.w < span * .03 && ch.w > span * 1e-6) N.push([`${n} makes almost all its change in a small part of this plot.`, ['Show the change', () => goX(Math.max(S.x[0], ch.a - ch.w * .1), ch.a + ch.w * 1.5)]]);
    }
    const pair = c.unit === '' && L.c.own.op === '*' && [L.c.own.a, L.c.own.b].map(q => q.sym && S.curves.find(k => k.name.replace('_', '') === q.sym.replace('_', ''))?.unit).sort().join();
    if (pair === 'A,V') N.push([`${n} is volts times amps, which is watts.`, ['Show it in watts', () => { c.unit = 'W'; buildCurves(); }]]);
    if (L.c.hint && !S.example && !N.some(q => q[0] === L.c.hint)) N.push([L.c.hint]);
  }
  if (S.deg && S.ax === 't' && runs.some(r => r.L.c.trig.length)) N.unshift(['In Degrees, an angle like 377t counts as degrees, so waves in rad/s look stretched. Use Radians and write the phase as 30° or 30deg.', ['Back to Radians', () => $('ang').children[0].click()]]);
  const odd = S.sets.find(d => d.on && d.time !== (S.ax === 't')); if (odd && runs.some(r => r.L.c.axis.length)) N.unshift([`The curves use ${S.ax}, but the data runs along ${odd.xlab}. Hide one of them.`]);
  if (Object.keys(S.y).length) N.push(['The vertical axis is held where you put it.', ['Let it follow', () => { S.y = {}; shownPanes = null; later(); }]]);
  if (S.hidden) N.push(['The example curves are hidden so the data shows.', ['Show them', () => { S.hidden = false; for (const c of S.curves) c.on = true; buildCurves(); }]]);
  const key = N.map(q => q[0]).join('|'); if (key === shownNotes) { if (N.length) [...$('notes').querySelectorAll('button')].forEach((b, i) => { b.onclick = N.filter(q => q[1])[i][1][1]; }); return; } shownNotes = key;
  $('notes').replaceChildren(...N.slice(0, 4).map(([t, b]) => h('div', { class: 'note tip' }, h('span', {}, t), b ? h('button', { onclick: b[1] }, b[0]) : null)));
}

/* ═══ READ-OUT ═══ the exact value of the function, not of the drawn line */
function readout() {
  const e = $('readout'), g = last?.geo; if (!g) return; g.over.replaceChildren();
  if (cursor === null || cursor < S.x[0] || cursor > S.x[1]) { e.textContent = last.runs.length || S.sets.length ? 'Point at the plot to read values, or click it and use the arrow keys.' : 'Type a function on the left, or pick an example.'; return; }
  const X = g.X(cursor), out = []; let at = cursor;
  for (const G of g.geo) {
    Draw.s('path', { d: `M${X} ${G.y0}V${G.y1}`, class: 's-ink', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, g.over);
    for (const it of G.pane.items) {
      let v = NaN, x = cursor;
      if (it.set) { let k = -1, d = Infinity; it.x.forEach((q, i) => { const w = Math.abs(q - cursor); if (w < d) { d = w; k = i; } }); if (k < 0 || Math.abs(g.X(it.x[k]) - X) > 14) continue; x = it.x[k]; v = it.y[k]; }
      else if (it.line) v = it.line.m * cursor + it.line.b;
      else v = it.run.run({ ...last.pv, [it.run.axis[0] || S.ax]: cursor }, { deg: S.deg, why: {} });
      const name = it.set ? it.set.label : it.line ? 'Best fit' : null, cls = 't-' + it.cls;
      out.push(h('b', { class: it.hex ? '' : cls, style: it.cls === 'purple' ? 'color:var(--purple-t)' : null }, name || Pretty.sym(it.curve.name), ' = ', !isFinite(v) ? 'no value here' : it.set ? `${withUnit(v, G.pane.unit)} at ${withUnit(x, last.xi.unit)}` : withUnit(v, G.pane.unit)));
      const y = G.Y(v); if (isFinite(v) && y >= G.y0 - 1 && y <= G.y1 + 1) Draw.s('circle', { cx: g.X(x), cy: y, r: 8, style: 'fill:var(--bg)', ...(it.hex ? { stroke: it.hex } : { class: 's-' + it.cls }), 'stroke-width': 4 }, g.over);
    }
  }
  e.replaceChildren(h('b', {}, last.xi.name.length === 1 ? h('i', { class: 'v' }, last.xi.name) : last.xi.name, ' = ', withUnit(at, last.xi.unit)), ...out.flatMap(b => [' \u2003 ', b]));
}

/* ═══ MOUSE ═══ */
const svg = $('plot'); let mode = 'move', grab = null;
const spot = e => { const b = svg.getBoundingClientRect(), g = last.geo; return [(e.clientX - b.left) * g.W / b.width, (e.clientY - b.top) * g.H / b.height]; };
const paneAt = y => last.geo.geo.find(G => y >= G.y0 - 8 && y <= G.y1 + 8);
svg.addEventListener('pointerdown', e => { if (!last || e.button) return; const [x, y] = spot(e); grab = { x, y, lo: S.x[0], hi: S.x[1], G: paneAt(y), moved: false }; try { svg.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ } });
svg.addEventListener('pointermove', e => {
  if (!last) return; const [x, y] = spot(e), g = last.geo;
  if (grab && Math.hypot(x - grab.x, y - grab.y) > 5) grab.moved = true;
  if (!grab?.moved) { cursor = x >= g.L && x <= g.W - g.R ? g.inv(x) : null; readout(); return; }
  if (mode === 'box') { g.over.replaceChildren(); const G = grab.G; if (G) Draw.s('rect', { x: Math.min(x, grab.x), y: Math.max(G.y0, Math.min(y, grab.y)), width: Math.abs(x - grab.x), height: Math.max(0, Math.min(G.y1, Math.max(y, grab.y)) - Math.max(G.y0, Math.min(y, grab.y))), style: 'fill:var(--orange);fill-opacity:.22;stroke:var(--orange)', 'stroke-width': 3 }, g.over); return; }
  const dx = (x - grab.x) / (g.W - g.L - g.R) * (grab.hi - grab.lo); S.x = [grab.lo - dx, grab.hi - dx]; cursor = null;
  if (grab.G && (grab.free || Math.abs(y - grab.y) > 24)) { grab.free = true; const p = grab.G.pane, d = (y - grab.y) / (grab.G.y1 - grab.G.y0) * (p.hi - p.lo); grab.y0 ??= [p.lo, p.hi]; S.y[p.unit] = grab.y0.map(v => v + d); shownPanes = null; }
  showAxes(); later();
});
svg.addEventListener('pointerup', e => {
  if (!grab) return; const q = grab; grab = null; if (mode !== 'box' || !q.moved) { if (q.moved) later(); return; }
  const [x, y] = spot(e), g = last.geo; if (Math.abs(x - q.x) < 8 || !q.G) { later(); return; }
  const a = g.inv(Math.max(g.L, Math.min(x, q.x))), b = g.inv(Math.min(g.W - g.R, Math.max(x, q.x))); S.x = [a, b];
  if (Math.abs(y - q.y) > 20) { S.y[q.G.pane.unit] = [q.G.inv(Math.min(q.G.y1, Math.max(y, q.y))), q.G.inv(Math.max(q.G.y0, Math.min(y, q.y)))]; shownPanes = null; } showAxes(); later();
});
svg.addEventListener('pointercancel', () => { grab = null; later(); });
svg.addEventListener('pointerleave', () => { if (!grab && document.activeElement !== svg) { cursor = null; readout(); } });
svg.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); const w = S.x[1] - S.x[0]; cursor = Math.max(S.x[0], Math.min(S.x[1], (cursor ?? S.x[0] + w / 2) + k * w * (e.shiftKey ? .1 : .01))); readout(); });
const zoom = k => { const [a, b] = S.x, w = (b - a) * k; if (S.ax === 't' && a === 0) goX(0, w); else goX((a + b - w) / 2, (a + b + w) / 2); };
$('zin').onclick = () => zoom(.5); $('zout').onclick = () => zoom(2);
$('fit').onclick = () => { S.y = {}; shownPanes = null; S.x = [...(S.home || (S.sets.some(d => d.on) ? dataSpan() : X_HOME[S.ax]))]; showAxes(); later(); };
$('drag').onclick = e => { const b = e.target.closest('button'); if (!b) return; mode = b.dataset.m; svg.classList.toggle('box', mode === 'box'); for (const q of $('drag').children) q.setAttribute('aria-pressed', String(q === b)); };

/* ═══ EXAMPLES AND UNDO ═══ */
const KEEP = ['deg', 'params', 'ax', 'x', 'home', 'y', 'title', 'xlabel', 'ylabel', 'example', 'hidden'];
/** Pushes the current state onto the undo list (30 deep). */
function remember() { undo.push({ ...JSON.parse(JSON.stringify(Object.fromEntries(KEEP.map(k => [k, S[k]])))), curves: S.curves.map(c => ({ ...c })), sets: S.sets.map(d => ({ ...d })) }); if (undo.length > 30) undo.shift(); }
/** Rebuilds every panel from S after a large change. */
function rebuild() { stopPlay(); shownSliders = ''; shownPanes = null; shownNotes = null; $('example').value = S.example; for (const b of $('ang').children) b.setAttribute('aria-pressed', String((b.dataset.ang === 'deg') === S.deg)); showSets(); buildCurves(); }
$('undo').onclick = () => { const u = undo.pop(); if (!u) return; Object.assign(S, u); rebuild(); say('Back to what you had.'); };
/** Loads example "group.index" into the state. */
function loadExample(key) {
  const [g, i] = key.split('.').map(Number), x = EXAMPLES[g][1][i]; S.curves = []; S.curves = x.curves.map(([n, f, u]) => newCurve(f, n, u)); S.deg = false;
  for (const [k, [value, min, max, unit = '']] of Object.entries(x.params)) S.params[k] = { value, min, max, unit }; S.x = [...x.x]; S.home = [...x.x]; S.y = {}; S.title = S.xlabel = S.ylabel = ''; S.example = key; S.hidden = false; cursor = null; rebuild();
}
$('example').append(h('option', { value: '' }, 'Pick an example'), ...EXAMPLES.map(([g, L], i) => h('optgroup', { label: g }, L.map((x, j) => h('option', { value: `${i}.${j}` }, x.label)))));
$('example').onchange = () => { if ($('example').value) { const k = $('example').value; remember(); loadExample(k); } };
$('add').onclick = () => { S.curves.push(newCurve()); buildCurves(); $('curves').lastElementChild.querySelector('.fx').focus(); };
$('clear').onclick = () => { remember(); S.curves = [newCurve()]; S.params = {}; S.sets = []; S.x = [...X_HOME.x]; S.ax = 'x'; S.home = null; S.y = {}; S.title = S.xlabel = S.ylabel = ''; S.example = ''; S.hidden = false; rebuild(); $('curves').querySelector('.fx').focus(); };

/* ═══ SAVE ═══ */
async function deliver(blob, name, where) {
  try {
    const a = h('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); say(`Saved ${name}.`, false, where);
  } catch (e) { say('That didn’t save. Try again, or use Copy picture.', true, where); }
}
/** Copies a PNG of the plot to the clipboard. */
async function copyPicture(blob, where) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); say('Copied. Paste it into Word or PowerPoint.', false, where); } catch { say('This browser didn’t let the page copy. Save the picture instead.', true, where); } }
const fileName = () => (S.title || 'plot').replace(/[^\w-]+/g, '_').slice(0, 40);
$('copy').onclick = () => copyPicture(Plot.picture(svg, 'png'), 'say');
$('save').onclick = () => { $('saveBar').hidden = !$('saveBar').hidden; };
$('saveBar').onclick = async e => { const t = e.target.dataset.t; if (!t) return; $('saveBar').hidden = true; await deliver(await Plot.picture(svg, t), `${fileName()}.${t === 'jpeg' ? 'jpg' : t}`, 'say'); };
$('print').onclick = () => window.print();

/* ═══ SCREENS ═══ */
let screen = 'plot';
/** Shows one of the three tabs: plot, data or 3d. */
function show(tab) {
  stopPlay(); screen = tab; for (const q of ['plot', 'data', '3d']) { const b = $('tab-' + q); b.setAttribute('aria-selected', String(q === tab)); b.tabIndex = q === tab ? 0 : -1; }
  $('view-2d').hidden = tab === '3d'; $('view-3d').hidden = tab !== '3d'; $('side-plot').hidden = tab !== 'plot'; $('side-data').hidden = tab !== 'data'; $('view-2d').setAttribute('aria-labelledby', 'tab-' + (tab === 'data' ? 'data' : 'plot')); if (tab === '3d') show3(); else later();
}
for (const q of ['plot', 'data', '3d']) $('tab-' + q).onclick = () => show(q);
document.querySelector('.tabs').onkeydown = e => { const o = ['plot', 'data', '3d'], d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; const n = o[(o.indexOf(screen) + d + 3) % 3]; show(n); $('tab-' + n).focus(); };
const TURN = { rad: [-10, 10], deg: [-360, 360] };
$('ang').onclick = e => { const b = e.target.closest('button'); if (!b) return; const deg = b.dataset.ang === 'deg'; if (deg === S.deg) return; S.deg = deg; if (S.ax === 'x' && !S.sets.length) { const was = TURN[deg ? 'rad' : 'deg']; if (S.x[0] === was[0] && S.x[1] === was[1]) { S.x = [...TURN[deg ? 'deg' : 'rad']]; S.home = [...S.x]; } } const k = deg ? 180 / Math.PI : Math.PI / 180; for (const [n, p] of Object.entries(S.params)) if (isPhase(n, p)) for (const q of ['value', 'min', 'max']) p[q] = Number((p[q] * k).toPrecision(6)); for (const q of $('ang').children) q.setAttribute('aria-pressed', String(q === b)); update(); again3(); };
$('helpBtn').onclick = () => { const o = $('help').hidden; $('help').hidden = !o; $('helpBtn').setAttribute('aria-expanded', String(o)); };
$('darkBtn').onclick = () => { const d = document.documentElement.dataset.view !== 'dark'; document.documentElement.dataset.view = d ? 'dark' : 'light'; $('darkBtn').setAttribute('aria-pressed', String(d)); $('darkBtn').textContent = d ? 'Light view' : 'Dark view'; later(); again3(); };
let wide = 0; new ResizeObserver(() => { const w = $('fig').clientWidth + '|' + $('c3').clientWidth; if (w !== wide) { wide = w; later(); again3(); } }).observe(document.querySelector('main'));
