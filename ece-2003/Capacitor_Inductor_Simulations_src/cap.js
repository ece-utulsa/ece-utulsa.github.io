/* ═══ CAPACITOR ═══ what this page says and draws that the inductor page does not */
const P = (() => {
  const MARKS = 10;
  const pol = 'the + plate';
  return {
    kind: 'C', name: 'capacitor', K: 'C', Kunit: 'F', marks: MARKS, tc0: .2,
    x: ['v', 'C', 'V', 'blue', 'voltage across the capacitor'], y: ['i', '', 'A', 'red', 'current into the top plate'], s: ['q', '', 'C', 'orange'],
    sw: { vs: 12, r: 2000, k: 100e-6 }, rRange: [1, 4, .5], rUnit: 1e3, kRange: [25, 150, 5], kUnit: 1e-6,
    sh: { drive: 'x', shape: 'ramp', px: 10, py: 10e-3, T: 4e-3, k: 1e-6, edge: .2e-3, duty: .5, t0: .6e-3 }, px: [1, 20, 1], py: [1, 20, 1], pyUnit: 1e-3, kRange2: [.5, 5, .1], kUnit2: 1e-6,
    shapes: [['ramp', 'Ramp and hold'], ['triangle', 'Triangle'], ['sine', 'Sine'], ['square', 'Square'], ['pulse', 'Pulse'], ['sawtooth', 'Sawtooth']],
    bd: { area: 100, gap: 2, er: 2, v: 10 },
    tcText: (c, p, plain) => ` = RC = ${plain(p.tc)}`, kText: v => +(v * 1e6).toFixed(1) + ' µF',

    /* ── the element in the circuit: two plates, the charge on them, the field between ── */
    element(g, { E, s, k, range }) {
      const f = (k - range[0]) / (range[1] - range[0]), half = 48 + 32 * f, t0 = 168, t1 = 288, th = 24, x = E.x;
      s('path', { d: `M${x} ${E.top}V${t0}M${x} ${t1 + th}V${E.bot}`, class: 'wire' }, g);
      s('rect', { x: x - half + 4, y: t0 + th, width: 2 * half - 8, height: t1 - t0 - th, class: 'diel' }, g);
      for (const y of [t0, t1]) s('rect', { x: x - half, y, width: 2 * half, height: th, rx: 3, class: 'plate' }, g);
      const at = n => x - half + (n + .5) * 2 * half / MARKS, r = Math.min(7.5, half / MARKS - .6);
      const mark = (n, y) => { const m = s('g', { style: 'display:none' }, g), c = s('circle', { cx: at(n), cy: y, r }, m), z = r * .62; const bar = s('path', { d: `M${at(n) - z} ${y}h${2 * z}`, 'stroke-width': 2.2 }, m), up = s('path', { d: `M${at(n)} ${y - z}v${2 * z}`, 'stroke-width': 2.2 }, m); return { m, c, bar, up }; };
      const A = [], B = [], F = [];
      for (let n = 0; n < MARKS; n++) { A.push(mark(n, t0 + th / 2)); B.push(mark(n, t1 + th / 2)); }
      for (let n = 0; n < 5; n++) { const q = s('g', { style: 'display:none' }, g), xx = at(2 * n + .5); F.push({ q, up: s('path', { d: `M${xx} ${t1 - 6}V${t0 + th + 18}M${xx} ${t0 + th + 5}l-7 15h14Z`, class: 's-orange f-orange', 'stroke-width': 3 }, q), dn: s('path', { d: `M${xx} ${t0 + th + 6}V${t1 - 18}M${xx} ${t1 - 5}l-7 -15h14Z`, class: 's-orange f-orange', 'stroke-width': 3 }, q) }); }
      const paint = (m, plus) => { m.c.setAttribute('class', plus ? 'f-orange' : 'bg'); m.c.style.stroke = 'var(--orange)'; m.c.style.strokeWidth = 2; m.bar.setAttribute('class', plus ? 's-ink' : 's-orange'); m.up.setAttribute('class', 's-ink'); m.up.style.display = plus ? '' : 'none'; };
      return { plus: t0 + 12, minus: t1 + 12, inTop: [x, t0], outBot: [x, t1 + th],
        set(f0) { const n = Math.round(Math.abs(f0) * MARKS), pos = f0 >= 0; for (let j = 0; j < MARKS; j++) { const mid = Math.floor(MARKS / 2), order = j % 2 ? mid - (j + 1) / 2 : mid + j / 2; for (const [L, p] of [[A, pos], [B, !pos]]) { L[order].m.style.display = j < n ? '' : 'none'; if (j < n) paint(L[order], p); } }
          F.forEach((z, j) => { const on = j < Math.ceil(n / 2), order = [2, 1, 3, 0, 4][j]; F[order].q.style.display = on ? '' : 'none'; F[order].dn.style.display = pos ? '' : 'none'; F[order].up.style.display = pos ? 'none' : ''; }); } };
    },

    /* ── one sentence on what is happening now ── */
    say(pos, o, p, { sym, settled, none, dir }) {
      const v = () => sym(['v', 'C']), i = () => sym(['i', '']);
      if (none && pos === 'B') return [h2('Nothing is stored. '), 'Move the switch to A to charge the capacitor.'];
      if (settled) return pos === 'A' ? [h2('Settled. '), v(), ' is within 1% of the source voltage. It hardly changes, so ', i(), ' is almost 0, but the charge stays on the plates.'] : [h2('Nearly empty. '), 'Less than 1% of the charge is left.'];
      if (pos === 'A') return dir >= 0 ? [h2('Charging. '), i(), ` brings charge to ${pol}. As `, v(), ' rises, less voltage is left across the resistor, so ', i(), ' falls.'] : [h2('Discharging into the source. '), v(), ' is above the source voltage, so ', i(), ' is negative.'];
      return [h2('Discharging. '), `Charge leaves ${pol}, against the red arrow, so `, i(), ' is negative. The stored energy turns into heat in the resistor.'];
    },
    sayShape(o, { sym, near, full, drive, steady }) {
      const flat = Math.abs(o.y) < 1e-6 * full.y, v = sym(['v', 'C']);
      if (near) return [h2('A true jump. '), 'It would need an infinite current for an instant. No real source can do it: ', v, ' is continuous.'];
      if (flat && !steady) return [h2('Turning point. '), 'At this instant ', v, ' has no slope, so ', sym(['i', '']), ' = 0.'];
      if (flat) return [h2('Holding. '), ...(drive === 'x' ? ['The voltage is steady, so ', sym(['i', '']), ' = 0.'] : ['The current is 0, so ', v, ' stays where it is.']), o.w > 1e-9 * full.w ? ' The energy stays in the field.' : ''];
      return Math.abs(o.p) < 1e-6 * full.p ? [h2('Zero crossing. '), 'At this instant no energy moves.'] : o.p > 0 ? [h2('Storing. '), sym(['p', '']), ' is positive: the source delivers energy to the field between the plates.'] : [h2('Giving back. '), sym(['p', '']), ' is negative: the capacitor returns its energy to the source.'];
    },
    rule(o, { sym, num, full, c, sw, near }) {
      if (near) return ['At the jump the slope of ', sym(['v', 'C']), ' is infinite, and so is ', sym(['i', '']), '.'];
      if (sw || c.drive === 'x') { const m = o.y / c.k; return [sym(['i', '']), ' = ', sym(['C', '']), ' × slope of ', sym(['v', 'C']), sw ? '' : ' (black line)', ' = ', num(c.k, 'F'), ' × ', sw ? num(m, 'V/s') : num(m / 1000, 'V/ms'), ' = ', h3(num(o.y, 'A', full.y), 'red')]; }
      return [sym(['v', 'C']), ' = area under ', sym(['i', '']), ' ÷ ', sym(['C', '']), ' = ', num(o.s, 'C', full.s), ' ÷ ', num(c.k, 'F'), ' = ', h3(num(o.x, 'V', full.x), 'blue')];
    },

    /* ── Build tab ── */
    buildControls({ c, lab, slider, seg, sym, num, q, changed, controls, h, reset }) {
      const wide = (...k) => h('div', { class: 'wide' }, ...k);
      c.append(lab('Plates and insulator'),
        slider('area', ['Plate area ', sym(['A', ''])], 25, 200, 5, () => q.area, v => q.area = v, v => v + ' cm²'),
        slider('gap', ['Spacing ', sym(['l', ''])], .5, 5, .1, () => q.gap, v => q.gap = v, v => +v.toFixed(1) + ' mm'),
        slider('er', ['Dielectric ', sym(['ε', 'r'])], 1, 10, .5, () => q.er, v => q.er = v, v => v === 1 ? '1 (air)' : String(v)),
        h('div', { class: 'lab wide' }, 'Source'),
        wide(seg('Source', [['on', 'Connected'], ['off', 'Removed']], () => q.held == null ? 'on' : 'off', v => { const r = P.build(q); if (v === 'off') q.held = r.q; else { q.held = null; } controls(); changed(); })));
      if (q.held == null) c.append(slider('v', ['Voltage ', sym(['V', 'S'])], 1, 50, 1, () => q.v, v => q.v = v, v => v + ' V'));
      c.append(wide(h('button', { class: 'quiet', onclick: reset }, 'Back to the starting build')));
    },
    build(q) { const C = Engine.capacitance({ er: q.er, area: q.area * 1e-4, gap: q.gap * 1e-3 }), v = q.held == null ? q.v : q.held / C; return { C, v, q: C * v, w: C * v * v / 2 }; },
    baseText: b => `A = ${b.area} cm², l = ${+b.gap.toFixed(1)} mm, εᵣ = ${b.er}, ` + (b.held == null ? b.v + ' V' : 'source removed'),
    facts: (q, r, num, base) => { const b = P.build(base); return [
      [['C', ''], ' = εA/l', num3(r.C, 'F', num), r.C, b.C, 'ink'], [['v', 'C'], q.held == null ? ', set by the source' : ' = q/C, free to change', num3(r.v, 'V', num), r.v, b.v, 'blue'],
      [['q', ''], q.held == null ? ' = Cv' : ', trapped on the plates', num3(r.q, 'C', num), r.q, b.q, 'orange'], [['w', ''], ' = ½Cv²', num3(r.w, 'J', num), r.w, b.w, 'green']]; },
    sayBuild(q, r, { num }) {
      if (q.held != null) return [h2('The source is gone, so the charge cannot change. '), 'Move the plates apart: ', 'the voltage and the stored energy rise. The energy comes from the hand that pulls.'];
      const m2 = 100e-6 * q.gap * 1e-3 / (q.er * Engine.EPS0), fields = m2 / 5351;
      return [h2(`${num(r.C, 'F')} is small. `), `To reach the 100 µF of the switch circuit, these plates would need ${Math.round(+m2.toPrecision(3)).toLocaleString('en-US')} m², about ${fields < .95 ? +fields.toPrecision(1) + ' of a football field' : (fields < 9.95 ? +fields.toFixed(1) : Math.round(fields).toLocaleString('en-US')) + ' football fields'}. Real ones roll up foil with a far thinner insulator.`];
    },
    picture3d(g, q, r, turn, { s, num }) {
      const a = Math.sqrt(q.area) / 2, gap = .8 + q.gap * .75, th = .7, y1 = gap / 2, k = Math.min(40, 560 / (2.83 * a), 330 / (.91 * (gap + 2 * th + 3) + 1.15 * a)), V = Space.view(turn, 320, 226, k);
      Space.ruler(s, g, k);
      const wire = pts => s('path', { d: Space.poly(V, pts), class: 'wire' }, g);
      wire([[0, -y1 - th, 0], [0, -y1 - th - 1.15 * a * .5 - 1.6, 0]]);
      Space.box(s, g, V, a, -y1 - th, -y1, 'plate');
      const sides = Space.box(s, g, V, a * .995, -y1, y1, q.er > 1 ? 'diel' : 'bg', { 'fill-opacity': q.er > 1 ? 1 : .25 });
      /* field arrows and dipoles on the faces in view */
      const n = Math.max(1, Math.min(4, Math.round(r.v / q.gap / 3)));
      sides.forEach(([p, z]) => { const at = (f, y) => V([p[0] + (z[0] - p[0]) * f, y, p[1] + (z[1] - p[1]) * f]); const wide = Math.hypot(at(1, 0)[0] - at(0, 0)[0], 0); if (wide < 60) return;
        const slots = Math.max(3, Math.min(9, Math.floor(wide / 27))), dip = q.er > 1 ? 1 : 0;
        for (let j = 0; j < slots; j++) { const f = (j + .5) / slots; if (dip && j % 2) { const L = .12 + .3 * (q.er - 1) / 9, A = at(f, y1 * L * 1.4), B = at(f, -y1 * L * 1.4); s('path', { d: `M${A[0]} ${A[1]}L${B[0]} ${B[1]}`, class: 's-ink', 'stroke-width': 9, 'stroke-linecap': 'round' }, g); s('circle', { cx: A[0], cy: A[1], r: 6.5, class: 'bg s-ink', 'stroke-width': 2 }, g); s('circle', { cx: B[0], cy: B[1], r: 6.5, class: 'bg s-ink', 'stroke-width': 2 }, g); s('path', { d: `M${A[0] - 3.5} ${A[1]}h7M${B[0] - 3.5} ${B[1]}h7M${B[0]} ${B[1] - 3.5}v7`, class: 's-ink', 'stroke-width': 2 }, g); }
          else { const A = at(f, y1 * .86), B = at(f, -y1 * .86), hd = Math.min(13, (B[1] - A[1]) * .5); s('path', { d: `M${A[0]} ${A[1]}V${B[1] - hd + 1}`, class: 's-orange', 'stroke-width': 2.5 + n }, g); s('path', { d: `M${B[0]} ${B[1]}l${-hd * .6} ${-hd}h${hd * 1.2}Z`, class: 'f-orange' }, g); } } });
      Space.box(s, g, V, a, y1, y1 + th, 'plate');
      wire([[0, y1 + th, 0], [0, y1 + th + 1.15 * a * .5 + 1.6, 0]]);
      /* + on the top plate's edge, − on the lower one, as many as the charge calls for (compared with the starting build) */
      const cnt = Math.max(1, Math.min(9, Math.round(4 * Math.pow(r.q / 8.854e-10, .5))));
      sides.forEach(([p, z]) => { const at = (f, y) => V([p[0] + (z[0] - p[0]) * f, y, p[1] + (z[1] - p[1]) * f]), w = Math.abs(at(1, 0)[0] - at(0, 0)[0]), m = Math.min(cnt, Math.floor(w / 17)); for (let j = 0; j < m; j++) { const f = (j + .5) / m; for (const [y, plus] of [[y1 + th / 2, 1], [-y1 - th / 2, 0]]) { const c = at(f, y); s('circle', { cx: c[0], cy: c[1], r: 7, class: plus ? 'f-orange' : 'bg', stroke: 'var(--orange)', 'stroke-width': 2 }, g); s('path', { d: `M${c[0] - 4} ${c[1]}h8` + (plus ? `M${c[0]} ${c[1] - 4}v8` : ''), class: plus ? 's-ink' : 's-orange', 'stroke-width': 2.2 }, g); } } });
      const T = (x, y, t, o = {}) => s('text', { x, y, 'font-size': 18, 'font-weight': 700, ...o }, g, t);
      const reach = y1 + th + 1.15 * a * .5 + 1.6, top = V([0, reach, 0]), low = V([0, -reach, 0]);
      T(top[0] + 16, top[1] + 14, '+', { class: 'f-blue', 'font-size': 24 }); T(low[0] + 16, low[1], '−', { class: 'f-blue', 'font-size': 24 });
      T(20, 34, 'A = ' + q.area + ' cm²'); T(20, 60, 'l = ' + +q.gap.toFixed(1) + ' mm'); T(620, 34, q.held == null ? 'source connected' : 'source removed', { 'text-anchor': 'end', class: q.held == null ? '' : 'f-orange' });
      s('text', { x: 620, y: 420, 'text-anchor': 'end', 'font-size': 14 }, g, 'spacing and plates drawn thicker than life');
      if (q.er > 1) s('text', { x: 620, y: 400, 'text-anchor': 'end', 'font-size': 14 }, g, 'black pairs: molecules turned by the field');
    },

    tries: [
      { name: 'One time constant', tab: 'sw', set: { t: 0 }, ask: 'Play. What part of 12 V has v_C reached after one T_C, and after five?'.replace('v_C', 'the capacitor').replace('T_C', 'time constant'), answer: '63.2% after one (7.59 V at 0.2 s) and 99.3% after five (11.92 V at 1 s).' },
      { name: 'Double the resistor', tab: 'sw', set: { r: 4000, t: .4 }, ask: 'R is now 4 kΩ, not 2 kΩ. What changes: the final charge, the first current, or the time?', answer: 'The first current halves, from 6 mA to 3 mA, and the time constant doubles to 0.4 s. The final charge is the same: q = CV = 1.2 mC.' },
      { name: 'Where the energy goes', tab: 'sw', set: { t: 3 }, ask: 'Charging is over. The source delivered 14.4 mJ. How much is stored, and does a smaller R waste less?', answer: 'Half is stored, 7.2 mJ, and half became heat. Any R gives the same split. A smaller R only makes it happen faster. (With the largest R and C it has not quite finished in 3 s.)' },
      { name: 'Current leads voltage', tab: 'sh', set: { shape: 'sine', t: 1e-3 }, ask: 'The voltage is at its peak. Why is the current zero there, and when does the current peak?', answer: 'At its peak the voltage has zero slope, so i = 0. The current peaks where the voltage crosses zero going up, a quarter period earlier. A full period is 360°, so the current leads by 90°.' },
      { name: 'Steeper jumps', tab: 'sh', set: { shape: 'square', edge: .4e-3, t: .05e-3 }, ask: 'Make each jump take half as long, 0.2 ms. What happens to the current, and to the charge moved?', answer: 'The current doubles, from 50 mA to 100 mA. The charge moved is the same 20 µC. At 0 ms the current would have to be infinite.' },
      { name: 'A slab between the plates', tab: 'bd', set: { er: 1, base: { area: 100, gap: 2, er: 1, v: 10, held: null } }, ask: 'Air is between the plates. Raise the dielectric to 5. Then set it up again, press Removed first, and raise it to 5. What does the energy do each time?', answer: 'Connected: C, q and w all become 5 times as large. Removed: q stays, so the voltage and the energy fall to 0.2 of what they were.' }
    ],
  };
  function h2(t) { return Draw.h('b', {}, t); }
  function h3(t, c) { return Draw.h('b', { class: 't-' + c }, t); }
  function num3(v, u, num) { return num(v, u); }
})();
