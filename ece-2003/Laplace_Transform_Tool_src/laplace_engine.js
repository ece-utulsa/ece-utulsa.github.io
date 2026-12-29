/* Laplace engine for the reworked Laplace Transform Tool. No DOM, no eval, no network.
   TOC: 1 exact numbers  2 polynomials  3 reader  4 F(s) side  5 factoring  6 inverse  7 forward  8 checks  9 formatting
   All arithmetic is exact (BigInt fractions). Irrational inputs (pi, sqrt, degrees) enter as the nearest double. */
const LaplaceEngine = (() => {
'use strict';
/* ═══ 1 EXACT NUMBERS ═══ */
const babs = x => x < 0n ? -x : x;
const bgcd = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
class Q { // rational n/d, d > 0, reduced
  constructor(n, d = 1n) { if (d === 0n) throw new ReadError('That divides by zero.'); if (d < 0n) { n = -n; d = -d; } const g = bgcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  add(b) { return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
  sub(b) { return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
  mul(b) { return new Q(this.n * b.n, this.d * b.d); }
  div(b) { return new Q(this.n * b.d, this.d * b.n); }
  neg() { return new Q(-this.n, this.d); }
  get zero() { return this.n === 0n; }
  eq(b) { return this.n === b.n && this.d === b.d; }
  sign() { return this.n < 0n ? -1 : this.n > 0n ? 1 : 0; }
  num() { // nearest double, safe for huge n and d
    const a = Number(this.n), b = Number(this.d);
    if (Number.isFinite(a) && Number.isFinite(b)) return a / b;
    const L = Math.max(this.n.toString(2).length, this.d.toString(2).length) - 1000;
    const k = 1n << BigInt(L); return Number(this.n / k) / Number(this.d / k);
  }
  pow(k) { if (k < 0) return ONE.div(this).pow(-k); return new Q(this.n ** BigInt(k), this.d ** BigInt(k)); }
}
class ReadError extends Error {}
const q = (n, d = 1) => new Q(BigInt(n), BigInt(d)), ZERO = q(0), ONE = q(1);
function fromDouble(x) { // exact value of a double
  if (!Number.isFinite(x)) throw new ReadError('That number is too large.');
  let e = 0; while (!Number.isInteger(x)) { x *= 2; e++; if (e > 1100) break; }
  return new Q(BigInt(x), 1n << BigInt(e));
}
function fromText(s) { // decimal text, exact
  const m = /^(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(s), f = m[2] || '', k = +(m[3] || 0) - f.length;
  if (Math.abs(k) > 60) throw new ReadError('That number is out of range.');
  const n = BigInt((m[1] + f) || '0'); return k >= 0 ? new Q(n * 10n ** BigInt(k)) : new Q(n, 10n ** BigInt(-k));
}
/* Gaussian rational re + j im, used on the time side */
const C = (re, im = ZERO) => ({ re, im });
const cadd = (a, b) => C(a.re.add(b.re), a.im.add(b.im));
const cmul = (a, b) => C(a.re.mul(b.re).sub(a.im.mul(b.im)), a.re.mul(b.im).add(a.im.mul(b.re)));
const czero = a => a.re.zero && a.im.zero;

/* ═══ 2 POLYNOMIALS: arrays of Q, lowest power first ═══ */
const trim = p => { p = p.slice(); while (p.length && p[p.length - 1].zero) p.pop(); return p; };
const deg = p => p.length - 1;
const padd = (a, b) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] || ZERO).add(b[i] || ZERO)));
const pscale = (a, k) => trim(a.map(x => x.mul(k)));
const psub = (a, b) => padd(a, pscale(b, q(-1)));
const pmul = (a, b) => { if (!a.length || !b.length) return []; const r = Array(a.length + b.length - 1).fill(ZERO); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = r[i + j].add(x.mul(y)); })); return trim(r); };
function pdivmod(a, b) { let r = trim(a); const Qt = Array(Math.max(0, a.length - b.length + 1)).fill(ZERO), l = b[deg(b)]; while (r.length >= b.length) { const k = r.length - b.length, c = r[deg(r)].div(l); Qt[k] = c; r = trim(r.slice(0, -1).map((x, i) => i >= k ? x.sub(c.mul(b[i - k])) : x)); } return [trim(Qt), r]; }
const monic = p => p.length ? pscale(p, ONE.div(p[deg(p)])) : p;
function pgcd(a, b) { a = trim(a); b = trim(b); while (b.length) [a, b] = [b, monic(pdivmod(a, b)[1])]; return monic(a); }
const pder = p => trim(p.slice(1).map((x, i) => x.mul(q(i + 1))));
const ppow = (p, k) => { let r = [ONE]; for (let i = 0; i < k; i++) r = pmul(r, p); return r; };
const peval = (p, x) => p.reduceRight((s, c) => s.mul(x).add(c), ZERO);
function pinv(a, m) { // a^-1 modulo m
  let [r0, r1, t0, t1] = [m, pdivmod(a, m)[1], [], [ONE]];
  while (deg(r1) > 0) { const [k, r] = pdivmod(r0, r1); [r0, r1, t0, t1] = [r1, r, t1, psub(t0, pmul(k, t1))]; }
  return pdivmod(pscale(t1, ONE.div(r1[0])), m)[1];
}

