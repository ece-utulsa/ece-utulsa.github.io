// Developer unit tests for Maxwell D v1.1.0 (not acceptance). Lifts the formatters, solvers and the P2 generator
// verbatim from an unpacked maxwell-scene.jsx and checks them against independent values.
// Usage: node units.js <unpacked scene .js>
//  1. fFmt (AT-041-9): 1 Hz–100 GHz in 1e-4-decade steps, every S9 slider position (10^6–10^10, step 0.01),
//     every S10 frequency: within 1 %, ≥ 3 significant figures, ≤ 2 decimals, never "1000 <prefix>".
//  2. lamFmt (AT-041-8): λ = c/(f√(εrμr)) over the S9 ranges: ≤ 4 significant figures, ≤ 2 decimals, within half a
//     unit of the last digit; ratioFmt (l/λ) 3 significant figures; engR (P2 note) 3–4 sf, ≤ 2 dp, within half a
//     unit of the last digit.
//  3. P2 (PPR-AT-041-3): all 1,260 sets enumerated against the in-model rule (plate side < λ/100 by S9's rule,
//     d ≤ 0.2 × side); 20,000 genP2 draws all in-model; i = 2πf(ε₀A/d)V against an independent recomputation.
//  4. Random sweep (CLAUDE.md §6): 20,000 random (f, εr, μr): λ·f·√(εrμr) = c, βl = 360·l/λ, verdict = (l/λ < 0.01).
const fs = require('fs');
const src = fs.readFileSync(process.argv[2], 'utf8');
const grab = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('missing ' + a); return src.slice(i, j); };
const code = 'const MINUS = "\\u2212";\nconst clamp=(x,a,b)=>Math.min(b,Math.max(a,x));\n' +
  grab('const num = ', 'const g1 = ') + grab('const MU0 = ', 'const lamOf') + grab('const lamOf', 'const betaDeg') + grab('const betaDeg', '\n') + '\n' +
  grab('const S7 = ', '\n') + '\n' + grab('const LUMPED_RATIO', '\n') + '\n' + grab('const pick = ', 'function genP3') +
  'module.exports={fFmt,lamFmt,ratioFmt,engR,genP2,p2InModel,lamOf,betaDeg,iCond,S7,LUMPED_RATIO};';
const m = {}; new Function('module', code)(m); const X = m.exports;
const C = 299792458, EPS0 = 8.8541878128e-12;   // CODATA 2018, independent of the page's constants
const PAGE_C = 1 / Math.sqrt(4e-7 * Math.PI * 8.854e-12);
let fails = 0; const ex = []; const bad = (s) => { fails++; if (ex.length < 15) ex.push(s); };
const parse = (s, units) => { const mm = new RegExp('^(\\d+(?:\\.(\\d+))?) (' + units + ')$').exec(s); return mm ? { v: parseFloat(mm[1]), dp: (mm[2] || '').length, sf: mm[1].replace('.', '').replace(/^0+/, '').length, u: mm[3] } : null; };
// 1. fFmt
const FP = { GHz: 1e9, MHz: 1e6, kHz: 1e3, Hz: 1 }; let n1 = 0;
const chkF = (f) => { n1++; const p = parse(X.fFmt(f), 'GHz|MHz|kHz|Hz'); if (!p) return bad('fFmt format ' + f);
  const e = Math.abs(p.v * FP[p.u] - f) / f; if (e > 0.01 || p.sf < 3 || p.dp > 2 || (p.v >= 1000 && p.u !== 'GHz')) bad('fFmt ' + f + ' "' + X.fFmt(f) + '"'); };
