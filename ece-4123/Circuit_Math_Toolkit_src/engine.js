/* ═══ ENGINE ═══ complex numbers, entry reader, number format, linear equations. No page code here.
   TOC: CONSTANTS · COMPLEX · ENTRY READER · NUMBER FORMAT · LINEAR EQUATIONS
   Angles inside the engine are radians; entries and displays use the page's unit ('deg' or 'rad'). */
const Engine = (() => {
  /* ═══ CONSTANTS ═══ */
  const SIG = 5;                 /* significant digits shown */
  const DEG_PLACES = 2;          /* decimals of an angle in degrees */
  const RAD_PLACES = 4;          /* decimals of an angle in radians */
  const RESIDUE = 1e-12;         /* a part this small beside the numbers it came from is rounding, shown as 0 */
  const SINGULAR = 1e-12;        /* smallest pivot, after each row is scaled to 1, that still counts as independent */
  const ILL = 1e8;               /* condition number above which small entry errors change the answer a lot */
  const ROOT_MAX = 24;           /* most roots listed */
  const DEG = Math.PI / 180;     /* radians per degree */
  const PREFIX = { p: 1e-12, n: 1e-9, u: 1e-6, 'µ': 1e-6, 'μ': 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };

  /* ═══ COMPLEX ═══ */
  const C = (re, im = 0) => ({ re, im });
  const add = (a, b) => C(a.re + b.re, a.im + b.im);
  const sub = (a, b) => C(a.re - b.re, a.im - b.im);
  const mul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const abs = a => Math.hypot(a.re, a.im);
  const arg = a => (a.re === 0 && a.im === 0) ? 0 : Math.atan2(a.im, a.re);
  const conj = a => C(a.re, a.im === 0 ? 0 : -a.im);
  const polar = (r, t) => C(r * Math.cos(t), r * Math.sin(t));
  const finite = a => isFinite(a.re) && isFinite(a.im);
  const isZero = a => a.re === 0 && a.im === 0;
  /** a / b by Smith's method, so very large and very small parts do not overflow. b must not be 0. */
  function div(a, b) {
    if (Math.abs(b.re) >= Math.abs(b.im)) {
      const q = b.im / b.re, d = b.re + b.im * q;
      return C((a.re + a.im * q) / d, (a.im - a.re * q) / d);
    }
    const q = b.re / b.im, d = b.re * q + b.im;
    return C((a.re * q + a.im) / d, (a.im * q - a.re) / d);
  }
  /** Product of the numbers in `list`; where signs[i] is −1 it divides instead. Sizes are kept apart as powers of 2, so
      a step in between cannot overflow. No divisor may be 0. */
  function chain(list, signs) {
    let m = C(1), e = 0;
    for (let i = 0; i < list.length; i++) {
      if (isZero(list[i])) return C(0);
      const k = Math.max(-1022, Math.min(1023, Math.floor(Math.log2(abs(list[i]))))), z = C(list[i].re / 2 ** k, list[i].im / 2 ** k);
      m = signs[i] < 0 ? div(m, z) : mul(m, z); e += signs[i] < 0 ? -k : k;
    }
    for (; e !== 0;) { const s = Math.max(-1000, Math.min(1000, e)); m = C(m.re * 2 ** s, m.im * 2 ** s); e -= s; }
    return clean(m);
  }
  /** Impedances in parallel: {z}; {z: 0, short: [places of the zeros]}; or {open: true} when the admittances cancel. */
  function parallel(list) {
    const short = list.map((z, i) => isZero(z) ? i : -1).filter(i => i >= 0);
    if (short.length) return { z: C(0), short };
    const m = Math.min(...list.map(abs)), y = clean(list.map(z => div(C(m), z)).reduce(add), 1);
    return isZero(y) ? { open: true } : { z: clean(div(C(m), y)) };
  }
  /** Sets a part to 0 when it is only rounding left over from numbers of size `scale`. */
  function clean(z, scale) {
    if (!finite(z)) return z;
    const f = RESIDUE * Math.max(scale || 0, abs(z));
    return C(Math.abs(z.re) <= f ? 0 : z.re, Math.abs(z.im) <= f ? 0 : z.im);
  }

  /* ═══ ENTRY READER ═══ sum := product (± product)* ; product := pair (×|÷ pair)* ; pair := phasor (∥ phasor)* ; phasor := number [∠ angle] */
  class EntryError extends Error {}
  const TIDY = { '−': '-', '–': '-', '—': '-', '×': '*', '·': '*', '⋅': '*', '÷': '/', '<': '∠', '@': '∠', 'º': '°', '‖': '∥' };
  /** Reads an entry. Returns {z, angles:[{at, x}] (plain angles: where each ends, and its number)}; throws EntryError with a sentence for the student.
      opts.unit 'deg'|'rad'; opts.vars(letter) gives the value of A to F, for a formula; opts.note(op, text, [values], z) hears of each operation on them. */
  function read(text, opts) {
    const unit = opts.unit, src = Array.from(String(text), ch => TIDY[ch] || ch).join('');
    let i = 0;
    const angles = [];
    let used = 0;                /* letters read so far */
    const POWER = opts.vars ? 'Write a power as a product, such as A × A.' : 'Use the Aⁿ button for powers.';
    const fail = m => { throw new EntryError(m); };
    const UNITS = 'Leave off the unit. Type the number only.';
    const zero = m => { if (!opts.shape) fail(m); };      /* opts.shape: only the way it is written matters, not its value */
    const sample = unit === 'deg' ? '5∠30' : '5∠0.52';
    /** Says what to type instead of something the reader does not know. */
    function unknown(ch) {
      const rest = src.slice(i).toLowerCase();
      if (opts.vars && /^[a-f]{2}(?![a-z])/.test(rest)) fail('Put an operation, such as * or +, between the letters.');
      if (/^(sqrt|root|√)/.test(rest)) fail('Type the value of the root, such as 1.732.');
      if (/^(sin|cos|tan)/.test(rest)) fail('I can’t read sin or cos here. Type the number as ' + sample + '.');
      if (/^(exp|e\^)/.test(rest)) fail('Write the exponential form with ∠, as in ' + sample + '.');
      if (/^ang/.test(rest)) fail('Type < for the angle sign, as in ' + sample + '.');
      if (/^meg/.test(rest)) fail('Write mega as M, as in 1M.');
      if (/^x\s*[\d.(jp]/.test(rest)) fail('Use * to multiply.');
      if (ch === '∠') fail('Put the length before ∠, as in ' + sample + '.');
      if (ch === '^') fail(POWER);
      if (ch === ',') fail('Use a point for decimals, and no commas: 1.5 or 1000.');
      if (ch === ')') fail('There is a ) with no ( before it.');
      if (ch === '(') fail('To multiply, put * before the bracket.');
      if (/^(v|a|ω|℧|ohm|mho|volt|amp|s|w|hz)(?![a-z])/.test(rest)) fail(UNITS);
      if (/^[pnuµμmkg]?(h|f|hz|ohms?|ω|s|v|a|w)(?![a-z])/.test(rest)) fail(UNITS);
      if (opts.vars && ch === '|') fail('A formula can’t take a magnitude. Use the |A| button.');
      if (/[\dπj.]/i.test(ch)) fail('Something is missing before “' + ch + '”: +, −, * or /.');
      fail('I can’t read “' + ch + '” here. Use ' + (opts.vars ? 'letters, ' : '') + 'numbers, j, ∠, + − * / ∥ and brackets.');
    }
    const skip = () => { while (/\s/.test(src[i] || '')) i++; };
    const peek = () => { skip(); return src[i]; };
    const take = ch => { if (peek() === ch) { i++; return true; } return false; };
    /** A plain real number with an optional prefix letter; null when none starts here. */
    function real(allowPrefix) {
      skip();
      const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(src.slice(i));
      if (!m) return null;
      i += m[0].length;
      if (src[i] === '.') fail('That number has two decimal points.');
      if (src[i] === ',') fail('Use a point for decimals, and no commas: 1.5 or 1000.');
      let x = Number(m[0]);
      if (!isFinite(x)) fail('That number is too large.');
      const gap = /^\s*/.exec(src.slice(i))[0].length, p = src[i + gap], after = src[i + gap + 1] || '';
      if (allowPrefix && p in PREFIX && (after === 'j' || !/[A-Za-z]/.test(after))) { x *= PREFIX[p]; i += gap + 1; }
      return x;
    }
    const isPi = () => src[i] === 'π' || src.slice(i, i + 2).toLowerCase() === 'pi';
    function eatPi() { skip(); if (!isPi()) return false; i += src[i] === 'π' ? 1 : 2; return true; }
    const isVar = () => opts.vars && /^[A-Fa-f](?![A-Za-z])/.test(src.slice(i));
    /** Two values side by side, such as 2A or AB, need an operation between them. */
    const apart = () => { const ch = peek(); if (opts.vars && ch && (isVar() || /[\d.(jJ]/.test(ch))) fail('Put an operation, such as * or +, before “' + ch + '”.'); };
    /** The parallel sign: ∥, || or //. */
    const parSign = () => { skip(); if (src[i] === '∥') i++; else if (/^(\|\||\/\/)/.test(src.slice(i))) i += 2; else return false; return true; };
    /** Tells opts.note about an operation, when a letter took part in it. */
    const tell = (from, before, ...what) => { if (opts.note && used > before) opts.note(what[0], src.slice(from, i).trim(), ...what.slice(1)); return what[2]; };
    const isJ = ch => ch === 'j' || ch === 'J' || ch === 'i' || ch === 'I';
    /** The angle after ∠: a signed number, or a multiple of π such as π/3 or 2π/3. A ° sign always means degrees. */
    function angle() {
      skip();
      let s = 1;
      if (take('-')) s = -1; else take('+');
      let x = real(false), pi = false;
      if (peek() && isPi()) { eatPi(); pi = true; x = (x === null ? 1 : x) * Math.PI; }
      if (x === null) fail(peek() === undefined ? 'Put the angle after ∠, as in ' + sample + '.' : 'The angle after ∠ must be one plain number, as in ' + sample + '.');
      if (pi && peek() === '/') {
        const keep = i; i++;
        const d = real(false);
        if (d && peek() !== '∠') x /= d; else i = keep;
      }
      const at = i, mark = /^\s*(°|deg(rees?)?(?![a-z])|rad(ians?)?(?![a-z]))/i.exec(src.slice(i));
      if (mark) { i += mark[0].length; return s * x * (/^r/i.test(mark[1]) ? 1 : DEG); }
      if (!pi) angles.push({ at, x: s * x });
      return s * x * (unit === 'deg' && !pi ? DEG : 1);
    }
    function number() {
      const ch = peek();
      if (opts.vars && src[i - 1] === '*' && (ch === undefined || /[+*/)∥|-]/.test(ch))) fail('For a conjugate, use the A* button and add the answer as a new number. To multiply, put something after *.');
      if (ch === undefined) fail('This ' + (opts.vars ? 'formula' : 'entry') + ' stops too soon.');
      if (ch === '(') {
        i++;
        const z = sum();
        if (!take(')')) fail('A bracket is not closed.');
        apart();
        if (isJ(peek()) || /[\d.(]/.test(peek() || '')) fail('Put * or / between the bracket and what follows.');
        return z;
      }
      if (isJ(ch)) {
        i++;
        if (isJ(peek())) fail('There are two j’s together.');
        if (isVar()) fail('Put * between j and the letter, as in j1*A.');
        if (src[i] === '*') { i++; const y = real(true); if (y === null) fail('Put a number after j×.'); return C(0, y); }
        const y = real(true);
        if (eatPi()) return C(0, (y === null ? 1 : y) * Math.PI);
        return C(0, y === null ? 1 : y);
      }
      if (isPi()) { eatPi(); return C(Math.PI); }
      if (isVar()) { i++; used++; const z = opts.vars(ch.toUpperCase()); apart(); return z; }
      let x = real(true);
      if (x === null) unknown(ch);
      if (isVar()) apart();
      if (peek() && isPi()) { eatPi(); x *= Math.PI; }
      if (isJ(peek())) {
        i++;
        if (/[\d.]/.test(peek() || '')) fail('Write j on one side of the number only: j4 or 4j.');
        return C(0, x);
      }
      return C(x);
    }
    function phasor() {
      let s = 1;
      const from = (skip(), i), before = used;
      while (peek() === '+' || peek() === '-') { if (src[i] === '-') s = -s; i++; }
      const bracket = peek() === '(';
      let z = number();
      if (take('∠')) {
        if (z.im !== 0) zero('The magnitude before ∠ must be a real number.');
        z = polar(z.re, angle());
        if (peek() === '∠') fail('There are two ∠ signs together.');
        if (isJ(peek())) fail('Put + or − between the phasor and j.');
      }
      if (s > 0) return z;
      const w = C(-z.re, -z.im);
      return bracket ? tell(from, before, 'minus', [z], w) : w;
    }
    function pair() {
      skip();
      const from = i, before = used, list = [phasor()];
      while (parSign()) list.push(phasor());
      let z = list[0];
      if (list.length > 1) {      /* all of them together: two may cancel and leave the third */
        const r = parallel(list);
        if (r.open) zero('The impedances in parallel cancel here, an open circuit, so there is no finite value. If more are in parallel with them, write A ∥ B ∥ C with no inner brackets.');
        z = tell(from, before, '∥', list, r.z || C(1));
      }
      return z;
    }
    function product() {
      skip();
      const from = i, before = used;
      let z = pair();
      for (;;) {
        const ch = peek(), a = z;
        if (ch !== '*' && ch !== '/') return z;
        i++;
        if (ch === '*' && src[i] === '*') fail(POWER);
        const w = pair();
        if (ch === '/' && isZero(w)) zero(opts.vars ? 'This formula divides by zero.' : 'This entry divides by zero.');
        z = tell(from, before, ch === '*' ? '×' : '÷', [a, w], ch === '*' ? mul(a, w) : div(a, w));
        if (isZero(z) && !isZero(a) && !isZero(w)) zero('That number is too small.');
      }
    }
    function sum() {
      skip();
      const from = i, before = used;
      let z = product();
      for (;;) {
        const ch = peek(), a = z;
        if (ch !== '+' && ch !== '-') return z;
        i++;
        const w = product();
        z = tell(from, before, ch === '+' ? '+' : '−', [a, w], clean(ch === '+' ? add(a, w) : sub(a, w), Math.max(abs(a), abs(w))));
      }
    }
    if (peek() === undefined) fail(opts.vars ? 'Type a formula here, such as (A + B)/2.' : 'Type a number here.');
    const z = sum(), ch = peek();
    if (ch !== undefined) unknown(ch);
    if (!isFinite(z.re) || !isFinite(z.im)) zero('That number is too large.');
    return { z, angles };
  }
  /** Marks the plain angles in an entry with the unit they were typed in (° or rad), so the entry keeps its exact value. */
  function convertAngles(text, from, to, vars) {
    if (from === to) return text;
    let r;
    try { r = read(text, { unit: from, vars, shape: true }); } catch (e) { return text; }
    const chars = Array.from(String(text));
    for (const a of r.angles.slice().reverse()) chars.splice(a.at, 0, from === 'deg' ? '°' : ' rad');
    return chars.join('');
  }

  /* ═══ NUMBER FORMAT ═══ */
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(d => SUP[+d]).join('');
  const minus = s => String(s).replace('-', '−');
  const digits = (x, n = SIG) => { const v = Number(x.toPrecision(n)), [m, e] = String(v).split('e'); return v === 0 ? '0' : minus(m) + (e ? '×10' + sup(+e) : ''); };
  /** Power of ten (a multiple of 3) taken out of a very small or very large number; 0 for ordinary ones. */
  const round = m => Number(m.toPrecision(SIG));
  const decade = m => 3 * Math.floor(Number(m.toExponential().split('e')[1]) / 3);
  const expOf = m => (m === 0 || (m >= 1e-3 && m < 1e5)) ? 0 : decade(m);
  const UNIT_PREFIX = { '-12': 'p', '-9': 'n', '-6': 'µ', '-3': 'm', '0': '', '3': 'k', '6': 'M', '9': 'G' };
  /** Power of ten for a quantity with a unit: plain from 0.1 up to 9999.9, a prefix outside. */
  const unitExp = m => (m === 0 || (m >= 0.1 && m < 1e4)) ? 0 : decade(m);
  const tail = (e, unit) => unit && e in UNIT_PREFIX ? ' ' + UNIT_PREFIX[e] + unit : (e ? '×10' + sup(e) : '') + (unit ? ' ' + unit : '');
  const pick = (m, unit) => unit ? unitExp(round(m)) : expOf(round(m));
  /** A real number, with a unit's prefix or a power of ten when needed. */
  function real(x, unit = '', sig = SIG) { const e = pick(Math.abs(x), unit); return digits(x / 10 ** e, sig) + tail(e, unit); }
  /** An angle in the page's unit, in (−180°, 180°]. */
  function angle(rad, unit) {
    let a = Math.atan2(Math.sin(rad), Math.cos(rad));
    if (Math.abs(rad) <= Math.PI) a = rad;
    let v = unit === 'deg' ? +(a / DEG).toFixed(DEG_PLACES) : +a.toFixed(RAD_PLACES);
    if (unit === 'deg' && v === -180) v = 180;
    if (unit === 'rad' && v === -3.1416) v = 3.1416;
    return minus(String(v === 0 ? 0 : v)) + (unit === 'deg' ? '°' : ' rad');
  }
  /** An angle without wrapping (for sums such as 170° + 30° = 200°). */
  function angleRaw(rad, unit) {
    const v = unit === 'deg' ? +(rad / DEG).toFixed(DEG_PLACES) : +rad.toFixed(RAD_PLACES);
    return minus(String(v === 0 ? 0 : v)) + (unit === 'deg' ? '°' : ' rad');
  }
  /** 3 + j4, −j2, 5; brackets when a unit or power of ten applies to both parts. */
  function rect(raw, unit = '', sig = SIG) {
    const z = clean(raw);
    const e = pick(abs(z), unit), k = 10 ** e, a = digits(z.re / k, sig), b = digits(Math.abs(z.im) / k, sig), t = tail(e, unit);
    if (b === '0') return a + t;
    if (a === '0') return (z.im < 0 ? '−j' : 'j') + b + t;
    const s = a + (z.im < 0 ? '\u00a0−\u00a0j' : '\u00a0+\u00a0j') + b;   /* no line break inside a number */
    return t ? '(' + s + ')' + t : s;
  }
  /** 5∠53.13°, or 0 when the length is 0 (no angle then). */
  function phasor(z, ang, unit = '') {
    const m = abs(z);
    if (m === 0) return '0' + (unit ? ' ' + unit : '');
    const e = pick(m, unit), t = tail(e, unit), a = angle(arg(z), ang);
    if (unit && ang === 'rad') return digits(m / 10 ** e) + t + ' ∠' + a;
    return e && !unit ? '(' + digits(m / 10 ** e) + t + ')∠' + a : digits(m / 10 ** e) + '∠' + a + t;
  }

  /* ═══ LINEAR EQUATIONS ═══ */
  /** Solves M x = b by elimination with row swaps. Returns x, det, worst residual, condition number and the stages shown to
      the student; {singular:true, none, floating} when the equations are not independent;
      none is true when they contradict each other, {overflow:true} when the sizes are too far apart to work with. */
  function solve(M, b) {
    const n = M.length, stages = [];
    const size = M.map(r => Math.max(...r.map(abs)));
    const floating = M.every((r, i) => size[i] > 0 && abs(r.reduce(add, C(0))) <= 1e-9 * size[i]);
    const A = M.map((r, i) => r.concat([b[i]]));
    const scale = size.slice();
    let det = C(1);
    const bad = () => ({ singular: true, floating, none: contradict(M, b, size), emptyRow: size.findIndex(s => s === 0) });
    if (size.some(s => s === 0)) return bad();
    const snap = (text) => stages.push({ text, rows: A.map(r => r.slice()) });
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (abs(A[r][c]) / scale[r] > (1 + 1e-9) * abs(A[p][c]) / scale[p]) p = r;
      if (abs(A[c][c]) / scale[c] >= 0.1 * abs(A[p][c]) / scale[p]) p = c;       /* keep the written order when it is safe */
      if (abs(A[p][c]) / scale[p] < SINGULAR) return bad();
      const did = [];
      if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; [scale[p], scale[c]] = [scale[c], scale[p]]; det = C(-det.re, -det.im); did.push({ swap: [c, p] }); }
      det = mul(det, A[c][c]);
      for (let r = c + 1; r < n; r++) {
        const num = A[r][c], f = div(num, A[c][c]);
        if (isZero(f)) continue;
        for (let k = c; k <= n; k++) {
          const s = Math.max(abs(A[r][k]), abs(f) * abs(A[c][k]));
          A[r][k] = clean(sub(A[r][k], mul(f, A[c][k])), s);
        }
        A[r][c] = C(0);
        did.push({ row: r, from: c, f, num, den: A[c][c] });
      }
      if (did.length) snap(did);
    }
    const x = Array(n);
    for (let r = n - 1; r >= 0; r--) {
      let s = A[r][n];
      let big = abs(s);
      for (let k = r + 1; k < n; k++) { const t = mul(A[r][k], x[k]); big = Math.max(big, abs(t)); s = sub(s, t); }
      x[r] = div(clean(s, big), A[r][r]);
    }
    if (!x.every(finite) || !finite(det)) return { overflow: true };
    const top = Math.max(...x.map(abs));
    const xs = x.map(z => clean(z, top * 1e-2));
    /* residual: each row put back, compared with the largest term in that row */
    let residual = 0;
    M.forEach((r, i) => {
      const terms = r.map((m, k) => mul(m, x[k])), big = Math.max(abs(b[i]), ...terms.map(abs));
      if (big > 0) residual = Math.max(residual, abs(sub(terms.reduce(add, C(0)), b[i])) / big);
    });
    return { x: xs, det, residual, cond: condition(M, size), stages, tri: A };
  }
  /** True when dependent equations also contradict each other, so there is no solution at all. */
  function contradict(M, b, size) {
    const n = M.length, most = Math.max(...b.map(abs)) || 1;
    const A = M.map((r, i) => { const k = size[i] || 1; return r.map(z => C(z.re / k, z.im / k)).concat([C(b[i].re / most / k, b[i].im / most / k)]); });
    const bScale = Math.max(...A.map(r => abs(r[n]))) || 1;
    let row = 0;
    for (let c = 0; c < n && row < n; c++) {
      let p = row;
      for (let r = row + 1; r < n; r++) if (abs(A[r][c]) > abs(A[p][c])) p = r;
      if (abs(A[p][c]) < 1e-10) continue;
      [A[p], A[row]] = [A[row], A[p]];
      for (let r = row + 1; r < n; r++) { const f = div(A[r][c], A[row][c]); for (let k = c; k <= n; k++) A[r][k] = sub(A[r][k], mul(f, A[row][k])); }
      row++;
    }
    return A.slice(row).some(r => abs(r[n]) > 1e-9 * bScale);
  }
  /** Condition number (largest row sum of M × largest row sum of its inverse) after scaling each row to 1. */
  function condition(M, size) {
    const n = M.length, A = M.map((r, i) => r.map(z => C(z.re / size[i], z.im / size[i])).concat(r.map((_, k) => C(k === i ? 1 : 0))));
    const norm = rows => Math.max(...rows.map(r => r.reduce((s, z) => s + abs(z), 0)));
    const nA = norm(A.map(r => r.slice(0, n)));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c + 1; r < n; r++) if (abs(A[r][c]) > abs(A[p][c])) p = r;
      if (abs(A[p][c]) === 0) return Infinity;
      [A[p], A[c]] = [A[c], A[p]];
      const d = A[c][c];
      A[c] = A[c].map(z => div(z, d));
      for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; A[r] = A[r].map((z, k) => sub(z, mul(f, A[c][k]))); }
    }
    return nA * norm(A.map(r => r.slice(n)));
  }
  return { SIG, ROOT_MAX, ILL, DEG, C, add, sub, mul, div, abs, arg, conj, polar, isZero, finite, clean, chain, parallel, read, convertAngles, EntryError,
    real, angle, angleRaw, rect, phasor, digits, solve };
})();
if (typeof module !== 'undefined') module.exports = Engine;