/* ═══ 3 READER: text to a tree; refuses what can be read two ways ═══ */
const NAMES = { pi: 'pi', 'π': 'pi', omega: 'w', 'ω': 'w', alpha: 'α', beta: 'β', delta: 'δ', sin: 'sin', cos: 'cos', exp: 'exp', sqrt: 'sqrt', tan: 'tan', ln: 'ln', log: 'log', sinh: 'sinh', cosh: 'cosh' };
const FUNCS = new Set(['sin', 'cos', 'exp', 'sqrt', 'u', 'δ', 'tan', 'ln', 'log', 'sinh', 'cosh']);
const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
function tokens(text) {
  let s = text.replace(/[−–—]/g, '-').replace(/[·×⋅]/g, '*').replace(/÷/g, '/').replace(/\*\*/g, '^').replace(/(^|[^\d.,])(\d{1,3}(?:,\d{3})+)(?![\d,])/g, (_, a, n) => a + n.replace(/,/g, '')).replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
  if (s.length > 400) throw new ReadError('That is longer than this tool reads (400 characters).');
  const out = []; let i = 0;
  while (i < s.length) {
    const c = s[i], rest = s.slice(i); let m;
    if (/\s/.test(c)) { i++; continue; }
    if ((m = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(rest))) { out.push({ k: 'num', v: m[0] }); i += m[0].length; continue; }
    if (c in SUP) { let v = ''; while (s[i] in SUP) v += SUP[s[i++]]; out.push({ k: 'op', v: '^' }, { k: 'num', v }); continue; }
    if ((m = /^(°|deg(rees)?(?![a-z]))/i.exec(rest))) { out.push({ k: 'deg' }); i += m[0].length; continue; }
    if ('+-*/^()'.includes(c)) { out.push({ k: 'op', v: c }); i++; continue; }
    if ((m = /^(sinh|cosh|sin|cos|exp|sqrt|tan|log|ln|omega|alpha|beta|delta|pi)/i.exec(rest))) { out.push({ k: 'id', v: NAMES[m[0].toLowerCase()] }); i += m[0].length; continue; }
    if (/[A-Za-zωπδαβστθ]/.test(c)) { let v = NAMES[c] || c; if (v === 'S') v = 's'; if (v === 'T') v = 't'; out.push({ k: 'id', v }); i++; continue; }
    throw new ReadError(`I can't read the character "${c}".`);
  }
  return out;
}
function parse(text) {
  const T = tokens(text.replace(/^\s*[A-Za-z](_?\w)?\s*\(\s*[st]\s*\)\s*=/i, '').replace(/=\s*0\s*$/, '')); let i = 0;
  if (!T.length) throw new ReadError('Type an expression first.');
  const is = v => T[i] && T[i].k === 'op' && T[i].v === v;
  const starts = () => T[i] && (T[i].k === 'num' || T[i].k === 'id' || is('('));
  const plainFrac = a => a.o === '/' && a.a.o === 'num' && a.b.o === 'num';
  const sum = () => { let a = term(); while (is('+') || is('-')) { const o = T[i++].v; a = { o, a, b: term() }; } return a; };
  const term = () => {
    let a = unary(), slash = false;
    for (;;) {
      if (is('*')) { i++; a = { o: '*', a, b: unary() }; slash = false; }
      else if (is('/')) { i++; a = { o: '/', a, b: unary() }; slash = true; }
      else if (starts()) {
        if (T[i].k === 'num' && T[i - 1].k === 'id' && /^[st]$/.test(T[i - 1].v)) throw new ReadError(`${T[i - 1].v}${T[i].v} can be read two ways. Write ${T[i - 1].v}^${T[i].v} for a power or ${T[i].v}${T[i - 1].v} for a product.`);
        if (slash && !(plainFrac(a) && T[i].k === 'id' && (/^(sin|cos|u|δ|exp)$/.test(T[i].v) || (T[i].v === 'e' && T[i + 1] && T[i + 1].v === '^')))) { // (4/3)e^(-t) can only mean one thing
          const v = T[i].k === 'id' ? T[i].v : 's', x = plainFrac(a) ? [a.a.v, a.b.v] : ['1', '2'];
          throw new ReadError(`What follows the "/" can be read two ways. Use brackets: (${x[0]}/${x[1]})${v} or ${x[0]}/(${x[1]}${v}).`); }
        slash = false; a = { o: '*', a, b: power() };
      } else return a;
    }
  };
  const unary = () => { if (is('-')) { i++; return { o: 'neg', a: unary() }; } if (is('+')) { i++; return unary(); } return power(); };
  const power = () => {
    let a = atom();
    if (T[i] && T[i].k === 'deg') { i++; a = { o: '*', a, b: { o: 'degree' } }; }
    if (is('^')) {
      i++; const open = is('('); let neg = false; while (is('-') || is('+')) { if (T[i].v === '-') neg = !neg; i++; }
      let b = atom(); if (is('^')) throw new ReadError('Put brackets in that double power.'); if (neg) b = { o: 'neg', a: b };
      if (a.o === 'id' && a.v === 'e' && !open && !/^[ts]$/.test((b.a || b).v) && (((starts() || is('/')) && !(T[i].k === 'id' && FUNCS.has(T[i].v))) || (is('*') && T[i + 1] && T[i + 1].k === 'id' && /^[ts]$/.test(T[i + 1].v))))
        throw new ReadError('Put brackets round the whole exponent, as in e^(-2t).');
      a = { o: '^', a, b };
    }
    return a;
  };
  const atom = () => {
    const t = T[i++];
    if (!t) throw new ReadError('Something is missing at the end.');
    if (t.k === 'num') return { o: 'num', v: t.v };
    if (t.k === 'op' && t.v === '(') { const a = sum(); if (!is(')')) throw new ReadError('A bracket is not closed.'); i++; return a; }
    if (t.k === 'id') {
      if (/^(sin|cos)$/.test(t.v) && !is('(')) { // cos 2t, sin ωt: the lectures' way, up to and including t
        let j = i, a = null; while (T[j] && (T[j].k === 'num' || T[j].k === 'id' && !FUNCS.has(T[j].v) && T[j].v !== 'e')) { const x = { o: T[j].k, v: T[j].v }; a = a ? { o: '*', a, b: x } : x; j++; if (x.v === 't') { i = j; return { o: 'f', v: t.v, a }; } }
      }
      if (FUNCS.has(t.v)) { if (!is('(')) throw new ReadError(`Put brackets after ${t.v}, as in ${t.v}(t).`); i++; const a = sum(); if (!is(')')) throw new ReadError('A bracket is not closed.'); i++; return { o: 'f', v: t.v, a }; }
      if (t.v === 'j' || t.v === 'i') throw new ReadError('Leave j out: type a complex pair as one quadratic, such as s^2+2s+5.');
      return { o: 'id', v: t.v };
    }
    throw new ReadError(t.v === ')' ? 'There is one closing bracket too many.' : `Something is missing before "${t.v || '°'}".`);
  };
  const r = sum(); if (i < T.length) throw new ReadError(is(')') ? 'There is one closing bracket too many.' : 'I could not read the end of that.');
  return r;
}
function letters(tree, own) { // letters that need a slider
  const S = new Set(); const go = n => { if (!n) return; if (n.o === 'id' && ![own, 'e', 'pi'].includes(n.v)) S.add(n.v); go(n.a); go(n.b); }; go(tree); return [...S];
}
function constant(n, env) { // value of a tree with no s or t
  switch (n.o) {
    case 'num': return fromText(n.v);
    case 'degree': return fromDouble(Math.PI / 180);
    case 'id': if (n.v === 'pi') return fromDouble(Math.PI); if (n.v === 'e') return fromDouble(Math.E);
      if (env && n.v in env) return typeof env[n.v] === 'number' ? fromText(String(Math.abs(env[n.v]))).mul(q(env[n.v] < 0 ? -1 : 1)) : env[n.v];
      throw new ReadError(`I don't know the letter ${n.v} here.`);
    case 'neg': return constant(n.a, env).neg();
    case '+': return constant(n.a, env).add(constant(n.b, env));
    case '-': return constant(n.a, env).sub(constant(n.b, env));
    case '*': return constant(n.a, env).mul(constant(n.b, env));
    case '/': return constant(n.a, env).div(constant(n.b, env));
    case '^': { const a = constant(n.a, env), b = constant(n.b, env); if (b.d === 1n && babs(b.n) < 200n) return a.pow(Number(b.n)); return fromDouble(Math.pow(a.num(), b.num())); }
    case 'f': { const x = constant(n.a, env).num(), F = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, sqrt: Math.sqrt, ln: Math.log, log: Math.log10, sinh: Math.sinh, cosh: Math.cosh }[n.v]; if (!F) throw new ReadError(`${n.v}( ) needs t inside it.`); return fromDouble(F(x)); }
  }
}
const uses = (n, v) => !!n && ((n.o === 'id' && n.v === v) || uses(n.a, v) || uses(n.b, v));