for (let x = 0; x <= 11; x += 1e-4) chkF(Math.pow(10, x));
for (let k = 0; k <= 400; k++) chkF(Math.pow(10, 6 + k * 0.01));
[1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 5e8, 5e9, 1e10].forEach(chkF);
// 2. lamFmt, ratioFmt, engR
const LU = { m: 1, cm: 0.01, mm: 0.001 }; let n2 = 0;
for (let k = 0; k < 20000; k++) {
  const f = Math.pow(10, 6 + 4 * Math.random()), er = 1 + 9 * Math.random(), mu = 1 + 9 * Math.random();
  const lam = PAGE_C / Math.sqrt(er * mu) / f, s = X.lamFmt(lam), p = parse(s, 'm|cm|mm'); n2++;
  if (!p) { bad('lamFmt format ' + s); continue; }
  if (p.sf > 4 || p.dp > 2 || Math.abs(p.v * LU[p.u] - lam) > 0.5 * Math.pow(10, -p.dp) * LU[p.u] * 1.0001) bad('lamFmt ' + lam + ' "' + s + '"');
  const r = 0.01 / lam, rs = X.ratioFmt(r);
  const rv = /×10/.test(rs) ? parseFloat(rs) * Math.pow(10, parseInt(rs.split('10')[1].replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, (c) => '0123456789-'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c)]).replace('−', '-'))) : parseFloat(rs);
  if (Math.abs(rv - r) / r > 0.005) bad('ratioFmt ' + r + ' "' + rs + '"');
}
// 3. P2
const As = [0.5, 1, 2, 4, 5, 10], ds = [0.1, 0.2, 0.5, 1, 2, 5], Vs = [0.5, 1, 2, 5, 10], fs_ = [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
let inModel = 0, total = 0;
const indep = (a, d, f) => { const side = Math.sqrt(a * 1e-4); return side < 0.01 * C / f && d * 1e-3 <= 0.2 * side; };
for (const a of As) for (const d of ds) for (const v of Vs) for (const f of fs_) { total++; const ok = X.p2InModel(a, d, f);
  if (ok !== indep(a, d, f)) bad('p2InModel ' + [a, d, f]); if (ok) inModel++; }
let n3 = 0, eng = 0;
for (let k = 0; k < 20000; k++) { const p = X.genP2(); n3++;
  if (!indep(p.A_cm2, p.d_mm, p.f)) bad('genP2 out of model ' + JSON.stringify(p));
  const i = 2 * Math.PI * p.f * EPS0 * p.A_cm2 * 1e-4 / (p.d_mm * 1e-3) * p.V;
  if (Math.abs(p.cond - i) / i > 1e-4) bad('P2 current ' + p.cond + ' vs ' + i);
  const s = X.engR(p.cond, 'A'), q = /^(\d+(?:\.(\d+))?) ([GMkmµnpf]?)A$/.exec(s);
  if (!q) { bad('engR format ' + s); continue; } eng++;
  const sf = q[1].replace('.', '').replace(/^0+/, '').length, dp = (q[2] || '').length;
  const PF = { G: 1e9, M: 1e6, k: 1e3, '': 1, m: 1e-3, 'µ': 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 };
  if (sf < 3 || sf > 4 || dp > 2 || Math.abs(parseFloat(q[1]) * PF[q[3]] - p.cond) > 0.5 * Math.pow(10, -dp) * PF[q[3]] * 1.0001) bad('engR ' + p.cond + ' "' + s + '"'); }
// 4. random sweep, S9 identities
let n4 = 0;
for (let k = 0; k < 20000; k++) { const f = Math.pow(10, 6 + 4 * Math.random()), er = 1 + 9 * Math.random(), mu = 1 + 9 * Math.random();
  const lam = X.lamOf(f, er, mu), bl = X.betaDeg(X.S7.l, lam); n4++;
  if (Math.abs(lam * f * Math.sqrt(er * mu) - C) / C > 2e-5) bad('lambda·f·n ' + lam);   // page ε0 4 figures: 1.06e-5
  if (Math.abs(bl - 360 * 0.01 / lam) > 1e-9 * bl) bad('beta l ' + bl);
  if (((X.S7.l / lam) < X.LUMPED_RATIO) !== (bl < 3.6)) bad('verdict ' + bl); }
console.log('fFmt checks ' + n1 + ' · lamFmt/ratioFmt ' + n2 + ' · P2 sets in model ' + inModel + ' of ' + total + ' · genP2 draws ' + n3 + ' (engR ' + eng + ') · S9 sweep ' + n4);
console.log('failures: ' + fails); ex.forEach((e) => console.log('  ' + e));
console.log('spot: ' + [X.fFmt(1.047e7), X.lamFmt(PAGE_C / 1e6), X.lamFmt(PAGE_C / 1e9), X.lamFmt(PAGE_C / 1e10 / 10), X.ratioFmt(0.01 / (PAGE_C / 1e9)), X.engR(2.7816e-10, 'A'), X.engR(2.2253e-6, 'A')].join(' | '));
process.exitCode = fails ? 1 : 0;
