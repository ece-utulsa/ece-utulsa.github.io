// Field-by-field checks of stored and imported data (TEST-OA46-001 to 004, TEST-OA47-001 to 003, TEST-OA48-001 to 003),
// on the test build.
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
//     version) refuses the whole and the defaults are used; any other bad value is replaced by its default ALONE
//     (TEST-OA47-003: value by value, not its block), every other value is kept, and the note names it and counts it;
//     TEST-OA48-003: the count in the note equals the number of saved values that end different from what was stored
//     (whole blocks included), checked for every damaged path.
//  S2. TEST-OA47-003 cases: the Test reviewer's repro (one bad inverting peak among non-default values), two bad
//     values in one circuit (both named, count 2), a bad SR on a TL071 (part kept, SR set to the TL071's), a value
//     that does not match its named part, a bad part name ("custom", values kept), a peak whose default does not suit
//     the stored waveform (both reset and named, count 2).
//  D. TEST-OA47-001: dates the date box cannot form, typed by keyboard over a saved date (02/30/2026, 04/31/2027,
//     02/29/2027, the day deleted): not saved, box marked (aria-invalid, class bad), note says so, reload keeps the
//     saved date, Export writes the saved date and warns; a deliberate clear is saved empty without a warning.
//  C. TEST-OA47-002: the reviewer's repro (Tab to "Lab", PageDown twice, Tab four times: the page does not move),
//     and a full Tab walk at 1366×768 and 1093×614 at 1.25: the page moves only when the newly focused control was
//     hidden under the section bar or off screen, and after the move it is fully in view.
//  E. TEST-OA48-001: a saved date cleared part by part with real key presses (the reviewer's Backspace, Right,
//     Backspace, Right, Backspace; Delete; year first), then a click outside: saved empty, no mark, no note, empty
//     after reload. TEST-OA48-002: with no date saved, 02302026 typed (the reviewer's repro) or only a month, then Tab:
//     marked (aria-invalid, class bad), note says it is not saved and no date is saved; nothing stored.
//  B. TEST-OA48-003 named cases: c.inv deleted (the reviewer's repro: 8 values, named), the inverting sources block
//     null (4 values), "c" a number (every circuit value counted).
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
const PATHS = ['kind', 'version', 'circ', 'mode', 'speed', 'running', 'vdiv', 'oa', 'oa.preset', 'oa.aol', 'oa.gbw', 'oa.sr', 'oa.ilim', 'c',
  'c.inv', 'c.ninv', 'c.buf', 'c.sum', 'c.diff', 'c.int', 'c.dif', 'c.cmp', 'c.sch',
  'c.inv.vcc', 'c.inv.RL', 'c.inv.p', 'c.inv.p.Rin', 'c.inv.p.Rf', 'c.inv.s', 'c.inv.s.vs', 'c.inv.s.vs.wave', 'c.inv.s.vs.amp', 'c.inv.s.vs.f', 'c.inv.s.vs.off', 'c.inv.s.vs.duty',
  'c.int.p.C', 'c.int.s.vs.off', 'c.sch.s.vr.wave', 'c.sch.s.vr.amp', 'c.sum.s.vb.f', 'c.dif.p.Rs'];
const ORDER = ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch'];
/* the leaf paths under a path in o (o itself when it is not a plain object) */
const leaves = (o, path) => { const v = path === '' ? o : getAt(o, path); if (v === null || typeof v !== 'object' || Array.isArray(v)) return [path]; return Object.keys(v).flatMap(k => leaves(o, path ? path + '.' + k : k)); };
/* what start-up should restore from file d, built from the defaults DEFS with one value at path damaged: every leaf
   under the damaged path takes its default, all else is kept; a bad part name alone gives “custom” */
