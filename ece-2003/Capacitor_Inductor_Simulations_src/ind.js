/* ═══ INDUCTOR ═══ what this page says and draws that the capacitor page does not */
const P = (() => {
  return {
    kind: 'L', name: 'inductor', K: 'L', Kunit: 'H', tc0: .2,
    x: ['i', 'L', 'A', 'red', 'current in the inductor'], y: ['v', 'L', 'V', 'blue', 'voltage across the inductor'], s: ['ψ', '', 'Wb-turns', 'orange'],
    sw: { vs: 12, r: 4, k: .8, rb: 0 }, rRange: [2, 10, .5], rUnit: 1, kRange: [.2, 1.2, .1], kUnit: 1,
    sh: { drive: 'x', shape: 'ramp', px: 2, py: 20, T: 4e-3, k: 10e-3, edge: .2e-3, duty: .5, t0: .6e-3 }, px: [.5, 4, .5], py: [5, 40, 5], pyUnit: 1, kRange2: [5, 50, 1], kUnit2: 1e-3,
    shapes: [['ramp', 'Ramp and hold'], ['triangle', 'Triangle'], ['sine', 'Sine'], ['square', 'Square'], ['pulse', 'Pulse'], ['sawtooth', 'Sawtooth']],
    bd: { n: 100, area: 10, len: 10, mr: 100, i: 2 },
    tcText: (c, p, plain) => p.pos === 'B' && c.rb ? ` = L/(R + ${c.rb} Ω) = ${plain(p.tc)}` : ` = L/R = ${plain(p.tc)}`, kText: v => +v.toFixed(1) + ' H',

    /* ── the element in the circuit: a coil on a core, and the flux through it ── */
    element(g, { E, s, k, range }) {
      const f = (k - range[0]) / (range[1] - range[0]), turns = 5 + Math.round(5 * f), x = E.x, r = 40, y0 = 158, y1 = 316, pitch = (y1 - y0) / turns, tilt = 9;
      s('path', { d: `M${x} ${E.top}V${y0 - 22}H${x - r}V${y0}M${x - r} ${y1}V${y1 + 22}H${x}V${E.bot}`, class: 'wire' }, g);
      const half = (n, back) => { let d = ''; for (let j = 0; j <= 20; j++) { const a = Math.PI * (j / 20 + (back ? 1 : 0)); d += (j ? 'L' : 'M') + (x - r * Math.cos(a)).toFixed(1) + ' ' + (y0 + pitch * (n + a / 2 / Math.PI) + tilt * Math.sin(a)).toFixed(1); } return d; };
      /* flux: closed loops, up through the core and down outside when i > 0 (right-hand rule for this winding) */
      const loops = [];
      const loop = (side, k2) => { const xi = x + side * (6 + k2 * 11), xo = x + side * (60 + k2 * 15), a = y0 - 10 - k2 * 5, b = y1 + 10 + k2 * 5, m = (y0 + y1) / 2; const q = s('g', { style: 'display:none' }, g);
        s('path', { d: `M${xi} ${b}V${a}C${xi} ${a - 26 - k2 * 7} ${xo} ${a - 26 - k2 * 7} ${xo} ${a + 26}V${b - 26}C${xo} ${b + 26 + k2 * 7} ${xi} ${b + 26 + k2 * 7} ${xi} ${b}`, class: 's-orange', fill: 'none', 'stroke-width': 3.5 }, q);
        const dn = s('path', { d: `M${xo} ${m + 11}l-8 -17h16Z`, class: 'f-orange' }, q), up = s('path', { d: `M${xo} ${m - 11}l-8 17h16Z`, class: 'f-orange' }, q); loops.push({ q, dn, up, k2 }); };
      for (const side of [-1, 1]) for (let k2 = 0; k2 < 3; k2++) loop(side, k2);
      for (let n = 0; n < turns; n++) s('path', { d: half(n, true), class: 'coil back' }, g);
      s('rect', { x: x - 25, y: y0 - 12, width: 50, height: y1 - y0 + 24, rx: 6, class: 'steel' }, g);
      const inner = [];
      for (const side of [-1, 1]) { const a = s('path', { d: `M${x + side * 12} ${y1 + 4}V${y0 + 8}M${x + side * 12} ${y0 - 8}l-7 16h14Z`, class: 's-orange f-orange', 'stroke-width': 3.5, style: 'display:none' }, g), b = s('path', { d: `M${x + side * 12} ${y0 - 4}V${y1 - 8}M${x + side * 12} ${y1 + 8}l-7 -16h14Z`, class: 's-orange f-orange', 'stroke-width': 3.5, style: 'display:none' }, g); inner.push([a, b]); }
      for (let n = 0; n < turns; n++) s('path', { d: half(n, false), class: 'coil' }, g);
      /* the way the moving charge takes: lead in, the front of each turn, lead out */
      const inside = [[x, E.top + 0], [x, y0 - 22], [x - r, y0 - 22], [x - r, y0]];
      for (let n = 0; n < turns; n++) for (let j = 1; j <= 24; j++) { const a = 2 * Math.PI * j / 24; inside.push([x - r * Math.cos(a), y0 + pitch * (n + j / 24) + tilt * Math.sin(a), j > 12]); }
      inside.push([x - r, y1 + 22], [x, y1 + 22], [x, E.bot]);
      return { plus: 140, minus: 334, inTop: [x, E.top], outBot: [x, E.bot], inside,
        set(f0) { const n = f0 === 0 ? 0 : Math.ceil(Math.abs(f0) * 3 - .02), up = f0 >= 0; for (const l of loops) { l.q.style.display = l.k2 < n ? '' : 'none'; l.dn.style.display = up ? '' : 'none'; l.up.style.display = up ? 'none' : ''; } for (const [a, b] of inner) { a.style.display = n && up ? '' : 'none'; b.style.display = n && !up ? '' : 'none'; } } };
    },

    say(pos, o, p, { sym, settled, none, rb, dir }) {
      const v = () => sym(['v', 'L']), i = () => sym(['i', 'L']);
      if (none && pos === 'B') return [h2('Nothing is stored. '), 'Move the switch to A to build up a current.'];
      if (settled) return pos === 'A' ? [h2('Settled. '), i(), ' is within 1% of ', sym(['V', 'S']), '/', sym(['R', '']), '. It hardly changes, so ', v(), ' is almost 0, but the flux is still there.'] : [h2('Nearly empty. '), 'Less than 1% of the current is left.'];
      if (pos === 'A') return dir >= 0 ? [h2('Building up. '), i(), ' rises and the flux grows with it. As ', i(), ' rises, more voltage drops across the resistor, so less is left for ', v(), '.'] : [h2('Settling down. '), i(), ' is above its final value, so it falls and ', v(), ' is negative.'];
      return [h2('Dying away. '), 'The source is out, but ', i(), ' cannot stop at once. KVL round path B gives ', v(), ' = −', ...(rb ? ['(', sym(['R', '']), ` + ${rb} Ω)`] : [sym(['R', ''])]), i(), ', and the stored energy becomes heat.'];
    },
    sayShape(o, { sym, near, full, drive, steady }) {
      const flat = Math.abs(o.y) < 1e-6 * full.y, i = sym(['i', 'L']);
      if (near) return [h2('A true jump. '), 'It would need an infinite voltage for an instant. No real source can do it: ', i, ' is continuous.'];
      if (flat && !steady) return [h2('Turning point. '), 'At this instant ', i, ' has no slope, so ', sym(['v', 'L']), ' = 0.'];
      if (flat) return [h2('Holding. '), ...(drive === 'x' ? ['The current is steady, so ', sym(['v', 'L']), ' = 0.'] : ['The voltage is 0, so ', i, ' keeps its value.']), o.w > 1e-9 * full.w ? ' The energy stays in the field.' : ''];
      return Math.abs(o.p) < 1e-6 * full.p ? [h2('Zero crossing. '), 'At this instant no energy moves.'] : o.p > 0 ? [h2('Storing. '), sym(['p', '']), ' is positive: the source delivers energy to the magnetic field.'] : [h2('Giving back. '), sym(['p', '']), ' is negative: the inductor returns its energy to the source.'];
    },
    rule(o, { sym, num, full, c, sw, near }) {
      if (near) return ['At the jump the slope of ', sym(['i', 'L']), ' is infinite, and so is ', sym(['v', 'L']), '.'];
      if (sw || c.drive === 'x') { const m = o.y / c.k; return [sym(['v', 'L']), ' = ', sym(['L', '']), ' × slope of ', sym(['i', 'L']), sw ? '' : ' (black line)', ' = ', sw ? P.kText(c.k) : num(c.k, 'H'), ' × ', sw ? num(m, 'A/s') : num(m / 1000, 'A/ms'), ' = ', h3(num(o.y, 'V', full.y), 'blue')]; }
      return [sym(['i', 'L']), ' = area under ', sym(['v', 'L']), ' ÷ ', sym(['L', '']), ' = ', num(o.s, 'V·s', full.s), ' ÷ ', num(c.k, 'H'), ' = ', h3(num(o.x, 'A', full.x), 'red')];
    },

    buildControls({ c, lab, slider, sym, num, q, h, reset }) {
      c.append(lab('Coil and core'),
        slider('n', ['Turns ', sym(['N', ''])], 10, 500, 10, () => q.n, v => q.n = v, v => String(v)),
        slider('area', ['Core area ', sym(['A', ''])], 1, 50, 1, () => q.area, v => q.area = v, v => v + ' cm²'),
        slider('len', ['Core length ', sym(['l', ''])], 2, 30, 1, () => q.len, v => q.len = v, v => v + ' cm'),
        slider('mr', ['Core material ', sym(['μ', 'r'])], 0, 3, .1, () => Math.log10(q.mr), v => q.mr = +(10 ** v).toPrecision(2), v => { const m = +(10 ** v).toPrecision(2); return m === 1 ? '1 (air)' : String(m); }),
        lab('Current'),
        slider('i', ['Steady current ', sym(['i', 'L'])], .5, 10, .5, () => q.i, v => q.i = v, v => v + ' A'),
        h('div', { class: 'wide' }, h('button', { class: 'quiet', onclick: reset }, 'Back to the starting build')));
    },
    build(q) { const g = { mr: q.mr, n: q.n, area: q.area * 1e-4, len: q.len * 1e-2 }, L = Engine.inductance(g); return { L, psi: L * q.i, w: L * q.i * q.i / 2, B: Engine.flux(g, q.i) }; },
    baseText: b => `N = ${b.n}, A = ${b.area} cm², l = ${b.len} cm, μᵣ = ${b.mr}, ${b.i} A`,
    facts: (q, r, num, base) => { const b = P.build(base); return [
      [['L', ''], ' = μN²A/l', num(r.L, 'H'), r.L, b.L, 'ink'], [['i', 'L'], ', steady', num(q.i, 'A'), q.i, base.i, 'red'], [['ψ', ''], ' = Li', num(r.psi, 'Wb-turns'), r.psi, b.psi, 'orange'], [['w', ''], ' = ½Li²', num(r.w, 'J'), r.w, b.w, 'green']]; },
    sayBuild(q, r, { num }) {
      if (q.mr > 1 && r.B > 1.5) return [h2(`A real iron core would not do this. `), `The flux density would be ${num(r.B, 'T')}, and iron saturates at about 1.5 to 2 T. Past that, L falls and this model no longer holds.`];
      return [h2('The current is steady, so '), Draw.h('i', { class: 'v' }, 'v', Draw.h('sub', {}, 'L')), ` = 0. The core carries ${num(r.B, 'T')} of flux density (flux per square meter).` + (q.mr > 1 ? ' The formula counts core along the whole path of the flux, as in a ring. An open rod gives less.' : '')];
    },
    picture3d(g, q, r, turn, { s, num }) {
      const H = q.len / 2, R = Math.sqrt(q.area / Math.PI), rc = R * 1.12 + .35;
      const turns = Math.max(3, Math.min(Math.round(2 + q.len * 1.5), Math.round(3 + q.n / 14))), ring = (x, rr, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, j) => { const a = a0 + (a1 - a0) * j / n; return [x, rr * Math.cos(a), rr * Math.sin(a)]; });
      /* a flux loop lies in a plane through the axis. This winding turns from y to z as it goes along +x, so B is along +x inside the core and back along −x outside */
      const many = Math.max(1, Math.min(3, Math.round(1.6 + Math.log10(r.psi / .025) * .8)));
      const step = .55 * rc + .5, k0 = Math.min(42, 520 / (q.len + 3 + 2 * many * step * .7), 235 / (2 * (rc + step * (many + .4)))), V = Space.view(turn, 320, 196, k0);
      Space.ruler(s, g, k0);
      const loops = []; for (const a of [90, -90, 145, -145]) for (let k = 0; k < many; k++) loops.push([a * Math.PI / 180, k]);
      const arc = ([a, k]) => { const out = rc + step * (k + 1), e = H + .9 + k * step * .6, u = [Math.sin(a), Math.cos(a)], P2 = []; for (let j = 0; j <= 40; j++) { const f = Math.PI * j / 40, x = Math.cos(f) * e, y = Math.pow(Math.sin(f), .75) * out + R * .4 * (1 - Math.sin(f)); P2.push([x, y * u[0], y * u[1]]); } const c = R * .35, face = H + .4; P2.unshift([face, c * u[0], c * u[1]]); P2.push([-face, c * u[0], c * u[1]]); return P2; };
      const draw = l => { const L = arc(l), m = V(L[21]), d = V(L[22]), z = V(L[20]), n = Math.hypot(d[0] - z[0], d[1] - z[1]) || 1, ux = (d[0] - z[0]) / n, uy = (d[1] - z[1]) / n; s('path', { d: Space.poly(V, L), class: 's-orange', fill: 'none', 'stroke-width': 3.5 }, g); s('path', { d: `M${m[0] + ux * 11} ${m[1] + uy * 11}L${m[0] - ux * 8 - uy * 8} ${m[1] - uy * 8 + ux * 8}L${m[0] - ux * 8 + uy * 8} ${m[1] - uy * 8 - ux * 8}Z`, class: 'f-orange' }, g); };
      const deep = l => V(arc(l)[21])[2]; loops.sort((a, b) => deep(a) - deep(b));
      loops.filter(l => deep(l) < 0).forEach(draw);
      /* helix, split where it passes from the far side to the near side */
      const pts = []; for (let j = 0; j <= turns * 48; j++) { const a = Math.PI + 2 * Math.PI * j / 48; pts.push([-H * .94 + 1.88 * H * j / (turns * 48), rc * Math.cos(a), rc * Math.sin(a)]); }
      const mid = p => V(p)[2] - V([p[0], 0, 0])[2]; const runs = { back: [], front: [] }; let now = null, L = [];
      pts.forEach((p, j) => { const k = mid(p) >= 0 ? 'front' : 'back'; if (now && k !== now) { L.push(p); runs[now].push(L); L = [p]; } now = k; if (L[L.length - 1] !== p) L.push(p); if (j === pts.length - 1) runs[now].push(L); });
      const coil = (L2, c) => s('path', { d: Space.poly(V, L2), class: 'coil ' + c }, g);
      runs.back.forEach(L2 => coil(L2, 'back'));
      /* core: a rod with its nearer end showing */
      const near = V([H + .4, 0, 0])[2] > V([-H - .4, 0, 0])[2] ? 1 : -1, sil = []; let best = 0, ba = 0; for (let j = 0; j < 180; j++) { const a = Math.PI * j / 90, p = V([0, R * Math.cos(a), R * Math.sin(a)]), o = V([0, 0, 0]), ax = V([1, 0, 0]), dx = ax[0] - o[0], dy = ax[1] - o[1], n = Math.hypot(dx, dy) || 1, off = ((p[0] - o[0]) * -dy + (p[1] - o[1]) * dx) / n; if (off > best) { best = off; ba = a; } }
      const rod = q.mr > 1 ? 'steel' : 'bg', o2 = { 'fill-opacity': q.mr > 1 ? 1 : .35, stroke: 'var(--ink)', 'stroke-width': 2, 'stroke-linejoin': 'round' };
      const half = s0 => ring(s0 * (H + .4), R, ba, ba + Math.PI, 24), other = s0 => ring(s0 * (H + .4), R, ba + Math.PI, ba, 24), way = side => { const a = V(half(1)[12]), c = V([H + .4, 0, 0]), b = V([-H - .4, 0, 0]); return ((a[0] - c[0]) * (c[0] - b[0]) + (a[1] - c[1]) * (c[1] - b[1]) > 0) === (side > 0); };
      const end = sd => way(sd) ? ring(sd * (H + .4), R, ba, ba + Math.PI, 24) : ring(sd * (H + .4), R, ba, ba - Math.PI, 24);
      s('path', { d: Space.poly(V, [...end(1), ...end(-1).reverse()]) + 'Z', class: rod, ...o2 }, g);
      s('path', { d: Space.poly(V, ring(near * (H + .4), R, 0, 2 * Math.PI, 40)) + 'Z', class: rod, ...o2 }, g);
      runs.front.forEach(L2 => coil(L2, ''));
      loops.filter(l => deep(l) >= 0).forEach(draw);
      /* leads and the current arrow, going into the left end */
      const a0 = V(pts[0]), a1 = V(pts[pts.length - 1]);
      s('path', { d: `M${a0[0]} ${a0[1]}V396M${a1[0]} ${a1[1]}V396`, class: 'coil' }, g);
      s('path', { d: `M${a0[0] - 20} 394V366`, class: 's-red', 'stroke-width': 6 }, g); s('path', { d: `M${a0[0] - 20} 350l-9 17h18Z`, class: 'f-red' }, g);
      const T = (x, y, t, o = {}) => s('text', { x, y, 'font-size': 18, 'font-weight': 700, ...o }, g, t);
      T(a0[0] - 34, 380, num(q.i, 'A'), { 'text-anchor': 'end', class: 'f-red' });
      T(20, 34, 'N = ' + q.n); T(20, 60, 'A = ' + q.area + ' cm²'); T(20, 86, 'l = ' + q.len + ' cm');
      if (turns < q.n) s('text', { x: 620, y: 424, 'text-anchor': 'end', 'font-size': 14 }, g, `${turns} of the ${q.n} turns are drawn`);
    },

    tries: [
      { name: 'One time constant', tab: 'sw', set: { t: 0 }, ask: 'Play. What part of its final 3 A has the current reached after one time constant, and after five?', answer: '63.2% after one (1.90 A at 0.2 s) and 99.3% after five (2.98 A at 1 s).' },
      { name: 'Double the resistor', tab: 'sw', set: { r: 8, t: .1 }, ask: 'R is now 8 Ω, not 4 Ω. Is the inductor slower, as a capacitor would be?', answer: 'No, faster. The time constant is L/R, so it halves to 0.1 s. The final current halves too, to 1.5 A.' },
      { name: 'Try to stop the current', tab: 'sw', set: { rb: 100, events: [{ t: 0, pos: 'A' }, { t: 1.5, pos: 'B' }], t: 1.5 }, ask: 'The switch has just moved to B, where there is 100 Ω more. What is the voltage across the inductor, and why so large?', answer: 'About −312 V, from a 12 V source. The 3 A cannot stop at once, so it is pushed through 104 Ω. With no path at all the voltage would grow until a spark jumps the switch.' },
      { name: 'Current lags voltage', tab: 'sh', set: { shape: 'sine', t: 1e-3 }, ask: 'The current is at its peak. Why is the voltage zero there, and when did the voltage peak?', answer: 'At its peak the current has zero slope, so v = 0. The voltage peaked where the current crossed zero going up, a quarter period earlier. A full period is 360°, so the current lags by 90°.' },
      { name: 'Square voltage, sloping current', tab: 'sh', set: { drive: 'y', shape: 'square', t: 2e-3 }, ask: 'The source now sets the voltage: 20 V, then −20 V. Why does the current come out as a triangle?', answer: 'The current is the area under the voltage, divided by L. A steady 20 V adds area at a steady rate: 2 A every millisecond on 10 mH. After 2 ms it is 4 A.' },
      { name: 'Double the turns', tab: 'bd', set: { n: 200 }, ask: 'The coil now has 200 turns, not 100. By how much did L grow?', answer: 'By 4, since L depends on N². Twice the turns make twice the flux, and that flux links twice as many turns.' }
    ],
  };
  function h2(t) { return Draw.h('b', {}, t); }
  function h3(t, c) { return Draw.h('b', { class: 't-' + c }, t); }
})();
