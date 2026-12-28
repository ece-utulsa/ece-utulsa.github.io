/* TOC: STAGE 3D (v0.9.0): the one 3D picture surface of the page
 *   CONSTANTS   the drawing budget that kept Doug's laptop fan quiet (briefing §6): do not loosen one
 *   SETUP       one renderer and one graphics context for the life of the page, low-power chip, lights, floor
 *   PLACE       the canvas is its own fixed element laid over a holder element; it is moved and resized, never rebuilt
 *   VIEW        the goal view and the eased current view (az, el, fit, at, cut, explode, flux, current, ...)
 *   LOOP        draws only when something moves; 0 pictures while still, hidden or scrolled away; ≤ 30 a second turning
 *   SNAPSHOT    a still view drawn once and copied to a plain canvas (impact views, certificate)
 *   LABELS      HTML name tags with leader lines (measurable by the Visual gate), placed after each picture
 *   POINTER     turn by drag (≤ 60 a second), zoom by wheel, click a part
 *   LOAD        the readout for Doug and the gates: pictures a second, dots, triangles, chip
 * Lengths of views are mm (motorSizes); the scene uses 1 unit = 100 mm. Angles in degrees. Author: Claude Code.
 */
const Stage3D = (function () {
const T = THREE, Motor = Motor3D.Motor, U = 0.01, DEG = Math.PI / 180;

/* ═══ CONSTANTS ═══ */
// Drawing budget, measured on Doug's laptop ("The fan did not come at all", 26 Dec 2026). Pictures a second, most dots in
// one picture, most dots per screen unit, shadows. Save power: 20 a second, 0.7 million dots, no shadows.
const LOAD = Object.freeze({ normal: { fps: 30, dots: 1.3e6, ratio: 1.5, shadow: true }, saver: { fps: 20, dots: 0.7e6, ratio: 1, shadow: false } });
const DRAG_FPS = 60;               // pictures a second at most while the student drags
const TRI_BUDGET = 300000;         // triangles in one picture at most, every design (briefing §6; tests/motor_faults.js holds every design to it)
const REST_AFTER_S = 60;           // s untouched while turning, then the motor stops turning until the next touch
const FLOW_S = 4;                  // s the flux arrows drift after a change, then they rest
const EASE_RATE = 3.2;             // 1/s, view easing (k = 1 − e^(−rate·dt))
const SPIN_RAD_S = 0.9;            // rad/s, the slowed rotor turn of the pictures (not the motor's speed; said on screen)
const QUALITY_RATIO = [1, 0.8, 0.65, 0.5];   // dots per screen unit steps on a slow computer
const SLOW_FRAMES = 45, SLOW_FACTOR = 1.6;   // every 45 pictures: slower than 1.6 × the asked interval → one step down
const SOFTWARE_CHIP = /swiftshader|llvmpipe|basic render|software/i;
const CAMERA = Object.freeze({ fov: 28, pad: 1.2, padShort: 1.12, shortH: 420, lift: 0.06, near: 0.05, depth: 24 });
const DRAG = Object.freeze({ az: 0.35, el: 0.3, elMin: -35, elMax: 85, zoomMin: 0.5, zoomMax: 8, wheel: 0.0012, click_px: 6 });
const GHOST = 0xc4d0da;            // colour a part fades toward when it is not in the focus list
const FLOOR_OPACITY = 0.28;
const SVG_NS = 'http://www.w3.org/2000/svg';
const TAG = Object.freeze({ reach_frac: 0.11, reachMin_px: 40, reachMax_px: 95, edge_px: 6, gapX_px: 6, gapY_px: 5, tries: 12, slide_px: 40, flatDy: 0.35, flatTo: 0.55 });
const PROPS = ['ex', 'fan', 'flux', 'cur', 'force', 'hero', 'gap', 'spin'];
const HOME = Object.freeze({ az: -38, el: 16, fit: null, at: null, cut: null, ex: 0, fan: 0, flux: 0, cur: 0, force: 0, hero: 0, gap: 0, focus: null, spin: 0, zoom: 1 });
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══ SETUP ═══ */
let renderer = null, scene, camera, key, floor, motor = null, sizes = null, motorId = '', wrap = null, canvas = null, holder = null;
let tags = null, lines = null, labelId = '';
let failed = '', saver = false, quality = 0, onscreen = true, failCb = null, pickCb = null, drawCb = null;
let cur = null, goal = null, theta = 0, tNow = 0, flowUntil = 0, touched = 0, resting = false, dirty = 0, last = 0, due = 0, queued = false, shade = '';
const ptr = new Map(); let pinch = 0, moved = 0;
const meter = { on: false, frames: 0, total: 0, tri: 0, dots: 0, fps: 0 };

/** A studio of light panels, used only for reflections (approved page). */
function studio() {
  const s = new T.Scene(); s.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x9fb0c0, side: T.BackSide })));
  const panel = (w, h, x, y, z, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(0xffffff).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(9, 5, 0, 5.8, 2, 6); panel(3, 8, -9, 1, 3, 4); panel(2, 8, 9, 1, -2, 3); panel(8, 1.2, 0, -1, 9.5, 2);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
}

