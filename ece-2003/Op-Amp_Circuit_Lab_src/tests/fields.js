// Field-by-field checks of stored and imported data (TEST-OA46-001 to 004), on the test build.
//  W. worksheet: each field in turn stored bad (object, list, null, number, too long; the date also as a 5-digit
//     year and a non-date): after a reload every other field is restored, the bad one is empty, the note names it,
//     and typing in another box keeps every valid stored field. Unreadable storage (not JSON, a list) is named.
//     Typing a 5-digit year in the date box (keyboard): the date is not saved, the note says so, the other answers
//     are saved, and a reload restores them all.
//  I. import fuzz: every settings field set to an object, a list, null, text, a non-finite number, a huge number,
//     a negative number, or removed, after a good import: a refusal says "Import refused", names the field with
//     what it received ("is an object", "is the text …", "is missing"), says "Nothing changed", replaces the earlier
//     note, and leaves the state as it was; no page error. Only a value valid for its field (−1 V for an offset or a
//     DC level) may load. The version refusal reads "the settings version is an object, expected the number 5".
//  S. the same files as stored settings: start-up never stops (status line written, no page error); the head (kind,
//     version) refuses the whole and the defaults are used; any other bad field is replaced by its default ALONE,
//     every other field is kept, and the note names it.
//  P. Part list "custom": no restart (simulated time keeps going), the part is named custom, the note says why;
//     values held while paused stay held.
// Usage: node fields.js <test build> <out.json>     (NODE_PATH must hold playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const LS_KEY = 'opamp-lab-v4', WS_KEY = 'opamp-lab-v4-worksheet', WS_MAX = 4000;
const FUZZ = { object: {}, list: [1], null: null, text: '1', nonfinite: '__INF__', huge: 1e300, negative: -1, missing: '__DEL__' };
const clone = o => JSON.parse(JSON.stringify(o));
/* set (or delete) the value at a dotted path */
const setAt = (o, path, v) => { const k = path.split('.'), last = k.pop(); let t = o; for (const q of k) t = t[q]; if (v === '__DEL__') delete t[last]; else t[last] = v; };
const getAt = (o, path) => path.split('.').reduce((t, q) => (t == null ? undefined : t[q]), o);
const text = o => JSON.stringify(o).replace(/"__INF__"/g, '1e999');
/* the field-check unit a path belongs to (what salvage replaces as a whole) */
const unit = path => { const k = path.split('.'); if (k[0] === 'c') return k.length > 1 ? 'c.' + k[1] : 'c'; return k[0]; };
const PATHS = ['kind', 'version', 'circ', 'mode', 'speed', 'running', 'vdiv', 'oa', 'oa.preset', 'oa.aol', 'oa.gbw', 'oa.sr', 'oa.ilim', 'c',
  'c.inv', 'c.ninv', 'c.buf', 'c.sum', 'c.diff', 'c.int', 'c.dif', 'c.cmp', 'c.sch',
  'c.inv.vcc', 'c.inv.RL', 'c.inv.p', 'c.inv.p.Rin', 'c.inv.p.Rf', 'c.inv.s', 'c.inv.s.vs', 'c.inv.s.vs.wave', 'c.inv.s.vs.amp', 'c.inv.s.vs.f', 'c.inv.s.vs.off',
  'c.int.p.C', 'c.int.s.vs.off', 'c.sch.s.vr.wave', 'c.sch.s.vr.amp', 'c.sum.s.vb.f', 'c.dif.p.Rs'];
