/* ═══ PRETTY ═══ writes what the tool read, the way a textbook would. Returns page elements, never markup. */
const Pretty = (() => {
  const { h } = Draw, E = PlotEngine;
  const minus = v => String(v).replace('-', '−');
  /** A letter with its subscript: omega_d → ω with d below. */
  function sym(name) {
    const [b, ...r] = name.split('_'), base = E.SHOW[b] || b, sub = r.join('_');
    return h('span', { style: 'white-space:nowrap' }, h('i', { class: 'v' }, base), sub ? h('sub', {}, sub) : null);
  }
  /** The same as plain text, for a drawing or a label. */
  const plain = name => { const [b, ...r] = name.split('_'); return (E.SHOW[b] || b) + r.join(''); };
  const LEVEL = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, neg: 2, '^': 4, '!': 5, '°': 5 };
  const lev = n => n.op ? LEVEL[n.op] : 9;
  const simple = n => n.sym || n.fn || n.op === '^' || 'num' in n;
  /** A parsed tree as page elements, set the way the textbook writes it. */
  function show(n) {
    if ('num' in n) return n.name ? (n.name === 'pi' || n.name === 'π' ? 'π' : h('i', { class: 'v' }, 'e')) : n.pre ? E.formatSig(n.num) : minus(n.num);
    if (n.sym) return sym(n.sym);
    if (n.fn === 'sqrt') return ['√(', show(n.args[0]), ')'];
    if (n.fn === 'abs') return ['|', show(n.args[0]), '|'];
    if (n.fn === 'exp') return [h('i', { class: 'v' }, 'e'), h('sup', { class: 'p' }, show(n.args[0]))];
    if (n.fn) return [n.fn === 'log' && n.args.length === 1 ? 'log' : n.fn, '(', n.args.map((a, i) => [i ? ', ' : '', show(a)]), ')'];
    const wrap = (c, min) => lev(c) < min ? ['(', show(c), ')'] : show(c);
    switch (n.op) {
      case '+': return [show(n.a), ' + ', show(n.b)];
      case '-': return [show(n.a), ' − ', wrap(n.b, 2)];
      case '*': { const L = n.a.op === 'neg' ? n.a.a : n.a; return [wrap(n.a, 2), simple(L) && !('num' in n.b) && ('num' in L || L.sym) ? '\u200a' : ' · ', n.b.op === 'neg' || n.b.op === '/' ? ['(', show(n.b), ')'] : wrap(n.b, 2)]; }
      case '/': return [wrap(n.a, 2), ' / ', n.b.op && lev(n.b) < 4 ? ['(', show(n.b), ')'] : show(n.b)];
      case '%': return [wrap(n.a, 3), ' mod ', wrap(n.b, 3)];
      case 'neg': return ['−', wrap(n.a, 2)];
      case '!': return [wrap(n.a, 5), '!'];
      case '°': return [wrap(n.a, 5), '°'];
      case '^': return [n.a.op || n.a.fn && n.a.fn !== 'abs' ? ['(', show(n.a), ')'] : show(n.a), h('sup', { class: 'p' }, show(n.b))];
    }
  }
  return { show: t => h('span', {}, show(t)), sym, plain };
})();