/** Create the one renderer. Returns false (and says why) when this browser cannot draw 3D. */
function init() {
  if (renderer || failed) return !!renderer;
  try {
    wrap = document.createElement('div'); wrap.className = 'stage3d'; wrap.hidden = true;
    canvas = document.createElement('canvas'); canvas.className = 'stage3d-cv'; canvas.tabIndex = -1; canvas.setAttribute('aria-hidden', 'true');
    tags = document.createElement('div'); tags.className = 'stage3d-tags';
    lines = document.createElementNS(SVG_NS, 'svg'); lines.setAttribute('class', 'stage3d-lines'); lines.setAttribute('aria-hidden', 'true');
    wrap.append(canvas, lines, tags); document.body.append(wrap);
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: 'low-power' });
    renderer.localClippingEnabled = true; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0xffffff, 0);
    scene = new T.Scene(); camera = new T.PerspectiveCamera(CAMERA.fov, 1, 0.5, 120);
    key = new T.DirectionalLight(0xffffff, 2.1); key.position.set(-5, 9, 7); key.castShadow = true; key.shadow.mapSize.set(1536, 1536);
    Object.assign(key.shadow.camera, { left: -7, right: 9, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    scene.add(key, new T.HemisphereLight(0xffffff, 0x8093a5, 0.3));
    floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: FLOOR_OPACITY })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = 40; scene.add(floor);
    scene.environment = studio();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail('The 3D view stopped (the graphics chip was lost), so this is the flat cross section. Every step still works.'); });
    bindPointer();
    if (SOFTWARE_CHIP.test(chip())) setSaver(true);                                 // no graphics chip: Save power turns on by itself
    if (typeof IntersectionObserver === 'function') io = new IntersectionObserver(es => { onscreen = es.some(e => e.isIntersecting); if (onscreen) ask(2); });
    if (typeof ResizeObserver === 'function') ro = new ResizeObserver(() => place());
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ask(2); });
    addEventListener('resize', () => place());
    return true;
  } catch (e) {
    fail('This browser cannot draw 3D, so this is the flat cross section. Every step still works.');
    return false;
  }
}
let io = null, ro = null;

/** Give up the 3D view for good: free it, hide the surface and tell the page (it shows the cross section and this line). */
function fail(why) {
  failed = why;
  if (motor) { motor.dispose(); motor = null; }
  if (renderer) { try { renderer.dispose(); } catch (e) { /* already gone */ } renderer = null; }
  if (wrap) wrap.hidden = true;
  if (failCb) failCb(why);
}

/** Name of the chip that draws (for Save power and the readout). */
function chip() {
  if (!renderer) return '';
  const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info');
  return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER));
}

