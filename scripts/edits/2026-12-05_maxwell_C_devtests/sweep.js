// Random sweep (developer test, not acceptance): the S6/S7 solvers and the v1.1.0 readout formatter,
// lifted verbatim from the unpacked maxwell-scene.jsx. Usage: node sweep.js <unpacked scene .js>
// Checks for 20,000 random (f, d) in the tool's ranges: i_cond = i_disp (model identity, rel 1e-12);
// i = C·2πf·V and D = ε0V/d against an independent recomputation; each readout parses back to the
// value within half a unit of its last digit, carries ≤ 4 significant figures and ≤ 2 decimals.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const grab = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return src.slice(i, j); };
const code = 'const MINUS = "\\u2212";\nconst clamp=(x,a,b)=>Math.min(b,Math.max(a,x));\n' + grab('const num = ', 'const fFmt') + grab('const g1 = ', '// \u2550\u2550\u2550 verified solvers')
  + grab('const MU0 = ', 'const lamOf') + grab('const S5 = ', 'const S7 = ')
  + 'module.exports={engR,engSpoken,pk,iCond,iDisp,dGap,capC,S5,EPS0};';
const m = {}; new Function('module', code)(m); const X = m.exports;
const EPS0 = 8.854e-12, A = 1e-4, V = 1;   // independent constants (C1 §3: A = 1 cm², V = 1 V pk)
const PRE = { G: 1e9, M: 1e6, k: 1e3, '': 1, m: 1e-3, '\u00b5': 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 };
let bad = 0, n = 0;
function check(txt, val, unit) {
  const mm = new RegExp('^([\\d.]+) (G|M|k|m|\u00b5|n|p|f)?' + unit.replace(/[/]/g, '\\/') + '$').exec(txt);
  if (!mm) { bad++; console.log('FORMAT', txt); return; }
  const dec = (mm[1].split('.')[1] || '').length, sf = mm[1].replace('.', '').replace(/^0+/, '').length;
  const back = parseFloat(mm[1]) * PRE[mm[2] || ''];
  const half = 0.5 * Math.pow(10, -dec) * PRE[mm[2] || ''];
  if (dec > 2 || sf > 4 || Math.abs(back - val) > half * 1.0001) { bad++; console.log('VALUE', txt, val); }
}
for (let k = 0; k < 20000; k++, n++) {
  const f = Math.pow(10, 3 + 6 * Math.random()), d = (0.1 + 4.9 * Math.random()) * 1e-3;
  const i1 = X.iCond(X.S5.A, d, X.S5.V, f), i2 = X.iDisp(X.S5.A, d, X.S5.V, f);
  const ref = (EPS0 * A / d) * 2 * Math.PI * f * V, Dref = EPS0 * V / d;
  if (Math.abs(i1 - i2) > 1e-12 * Math.abs(i1)) { bad++; console.log('IDENTITY', f, d); }
  if (Math.abs(i1 - ref) > 1e-12 * ref || Math.abs(X.dGap(V, d) - Dref) > 1e-12 * Dref) { bad++; console.log('SOLVER', f, d); }
  check(X.engR(i1, 'A'), i1, 'A'); check(X.engR(X.capC(A, d), 'F'), EPS0 * A / d, 'F'); check(X.engR(Dref, 'C/m\u00b2'), Dref, 'C/m\u00b2');
  if (!/^[\d.]+ (micro|nano|milli|pico|femto|)amps$/.test(X.engSpoken(i1, 'amps'))) { bad++; console.log('SPOKEN', X.engSpoken(i1, 'amps')); }
}
for (const [x, u, want] of [[5.5633e-6, 'A', '5.56 \u00b5A'], [885.42e-15, 'F', '885.4 fF'], [0, 'A', '0 A'], [999.97e-9, 'A', '1.00 \u00b5A'], [55.633e-3, 'A', '55.63 mA']]) {
  const got = X.engR(x, u); if (got !== want) { bad++; console.log('EDGE', x, got, '!=', want); }
}
if (X.pk('0 A', 0) !== '0 A' || X.pk('5.56 \u00b5A', 1) !== '5.56 \u00b5A pk') { bad++; console.log('PK'); }
console.log('sweep: ' + n + ' random (f, d) states, ' + bad + ' failures');
process.exit(bad ? 1 : 0);