/* ═══ 4 F(s) SIDE: a list of {t0, N, D}, meaning e^(-t0 s) N(s)/D(s) ═══ */
function reduce(N, D) { N = trim(N); D = trim(D); if (!D.length) throw new ReadError('That divides by zero.'); if (!N.length) return [[], [ONE]]; const g = pgcd(N, D); if (deg(g) > 0) { N = pdivmod(N, g)[0]; D = pdivmod(D, g)[0]; } const l = ONE.div(D[deg(D)]); return [pscale(N, l), pscale(D, l)]; }
function collect(list) { const M = new Map(); for (const r of list) { const k = r.t0.n + '/' + r.t0.d, o = M.get(k); if (!o) M.set(k, r); else { const [N, D] = reduce(padd(pmul(o.N, r.D), pmul(r.N, o.D)), pmul(o.D, r.D)); M.set(k, { t0: r.t0, N, D }); } } return [...M.values()].filter(r => r.N.length).sort((a, b) => a.t0.sub(b.t0).sign()); }
const rat = (N, D = [ONE], t0 = ZERO) => [{ t0, N, D }];
function sTree(n, env) {
  if (!uses(n, 's')) { if (uses(n, 't')) throw new ReadError('F(s) has s in it, not t. For a function of t, use the Transform page.'); const c = constant(n, env); return c.zero ? [] : rat([c]); }
  const mul = (A, B) => collect(A.flatMap(a => B.map(b => { const [N, D] = reduce(pmul(a.N, b.N), pmul(a.D, b.D)); return { t0: a.t0.add(b.t0), N, D }; })));
  const scale = (A, k) => A.map(a => ({ ...a, N: pscale(a.N, k) }));
  switch (n.o) {
    case 'id': return rat([ZERO, ONE]);
    case 'neg': return scale(sTree(n.a, env), q(-1));
    case '+': return collect([...sTree(n.a, env), ...sTree(n.b, env)]);
    case '-': return collect([...sTree(n.a, env), ...scale(sTree(n.b, env), q(-1))]);
    case '*': return mul(sTree(n.a, env), sTree(n.b, env));
    case '/': { const A = sTree(n.a, env), B = sTree(n.b, env); if (!B.length) throw new ReadError('That divides by zero.'); if (B.length > 1) throw new ReadError('A sum of delays below the line repeats forever in time. This tool does not do that one.'); const b = B[0]; return mul(A, [{ t0: b.t0.neg(), N: b.D, D: b.N }]); }
    case '^': {
      if (n.a.o === 'id' && n.a.v === 'e') return expS(n.b, env);
      const k = constant(n.b, env); if (k.d !== 1n || babs(k.n) > 40n) throw new ReadError('Powers of s must be whole numbers, 40 at most.');
      let A = sTree(n.a, env), e = Number(k.n), R = rat([ONE]); if (e < 0) { if (A.length !== 1) throw new ReadError('That divides by zero or by a sum of delays.'); A = [{ t0: A[0].t0.neg(), N: A[0].D, D: A[0].N }]; e = -e; }
      for (let i = 0; i < e; i++) R = mul(R, A); return R; }
    case 'f': if (n.v === 'exp') return expS(n.a, env); throw new ReadError(`${n.v}( ) of s is not a circuit transform this tool inverts.`);
  }
}
function expS(n, env) { const R = sTree(n, env); const bad = new ReadError('Only a delay, e^(-t₀s), can be an exponential of s.'); if (R.length > 1 || (R[0] && !R[0].t0.zero)) throw bad; const { N, D } = R[0] || { N: [], D: [ONE] }; if (deg(D) > 0 || deg(N) > 1) throw bad; const t0 = (N[1] || ZERO).neg(), c = N[0] || ZERO; return rat([c.zero ? ONE : fromDouble(Math.exp(c.num()))], [ONE], t0); }
function readF(text, env) {
  const F = sTree(parse(text), env).map(r => { const [N, D] = reduce(r.N, r.D); return { t0: r.t0, N, D }; });
  if (F.some(r => r.t0.sign() < 0)) throw new ReadError('e^(+s) moves a function to before t = 0, which this transform leaves out.');
  if (F.some(r => deg(r.D) > 12 || deg(r.N) > 20)) throw new ReadError('That has more poles than this tool handles (12).');
  return F;
}