/* ═══ PLACE ═══ */
/** Lay the surface over element h (null: hide it; nothing is drawn while it is hidden). */
function attach(h) {
  if (holder === h) { place(); return; }
  if (holder && io) io.unobserve(holder); if (holder && ro) ro.unobserve(holder);
  holder = h;
  if (!renderer) return;
  if (!h) { wrap.hidden = true; return; }
  if (io) io.observe(h); if (ro) ro.observe(h);
  place(); ask(3);
}

/** Move and size the surface to its holder (document coordinates); the renderer is kept, only resized. */
function place() {
  if (!renderer || !holder) return;
  const b = holder.getBoundingClientRect(), w = Math.max(1, Math.round(b.width)), h = Math.max(1, Math.round(b.height));
  if (!holder.isConnected || b.width < 2 || b.height < 2) { wrap.hidden = true; return; }
  wrap.hidden = false;
  wrap.style.left = Math.round(b.left + scrollX) + 'px'; wrap.style.top = Math.round(b.top + scrollY) + 'px';
  wrap.style.width = w + 'px'; wrap.style.height = h + 'px';
  if (camera.userData.w !== w || camera.userData.h !== h) { camera.userData = {}; ask(2); }
}

/** Pixel ratio inside the budget: at most 1.5 dots per screen unit (1 in Save power) and 1.3 million dots (0.7). */
function size(w, h) {
  const L = LOAD[saver ? 'saver' : 'normal'];
  if (camera.userData.w === w && camera.userData.h === h) return;
  camera.userData = { w, h };
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, L.ratio, Math.sqrt(L.dots / (w * h))) * QUALITY_RATIO[Math.min(quality, QUALITY_RATIO.length - 1)]);
  renderer.setSize(w, h, false); camera.aspect = w / h;
}

/* ═══ VIEW ═══ */
/** Home view fitted to this motor: the whole motor, feet on the floor. */
function homeFit(g) {
  const half = g.Lshaft / 2, top = g.Ro + g.bolts.headH, bottom = g.feet.h;
  return { fit: [half * 1.02, (top + bottom) / 2 * 1.15], at: [0, (top - bottom) / 2, 0] };
}

/** Where the cut plane parks just outside this motor, mm ('across' along the shaft, 'along' front to back). */
function edge(mode) { return mode === 'across' ? -(sizes.Lshaft / 2 + 20 * sizes.k) : sizes.Ro + 20 * sizes.k; }

/** Show design r (rebuilt only when its sizes change; the old geometry is disposed). Returns its motorSizes. */
function setDesign(r) {
  if (!renderer) { sizes = motorSizes(r); return sizes; }
  const g = motorSizes(r), id = JSON.stringify(r.ch);
  if (id === motorId && motor) return sizes;
  if (motor) motor.dispose();
  sizes = g; motorId = id; motor = new Motor(scene, g); motor.fanOut(0); motor.showPacks(false); motor.forceDim = true;
  floor.position.y = -g.feet.h * U;
  const hf = homeFit(g);
  if (!cur) { cur = Object.assign({}, HOME, hf, { fit: hf.fit.slice(), at: hf.at.slice(), cutMode: '', cutAt: 0 }); goal = Object.assign({}, HOME, hf); }
  shade = ''; dirty = 3; ask(3);
  return g;
}

/** Set the goal view (merged with home): az, el, fit [half width, half height] mm, at [x, y, z] mm, cut ['across'|'along', mm],
 *  ex, fan, flux, cur, force, hero, gap (0…1), focus [part keys], spin (0 or 1), zoom; not eased: paint {part: CSS colour},
 *  axes (brush axes in a cut across), labels [[text, [x mm, r mm, a deg], group, class]]. instant: no easing. */
function view(v, instant) {
  if (!sizes) return;
  const hf = homeFit(sizes);
  goal = Object.assign({}, HOME, hf, v || {});
  if (!goal.fit) goal.fit = hf.fit; if (!goal.at) goal.at = hf.at;
  if (instant || reduce) { Object.assign(cur, goal, { fit: goal.fit.slice(), at: goal.at.slice(), cutMode: goal.cut ? goal.cut[0] : '', cutAt: goal.cut ? goal.cut[1] : 0 }); }
  if (goal.flux > 0 && !reduce) flowUntil = performance.now() + FLOW_S * 1000;
  touched = performance.now(); resting = false; dirty = 3; ask(3);
}

