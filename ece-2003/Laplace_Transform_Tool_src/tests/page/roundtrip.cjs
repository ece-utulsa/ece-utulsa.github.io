// Reads the printed answer back as a student would type it. Inverse: the page itself must call it right. Transform: its inverse must match f(t).
const P = require('./page.cjs'), { D, $, w } = P; let seed = +process.argv[2] || 1, n = 0, bad = 0; const R = k => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * k); };
const big = id => P.text($(id).querySelector('.big')); const plain = s => s.replace(/\u202f/g, ' ').replace(/^[^=]*= /, '').replace(/,\s+t ≥ 0/, '').replace(/(\d),(?=\d{3})/g, '$1').replace(/ × 10\^\(([−\d]+)\)| × 10\^(\d)/g, (_, a, b) => 'e' + (a || b).replace('−', '-')).replace(/(cos|sin) ((?:[\d.]+)?)(\(t − [\d./]+\))/g, '$1($2$3)').replace(/−/g, '-');
P.click('tab-inv');
const poly = () => ['(s+' + (1 + R(6)) + ')', 's', `(s^2+${2 * (1 + R(3))}s+${10 + R(9)})`, `(s^2+${1 + R(9)})`, `(s+${1 + R(9)}/${2 + R(5)})`, `(s^2+${2 + R(4)}s+${1 + R(9)})`][R(6)];
for (let i = 0; i < 150; i++) {
  const k = 1 + R(3), fs = Array.from({ length: k }, () => poly() + (R(4) === 0 ? '^2' : '')), N = R(3) ? `(${1 + R(9)}s+${R(9)})` : String(1 + R(20)), F = (R(6) === 0 ? 'e^(-2s)' : '') + `${N}/(${fs.join('')})`;
  P.click(D.querySelector('[data-mode=show]')); P.type('inv', F); const f = $('invOut').querySelector('.big') && plain(big('invOut')); if (!f) { if (!/degree|repeated poles/.test(P.text('invRead'))) { bad++; console.log('no answer', F, P.text('invRead')); } continue; }
  P.click(D.querySelector('[data-mode=check]')); P.type('mine', f); n++; const v = P.text('verdict'); if (!/^Right/.test(v)) { bad++; console.log(F, '=>', f, '=>', v.replace(/\n/g, ' ; '), P.text('mineRead')); }
}
P.click(D.querySelector('[data-mode=show]'));
for (let i = 0; i < 150; i++) {
  const t = () => { const a = 1 + R(9), e = [``, `e^(-${1 + R(5)}t)`, `e^(-${1 + R(9)}t/3)`][R(3)], g = ['', 't', 't^2', `cos(${1 + R(9)}t)`, `sin(${1 + R(9)}t)`, `t sin(${1 + R(5)}t)`][R(6)], u = R(5) ? 'u(t)' : `u(t-${1 + R(3)})`; return `${a}${g}${e}${u}`; }, f = Array.from({ length: 1 + R(3) }, t).join(' + ');
  P.click('tab-fwd'); P.type('fwd', f); const F = plain(big('fwdOut')); n++;
  const E = w.eval('LaplaceEngine'); let r; try { r = E.same(E.transform(E.readf(f, {})).F, E.readF(F, {})); } catch (e) { r = e.message; } if (r !== 'exact' && r !== 'close') { bad++; console.log(f, '=>', F, r); }
}
console.log(n, 'printed answers read back,', bad, 'wrong'); if (P.errs.length) console.log(P.errs[0]); process.exit(0);