const readTree = (tree, env) => sTree(tree, env); // one part of what was typed, not reduced further
function readPoly(text, env) { // for the Factoring page
  const F = readF(text, env);
  if (F.length !== 1 || !F[0].t0.zero || deg(F[0].D) > 0) throw new ReadError('Type a polynomial in s, such as s^3+6s^2+11s+6, with no s below a line.');
  if (deg(F[0].N) < 1 && letters(parse(text), 's').length) throw new ReadError('There is no s in it. Use s as the letter, as in s^2 + 5s + 6.');
  if (deg(F[0].N) < 1) throw new ReadError('That is a number, so there is nothing to factor.');
  if (deg(F[0].N) > 12) throw new ReadError('This tool factors up to degree 12.');
  return pscale(F[0].N, ONE.div(F[0].D[0]));
}

/* ═══ 5 FACTORING ═══ */
function numericRoots(p) { // simple roots of p, doubles, Aberth on a scaled variable
  const n = deg(p); if (n < 1) return [];
  const l = p[n], c0 = Math.abs(p[0].div(l).num()), k = c0 > 0 ? Math.pow(c0, 1 / n) : 1;
  const a = p.map((x, i) => x.div(l).num() * Math.pow(k, i - n));
  const ev = (z) => { let r = 0, m = 0, dr = 0, dm = 0; for (let i = n; i >= 0; i--) { [dr, dm] = [dr * z[0] - dm * z[1] + r, dr * z[1] + dm * z[0] + m]; [r, m] = [r * z[0] - m * z[1] + a[i], r * z[1] + m * z[0]]; } return [r, m, dr, dm]; };
  const cd = (x, y, u, v) => { const d = u * u + v * v; return [(x * u + y * v) / d, (y * u - x * v) / d]; };
  let R = 1; for (let i = 0; i < n; i++) R = Math.max(R, Math.pow(Math.abs(a[i]), 1 / (n - i)));
  let Z = Array.from({ length: n }, (_, i) => [R * Math.cos(2 * Math.PI * i / n + 0.4), R * Math.sin(2 * Math.PI * i / n + 0.4)]);
  for (let it = 0; it < 400; it++) { let big = 0; for (let i = 0; i < n; i++) { const [r, m, dr, dm] = ev(Z[i]); if (r === 0 && m === 0) continue; const w = cd(r, m, dr, dm); let sr = 0, sm = 0; for (let j = 0; j < n; j++) if (j !== i) { const g = cd(1, 0, Z[i][0] - Z[j][0], Z[i][1] - Z[j][1]); sr += g[0]; sm += g[1]; } const e = cd(w[0], w[1], 1 - (w[0] * sr - w[1] * sm), -(w[0] * sm + w[1] * sr)); if (!Number.isFinite(e[0] + e[1])) continue; Z[i] = [Z[i][0] - e[0], Z[i][1] - e[1]]; big = Math.max(big, Math.hypot(...e) / (Math.hypot(...Z[i]) || 1)); } if (big < 1e-16) break; }
  // pair up conjugates and clean the real axis
  const out = []; Z = Z.map(z => Math.abs(z[1]) < 1e-9 * (Math.hypot(...z) + 1e-300) ? [z[0], 0] : z);
  for (const z of Z) if (z[1] === 0) out.push({ re: z[0] * k, im: 0 }); else if (z[1] > 0) out.push({ re: z[0] * k, im: z[1] * k });
  return out;
}
function intForm(p) { let L = 1n; for (const c of p) L = L / bgcd(L, c.d) * c.d; let a = p.map(c => c.n * (L / c.d)), g = 0n; for (const x of a) g = bgcd(g, x); return a.map(x => x / (g || 1n)); }
function nearInt(x) { return Number.isFinite(x) ? BigInt(Math.round(x)) : null; }
function split(p) { // square-free rational p into rational linear and quadratic factors, plus a rest
  let r = monic(p); const F = []; const lead = () => { const a = intForm(r); return a[a.length - 1]; };
  while (r.length > 1 && r[0].zero) { F.push([ZERO, ONE]); r = r.slice(1); }
  for (let again = true; again && deg(r) > 0;) {
    again = false; if (deg(r) === 1) { F.push(monic(r)); r = [ONE]; break; }
    const L = lead(), Ln = Number(L), Z = numericRoots(r);
    for (const z of Z) if (z.im === 0) { const m = nearInt(z.re * Ln); if (m === null) continue; const x = new Q(m, L); if (peval(r, x).zero) { const f = [x.neg(), ONE]; F.push(f); r = pdivmod(r, f)[0]; again = true; break; } }
    if (again || deg(r) <= 2) continue;
    const re = Z.filter(z => z.im === 0), quads = Z.filter(z => z.im > 0).map(z => [z.re * z.re + z.im * z.im, -2 * z.re]);
    re.forEach((a, i) => re.slice(i + 1).forEach(b => quads.push([a.re * b.re, -a.re - b.re])));
    for (const [c, b] of quads) { const cc = nearInt(c * Ln), bb = nearInt(b * Ln); if (cc === null || bb === null) continue; const f = [new Q(cc, L), new Q(bb, L), ONE]; const [k, m] = pdivmod(r, f); if (!m.length) { F.push(f); r = k; again = true; break; } }
  }
  if (deg(r) > 0) F.push(monic(r)); return F;
}
function factor(p) { // {lead, factors:[{f, m}]}; multiplicities are exact (Yun)
  p = trim(p); const lead = p[deg(p)]; let a = monic(p); const out = []; let c = pgcd(a, pder(a)), w = pdivmod(a, c)[0], m = 1;
  while (deg(w) > 0) { const y = pgcd(w, c), z = pdivmod(w, y)[0]; if (deg(z) > 0) for (const f of split(z)) out.push({ f, m }); w = y; c = pdivmod(c, y)[0]; m++; }
  out.sort((x, y) => deg(x.f) - deg(y.f) || Math.abs(x.f[0].num()) - Math.abs(y.f[0].num())); // poles nearest the origin first, pairs last
  return { lead, factors: out };
}
function rootsOf(f) { // poles of one factor as doubles, conjugates once; exact fields when known
  if (deg(f) === 1) return [{ re: f[0].neg().num(), im: 0, exact: f[0].neg() }];
  if (deg(f) === 2) { const al = f[1].div(q(2)), d = f[0].sub(al.mul(al)); if (d.sign() > 0) return [{ re: -al.num(), im: Math.sqrt(d.num()), alpha: al, beta2: d }]; const s = Math.sqrt(-d.num()), A = al.num(), r1 = A >= 0 ? -A - s : -A + s, r2 = f[0].num() / r1; return [r1, r2].map(re => ({ re, im: 0, alpha: al, beta2: d })); }
  return numericRoots(f);
}

