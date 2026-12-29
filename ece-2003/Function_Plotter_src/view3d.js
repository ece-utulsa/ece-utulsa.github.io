/* ═══ 3D SURFACES ═══ */
const HOME3 = { az: -.6, el: .5, zoom: 1, px: 0, py: 0 }, RANGE3 = [-5, 5];
const T3 = { surf: 'paraboloid', params: {}, view: { ...HOME3 }, res: 50, map: Object.keys(Surface.MAPS)[0], contours: false, wire: false }; let g3 = null, shot = null, due3 = false, key3 = '', turn = null;
const spec3 = () => T3.surf === 'own' ? { text: $('own').value, params: {} } : E.SURFACES[T3.surf];
const later3 = () => { if (!due3) { due3 = true; requestAnimationFrame(() => { due3 = false; draw3(); }); } }, again3 = () => { g3 = null; if (!$('view-3d').hidden) sliders3(); };
$('surf').append(...Object.entries(E.SURFACES).map(([k, q]) => h('option', { value: k }, q.name)), h('option', { value: 'own' }, 'Your own function of x and y'));
$('cmap').append(...Object.keys(Surface.MAPS).map(k => h('option', {}, k)));
/** Sliders and equation for the chosen 3D surface. */
function sliders3() {
  const q = spec3(), own = T3.surf === 'own'; let list = [], err = ''; try { const c = E.compile(q.text, { axis: ['x', 'y'] }); list = c.params; $('ownRead').replaceChildren(Pretty.show(c.own)); } catch (e) { err = e.message; $('ownRead').textContent = err; }
  $('ownRead').classList.toggle('bad', !!err); $('ownBox').hidden = !own; $('surfEq').textContent = own ? '' : q.eq; $('surfEq').hidden = own;
  const P = T3.params[T3.surf] ||= {}; for (const n of list) P[n] ||= q.params[n] ? { value: q.params[n][0], min: q.params[n][1], max: q.params[n][2] } : E.defaultParam(n);
  const k = T3.surf + '|' + list; if (k !== key3) { key3 = k; stopPlay(); $('sliders3').replaceChildren(...(list.length ? [h('div', { class: 'lab' }, 'Values'), ...list.map(n => sliderRow(n, P[n], { change: fresh, hold: () => {}, play: (a, p, b, r) => startPlay(a, p, b, r, { change: fresh, say: t => say(t, false, 'say3'), before: () => {}, end: () => {} }) }))] : [])); }
  T3.err = err; fresh();
}
/** A surface that divides by zero is cut near its everyday heights, or one spike flattens all the rest. */
function cutPoles(g) { g.cut = false; const v = g.z.flat().filter(q => q === q).sort((a, b) => a - b); if (v.length < 9) return; const q = f => v[Math.floor(f * (v.length - 1))], w = q(.95) - q(.05); if (!(w > 0) || v.at(-1) - v[0] < 12 * w) return; const lo = q(.05) - w * .5, hi = q(.95) + w * .5; g.cut = [lo, hi]; g.z = g.z.map(r => r.map(z => z < lo || z > hi ? NaN : z)); }
const fresh = () => { g3 = null; later3(); };
/** A 3D axis range from two inputs, or null if it is not lo < hi. */
function range3(a, b) { const lo = typed($(a).value), hi = typed($(b).value); return lo < hi ? [lo, hi] : null; }
/** Draws the 3D surface on the canvas. */
function draw3() {
  if ($('view-3d').hidden) return; const xr = range3('sx0', 'sx1'), yr = range3('sy0', 'sy1'); $('sbad').textContent = xr && yr ? '' : 'Each range needs two numbers, smaller first.'; if (!xr || !yr) return;
  const cv = $('c3'), notes = $('notes3'); if (T3.err) { cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); notes.replaceChildren(h('div', { class: 'note' }, T3.err)); shot = null; return; }
  if (!g3) { const q = spec3(), P = T3.params[T3.surf]; const v = Object.fromEntries(Object.entries(P).map(([k, p]) => [k, p.value])), ring = T3.surf === 'torus' && v.R >= v.r || T3.surf === 'hemisphere'; g3 = ring ? Surface.round(T3.surf, v, xr, yr, Math.round(T3.res * .7)) : E.surface(q.text, v, xr, yr, T3.res, { deg: S.deg && T3.surf === 'own' }); if (!ring) { g3.mirror = q.mirror; g3.equal = ['torus', 'cone'].includes(T3.surf); if (T3.surf === 'own' && g3.reasons.some(r => /divides by zero/.test(r))) { const e = (xr[1] - xr[0]) * 1.3e-7, f = (yr[1] - yr[0]) * 2.1e-7; g3 = E.surface(q.text, v, [xr[0] + e, xr[1] + e], [yr[0] - f, yr[1] - f], T3.res, { deg: S.deg }); /* a hair off the pole, so it shows its size */ } cutPoles(g3); } $('dot3').hidden = true; $('read3').textContent = 'Drag to turn. Point at the surface to read x, y and z.'; }
  shot = Surface.draw(cv, g3, T3.view, T3); const none = !shot; notes.replaceChildren(...(none ? [h('div', { class: 'note' }, 'Nothing to draw on this range: ' + (g3.reasons[0] || 'the function has no value here') + '.')] : g3.cut ? [h('div', { class: 'note tip' }, `This surface runs off to infinity in places. It is cut at z = ${E.formatSig(g3.cut[0], 2)} and ${E.formatSig(g3.cut[1], 2)}, so the edges there are not peaks.`)] : T3.surf === 'own' && g3.reasons.length ? [h('div', { class: 'note tip' }, 'There are holes in the surface: ' + g3.reasons[0] + '.')] : []));
}
const show3 = () => sliders3();
$('surf').onchange = () => { T3.surf = $('surf').value; T3.view = { ...HOME3 }; sliders3(); }; $('own').oninput = sliders3;
for (const q of ['sx0', 'sx1', 'sy0', 'sy1']) $(q).oninput = fresh;
$('cmap').onchange = () => { T3.map = $('cmap').value; later3(); }; $('contours').onchange = () => { T3.contours = $('contours').checked; later3(); }; $('wire').onchange = () => { T3.wire = $('wire').checked; later3(); };
$('res').oninput = () => { T3.res = +$('res').value; $('resOut').textContent = T3.res; fresh(); };
const zoom3 = k => { T3.view.zoom = Math.max(.3, Math.min(6, T3.view.zoom * k)); $('dot3').hidden = true; later3(); }; $('z3in').onclick = () => zoom3(1.25); $('z3out').onclick = () => zoom3(.8); $('fit3').onclick = () => { T3.view = { ...HOME3 }; $('dot3').hidden = true; later3(); };
const c3 = $('c3');
c3.addEventListener('pointerdown', e => { turn = { x: e.clientX, y: e.clientY, v: { ...T3.view }, pan: e.shiftKey }; try { c3.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ } $('dot3').hidden = true; });
c3.addEventListener('pointermove', e => {
  if (turn) { const dx = e.clientX - turn.x, dy = e.clientY - turn.y; if (turn.pan) { T3.view.px = turn.v.px + dx; T3.view.py = turn.v.py + dy; } else { T3.view.az = turn.v.az - dx * .008; T3.view.el = Math.max(-1.5, Math.min(1.5, turn.v.el + dy * .008)); } later3(); return; }
  if (!shot) return; const b = c3.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null; for (const p of shot.pts) if (Math.hypot(p[0] - x, p[1] - y) < 12 && (!best || p[5] < best[5])) best = p;
  const d = $('dot3'); d.hidden = !best; if (!best) return; d.style.left = c3.offsetLeft + best[0] + 'px'; d.style.top = c3.offsetTop + best[1] + 'px'; $('read3').replaceChildren(h('b', {}, `x = ${E.formatSig(best[2])}`), ' \u2003 ', h('b', {}, `y = ${E.formatSig(best[3])}`), ' \u2003 ', h('b', { class: 't-orange' }, `z = ${E.formatSig(best[4])}`));
});
for (const k of ['pointerup', 'pointercancel']) c3.addEventListener(k, () => { turn = null; }); c3.addEventListener('pointerleave', () => { $('dot3').hidden = true; });
c3.addEventListener('wheel', e => { e.preventDefault(); zoom3(e.deltaY < 0 ? 1.1 : .91); }, { passive: false });
c3.addEventListener('keydown', e => { const v = T3.view, m = { ArrowLeft: () => v.az += .12, ArrowRight: () => v.az -= .12, ArrowUp: () => v.el = Math.min(1.5, v.el + .1), ArrowDown: () => v.el = Math.max(-1.5, v.el - .1), '+': () => v.zoom *= 1.2, '-': () => v.zoom /= 1.2 }[e.key]; if (!m) return; e.preventDefault(); m(); later3(); });
const png3 = () => new Promise(r => c3.toBlob(r, 'image/png')); $('copy3').onclick = () => copyPicture(png3(), 'say3'); $('save3').onclick = async () => deliver(await png3(), 'surface.png', 'say3');

/* ═══ START ═══ */
buildStyle(); loadExample('0.0'); show('plot');