/** Ease the current view toward the goal; returns true while anything is still moving. */
function ease(k) {
  let move = false;
  const go = (o, p, to, scale) => { const d = to - o[p]; if (Math.abs(d) < scale * 1e-3) { o[p] = to; return; } o[p] += d * k; move = true; };
  go(cur, 'az', goal.az, 60); go(cur, 'el', goal.el, 60); go(cur, 'zoom', goal.zoom || 1, 1);
  for (let i = 0; i < 2; i++) go(cur.fit, i, goal.fit[i], 100);
  for (let i = 0; i < 3; i++) go(cur.at, i, goal.at[i], 100);
  for (const p of PROPS) go(cur, p, goal[p] || 0, 1);
  const want = goal.cut ? goal.cut[0] : '';
  if (want !== cur.cutMode) {
    if (!cur.cutMode) { cur.cutMode = want; cur.cutAt = edge(want); }
    else { const e = edge(cur.cutMode); go(cur, 'cutAt', e, 900); if (Math.abs(cur.cutAt - e) < 14 * sizes.k) cur.cutMode = ''; }
    move = true;
  } else if (want) go(cur, 'cutAt', goal.cut[1], 200);
  return move;
}

/** Camera for the current view in a w × h window. */
function aim(c, w, h) {
  const t = Math.tan(camera.fov * DEG / 2), pad = h < CAMERA.shortH ? CAMERA.padShort : CAMERA.pad, aspect = w / h;
  const dist = Math.max(c.fit[1] / t, c.fit[0] / (t * aspect)) * U * pad / (c.zoom || 1), a = c.az * DEG, e = c.el * DEG;
  const at = new T.Vector3(...c.at).multiplyScalar(U); at.y -= c.fit[1] * U * CAMERA.lift;
  camera.aspect = aspect;
  camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist).add(at);
  camera.near = Math.max(CAMERA.near, dist - 9); camera.far = dist + CAMERA.depth; camera.lookAt(at); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  floor.visible = c.el > 1 && dist > 5;
}

/** Put the motor in the state of view c at rotor angle th. */
function pose(c, th, t) {
  motor.show = { flux: c.flux, cur: c.cur, force: c.force, hero: c.hero, gap: c.gap };
  motor.explode(c.ex); motor.fanOut(c.fan < 0.002 ? 0 : c.fan);
  const src = c === cur ? goal : c;                                                   // switches are not eased: take them from the goal
  if (motor.setDim(src.focus, 1, new T.Color(GHOST))) motor.painted = null;
  motor.paint(src.paint || null);
  motor.slicer.set(c.cutMode, c.cutAt, Motor.rotorKeys, c.ex < 1e-4 && c.fan < 0.002);
  motor.brushAxes(!!src.axes && c.cutMode === 'across', c.cutAt);
  motor.update(th, t, c.cutAt);
}

/* ═══ LOOP ═══ */
const L = () => LOAD[saver ? 'saver' : 'normal'];
/** May a picture be drawn now? Not while the tab is hidden, the surface is off screen or hidden, or 3D has failed. */
function allowed() { return !!renderer && !!motor && !!holder && !wrap.hidden && onscreen && !document.hidden; }

/** Ask for pictures: n more at least (dirty), drawn by the next allowed frame. */
function ask(n) { dirty = Math.max(dirty, n || 1); if (!queued) { queued = true; requestAnimationFrame(frame); } }

