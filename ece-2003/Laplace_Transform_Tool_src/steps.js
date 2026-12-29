/* ═══ WORKING ═══ turns the engine's exact results into the lines a student would write.
   TOC: POLES · TIME FUNCTIONS · INVERSE STEPS · FORWARD STEPS · FACTORING STEPS
   Every step is {title, line, more:[lines or elements]}: title and line show, more opens on a press. */
const Steps = (() => {
  const { h } = Draw, E = LaplaceEngine, { Q, q, poly: P } = E, { m, num, pole, freq, value, zero, neg, join, times, power, poly, lin, put } = MT;
  const LETTERS = 'ABCDEGHKLMPQR';           /* names of the coefficients; F and N already mean something */
  let FN = 'F(s)';                           /* what the function being split is called: F(s), V(s), or G(s) inside a delay */
  const NOISE = 1e-12;                       /* a decimal this far under its neighbours is rounding, not a term */
  const MATCH_MAX = 7;                       /* largest degree for which the matching equations are written out */
  const big = x => (x instanceof Q ? x.num() : x);
  const w1 = t => m(`‹${t}›`);

  /* ═══ POLES ═══ */
  /** One entry per pole or pole pair: {kind:'real', p} for s + p, {kind:'pair', al, w, c0} for s² + 2αs + c0. */
  function pieces(factors) {
    const out = [];
    for (const { f, m: k } of factors) {
      if (P.deg(f) === 1) { out.push({ kind: 'real', p: f[0], m: k, exact: true, f }); continue; }
      for (const r of E.rootsOf(f)) {
        if (r.im === 0) out.push({ kind: 'real', p: r.re === 0 ? 0 : -r.re, m: k, exact: false });
        else out.push(P.deg(f) === 2 ? { kind: 'pair', al: r.alpha, w: r.im, b2: r.beta2, c0: f[0], m: k, exact: true, f } : { kind: 'pair', al: -r.re, w: r.im, b2: r.im * r.im, c0: r.re * r.re + r.im * r.im, m: k, exact: false });
      }
    }
    return out.sort((a, b) => (a.kind === 'pair') - (b.kind === 'pair') || (a.kind === 'real' ? Math.abs(big(a.p)) - Math.abs(big(b.p)) : big(a.c0) - big(b.c0)));
  }
  const twice = x => x instanceof Q ? x.mul(q(2)) : 2 * x;
  const quad = c => poly([c.c0, twice(c.al), q(1)]);
  /** The factor of D(s) that belongs to a pole. alone: no brackets needed. */
  const fac = (c, k = c.m, alone = false) => {
    const b = c.kind === 'real' ? lin([c.p, q(1)]) : quad(c), plain = b === 's';
    return (plain || (alone && k === 1) ? b : `(${b})`) + (k > 1 ? `^{${k}}` : '');
  };
  const product = L => L.length === 1 ? fac(L[0], L[0].m, true) : L.map(c => fac(c)).join('');
  const at = c => c.kind === 'real' ? pole(c.p instanceof Q ? c.p.neg() : c.p === 0 ? 0 : -c.p) : `${zero(c.al) ? '' : neg(pole(c.al)) + ' '}± j${freq(c.w) === '1' ? '1' : freq(c.w)}`;
  const TIMES = ['', '', 'twice', 'three times', 'four times', 'five times', 'six times'];
  const where = c => `s = ${at(c)}` + (c.m > 1 ? ` (‹${TIMES[c.m] || c.m + ' times'}›)` : '');

  /* ═══ TIME FUNCTIONS ═══ */
  const expo = (p, T) => { if (zero(p)) return ''; const a = pole(p instanceof Q ? p.neg() : -p), f = /^(−?)(\d+)\/(\d+)$/.exec(a); if (f) return `e^{${f[1]}${f[2] === '1' ? '' : f[2]}${T}/${f[3]}}`; return `e^{${a === '1' ? '' : a === '−1' ? '−' : a}${/10\^/.test(a) ? ' ' : ''}${T}}`; };
  const clean = L => { const top = Math.max(...L.map(Math.abs), 0); return L.map(x => Math.abs(x) < NOISE * top ? 0 : x); };
  const wave = (name, w, T) => `${name}\u202f${freq(w) === '1' ? '' : freq(w)}${T}`;
  const realTerm = (c, n, p, T) => zero(c) ? '' : times(num(c), power(T, n) + expo(p, T));
  /** e^(−αt)(P cos ωt + S sin ωt), written the shortest way. */
  function pairTerm(P0, S0, p, w, T) {
    const n0 = P0.length, all = clean([...P0, ...S0]), C = all.slice(0, n0), S = all.slice(n0), ex = expo(p, T);
    const side = (L, name) => { const k = L.map((x, i) => x ? times(num(x), power(T, i)) : '').filter(Boolean); if (!k.length) return null; return { many: k.length > 1, t: k.length > 1 ? `(${join(k)})\u202f${wave(name, w, T)}` : null, c: L.find(x => x), n: L.findIndex(x => x), name }; };
    const list = [side(C, 'cos'), side(S, 'sin')].filter(Boolean), one = (x, e) => x.many ? e + x.t : times(num(x.c), power(T, x.n) + e + (power(T, x.n) + e ? '\u202f' : '') + wave(x.name, w, T));
    if (!list.length) return '';
    if (list.length === 1) return one(list[0], ex);
    const both = join(list.map(x => one(x, '')));
    return ex ? `${ex}(${both})` : both;
  }
  /** Terms of one block with their coefficients: exact where the poles are exact. */
  function expand(b) {
    const list = pieces(b.factors), out = []; let k = 0;
    const name = () => LETTERS[k++] || 'K_{' + (k - LETTERS.length) + '}';
    for (const c of list) {
      const part = c.exact && b.parts.find(x => x.f === c.f || (x.f.length === c.f.length && x.f.every((v, i) => v.eq(c.f[i]))));
      const terms = [];
      for (let j = c.m; j >= 1; j--) {
        const top = part ? part.tops.find(x => x.k === j).top : null, z = q(0);
        if (c.kind === 'real') {
          const v = top ? top[0] || z : residue(b, -c.p, 0)[0];
          let fact = 1; for (let i = 2; i < j; i++) fact *= i;
          terms.push({ c, k: j, names: [name()], vals: [v], n: j - 1, over: fact, coef: v instanceof Q ? v.div(q(fact)) : v / fact });
        } else {
          let B, C; if (top) { B = top[1] || z; C = top[0] || z; } else { const [x, y] = residue(b, -c.al, c.w); B = 2 * x; C = -2 * y * c.w + 2 * x * c.al; }
          terms.push({ c, k: j, names: [name(), name()], vals: [B, C] });
        }
      }
      c.terms = terms; out.push(...terms);
    }
    for (const c of list) if (c.kind === 'pair') {
      const a = -big(c.al), s = b.shapes.find(x => x.type === 'osc' && Math.abs(x.a - a) <= 1e-9 * (Math.abs(a) + c.w) && Math.abs(x.w - c.w) <= 1e-9 * c.w);
      c.shape = s || { P: [0], S: [0] };
    }
    return { list, terms: out };
  }
  /** Coefficient of 1/(s − z) for a simple pole z, in decimals. */
  function residue(b, re, im) {
    const ev = p => p.reduceRight(([x, y], c) => [x * re - y * im + c.num(), x * im + y * re], [0, 0]);
    const [a, c] = ev(b.remainder), [u, v] = ev(P.pder(b.D)), g = u * u + v * v; return [(a * u + c * v) / g, (c * u - a * v) / g];
  }
  const pieceTime = (c, T) => c.kind === 'real' ? join(c.terms.map(t => realTerm(t.coef, t.n, c.p, T))) : pairTerm(c.shape.P, c.shape.S, c.al, c.w, T);
  /** f(t) for the whole answer. */
  function timeText(I) {
    if (I.blocks.length === 1 && I.blocks[0].t0.zero && !I.blocks[0].impulse.zero && I.blocks[0].x.list.length) return blockText(I.blocks[0], false);
    const single = I.blocks.length === 1 && I.blocks[0].t0.zero;
    const parts = I.blocks.map(b => blockText(b, single));
    return (parts.length ? join(parts) : '0') + (single ? ',  t ≥ 0' : '');
  }
  /** One block: impulse, then the rest times its step (left off when it is the only block). */
  function blockText(b, single) {
      const T = b.t0.zero ? 't' : `(${join(['t', neg(pole(b.t0))])})`, list = b.x.list.map(c => pieceTime(c, T)).filter(x => x && x !== '0');
      const imp = zero(b.impulse) ? '' : times(num(b.impulse), b.t0.zero ? 'δ(t)' : `δ${T}`), body = join(list);
      const step = 'u' + (b.t0.zero ? '(t)' : T), many = / [+−] /.test(body.replace(/\([^()]*\)/g, ''));
      return join([imp, !list.length ? '' : single ? body : many ? `[${body}]${step}` : body === '1' ? step : body === '−1' ? '−' + step : body + '\u202f' + step]);
  }
  /** The answer with fractions in place of decimals, when every pole is real and some number was rounded. */
  function fractionText(I) {
    const all = I.blocks.flatMap(b => b.x.list), T = all.flatMap(c => c.terms || []); if (I.blocks.length !== 1 || !I.blocks[0].t0.zero || !I.blocks[0].impulse.zero || !all.length || all.some(c => c.kind !== 'real' || !c.exact) || !T.some(t => !MT.short(t.coef, 4))) return '';
    const F = T.filter(t => !zero(t.coef)).map(t => [MT.fraction(t.coef), power('t', t.n) + expo(t.c.p, 't')]); if (F.some(x => !x[0])) return '';
    return join(F.map(([c, b]) => !b ? c : c === '1' ? b : c === '−1' ? '−' + b : c + b));
  }

  /* ═══ INVERSE STEPS ═══ C28's plan */
  const frac = (a, b) => b === '1' ? a : `⟮${a}∣${b}⟯`;
  /** A coefficient's place in the expansion: A/(s + 2)². */
  const slot = t => frac(t.names.length === 1 ? t.names[0] : `${t.names[0]}s + ${t.names[1]}`, fac(t.c, t.k, true));
  const filled = t => { const top = t.names.length === 1 ? num(t.vals[0]) : poly([t.vals[1], t.vals[0]], 's', num); if (top === '0') return ''; const minus = top[0] === '−' && !/ [+−] /.test(top); return (minus ? '−' : '') + frac(minus ? top.slice(1) : top, fac(t.c, t.k, true)); };
  /** The five steps for one block e^(−t₀s)·N/D. info: what happened to the typed fraction. */
  function inverse(b, info, th, open, nm = { f: 'f(t)', F: 'F(s)' }) {
    const { list, terms } = b.x, S = [], N = b.remainder, D = b.D, proper = P.deg(b.N) < P.deg(D), allExact = list.every(c => c.exact);
    FN = nm.F; const inner = nm.F === 'G(s)';
    if (inner) S.push({ title: b.t0.zero ? 'Take the part with no delay' : 'Set the delay aside', line: m(`${b.t0.zero ? '' : delay(b.t0)}G(s),   G(s) = ${P.deg(D) ? frac(poly(b.N, 's', num), product(list)) : num(b.impulse)}`), more: b.t0.zero ? [w1('Call this fraction G(s) and invert it by itself.')] : [m('e^{−t_{0}s}G(s) ↔ g(t − t_{0})\u202fu(t − t_{0})'), m(`‹Invert› G(s) ‹by itself to get› g(t)‹, then put› t − ${pole(b.t0)} ‹in place of› t‹. The delay is› ${pole(b.t0)}‹ s.›`)] });
    if (P.deg(D) === 0) { S.push({ title: 'Read the table', line: m(`${num(b.impulse)} ↔ ${times(num(b.impulse), 'δ(t)')}`), more: [w1('A plain number is an impulse: δ(t) ↔ 1.')] }); return S; }
    if (!proper) S.push({ title: 'Divide first', line: m(`${nm.F} = ${num(b.impulse)} + ${frac(poly(N), product(list))}`), more: [w1('The top’s degree is not less than the bottom’s, so divide before splitting. The number in front is an impulse: '), m(`${num(b.impulse)} ↔ ${times(num(b.impulse), 'δ(t)')}`)] });
    /* 1 */
    const notes = [];
    if (info && info.lead) notes.push(m(`‹The bottom starts with› ${times(num(info.lead), power('s', P.deg(D) + (info.cut || 0)))}‹, so divide top and bottom by› ${num(info.lead)}‹ first.›`));
    if (info && info.cut) notes.push(w1('The top and the bottom share a factor. It cancels, so that pole leaves no term.'));
    notes.push(m(`D(s) = ${poly(D)}`));
    for (const c of list) notes.push(m(c.kind === 'real' ? `${where(c)}‹: ${zero(c.p) ? (c.m > 1 ? 'a ramp or steeper' : 'a constant') : big(c.p) > 0 ? 'decays' : 'grows'}${c.m > 1 && !zero(c.p) ? ', with powers of t in front' : ''}›` : `${where(c)}‹: ${zero(c.al) ? (c.m > 1 ? 'swings, and grows with t' : 'swings forever') : big(c.al) > 0 ? 'swings and dies out' : 'swings and grows'}› (Δ = b^{2} − 4c = ${num(c.exact ? twice(c.al).mul(twice(c.al)).sub(c.c0.mul(q(4))) : -4 * c.b2)} < 0)`));
    if (!allExact) notes.push(w1('Some roots are not fractions, so they are written as decimals.'));
    if (open && P.deg(D) > 1) notes.push(h('button', { class: 'quiet', onclick: open }, 'See this D(s) factored step by step'));
    S.push({ title: 'Factor D(s)', line: m(`D(s) = ${product(list)}`), more: notes });
    /* 2 */
    const left = proper ? nm.F : frac(poly(N), product(list)), why = [], single = list.length === 1 && P.deg(N) < (list[0].kind === 'pair' ? 2 : 1), pr = terms.find(t => t.names.length === 2);
    if (list.some(c => c.kind === 'real' && c.m === 1)) why.push(w1('A simple pole gets one number on top.'));
    if (list.some(c => c.m > 1)) why.push(w1('A repeated pole gets one term for each power, the highest first.'));
    if (pr) why.push(m('‹A complex pair keeps its quadratic whole, with a top of the form› ' + `${pr.names[0]}s + ${pr.names[1]}‹.›`));
    if (single) S.push({ title: 'One term already', line: m('‹There is nothing to split›'), more: [m(`${proper ? left + ' = ' : ''}${frac(poly(N), product(list))} ${list[0].m > 1 && pr ? '‹needs a table line and a property: see the next step.›' : '‹is one line of the table.›'}`)] });
    else S.push({ title: 'One term for each pole', line: m(`${left} = ${terms.map(slot).join(' + ')}`), more: why });
    /* 3 */
    if (!single) S.push({ title: 'Find the coefficients', line: m(terms.flatMap(t => t.names.map((n, i) => `${n} = ${num(t.vals[i])}`)).join(',   ')), more: coefficients(b, allExact) });
    /* 4 */
    const back = join([zero(b.impulse) ? '' : times(num(b.impulse), 'δ(t)'), ...list.map(c => pieceTime(c, 't'))]);
    S.push({ title: 'Read the table', line: m(`${nm.f} = ${back}` + (inner || !b.impulse.zero ? '' : ',  t ≥ 0')), more: [...table(list), ...(single && pr && list[0].m === 1 ? [residueRoute(b, list[0])] : [])] });
    if (inner) S.push({ title: b.t0.zero ? 'Switch it on at t = 0' : 'Put the delay back', line: m(blockText(b, false)), more: [m(b.t0.zero ? 'g(t)\u202fu(t)' : `g(t − ${pole(b.t0)})\u202fu(t − ${pole(b.t0)})‹: 0 until› t = ${pole(b.t0)}‹ s, then› g ‹starts from its beginning.›`)] });
    if (th) S.push({ title: inner ? 'Check the start and the end of the whole answer' : 'Check the start and the end', cls: 'idea3', line: theoremLine(th), more: theoremMore(th) });
    return S;
  }
  /** The quotient rule with its numbers in: (N′Q − NQ′)/Q². */
  function slope(N, rest, x) {
    let R = [q(1)]; for (const c of rest) for (let i = 0; i < c.m; i++) R = P.pmul(R, c.f);
    const [n0, n1, r0, r1] = [N, P.pder(N), R, P.pder(R)].map(p => P.peval(p, x)), b = v => v.sign() < 0 ? `(${pole(v)})` : pole(v); if (!rest.length) return ` = ⟮d∣ds⟯(${poly(N)})|_{s = ${pole(x)}}`;
    return ` = ⟮N′Q − NQ′∣Q^{2}⟯ = ⟮${b(n1)} · ${b(r0)} − ${b(n0)} · ${b(r1)}∣${b(r0)}^{2}⟯`;
  }
  /** How each coefficient is found. */
  function coefficients(b, exact) {
    const { list, terms } = b.x, out = [], N = b.remainder;
    for (const t of terms) if (t.c.kind === 'real' && t.k === t.c.m) {
      const c = t.c, s0 = at(c), rest = list.filter(x => x !== c), A = t.names[0], cover = fac(c, c.m);
      if (!exact) { out.push(m(`${A} = ${cover}${FN} ‹at› s = ${s0}‹:› ${A} = ${num(t.vals[0])}`)); continue; }
      const x = c.p.neg(), sub = x.zero ? '0' : pole(x), top = P.peval(N, x);
      const low = rest.map(r => { const v = r.kind === 'real' ? x.add(r.p) : P.peval(r.f, x); return `(${pole(v)})` + (r.m > 1 ? `^{${r.m}}` : ''); });
      const covered = rest.length ? frac(poly(N), product(rest)) : poly(N);
      const nums = low.length === 1 ? low[0].replace(/^\((.*)\)$/, '$1') : low.join('');
      const first = P.deg(N) > 0 ? put(N, sub) : '', line = `${A} = ${cover}${FN}|_{s = ${s0}} = ${covered}|_{s = ${s0}}` + (rest.length ? ` = ${frac(first || pole(top), nums)}` : first ? ` = ${first}` : '') + (rest.length && !first && nums === '1' ? '' : ` = ${value(t.vals[0])}`);
      out.push(h('div', { class: 'line' }, h('b', {}, m(A), ' by cover-up'), m(line)));
    }
    if (!exact) { out.push(w1('The poles are decimals here, so the same rule is worked in decimals. For a complex pair, the residue route below gives the top.')); }
    const rest = terms.filter(t => t.c.kind === 'pair' || t.k < t.c.m);
    for (const t of terms) if (exact && t.c.kind === 'real' && t.k < t.c.m) {
      const j = t.c.m - t.k, d = j === 1 ? '⟮d∣ds⟯' : `⟮1∣${j}!⟯⟮d^{${j}}∣ds^{${j}}⟯`;
      out.push(h('div', { class: 'line' }, h('b', {}, m(t.names[0]), j === 1 ? ' by one derivative' : ` by ${['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'][j]} derivatives`), m(`${t.names[0]} = ${d}[${fac(t.c, t.c.m)}${FN}]|_{s = ${at(t.c)}}${j === 1 ? slope(N, list.filter(x => x !== t.c), t.c.p.neg()) : ''} = ${value(t.vals[0])}`)));
    }
    if (exact && list.length > 1 && terms.some(t => t.c.kind === 'real' && t.k === t.c.m - 1)) out.push(m('‹In the derivative,› N ‹is the top of› ' + FN + ' ‹and› Q ‹is the rest of the bottom, with this pole’s factor covered.›', 'small'));
    if (exact && rest.length && P.deg(b.D) <= MATCH_MAX) out.push(matching(b, terms, rest));
    for (const c of list) if (c.kind === 'pair' && c.m === 1) out.push(residueRoute(b, c));
    return out;
  }
  /** Multiply through by D(s) and match the powers of s. */
  function matching(b, terms, rest) {
    const { list } = b.x, dim = P.deg(b.D), rows = Array.from({ length: dim }, () => []), known = new Set(terms.filter(t => !rest.includes(t)).flatMap(t => t.names));
    const shown = [];
    for (const t of terms) {
      let mul = [q(1)]; const text = [];
      for (const c of list) { const k = c === t.c ? c.m - t.k : c.m; for (let i = 0; i < k; i++) mul = P.pmul(mul, c.f); if (k) text.push(fac(c, k)); }
      shown.push((t.names.length === 1 ? t.names[0] : `(${t.names[0]}s + ${t.names[1]})`) + text.join(''));
      t.names.forEach((n, i) => mul.forEach((v, j) => { const r = t.names.length === 2 && i === 0 ? j + 1 : j; if (!v.zero) rows[r].push([n, v]); }));
    }
    const eq = rows.map((r, j) => h('div', {}, m(`${j ? power('s', j) : '‹constant›'}: ${join(r.map(([n, v]) => times(pole(v), n)))} = ${pole(b.remainder[j] || q(0))}`))).reverse();
    return h('div', { class: 'line' }, h('b', {}, rest.length === terms.length ? 'By matching' : m([...new Set(rest.flatMap(t => t.names))].join(', ') + ' ‹by matching›')), m(`${poly(b.remainder)} = ${shown.join(' + ')}`), h('div', { class: 'small' }, 'Each power of s must match on the two sides:'), ...eq,
      m('‹so› ' + rest.flatMap(t => t.names.map((n, i) => `${n} = ${value(t.vals[i])}`)).join(',   ') + (known.size ? `‹, using› ${[...known].join(', ')} ‹from above›` : '')));
  }
  /** Today's tool finds a pair from its complex residue; it stays, folded. */
  function residueRoute(b, c) {
    const [x, y] = residue(b, -big(c.al), c.w), r = Math.hypot(x, y), th = Math.atan2(y, x), deg = th * 180 / Math.PI, [B, C] = [2 * x, -2 * y];
    const cx = clean([x, y]), kt = join([cx[0] ? num(cx[0]) : '', cx[1] ? (cx[1] < 0 ? '−' : '') + 'j' + num(Math.abs(cx[1])) : '']);
    return h('details', { class: 'sub' }, h('summary', {}, 'The residue route for the complex pair'),
      h('div', { class: 'line' }, w1('K, the residue, is the number that goes over s − s₁. It is cover-up again, with a complex number put in for s.'), m(`K = (s − s_{1})${FN}|_{s = s_{1}},   s_{1} = ${zero(c.al) ? '' : neg(pole(c.al)) + ' + '}j${freq(c.w)}`), m(`K = ${kt} = ${num(r)}∠${num(+deg.toFixed(2))}°`),
        m(`f(t)‹ from the pair› = 2|K|e^{−αt}\u202fcos(βt + ∠K) = ${times(num(2 * r), expo(c.al, 't') + (zero(c.al) ? '' : '\u202f') + 'cos')}(${freq(c.w) === '1' ? '' : freq(c.w)}t ${deg < 0 ? '−' : '+'} ${num(Math.abs(+deg.toFixed(2)))}°)`),
        m(`‹Over the quadratic the top is› ${c.terms[0].names[0]}s + ${c.terms[0].names[1]}‹, with› ${c.terms[0].names[0]} = 2Re{K} = ${num(B)} ‹and› ${c.terms[0].names[1]} = 2(α\u202fRe{K} − β\u202fIm{K}) = ${num(c.terms[0].vals[1])}`),
        m(`‹The same thing as› ${pairTerm([B], [C], c.al, c.w, 't') || '0'}`)));
  }
  /** Each term with its table pair. */
  function table(list) {
    const out = [];
    for (const c of list) {
      if (c.kind === 'real') { for (const t of c.terms) if (!zero(t.vals[0])) out.push(h('div', { class: 'line' }, m(`${filled(t)} ↔ ${realTerm(t.coef, t.n, c.p, 't')}`), h('span', { class: 'small' }, ` pair ${zero(c.p) ? (t.n === 0 ? 2 : t.n === 1 ? 3 : 4) : t.n === 0 ? 5 : t.n === 1 ? 6 : 7}`))); continue; }
      const a = pole(c.al), w = freq(c.w), sq = zero(c.al) ? `s^{2}` : `(${lin([c.al, q(1)])})^{2}`, low = `${sq} + ${w === '1' ? '1' : w + '^{2}'}`, shift = zero(c.al) ? 's' : lin([c.al, q(1)]);
      const L = [];
      if (!zero(c.al)) L.push(m(`‹Complete the square:› ${quad(c)} = ${low},   α = ${a},  β = ${w}`)); else L.push(m(`${quad(c)}: ‹no damping›,   β = ${w}`));
      for (const t of c.terms) {
        const [B, C] = t.vals, Bn = big(B), rest = big(C) - Bn * big(c.al), [b1, r1] = clean([Bn, rest]), g = r1 / c.w, den = t.k === 1 ? low : `[${low}]^{${t.k}}`;
        const two = [b1 ? times(num(b1), frac(shift, den)) : '', r1 ? times(num(g), frac(w, den)) : ''];
        if (!b1 && !r1) continue;
        L.push(m(`${filled(t) || '0'} = ${join(two)}`));
        if (t.k === 1) L.push(m(`↔ ${pairTerm([b1], [g], c.al, c.w, 't')}`), h('span', { class: 'small' }, (b1 && g ? 'pairs ' : 'pair ') + (zero(c.al) ? (b1 && g ? '8 and 9' : b1 ? 9 : 8) : b1 && g ? '10 and 11' : b1 ? 11 : 10) + (zero(c.al) ? ', ω = β' : ', a = α and ω = β')));
        if (t.k === 2) L.push(m(`⟮s + α∣[(s + α)^{2} + β^{2}]^{2}⟯ ↔ ⟮t e^{−αt}\u202fsin\u202fβt∣2β⟯`), m(`⟮β∣[(s + α)^{2} + β^{2}]^{2}⟯ ↔ ⟮e^{−αt}(sin\u202fβt − βt\u202fcos\u202fβt)∣2β^{2}⟯`), h('span', { class: 'small' }, 'from pairs 8, 12 and 13'));
        if (t.k === 3) L.push(m('⟮s + α∣[(s + α)^{2} + β^{2}]^{3}⟯ ↔ ⟮t\u202fe^{−αt}(sin\u202fβt − βt\u202fcos\u202fβt)∣8β^{3}⟯'), m('⟮β∣[(s + α)^{2} + β^{2}]^{3}⟯ ↔ ⟮e^{−αt}[(3 − β^{2}t^{2})sin\u202fβt − 3βt\u202fcos\u202fβt]∣8β^{4}⟯'), h('span', { class: 'small' }, 'from the lines for the square, with t·f(t) ↔ −dF(s)/ds'));
        if (t.k > 3) L.push(w1('Each higher power brings one more factor of t, from t·f(t) ↔ −dF(s)/ds. This tool works it out; it is not a table line.'));
      }
      if (c.m > 1) L.push(m(`‹Together:› ${pieceTime(c, 't')}`));
      out.push(h('div', { class: 'line' }, ...L.map(x => h('div', {}, x))));
    }
    return out;
  }

  /* start and end of f(t) */
  const mark = ok => h('b', { class: ok ? 'good' : 'bad' }, ok ? ' ✓' : ' ✗');
  /** th: {initial, initialWhy, final, finalWhy, f0, fEnd}; f0 and fEnd come from the answer itself. */
  function theoremLine(th) {
    const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1e-300, Math.abs(a), Math.abs(b), th.scale || 0);
    const A = th.initial ? [m(`${th.name}(0^{+}) = ${num(th.initial)}`), mark(near(big(th.initial), th.f0))] : [m(`${th.name}(0^{+})‹: theorem does not apply›`)];
    const B = th.final ? [m(`${th.name}(∞) = ${num(th.final)}`), mark(near(big(th.final), th.fEnd))] : [m(`${th.name}(∞)‹: theorem does not apply›`)];
    return h('span', {}, h('span', { class: 'nb' }, 'Start: ', ...A), '\u2003', h('span', { class: 'nb' }, 'End: ', ...B));
  }
  function theoremMore(th) {
    return [h('div', { class: 'line' }, h('b', {}, 'Initial value theorem'), m(`${th.name}(0^{+}) = lim_{s→∞} s${th.up}(s)`), th.initial ? m(`‹gives› ${num(th.initial)}‹, and the answer at› t = 0^{+} ‹is› ${num(Math.abs(th.f0) < NOISE * (th.scale || 1) ? 0 : th.f0)}`) : w1(th.initialWhy)),
      h('div', { class: 'line' }, h('b', {}, 'Final value theorem'), m(`${th.name}(∞) = lim_{s→0} s${th.up}(s)`), th.final ? m(`‹gives› ${num(th.final)}‹, and the answer settles at› ${num(Math.abs(th.fEnd) < NOISE * (th.scale || 1) ? 0 : th.fEnd)}`) : w1(th.finalWhy))];
  }

  /* ═══ FORWARD STEPS ═══ */
  const delay = t0 => t0.zero ? '' : `e^{${pole(t0) === '1' ? '−' : neg(pole(t0))}s}`;
  /** One group of the transform: its time text, its F(s) text, its table pair. */
  function group(g) {
    const T = g.t0.zero ? 't' : `(${join(['t', neg(pole(g.t0))])})`, U = 'u' + (g.t0.zero ? '(t)' : T), al = g.a && g.a.neg();
    if (g.kind === 'impulse') return { time: times(num(g.c), 'δ' + (g.t0.zero ? '(t)' : T)), s: g.t0.zero ? num(g.c) : times(num(g.c), delay(g.t0)), pair: 1, rule: g.t0.zero ? 'δ(t) ↔ 1' : 'δ(t − t_{0}) ↔ e^{−t_{0}s}' };
    const den = k => g.kind === 'exp' ? (g.a.zero ? power('s', k) : k === 1 ? lin([al, q(1)]) : `(${lin([al, q(1)])})^{${k}}`) : null, dl = delay(g.t0);
    if (g.kind === 'exp') {
      const top = num(g.N[0] || q(0)), minus = top[0] === '−', c = realTerm(g.c.re, g.n, al, T);
      const n = g.n, z = g.a.zero;
      return { time: c === '1' ? U : c === '−1' ? '−' + U : c + '\u202f' + U, s: (minus ? '−' : '') + dl + frac(minus ? top.slice(1) : top, den(n + 1)), pair: z ? (n === 0 ? 2 : n === 1 ? 3 : 4) : n === 0 ? 5 : n === 1 ? 6 : 7,
        rule: z ? (n === 0 ? 'u(t) ↔ ⟮1∣s⟯' : n === 1 ? 't u(t) ↔ ⟮1∣s^{2}⟯' : 't^{n}u(t) ↔ ⟮n!∣s^{n + 1}⟯') : n === 0 ? 'e^{−at}u(t) ↔ ⟮1∣s + a⟯' : n === 1 ? 't e^{−at}u(t) ↔ ⟮1∣(s + a)^{2}⟯' : 't^{n}e^{−at}u(t) ↔ ⟮n!∣(s + a)^{n + 1}⟯', where: (z ? '' : `a = ${pole(al)}`) + (n > 1 ? (z ? '' : ',  ') + `n = ${n}` : '') };
    }
    const co = clean([g.cos.num(), g.sin.num()]), P0 = Array(g.n).fill(0).concat(co[0]), S0 = Array(g.n).fill(0).concat(co[1]), w = freq(g.w.num());
    const sq = g.a.zero ? 's^{2}' : `(${lin([al, q(1)])})^{2}`, base = `${sq} + ${w === '1' ? '1' : /10\^/.test(w) || w.length > 5 ? `(${w})^{2}` : w + '^{2}'}`;
    const top = poly(g.N, 's', num), both = co[0] && co[1], sh = lin([al, q(1)]), lead = both && !g.n && !g.a.zero ? join([co[0] === 1 ? `(${sh})` : co[0] === -1 ? `−(${sh})` : `${num(co[0])}(${sh})`, times(num(co[1]), w)]) : !g.n && co[0] && !g.a.zero && Math.abs(co[0]) !== 1 ? `${num(co[0])}(${sh})` : '';
    const minus = top[0] === '−' && !/ [+−] /.test(top);
    return { time: ((x) => / [+−] /.test(x.replace(/\([^()]*\)/g, '')) ? `(${x})` : x)(pairTerm(P0, S0, al, g.w.num(), T)) + '\u202f' + U, s: (minus ? '−' : '') + dl + frac(minus ? top.slice(1) : top, g.n ? `[${base}]^{${g.n + 1}}` : base), first: lead && dl + frac(lead, base), many: both, where: (g.a.zero ? '' : `α = ${pole(al)},  `) + `ω = ${w}`,
      pair: g.n > 1 ? `${co[0] && co[1] ? '8 and 9' : co[1] ? 8 : 9}, multiplied by t ${['', '', 'twice', 'three times'][g.n] || g.n + ' times'}${g.a.zero ? '' : ', with the frequency shift'}` : g.n ? (co[0] && co[1] ? '12 and 13' : co[1] ? 12 : 13) + (g.a.zero ? '' : ', with the frequency shift') : g.a.zero ? (co[0] && co[1] ? '8 and 9' : co[1] ? 8 : 9) : co[0] && co[1] ? '10 and 11' : co[1] ? 10 : 11,
      rule: g.n ? 't f(t) ↔ −⟮dF(s)∣ds⟯' : co[0] && co[1] ? (g.a.zero ? 'cos\u202fωt ↔ ⟮s∣s^{2} + ω^{2}⟯,   sin\u202fωt ↔ ⟮ω∣s^{2} + ω^{2}⟯' : 'e^{−αt}\u202fcos\u202fωt ↔ ⟮s + α∣(s + α)^{2} + ω^{2}⟯,   e^{−αt}\u202fsin\u202fωt ↔ ⟮ω∣(s + α)^{2} + ω^{2}⟯') : co[1] ? (g.a.zero ? 'sin\u202fωt ↔ ⟮ω∣s^{2} + ω^{2}⟯' : 'e^{−αt}\u202fsin\u202fωt ↔ ⟮ω∣(s + α)^{2} + ω^{2}⟯') : g.a.zero ? 'cos\u202fωt ↔ ⟮s∣s^{2} + ω^{2}⟯' : 'e^{−αt}\u202fcos\u202fωt ↔ ⟮s + α∣(s + α)^{2} + ω^{2}⟯' };
  }
  /** F(s) over one denominator, or '' when that adds nothing. */
  function combined(F, groups) {
    if (F.length === groups.length) return '';
    return F.map(b => { const t0 = delay(b.t0), L = pieces(E.factor(b.D).factors), top = poly(b.N, 's', num); return P.deg(b.D) ? t0 + frac(top, product(L)) : (/ [+−] /.test(top) ? `(${top})` : top) + t0; }).join(' + ').replace(/\+ −/g, '− ');
  }
  /** Where the transform integral converges. */
  function region(groups, F) {
    const L = E.surviving(F), a = groups.filter(g => g.kind !== 'impulse').map(g => g.a), top = Math.max(...L.map(p => p.re)); if (!L.length || !a.length) return '‹all› s';
    return `Re{s} > ${pole(a.find(x => Math.abs(x.num() - top) <= 1e-9 * Math.abs(top)) || top)}`;
  }
  function forward(T, tree, nm) {
    const G = T.groups.map(group), S = [], one = combined(T.F, T.groups);
    const phased = n => !!n && ((n.o === 'f' && /sin|cos/.test(n.v) && /[+-]/.test(n.a.o)) || phased(n.a) || phased(n.b));
    const note = phased(tree) ? m('‹A phase angle or a delay inside comes apart with› cos(x + y) = cos\u202fx cos\u202fy − sin\u202fx sin\u202fy, sin(x + y) = sin\u202fx cos\u202fy + cos\u202fx sin\u202fy') : null;
    S.push({ title: G.length > 1 ? 'Split f(t) into terms' : 'One term', line: m(`${nm.f} = ${join(G.map(g => g.time))}`), more: [note, ...(G.length > 1 ? [m('a\u202ff(t) + b\u202fg(t) ↔ a\u202fF(s) + b\u202fG(s)'), w1('Linearity: transform each term on its own and add.')] : [w1(T.groups[0].kind === 'osc' && (T.groups[0].n > 1 || (T.groups[0].n && !T.groups[0].a.zero)) ? 'A table line and a property do it.' : 'One line of the table does it.')])] });
    S.push({ title: G.length > 1 ? 'Transform each term' : 'Transform it', line: w1(G.length === 1 ? '' : `${G.length} terms, one at a time`), open: true, more: T.groups.map((g, i) => h('div', { class: 'line' }, m(`${G[i].time} ↔ ${G[i].first ? G[i].first + ' = ' : ''}${G[i].s}`), h('div', { class: 'small' }, `pair${G[i].many ? 's' : ''} ${G[i].pair}: `, m(G[i].rule), G[i].where ? [' with ', m(G[i].where)] : '', g.t0.zero || g.kind === 'impulse' ? '' : m('‹, and the time shift› f(t − t_{0})\u202fu(t − t_{0}) ↔ e^{−t_{0}s}F(s)')))) });
    if (T.groups.some(g => !g.t0.zero && g.kind !== 'impulse')) S.push({ title: 'About the delay', line: m('‹Write the function in› t − t_{0} ‹first›'), more: [w1('The time shift needs the same t − t₀ in the function and in the step. The first line above is already written that way, using'), m('t = (t − t_{0}) + t_{0}   ‹and›   e^{−at} = e^{−at_{0}}e^{−a(t − t_{0})}')] });
    if (one) S.push({ title: 'Over one denominator', line: m(`${nm.F} = ${one}`), more: [w1('Multiply each top by the denominators it does not have, then add the tops.')] });
    S.push({ title: 'Region of convergence', line: m(region(T.groups, T.F)), more: [w1(T.groups.every(g => g.kind === 'impulse') ? 'An impulse has a transform for every s.' : !E.surviving(T.F).length ? 'f(t) is 0 again after a while, so the integral converges for every s. The poles of the parts cancel in the sum.' : 'The transform integral converges for these s. The edge is at the pole farthest to the right.')] });
    return { steps: S, text: join(G.map(g => g.s)), one, region: region(T.groups, T.F) };
  }

  /* ═══ FACTORING STEPS ═══ */
  const LIST_MAX = 24, LIST_LIMIT = 1000000n;   /* most candidates written out; largest end coefficient whose divisors are listed */
  const divisors = n => { const L = []; for (let i = 1n; i * i <= n; i++) if (n % i === 0n) { L.push(i); if (i * i !== n) L.push(n / i); } return L.sort((a, b) => (a < b ? -1 : 1)); };
  /** Synthetic division laid out in columns: coefficients, products, sums. */
  function synthetic(a, r) {
    const down = a.slice().reverse(), sums = [], prod = [null]; let c = q(0);
    down.forEach((x, i) => { const p = i ? c.mul(r) : null; if (i) prod[i] = p; c = i ? x.add(p) : x; sums.push(c); });
    const row = (L, cls) => h('tr', { class: cls }, h('th', { scope: 'row' }, cls === 'top' ? m(pole(r)) : cls === 'sum' ? '' : ''), L.map((x, i) => h('td', { class: cls === 'sum' && i === L.length - 1 ? 'end' : '' }, x ? m(pole(x)) : '')));
    return { el: h('div', { class: 'scroll' }, h('table', { class: 'syn', 'aria-label': 'Synthetic division' }, h('tbody', {}, row(down, 'top'), row(prod, 'mid'), row(sums, 'sum')))), quotient: P.pdivmod(a, [r.neg(), q(1)])[0] };
  }
  /** The working for one quadratic s² + bs + c. */
  function quadratic(f, S) {
    const b = f[1], c = f[0], D = b.mul(b).sub(c.mul(q(4))), al = b.div(q(2)), head = `${poly(f)}‹:› Δ = b^{2} − 4c = ${num(D)}`;
    if (D.sign() < 0) {
      const w = Math.sqrt(-D.num()) / 2;
      S.push({ title: 'A quadratic with no real roots', line: m(`s = ${at({ kind: 'pair', al, w })}`), more: [m(head + '‹, negative, so the roots are a complex pair›'), m(`s = ⟮−b ± √Δ∣2⟯ = ⟮${b.zero ? '' : pole(b.neg()) + ' '}± j${freq(2 * w)}∣2⟯ = ${at({ kind: 'pair', al, w })}`), b.zero ? null : m(`‹Or complete the square:› ${poly(f)} = ${b.zero ? 's^{2}' : `(${lin([al, q(1)])})^{2}`} + ${num(D.neg().div(q(4)))}`), w1('Over real numbers it stays whole.')] });
    } else {
      const R = E.factor(f).factors, roots = pieces(R);
      S.push({ title: D.zero ? 'A quadratic with a double root' : 'A quadratic with two real roots', line: m(`${poly(f)} = ${product(roots)}`), more: [m(head), m(`s = ⟮−b ± √Δ∣2⟯ = ⟮${b.zero ? '0' : pole(b.neg())} ± ${num(Math.sqrt(D.num()))}∣2⟯`), m(roots.map(where).join(',   ')), D.zero || !roots.every(c => c.exact) ? null : m(`‹Or find two numbers that add to› ${pole(b)} ‹and multiply to› ${pole(c)}‹.›`)] });
    }
  }
  /** s⁴ + ps² + b² = (s² + b)² − (2b − p)s². */
  function twoSquares(r, b, a) {
    const k = b.mul(q(2)).sub(r[2]), side = a ? times(pole(a.sign() < 0 ? a.neg() : a), 's') : times(num(Math.sqrt(k.num())), 's');
    return [w1('Only even powers. Complete the square with s² and the square root of the constant, then subtract what was added:'), m(`${poly(r)} = (s^{2} + ${pole(b)})^{2} − ${times(pole(k), 's^{2}')} = (s^{2} + ${pole(b)})^{2} − (${side})^{2}`), m(`= (s^{2} + ${pole(b)} − ${side})(s^{2} + ${pole(b)} + ${side})`)];
  }
  /** Factors p by the route a student takes: common factors, rational roots, quadratic formula. */
  function factoring(p) {
    const S = [], fx = E.factor(p), list = pieces(fx.factors), lead = fx.lead, D = P.deg(p); let r = p.map(c => c.div(lead));
    S.push({ title: 'Start', line: m(`P(s) = ${poly(p)}`), more: [w1(D === 1 ? 'Degree 1, so there is one root.' : `Degree ${D}, so there are ${D} roots, counting repeats and complex ones.`)] });
    if (!lead.eq(q(1))) S.push({ title: 'Take out the leading coefficient', line: m(`P(s) = ${num(lead)}(${poly(r)})`), more: [w1('The roots do not change. Keep this number: it stays in front of the answer.')] });
    let zeros = 0; while (r.length > 1 && r[0].zero) { r = r.slice(1); zeros++; }
    if (zeros && r.length > 1) S.push({ title: 'Take out s', line: m(`${fac({ kind: 'real', p: q(0) }, zeros)}(${poly(r)})`), more: [w1('Every term has s in it, so s = 0 is a root.')] });
    else if (zeros) S.push({ title: 'Every root is at 0', line: m(product(list)), more: [w1('P(s) is only a power of s.')] });
    let first = true;
    while (P.deg(r) > 2) {
      const a = P.intForm(r), n = P.deg(r), rat = pieces(E.factor(r).factors).filter(c => c.kind === 'real' && c.exact), A0 = a[0] < 0n ? -a[0] : a[0], An = a[n] < 0n ? -a[n] : a[n];
      const canList = A0 < LIST_LIMIT && An < LIST_LIMIT, seen = new Set(), cand = [];
      if (canList) for (const x of divisors(An)) for (const y of divisors(A0)) { const v = new Q(y, x), k = v.n + '/' + v.d; if (!seen.has(k)) { seen.add(k); cand.push(v); } }
      cand.sort((x, y) => x.num() - y.num());
      const allPlus = a.every(x => x >= 0n), more = [];
      if (first) more.push(m('‹A root that is a fraction› p/q ‹has› p ‹dividing the constant and› q ‹dividing the leading coefficient.›'));
      if (a[n] !== 1n) more.push(m(`‹Clear the fractions first:› ${poly(a.map(x => new Q(x)))}`));
      if (canList) more.push(m(`‹Constant› ${pole(new Q(a[0]))}‹, leading› ${pole(new Q(a[n]))}‹: try› ${cand.slice(0, LIST_MAX).map(x => '±' + (x.d === 1n ? x.n : `${x.n}/${x.d}`)).join(', ')}${cand.length > LIST_MAX ? '‹ and ' + (cand.length - LIST_MAX) + ' more›' : ''}`));
      if (allPlus) more.push(w1('No coefficient is negative, so no positive number can be a root. Try only the negative ones.'));
      if (!rat.length) {
        S.push({ title: `Rational root test, degree ${n}`, line: w1('No fraction is a root'), more: [...more, w1('None of them makes the polynomial 0.')] });
        const left = pieces(E.factor(r).factors), quads = E.factor(r).factors.filter(x => P.deg(x.f) === 2);
        if (quads.length && E.factor(r).factors.every(x => P.deg(x.f) === 2)) {
          const same = E.factor(r).factors.map(x => `(${poly(x.f)})` + (x.m > 1 ? `^{${x.m}}` : '')).join('');
          const Fs = E.factor(r).factors, even = n === 4 && r[1].zero && r[3].zero, sq = even && Fs.length === 2 && !Fs[0].f[1].zero ? Fs[0] : null;
          S.push({ title: sq ? 'A difference of two squares' : 'Look for quadratics', line: m(`${poly(r)} = ${same}`), more: sq ? twoSquares(r, sq.f[0], sq.f[1]) : [even ? m('‹Only even powers, so put› x = s^{2} ‹and factor the quadratic in› x‹.›') : m('‹Try› (s^{2} + as + b)(s^{2} + cs + d)‹, multiply out and match the powers of› s‹. Trying whole numbers for› b ‹and› d ‹whose product is the constant gives this.›')] });
          for (const x of E.factor(r).factors) quadratic(x.f, S);
        } else if (n === 4 && r[1].zero && r[3].zero && r[0].sign() > 0 && Number.isInteger(Math.sqrt(r[0].num())) && 2 * Math.sqrt(r[0].num()) > r[2].num()) S.push({ title: 'A difference of two squares', line: m(`${poly(r)} = ${product(left)}`), more: [...twoSquares(r, q(Math.sqrt(r[0].num())), 0), m(left.map(where).join(',   '))] });
        else S.push({ title: 'Find the roots with a computer', line: m(`${poly(r)} = ${product(left)}`), more: [m(left.map(where).join(',   ')), w1('There is no short route by hand here. These roots come from a numerical method and are rounded.')] });
        r = [q(1)]; break;
      }
      const best = rat.map(c => c.p.neg()).sort((x, y) => Math.abs(x.num()) - Math.abs(y.num()) || x.num() - y.num())[0], failed = [];
      for (const x of cand) { for (const v of allPlus ? [x.neg()] : [x.neg(), x]) { if (v.eq(best) || failed.length >= 4) break; failed.push(v); } if (failed.length >= 4 || x.eq(best) || x.eq(best.neg())) break; }
      const val = v => pole(P.peval(r, v)), nm = v => v.d === 1n ? pole(v) : `${v.n < 0n ? '−' : ''}${v.n < 0n ? -v.n : v.n}/${v.d}`, G = first && !zeros && lead.eq(q(1)) ? 'P' : 'Q';
      const letter = G === 'P' ? 'P' : 'Q'; if (letter === 'Q') more.unshift(m(`‹Work on what is left:› Q(s) = ${poly(r)}`));
      more.push(m([...failed.map(v => `${letter}(${nm(v)}) = ${val(v)}`), `${letter}(${nm(best)}) = 0`].join(',   ')));
      const div = synthetic(r, best);
      S.push({ title: `Rational root test, degree ${n}`, line: m(`s = ${nm(best)} ‹is a root, so› (${lin([best.neg(), q(1)])}) ‹is a factor›`), more });
      S.push({ title: 'Synthetic division', line: m(`${poly(r)} = (${lin([best.neg(), q(1)])})(${poly(div.quotient)})`), more: [div.el, w1('Bring down the first number. Multiply by the root, write it under the next column, add. The last number is the remainder, 0.')] });
      r = div.quotient; first = false;
    }
    if (P.deg(r) === 2) quadratic(r, S);
    if (P.deg(r) === 1 && D === 1) S.push({ title: 'One linear factor', line: m(where(pieces(E.factor(r).factors)[0])), more: [w1('Set it to 0 and solve for s.')] });
    const front = lead.eq(q(1)) ? '' : num(lead), text = front ? times(front, list.length === 1 && list[0].m === 1 ? `(${product(list).replace(/^\((.*)\)$/, '$1')})` : product(list)) : product(list);
    return { steps: S, list, text, roots: list.map(where).join(',   ') };
  }
  /** Steps as page elements. */
  const show = (S, open = []) => S.map((s, i) => h('details', { class: 'step ' + (s.cls || ''), 'data-step': i, open: open.includes(i) || (s.open && open.first) }, h('summary', {}, h('b', {}, `${i + 1}. ${s.title}`), h('span', { class: 'line1' }, s.line)), h('div', { class: 'more' }, (s.more || []).filter(Boolean).map(x => x.tagName === 'DIV' || x.tagName === 'DETAILS' ? x : h('div', {}, x)))));
  /** Size and place of an impulse, for the plot: 3δ(t − 2). */
  const plainImp = g => times(num(g.c), 'δ' + (g.t0.zero ? '(t)' : `(${join(['t', neg(pole(g.t0))])})`)).replace(/\^\{(.*?)\}/g, '^$1');
  return { plainImp, fractionText, pieces, expand, product, timeText, inverse, forward, factoring, theoremLine, theoremMore, show, at, where, fac, pairTerm, expo, residue };
})();
if (typeof module !== 'undefined') module.exports = Steps;