/* ═══ 6 INVERSE ═══ */
const fact = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
function partial(N, D) { // N/D in lowest terms, D monic
  const [Qt, R] = pdivmod(N, D), { factors } = factor(D), parts = [];
  for (const { f, m } of factors) {
    const fm = ppow(f, m), rest = pdivmod(D, fm)[0]; let U = pdivmod(pmul(R, deg(rest) > 0 ? pinv(rest, fm) : [ONE.div(rest[0])]), fm)[1];
    const tops = []; for (let k = m; k >= 1; k--) { const [h, d] = pdivmod(U, f); tops.push({ k, top: d }); U = h; }
    parts.push({ f, m, tops }); // tops[i].top / f^k
  }
  return { quotient: Qt, remainder: R, factors, parts };
}
/* time shapes: {type:'exp', c, n, a} = c t^n e^(a t);  {type:'osc', a, w, P, S} = e^(at)[P(t) cos wt + S(t) sin wt] with number polynomials */
function shapes(parts, D, N) {
  const out = [], np = (x, y, k) => Array.from({ length: Math.max(x.length, y.length) }, (_, i) => (x[i] || 0) + k * (y[i] || 0)), nd = x => x.slice(1).map((v, i) => v * (i + 1)), nt = x => [0, ...x];
  for (const { f, m, tops } of parts) {
    const R = rootsOf(f);
    if (deg(f) === 1) { for (const { k, top } of tops) if (top.length) out.push({ type: 'exp', c: top[0].num() / fact(k - 1), exact: top[0].div(q(fact(k - 1))), n: k - 1, a: R[0].re, pole: f[0].neg() }); continue; }
    if (deg(f) === 2 && R.length === 1) {
      const { re: a, im: w, alpha } = R[0]; let P = [], S = [];
      const fk = [null, { P: [0], S: [1 / w] }]; // inverse of 1/(x^2+w^2)^k as P cos + S sin
      for (let k = 2; k <= m; k++) { const g = fk[k - 1], dP = np(nd(g.P), g.S, w), dS = np(nd(g.S), g.P, -w), den = 2 * (k - 1) * w * w; fk[k] = { P: np(g.P.map(v => v * (2 * k - 3)), nt(dP), -1).map(v => v / den), S: np(g.S.map(v => v * (2 * k - 3)), nt(dS), -1).map(v => v / den) }; }
      for (const { k, top } of tops) { const B = (top[1] || ZERO), c = (top[0] || ZERO).sub(B.mul(alpha)).num(), b = B.num(); const G = k === 1 ? { P: [1], S: [0] } : { P: nt(fk[k - 1].P).map(v => v / (2 * (k - 1))), S: nt(fk[k - 1].S).map(v => v / (2 * (k - 1))) }; P = np(np(P, G.P, b), fk[k].P, c); S = np(np(S, G.S, b), fk[k].S, c); }
      const cut = x => { x = x.slice(); while (x.length && x[x.length - 1] === 0) x.pop(); return x; }; out.push({ type: 'osc', a, w, P: cut(P), S: cut(S), beta2: R[0].beta2, alpha }); continue;
    }
    if (m > 1) throw new ReadError('This has repeated poles that are not fractions or simple pairs. Try it in a tool such as MATLAB.');
    const top = tops[0].top, d = pder(f), cv = (p, z) => p.reduceRight(([r, i], c) => [r * z.re - i * z.im + c.num(), r * z.im + i * z.re], [0, 0]);
    for (const z of R) { const [a, b] = cv(top, z), [u, v] = cv(d, z), g = u * u + v * v, kr = (a * u + b * v) / g, ki = (b * u - a * v) / g; if (z.im === 0) out.push({ type: 'exp', c: kr, n: 0, a: z.re }); else out.push({ type: 'osc', a: z.re, w: z.im, P: [2 * kr], S: [-2 * ki] }); }
  }
  return out;
}
const npoly = (p, t) => p.reduceRight((s, c) => s * t + c, 0);
function shapeAt(sh, t) { return sh.type === 'exp' ? sh.c * (sh.n ? Math.pow(t, sh.n) : 1) * Math.exp(sh.a * t) : Math.exp(sh.a * t) * (npoly(sh.P, t) * Math.cos(sh.w * t) + npoly(sh.S, t) * Math.sin(sh.w * t)); }
function inverse(F) { // F from readF; blocks one per delay
  const blocks = F.map(({ t0, N, D }) => { const pf = partial(N, D); if (deg(pf.quotient) > 0) throw new ReadError('The top\'s degree is higher than the bottom\'s, so f(t) would hold a derivative of an impulse. No circuit in this course gives that.'); return { t0, N, D, ...pf, impulse: pf.quotient[0] || ZERO, shapes: shapes(pf.parts, D, N) }; });
  const f = t => blocks.reduce((y, b) => { const T = t - b.t0.num(); return T < 0 ? y : y + b.shapes.reduce((s, h) => s + shapeAt(h, T), 0); }, 0);
  return { blocks, f, poles: blocks.flatMap(b => b.factors.flatMap(({ f: g, m }) => rootsOf(g).map(r => ({ ...r, m })))) };
}