/** One animation frame: draw only when something moves, at most the budget's pictures a second (exact on any screen). */
function frame(ms) {
  queued = false;
  if (!allowed()) return;                                                          // 0 pictures; the next ask() or onscreen brings it back
  const fps = ptr.size ? DRAG_FPS : L().fps, step = 1000 / fps;
  if (due && ms < due - 1) { queued = true; requestAnimationFrame(frame); return; }
  due = (due && ms - due < step) ? due + step : ms + step;                          // a fixed time grid: an exact 30 on a 60, 100, 120 or 165 Hz screen
  const raw = last ? (ms - last) / 1000 : 0, dt = Math.min(0.1, raw); last = ms;
  if (ptr.size) touched = ms;
  if (!resting && goal.spin && ms - touched > REST_AFTER_S * 1000) resting = true;  // untouched for a minute while turning: stop
  const k = reduce ? 1 : 1 - Math.exp(-dt * EASE_RATE), moving = ease(k);
  const turning = goal.spin && !resting && !reduce && sizes.closes;
  if (turning) theta += SPIN_RAD_S * cur.spin * dt;
  const flowing = !reduce && ms < flowUntil && cur.flux > 0;
  if (turning || flowing) tNow += dt;
  if (!moving && !turning && !flowing && dirty <= 0) { last = 0; due = 0; return; }  // still: stop asking for frames
  if (dirty > 0) dirty--;
  draw(ms, raw);
  queued = true; requestAnimationFrame(frame);
}

/** Draw the main view into the surface. */
function draw(ms, raw) {
  const w = wrap.clientWidth, h = wrap.clientHeight; size(w, h);
  pose(cur, theta, tNow); aim(cur, w, h);
  const sa = 2 * Math.PI / sizes.S, s = [cur.ex.toFixed(4), cur.fan.toFixed(3), cur.cutMode, Math.floor(theta / sa), motorId].join();
  if (s !== shade) { shade = s; renderer.shadowMap.needsUpdate = true; }          // shadows once per slot turned, not once per picture
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(scene, camera);
  meter.frames++; meter.total++; meter.tri = renderer.info.render.triangles;
  const g = renderer.getContext(); meter.dots = g.drawingBufferWidth * g.drawingBufferHeight;
  watch(raw);
  placeLabels();
  if (drawCb) drawCb(project);
}

/** Every 45 pictures: if they come much slower than asked for, step the picture quality down. */
let slowAcc = 0, slowN = 0;
function watch(dt) {
  if (!dt || dt > 0.5) return; slowAcc += dt; if (++slowN < SLOW_FRAMES) return;
  const avg = slowAcc / slowN; slowAcc = slowN = 0;
  if (avg >= SLOW_FACTOR / L().fps && quality < QUALITY_RATIO.length - 1) { quality++; camera.userData = {}; shadows(); }
}

