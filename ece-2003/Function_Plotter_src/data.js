/* ═══ DATA ═══ CSV and Excel files: choose a file, a sheet and two columns, add the points, fit a line */
const FILES = []; let current = -1;
const DATA_CLS = ['blue', 'red', 'green', 'purple', 'ink'];
const fileSay = (t, bad) => { $('fileMsg').textContent = t; $('fileMsg').className = bad ? 'bad' : ''; };
/** One dropped file (CSV, TSV, text or .xlsx) to its sheets and tables. */
async function readFile(f) {
  const ext = f.name.toLowerCase().split('.').pop();
  if (['csv', 'txt', 'tsv'].includes(ext)) return { name: f.name, sheets: [{ name: '', tab: E.readCSV(await f.text()) }] };
  if (ext === 'xls') throw new Error(`${f.name} is in the old Excel format. In Excel, save it as .xlsx or CSV.`);
  if (ext !== 'xlsx') throw new Error(`${f.name} isn’t a CSV or Excel file.`);
  return { name: f.name, sheets: (await Excel.read(await f.arrayBuffer())).map(q => ({ name: q.name, tab: E.table(q.rows) })) };
}
/** Reads a list of files one after another and reports each. */
async function take(list) {
  for (const f of list) {
    fileSay(`Reading ${f.name}…`);
    try { const q = await readFile(f), ok = q.sheets.findIndex(s => !s.tab.error); if (ok < 0) { fileSay(`${f.name}: ${q.sheets[0].tab.error}`, true); continue; } q.sheet = ok; add(q); }
    catch (e) { fileSay(e.message, true); }
  }
}
/** Adds or replaces a read file and shows it. */
function add(q) { const old = FILES.findIndex(f => f.name === q.name); if (old >= 0) FILES[old] = q; else FILES.push(q); current = old >= 0 ? old : FILES.length - 1; start(q); fileSay(''); showFile(); }
const start = q => { const n = q.sheets[q.sheet].tab.cols?.length || 0; q.xi = 0; q.yi = Math.min(1, n - 1); q.lim = {}; };
const choose = (label, list, at, go) => { const e = h('select', {}, list.map((t, i) => h('option', { value: i, selected: i === at }, t))); e.onchange = () => go(+e.value); return h('label', {}, h('span', { class: 'lab0' }, label), e); };
/** Column pickers and preview for the chosen file and sheet. */
function showFile() {
  const q = FILES[current]; if (!q) { $('files').replaceChildren(); $('columns').replaceChildren(); return; }
  const sh = q.sheets[q.sheet], T = sh.tab;
  $('files').replaceChildren(h('div', { class: 'form', style: 'margin-top:8px' }, FILES.length > 1 ? choose('File', FILES.map(f => f.name), current, i => { current = i; showFile(); }) : null, q.sheets.length > 1 ? choose('Sheet', q.sheets.map(s => s.name), q.sheet, i => { q.sheet = i; start(q); showFile(); }) : null));
  if (T.error) { $('columns').replaceChildren(h('p', { class: 'bad' }, T.error)); return; }
  const note = h('p', { class: 'small', role: 'status' }), btn = h('button', { style: 'border-color:var(--acc);font-weight:700' }, 'Add these points');
  const count = () => { const p = E.pick(T, q.xi, q.yi, q.lim); note.textContent = p.note; btn.disabled = !p.x.length; return p; };
  const box = (k, t) => { const i = h('input', { value: q.lim[k] ?? '', placeholder: 'any' }); i.oninput = () => { const v = typed(i.value); if (v === v) q.lim[k] = v; else delete q.lim[k]; if (i.value.trim() && v !== v) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); count(); }; return h('label', {}, t, ' ', i); };
  const where = `${q.name}${sh.name ? ', ' + sh.name : ''}: ${T.headings ? 'headings found' : 'no headings, so the columns are numbered'}` + (T.extra ? ` under ${T.extra} other line${T.extra > 1 ? 's' : ''}` : '') + '.';
  $('columns').replaceChildren(h('p', { class: 'small' }, where), h('div', { class: 'form' }, choose('Horizontal', T.cols, q.xi, i => { q.xi = i; showFile(); }), choose('Vertical', T.cols, q.yi, i => { q.yi = i; showFile(); })),
    h('div', { class: 'scroll' }, h('table', {}, h('tr', {}, T.cols.map(c => h('th', {}, c))), T.rows.slice(0, 5).map(r => h('tr', {}, T.cols.map((_, i) => h('td', {}, String(r[i] ?? ''))))))),
    h('details', { open: !!Object.keys(q.lim).length }, h('summary', {}, 'Use only part of the data'), h('div', { class: 'form' }, box('xMin', 'Horizontal from'), box('xMax', 'to'), box('yMin', 'Vertical from'), box('yMax', 'to'))), note, btn);
  btn.onclick = () => plotData(q, T, count()); count();
}
/** The unit in a heading: "t (ms)" gives {k: 0.001, u: 's'}. */
function unitOf(head) { const m = /[(\[]\s*([pnuµμmkMG]?)(V|volts?|A|amps?|W|watts?|s|sec|seconds?|Hz|Ω|ohms?|F|H)\s*[)\]]\s*$/.exec(head); if (!m) return /^(t|time)$/i.test(head.trim()) ? { k: 1, u: 's' } : { k: 1, u: '' }; return { k: m[1] ? E.parseEng('1' + m[1]) : 1, u: /^(s|sec|seconds?)$/.test(m[2]) ? 's' : /^(ohms?|Ω)$/.test(m[2]) ? 'Ω' : /^(F|H|Hz)$/.test(m[2]) ? m[2] : m[2][0].toUpperCase(), pre: m[1] }; }
const scaled = (v, k) => k === 1 ? v : v.map(q => Number((q * k).toPrecision(15)));
/** Adds the picked columns to the plot as a data set, scaled to SI units. */
function plotData(q, T, p) {
  remember(); const lab = T.cols[q.yi], xlab = T.cols[q.xi], uy = unitOf(lab), ux = unitOf(xlab), unit = 'VAW'.includes(uy.u) ? uy.u : '', ky = unit ? uy.k : 1, time = ux.u === 's', kx = time ? ux.k : 1, X = scaled(p.x, kx), Y = scaled(p.y, ky), mine = S.sets.filter(d => d.unit === unit).length;
  const cls = unit && !mine ? UNIT_CLS[unit] : DATA_CLS.find(c => !S.sets.some(d => d.cls === c)) || 'blue';
  if (S.example && S.curves.some(c => c.on)) { for (const c of S.curves) c.on = false; S.hidden = true; }
  S.sets.push({ id: nextId++, label: unit ? lab.replace(/\s*[(\[][^()\[\]]*[)\]]\s*$/, '') || lab : lab, ylab: lab, xlab, unit, cls, color: null, on: true, fit: false, x: X, y: Y, kx, ky, time, line: E.fitLine(X, Y), fitText: E.fitLine(p.x, p.y).text + (ux.u && uy.u ? `, y in ${uy.pre || ''}${uy.u}, x in ${ux.pre || ''}${ux.u}` : ''), ux: kx === 1 && !time ? (ux.pre || '') + ux.u : 's', uy: unit || (uy.pre || '') + uy.u, note: p.note, from: q.name });
  S.x = dataSpan(); S.home = null; S.y = {}; rebuild();
}
/** Horizontal range that holds every shown data set. */
function dataSpan() { let a = Infinity, b = -Infinity; for (const d of S.sets) if (d.on) for (const v of d.x) { if (v < a) a = v; if (v > b) b = v; } if (a === Infinity) return [-10, 10]; const w = (b - a) * .05 || 1; if (a >= 0 && a < w * 4) return [0, Number((b + w).toPrecision(6))]; return [Number((a - w).toPrecision(6)), Number((b + w).toPrecision(6))]; }
/** Cards for the data sets on the plot: show, colour, fit, statistics. */
function showSets() {
  $('sets').replaceChildren(...(S.sets.length ? [h('div', { class: 'lab' }, 'On the plot')] : []), ...S.sets.map(d => {
    const st = E.stats(d.y), sx = E.stats(d.x), f = v => E.formatSig(v, 5), eye = h('input', { type: 'checkbox', checked: d.on, 'aria-label': 'Show ' + d.label }), col = h('input', { type: 'color', 'aria-label': `Color of ${d.label}` }), fit = h('input', { type: 'checkbox', checked: d.fit }), rm = h('button', { class: 'quiet', 'aria-label': 'Remove ' + d.label }, 'Remove');
    const probe = h('i', { class: 'c-' + d.cls, style: 'color:var(--c)' }); requestAnimationFrame(() => { if (d.color) col.value = d.color; else { $('sets').append(probe); col.value = cssHex(getComputedStyle(probe).color); probe.remove(); } });
    eye.onchange = () => { d.on = eye.checked; later(); }; col.oninput = () => { d.color = col.value; later(); }; fit.onchange = () => { d.fit = fit.checked; showSets(); later(); }; rm.onclick = () => { remember(); S.sets = S.sets.filter(q => q !== d); rebuild(); };
    return h('div', {}, h('div', { class: 'setrow' }, eye, col, h('span', {}, h('b', {}, d.ylab), ` against ${d.xlab}, ${d.x.length} points`), rm), h('label', { class: 'chk' }, fit, 'Best-fit line'),
      d.fit ? h('div', { class: 'answer', style: 'margin-top:6px' }, d.line.error ? d.line.error : [h('div', { class: 'big', style: 'font-size:20px' }, d.fitText), d.ux && d.uy ? h('div', {}, `Slope ${withUnit(d.line.m, d.uy)} per ${d.ux}, and ${withUnit(d.line.b, d.uy)} at zero`) : null, h('div', {}, d.line.r2text)].filter(Boolean)) : null,
      h('details', {}, h('summary', {}, 'Numbers for these points'), h('table', {}, h('tr', {}, ['', 'Lowest', 'Highest', 'Mean', 'Std. dev.'].map(t => h('th', {}, t))), [[d.xlab, sx, d.kx], [d.ylab, st, d.ky]].map(([n, q, k]) => h('tr', {}, h('td', {}, n), [q.min, q.max, q.mean, q.sd].map(v => h('td', {}, f(v / k)))))), h('p', { class: 'small' }, 'Standard deviation divides by n − 1, as for a sample.')));
  }), S.sets.length ? h('div', { class: 'bar', style: 'margin-top:10px' }, h('button', { onclick: () => saveData('csv') }, 'Save points as CSV'), h('button', { onclick: () => saveData('xlsx') }, 'Save as Excel')) : '');
}
const sheetOf = d => [[d.xlab, d.ylab], ...d.x.map((v, i) => [v / d.kx, d.y[i] / d.ky].map(q => Number(q.toPrecision(15))))];
/** Saves the shown data sets as CSV or .xlsx. */
async function saveData(type) {
  const on = S.sets.filter(d => d.on); if (!on.length) { say('Show at least one set first.', true); return; }
  if (type === 'csv') { const cell = c => /[",\n]/.test(c) ? `"${String(c).replace(/"/g, '""')}"` : c, T = on.map(sheetOf), n = Math.max(...T.map(t => t.length)), rows = Array.from({ length: n }, (_, i) => T.map(t => (t[i] || ['', '']).map(cell).join(',')).join(',')); deliver(new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv' }), 'points.csv', 'say'); return; }
  deliver(await Excel.write(on.map((d, i) => ({ name: `Set ${i + 1}`, rows: sheetOf(d) }))), 'points.xlsx', 'say');
}
$('browse').onclick = () => $('file').click(); $('file').onchange = () => { take([...$('file').files]); $('file').value = ''; };
$('sampleData').onclick = () => add({ name: 'Sample: 470 Ω resistor.csv', sheets: [{ name: '', tab: E.readCSV(SAMPLE_CSV) }], sheet: 0 });
const drop = $('drop'); for (const k of ['dragover', 'drop', 'dragleave']) drop.addEventListener(k, e => { e.preventDefault(); drop.classList.toggle('over', k === 'dragover'); if (k === 'drop') take([...e.dataTransfer.files]); });
