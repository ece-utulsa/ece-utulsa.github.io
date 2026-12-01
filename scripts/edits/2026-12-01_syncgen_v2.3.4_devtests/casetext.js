// Developer test (not acceptance), 2026-12-01, SyncGen v2.3.4: CQ-SG-913 and PPR-SG-021.
// (1) At case load, T1-T5 case text of v2.3.4 equals v2.3.3 apart from the added " (editable)".
// (2) After editing the held control in T2, T4, T5, the text quotes the value in force; after Reset of the case it quotes the start.
// (3) Experiment 3 reveal names full load (75 A) and 277 V at no load.
// usage: node casetext.js <dir with common.js> <v2.3.3 file> <v2.3.4 file>
const c = require(process.argv[2] + '/common'); const [, , , F33, F34] = process.argv;
const out = []; const log = (id, ok, info) => { out.push({ id, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + id + ' ' + (info || '')); };
const T = (p, id) => p.evaluate(i => document.getElementById(i).innerText, id);
async function starts(F) {
  const p = await c.openLab(F); const r = {};
  for (const [id, sys] of [['T1', 'alone'], ['T2', 'alone'], ['T3', 'bus'], ['T4', 'bus'], ['T5', 'alone']]) {
    await c.setState(p, { system: sys }); await c.click(p, `#caseBtns [data-lcase=${id}]`); r[id] = await T(p, 'caseDesc'); }
  const errs = p.errs; await p._b.close(); return { r, errs };
}
(async () => {
  const a = await starts(F33), b = await starts(F34);
  for (const k of Object.keys(a.r)) log(`start text ${k} equal to v2.3.3 apart from " (editable)"`, b.r[k].replace(/ \(editable\)/g, '') === a.r[k].replace(/ \(editable\)/g, ''), b.r[k].slice(0, 150));
  const p = await c.openLab(F34);
  await c.setState(p, { system: 'alone' }); await c.click(p, '#caseBtns [data-lcase=T2]'); await c.typeBox(p, 'ilNum', 40); const t2 = await T(p, 'caseDesc');
  log('T2 after load 40 %: quotes load 40 % (editable)', /Held: load 40 %, pf 0\.8 lagging \(editable\)/.test(t2), t2.slice(0, 120));
  await c.setState(p, { system: 'bus' }); await c.click(p, '#caseBtns [data-lcase=T4]'); await c.typeBox(p, 'pNum', 55); const t4 = await T(p, 'caseDesc');
  log('T4 after P 55 kW: quotes P = 55 kW (editable)', /P = 55 kW \(editable\)/.test(t4), t4.slice(0, 120));
  await c.click(p, '#caseBtns [data-lcase=T4]'); const t4b = await T(p, 'caseDesc');
  log('T4 pressed again: back to P = 30 kW', /P = 30 kW \(editable\)/.test(t4b), t4b.slice(0, 80));
  await c.setState(p, { system: 'alone' }); await c.click(p, '#caseBtns [data-lcase=T5]'); await c.typeBox(p, 'ifNum', 0.8); await c.typeBox(p, 'ilNum', 50); const t5 = await T(p, 'caseDesc');
  log('T5 after I_f 0.80, load 50 %: quotes both (editable)', /Held: I_?f = 0\.80 pu, load 50 %, pf 0\.8 lagging \(editable\)/.test(t5), t5.slice(0, 120));
  // a running T5 sweep keeps the held text (I_f, load do not change with speed)
  await c.click(p, '#caseSweep'); await c.sleep(1500); const t5s = await T(p, 'caseDesc'); await c.click(p, '#caseSweep');
  log('T5 sweep running: held text unchanged', t5s.split(' Sweep:')[0] === t5.split(' Sweep:')[0], '');
  log('page errors', p.errs.length === 0 && a.errs.length === 0 && b.errs.length === 0, p.errs.join('|'));
  await p._b.close();
  const q = await c.launch({ viewport: { width: 1366, height: 768 } }); await q.goto('file://' + F34); await q.click('button[data-page=experimentsPage]'); await c.settle(q);
  await q.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
  const g = await q.evaluate(() => { const card = [...document.querySelectorAll('.exp-open')].find(x => /Unity and leading loads/.test(x.closest('li,div,article').innerText)); card.click(); return true; }); await c.settle(q);
  await q.evaluate(() => { const b = [...document.querySelectorAll('summary')].find(b => /Show what you should see/i.test(b.innerText) && b.offsetParent); b.click(); }); await c.settle(q);
  const rv = await q.evaluate(() => [...document.querySelectorAll('details')].find(d => /Show what you should see/i.test(d.innerText) && d.offsetParent).innerText);
  log('Exp 3 reveal: full load (75 A), 277 V at no load, 253 / 330 / 270 V, sufficiently leading', /At full load \(75 A\), against 277 V at no load/.test(rv) && /≈ 253 V/.test(rv) && /≈ 330 V/.test(rv) && /≈ 270 V/.test(rv) && /sufficiently leading/.test(rv), rv.replace(/\s+/g, ' ').slice(-260));
  await q._b.close();
  console.log('SUMMARY', out.filter(o => o.ok).length, 'PASS', out.filter(o => !o.ok).length, 'FAIL');
})();