/** Shadows on or off with the budget (none in Save power or at the two lowest quality steps). */
function shadows() {
  if (!renderer) return; const on = L().shadow && quality < 2;
  if (renderer.shadowMap.enabled !== on) { renderer.shadowMap.enabled = key.castShadow = on; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
  shade = ''; ask(2);
}

/** Save power on or off (a visible button; on by itself without a graphics chip). */
function setSaver(on) { saver = !!on; quality = 0; if (camera) camera.userData = {}; shadows(); }

/** Screen position (px in the surface) of a motor point x, r, a (mm, mm, rad) in group grp ('rotor' turns with the rotor). */
function project(x, r, a, grp) {
  const th = grp === 'rotor' ? theta : 0, v = new T.Vector3(x * U, r * U * Math.cos(a + th), r * U * Math.sin(a + th));
  if (grp && motor.g[grp]) v.x += motor.g[grp].position.x;
  v.project(camera); return [(v.x + 1) / 2 * wrap.clientWidth, (1 - v.y) / 2 * wrap.clientHeight, v.z < 1];
}

/* ═══ LABELS ═══ */
/** Put each label of the goal view beside its point, pushed outward from the view centre, with a leader; tags never overlap. */
function placeLabels() {
  const list = goal.labels || [], id = JSON.stringify(list.map(l => [l[0], l[3] || '']));
  if (id !== labelId) {
    labelId = id; tags.replaceChildren(); lines.replaceChildren();
    for (const l of list) {
      const e = document.createElement('div'); e.className = 'tag' + (l[3] ? ' ' + l[3] : ''); e.textContent = l[0]; tags.append(e);
      lines.append(document.createElementNS(SVG_NS, 'line'), document.createElementNS(SVG_NS, 'circle'));
    }
  }
  if (!list.length) return;
  const w = wrap.clientWidth, h = wrap.clientHeight, at = new T.Vector3(...cur.at).multiplyScalar(U).project(camera), cx = (at.x + 1) / 2 * w, cy = (1 - at.y) / 2 * h;
  const placed = [], ln = lines.querySelectorAll('line'), ci = lines.querySelectorAll('circle'), reach = Math.min(TAG.reachMax_px, Math.max(TAG.reachMin_px, w * TAG.reach_frac));
  list.forEach((l, i) => {
    const e = tags.children[i], [x, r, a] = l[1], [px, py, front] = project(x, r, a * DEG, l[2]), ew = e.offsetWidth, eh = e.offsetHeight;
    const shown = front && !cutAway(x, r, a * DEG, l[2]);
    e.hidden = !shown; for (const q of [ln[i], ci[i]]) q.setAttribute('visibility', shown ? 'visible' : 'hidden');   // SVG has no hidden property
    if (!shown) return;
    let dx = px - cx, dy = py - cy; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len; if (Math.abs(dy) < TAG.flatDy) dy = dy < 0 ? -TAG.flatTo : TAG.flatTo;
    const clampX = v => Math.min(w - ew - TAG.edge_px, Math.max(TAG.edge_px, v)), clampY = v => Math.min(h - eh - TAG.edge_px, Math.max(TAG.edge_px, v));
    let tx = clampX(px + dx * reach - (dx < 0 ? ew : 0)), ty = clampY(py + dy * reach - eh / 2);
    for (let n = 0; n < TAG.tries; n++) {
      const hit = placed.some(q => tx < q[0] + q[2] + TAG.gapX_px && tx + ew + TAG.gapX_px > q[0] && ty < q[1] + q[3] + TAG.gapY_px && ty + eh + TAG.gapY_px > q[1]);
      if (!hit) break; ty += (dy < 0 ? -1 : 1) * (eh + TAG.gapY_px);
      if (ty < TAG.edge_px || ty > h - eh - TAG.edge_px) { ty = clampY(ty); tx = clampX(tx + (tx < w / 2 ? 1 : -1) * TAG.slide_px); dy = -dy; }
    }
    placed.push([tx, ty, ew, eh]); e.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
    const ex = tx + ew / 2 < px ? tx + ew : tx, ey = ty + eh / 2;
    ln[i].setAttribute('x1', px.toFixed(1)); ln[i].setAttribute('y1', py.toFixed(1)); ln[i].setAttribute('x2', ex.toFixed(1)); ln[i].setAttribute('y2', ey.toFixed(1));
    ci[i].setAttribute('cx', px.toFixed(1)); ci[i].setAttribute('cy', py.toFixed(1)); ci[i].setAttribute('r', '3');
  });
}

/** Whether the cut has taken away the point x, r, a (mm, mm, rad): before a cut across, or beyond a cut along (rotor parts stay whole). */
function cutAway(x, r, a, grp) {
  if (cur.cutMode === 'across') return x < cur.cutAt;
  if (cur.cutMode === 'along') return grp !== 'rotor' && r * Math.sin(a) > cur.cutAt;
  return false;
}

/* ═══ SNAPSHOT ═══ */
/** Draw view v once (no loop) at w × h px and copy it to a new plain canvas; the main view is drawn again next frame. */
function snapshot(v, w, h) {
  if (!renderer || !motor) return null;
  const hf = homeFit(sizes), c = Object.assign({}, HOME, hf, v || {}); if (!c.fit) c.fit = hf.fit; if (!c.at) c.at = hf.at;
  c.cutMode = c.cut ? c.cut[0] : ''; c.cutAt = c.cut ? c.cut[1] : 0;
  const W = wrap.clientWidth, H = wrap.clientHeight, keepW = camera.userData.w, keepH = camera.userData.h;
  const L0 = L(), ratio = Math.min(devicePixelRatio || 1, L0.ratio, Math.sqrt(L0.dots / (w * h)));
  renderer.setPixelRatio(ratio); renderer.setSize(Math.max(w, W), Math.max(h, H), false); camera.userData = {};
  pose(c, v && v.turn != null ? v.turn * DEG : 0, 0); aim(c, w, h);
  const out = document.createElement('canvas'); out.width = Math.round(w * ratio); out.height = Math.round(h * ratio);
  const bh = renderer.getContext().drawingBufferHeight;
  renderer.setScissorTest(true); renderer.setViewport(0, (Math.max(h, H) - h), w, h); renderer.setScissor(0, (Math.max(h, H) - h), w, h);
  renderer.clear(); renderer.render(scene, camera); renderer.setScissorTest(false);
  out.getContext('2d').drawImage(canvas, 0, 0, out.width, out.height, 0, 0, out.width, out.height);
  meter.total++; meter.frames++;
  camera.userData = { w: keepW, h: keepH, stale: true }; camera.userData = {}; ask(2);
  void bh;
  return out;
}

/* ═══ POINTER ═══ */
const ray = new T.Raycaster();
/** Part under a screen point, or null; teeth and core are one shape, told apart by radius. */
function hit(cx, cy) {
  const b = canvas.getBoundingClientRect(), m = new T.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2);
  ray.setFromCamera(m, camera); const P = motor.slicer.on ? motor.slicer.plane : null;
  for (const h of ray.intersectObjects(motor.pick, false)) {
    let o = h.object, vis = true; while (o) { vis = vis && o.visible; o = o.parent; }
    if (!vis || (P && h.object.material.clippingPlanes && P.distanceToPoint(h.point) < 0)) continue;
    let part = h.object.userData.part;
    if (part === 'core') { const p = h.point.clone(); motor.g.rotor.worldToLocal(p); if (Math.hypot(p.y, p.z) / U > sizes.Rs) part = 'teeth'; }
    return part;
  }
  return null;
}

