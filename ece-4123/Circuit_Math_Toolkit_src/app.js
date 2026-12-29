/* ═══ APP ═══ Circuit Math Toolkit.
   TOC: CONSTANTS · STATE · SMALL PARTS · CALCULATOR · CALCULATOR PICTURE · STEPS · EQUATIONS · CIRCUIT PICTURE · PAGE · START */
{
  /* ═══ CONSTANTS ═══ */
  const { C } = Engine, { h, s, sText } = Draw;
  const $ = id => document.getElementById(id);
  const N_MAX = 10, WIDE_FROM = 5;              /* largest set of equations; from 5 up the picture moves below */
  const MOVE_MS = 2200, GROW_MS = 700;          /* length of the two motions */
  const MORE_MS = 900, FRAMES = 48;             /* added for each number after the second; frames looked at to size the plane */
  const STEPS_MAX = 4;                          /* largest set whose elimination is written out */
  const PLANE = [600, 470, 46], PIC = [690, 350, 40];   /* width, height, margin of the two drawings */
  const TRI = 4, TINY = .12;                    /* answer drawn at its own scale outside these ratios to A and B */

  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'], COLORS = ['blue', 'red', 'green', 'purple', 'teal', 'pink'];   /* the numbers, two at least */
  /* sign: works on all the numbers; t(L): works on the one number L */
  const OPS = {
    add: { sign: '+' }, sub: { sign: '−' }, mul: { sign: '×' }, div: { sign: '÷' }, par: { sign: '∥', w: 'parallel' }, form: { aria: () => 'Your own formula' },
    conj: { t: L => L + '*', say: 'Conjugate of', w: 'conjugate', aria: L => 'Conjugate of ' + L }, recip: { t: L => '1 / ' + L }, abs: { t: L => '|' + L + '|', say: 'Magnitude of', w: 'magnitude', aria: L => 'Magnitude of ' + L },
    arg: { t: L => '∠' + L, say: 'Angle of', w: 'angle', aria: L => 'Angle of ' + L }, pow: { t: L => L + 'ⁿ', n: 1, w: 'power', aria: L => L + ' to the power n' }, roots: { t: L => 'ⁿ√' + L, n: 1, w: 'roots', aria: L => 'n-th roots of ' + L }
  };
  const EX = {
    node: { M: [['0.5 − j0.2', '−0.2', '−0.1'], ['−0.2', '0.45 + j0.1', '−0.25'], ['−0.1', '−0.25', '0.6 − j0.15']], b: ['2∠0', '0', '1∠−45'] },
    mesh: { M: [['8 + j6', '−3', '0'], ['−3', '10 − j4', '−2'], ['0', '−2', '7 + j5']], b: ['12∠0', '0', '6∠30'] }
  };
  /* parts of the two example circuits: key → value text, and what it is */
  const PARTS = {
    node: { g1: ['0.2', 'resistor from node 1 to the reference'], l1: ['−j0.2', 'inductor from node 1 to the reference (impedance j5 Ω, and 1/(j5) = −j0.2)'], y12: ['0.2', 'resistor between nodes 1 and 2'], y13: ['0.1', 'resistor between nodes 1 and 3'], c2: ['j0.1', 'capacitor from node 2 to the reference (impedance −j10 Ω, and 1/(−j10) = j0.1)'], y23: ['0.25', 'resistor between nodes 2 and 3'], g3: ['0.25', 'resistor from node 3 to the reference'], l3: ['−j0.15', 'inductor from node 3 to the reference (impedance j6.6667 Ω, and 1/(j6.6667) = −j0.15)'], s1: ['2∠0', 'current source into node 1'], s3: ['1∠−45', 'current source into node 3'] },
    mesh: { r1: ['5', 'resistor in mesh 1'], l1: ['j6', 'inductor in mesh 1'], r12: ['3', 'resistor shared by meshes 1 and 2'], r2: ['5', 'resistor in mesh 2'], c2: ['−j4', 'capacitor in mesh 2'], r23: ['2', 'resistor shared by meshes 2 and 3'], r3: ['5', 'resistor in mesh 3'], l3: ['j5', 'inductor in mesh 3'], s1: ['12∠0', 'voltage source in mesh 1'], s3: ['6∠30', 'voltage source in mesh 3'] }
  };
  const CELLS = {   /* which parts make each entry of the example */
    node: [[['g1', 'l1', 'y12', 'y13'], ['y12'], ['y13']], [['y12'], ['c2', 'y12', 'y23'], ['y23']], [['y13'], ['y23'], ['g3', 'l3', 'y13', 'y23']]],
    mesh: [[['r1', 'l1', 'r12'], ['r12'], []], [['r12'], ['r2', 'c2', 'r12', 'r23'], ['r23']], [[], ['r23'], ['r3', 'l3', 'r23']]]
  };
  const RHS = [['s1'], [], ['s3']];
  const WORD = { node: { m: 'Y', x: 'V', b: 'I', mu: '℧', xu: 'V', bu: 'A', one: 'node', many: 'Nodes' }, mesh: { m: 'Z', x: 'I', b: 'V', mu: 'Ω', xu: 'A', bu: 'V', one: 'mesh', many: 'Meshes' } };
  const TINT = { V: 't-blue', I: 't-red' };     /* voltage blue, current red */

  /* ═══ STATE ═══ */
  const copy = e => ({ M: e.M.map(r => r.slice()), b: e.b.slice() });
  let S = { view: 'calc', ang: 'deg', nums: ['3 + j4', '1 − j2', '2∠45°', '−2 + j1', '4∠−120°', 'j3'], count: 2, one: 0, form: '(A + B) ∥ B', op: 'add', n: '2', mode: 'node', node: copy(EX.node), mesh: copy(EX.mesh), pic: 'circuit', dark: false };
  let undo = null, at = null;                   /* the set before Clear or Load; the cell in use: [row, col] or [row, 'b'] */

  /* ═══ SMALL PARTS ═══ */
  const v = (letter, k) => [h('i', { class: 'v' }, letter), h('sub', {}, String(k))];
  const rect = (z, u) => Engine.rect(z, u), pol = (z, u) => Engine.phasor(z, S.ang, u), angle = r => Engine.angle(r, S.ang), num = x => Engine.real(x);
  const br = t => /^−|[\s+×]/.test(t) ? '(' + t + ')' : t, brA = t => t.startsWith('−') ? '(' + t + ')' : t;   /* brackets where a printed step needs them */
  /** Reads an entry: {z} or {err}. */
  function get(text) {
    try { const r = Engine.read(text, { unit: S.ang }); const far = S.ang === 'rad' && r.angles.find(q => Math.abs(q.x) > 2 * Math.PI); return { z: Engine.clean(r.z), hint: far ? 'Read as ' + num(far.x) + ' rad, more than one full turn. For degrees type ' + num(far.x) + '°.' : '' }; } catch (e) { if (e instanceof Engine.EntryError) return { err: e.message }; throw e; }
  }
  /** The exponent or root index: a real number; a fraction such as 1/3 is read exactly. */
  function getN() {
    const r = (() => { try { return Engine.read(S.n, { unit: S.ang }).z; } catch (e) { return null; } })();
    return r && r.im === 0 ? r.re : null;
  }
  const step = (title, ...lines) => h('div', { class: 'step' }, h('b', {}, title), lines.filter(Boolean).map(l => h('div', {}, l)));

  /* ═══ CALCULATOR ═══ */
  const names = (use = S.count) => { const l = typeof use === 'number' ? LETTERS.slice(0, use) : use; return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };   /* A, B and C */
  const colorOf = k => COLORS[LETTERS.indexOf(k)];
  /** The operation written out: A + B + C; short: A + … + F for a button or an arrow. */
  function title(op, short) {
    const o = OPS[op], L = LETTERS[S.one];
    if (op === 'form') return short ? 'Formula' : pretty(S.form);
    if (!o.sign) return o.t(L);
    return short && S.count > 3 ? 'A ' + o.sign + ' … ' + o.sign + ' ' + LETTERS[S.count - 1] : LETTERS.slice(0, S.count).join(' ' + o.sign + ' ');
  }
  const pretty = t => t.replace(/\s*(\|\||\/\/|∥)\s*/g, ' ∥ ').replace(/\s*[*×]\s*/g, ' × ').replace(/-/g, '−').replace(/(?<=[\w)°π])(?<!\d[eE])\s*([+−])\s*/g, ' $1 ').replace(/\s+/g, ' ').trim();
  /** Reads the formula with the values in `at`. {z, log, use} or {err}. log holds each operation in the order it is done. */
  function getForm(at) {
    const log = [], use = new Set();
    try {
      const z = Engine.read(S.form, { unit: S.ang, note: (op, text, parts, z) => log.push({ op, text: pretty(text), parts, z }),
        vars: k => { const i = LETTERS.indexOf(k); if (i >= S.count) throw new Engine.EntryError('There is no ' + k + ' yet. Press “+ Add ' + LETTERS[S.count] + '”.'); if (at[i].err) throw new Engine.EntryError('Fix ' + k + ' to see the answer.'); use.add(k); return at[i].z; } }).z;
      return { z: Engine.clean(z), log, use: LETTERS.filter(k => use.has(k)) };
    } catch (e) { if (e instanceof Engine.EntryError) return { err: e.message }; throw e; }
  }
  /** The picked operation on the numbers Z (all of them, or the one picked): {z}, {real}, {list} or {stop: sentence}. */
  function work(op, Z) {
    const { div, abs, arg, clean, isZero, finite } = Engine, big = Math.max(...Z.map(abs)), A = Z[0], L = OPS[op].sign ? 'A' : LETTERS[S.one];
    const sums = op === 'add' || op === 'sub', set = Z.length > 2 ? 'whole set' : 'pair';
    /** The answer, or a sentence when the computer cannot hold it. */
    const give = (z, o) => !finite(z) || !isFinite(abs(z)) ? { stop: 'The answer is too large for this tool.' } : isZero(z) && !sums && !Z.some(isZero) ? { stop: 'The answer is too small for this tool.' } : { z, ...o };
    switch (op) {
      case 'add': return give(clean(Z.reduce(Engine.add), big));
      case 'sub': return give(clean(Z.reduce(Engine.sub), big));
      case 'mul': return give(Engine.chain(Z, Z.map(() => 1)));
      case 'div': { const zero = LETTERS.filter((k, i) => i && Z[i] && isZero(Z[i])); return zero.length ? { stop: names(zero) + (zero.length > 1 ? ' are' : ' is') + ' 0, and nothing can be divided by 0.' } : give(Engine.chain(Z, Z.map((_, i) => i ? -1 : 1))); }
      case 'par': {
        const r = Engine.parallel(Z);
        if (r.open) return { stop: 'The admittances cancel: ' + LETTERS.slice(0, Z.length).map(k => '1/' + k).join(' + ') + ' = 0 ℧. The ' + set + ' acts as an open circuit, so there is no finite impedance.' };
        return r.short ? { z: C(0), say: names(r.short.map(i => LETTERS[i])) + (r.short.length > 1 ? ' are 0 Ω, short circuits' : ' is 0 Ω, a short circuit') + ', so the ' + set + ' is a short circuit too.' } : give(r.z);
      }
      case 'conj': return { z: Engine.conj(A) };
      case 'recip': return isZero(A) ? { stop: L + ' is 0, and 1 ÷ 0 has no value.' } : give(clean(div(C(1), A)));
      case 'abs': return { real: num(abs(A)) };
      case 'arg': return isZero(A) ? { stop: L + ' is 0. A number with no length has no angle.' } : { real: angle(arg(A)) };
      case 'pow': {
        const n = getN();
        if (n === null) return { stop: 'Type a real number for n, such as 2, −1 or 0.5.' };
        if (isZero(A)) return n > 0 ? { z: C(0) } : { stop: n === 0 ? '0⁰ has no agreed value.' : L + ' is 0, and a negative power divides by it.' };
        const m = Math.pow(abs(A), n), k = Math.round(1 / n);
        return give(clean(Engine.polar(m, n * arg(A))), { n, say: Number.isInteger(n) ? '' : k > 1 && k <= Engine.ROOT_MAX && Math.abs(1 / n - k) < 1e-9 ? 'This is the principal root. For all of them, press ⁿ√' + L + ' and set n to ' + k + '.' : 'A power that is not a whole number has other values too. This is the principal one.' });
      }
      case 'roots': {
        const n = getN();
        if (n === null || !Number.isInteger(n) || n < 1 || n > Engine.ROOT_MAX) return { stop: 'For roots, n is a whole number from 1 to ' + Engine.ROOT_MAX + '.' };
        if (isZero(A)) return { list: [C(0)], n };
        return { n, list: Array.from({ length: n }, (_, k) => clean(Engine.polar(Math.pow(abs(A), 1 / n), (arg(A) + 2 * Math.PI * k) / n))) };
      }
    }
  }
  /** The name over the answer. */
  function answerName(r) {
    const L = LETTERS[S.one], n = getN();
    if (S.op === 'pow') return L + ' to the power ' + (n === null ? 'n' : Engine.real(n, '', 10));
    if (S.op === 'roots') return r && r.n ? (r.n === 1 ? 'The first root of ' + L + ' is ' + L : r.n === 2 ? 'Both square roots of ' + L : 'The ' + r.n + ' roots of ' + L) : 'Roots of ' + L;
    return OPS[S.op].say ? OPS[S.op].say + ' ' + L : title(S.op);
  }
  /** Builds the entry fields and the labels that depend on how many numbers there are. */
  function fields() {
    $('nums').replaceChildren(...LETTERS.slice(0, S.count).map((k, i) => h('div', { class: 'entry' }, h('label', { for: k, class: 't-' + COLORS[i] }, k),
      h('input', { id: k, value: S.nums[i], autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off', 'aria-describedby': 'read' + k, oninput: e => { S.nums[i] = tidy(e.target); calc(false); } }),
      h('button', { class: 'angkey', 'aria-label': 'Insert an angle sign in ' + k, onclick: () => insertAngle($(k), v => { S.nums[i] = v; }) }, '∠'), h('div', { class: 'read', id: 'read' + k, 'aria-live': 'polite' }))));
    $('nums').classList.toggle('many', S.count > 2);
    const full = S.count === LETTERS.length, more = LETTERS[S.count];
    $('add').hidden = full; if (!full) $('add').textContent = '+ Add ' + more;
    $('drop').hidden = S.count === 2; $('drop').textContent = 'Remove ' + LETTERS[S.count - 1];
    $('allLab').textContent = 'With ' + names();
    if (S.one >= S.count) S.one = 0;
    $('one').replaceChildren(...LETTERS.slice(0, S.count).map((k, i) => h('button', { 'data-one': i, 'aria-pressed': i === S.one, 'aria-label': 'Use ' + k, onclick: () => { S.one = i; calc(!OPS[S.op].sign && S.op !== 'form'); } }, k)));
  }
  /** Redraws the calculator. play: run the motion (after a press); typing only draws the end picture. */
  function calc(play) {
    const all = S.nums.slice(0, S.count).map(get), o = OPS[S.op], form = S.op === 'form', L = LETTERS[S.one];
    all.forEach((r, i) => {
      const k = LETTERS[i];
      $(k).setAttribute('aria-invalid', !!r.err);
      $('read' + k).replaceChildren(r.err ? h('span', { class: 'bad' }, r.err) : '= ' + rect(r.z) + (Engine.isZero(r.z) ? '' : '  =  ' + pol(r.z)), r.hint ? h('div', { class: 'bad' }, r.hint) : '');
    });
    document.querySelectorAll('[data-op]').forEach(x => { const k = x.dataset.op; x.setAttribute('aria-pressed', k === S.op); x.firstChild.textContent = title(k, true); x.setAttribute('aria-label', OPS[k].aria ? OPS[k].aria(L) : OPS[k].sign ? title(k).replace(/∥/g, 'in parallel with') : title(k, true)); });
    document.querySelectorAll('[data-one]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.one === S.one));
    $('nWrap').hidden = !o.n; $('formWrap').hidden = !form; $('oneLab').textContent = 'With ' + L + ' alone';
    const use = form ? [] : o.sign ? LETTERS.slice(0, S.count) : [L], bad = use.filter(k => all[LETTERS.indexOf(k)].err);
    const f = form ? getForm(all) : null, ok = form ? !f.err : !bad.length;
    if (f && !f.err) use.push(...f.use);
    const Z = ok ? use.map(k => all[LETTERS.indexOf(k)].z) : null, r = !ok ? null : form ? { z: f.z, log: f.log } : work(S.op, Z), box = $('result'), name = answerName(r);
    if (form) $('form').setAttribute('aria-invalid', !!f.err);
    const next = S.count < LETTERS.length && LETTERS[S.count];
    if (!r) box.replaceChildren(h('div', { class: 'note' }, form ? f.err : 'Fix ' + names(bad) + ' to see the answer.'));
    else if (r.stop) box.replaceChildren(h('div', { class: 'note' }, h('b', {}, name + ': no answer. '), r.stop));
    else if (r.real) box.replaceChildren(h('div', { class: 'answer' }, h('div', { class: 'name' }, name), h('div', { class: 'big' }, r.real)));
    else if (r.list) box.replaceChildren(h('div', { class: 'answer' }, h('div', { class: 'name' }, name), h('table', {}, r.list.map((z, k) => h('tr', {}, h('td', {}, 'k = ' + k), h('td', {}, h('b', {}, rect(z))), h('td', {}, h('b', {}, pol(z))), h('td', {}, h('button', { class: 'quiet', onclick: () => reuse(z, 0) }, 'Use as A')))))));
    else box.replaceChildren(h('div', { class: 'answer' }, h('div', { class: 'name' }, name),
      h('div', { class: 'big' }, rect(r.z)), !Engine.isZero(r.z) && h('div', { class: 'big' }, h('small', {}, '= ' + pol(r.z))), r.say && h('div', { class: 'small' }, r.say),
      h('div', {}, h('button', { class: 'quiet', id: 'reuse', style: 'padding-left:0', onclick: () => reuse(r.z, 0) }, 'Use this answer as A'), next && h('button', { class: 'quiet', id: 'keep', onclick: () => reuse(r.z, S.count) }, 'Add it as ' + next))));
    const good = r && !r.stop;
    $('stepsBox').hidden = !good;
    $('steps').replaceChildren(...(good ? steps(S.op, use, Z, r) : []));
    picture(use, Z, good ? r : null, play);
  }
  /** An answer written back into a field with more digits than are shown, so nothing is lost. */
  const exact = z => { const f = x => String(+x.toPrecision(12)).replace('-', '−'); return z.im === 0 ? f(z.re) : (z.re === 0 ? '' : f(z.re) + (z.im < 0 ? ' − ' : ' + ')) + (z.re === 0 && z.im < 0 ? '−' : '') + 'j' + f(Math.abs(z.im)); };
  /** Puts an answer in place i; the place after the last number adds one. The answer box says what was saved and offers Undo. */
  function reuse(z, i) {
    const before = { nums: S.nums.slice(), count: S.count }, k = LETTERS[i];
    S.nums[i] = exact(z); if (i === S.count) S.count++;
    fields(); calc(true);
    const now = S.op === 'form' ? ($('form').value.includes(k) ? ' The formula now uses it.' : '') : OPS[S.op].sign || LETTERS[S.one] === k ? ' The answer here now includes it.' : '';
    $('result').prepend(h('div', { class: 'saved' }, h('b', {}, 'Saved ' + rect(z) + ' as ' + k + '.'), now + ' ', h('button', { class: 'quiet', id: 'unsave', onclick: () => { S.nums = before.nums; S.count = before.count; fields(); calc(false); } }, 'Undo')));
  }

  /* ═══ CALCULATOR PICTURE ═══ */
  const turn = (z, t) => Engine.mul(z, Engine.polar(1, t)), grow = (z, k) => C(z.re * k, z.im * k);
  const part = (t, a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
  /** Picture for the operation on the numbers Z, named use: {frame(t) → items, cap}. k scales the answer so that it can be seen; the caption says so. */
  function story(op, use, Z, r) {
    const { abs, arg, add } = Engine, R = r.z, A = Z[0], L = use[0], n = Z.length, base = Z.map((z, i) => ({ to: z, cls: colorOf(use[i]), label: use[i] }));
    const long = title(op, true), name = op === 'form' || long.length > 11 ? 'answer' : long, m = n ? Math.max(...Z.map(abs)) : abs(R);
    const size = R ? abs(R) : r.list ? abs(r.list[0]) : m, ratio = m && size ? size / m : 1;
    const k = op !== 'add' && op !== 'sub' && (ratio > TRI || ratio < TINY) ? 10 ** -Math.round(Math.log10(size) - Math.log10(m)) : 1;
    if (!isFinite(k) || k < 1e-290 || k > 1e290) return { cap: 'The answer is far too ' + (ratio > 1 ? 'long' : 'short') + ' to draw beside ' + names(use) + '.', frame: () => base };
    const scale = k === 1 ? '' : ' The answer is drawn ' + num(k > 1 ? k : 1 / k) + ' times ' + (k > 1 ? 'longer' : 'shorter') + ' so that you can see it beside ' + names(use) + '.';
    const out = (z, label = name) => ({ to: grow(z, k), cls: 'orange', label }), ang = x => angle(x);
    const plain = cap => ({ cap: cap + scale, frame: t => t > 0 ? base.concat(out(grow(R, part(t, .2, .8)), t > .7 ? name : '')) : base });
    if (op === 'add' || op === 'sub') {
      const minus = op === 'sub', rest = names(use.slice(1)), neg = names(use.slice(1).map(x => '−' + x)), W = .7 / (n - 1);
      const D = Z.map((z, i) => i && minus ? C(-z.re, -z.im) : z), from = [C(0)];      /* from[i]: where arrow i starts, the sum of those before it */
      D.forEach((z, i) => from.push(add(from[i], z)));
      const cap = n === 2 ? (minus ? 'Turn B around to get −B, then slide −B to the tip of A. The difference runs from 0 to where −B now ends.' : 'Slide B until it starts at the tip of A. The sum runs from 0 to where B now ends.')
        : (minus ? 'Turn ' + rest + ' around to get ' + neg + '. Then put each one at the tip of the arrow before it. The difference' : 'Put each arrow at the tip of the one before it. The sum') + ' runs from 0 to the last tip.';
      return { cap, ms: MOVE_MS + MORE_MS * (n - 2), frame: t => base.concat(D.slice(1).map((d, j) => {
        const i = j + 1, a = j * W, p = minus ? part(t, a, a + W * .5) : 1, q = part(t, minus ? a + W * .52 : a, a + W * .97), f = grow(from[i], q);
        return t < a ? null : { from: f, to: add(f, p === 1 ? d : turn(Z[i], Math.PI * p)), cls: base[i].cls, dash: 1, label: minus && p > .8 ? '−' + use[i] : '' };
      }).filter(Boolean), t > .7 ? { to: grow(R, part(t, .7, 1)), cls: 'orange', label: t > .9 ? name : '' } : []) };
    }
    if (op === 'mul' || op === 'div') {
      const times = op === 'mul', rest = names(use.slice(1)), th = Z.slice(1).reduce((s, z) => s + (times ? 1 : -1) * arg(z), 0);
      if (abs(R) === 0) return { cap: 'The answer is 0, so it has no arrow.', frame: () => base };
      const f = abs(R) / abs(A), size = num(times ? f : 1 / f);
      const cap = 'Turn A by ' + (Math.abs(th) > Math.PI ? Engine.angleRaw(th, S.ang) : ang(th)) + (n === 2 ? (times ? ', the angle of B' : ', the angle of B with its sign changed') : ', the angles of ' + rest + ' added together' + (times ? '' : ' with the sign changed'))
        + '. Then multiply its length by ' + (times ? size : '1/' + br(size)) + (n === 2 ? (times ? ', the magnitude of B.' : ', one over the magnitude of B.') : (times ? ', the magnitudes of ' : ', one over the magnitudes of ') + rest + ' multiplied together.') + scale;
      return { cap, frame: t => { const p = part(t, 0, .5), q = part(t, .52, .95); return base.concat({ to: t === 1 ? grow(R, k) : Engine.polar(abs(A) + (abs(R) * k - abs(A)) * q, arg(A) + th * p), cls: 'orange', label: t > .9 ? name : '' }); } };
    }
    if (op === 'par') return abs(R) === 0 ? { cap: r.say, frame: () => base } : plain(names(use) + ' as impedances in parallel. Their admittances add, so the answer comes from ' + use.map(x => '1/' + x).join(' + ') + ', not from the arrows head to tail.');
    if (op === 'form') return abs(R) === 0 ? { cap: 'The answer is 0, so it has no arrow.', frame: () => base } : plain('The answer to your formula, drawn from 0' + (n ? ' beside the numbers it uses.' : '.'));
    if (op === 'conj') return { cap: 'Flip ' + L + ' across the real axis: the same length, and the angle changes sign.', frame: t => base.concat({ to: C(R.re, -R.im * Math.cos(Math.PI * part(t, 0, .9))), cls: 'orange', label: t > .8 ? name : '' }) };
    if (op === 'recip') return { cap: 'Change the sign of the angle, then make the length 1/' + br(num(abs(A))) + '.' + scale, frame: t => { const z = turn(A, -2 * arg(A) * part(t, 0, .5)); return base.concat({ to: t === 1 ? grow(R, k) : grow(z, 1 + (k / abs(A) ** 2 - 1) * part(t, .52, .95)), cls: 'orange', label: t > .9 ? name : '' }); } };
    if (op === 'abs') return { cap: 'The magnitude is the length of ' + L + ', laid here along the real axis.', frame: t => base.concat(abs(A) ? { to: turn(A, -arg(A) * part(t, 0, .9)), cls: 'orange', label: t > .8 ? name : '' } : []) };
    if (op === 'arg') return { cap: 'The angle is measured from the positive real axis: counterclockwise is positive.', frame: t => base.concat({ arc: [0, arg(A) * part(t, 0, .9), abs(A) * .5], cls: 'orange', label: t > .8 ? name : '' }) };
    if (op === 'pow') { const nth = r.n * arg(A); return abs(A) === 0 ? { cap: L + ' is 0, so the power is 0.', frame: () => base } : { cap: 'The angle is multiplied by ' + num(r.n) + ': ' + ang(arg(A)) + ' becomes ' + Engine.angleRaw(nth, S.ang) + '. The length becomes ' + num(abs(A)) + ' to the power ' + num(r.n) + ', which is ' + num(abs(R)) + '.' + scale,
      frame: t => { const z = turn(A, (nth - arg(A)) * part(t, 0, .55)); return base.concat({ to: t === 1 ? grow(R, k) : grow(z, 1 + (abs(R) * k / abs(A) - 1) * part(t, .57, .95)), cls: 'orange', label: t > .9 ? name : '' }); } }; }
    if (op === 'roots') return abs(A) === 0 ? { cap: 'Every root of 0 is 0.', frame: () => base } : { cap: (r.n === 1 ? 'The first root of ' + L + ' is ' + L + ' itself.' : (r.n === 2 ? 'Both roots' : 'All ' + r.n + ' roots') + ' have length ' + num(size) + ' and sit ' + ang(2 * Math.PI / r.n).replace('−', '') + ' apart on a circle.' + (r.n > 4 && r.n <= 12 ? ' Each is marked with its k.' : '')) + scale,
      frame: t => base.concat({ ring: size * k }, r.list.slice(0, Math.max(1, Math.ceil(r.n * Math.min(1, t * 1.1)))).map((z, i) => ({ to: grow(z, k), cls: 'orange', label: r.n <= 4 ? 'k = ' + i : r.n <= 12 ? String(i) : '' }))) };
  }
  const tickText = x => Engine.real(+x.toPrecision(3));
  let again = null;
  /** Draws the complex plane for the numbers in use and the answer; runs the motion when play is set. */
  function picture(use, Z, r, play) {
    const svg = $('plane'), usable = r && (r.z || r.list || r.real);
    $('calcKey').replaceChildren(...(Z ? use : []).map(k => h('span', { class: 'k-' + colorOf(k) }, k)), h('span', { class: 'k-orange' }, 'answer'));
    $('play').disabled = !usable; again = usable ? () => picture(use, Z, r, true) : null;
    if (!Z) { Draw.stop(); Draw.plane(svg, [], Draw.range([C(5), C(0, 4)], ...PLANE), tickText); $('planeCap').textContent = 'The picture returns when the entries can be read.'; return; }
    const st = usable ? story(S.op, use, Z, r) : { cap: 'There is no answer to draw.', frame: () => Z.map((z, i) => ({ to: z, cls: colorOf(use[i]), label: use[i] })) };
    const pts = [];
    for (let i = 0; i <= FRAMES; i++) for (const it of st.frame(i / FRAMES)) { if (it.to) pts.push(it.to); if (it.from) pts.push(it.from); if (it.arc) for (let q = 0; q <= 8; q++) pts.push(Engine.polar(it.arc[2] * 1.12, it.arc[0] + (it.arc[1] - it.arc[0]) * q / 8)); if (it.ring) pts.push(C(it.ring, it.ring), C(-it.ring, -it.ring)); }
    const R = Draw.range(pts, ...PLANE);
    R.final = st.frame(1);
    $('planeCap').textContent = st.cap;
    if (play) Draw.motion(t => Draw.plane(svg, st.frame(t), R, tickText), st.ms || MOVE_MS); else { Draw.stop(); Draw.plane(svg, st.frame(1), R, tickText); }
  }

  /* ═══ STEPS ═══ */
  /** How a rectangular number becomes polar. */
  function toPolar(z, name = 'the answer') {
    const { abs, arg } = Engine, x = br(num(z.re)), y = br(num(z.im));
    if (Engine.isZero(z)) return null;
    const where = z.im === 0 ? 'on the ' + (z.re > 0 ? 'positive' : 'negative') + ' real axis' : z.re === 0 ? 'on the ' + (z.im > 0 ? 'positive' : 'negative') + ' imaginary axis' : 'in the ' + (z.re > 0 ? (z.im > 0 ? 'first' : 'fourth') : (z.im > 0 ? 'second' : 'third')) + ' quadrant';
    const add180 = z.re < 0 && z.im !== 0, raw = Math.atan(z.im / z.re), half = angle(Math.PI);
    return step('Write ' + name + ' in polar form', 'Magnitude: √(' + x + '² + ' + y + '²) = ' + num(abs(z)),
      z.re !== 0 && z.im !== 0 ? 'Angle: tan⁻¹(' + br(num(z.im)) + ' / ' + br(num(z.re)) + ') = ' + angle(raw) + (add180 ? '. The number is ' + where + ', so ' + (z.im > 0 ? 'add ' : 'subtract ') + half + ': ' + Engine.angleRaw(arg(z), S.ang) : ', and the number is ' + where) : 'Angle: ' + angle(arg(z)) + ', because the number is ' + where);
  }
  /** Rectangular form of an entry that was typed with an angle. */
  const fromPolar = (text, z, name) => /[∠<@]/.test(text) && !Engine.isZero(z) ? step('Write ' + name + ' in rectangular form', cosSin(z) + ' = ' + rect(z)) : null;
  const cosSin = z => num(Engine.abs(z)) + ' cos(' + angle(Engine.arg(z)) + ') + j ' + num(Engine.abs(z)) + ' sin(' + angle(Engine.arg(z)) + ')';
  /** r∠θ back to rectangular form. */
  const toRect = z => Engine.isZero(z) ? null : step('Write the answer in rectangular form', cosSin(z) + ' = ' + rect(z));
  /** An angle sum, brought back inside one turn when needed. */
  const wrap = x => { const a = Engine.angleRaw(x, S.ang), b = angle(x); return a === b ? b : a + ', which is the same direction as ' + b; };
  const both = z => rect(z) + (Engine.isZero(z) ? '' : ' = ' + pol(z));
  const wide = t => /\s|^−/.test(t) ? '(' + t + ')' : t;   /* brackets round a complex number inside an operation */
  /** One line of a formula, written out with its values. */
  function formStep({ op, text, parts, z }) {
    const { isZero, div, abs } = Engine, zero = isZero(z), sig = most => most > 100 * abs(z) && !zero ? 10 : 5;      /* more digits where close values nearly cancel */
    if (op === 'minus') return step(text, 'Change the sign of both parts: ' + rect(parts[0]) + ' becomes ' + rect(z));
    if (op === '+' || op === '−') { const g = sig(Math.max(...parts.map(abs))); return step(text, parts.map(q => wide(Engine.rect(q, '', g))).join(' ' + op + ' ') + ' = ' + rect(z)); }
    if (op === '∥') {
      if (zero) return step(text, 'One of these is 0 Ω, a short circuit, so the answer is 0 Ω.');
      const y = div(C(1), z), near = Math.max(...parts.map(q => 1 / abs(q))) > 100 * abs(y) ? 10 : 5;
      return step(text, 'Admittances add: ' + parts.map(q => '1/' + wide(Engine.rect(q, '', near))).join(' + ') + ' = ' + rect(y) + ' ℧', 'Turn that back into an impedance: ' + both(z) + ' Ω');
    }
    return step(text, zero ? 'One of these is 0, so the answer is 0.' : parts.map(q => '(' + pol(q) + ')').join(' ' + op + ' ') + ' = ' + pol(z) + ' = ' + rect(z));
  }
  function steps(op, use, Z, r) {
    const { abs, arg, div, finite } = Engine, out = [], z = r.z, A = Z[0], n = Z.length, L = use[0], a = A && abs(A), ta = A && angle(arg(A)), text = k => S.nums[LETTERS.indexOf(k)];
    const forms = () => step('Write ' + names(use) + ' in polar form', ...Z.map((q, i) => use[i] + ' = ' + both(q)));
    if (op === 'add' || op === 'sub') {
      const g = op === 'add' ? ' + ' : ' − ', line = p => { const w = z[p], sig = w !== 0 && Math.max(...Z.map(q => Math.abs(q[p]))) > 100 * Math.abs(w) ? 10 : 5; return Z.map((q, i) => { const t = Engine.real(q[p], '', sig); return i ? br(t) : t; }).join(g) + ' = ' + num(w); };
      out.push(...Z.map((q, i) => fromPolar(text(use[i]), q, use[i])), step((op === 'add' ? 'Add' : 'Subtract') + ' the real parts and the imaginary parts', 'Real: ' + line('re'), 'Imaginary: ' + line('im')), toPolar(z));
    }
    if (op === 'mul' || op === 'div') {
      const times = op === 'mul', s = times ? 1 : -1;
      out.push(forms(), step(times ? 'Multiply the magnitudes and add the angles' : 'Divide the magnitudes and subtract the angles', Z.map(q => br(num(abs(q)))).join(times ? ' × ' : ' ÷ ') + ' = ' + num(abs(z)),
        !Engine.isZero(z) && Z.map((q, i) => i ? brA(angle(arg(q))) : ta).join(times ? ' + ' : ' − ') + ' = ' + wrap(Z.reduce((t, q, i) => t + (i ? s : 1) * arg(q), 0))), toRect(z));
    }
    if (op === 'par') {
      const Y = Z.map(q => div(C(1), q)), most = Math.max(...Y.map(abs)), y = Engine.clean(Y.reduce(Engine.add), most), sig = most > 100 * abs(y) ? 10 : 5;
      if (Engine.isZero(z)) out.push(step(r.say));
      else if (!finite(y) || Engine.isZero(y)) out.push(step('These values are too far from 1 to write out.'));
      else out.push(step('Take ' + names(use) + ' as impedances in Ω, and find the admittance of each', ...Y.map((w, i) => '1/' + use[i] + ' = 1 ÷ (' + pol(Z[i]) + ') = ' + pol(w) + ' = ' + Engine.rect(w, '', sig) + ' ℧')), step('Admittances in parallel add', use.map(k => '1/' + k).join(' + ') + ' = ' + rect(y) + ' ℧'), step('Turn the total back into an impedance', '1 ÷ ' + br(rect(y)) + ' = ' + rect(z) + ' Ω'));
    }
    if (op === 'form') { out.push(...(r.log.length ? r.log.map(formStep) : [step('The formula has one value in it, so there is nothing to work out.')])); if (r.log.length && /[+−]/.test(r.log[r.log.length - 1].op)) out.push(toPolar(z)); }
    if (op === 'conj') out.push(step('Change the sign of the imaginary part', rect(A) + ' becomes ' + rect(z)), !Engine.isZero(A) && step('In polar form, change the sign of the angle', pol(A) + ' becomes ' + pol(z)));
    if (op === 'recip') out.push(forms(), step('Take one over the magnitude, and change the sign of the angle', '1 ÷ ' + br(num(a)) + ' = ' + num(abs(z)) + ', angle ' + angle(arg(z))), toRect(z), step('If ' + L + ' is an impedance in Ω, 1/' + L + ' is its admittance in ℧'));
    if (op === 'abs') out.push(step('Use the two parts as the sides of a right triangle', '|' + L + '| = √(' + br(num(A.re)) + '² + ' + br(num(A.im)) + '²) = ' + num(a)));
    if (op === 'arg') out.push(toPolar(A, L));
    if (op === 'pow' && !Engine.isZero(A)) out.push(forms(), step('Raise the magnitude to the power n, and multiply the angle by n', num(a) + ' to the power ' + num(r.n) + ' = ' + num(abs(z)), num(r.n) + ' × ' + brA(ta) + ' = ' + wrap(r.n * arg(A))), toRect(z));
    if (op === 'roots' && !Engine.isZero(A)) out.push(forms(), step('Take the root of the magnitude', num(a) + ' to the power 1/' + r.n + ' = ' + num(abs(r.list[0]))), step('Divide the angle by n, with k full turns added first', ...r.list.slice(0, 6).map((_, k) => { const x = (arg(A) + 2 * Math.PI * k) / r.n; return 'k = ' + k + ': (' + ta + ' + ' + k + ' × ' + (S.ang === 'deg' ? '360°' : '6.2832 rad') + ') ÷ ' + r.n + ' = ' + wrap(x); }), r.n > 6 && 'and so on, up to k = ' + (r.n - 1)));
    const shown = out.filter(Boolean);
    return r.say && shown.length < 2 ? shown : shown.concat(h('p', { class: 'small' }, 'Steps are printed rounded, so the last digits of a printed sum can differ. The tool uses the full values.'));
  }

  /* ═══ EQUATIONS ═══ */
  const isExample = () => { const e = S[S.mode], w = EX_VALUES[S.mode], near = (t, z) => { const q = get(t || '0'); return !q.err && Engine.abs(Engine.sub(q.z, z)) < 1e-9; }; return e.b.length === 3 && w.M.every((r, i) => r.every((z, j) => near(e.M[i][j], z))) && w.b.every((z, i) => near(e.b[i], z)); };
  const EX_VALUES = {};
  for (const m of ['node', 'mesh']) { const f = t => Engine.read(t, { unit: 'deg' }).z; EX_VALUES[m] = { M: EX[m].M.map(r => r.map(f)), b: EX[m].b.map(f) }; }

  /** Builds the matrix, the unknowns and the sources for the current method and size. */
  function build() {
    const w = WORD[S.mode], e = S[S.mode], n = e.b.length, wrap = $('matrix');
    document.querySelectorAll('#mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === S.mode));
    $('size').textContent = n; $('sizeName').textContent = w.many; $('dec').disabled = n === 1; $('inc').disabled = n === N_MAX;
    $('solveGrid').classList.toggle('wide', n >= WIDE_FROM);
    const field = (val, r, c, name) => h('input', { id: 'c' + r + '-' + c, value: val, placeholder: '0', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'data-r': r, 'data-c': c, 'aria-label': name });
    const grid = h('div', { class: 'brk', id: 'mgrid' }, e.M.map((row, r) => row.map((x, c) => field(x, r, c, w.m + ' row ' + (r + 1) + ' column ' + (c + 1)))));
    wrap.replaceChildren(
      h('div', {}, h('div', { class: 'mhead' }, h('i', { class: 'v' }, w.m), ' in ' + w.mu), grid),
      h('div', {}, h('div', { class: 'mhead ' + TINT[w.x] }, h('i', { class: 'v' }, w.x)), h('div', { class: 'brk' }, e.b.map((_, r) => h('div', { class: 'unk ' + TINT[w.x] }, h('span', {}, v(w.x, r + 1)))))),
      h('div', { class: 'op' }, '='),
      h('div', {}, h('div', { class: 'mhead ' + TINT[w.b] }, h('i', { class: 'v' }, w.b), ' in ' + w.bu), h('div', { class: 'brk', id: 'bgrid' }, e.b.map((x, r) => field(x, r, 'b', 'Source ' + w.b + ' ' + (r + 1))))));
    widths(); at = null; asked = false; solve();
  }
  /** Each column is as wide as its longest entry, so no entry is cut. */
  function widths() {
    const e = S[S.mode], n = e.b.length, w = xs => 'calc(' + Math.max(6, ...xs.map(x => x.length * .92 + .8)).toFixed(1) + 'ch + 10px)';
    $('mgrid').style.gridTemplateColumns = Array.from({ length: n }, (_, c) => w(e.M.map(r => r[c]))).join(' ');
    $('bgrid').style.gridTemplateColumns = w(e.b);
  }
  /** What the cell in use means, and what the tool read in it. */
  function readCell() {
    const p = $('cellRead'), w = WORD[S.mode], ex = isExample();
    document.querySelectorAll('.el').forEach(x => x.classList.remove('hot'));
    const forms = ' Any form works: 0.5 − j0.2, ' + sampleAngle() + (', 1/(4 + j3), 10k.');
    if (!at) { p.replaceChildren(h('span', { class: 'small' }, (ex && S.pic === 'circuit' ? 'Press an entry to see which parts of the circuit make it, or press a part to see where it goes.' : 'Press an entry to see what belongs there. A blank counts as 0.') + forms)); return; }
    const [r, c] = at, rhs = c === 'b', text = rhs ? S[S.mode].b[r] : S[S.mode].M[r][c], blank = !text.trim(), q = get(text || '0'), i = r + 1, j = rhs ? 0 : c + 1, node = S.mode === 'node', off = !rhs && i !== j;
    const name = rhs ? v(w.b, i) : [h('i', { class: 'v' }, w.m), h('sub', {}, n10(i, j)), h('span', { class: 'small' }, ' (row ' + i + ', column ' + j + ')')];
    if (q.err) { p.replaceChildren(...name, ': ', h('span', { class: 'bad' }, q.err)); return; }
    const means = rhs ? (node ? 'the total source current entering node ' + i : 'the total source voltage rise, clockwise around mesh ' + i)
      : !off ? (node ? 'the sum of every admittance connected to node ' + i : 'the sum of every impedance around mesh ' + i)
        : node ? 'minus the admittance between nodes ' + i + ' and ' + j : 'minus the impedance shared by meshes ' + i + ' and ' + j;
    const small = off ? h('div', { class: 'small' }, node ? ['Why minus: in KCL at node ' + i + ', the current leaving toward node ' + j + ' is ', h('i', { class: 'v' }, 'y'), '(', v('V', i), ' − ', v('V', j), '), so ', v('V', j), ' is multiplied by −', h('i', { class: 'v' }, 'y'), '.']
      : ['Why minus: in KVL around mesh ' + i + ', the shared impedance drops ', h('i', { class: 'v' }, 'z'), '(', v('I', i), ' − ', v('I', j), '), so ', v('I', j), ' is multiplied by −', h('i', { class: 'v' }, 'z'), '.'], S[S.mode].b.length && twoWay(r, c) ? '' : node ? ' A dependent source or a supernode equation changes this.' : ' A dependent source or a supermesh equation changes this.') : '';
    if (blank) { p.replaceChildren(...name, ' is blank and counts as 0. Put here ' + means + '.', small); return; }
    const keys = ex ? (rhs ? RHS[r] : CELLS[S.mode][r][c]) : [];
    keys.forEach(k => document.querySelectorAll('.el[data-k="' + k + '"]').forEach(x => x.classList.add('hot')));
    const sum = !rhs && i === j && keys.length > 1 ? keys.map(k => PARTS[S.mode][k][0]).map((t, x) => x && !t.startsWith('−') ? ' + ' + t : x ? ' − ' + t.slice(1) : t).join('') + ' = ' : '', u = ' ' + (rhs ? w.bu : w.mu);
    /* the element behind an off-diagonal entry, so that a wrong sign shows */
    const implied = off && !ex && !Engine.isZero(q.z) && twoWay(r, c) ? ' That makes the ' + (node ? 'admittance' : 'impedance') + ' ' + rect(C(-q.z.re, -q.z.im)) + u + (q.z.im === 0 ? '' : (q.z.im < 0) === node ? ', which is capacitive' : ', which is inductive') + '.' : '';
    p.replaceChildren(...name, ' = ' + sum + rect(q.z) + u + (q.z.im !== 0 && !sum ? ' = ' + pol(q.z) + (S.ang === 'rad' ? ',' : '') + u : '') + ': ' + means + '.' + implied + (ex && !keys.length ? (rhs ? ' No source here.' : ' Nothing is shared.') : ''), ex && !keys.length ? '' : small);
  }
  const sampleAngle = () => S.ang === 'deg' ? '5∠−30' : '5∠−0.52 or 5∠−30°';
  /** True when an entry equals the one across the diagonal, as in any circuit without dependent sources. */
  const twoWay = (r, c) => { const M = S[S.mode].M, x = get(M[r][c] || '0'), y = get(M[c][r] || '0'); return !!x.err || !!y.err || Engine.abs(Engine.sub(x.z, y.z)) <= 1e-9 * Math.max(Engine.abs(x.z), Engine.abs(y.z)); };
  const n10 = (i, j) => i > 9 || j > 9 ? i + ',' + j : '' + i + j;
  let answers = null;
  /** Reads every entry and solves. Runs on every change, so old answers never stay on screen. */
  function solve(play) {
    const w = WORD[S.mode], e = S[S.mode], n = e.b.length, box = $('solution');
    answers = null; $('elimBox').hidden = true;
    let bad = null;
    const read = (t, id, where) => { const q = get(t || '0'), f = $(id); f.setAttribute('aria-invalid', !!q.err); if (q.err && !bad) bad = [where, q.err]; return q.z; };
    const M = e.M.map((row, r) => row.map((x, c) => read(x, 'c' + r + '-' + c, 'row ' + (r + 1) + ', column ' + (c + 1) + ' of ' + w.m)));
    const b = e.b.map((x, r) => read(x, 'c' + r + '-b', 'row ' + (r + 1) + ' of ' + w.b));
    const blank = !e.M.flat().concat(e.b).some(x => x.trim());
    if (blank) box.replaceChildren(h('div', { class: 'note', style: 'border-color:var(--blue);background:var(--blue-b)' }, 'Each row is ' + (S.mode === 'node' ? 'KCL at one node' : 'KVL around one mesh') + '. Press an entry to see what goes in it, or press Load example. The answers appear as you type.'));
    else if (bad) box.replaceChildren(h('div', { class: 'note' }, h('b', {}, 'Fix ' + bad[0] + ' to see the answers. '), bad[1]));
    else {
      const r = Engine.solve(M, b), empty = e.M.findIndex((row, i) => row.every(x => !x.trim()));
      const say = (title, text) => box.replaceChildren(h('div', { class: 'note' }, h('b', {}, title + ' '), text));
      if (empty >= 0) say('Row ' + (empty + 1) + ' of ' + w.m + ' is still empty.', 'Fill it in' + (empty === n - 1 && n > 1 ? ', or press − to take it out.' : '.'));
      else if (r.overflow) say('No answer.', 'These entries are too far apart in size for the tool to work with.');
      else if (r.singular) {
        const why = r.floating ? (S.mode === 'node' ? 'Every row of Y adds to 0: no element connects these nodes to the reference. Check the entries on the diagonal.' : 'Every row of Z adds to 0: no mesh has an impedance of its own. Check the entries on the diagonal.')
          : r.none ? 'These equations contradict each other: two of them, or a combination, ask for different things at once. Check the entries and the sources.'
            : 'One equation repeats what the others already say, so many answers fit. Look for a row that is a combination of the others, or a sign that is wrong.';
        say(r.none ? 'No answer.' : 'No single answer.', why);
      } else {
        answers = r.x;
        /* one thing to look at again, the most likely mistake first */
        const pair = (i, k) => [h('i', { class: 'v' }, w.m), h('sub', {}, n10(i + 1, k + 1))];
        const across = M.flatMap((row, i) => row.map((z, k) => k !== i && !twoWay(i, k) ? [i, k] : null)).filter(Boolean);
        const gap = across.find(([i, k]) => !e.M[i][k].trim()), plus = M.flatMap((row, i) => row.map((z, k) => k !== i && z.re > 0 ? [i, k] : null)).find(Boolean), odd = across[0], down = M.findIndex((row, i) => row[i].re < 0);
        const look = gap ? [pair(...gap), ' is blank and counts as 0, but ', pair(gap[1], gap[0]), ' is not.']
          : plus ? [pair(...plus), ' has a positive real part. This entry is minus the ' + (S.mode === 'node' ? 'admittance between two nodes' : 'impedance two meshes share') + ', so in a circuit of resistors, inductors and capacitors that part is negative or 0. (A ' + (S.mode === 'node' ? 'supernode' : 'supermesh') + ' equation is different.)']
            : down >= 0 ? [pair(down, down), ' has a negative real part. This entry is a sum of ' + (S.mode === 'node' ? 'admittances' : 'impedances') + ', so in a circuit of resistors, inductors and capacitors that part is positive or 0. (A ' + (S.mode === 'node' ? 'supernode' : 'supermesh') + ' equation is different.)']
            : odd ? [pair(...odd), ' and ', pair(odd[1], odd[0]), ' differ. Expect that with a dependent source, or with a ' + (S.mode === 'node' ? 'supernode' : 'supermesh') + ' equation. Otherwise check both.'] : null;
        const count = n === 1 ? 'the equation' : n === 2 ? 'both equations' : 'all ' + n + ' equations';
        box.replaceChildren(h('div', { class: 'answer', id: 'answers' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Polar'), h('th', {}, 'Rectangular'))), h('tbody', {}, r.x.map((z, i) => h('tr', {}, h('td', { class: TINT[w.x] }, v(w.x, i + 1)), h('td', {}, pol(z, w.xu)), h('td', {}, rect(z, w.xu)))))),
          h('div', { class: 'small', style: 'margin-top:6px' }, 'Determinant of ', h('i', { class: 'v' }, w.m), ': ' + rect(r.det))),
          b.every(Engine.isZero) ? h('p', { style: 'margin:8px 0 0' }, 'There is no source in these equations, so every answer is 0.') : '',
          look ? h('p', { style: 'margin:8px 0 0' }, h('b', { class: 't-orange' }, 'Look again: '), look) : '',
          r.cond > Engine.ILL ? h('p', { class: 'bad', style: 'margin:6px 0 0' }, 'Careful: one equation is nearly a combination of the others, so a small change in one entry changes the answers a lot.') : '',
          h('p', { style: 'margin:8px 0 0' }, r.residual < 1e-6 ? [h('span', { class: 'good' }, '✓ '), 'The arithmetic checks: put back into ' + count + ', these answers give the sources. Only you can check that the entries match your circuit.'] : [h('span', { class: 'bad' }, '✗ '), 'Put back into the equations, these answers do not give the sources. Do not rely on them.']));
        $('elimBox').hidden = false; $('elim').replaceChildren(...elimination(M, b, r));
      }
    }
    readCell(); drawPic(play);
  }
  /** The elimination, stage by stage, with the same steps the tool used. */
  function elimination(M, b, r) {
    const w = WORD[S.mode], n = b.length;
    if (n > STEPS_MAX) return [h('p', {}, 'The steps are written out for up to ' + STEPS_MAX + ' equations. This set has ' + n + '.')];
    const table = rows => h('div', { class: 'scroll' }, h('div', { class: 'elim', style: 'grid-template-columns:repeat(' + (n + 1) + ',auto)' }, rows.map(q => q.map((z, k) => h('span', { class: k === n ? 'rhs' : '' }, rect(z))))));
    const say = d => d.swap ? 'Swap rows ' + (d.swap[0] + 1) + ' and ' + (d.swap[1] + 1) + '.' : 'Row ' + (d.row + 1) + ' minus m × row ' + (d.from + 1) + ', with m = ' + br(rect(d.num)) + ' ÷ ' + br(rect(d.den)) + ' = ' + rect(d.f) + '.';
    /* one unknown at a time, from the last row of the reduced table */
    const back = i => { const q = r.tri[i], used = r.x.map((_, k) => k).filter(k => k > i && !Engine.isZero(q[k])); return h('div', {}, v(w.x, i + 1), ' = ', used.length ? ['[' + rect(q[n]), used.map(k => [' − ' + br(rect(q[k])) + ' ', v(w.x, k + 1)]), ']'] : br(rect(q[n])), ' ÷ ' + br(rect(q[i])) + ' = ' + rect(r.x[i], w.xu)); };
    const out = [h('div', { class: 'step' }, h('b', {}, 'Write the equations as rows, with the sources on the right'), table(M.map((q, i) => q.concat([b[i]]))))];
    r.stages.forEach(g => { const d = g.text.find(x => x.row !== undefined); out.push(h('div', { class: 'step' }, h('b', {}, d ? 'Remove ' : 'Put the rows in order', d ? v(w.x, d.from + 1) : '', d ? ' from the rows below row ' + (d.from + 1) : ''), g.text.map(x => h('div', {}, say(x))), table(g.rows))); });
    out.push(h('div', { class: 'step' }, h('b', {}, n === 1 ? 'Divide the source by the entry' : 'Solve from the last row up, putting each answer into the row above'), r.x.map((_, i) => back(i)).reverse()));
    return out.concat(h('p', { class: 'small' }, 'Steps are printed rounded. The tool uses the full values.'));
  }

  /* ═══ CIRCUIT PICTURE ═══ */
  let asked = false;                            /* true after Example circuit is pressed while the entries are not the example */
  function drawPic(play) {
    const ex = isExample(), w = WORD[S.mode], svg = $('picSvg');
    const show = S.pic === 'circuit' && (ex || asked) ? 'circuit' : 'arrows';
    document.querySelectorAll('#pic button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.pic === show); });
    const cap = $('picCap'), key = $('picKey');
    if (show === 'circuit') {
      Draw.stop(); svg.replaceChildren();
      if (!ex) { key.replaceChildren(); s('text', { x: 345, y: 175, 'text-anchor': 'middle', 'font-size': 18 }, svg, 'Your entries are not the example, so there is no circuit to draw.'); s('text', { x: 345, y: 203, 'text-anchor': 'middle', 'font-size': 18 }, svg, 'Load example brings the circuit back.'); cap.textContent = ''; return; }
      (S.mode === 'node' ? nodeCircuit : meshCircuit)(svg);
      key.replaceChildren(h('span', { class: 'k-blue' }, 'voltage'), h('span', { class: 'k-red' }, 'current'), h('span', { class: 'k-orange' }, 'in the entry you pressed'));
      cap.textContent = S.mode === 'node' ? 'The circuit behind the example. Every element is marked with its admittance in ℧.' : 'The circuit behind the example. Every element is marked with its impedance in Ω.';
      readCell(); return;
    }
    const c = w.x === 'V' ? 'blue' : 'red', gone = S.pic === 'circuit' && !ex ? ' The example’s circuit is hidden because your entries differ from it.' : '';
    key.replaceChildren(h('span', { class: 'k-' + c }, w.x === 'V' ? 'node voltages' : 'mesh currents'));
    if (!answers) { Draw.stop(); Draw.plane(svg, [], Draw.range([C(5), C(0, 3)], ...PIC), tickText); cap.textContent = 'The arrows appear when the equations have an answer.' + gone; return; }
    const R = Draw.range(answers, ...PIC), f = t => Draw.plane(svg, answers.map((z, i) => ({ to: C(z.re * t, z.im * t), cls: c, label: t > .8 ? w.x : '', sub: String(i + 1) })), R, tickText);
    R.final = answers.map(z => ({ to: z }));
    const zero = answers.map((z, i) => Engine.isZero(z) ? w.x + (i + 1) : '').filter(Boolean);
    cap.textContent = 'The answers on the complex plane, in ' + (w.xu === 'V' ? 'volts' : 'amperes') + '.' + (zero.length ? ' ' + zero.join(', ') + (zero.length > 1 ? ' are 0.' : ' is 0.') : '') + gone;
    if (play) Draw.motion(t => f(1 - (1 - t) ** 3), GROW_MS); else { Draw.stop(); f(1); }
  }
  /** Name of a part for screen readers and for the line under the matrix. */
  const partName = k => PARTS[S.mode][k][1];
  const P = (svg, kind, x, y, len, vert, k, o = {}) => { const [val, name] = PARTS[S.mode][k], src = k[0] === 's', u = src ? (S.mode === 'node' ? ' A' : ' V') : (S.mode === 'node' ? ' ℧' : ' Ω');
    const text = src ? Engine.phasor(get0(val), 'deg', u.trim()) : val + u;   /* sources always in degrees, so the labels fit */ return Draw.part(svg, kind, x, y, len, vert, { k, label: text, name: text + ', ' + name, ...o }); };
  const get0 = t => Engine.read(t, { unit: 'deg' }).z;
  function nodeCircuit(svg) {
    const top = 120, bot = 300, mid = 210, L = bot - top;
    s('path', { d: `M30 ${bot}H594M30 ${top}H202M402 ${top}H594M122 ${top}V46M512 ${top}V46M302 ${bot}v14M284 ${bot + 14}h36M291 ${bot + 21}h22M298 ${bot + 28}h8`, class: 'wire' }, svg);
    s('text', { x: 332, y: bot + 28, 'font-size': 15 }, svg, 'reference, 0 V');
    P(svg, 'I', 30, mid, L, 1, 's1'); P(svg, 'R', 122, mid, L, 1, 'g1', { lx: 15 }); P(svg, 'L', 202, mid, L, 1, 'l1', { lx: 13 });
    P(svg, 'C', 302, mid, L, 1, 'c2');
    P(svg, 'I', 402, mid, L, 1, 's3'); P(svg, 'R', 512, mid, L, 1, 'g3', { lx: 15 }); P(svg, 'L', 594, mid, L, 1, 'l3', { lx: 13 });
    P(svg, 'R', 252, top, 100, 0, 'y12'); P(svg, 'R', 352, top, 100, 0, 'y23'); P(svg, 'R', 317, 46, 390, 0, 'y13');
    [[76, 1], [302, 2], [553, 3]].forEach(([x, k]) => { s('circle', { cx: x, cy: top, r: 8, class: 'f-blue' }, svg); sText(svg, { x, y: top - 17, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, class: 'f-blue' }, 'V', String(k)); });
  }
  function meshCircuit(svg) {
    const top = 78, bot = 300, mid = 189, L = bot - top, X = [46, 230, 414, 598];
    s('path', { d: `M${X[0]} ${bot}H${X[3]}`, class: 'wire' }, svg);
    P(svg, 'V', X[0], mid, L, 1, 's1'); P(svg, 'R', X[1], mid, L, 1, 'r12', { lx: 15 }); P(svg, 'R', X[2], mid, L, 1, 'r23', { lx: 15 }); P(svg, 'V', X[3], mid, L, 1, 's3', { plus: 'end' });
    [['r1', 'l1', 'L'], ['r2', 'c2', 'C'], ['r3', 'l3', 'L']].forEach(([a, b, kind], i) => { P(svg, 'R', X[i] + 46, top, 92, 0, a); P(svg, kind, X[i] + 138, top, 92, 0, b, { up: kind === 'C' ? 22 : 18 }); });
    [1, 2, 3].forEach(k => { const x = X[k - 1] + 118, y = mid + 8, r = 30, a0 = 2.5, a1 = -.55;    /* clockwise, open at the lower left */
      const p = a => [x + r * Math.cos(a), y - r * Math.sin(a)], [sx, sy] = p(a0), [ex, ey] = p(a1), tx = Math.sin(a1), ty = Math.cos(a1);
      s('path', { d: `M${sx} ${sy}A${r} ${r} 0 1 1 ${ex} ${ey}`, class: 's-red', 'stroke-width': 4.5, fill: 'none' }, svg);
      s('path', { d: `M${ex + tx * 14} ${ey + ty * 14}L${ex - ty * 9} ${ey + tx * 9}L${ex + ty * 9} ${ey - tx * 9}Z`, class: 'f-red' }, svg);
      sText(svg, { x: x - 1, y: y + 7, 'text-anchor': 'middle', 'font-size': 23, 'font-weight': 700, class: 'f-red' }, 'I', String(k)); });
  }
  /** Marks every entry that a pressed part belongs to. */
  function pressPart(k) {
    const w = WORD[S.mode], plus = [], minusAt = [], src = [];
    document.querySelectorAll('.brk input').forEach(x => x.classList.remove('hot'));
    document.querySelectorAll('.el').forEach(x => x.classList.toggle('hot', x.dataset.k === k));
    CELLS[S.mode].forEach((row, r) => row.forEach((c, j) => { if (c.includes(k)) { (r === j ? plus : minusAt).push(n10(r + 1, j + 1)); $('c' + r + '-' + j).classList.add('hot'); } }));
    RHS.forEach((c, r) => { if (c.includes(k)) { src.push(String(r + 1)); $('c' + r + '-b').classList.add('hot'); } });
    const list = (letter, xs) => xs.map((x, i) => [i ? ' and ' : '', h('i', { class: 'v' }, letter), h('sub', {}, x)]);
    const name = document.querySelector('.el[data-k="' + k + '"] text').textContent;
    $('cellRead').replaceChildren(...[h('b', {}, name), ', ' + partName(k) + ': ', src.length ? ['it is ', list(w.b, src), S.mode === 'node' ? ', positive because the current enters the node.' : ', positive because it rises in the clockwise direction.'] : ['added into ', list(w.m, plus), minusAt.length ? [', and with a minus sign it is ', list(w.m, minusAt)] : '', '.']].flat(9));
  }

  /* ═══ PAGE ═══ */
  function view(name) {
    S.view = name;
    for (const k of ['calc', 'solve']) { $('view-' + k).hidden = k !== name; $('tab-' + k).setAttribute('aria-selected', k === name); $('tab-' + k).tabIndex = k === name ? 0 : -1; }
    Draw.stop(); if (name === 'calc') calc(false); else solve(false);
  }
  const look = () => { document.documentElement.dataset.view = S.dark ? 'dark' : 'light'; $('darkBtn').setAttribute('aria-pressed', S.dark); $('darkBtn').textContent = S.dark ? 'Light view' : 'Dark view'; };
  /** Typing < or @ gives ∠, with the caret kept in place. */
  function tidy(f) { if (/[<@]/.test(f.value)) { const p = f.selectionStart; f.value = f.value.replace(/[<@]/g, '∠'); f.setSelectionRange(p, p); } return f.value; }
  /** The formula: < gives ∠, || and // give ∥, and a letter on its own becomes a capital. */
  function tidyForm(f) {
    tidy(f);
    const p = f.selectionStart, fix = s => s.replace(/\|\||\/\//g, '∥').replace(/(?<![A-Za-z0-9])[a-f](?![A-Za-z])/g, c => c.toUpperCase()), v = fix(f.value);
    if (v !== f.value) { const q = fix(f.value.slice(0, p)).length; f.value = v; f.setSelectionRange(q, q); }
    return v;
  }
  /** A typed angle keeps the unit it was typed in (30 becomes 30°), so no value changes. */
  function setAngle(u) {
    if (u === S.ang) return;
    const f = t => Engine.convertAngles(t, S.ang, u);
    S.nums = S.nums.map(f); S.form = Engine.convertAngles(S.form, S.ang, u, () => C(1));
    for (const m of ['node', 'mesh']) { S[m].M = S[m].M.map(r => r.map(f)); S[m].b = S[m].b.map(f); }
    if (undo) { undo.set.M = undo.set.M.map(r => r.map(f)); undo.set.b = undo.set.b.map(f); }
    S.ang = u; refresh();
  }
  /** Puts the whole state on the page. */
  function refresh() {
    look();
    document.querySelectorAll('#ang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ang === S.ang));
    fields(); $('n').value = S.n; $('form').value = S.form; $('howto').textContent = 'Any form works: 3 + j4, ' + (S.ang === 'deg' ? '5∠30' : '5∠0.52 or 5∠30°') + ', 1/(4 + j3), 10k. Typing < gives ∠.'; $('undo').hidden = !undo;
    build(); view(S.view);
  }
  const replaceSet = next => { undo = { mode: S.mode, set: copy(S[S.mode]) }; S[S.mode] = next; $('undo').hidden = false; build(); };

  /* ═══ START ═══ */
  const opBtn = k => h('button', { 'data-op': k, 'aria-pressed': 'false', onclick: () => { S.op = k; calc(true); if (k === 'form') $('form').focus(); } }, h('span'), OPS[k].w ? h('small', {}, ' ' + OPS[k].w) : '');
  $('ops2').append(...['add', 'sub', 'mul', 'div', 'par', 'form'].map(opBtn));
  $('ops1').append(...['conj', 'recip', 'abs', 'arg', 'pow', 'roots'].map(opBtn), h('span', { id: 'nWrap' }, h('label', { for: 'n' }, 'n ='), h('input', { id: 'n', value: '2', autocomplete: 'off', oninput: e => { S.n = e.target.value; calc(false); } })));
  /** Puts ∠ where the caret is. */
  function insertAngle(f, keep) { const p = f.selectionStart ?? f.value.length; f.value = f.value.slice(0, p) + '∠' + f.value.slice(f.selectionEnd ?? p); f.focus(); f.setSelectionRange(p + 1, p + 1); keep(f.value); calc(false); }
  $('add').addEventListener('click', () => { S.count++; fields(); calc(true); const f = $(LETTERS[S.count - 1]); f.focus(); f.select(); });
  $('drop').addEventListener('click', () => { S.count--; fields(); calc(false); $('add').focus(); });
  $('form').addEventListener('input', e => { S.form = tidyForm(e.target); calc(false); });
  $('swap').addEventListener('click', () => { [S.nums[0], S.nums[1]] = [S.nums[1], S.nums[0]]; fields(); calc(true); });
  $('play').addEventListener('click', () => again && again());
  $('ang').addEventListener('click', e => e.target.dataset.ang && setAngle(e.target.dataset.ang));
  $('darkBtn').addEventListener('click', () => { S.dark = !S.dark; look(); });
  $('modelBtn').addEventListener('click', () => { const m = $('model'); m.hidden = !m.hidden; $('modelBtn').setAttribute('aria-expanded', !m.hidden); $('modelBtn').setAttribute('aria-pressed', !m.hidden); });
  for (const k of ['calc', 'solve']) { $('tab-' + k).addEventListener('click', () => view(k)); $('tab-' + k).addEventListener('keydown', e => { if (/^Arrow(Left|Right)$/.test(e.key)) { const o = k === 'calc' ? 'solve' : 'calc'; view(o); $('tab-' + o).focus(); } }); }
  $('mode').addEventListener('click', e => { const m = e.target.closest('button')?.dataset.mode; if (m && m !== S.mode) { S.mode = m; build(); } });
  const resize = n => { const e = S[S.mode], o = e.b.length; if (n < 1 || n > N_MAX) return; const next = { M: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r < o && c < o ? e.M[r][c] : '')), b: Array.from({ length: n }, (_, r) => r < o ? e.b[r] : '') };
    if (n < o) replaceSet(next); else { S[S.mode] = next; build(); } };
  $('dec').addEventListener('click', () => resize(S[S.mode].b.length - 1)); $('inc').addEventListener('click', () => resize(S[S.mode].b.length + 1));
  $('example').addEventListener('click', () => { const e = copy(EX[S.mode]), f = t => Engine.convertAngles(t, 'deg', S.ang); S.pic = 'circuit'; replaceSet({ M: e.M.map(r => r.map(f)), b: e.b.map(f) }); });
  $('clear').addEventListener('click', () => { const n = S[S.mode].b.length; replaceSet({ M: Array.from({ length: n }, () => Array(n).fill('')), b: Array(n).fill('') }); });
  $('undo').addEventListener('click', () => { if (!undo) return; S.mode = undo.mode; S[S.mode] = undo.set; undo = null; $('undo').hidden = true; build(); });
  $('matrix').addEventListener('input', e => { const f = e.target, { r, c } = f.dataset, x = tidy(f); if (c === 'b') S[S.mode].b[r] = x; else S[S.mode].M[r][c] = x; asked = false; widths(); solve(false); });
  $('matrix').addEventListener('focusin', e => { const { r, c } = e.target.dataset; if (r === undefined) return; document.querySelectorAll('.brk input').forEach(x => x.classList.remove('hot')); at = [+r, c === 'b' ? c : +c]; readCell(); });
  $('matrix').addEventListener('keydown', e => { const { r, c } = e.target.dataset; const d = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && r !== undefined) { const f = $('c' + (+r + d) + '-' + c); if (f) { e.preventDefault(); f.focus(); f.select(); } } });
  $('picSvg').addEventListener('click', e => { const g = e.target.closest('.el'); if (g) pressPart(g.dataset.k); });
  $('picSvg').addEventListener('keydown', e => { const g = e.target.closest('.el'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pressPart(g.dataset.k); } });
  $('pic').addEventListener('click', e => { const p = e.target.closest('button')?.dataset.pic; if (p) { S.pic = p; asked = p === 'circuit'; drawPic(p === 'arrows'); readCell(); } });
  refresh();
}