/* ═══ 7 FORWARD: f(t) as terms c t^n e^(L t) u(t-t0) or c δ(t-t0); L and c are Gaussian rationals ═══ */
const J = C(ZERO, ONE), key = x => x.n + '/' + x.d;
function tCollect(L) { const M = new Map(); for (const x of L) { const k = [x.d ? 'd' : 'u', x.t0 ? key(x.t0) : '-', x.n, key(x.L.re), key(x.L.im)].join(); const o = M.get(k); M.set(k, o ? { ...o, c: cadd(o.c, x.c) } : x); } return [...M.values()].filter(x => !czero(x.c)); }
const one = (c, o = {}) => [{ c, n: 0, L: C(ZERO), t0: null, d: false, ...o }]; // t0 null: no step written
const HALVES = [ZERO, q(1, 2), ONE];
function trig(v) { // cos 90°, sin 30° and sin π come out as 0, 1/2 and 0, not as round-off
  const k = Math.round(Math.abs(v) * 2); return Math.abs(Math.abs(v) - k / 2) < 2e-14 ? HALVES[k].mul(q(v < 0 ? -1 : 1)) : fromDouble(v);
}
const cexpnum = (re, im) => { const e = re === 0 ? ONE : fromDouble(Math.exp(re)); return C(e.mul(trig(Math.cos(im))), e.mul(trig(Math.sin(im)))); };
function linear(n, env) { // tree = m t + b
  const L = tTree(n, env); let m = ZERO, b = ZERO; for (const x of L) { if (x.d || x.t0 || !czero(x.L) || !x.c.im.zero || x.n > 1) return null; if (x.n) m = x.c.re; else b = x.c.re; } return { m, b };
}
function tMul(A, B) {
  return tCollect(A.flatMap(a => B.map(b => {
    if (a.d && b.d) throw new ReadError('Two impulses multiplied together have no meaning.');
    if (a.d || b.d) { const [d, x] = a.d ? [a, b] : [b, a]; if (x.t0 && x.t0.eq(d.t0)) throw new ReadError('An impulse at the very instant a step switches is not defined.'); if (x.t0 && x.t0.sub(d.t0).sign() > 0) return { ...d, c: C(ZERO) }; const T = d.t0; return { ...d, c: cmul(cmul(d.c, x.c), cmul(C(T.pow(x.n)), cexpnum(x.L.re.mul(T).num(), x.L.im.mul(T).num()))) }; }
    return { c: cmul(a.c, b.c), n: a.n + b.n, L: cadd(a.L, b.L), d: false, t0: !a.t0 ? b.t0 : !b.t0 ? a.t0 : a.t0.sub(b.t0).sign() >= 0 ? a.t0 : b.t0 };
  })));
}
function tTree(n, env) {
  if (!uses(n, 't')) { if (uses(n, 's')) throw new ReadError('f(t) has t in it, not s. For a function of s, use the Inverse page.'); return one(C(constant(n, env))).filter(x => !czero(x.c)); }
  const neg = A => A.map(x => ({ ...x, c: C(x.c.re.neg(), x.c.im.neg()) }));
  const expo = m => { const l = linear(m, env); if (!l) throw new ReadError('The exponent must be a number times t, plus a number if you like.'); return one(l.b.zero ? C(ONE) : C(fromDouble(Math.exp(l.b.num()))), { L: C(l.m) }); };
  switch (n.o) {
    case 'id': return one(C(ONE), { n: 1 });
    case 'neg': return neg(tTree(n.a, env));
    case '+': return tCollect([...tTree(n.a, env), ...tTree(n.b, env)]);
    case '-': return tCollect([...tTree(n.a, env), ...neg(tTree(n.b, env))]);
    case '*': return tMul(tTree(n.a, env), tTree(n.b, env));
    case '/': { if (uses(n.b, 't')) throw new ReadError('Dividing by a function of t gives nothing on the table. Only numbers can go below the line.'); return tMul(tTree(n.a, env), one(C(ONE.div(constant(n.b, env))))); }
    case '^': { if (n.a.o === 'id' && n.a.v === 'e') return expo(n.b); const k = uses(n.b, 't') ? null : constant(n.b, env); if (!k || k.d !== 1n || k.n < 0n || k.n > 20n) throw new ReadError('Powers of t must be whole numbers from 0 to 20.'); let R = one(C(ONE)); const A = tTree(n.a, env); for (let i = 0n; i < k.n; i++) R = tMul(R, A); return R; }
    case 'f': {
      if (n.v === 'exp') return expo(n.a);
      const l = linear(n.a, env); if (!l) throw new ReadError(`Inside ${n.v}( ) goes a number times t, plus a number if you like.`);
      if (n.v === 'u' || n.v === 'δ') { if (l.m.sign() <= 0) throw new ReadError(`${n.v}( ) must switch on as t grows, as in ${n.v}(t - 2).`); const t0 = l.b.div(l.m).neg(); if (n.v === 'u') return one(C(ONE), { t0: t0.sign() < 0 ? ZERO : t0 }); if (t0.sign() < 0) throw new ReadError('That impulse comes before t = 0, which this transform leaves out.'); return one(C(ONE.div(l.m)), { d: true, t0 }); }
      const w = l.m, ph = l.b.num(), cp = l.b.zero ? ONE : trig(Math.cos(ph)), sp = l.b.zero ? ZERO : trig(Math.sin(ph)), h = q(1, 2);
      const P = one(C(cp.mul(h), sp.mul(h)), { L: C(ZERO, w) }), M = one(C(cp.mul(h), sp.mul(h).neg()), { L: C(ZERO, w.neg()) }); // e^(±j(wt+ph))/2
      if (n.v === 'cos') return tCollect([...P, ...M]);
      if (n.v === 'sin') return tCollect([...P.map(x => ({ ...x, c: cmul(x.c, C(ZERO, q(-1))) })), ...M.map(x => ({ ...x, c: cmul(x.c, J) }))]);
      if (n.v === 'sinh' || n.v === 'cosh') { const s = n.v === 'sinh' ? -1 : 1, E = x => l.b.zero ? ONE : fromDouble(Math.exp(x * ph)); return tCollect([...one(C(E(1).mul(h)), { L: C(w) }), ...one(C(E(-1).mul(h).mul(q(s))), { L: C(w.neg()) })]); }
      throw new ReadError(`${n.v}( ) of t is not on the table.`);
    }
  }
}
function readf(text, env) { return tTree(parse(text), env).map(x => ({ ...x, noStep: !x.t0, t0: x.t0 || ZERO })); }
function transform(terms) { // gives {F, groups}: groups are what the working shows, one table line each
  const G = new Map();
  for (const x of terms) {
    if (x.d) { const k = 'd' + key(x.t0), o = G.get(k) || { kind: 'impulse', t0: x.t0, c: ZERO, N: [], D: [ONE] }; o.c = o.c.add(x.c.re); o.N = trim([o.c]); G.set(k, o); continue; }
    // f(t)u(t-t0): write t = T + t0, so t^n e^(Lt) = e^(L t0) sum of binomials times T^k e^(LT)
    const T = x.t0, e = T.zero ? C(ONE) : cexpnum(x.L.re.mul(T).num(), x.L.im.mul(T).num());
    for (let k = 0, b = 1; k <= x.n; b = b * (x.n - k) / (k + 1), k++) { const co = T.zero ? (k === x.n ? ONE : ZERO) : T.pow(x.n - k).mul(q(b)); if (co.zero) continue; const c = cmul(cmul(x.c, e), C(co)); if (x.L.im.sign() < 0) continue; // the conjugate carries the same information
      const id = [key(T), k, key(x.L.re), key(x.L.im)].join(), o = G.get(id) || { kind: x.L.im.zero ? 'exp' : 'osc', t0: T, n: k, a: x.L.re, w: x.L.im, c: C(ZERO) }; o.c = cadd(o.c, c); G.set(id, o); }
  }
  const groups = [...G.values()].filter(g => g.kind === 'impulse' ? !g.c.zero : !czero(g.c));
  for (const g of groups) if (g.kind !== 'impulse') {
    const f = fact(g.n), qf = q(f);
    if (g.kind === 'exp') { g.N = [g.c.re.mul(qf)]; g.D = ppow([g.a.neg(), ONE], g.n + 1); }
    else { // 2 Re[c n!/(s-L)^(n+1)]: (s - L*)^(n+1) on top, with L* the conjugate
      let re = [ONE], im = []; const zr = [g.a.neg(), ONE], zi = [g.w]; for (let i = 0; i <= g.n; i++) [re, im] = [psub(pmul(re, zr), pmul(im, zi)), padd(pmul(re, zi), pmul(im, zr))];
      const two = q(2 * f); g.N = psub(pscale(re, g.c.re.mul(two)), pscale(im, g.c.im.mul(two))); g.D = ppow([g.a.mul(g.a).add(g.w.mul(g.w)), g.a.mul(q(-2)), ONE], g.n + 1); g.cos = g.c.re.mul(q(2)); g.sin = g.c.im.mul(q(-2)); }
  }
  const F = collect(groups.map(g => { const [N, D] = reduce(g.N, g.D); return { t0: g.t0, N, D }; }));
  return { F, groups };
}
function timeFn(terms) { const L = terms.filter(x => !x.d).map(x => [x.c.re.num(), x.c.im.num(), x.n, x.L.re.num(), x.L.im.num(), x.t0.num()]); return t => t < 0 ? 0 : L.reduce((s, [a, b, n, r, w, T]) => t < T ? s : s + Math.pow(t, n) * Math.exp(r * t) * (a * Math.cos(w * t) - b * Math.sin(w * t)), 0); }

