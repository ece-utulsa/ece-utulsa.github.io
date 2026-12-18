// Developer test (not acceptance), 2026-12-01: Test's filed sweep.js (harness_s-domain_v1) with the oracle's unit-coefficient
// rule changed for PPR-SD-007 (Bc: '' when |B| shows as 1) and a 'unitcoef' check added. Needs Test's lib.js beside it.
// Independent oracle sweep over the full Explore input space (BigInt rational arithmetic).
// usage: node sweep.js vsLo vsHi [stride]
const L = require('./lib');
const [vsLo, vsHi, stride] = [+process.argv[2], +process.argv[3], +(process.argv[4] || 1)];
const evalFn = ({ vsLo, vsHi, stride, NEG }) => {
  // ---- exact rationals: value = n/d
  const names = ['source voltage','initial current','resistance','inductance'];
  const inp = names.map(n => document.querySelector('input[aria-label="' + n + '"]'));
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  const fmtR = (n, d, dp) => { // round half away from zero to dp decimals, trim zeros, U+2212 minus
    const neg = n < 0n; if (neg) n = -n; const sc = 10n ** BigInt(dp);
    let q = (n * sc * 2n + d) / (2n * d); // floor(n*sc/d + 1/2)
    let s = (q / sc).toString(); const f = (q % sc).toString().padStart(dp, '0').replace(/0+$/, '');
    if (f) s += '.' + f; if (q === 0n) return '0'; return (neg ? '−' : '') + s;
  };
  const SIG = [['l4', 4n]];
  const out = { n: 0, fail: {}, ex: {}, itcount: 0, cases: {} };
  const bad = (k, st, detail) => { out.fail[k] = (out.fail[k] || 0) + 1; if (!out.ex[k]) out.ex[k] = { st, detail }; };
  const lines = t => t.split('\n');
  for (let vs = vsLo; vs <= vsHi; vs++) for (let i2 = 0; i2 <= 16; i2 += 1) for (let r2 = 1; r2 <= 20; r2++) for (let l4 = 1; l4 <= 16; l4++) {
    if ((i2 + r2 + l4 + vs) % stride !== 0 && stride > 1) continue;
    const vals = [vs, i2 / 2, r2 / 2, l4 / 4];
    inp.forEach((el, k) => { set.call(el, String(vals[k])); el.dispatchEvent(new Event('input', { bubbles: true })); });
    const st = vals.join(',');
    out.n++;
    // exact: R=r2/2, L=l4/4, I0=i2/2
    const A = [2n * BigInt(vs), BigInt(r2)];            // VS/R
    const B = [BigInt(i2) * BigInt(r2) - 4n * BigInt(vs), 2n * BigInt(r2)]; // I0 - VS/R
    const p = [2n * BigInt(r2), BigInt(l4)];             // R/L
    const LI0 = [BigInt(l4) * BigInt(i2), 8n];
    const f = (x, dp = 2) => fmtR(x[0], x[1], dp);
    const absf = x => fmtR(x[0] < 0n ? -x[0] : x[0], x[1], 2);
    const bZero = B[0] === 0n, i0Zero = i2 === 0;
    const numR = f([BigInt(r2), 2n]), numL = f([BigInt(l4), 4n]), numVS = String(vs), numI0 = f([BigInt(i2), 2n]);
    const sc = (s) => (s === '1' ? 's' : s + 's');
    const lik = f(LI0), Ap = f(A), pp = f(p), Bs = absf(B);
    const exp = 'e−' + (pp === '1' && !NEG ? '' : pp) + 't';
    const Bc = Bs === '1' ? '' : Bs; const itBody = Ap + (bZero ? '' : (B[0] < 0n ? ' − ' : ' + ') + Bc + exp);
    const it = 'i(t) = ' + itBody + ' A, for t > 0';
    const exp_ = {
      kvl: 'KVL: I(s)(' + numR + ' + ' + sc(numL) + ') = ' + numVS + '/s' + (i0Zero ? '' : ' + ' + lik),
      Is: 'I(s) = ' + (i0Zero ? numVS : '(' + sc(lik) + ' + ' + numVS + ')') + ' / (s(' + sc(numL) + ' + ' + numR + '))',
      pfe: 'I(s) = ' + Ap + '/s' + (bZero ? '' : (B[0] < 0n ? ' − ' : ' + ') + Bs + '/(s + ' + pp + ')'),
      c0: 'i(0⁺) = ' + numI0 + ' A = I₀',
      cinf: 'i(∞) = ' + Ap + ' A = V_S/R',
      cpole: 'pole s = −' + pp + (bZero ? ' cancels' : ''),
      dc: 'DC: impedances at s → 0 (L short, C open); i(∞) = lim s→0 sI(s) = V_S/R = ' + Ap + ' A',
      full: 'full s: ' + it + (bZero ? ' (no transient: the pole s = −' + pp + ' cancels)' : ' (transient + steady state)'),
    };
    const t = document.body.innerText, ls = lines(t);
    for (const k in exp_) if (!ls.includes(exp_[k])) bad(k, st, { want: exp_[k], got: ls.filter(l => l.startsWith(exp_[k].slice(0, 6)) ).slice(0, 3) });
    // i(t) = occurrences
    const its = ls.filter(l => l.startsWith('i(t) = '));
    out.itcount += its.length;
    if (its.length !== 2 && its.length !== 3) bad('itcount', st, its.length);
    its.forEach(l => { if (l !== it) bad('itline', st, { want: it, got: l }); });
    const ful = ls.filter(l => l.startsWith('full s: i(t) = ')).length; if (ful !== 1) bad('fullcount', st, ful);
    // AC row: closed form
    const ac = ls.find(l => l.startsWith('AC:'));
    const m = ac && ac.match(/^AC: a different source, (\d+) cos 10t V \(peak\), steady state only, I₀ does not enter: Z = R \+ jωL, I = (\d+\.\d\d)∠(−?\d+(?:\.\d)?)° A, angle from the source voltage$/);
    if (!m) bad('acfmt', st, ac); else {
      const R = r2 / 2, Lh = l4 / 4, z = Math.hypot(R, 10 * Lh), I = vs / z, ph = -Math.atan2(10 * Lh, R) * 180 / Math.PI;
      const gi = parseFloat(m[2]), gp = parseFloat(m[3].replace('−', '-'));
      if (+m[1] !== vs || Math.abs(gi - I) > 0.0051 || Math.abs(gp - ph) > 0.051) bad('acval', st, { got: ac, I, ph });
    }
    // SR (explore sentence)
    const sr = [...document.querySelectorAll('.sr-only')].map(e => e.textContent).join(' | ');
    const unit = (s, one, many) => s + ' ' + (s === '1' ? one : many);
    const art = (vs === 8 || vs === 11 || vs === 18) ? 'an' : 'a';
    const itSr = Ap + (bZero ? '' : (B[0] < 0n ? ' − ' : ' + ') + Bc + 'e^(−' + (pp === '1' ? '' : pp) + 't)');
    const srWant = 'S-domain circuit analysis. Series RL with R = ' + unit(numR, 'ohm', 'ohms') + ', L = ' + unit(numL, 'henry', 'henries') + ', ' + art + ' ' + vs + ' volt step and initial current ' + unit(numI0, 'amp', 'amps') + '. i of t = ' + itSr + ' A, for t greater than 0. ';
    if (sr !== srWant) bad('sr', st, { want: srWant, got: sr });
    // IC source label
    const idx = ls.indexOf('L·I₀');
    if (i0Zero) { if (idx >= 0) bad('icabsent', st, ls[idx - 1]); } else if (idx < 1 || ls[idx - 1] !== lik) bad('iclabel', st, { want: lik, got: ls[idx - 1] });
    // lowercase initial-value symbols and forbidden strings
    if (/I_L\(0⁻\)|V_C\(0⁻\)/.test(t)) bad('caseIV', st, '');
    if (!/i_L\(0⁻\)/.test(t) || !/v_C\(0⁻\)/.test(t)) bad('caseIVmissing', st, '');
    if (/NaN|Infinity|undefined|null|\^\{|\}/.test(t + sr)) bad('nonfinite', st, '');
    const fb = t.match(/(^|[^0-9.])1s\b|e−1t|e−0t|[+−] 0(?![.\d])|i\(0\)/) || (ls.some(l => /^(i\(t\)|I\(s\)|KVL|full s)/.test(l) && /[²³¹⁰⁴-⁹·]/.test(l)) ? ['sup/dot'] : null);
    if (fb) bad('forbidden', st, fb[0]);
    if (/(^|[^0-9.])1e−/.test(t + sr) || /(^|[^0-9.])1e\^/.test(sr)) bad('unitcoef', st, '');
    if (!bZero && Bs === '1') out.cases.unitB = (out.cases.unitB || 0) + 1;
  }
  return out;
};
(async () => {
  const { browser, page, errs, nonlocal } = await L.open(+(process.env.VW || 1366), +(process.env.VH || 768));
  await L.start(page); await L.seek(page, 1.0);
  await page.getByText('back to the worked example').click(); await page.waitForTimeout(300);
  const t0 = Date.now();
  const out = await page.evaluate(evalFn, { vsLo, vsHi, stride, NEG: !!process.env.NEG });
  const csp = await page.evaluate(() => window.__csp);
  console.log(JSON.stringify({ vsLo, vsHi, stride, secs: (Date.now() - t0) / 1000, ...out, errs, csp, nonlocal }, null, 1).slice(0, 6000));
  await browser.close();
})();

