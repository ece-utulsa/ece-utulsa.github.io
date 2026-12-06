// Developer test for DEFECT-MXC-001 (not acceptance). Lifts fFmt (and its helpers) verbatim from an unpacked
// maxwell-scene.jsx and checks the frequency label over 1 Hz–100 GHz (1e-4 decade steps) and at every slider
// position of the three FREQUENCY sliders (S6/S7: 10^3–10^9 Hz, S9: 10^6–10^10 Hz, step 0.01).
// Required (TSR MXC-K07 + addendum 1): within 1 % of the true f, ≥ 3 significant figures, ≤ 2 decimals,
// never "1000 <prefix>". Usage: node ffmt.js <unpacked scene .js> [--old]
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const old = process.argv.includes('--old');
const grab = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return src.slice(i, j); };
const code = 'const MINUS = "\\u2212";\n' + grab('const num = ', 'const SUPMAP') +
  (old ? grab('const fFmt = ', 'const lamFmt') : grab('const F_PFX = ', 'const lamFmt')) + 'module.exports = fFmt;';
const m = {}; new Function('module', code)(m); const fFmt = m.exports;
const PRE = { G: 1e9, M: 1e6, k: 1e3, '': 1 };
let n = 0, bad = 0, maxErr = 0; const ex = [];
function check(f, where) {
  n++; const s = fFmt(f);
  const mm = /^(\d+(?:\.(\d+))?) (G|M|k)?Hz$/.exec(s);
  const fail = (why) => { bad++; if (ex.length < 12) ex.push(where + ' f=' + f.toPrecision(6) + ' "' + s + '" ' + why); };
  if (!mm) return fail('format');
  const dp = (mm[2] || '').length, sf = mm[1].replace('.', '').replace(/^0+/, '').length;
  const v = parseFloat(mm[1]) * PRE[mm[3] || ''], e = Math.abs(v - f) / f; maxErr = Math.max(maxErr, e);
  if (e > 0.01) return fail('error ' + (100 * e).toFixed(2) + ' %');
  if (sf < 3) return fail(sf + ' significant figures');
  if (dp > 2) return fail(dp + ' decimals');
  if (parseFloat(mm[1]) >= 1000 && mm[3] !== 'G') return fail('1000 of a prefix');
}
for (let x = 0; x <= 11; x += 1e-4) check(Math.pow(10, x), 'grid');
for (let k = 0; k <= 600; k++) check(Math.pow(10, 3 + k * 0.01), 'S6/S7 slider');
for (let k = 0; k <= 400; k++) check(Math.pow(10, 6 + k * 0.01), 'S9 slider');
for (const f of [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 5e8, 5e9, 1e10]) check(f, 'S10 problem f');
console.log((old ? 'OLD fFmt (control)' : 'fFmt') + ': ' + n + ' checks, ' + bad + ' failures, max error ' + (100 * maxErr).toFixed(3) + ' %');
ex.forEach((e) => console.log('  ' + e));
const spot = [1479.1, 1995.3, 3162.3, 31623, 158489, 999700, 1e6, 3.1623e7, 3.1623e8, 1e9, 1e10];
console.log('spot: ' + spot.map((f) => fFmt(f)).join(' | '));
process.exitCode = (!old && bad) ? 1 : 0;