/* ═══ 8 CHECKS ═══ */
function theorems(F) { // f(0+) and f(inf), or why not
  const u = F.find(r => r.t0.zero), out = {};
  if (!u) out.initial = ZERO; else { const d = deg(u.D) - deg(u.N); if (d < 1) out.initialWhy = 'F(s) is not proper: f(t) has an impulse at t = 0.'; else out.initial = d > 1 ? ZERO : u.N[deg(u.N)].div(u.D[deg(u.D)]); }
  const L = surviving(F), bad = L.find(p => p.re > 0) || L.find(p => p.re === 0 && p.im > 0) || L.find(p => p.re === 0 && p.im === 0 && p.power > 0);
  if (bad) { out.finalWhy = bad.re > 0 ? 'A pole is in the right half-plane, so f(t) grows and never settles.' : bad.im > 0 ? 'A pole pair is on the jω axis, so f(t) never settles.' : 'A pole at 0 is repeated, so f(t) keeps growing.'; return out; }
  let sum = ZERO; for (const b of inverse(F).blocks) for (const h of b.shapes) if (h.type === 'exp' && h.a === 0) sum = sum.add(h.exact.mul(b.t0.neg().pow(h.n))); // the constant that is left when every delay has passed
  out.final = sum; return out;
}
function surviving(F) { // poles of the whole F(s): a sum of delays can cancel the poles of its parts, as in (1 - e^(-s))/s
  const M = [], EPS = 1e-9; let I; try { I = inverse(F); } catch (e) { return F.flatMap(r => deg(r.D) > 0 ? factor(r.D).factors.flatMap(x => rootsOf(x.f).map(z => ({ re: z.re, im: z.im, power: x.m - 1 }))) : []); }
  for (const b of I.blocks) for (const h of b.shapes) {
    const t0 = b.t0.num(), w = h.w || 0, size = Math.hypot(h.a, w); let g = M.find(x => Math.hypot(x.re - h.a, x.im - w) <= EPS * size);
    if (!g) M.push(g = { re: h.a, im: w, A: [] });
    const P = h.type === 'exp' ? [...Array(h.n).fill(0), h.c] : h.P, S = h.S || [], e = Math.exp(-h.a * t0), c = Math.cos(w * t0), d = Math.sin(w * t0); // (P - jS)(t - t0) e^(-(a + jw)t0)
    for (let n = 0; n < Math.max(P.length, S.length); n++) for (let k = 0, bin = 1; k <= n; bin = bin * (n - k) / (k + 1), k++) { const x = P[n] || 0, y = -(S[n] || 0), f = bin * Math.pow(-t0, n - k) * e, u = f * (x * c + y * d), v = f * (y * c - x * d), z = g.A[k] || (g.A[k] = [0, 0, 0]); z[0] += u; z[1] += v; z[2] += Math.hypot(u, v); }
  }
  return M.map(g => ({ re: g.re, im: g.im, power: g.A.reduce((m, z, k) => z && Math.hypot(z[0], z[1]) > EPS * z[2] ? k : m, -1) })).filter(g => g.power >= 0);
}
function same(F1, F2) { // equal transforms, allowing for typed rounding
  const A = collect([...F1, ...F2.map(r => ({ ...r, N: pscale(r.N, q(-1)) }))]); if (!A.length) return 'exact';
  const I1 = inverse(F1), I2 = inverse(F2), f = I1.f, g = I2.f;
  const imp = (I, t0) => I.blocks.filter(b => Math.abs(b.t0.num() - t0) < 1e-9).reduce((x, b) => x + b.impulse.num(), 0); // impulses don't show in f(t), so compare them on their own
  for (const b of [...I1.blocks, ...I2.blocks]) { const x = imp(I1, b.t0.num()), y = imp(I2, b.t0.num()); if (Math.abs(x - y) > 0.01 * Math.max(Math.abs(x), Math.abs(y))) return 'no'; }
  const T = span([...I1.poles, ...I2.poles], [...F1, ...F2].map(r => r.t0.num())); let e = 0, m = 0; for (let i = 1; i <= 400; i++) { const t = T * i / 400; e = Math.max(e, Math.abs(f(t) - g(t))); m = Math.max(m, Math.abs(f(t))); } return e < 0.01 * m ? 'close' : 'no';
}
function span(poles, delays = [0]) { // a time axis that fits: slowest decay, or three swings
  let T = 0; for (const p of poles) { const a = Math.abs(p.re), w = Math.abs(p.im); if (a > 0 && (w === 0 || a > w / 60)) T = Math.max(T, (5 + 2 * ((p.m || 1) - 1)) / a); else if (w > 0) T = Math.max(T, 6 * Math.PI / w); }
  const d = Math.max(0, ...delays); return nice((T || (d ? d / 2 : 5)) + d);
}
function nice(x) { const p = Math.pow(10, Math.floor(Math.log10(x) + 1e-9)), m = x / p; return (m <= 1 ? 1 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * p; }

/* ═══ 9 FORMATTING ═══ */
function sig(x, k = 3) { // three significant figures; whole numbers below 10^6 in full
  if (x instanceof Q) { if (x.d === 1n && babs(x.n) < 1000000n) return String(x.n).replace('-', '−'); x = x.num(); }
  if (x === 0) return '0'; let e = Math.floor(Math.log10(Math.abs(x))), s = Number(x.toPrecision(k)); if (Math.abs(x - Math.round(x)) < 1e-12 * Math.abs(x) && Math.abs(x) < 1e6) return String(Math.round(x)).replace('-', '−');
  e = Math.floor(Math.log10(Math.abs(s)) + 1e-12); if (e < -3 || e >= 6) return (s / Math.pow(10, e)).toPrecision(k).replace(/\.?0+$/, '').replace('-', '−') + ' × 10^' + String(e).replace('-', '−');
  return String(Number(s.toPrecision(k))).replace('-', '−');
}
return { ReadError, surviving, parse, letters, readTree, readF, readPoly, inverse, readf, transform, timeFn, factor, rootsOf, theorems, same, span, sig, poly: { peval, pmul, pdivmod, deg, padd, intForm, pder }, Q, q };
})();
if (typeof module !== 'undefined') module.exports = LaplaceEngine;