/** Turn by drag, zoom by wheel or pinch, click a part. */
function bindPointer() {
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; touched = performance.now(); resting = false; });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) { goal.az -= dx * DRAG.az; goal.el = Math.min(DRAG.elMax, Math.max(DRAG.elMin, goal.el + dy * DRAG.el)); cur.az = goal.az; cur.el = goal.el; }
    else { const [a, b] = [...ptr.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) goal.zoom = Math.min(DRAG.zoomMax, Math.max(DRAG.zoomMin, (goal.zoom || 1) * l / pinch)); pinch = l; }
    ask(1);
  });
  const up = e => { ptr.delete(e.pointerId); pinch = 0; if (moved < DRAG.click_px && e.type === 'pointerup' && pickCb && motor) pickCb(hit(e.clientX, e.clientY), e); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { e.preventDefault(); goal.zoom = Math.min(DRAG.zoomMax, Math.max(DRAG.zoomMin, (goal.zoom || 1) * Math.exp(-e.deltaY * DRAG.wheel))); touched = performance.now(); resting = false; ask(1); }, { passive: false });
}

/* ═══ LOAD ═══ */
/** Readout: pictures in the last second, dots in a picture, triangles in the last picture, pictures in all, the chip. */
function info() { return { fps: meter.fps, dots: meter.dots, triangles: meter.tri, total: meter.total, chip: chip(), saver, quality, failed }; }
setInterval(() => { meter.fps = meter.frames; meter.frames = 0; }, 1000);

return {
  init, attach, place, setDesign, view, snapshot, setSaver, info, ask, limits: () => ({ LOAD, DRAG_FPS, TRI_BUDGET }),
  ok: () => !!renderer, failed: () => failed, saver: () => saver, sizes: () => sizes,
  onFail: cb => { failCb = cb; if (failed) cb(failed); }, onPick: cb => { pickCb = cb; }, onDraw: cb => { drawCb = cb; },
  motor: () => motor
};
})();
