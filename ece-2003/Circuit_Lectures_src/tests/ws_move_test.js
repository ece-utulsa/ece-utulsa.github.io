/* Developer test of the worksheet move of PAGE SHELL v0.7.3 (shell/v07/shell.js, WORKSHEET MOVE), round-3 fix round of
   30 Dec 2026. Not an acceptance test.
   Usage: node tests/ws_move_test.js
   Runs the shell's WORKSHEET MOVE section in node against a stub localStorage (no browser) and checks:
   SEC-W02-003, an unfinished move's journal is checked whole before it is applied: a journal naming another key, holding
   an entry that is not a [key, text] pair, deleting another key, carrying an over-long or non-record value, is refused as
   a whole, its cause named, nothing changed, and its own note never shown; a valid journal is finished with a fixed note.
   CQ3-C67-01, after a refused move, Clear my answers (clearOwn, then retry) removes this lecture's older answers and
   keeps the other lecture's, and this lecture's older answers do not come back on the next visit. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

/* ═══ CONSTANTS ═══ */
const SHELL = path.resolve(__dirname, '..', 'shell', 'v07', 'shell.js');
const OWN = 'ece2003-C6-worksheet', OTHER = 'ece2003-C7-worksheet';   /* keys as in C6's WS_MOVE */
const MOVE = { other: OTHER, ownMark: 'yt-yt6-a', otherMark: 'yt-yt7-a', otherName: 'Impedance and Admittance', otherId: 'C7',
  keep: 'ece2003-C6-worksheet-v2.0', journal: 'ece2003-C6-C7-worksheet-move' };
const WS_MAX = 5000;                                /* the shell's box limit (WS_REC_MAX is 40 of these) */

/* ═══ HELPERS ═══ */
let pass = 0, fail = 0;
/** Record one check. */
function ok(c, what) { if (c) pass++; else { fail++; console.log('FAIL ' + what); } }
/** A stub localStorage over object d; setItem throws for any key in refuse. */
function store(d, refuse) {
  return {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(d, k) ? d[k] : null; },
    setItem: function (k, v) { if (refuse && refuse.indexOf(k) >= 0) throw new Error('refused'); d[k] = String(v); },
    removeItem: function (k) { delete d[k]; }
  };
}
/** The shell's WORKSHEET MOVE functions, run against storage ls. */
function moveFns(ls) {
  const s = fs.readFileSync(SHELL, 'utf8');
  const a = s.indexOf('// ── WORKSHEET MOVE'), b = s.indexOf('// ── END WORKSHEET MOVE');
  const ctx = { localStorage: ls, JSON: JSON, Object: Object, Array: Array };
  vm.createContext(ctx);
  vm.runInContext('const WORKSHEET_KEY = ' + JSON.stringify(OWN) + '; const WS_MAX = ' + WS_MAX + '; const WS_REC_MAX = 40 * WS_MAX;\n'
    + s.slice(a, b) + '\nthis.wsMove = wsMove; this.wsMoveRun = wsMoveRun;', ctx);
  return ctx;
}

/* ═══ SEC-W02-003: the journal is checked whole ═══ */
const BAD = [
  ['foreign key, non-pairs, theme deleted (Security repro)', { set: [['other-tool-state', 'overwritten'], [5, 6], 'zz'], del: ['ece2003-theme'], said: 'planted note' }],
  ['entry not a pair', { set: [null], del: [] }],
  ['value not text', { set: [[OWN, 5]], del: [] }],
  ['deletes another key', { set: [], del: ['ece2003-theme'] }],
  ['value over the bound', { set: [[OWN, JSON.stringify({ e1: 'x'.repeat(40 * WS_MAX) })]], del: [] }],
  ['value not a record', { set: [[OWN, '[1,2]']], del: [] }],
  ['not JSON', '{oops'],
  ['too many entries', { set: [[OWN, '{}'], [OWN, '{}'], [OWN, '{}'], [OWN, '{}']], del: [] }]];
BAD.forEach(function (c) {
  const d = { 'other-tool-state': 'mine', 'ece2003-theme': 'dark' };
  d[MOVE.journal] = typeof c[1] === 'string' ? c[1] : JSON.stringify(c[1]);
  d[OTHER] = JSON.stringify({ e1: 'C6 old answer' });
  const before = JSON.stringify(d), f = moveFns(store(d));
  const r = f.wsMove(MOVE);
  ok(r.ok === false, c[0] + ': refused');
  ok(JSON.stringify(d) === before, c[0] + ': storage unchanged');
  ok(!/planted/.test(r.said) && /unfinished move/.test(r.said) && /nothing was changed/.test(r.said), c[0] + ': cause named, own note not shown: ' + r.said);
});
{
  const d = {}, rec = JSON.stringify({ e1: 'C6 old answer', 'yt-yt6-a': '' });
  d[MOVE.journal] = JSON.stringify({ set: [[OWN, rec]], del: [OTHER], said: 'planted note' });
  d[OTHER] = JSON.stringify({ e1: 'C6 old answer' });
  const r = moveFns(store(d)).wsMove(MOVE);
  ok(r.ok && d[OWN] === rec && !(OTHER in d) && !(MOVE.journal in d), 'a valid journal is finished');
  ok(r.said === 'A move of older answers left unfinished on an earlier visit was finished.', 'finished with the fixed note: ' + r.said);
}

/* ═══ CQ3-C67-01: Clear my answers after a refused move ═══ */
{
  /* Both older records present: OWN holds the C7 lecture's old answers, OTHER holds this (C6) lecture's. */
  const d = {};
  d[OWN] = JSON.stringify({ e1: 'OLD impedance answer (other lecture)' });
  d[OTHER] = JSON.stringify({ e1: 'OLD RLC answer (this lecture)' });
  const refusing = store(d, [MOVE.journal]);
  const mv = moveFns(refusing).wsMove(MOVE);
  ok(mv.ok === false, 'journal refused: move refused');
  mv.clearOwn(); const r = mv.retry();
  ok(!(OTHER in d) || !/OLD RLC/.test(d[OTHER]), 'Clear removes this lecture\'s older answers from the other key');
  ok(/OLD impedance/.test(d[OWN] || '') || /OLD impedance/.test(d[OTHER] || ''), 'Clear keeps the other lecture\'s older answers');
  ok(r.ok === false, 'storage still refusing: the retry is refused too, and says so');
  /* next visit with working storage: the other lecture's answers move home; this lecture's do not come back */
  const n = moveFns(store(d)).wsMove(MOVE);
  ok(n.ok && !(OWN in d) && /OLD impedance/.test(d[OTHER]) && 'yt-yt7-a' in JSON.parse(d[OTHER]), 'next visit: the other lecture\'s answers moved to their key');
  ok(!JSON.stringify(d).includes('OLD RLC'), 'next visit: this lecture\'s older answers are gone');
}
{
  /* Refused move, then Clear with storage working again: the retry finishes the move. */
  const d = {};
  d[OWN] = JSON.stringify({ e1: 'OLD impedance answer (other lecture)' });
  d[OTHER] = JSON.stringify({ e1: 'OLD RLC answer (this lecture)' });
  const refuse = [MOVE.journal], ls = store(d, refuse);
  const mv = moveFns(ls).wsMove(MOVE);
  refuse.length = 0;
  mv.clearOwn(); const r = mv.retry();
  ok(r.ok && !(OWN in d) && /OLD impedance/.test(d[OTHER]) && !JSON.stringify(d).includes('OLD RLC'), 'Clear, storage working: move finished, this lecture empty');
}
console.log((fail ? 'FAIL' : 'PASSED') + ' ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