let DEFS = null;
function expectSalvage(d, path, v) {
  const want = clone(d);
  if (path === 'oa.preset') { want.oa.preset = 'custom'; return want; }
  setAt(want, path, clone(getAt(DEFS, path)));   // the same as every leaf under it taking its default
  return want;
}
/* the leaf paths where a and b differ */
/* the number of single values in the restored state that differ from what was stored (stored as parsed) */
const changedCount = (stored, snap) => leaves(snap, '').filter(lp => (getAt(stored, lp) === undefined && /\.duty$/.test(lp) ? 50 : getAt(stored, lp)) !== getAt(snap, lp)).length;   // no duty cycle reads as 50 % (v4.1.0)
/* the count a restore note gives: "except one value" → 1, "except 8 values" → 8, no exception → 0 */
const noteCount = t => { const m = /except (one|\d+) values?/.exec(t); return m ? (m[1] === 'one' ? 1 : +m[1]) : 0; };
/* JSON with keys sorted, so key order does not count */
const canon = o => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().reduce((a, q) => ((a[q] = v[q]), a), {}) : v));
const diffs = (a, b) => leaves(b, '').filter(lp => JSON.stringify(getAt(a, lp)) !== JSON.stringify(getAt(b, lp))).map(lp => [lp, getAt(a, lp), getAt(b, lp)]);
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const res = { W: [], I: [], S: [], P: [], S2: [], D: [], C: [], B: [], E: [] }, fails = [];
  const ok = (c, what) => { if (!c) fails.push(what); return !!c; };
  const url = 'file://' + process.argv[2];
  const fresh = async () => { await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(250); };
  await fresh();
  const DEF = await p.evaluate(() => window.OPAMP_TEST.snapshot()); DEFS = DEF;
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
    const mayLoad = (vn === 'missing' && /\.duty$/.test(path)) || vn === 'negative' && (/\.off$/.test(path) || path === 'c.inv.s.vs.amp' && goodFile.c.inv.s.vs.wave === 'dc' || path === 'c.sch.s.vr.amp' && goodFile.c.sch.s.vr.wave === 'dc');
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
    const head = path === 'kind' || path === 'version';
    await p.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem(k, t); }, [LS_KEY, text(d)]);
    await p.reload(); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ note: document.getElementById('ionote').textContent, st: document.getElementById('stline').textContent, snap: window.OPAMP_TEST.snapshot() }));
    if (!head) { const want = changedCount(JSON.parse(text(d)), r.snap), got = noteCount(r.note); ok(got === want, 'S ' + path + '=' + vn + ': the note counts ' + got + ', values changed ' + want + ': ' + r.note.slice(0, 160)); }
    ok(r.st.trim().length > 0, 'S ' + path + '=' + vn + ': start-up stopped (empty status line)');
    const mayLoad = (vn === 'missing' && /\.duty$/.test(path)) || vn === 'negative' && (/\.off$/.test(path) || /\.amp$/.test(path) && getAt(DEF, path.replace(/amp$/, 'wave')) === 'dc');
    if (head) ok(/^Saved settings refused: /.test(r.note) && JSON.stringify(r.snap.c) === JSON.stringify(DEF.c), 'S ' + path + '=' + vn + ': ' + r.note);
    else if (mayLoad && /^Saved settings restored\.$/.test(r.note)) ok(true, '');
    else {
      const want = expectSalvage(d, path, v);
      const keptAll = canon(r.snap) === canon(want);
      ok(/^Saved settings restored, except /.test(r.note) && /Every other saved value was kept\.$/.test(r.note) && keptAll, 'S ' + path + '=' + vn + ': ' + r.note.slice(0, 200) + (keptAll ? '' : ' (values not kept/defaulted as expected: ' + JSON.stringify(diffs(r.snap, want)).slice(0, 300) + ')'));
    }
    res.S.push([path, vn, r.note.slice(0, 160)]);
  }
  // ── S2. TEST-OA47-003 named cases ──
  const stored = async d => { await p.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem(k, t); }, [LS_KEY, JSON.stringify(d)]); await p.reload(); await p.waitForTimeout(200);
    return p.evaluate(() => ({ note: document.getElementById('ionote').textContent, snap: window.OPAMP_TEST.snapshot(), Ci: window.OPAMP_TEST.PRESETS })); };
  {
    const base = clone(DEF); Object.assign(base.c.inv, { vcc: 9.5, RL: 47e3 }); base.c.inv.p = { Rin: 22e3, Rf: 22e3 }; base.c.inv.s.vs = { wave: 'sine', amp: 2, f: 2e3, off: 0.5, duty: 50 };
    // the reviewer's repro: c.inv.s.vs.amp = 99 among non-default inverting values
    let d = clone(base); d.c.inv.s.vs.amp = 99; let r = await stored(d); let w = clone(base); w.c.inv.s.vs.amp = DEF.c.inv.s.vs.amp;
    ok(canon(r.snap) === canon(w) && /except one value, which was reset: Inverting amplifier v_?s peak = 99/.test(r.note.replace(/\u2063/g, '')) && /set to its default/.test(r.note), 'S2 repro amp 99: ' + r.note + ' ' + JSON.stringify(diffs(r.snap, w)));
    res.S2.push(['repro', r.note]);
    // two bad values in one circuit
    d = clone(base); d.c.inv.vcc = 'x'; d.c.inv.p.Rf = 7; r = await stored(d); w = clone(base); w.c.inv.vcc = DEF.c.inv.vcc; w.c.inv.p.Rf = DEF.c.inv.p.Rf;
    ok(canon(r.snap) === canon(w) && /except 2 values, which were reset: /.test(r.note) && /V_?CC is the text/.test(r.note.replace(/\u2063/g, '')) && /R_?f = /.test(r.note.replace(/\u2063/g, '')), 'S2 two bad: ' + r.note);
    res.S2.push(['two', r.note]);
    // a bad SR on a TL071: the part stays TL071 and SR takes the TL071's value
    const TL = r.Ci.TL071; d = clone(base); d.oa = Object.assign({ preset: 'TL071' }, TL, { sr: 'fast' }); r = await stored(d); w = clone(base); w.oa = Object.assign({ preset: 'TL071' }, TL);
    ok(canon(r.snap) === canon(w) && /except one value/.test(r.note) && /TL071’s value/.test(r.note), 'S2 TL071 bad SR: ' + r.note + ' ' + JSON.stringify(diffs(r.snap, w)));
    res.S2.push(['tl071 sr', r.note]);
    // a valid value that does not match its named part
    const P741 = r.Ci['741']; d = clone(base); d.oa = Object.assign({ preset: 'TL071' }, TL, { gbw: P741.gbw }); r = await stored(d);
    ok(canon(r.snap) === canon(w) && /named TL071 but its GBW/.test(r.note), 'S2 TL071 with the 741 GBW: ' + r.note);
    res.S2.push(['mismatch', r.note]);
    // a bad part name: “custom”, the values kept
    d = clone(base); d.oa = Object.assign({ preset: 'LM999' }, TL); r = await stored(d); w = clone(base); w.oa = Object.assign({ preset: 'custom' }, TL);
    ok(canon(r.snap) === canon(w) && /set to “custom”/.test(r.note), 'S2 bad part name: ' + r.note);
    res.S2.push(['name', r.note]);
    // a peak whose default (−0.2 V level) does not suit the stored waveform (sine): both reset, both named, count 2
    d = clone(base); d.c.sum.s.vc = { wave: 'sine', amp: 99, f: 2e3, off: 0.5, duty: 50 }; r = await stored(d); w = clone(base); w.c.sum.s.vc = { wave: DEF.c.sum.s.vc.wave, amp: DEF.c.sum.s.vc.amp, f: 2e3, off: 0.5, duty: 50 };
    ok(canon(r.snap) === canon(w) && /except 2 values/.test(r.note) && /waveform and the value were both set to their defaults/.test(r.note), 'S2 pair: ' + r.note + ' ' + JSON.stringify(diffs(r.snap, w)));
    res.S2.push(['pair', r.note]);
    // no value of the part passes, nor its name: the default part
    d = clone(base); d.oa = {}; r = await stored(d); w = clone(base);
    ok(canon(r.snap) === canon(w) && /except 5 values/.test(r.note), 'S2 oa {}: ' + r.note);
    res.S2.push(['oa empty', r.note]);
    // the import of the reviewer's file is still refused whole
    await fresh(); const beforeI = await p.evaluate(() => JSON.stringify(window.OPAMP_TEST.snapshot()));
    d = clone(base); d.c.inv.s.vs.amp = 99; await p.setInputFiles('#impfile', { name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) }); await p.waitForTimeout(80);
    const ni = await p.textContent('#ionote');
    ok(/^Import refused: /.test(ni) && beforeI === await p.evaluate(() => JSON.stringify(window.OPAMP_TEST.snapshot())), 'S2 import stays whole: ' + ni);
  }
  // ── D. TEST-OA47-001 dates the box cannot form ──
  const dateState = () => p.evaluate(k => { const e = document.querySelector('[data-k="date"]'); return { value: e.value, bad: e.validity.badInput, inv: e.getAttribute('aria-invalid'), cls: e.classList.contains('bad'), note: document.getElementById('wsnote').textContent, stored: JSON.parse(localStorage.getItem(k) || '{}') }; }, WS_KEY);
  /* keyboard focus on the date box's month part (the first part in the en-US order) */
  const monthPart = async () => { await p.$eval('[data-k="date"]', e => e.scrollIntoView({ block: 'center' })); const bb = await p.$eval('[data-k="date"]', e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top + r.height / 2 }; }); await p.mouse.click(bb.x + 12, bb.y); for (let i = 0; i < 3; i++) await p.keyboard.press('ArrowLeft'); };
  const setSaved = async () => { await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [WS_KEY, JSON.stringify(good)]); await p.reload(); await p.waitForTimeout(150); };
  for (const [nm, keys] of [['02/30/2026', ['02', '30', '2026']], ['04/31/2027', ['04', '31', '2027']], ['02/29/2027', ['02', '29', '2027']], ['day deleted', null]]) {
    await setSaved();
    await monthPart();
    if (keys) for (const k of keys) await p.keyboard.type(k);
    else { await p.keyboard.press('ArrowRight'); await p.keyboard.press('Backspace'); }   // the day part emptied
    const s1 = await dateState();
    ok(s1.value === '' && s1.stored.date === good.date && s1.inv === 'true' && s1.cls && /not a date/.test(s1.note) && /2026-12-29, is kept/.test(s1.note), 'D ' + nm + ': ' + JSON.stringify(s1).slice(0, 300));
    await p.fill('[data-k="e2"]', 'after ' + nm);   // another answer is still saved, the date still kept
    const s2 = await dateState();
    ok(s2.stored.date === good.date && s2.stored.e2 === 'after ' + nm, 'D ' + nm + ' then typing: ' + JSON.stringify(s2.stored).slice(0, 200));
    if (nm === '02/30/2026') {   // Export in this state writes the saved date and says so
      const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#wsexp')]);
      const txt = fs.readFileSync(await dl.path(), 'utf8'), ne = await p.textContent('#wsnote');
      ok(/\nDate: 2026-12-29\n/.test(txt) && /not a date, so the file gives the date saved before, 2026-12-29/.test(ne), 'D export: ' + txt.split('\n')[4] + ' / ' + ne);
    }
    await p.reload(); await p.waitForTimeout(150);
    const s3 = await dateState();
    ok(s3.value === good.date, 'D ' + nm + ' reload: date ' + s3.value);
    res.D.push([nm, s1.bad, s1.note]);
  }
  // a valid date typed after an impossible one clears the mark and is saved
  await setSaved(); await monthPart(); for (const k of ['02', '30', '2026']) await p.keyboard.type(k);
  await monthPart(); await p.keyboard.press('ArrowRight'); await p.keyboard.type('28');
  { const s4 = await dateState(); ok(s4.stored.date === '2026-02-28' && s4.inv === 'false' && !s4.cls && !/not a date/.test(s4.note), 'D corrected: ' + JSON.stringify(s4).slice(0, 200)); res.D.push(['corrected', s4.stored.date, s4.note]); }
  // a deliberate clear is saved empty, without a warning
  await setSaved(); await p.fill('[data-k="date"]', '');
  { const s5 = await dateState(); ok(s5.stored.date === '' && s5.inv === 'false' && !/not a date/.test(s5.note), 'D clear: ' + JSON.stringify(s5).slice(0, 200)); res.D.push(['clear', s5.stored.date, s5.note]); }
  // ── C. TEST-OA47-002 focus scroll ──
  await p.evaluate(() => localStorage.clear());
  for (const [w0, h0, sc] of [[1366, 768, 1], [1093, 614, 1.25]]) {
    const c2 = await b.newContext({ viewport: { width: w0, height: h0 }, deviceScaleFactor: sc }); const q = await c2.newPage(); q.on('pageerror', e => errs.push(e.message));
    await q.goto(url); await q.waitForTimeout(250);
    // the reviewer's repro
    for (let i = 0; i < 40 && !(await q.evaluate(() => document.activeElement && document.activeElement.matches('nav a[href="#lab"]'))); i++) await q.keyboard.press('Tab');
    await q.keyboard.press('PageDown'); await q.keyboard.press('PageDown'); await q.waitForTimeout(600);   // let the page scroll settle
    const y0 = await q.evaluate(() => window.scrollY), ys = [];
    for (let i = 0; i < 4; i++) { await q.keyboard.press('Tab'); ys.push(await q.evaluate(() => window.scrollY)); }
    ok(y0 > 0 && ys.every(y => y === y0), 'C repro ' + w0 + ': start ' + y0 + ', after Tabs ' + ys.join(' '));
    res.C.push([w0, 'repro', y0, ys]);
    // a full walk from the top
    await q.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); }); await q.waitForTimeout(50);
    let moves = 0, bad = 0; const badList = [];
    for (let i = 0; i < 480; i++) {
      const y1 = await q.evaluate(() => window.scrollY);
      await q.keyboard.press('Tab');
      const r = await q.evaluate(() => { const e = document.activeElement, n = document.querySelector('nav').getBoundingClientRect(), rc = e.getBoundingClientRect(); return { y: window.scrollY, top: rc.top, bottom: rc.bottom, h: window.innerHeight, nb: n.bottom, nt: n.top, inNav: !!e.closest('nav'), tag: e.tagName + (e.id ? '#' + e.id : '') + (e.dataset && e.dataset.k ? '[' + e.dataset.k + ']' : ''), vis: rc.width > 0 && rc.height > 0 }; });
      if (!r.vis) continue;
      const moved = r.y - y1;
      if (moved && Math.abs(moved) > 0) {
        // the control's place before any scroll the focus handler made (the browser's own focus scroll is not ours to judge)
        moves++;
        const fully = r.top >= -0.5 && r.bottom <= r.h + 0.5 && (r.inNav || r.bottom <= r.nt + 0.5 || r.top >= r.nb - 0.5);   // on screen and clear of the bar
        if (!fully || r.inNav) { bad++; badList.push([r.tag, moved, r.top, r.bottom, r.nb]); }
      }
    }
    ok(bad === 0, 'C walk ' + w0 + ': ' + bad + ' moves leave the control hidden or move for a bar link: ' + JSON.stringify(badList.slice(0, 5)));
    res.C.push([w0, 'walk', moves, bad]);
    // a control already fully visible: focusing it by keyboard does not move the page
    await q.evaluate(() => { const t = document.querySelector('[data-k="e3"]'); t.scrollIntoView({ block: 'center' }); }); await q.waitForTimeout(50);
    await q.evaluate(() => document.querySelector('[data-k="e2"]').closest('.xp').querySelector('button').focus());
    const yv = await q.evaluate(() => window.scrollY), vis = await q.evaluate(() => { const r = document.querySelector('[data-k="e3"]').getBoundingClientRect(); return r.top > document.querySelector('nav').getBoundingClientRect().bottom && r.bottom < window.innerHeight; });
    let yb = yv;   // the scroll just before the Tab that lands on e3
    for (let i = 0; i < 12 && !(await q.evaluate(() => document.activeElement && document.activeElement.dataset.k === 'e3')); i++) { yb = await q.evaluate(() => window.scrollY); await q.keyboard.press('Tab'); }
    const yv2 = await q.evaluate(() => window.scrollY), on = await q.evaluate(() => document.activeElement.dataset.k);
    ok(vis && on === 'e3' && yv2 === yb, 'C visible e3 at ' + w0 + ': visible ' + vis + ', focused ' + on + ', scroll before the last Tab ' + yb + ' -> ' + yv2);
    res.C.push([w0, 'visible', vis, yv, yv2]);
    await c2.close();
  }
  // ── B. TEST-OA48-003 named cases ──
  {
    const base = clone(DEF); Object.assign(base.c.inv, { vcc: 9.5, RL: 47e3 }); base.c.inv.p = { Rin: 22e3, Rf: 22e3 }; base.c.inv.s.vs = { wave: 'sine', amp: 2, f: 2e3, off: 0.5, duty: 50 };
    for (const [nm, path, v, n, words] of [['c.inv deleted (repro)', 'c.inv', '__DEL__', 8, /8 values: V_?CC, R_?L, R_?in, R_?f, v_?s waveform, v_?s peak, v_?s frequency, v_?s offset/],
      ['inverting sources null', 'c.inv.s', null, 4, /4 values: v_?s waveform, v_?s peak, v_?s frequency, v_?s offset/], ['c a number', 'c', 5, null, /every circuit set to its defaults\) — \d+ values\./]]) {
      const d = clone(base); setAt(d, path, v);
      const r = await stored(d), want = changedCount(JSON.parse(text(d)), r.snap), got = noteCount(r.note), tx = r.note.replace(/\u2063/g, '');
      ok(got === want && (n === null || got === n) && words.test(tx), 'B ' + nm + ': note counts ' + got + ', changed ' + want + ': ' + tx.slice(0, 300));
      res.B.push([nm, got, want, tx.slice(0, 300)]);
    }
  }
  // ── E. TEST-OA48-001, 002 by real key presses ──
  const outside = async () => { await p.mouse.click(5, 300); await p.waitForTimeout(80); };
  for (const [nm, seq] of [['Backspace, Right, Backspace, Right, Backspace (repro)', ['Backspace', 'ArrowRight', 'Backspace', 'ArrowRight', 'Backspace']],
    ['Delete each part', ['Delete', 'ArrowRight', 'Delete', 'ArrowRight', 'Delete']], ['year first', ['ArrowRight', 'ArrowRight', 'Backspace', 'ArrowLeft', 'Backspace', 'ArrowLeft', 'Backspace']]]) {
    await setSaved(); await monthPart();
    for (const k of seq) await p.keyboard.press(k);
    const s0 = await dateState();
    ok(s0.value === '' && s0.stored.date === '' && s0.inv === 'false' && !s0.cls && !/not a date/.test(s0.note), 'E clear ' + nm + ' (before leaving): ' + JSON.stringify(s0).slice(0, 260));
    await outside(); const s1 = await dateState();
    ok(s1.stored.date === '' && s1.inv === 'false' && !s1.cls && !/not a date/.test(s1.note), 'E clear ' + nm + ' (after leaving): ' + JSON.stringify(s1).slice(0, 260));
    await p.reload(); await p.waitForTimeout(150); const s2 = await dateState();
    ok(s2.value === '' && s2.stored.name === good.name, 'E clear ' + nm + ' reload: ' + s2.value);
    res.E.push(['clear', nm, s0.stored.date, s1.note]);
  }
  for (const [nm, keys] of [['02302026 (repro)', ['0', '2', '3', '0', '2', '0', '2', '6']], ['month only', ['0', '2']], ['02/29/2027', ['0', '2', '2', '9', '2', '0', '2', '7']]]) {
    await p.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [WS_KEY, JSON.stringify(Object.assign({}, good, { date: '' }))]); await p.reload(); await p.waitForTimeout(150);
    await monthPart(); for (const k of keys) await p.keyboard.press(k);
    for (let i = 0; i < 4 && await p.evaluate(() => document.activeElement && document.activeElement.dataset.k === 'date'); i++) await p.keyboard.press('Tab');   // Tab leaves the box (a Tab may first stay inside it)
    await p.waitForTimeout(80);
    const s3 = await dateState();
    ok(s3.value === '' && s3.bad && s3.inv === 'true' && s3.cls && /not a date/.test(s3.note) && /no date is saved/.test(s3.note) && !s3.stored.date && s3.stored.name === good.name, 'E impossible with no saved date, ' + nm + ': ' + JSON.stringify(s3).slice(0, 300));
    res.E.push(['impossible', nm, s3.note]);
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
  console.log('fields: worksheet ' + res.W.length + ' cases, import ' + res.I.length + ', stored ' + res.S.length + ', stored named ' + res.S2.length + ', dates ' + res.D.length + ', focus ' + res.C.length + ', block counts ' + res.B.length + ', keyboard dates ' + res.E.length + ', part 2; failed ' + fails.length);
  await b.close(); process.exitCode = fails.length ? 1 : 0;
})();
