/* ═══ MATH TEXT ═══ writes math as page elements, never as markup.
   TOC: SETTING · NUMBERS · POLYNOMIALS · WHAT WAS TYPED
   In a math string: ^{…} power, _{…} subscript, ⟮top∣bottom⟯ stacked fraction, ‹words› upright words. */
const MT = (() => {
  const { h } = Draw, E = LaplaceEngine, { Q } = E;

  /* ═══ SETTING ═══ */
  const UPRIGHT = new Set(['sin', 'cos', 'tan', 'sinh', 'cosh', 'ln', 'log', 'exp', 'lim', 'Re', 'sqrt']);
  /** Turns a math string into one page element. */
  function m(str, cls = '') {
    let i = 0;
    const seq = stop => {
      const out = [];
      while (i < str.length && !stop.includes(str[i])) {
        const c = str[i];
        if ((c === '^' || c === '_') && str[i + 1] === '{') { i += 2; out.push(h(c === '^' ? 'sup' : 'sub', {}, seq('}'))); i++; continue; }
        if (c === '⟮') { i++; const top = seq('∣'); i++; const low = seq('⟯'); i++; out.push(h('span', { class: 'fr' }, h('span', { class: 'nu' }, top), h('span', { class: 'vh' }, ' over '), h('span', { class: 'de' }, low))); continue; }
        if (c === '‹') { const e = str.indexOf('›', i); out.push(str.slice(i + 1, e)); i = e + 1; continue; }
        const run = /^[A-Za-zα-ωΔ]+/.exec(str.slice(i));
        if (run) { if (UPRIGHT.has(run[0])) out.push(run[0]); else for (const x of run[0]) out.push(h('i', { class: 'v' }, x)); i += run[0].length; continue; }
        out.push(c); i++;
      }
      return out;
    };
    const parts = [];
    while (i < str.length) { parts.push(...seq('')); }
    return h('span', { class: ('m ' + cls).trim() }, parts);
  }

  /* ═══ NUMBERS ═══ three significant figures, or the exact value when it is short */
  const FIGS = 3, SHORT_COEF = 4, SHORT_POLE = 6;
  const tidy = t => t.replace(/ × 10\^(.*)$/, (_, e) => ' × 10^{' + e + '}').replace(/^(−?)1 × /, '$1').replace(/^(−?)(\d{5,})(?=\D|$)/, (_, s, d) => s + d.replace(/\B(?=(\d{3})+$)/g, ','));
  /** True when x can be written in full with at most k figures. */
  function short(x, k) {
    if (x instanceof Q) { let d = x.d; while (d % 2n === 0n) d /= 2n; while (d % 5n === 0n) d /= 5n; if (d !== 1n) return false; x = x.num(); }
    return Math.abs(+x.toPrecision(k) - x) <= 1e-13 * Math.abs(x);
  }
  const num = (x, k = SHORT_COEF) => tidy(E.sig(x, short(x, k) ? k : FIGS));
  /** Numbers of the problem itself: in full, or as a small fraction such as 1/3. */
  const pole = x => x instanceof Q && x.d < 100n && x.n < 1000n && x.n > -1000n && !short(x, SHORT_POLE) ? `${x.n}/${x.d}`.replace('-', '−') : num(x, SHORT_POLE);
  /** A frequency: 1,000 and up to the nearest whole number, so many cycles later the phase still fits. */
  const freq = w => short(w, SHORT_POLE) ? pole(w) : Math.abs(w) >= 1000 && Math.abs(w) < 1e6 ? tidy(E.sig(Math.round(w), 7)) : tidy(E.sig(w, FIGS));
  /** Fraction and decimal for the working: −4/3 = −1.33. */
  function value(x) {
    if (!(x instanceof Q)) return num(x);
    if (short(x, SHORT_COEF)) return num(x);
    const n = x.n < 0n ? -x.n : x.n;
    return x.d < 1000n && n < 100000n ? (x.n < 0n ? '−' : '') + `⟮${n}∣${x.d}⟯ = ${num(x)}` : num(x);
  }
  const zero = x => x instanceof Q ? x.zero : x === 0;
  const neg = t => t[0] === '−' ? t.slice(1) : '−' + t;
  /** a + b − c from signed pieces. */
  const join = list => { const L = list.filter(x => x !== '' && x !== '0'); return L.length ? L.map((t, i) => i ? (t[0] === '−' ? ' − ' + t.slice(1) : ' + ' + t) : t).join('') : '0'; };
  /** coefficient times body: 1 is not written. */
  function times(c, body) {
    if (!body) return c; if (/^−?\d+\/\d+$/.test(c)) return c[0] === '−' ? `−(${c.slice(1)})${body}` : `(${c})${body}`; if (c === '1') return body; if (c === '−1') return '−' + body;
    return c + (/10\^/.test(c) || /^(cos|sin)/.test(body) ? '\u202f' : /^[\d.]/.test(body) ? '·' : '') + body;
  }

  /* ═══ POLYNOMIALS ═══ */
  const power = (v, k) => k === 0 ? '' : k === 1 ? v : `${v}^{${k}}`;
  /** Polynomial, highest power first; p is lowest first. */
  const poly = (p, v = 's', f = pole) => join(p.map((c, i) => zero(c) ? '' : times(f(c), power(v, i))).reverse());
  const lin = ([a], v = 's') => zero(a) ? v : join([v, pole(a)]);
  /** The same polynomial with a number put in for s: 2(−2) + 3. */
  const put = (p, x) => (t => /^\([^()]*\)$/.test(t) ? t.slice(1, -1) : t)(join(p.map((c, i) => zero(c) ? '' : i === 0 ? pole(c) : times(pole(c), power(`(${x})`, i))).reverse()));
  /** Text the reader takes back exactly, for the entry box. */
  const plainNum = x => { if (!(x instanceof Q)) return String(+x.toPrecision(4)); if (x.d === 1n) return String(x.n); return short(x, 9) || x.d > 100000n ? String(+x.num().toPrecision(9)) : `(${x.n}/${x.d})`; };
  function plain(p) {
    const t = p.map((c, i) => { if (zero(c)) return ''; const n = plainNum(c), b = i === 0 ? '' : i === 1 ? 's' : 's^' + i; return !b ? n : n === '1' ? b : n === '-1' ? '-' + b : n + (/e/.test(n) ? '*' : '') + b; }).filter(Boolean).reverse();
    return t.length ? t.map((x, i) => i ? (x[0] === '-' ? ' - ' + x.slice(1) : ' + ' + x) : x).join('') : '0';
  }

  /* ═══ WHAT WAS TYPED ═══ the reader's own understanding, set as an equation */
  const PREC = { '+': 1, '-': 1, neg: 1, '*': 2, '/': 3, '^': 4 };
  const NAME = { w: 'ω', pi: 'π' };
  /** Writes the parsed entry back. min is the binding strength around it. */
  function typed(n, min = 0) {
    const wrap = (t, p) => p < min ? `(${t})` : t;
    switch (n.o) {
      case 'num': return n.v.replace(/[eE]([+-]?)(\d+)$/, (_, s, d) => ' × 10^{' + (s === '-' ? '−' : '') + d + '}');
      case 'id': return NAME[n.v] || n.v;
      case 'degree': return '°';
      case 'neg': return wrap('−' + typed(n.a, 2), 1);
      case '+': return wrap(typed(n.a, 1) + ' + ' + typed(n.b, 2), 1);
      case '-': return wrap(typed(n.a, 1) + ' − ' + typed(n.b, 2), 1);
      case '/': return `⟮${typed(n.a)}∣${typed(n.b)}⟯`;
      case '*': { if (n.b.o === 'degree') return typed(n.a, 2) + '°'; if (n.a.o === 'neg') return wrap('−' + typed({ o: '*', a: n.a.a, b: n.b }, 2), 1); const a = typed(n.a, 2), b = typed(n.b, 2); return wrap(a + (/^[\d.−]/.test(b) || (/\d$/.test(a) && /^10\^/.test(b)) ? ' · ' : /[a-zπω}⟯\d]$/.test(a) && /^(sin|cos|exp|ln|log|sqrt|tan|u\(|δ|e\^)/.test(b) ? '\u202f' : '') + b, 2); }
      case '^': { const a = typed(n.a, 5), k = typed(n.b); return `${/⟮/.test(a) && a[0] !== '(' ? `(${a})` : a}^{${k}}`; }
      case 'f': return n.v === 'exp' ? `e^{${typed(n.a)}}` : n.v === 'sqrt' ? `√(${typed(n.a)})` : `${n.v}(${typed(n.a)})`;
    }
    return '';
  }
  /** 7/4 and 4/3 for the exact line under an answer; '' when x is not a small fraction. */
  const fraction = x => x instanceof Q && x.d < 1000n && (x.n < 0n ? -x.n : x.n) < 10000n ? (x.n < 0n ? '−' : '') + (x.d === 1n ? `${x.n < 0n ? -x.n : x.n}` : `⟮${x.n < 0n ? -x.n : x.n}∣${x.d}⟯`) : '';
  return { fraction, m, num, pole, freq, value, zero, neg, join, times, power, poly, lin, put, plain, plainNum, typed, short };
})();
if (typeof module !== 'undefined') module.exports = MT;