const ORDER = ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch'];
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = { W: [], I: [], S: [], P: [] }, fails = [];
  const ok = (c, what) => { if (!c) fails.push(what); return !!c; };
  const url = 'file://' + process.argv[2];
  const fresh = async () => { await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(250); };
  await fresh();
  const DEF = await p.evaluate(() => window.OPAMP_TEST.snapshot());
  // ── W. worksheet ──
  const FIELDS = ['name', 'section', 'date'].concat(Array.from({ length: 10 }, (_, k) => 'e' + (k + 1)));
  const good = { name: 'Ada', section: '02', date: '2026-12-29' }; for (let k = 1; k <= 10; k++) good['e' + k] = 'prediction ' + k;
  const wsBad = { object: {}, list: ['x'], null: null, number: 5, toolong: 'x'.repeat(WS_MAX + 1) };
  const dateBad = { year5: '20266-12-29', nodate: '2026-02-31', words: 'tomorrow' };
  const boxes = () => p.evaluate(() => { const B = {}; document.querySelectorAll('[data-k]').forEach(e => { if (!e.closest('#xsbody')) B[e.dataset.k] = e.value; }); return B; });
  for (const fk of FIELDS) {
    const vals = Object.assign({}, wsBad, fk === 'date' ? dateBad : {});
    for (const [vn, bad] of Object.entries(vals)) {
      const stored = Object.assign({}, good, { [fk]: bad });
      await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [WS_KEY, JSON.stringify(stored)]);
      await p.reload(); await p.waitForTimeout(150);
      const B = await boxes(), note = await p.textContent('#wsnote');
      const kept = FIELDS.filter(k => k !== fk).every(k => B[k] === good[k]);
      ok(kept && B[fk] === '' && /restored, except: /.test(note) && note.includes(fk === 'date' || fk === 'name' || fk === 'section' ? 'the ' + fk : 'Experiment ' + fk.slice(1)), 'W ' + fk + '=' + vn + ': kept ' + kept + ', box ' + JSON.stringify(B[fk]).slice(0, 30) + ', note ' + note.slice(0, 160));
      // typing in another box keeps every valid stored field
      const other = fk === 'name' ? 'section' : 'name';
      await p.fill('[data-k="' + other + '"]', good[other] + '!');
      const after = JSON.parse(await p.evaluate(k => localStorage.getItem(k), WS_KEY));
      ok(FIELDS.filter(k => k !== fk && k !== other).every(k => after[k] === good[k]) && after[other] === good[other] + '!', 'W ' + fk + '=' + vn + ': a keystroke lost stored answers: ' + JSON.stringify(after).slice(0, 200));
      res.W.push([fk, vn, kept, note.slice(0, 200)]);
    }
  }
  for (const [vn, raw] of [['not JSON', '{oops'], ['a list', '[1,2]'], ['unknown key', JSON.stringify(Object.assign({}, good, { extra: 'x' }))]]) {
    await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [WS_KEY, raw]); await p.reload(); await p.waitForTimeout(150);
    const note = await p.textContent('#wsnote'), B = await boxes();
    if (vn === 'unknown key') ok(FIELDS.every(k => B[k] === good[k]) && /unknown entry “extra” was skipped/.test(note), 'W unknown key: ' + note);
    else ok(/could not be read/.test(note) && (vn === 'not JSON' ? /not valid JSON/.test(note) : /a list/.test(note)), 'W ' + vn + ': ' + note);
    res.W.push(['storage', vn, null, note]);
  }
  // the date box by keyboard: a 5-digit year
  await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [WS_KEY, JSON.stringify(good)]); await p.reload(); await p.waitForTimeout(150);
  const dateMax = await p.getAttribute('[data-k="date"]', 'max');
  await p.click('[data-k="date"]'); await p.keyboard.press('Home');
  await p.keyboard.type('12'); await p.keyboard.type('29'); await p.keyboard.type('20266');
  const typed = await p.$eval('[data-k="date"]', e => e.value);
  await p.fill('[data-k="e1"]', 'changed 1');
  const st1 = JSON.parse(await p.evaluate(k => localStorage.getItem(k), WS_KEY)), wn = await p.textContent('#wsnote');
  const validTyped = /^(19|20)\d\d-\d\d-\d\d$/.test(typed);   // the box's limits are 1900 to 2099
  const dateOk = validTyped ? st1.date === typed : (st1.date === good.date && /not saved/.test(wn));
  ok(dateOk && st1.e1 === 'changed 1' && st1.name === good.name, 'W date typed ' + typed + ': stored ' + JSON.stringify(st1).slice(0, 120) + ', note ' + wn);
  await p.reload(); await p.waitForTimeout(150);
  const B2 = await boxes();
  ok(B2.e1 === 'changed 1' && FIELDS.filter(k => k !== 'e1' && k !== 'date').every(k => B2[k] === good[k]) && (B2.date === good.date || /^\d{4}-\d\d-\d\d$/.test(B2.date)), 'W date typed: reload lost answers: ' + JSON.stringify(B2).slice(0, 160));
  // the date box set to a 5-digit year (as a browser without limits would): flagged, not saved, others saved
  await p.$eval('[data-k="date"]', e => { e.type = 'text'; e.value = '20266-12-29'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  const st2 = JSON.parse(await p.evaluate(k => localStorage.getItem(k), WS_KEY)), wn2 = await p.textContent('#wsnote'), inv = await p.getAttribute('[data-k="date"]', 'aria-invalid');
  ok(st2.date === good.date && /20266-12-29 is not a date/.test(wn2) && /other answers are saved/.test(wn2) && inv === 'true', 'W date 20266: stored ' + st2.date + ', note ' + wn2 + ', aria-invalid ' + inv);
  res.W.push(['date typed', typed, dateMax, wn2]);
  // ── I. import fuzz ──
  await fresh();
  const imp = async (name, body) => { await p.setInputFiles('#impfile', { name, mimeType: 'application/json', buffer: Buffer.from(body) }); await p.waitForTimeout(60); };
  const goodFile = DEF;
  for (const path of PATHS) for (const [vn, v] of Object.entries(FUZZ)) {
    if (getAt(goodFile, path.split('.').slice(0, -1).join('.') || '') === undefined && path.includes('.')) continue;
    await imp('good_first.json', text(goodFile));
    const before = await p.evaluate(() => JSON.stringify(window.OPAMP_TEST.snapshot()));
    const d = clone(goodFile); setAt(d, path, v);
    await imp('fuzz.json', text(d));
    const note = (await p.textContent('#ionote')), after = await p.evaluate(() => JSON.stringify(window.OPAMP_TEST.snapshot()));
    const refused = /^Import refused: /.test(note);
    const mayLoad = vn === 'negative' && (/\.off$/.test(path) || path === 'c.inv.s.vs.amp' && goodFile.c.inv.s.vs.wave === 'dc' || path === 'c.sch.s.vr.amp' && goodFile.c.sch.s.vr.wave === 'dc');
    if (refused) {
      const words = vn === 'missing' ? 'is missing' : vn === 'object' ? 'is an object' : vn === 'list' ? 'is a list' : vn === 'null' ? 'is null' : vn === 'text' ? 'is the text “1”' : vn === 'nonfinite' ? 'not a finite number' : '';
      const block = v !== null && typeof v === 'object' && !Array.isArray(v) && typeof getAt(goodFile, path) === 'object';   // {} in place of a block: an entry inside it is missing
      ok(/Nothing changed\.$/.test(note) && !/undefined|\[object|NaN|is not \d/.test(note) && (!words || note.includes(words) || (block && note.includes('is missing')) || /no offset|no DC input/.test(note)) && after === before, 'I ' + path + '=' + vn + ': ' + note + (after === before ? '' : ' (STATE CHANGED)'));
    } else ok(mayLoad && /^Settings imported from fuzz\.json\.$/.test(note), 'I ' + path + '=' + vn + ' loaded: ' + note);
    if (path === 'version' && vn === 'object') ok(note.includes('the settings version is an object, expected the number 5'), 'I version message: ' + note);
    res.I.push([path, vn, refused, note.slice(0, 160)]);
  }
  // ── S. stored settings ──
  for (const path of PATHS) for (const [vn, v] of Object.entries(FUZZ)) {
    const d = clone(DEF); d.circ = 'sch'; d.speed = 2; d.c.buf.vcc = 9; setAt(d, path, v);   // non-defaults, so "kept" is visible
    await p.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem(k, t); }, [LS_KEY, text(d)]);
    await p.reload(); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ note: document.getElementById('ionote').textContent, st: document.getElementById('stline').textContent, snap: window.OPAMP_TEST.snapshot() }));
    ok(r.st.trim().length > 0, 'S ' + path + '=' + vn + ': start-up stopped (empty status line)');
    const head = path === 'kind' || path === 'version';
    const mayLoad = vn === 'negative' && (/\.off$/.test(path) || /\.amp$/.test(path) && getAt(DEF, path.replace(/amp$/, 'wave')) === 'dc');
    if (head) ok(/^Saved settings refused: /.test(r.note) && JSON.stringify(r.snap.c) === JSON.stringify(DEF.c), 'S ' + path + '=' + vn + ': ' + r.note);
    else if (mayLoad && /^Saved settings restored\.$/.test(r.note)) ok(true, '');
    else {
      const u = unit(path), units = ['circ', 'mode', 'speed', 'running', 'vdiv', 'oa'].concat(ORDER.map(id => 'c.' + id));
      const want = clone(d); const dd = clone(DEF);
      for (const q of units) { const hit = u === q || (u === 'c' && q.startsWith('c.')); const src = hit ? dd : want; if (q.startsWith('c.')) { want.c = want.c && typeof want.c === 'object' && !Array.isArray(want.c) ? want.c : {}; want.c[q.slice(2)] = getAt(src, q); } else want[q] = src[q]; }
      const keptAll = units.every(q => JSON.stringify(getAt(r.snap, q)) === JSON.stringify(getAt(want, q)));
      ok(/^Saved settings restored, except /.test(r.note) && keptAll, 'S ' + path + '=' + vn + ': ' + r.note.slice(0, 200) + (keptAll ? '' : ' (fields not kept/defaulted as expected)'));
    }
    res.S.push([path, vn, r.note.slice(0, 160)]);
  }
  // ── P. Part list "custom" ──
  await fresh();
  await p.click('input[name=mode][value=real]'); await p.selectOption('#preset', 'TL071');
  if ((await p.textContent('#runbtn')).includes('Run')) await p.click('#runbtn');
  await p.waitForTimeout(600);
  const t0 = await p.evaluate(() => window.OPAMP_TEST.now().t);
  await p.selectOption('#preset', 'custom'); await p.waitForTimeout(300);
  const r1 = await p.evaluate(() => ({ t: window.OPAMP_TEST.now().t, preset: document.getElementById('preset').value, snap: window.OPAMP_TEST.snapshot().oa, note: document.getElementById('ctlnote').textContent, model: document.getElementById('modeltxt').textContent }));
  ok(r1.t > t0 && r1.preset === 'custom' && r1.snap.preset === 'custom' && r1.snap.gbw === 3e6 && /did not restart/.test(r1.note), 'P custom: ' + JSON.stringify(r1).slice(0, 300) + ' t0 ' + t0);
  await p.selectOption('#preset', 'TL071'); await p.waitForTimeout(200);
  if ((await p.textContent('#runbtn')).includes('Pause')) await p.click('#runbtn');
  await p.$eval('#ctl-inv-RL', e => { e.value = String(+e.value + 3); e.dispatchEvent(new Event('input', { bubbles: true })); });
  const t1 = await p.evaluate(() => window.OPAMP_TEST.now().t);
  await p.selectOption('#preset', 'custom'); await p.waitForTimeout(150);
  const r2 = await p.evaluate(() => ({ t: window.OPAMP_TEST.now().t, held: window.OPAMP_TEST.held(), note: document.getElementById('ctlnote').textContent }));
  ok(r2.t === t1 && r2.held.length === 1 && /^Paused: /.test(r2.note), 'P custom while a value is held: ' + JSON.stringify(r2).slice(0, 200));
  res.P.push(r1, r2);
  ok(!errs.length, 'page errors: ' + errs.slice(0, 5).join('; '));
  fs.writeFileSync(process.argv[3], JSON.stringify({ errs, fails, res }, null, 1));
  for (const f of fails.slice(0, 40)) console.log('FAIL ' + f);
  console.log('fields: worksheet ' + res.W.length + ' cases, import ' + res.I.length + ', stored ' + res.S.length + ', part 2; failed ' + fails.length);
  await b.close(); process.exitCode = fails.length ? 1 : 0;
})();
