/* TOC: STAGE 3D (v0.9.0): the one 3D picture surface of the page
 *   CONSTANTS   the drawing budget that kept Doug's laptop fan quiet (briefing §6): do not loosen one
 *   SETUP       one renderer and one graphics context for the life of the page, low-power chip, lights, floor
 *   PLACE       the surface is one element moved into the box it is shown in (never rebuilt), and sized to it
 *   VIEW        the goal view and the eased current view (az, el, fit, at, cut, explode, flux, current, ...); drag and zoom by hand
 *   LOOP        draws only when something moves; 0 pictures while still, hidden or scrolled away; ≤ 30 a second turning
 *   LABELS      HTML name tags with leader lines (measurable by the Visual gate), placed after each picture
 *   SNAPSHOT    a still view drawn once and copied to a plain canvas (impact views, certificate)
 *   OUTLINE     the heavy black outline of the part being designed: a mask pass, grown by a few pixels, drawn when the view rests
 *               (briefing §5, dev_notes/outline.py); the page's own marks are placed then too (onRest)
 *   POINTER     turn by drag (≤ 60 a second), zoom by wheel or pinch, click a part
 *   LOAD        the readout for Doug and the gates: pictures a second, dots, triangles, chip
 * Lengths of views are mm (motorSizes); the scene uses 1 unit = 100 mm. Angles in degrees unless named rad. Author: Claude Code.
 */
const Stage3D = (function () {
const T = THREE, Motor = Motor3D.Motor, U = 0.01, DEG = Math.PI / 180, TAU = 2 * Math.PI;

/* ═══ CONSTANTS ═══ */
// Drawing budget, measured on Doug's laptop ("The fan did not come at all", 26 Dec 2026). Pictures a second, most dots in
// one picture, most dots per screen unit, shadows. Save power: 20 a second, 0.7 million dots, no shadows.
const LOAD = Object.freeze({ normal: Object.freeze({ fps: 30, dots: 1.3e6, ratio: 1.5, shadow: true }), saver: Object.freeze({ fps: 20, dots: 0.7e6, ratio: 1, shadow: false }) });
const DRAG_FPS = 60;               // pictures a second at most while the student drags
const TRI_BUDGET = 300000;         // triangles in one picture at most, every design (briefing §6; tests/motor_faults.js holds every design to it)
const REST_AFTER_S = 60;           // s untouched while turning, then the motor stops turning until the next touch
const FLOW_S = 4;                  // s the flux arrows drift after a change, then they rest
const EASE_RATE = 3.2;             // 1/s, view easing (k = 1 − e^(−rate·dt))
const SLOWDOWN = 200;              // the pictures turn 200 times slower than the motor's speed at rated load (said on screen)
const SPIN_IDLE_RPM = 1750;        // rpm used for the slowed turn when the design does not run (the rated speed target)
const QUALITY_RATIO = [1, 0.8, 0.65, 0.5];   // dots per screen unit steps on a slow computer
const SLOW_FRAMES = 45, SLOW_FACTOR = 1.6;   // every 45 pictures: slower than 1.6 × the asked interval → one step down
const SOFTWARE_CHIP = /swiftshader|llvmpipe|basic render|software/i;
const CAMERA = Object.freeze({ fov: 28, pad: 1.2, padShort: 1.12, shortH: 420, lift: 0.06, near: 0.05, depth: 24 });
const DRAG = Object.freeze({ az: 0.35, el: 0.3, elMin: -35, elMax: 85, zoomMin: 0.5, zoomMax: 8, wheel: 0.0012, click_px: 6 });
const GHOST = 0xc4d0da;            // colour a part fades toward when it is not in the focus list
const FLOOR_OPACITY = 0.28;
const PROPS = ['ex', 'fan', 'flux', 'cur', 'force', 'hero', 'gap', 'spin'];
const HOME = Object.freeze({ az: -38, el: 16, fit: null, at: null, cut: null, ex: 0, fan: 0, flux: 0, cur: 0, force: 0, hero: 0, gap: 0, focus: null, spin: 0, zoom: 1 });
const SVG_NS = 'http://www.w3.org/2000/svg';
const TAG = Object.freeze({ reach_frac: 0.11, reachMin_px: 40, reachMax_px: 95, edge_px: 6, gapX_px: 6, gapY_px: 5, tries: 12, slide_px: 40, flatDy: 0.35, flatTo: 0.55, dot_px: 3.5 });
const STORY = Object.freeze({ fov: 20, pad: 1.04 });   // the storyboard's camera (dev_notes/storyboard_scene/lab.js): steps.json fits are for it
const EDGE = Object.freeze({ grow_px: 2.6, open_px: 4, ink: [11, 17, 24], cut: 120 });   // outline: grown px, opening px (thin parts), colour, mask threshold
const PAIR_GAP_MM = 15;            // mm between the two motors at decision 1 (locked and new, side by side at one scale)
const NO_3D = 'This browser cannot draw 3D, so this is the flat cross section. Every step still works.';
const LOST_3D = 'The 3D view stopped (the graphics chip was lost), so this is the flat cross section. Every step still works.';
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══ SETUP ═══ */
let renderer = null, scene, camera, key, floor, motor = null, sizes = null, motorId = '', wrap = null, canvas = null, holder = null;
let tags = null, lines = null, labelId = '', io = null, ro = null;
let failed = '', saver = false, quality = 0, onscreen = true, failCb = null, pickCb = null, driver = null, spinRate = 0;
let second = null, secondId = '', secondSizes = null, edgeCv = null, restCb = null, moveCb = null, marked = false;
let cur = null, goal = null, hand = {}, theta = 0, tNow = 0, flowUntil = 0, touched = 0, resting = false, dirty = 0, last = 0, due = 0, queued = false, shade = '';
const ptr = new Map(); let pinch = 0, moved = 0, slowAcc = 0, slowN = 0;
const meter = { frames: 0, total: 0, tri: 0, dots: 0, fps: 0 };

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
    wrap = document.createElement('div'); wrap.className = 'stage3d';
    canvas = document.createElement('canvas'); canvas.className = 'stage3d-cv'; canvas.setAttribute('aria-hidden', 'true');
    tags = document.createElement('div'); tags.className = 'stage3d-tags';
    lines = document.createElementNS(SVG_NS, 'svg'); lines.setAttribute('class', 'stage3d-lines'); lines.setAttribute('aria-hidden', 'true');
    edgeCv = document.createElement('canvas'); edgeCv.className = 'stage3d-edge'; edgeCv.setAttribute('aria-hidden', 'true');
    wrap.append(canvas, edgeCv, lines, tags);
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: 'low-power' });
    renderer.localClippingEnabled = true; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    renderer.setClearColor(0xffffff, 0);
    scene = new T.Scene(); camera = new T.PerspectiveCamera(CAMERA.fov, 1, 0.5, 120);
    key = new T.DirectionalLight(0xffffff, 2.1); key.position.set(-5, 9, 7); key.castShadow = true; key.shadow.mapSize.set(1536, 1536);
    Object.assign(key.shadow.camera, { left: -7, right: 9, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02;
    scene.add(key, new T.HemisphereLight(0xffffff, 0x8093a5, 0.3));
    floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: FLOOR_OPACITY })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.renderOrder = 40; scene.add(floor);
    scene.environment = studio();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); fail(LOST_3D); });
    bindPointer();
    if (SOFTWARE_CHIP.test(chip())) setSaver(true);                                 // no graphics chip: Save power turns on by itself
    if (typeof IntersectionObserver === 'function') io = new IntersectionObserver(es => { onscreen = es.some(e => e.isIntersecting); if (onscreen) ask(2); });
    if (typeof ResizeObserver === 'function') ro = new ResizeObserver(() => { camera.userData = {}; unmark(); ask(2); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ask(2); });
    for (const t of ['pointerdown', 'keydown', 'wheel']) addEventListener(t, wake, { passive: true, capture: true });   // any press wakes a motor that rested
    return true;
  } catch (e) {
    fail(NO_3D);
    return false;
  }
}

/** Give up the 3D view for good: free it, take the surface out of the page and tell the page (it shows the cross section). */
function fail(why) {
  failed = why;
  if (motor) { motor.dispose(); motor = null; }
  if (second) { second.dispose(); second = null; }
  if (renderer) { try { renderer.dispose(); } catch (e) { /* the context is already gone */ } renderer = null; }
  if (wrap) wrap.remove();
  if (failCb) failCb(why);
}

/** Name of the chip that draws (for Save power and the readout). */
function chip() {
  if (!renderer) return '';
  const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info');
  return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER));
}

/* ═══ PLACE ═══ */
/** Show the surface in element h (moved into it as its first child; the graphics context survives the move), or take it out (null). */
function attach(h) {
  if (!renderer) return;
  if (holder !== h) {
    if (holder && io) io.unobserve(holder); if (holder && ro) ro.unobserve(holder);
    holder = h;
    if (h) { if (io) io.observe(h); if (ro) ro.observe(h); }
  }
  if (!h) { wrap.remove(); return; }
  if (wrap.parentNode !== h) h.prepend(wrap);
  camera.userData = {}; ask(3);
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
  const g = motorSizes(r), id = JSON.stringify(r.ch);
  spinRate = (r.op ? r.op.n : SPIN_IDLE_RPM) / SLOWDOWN * Math.PI / 30;
  if (!renderer) { sizes = g; return g; }
  if (id === motorId && motor) return sizes;
  if (motor) motor.dispose();
  sizes = g; motorId = id; motor = new Motor(scene, g); motor.fanOut(0); motor.showPacks(false); motor.forceDim = true;
  floor.position.y = -g.feet.h * U;
  if (!cur) { const hf = homeFit(g); cur = Object.assign({}, HOME, hf, { fit: hf.fit.slice(), at: hf.at.slice(), cutMode: '', cutAt: 0 }); goal = Object.assign({}, cur); }
  shade = ''; unmark(); dirty = 3; ask(3);
  return g;
}

/** The second motor, beside the first (decision 1: the locked design next to the new one), from evaluate() record r; null: none. */
function pair(r) {
  if (!renderer) return;
  const id = r ? JSON.stringify(r.ch) : '';
  if (id === secondId) return;
  if (second) { second.dispose(); second = null; }
  secondId = id; secondSizes = null;
  if (r) { secondSizes = motorSizes(r); second = new Motor(scene, secondSizes); second.fanOut(0); second.showPacks(false); second.forceDim = true; }
  shade = ''; unmark(); dirty = 3; ask(3);
}

/** Set the goal view (merged with home): az, el, fit [half width, half height] mm, at [x, y, z] mm, cut ['across'|'along', mm],
 *  ex, fan, flux, cur, force, hero, gap (0…1), focus [part keys], spin (multiple of the slowed speed), zoom, turn (deg, where the
 *  rotor rests), hideFrame, fieldOnly; not eased: paint {part: CSS colour}, axes (brush axes in a cut across), labels
 *  [[part, text, [x mm, r mm, a deg], group, up/down hint, class]], tagRoom(h) → [top, bottom] px the labels keep clear. opts.instant: no easing; opts.reset: forget the hand's turn and zoom. */
function view(v, opts) {
  if (!sizes) return;
  const o = opts || {}, hf = homeFit(sizes);
  if (o.reset) hand = {};
  goal = Object.assign({}, HOME, hf, v || {}, hand);
  if (!goal.fit) goal.fit = hf.fit; if (!goal.at) goal.at = hf.at;
  if (!cur) return;
  if (o.instant || reduce) Object.assign(cur, goal, { fit: goal.fit.slice(), at: goal.at.slice(), cutMode: goal.cut ? goal.cut[0] : '', cutAt: goal.cut ? goal.cut[1] : 0 });
  if (goal.flux > 0 && !reduce) flowUntil = performance.now() + FLOW_S * 1000;
  unmark(); wake(); dirty = 3; ask(3);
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
  camera.fov = c.story ? STORY.fov : CAMERA.fov;
  const t = Math.tan(camera.fov * DEG / 2), pad = c.story ? STORY.pad : h < CAMERA.shortH ? CAMERA.padShort : CAMERA.pad, aspect = w / h;
  const dist = Math.max(c.fit[1] / t, c.fit[0] / (t * aspect)) * U * pad / (c.zoom || 1), a = c.az * DEG, e = c.el * DEG;
  const at = new T.Vector3(...c.at).multiplyScalar(U); if (!c.story) at.y -= c.fit[1] * U * CAMERA.lift;
  camera.aspect = aspect;
  camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(dist).add(at);
  camera.near = Math.max(CAMERA.near, dist - 9); camera.far = dist + CAMERA.depth; camera.lookAt(at); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  floor.visible = c.el > 1 && dist > 5 && !c.story;
}

/** Put the motor in the state of view c at rotor angle th (rad), time t (s). */
function pose(c, th, t) {
  const src = c === cur ? goal : c;                                                   // switches are not eased: take them from the goal
  motor.show = { flux: c.flux, cur: c.cur, force: c.force, hero: c.hero, gap: c.gap }; motor.fieldOnly = !!src.fieldOnly;
  motor.explode(c.ex);
  if (driver && driver.place) driver.place(motor);
  motor.fanOut(c.fan < 0.002 ? 0 : c.fan);
  for (const m of [motor, second]) if (m) poseParts(m, src);
  if (motor.setDim(src.focus, 1, new T.Color(GHOST))) motor.painted = null;
  motor.paint(src.paint || null);
  motor.slicer.set(c.cutMode, c.cutAt, Motor.rotorKeys, c.ex < 1e-4 && c.fan < 0.002);
  motor.brushAxes(!!src.axes && c.cutMode === 'across', c.cutAt);
  motor.update(th, t, c.cutAt);
  if (second) { second.show = motor.show; second.explode(c.ex); poseParts(second, src); second.slicer.set(c.cutMode, c.cutAt, Motor.rotorKeys, true); second.update(th, t, c.cutAt); }
  placePair(src);
}

/** Groups shown or left out, the roll about the shaft, brushes riding on the commutator, one field coil only, the bars of each
 *  winding in turn: steps.json's hide, roll (deg), ride, armOnly, tint (briefing §3). Undone when a view does not ask for them. */
function poseParts(m, src) {
  const hide = src.hide || [], all = !!src.hideFrame;
  for (const k of ['frame', 'rotor', 'shieldD', 'shieldC', 'brushes']) m.g[k].visible = !hide.includes(k) && !(all && /frame|shield/.test(k));
  m.root.rotation.x = (src.roll || 0) * DEG;
  m.ring.visible = !src.ride;
  if (src.ride) { m.g.brushes.position.x = m.g.rotor.position.x; for (const a of m.arms) a.children.forEach(o => { o.position.y = 0; }); }
  m.poles.forEach((p, i) => { p.arm.visible = !src.armOnly || i === 0; });
  if (src.armOnly) m.g.frame.children.forEach(o => { if (o !== m.poles[0].arm) o.visible = false; }); else m.g.frame.children.forEach(o => { o.visible = true; });
  m.tintBars(src.tint || null);
}

/** Decision 1 with a change: the locked motor and the new one stand side by side, feet on the floor, at one scale (lab.js '1m').
 *  v.pair = 'side' (side by side, across the view) or 'stack' (rotors one above the other); otherwise the one motor at the origin. */
function placePair(src) {
  const a = motor.root.position; a.set(0, 0, 0);
  if (!second || !src.pair) { if (second) second.root.visible = false; return; }
  second.root.visible = true; const b = second.root.position, A = sizes, B = secondSizes;
  if (src.pair === 'side') { const wa = pairHalf(A), wb = pairHalf(B); a.set(0, A.feet.h * U, -(wa + PAIR_GAP_MM / 2) * U); b.set(0, B.feet.h * U, (wb + PAIR_GAP_MM / 2) * U); }
  else { a.set(0, (B.D / 2 + PAIR_GAP_MM + A.D / 2) / 2 * U, 0); b.set(0, -(B.D / 2 + PAIR_GAP_MM + A.D / 2) / 2 * U, 0); }
}
/** Half the width of a motor across the shaft (feet or frame, the wider), mm. */
function pairHalf(g) { return Math.max(g.Do / 2, g.feet.halfW || 0); }

/* ═══ LOOP ═══ */
const L = () => LOAD[saver ? 'saver' : 'normal'];
/** May a picture be drawn now? Not while the tab is hidden, the surface is out of the page or off screen, or 3D has failed. */
function allowed() { return !!renderer && !!motor && !!holder && wrap.isConnected && wrap.clientWidth > 1 && wrap.clientHeight > 1 && onscreen && !document.hidden; }

/** Ask for pictures: n more at least, drawn by the next allowed frame. */
function ask(n) { dirty = Math.max(dirty, n || 1); if (!queued) { queued = true; requestAnimationFrame(frame); } }

/** A press, a key or the voice: the motor turns again if it had rested. */
function wake() { touched = performance.now(); if (resting) { resting = false; ask(2); } }

/** Whether the motor is turning now. */
function turning() { return !!goal && goal.spin > 0 && !resting && !reduce && !!sizes && sizes.closes && !(driver && driver.moving); }

/** One animation frame: draw only when something moves, at most the budget's pictures a second (exact on any screen). */
function frame(ms) {
  queued = false;
  if (!allowed()) { last = 0; due = 0; return; }                                   // 0 pictures; the next ask(), onscreen or wake brings it back
  const fps = ptr.size ? DRAG_FPS : L().fps, step = 1000 / fps;
  if (due && ms < due - 1) { queued = true; requestAnimationFrame(frame); return; }
  due = (due && ms - due < step) ? due + step : ms + step;                          // a fixed time grid: an exact 30 on a 60, 100, 120 or 165 Hz screen
  const raw = last ? (ms - last) / 1000 : 0, dt = Math.min(0.1, raw); last = ms;
  if (ptr.size) touched = performance.now();
  if (!resting && (goal.spin || goal.flux || goal.gap) && performance.now() - touched > REST_AFTER_S * 1000) resting = true;   // untouched for a minute: rest
  const k = reduce ? 1 : 1 - Math.exp(-dt * EASE_RATE), moving = driver && driver.moving ? driver.step(raw, cur) : ease(k);
  const turn = turning();
  let settling = false;
  if (turn) theta += spinRate * cur.spin * dt;
  else if (!goal.spin && !resting && sizes) {                                        // not turning: the rotor comes to rest on a slot, or at goal.turn
    const sa = TAU / sizes.S, base = goal.turn == null ? 0 : Math.round(goal.turn * DEG / sa) * sa;
    const to = goal.turn == null ? Math.ceil(theta / sa - 1e-4) * sa : base + Math.ceil((theta - base) / TAU - 1e-4) * TAU;
    theta += (to - theta) * k; if (Math.abs(to - theta) > 1e-3) settling = true; else theta = to;
  }
  const flowing = !reduce && !resting && performance.now() < flowUntil && cur.flux > 0;
  if (turn || flowing || (cur.gap > 0 && !resting)) tNow += dt;
  if (!moving && !turn && !settling && !flowing && dirty <= 0) { last = 0; due = 0; rest(); return; }   // still: stop asking for frames
  if (dirty > 0) dirty--;
  if (marked && (moving || turn || settling)) unmark();
  draw(raw);
  if (!moving && !turn && !settling && dirty <= 0 && !marked) rest();   // the camera and parts are still while the flux arrows drift: outline and marks now
  queued = true; requestAnimationFrame(frame);
}

/** Draw the main view into the surface. */
function draw(raw) {
  const w = wrap.clientWidth, h = wrap.clientHeight; size(w, h);
  pose(cur, theta, tNow); aim(cur, w, h);
  const sa = TAU / sizes.S, s = [cur.ex.toFixed(4), cur.fan.toFixed(3), cur.cutMode, Math.floor(theta / sa), motorId, !!goal.hideFrame, driver && driver.moving ? cur.ex.toFixed(3) : ''].join();
  if (s !== shade) { shade = s; renderer.shadowMap.needsUpdate = true; }          // shadows once per slot turned, not once per picture
  renderer.setScissorTest(false); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(scene, camera);
  meter.frames++; meter.total++; meter.tri = renderer.info.render.triangles;
  const g = renderer.getContext(); meter.dots = g.drawingBufferWidth * g.drawingBufferHeight;
  watch(raw);
  placeLabels();
}

/* ═══ OUTLINE ═══ */
/** The view has come to rest: draw the outline of goal.lit (if any) and tell the page, which places its own marks. */
function rest() {
  if (marked || !motor || !wrap.isConnected) return;
  marked = true;
  if (goal.lit && goal.lit.length) { const w = wrap.clientWidth, h = wrap.clientHeight; pose(cur, theta, tNow); aim(cur, w, h); renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(scene, camera); outline(goal.lit, !!goal.open, edgeCv, w, h); }
  if (restCb) restCb();
}
/** Take the outline away and tell the page (the view moves, or changes, or the surface is resized). */
function unmark() { marked = false; if (edgeCv && edgeCv.width) edgeCv.getContext('2d').clearRect(0, 0, edgeCv.width, edgeCv.height); if (moveCb) moveCb(); }

/** Render the parts in keys white and every other part black (a mask), grow the white by EDGE.grow_px and paint the grown ring
 *  in EDGE.ink onto canvas out (w × h CSS px). open: first take away white parts thinner than EDGE.open_px (wires, bars).
 *  The motor is drawn again afterwards, so the surface still shows it (lab.js edge(), dev_notes/outline.py). */
function outline(keys, open, out, w, h) {
  const gl = renderer.domElement, W = gl.width, H = gl.height;
  const saved = [], black = new T.MeshBasicMaterial({ color: 0 }), white = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), list = [motor].concat(second && second.root.visible ? [second] : []);
  const fl = floor.visible; floor.visible = false;
  for (const m of list) {
    m.over.visible = false; m.hero.visible = false; if (m.gap) m.gap.visible = false;
    for (const q of m.pick) { const M = (keys.includes(q.userData.part) ? white : black).clone(); M.clippingPlanes = q.material.clippingPlanes; saved.push([q, q.material, q.instanceColor]); q.material = M; q.instanceColor = null; }
    for (const g of m.slicer.groups) { const o = g.cap.material, n = (keys.includes(g.key) ? white : black).clone(); for (const k of ['stencilWrite', 'stencilRef', 'stencilFunc', 'stencilFail', 'stencilZFail', 'stencilZPass', 'side']) n[k] = o[k]; saved.push([g.cap, o]); g.cap.material = n; }
  }
  renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera); renderer.setClearColor(0xffffff, 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(gl, 0, 0);
  const d = x.getImageData(0, 0, W, H), a = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) a[i] = d.data[4 * i] > EDGE.cut ? 1 : 0;
  const dpr = W / Math.max(1, w), src = open ? grow(grow(a, W, H, Math.round(EDGE.open_px * dpr), 0), W, H, Math.round(EDGE.open_px * dpr), 1) : a, big = grow(src, W, H, Math.round(EDGE.grow_px * dpr), 1);
  for (let i = 0; i < W * H; i++) { const on = big[i] && !a[i]; d.data[4 * i] = EDGE.ink[0]; d.data[4 * i + 1] = EDGE.ink[1]; d.data[4 * i + 2] = EDGE.ink[2]; d.data[4 * i + 3] = on ? 255 : 0; }
  for (const [q, m, ic] of saved) { q.material.dispose(); q.material = m; if (ic !== undefined) q.instanceColor = ic; }
  for (const m of list) { m.over.visible = true; if (m.gap) m.gap.visible = true; }
  floor.visible = fl; black.dispose(); white.dispose();
  renderer.clear(); renderer.render(scene, camera);
  x.putImageData(d, 0, 0);
  if (out) { out.width = W; out.height = H; out.style.width = w + 'px'; out.style.height = h + 'px'; const e = out.getContext('2d'); e.clearRect(0, 0, W, H); e.drawImage(c, 0, 0); }
  return c;
}
/** Grow (t = 1) or shrink (t = 0) the ones of mask a (w × h) by r pixels, a square brush done as two strokes (lab.js grow()). */
function grow(a, w, h, r, t) {
  const b = new Uint8Array(w * h), c = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { let v = 1 - t; for (let k = -r; k <= r; k++) { const j = i + k; if (j >= 0 && j < w && a[y * w + j] === t) { v = t; break; } } b[y * w + i] = v; }
  for (let i = 0; i < w; i++) for (let y = 0; y < h; y++) { let v = 1 - t; for (let k = -r; k <= r; k++) { const j = y + k; if (j >= 0 && j < h && b[j * w + i] === t) { v = t; break; } } c[y * w + i] = v; }
  return c;
}

/** Every 45 pictures: if they come much slower than asked for, step the picture quality down. */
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

/** Screen position (px in the surface) of a motor point x, r, a (mm, mm, rad) in group grp: 'rotor' turns with the rotor, 'rotor0'
 *  moves with it but does not turn; 'frame', 'shieldD', 'shieldC', 'brushes' move with their parts. Third value: in front of the camera. */
function project(x, r, a, grp) {
  const th = grp === 'rotor' ? theta : 0, v = new T.Vector3(x * U, r * U * Math.cos(a + th), r * U * Math.sin(a + th)), g = motor.g[grp === 'rotor0' ? 'rotor' : grp];
  if (g) v.x += g.position.x;
  motor.root.updateMatrixWorld(); v.applyMatrix4(motor.root.matrixWorld);                // the roll about the shaft, and the place beside a second motor
  v.project(camera); return [(v.x + 1) / 2 * wrap.clientWidth, (1 - v.y) / 2 * wrap.clientHeight, v.z < 1];
}

/* ═══ LABELS ═══ */
/** Whether the cut has taken away the point x, r, a (mm, mm, rad): before a cut across, or beyond a cut along (rotor parts stay whole). */
function cutAway(x, r, a, grp) {
  if (cur.cutMode === 'across') return x < cur.cutAt;
  if (cur.cutMode === 'along') return !/rotor/.test(grp || '') && r * Math.sin(a) > cur.cutAt;
  return false;
}

/** Put each label of the goal view beside its point, pushed outward from the view centre, with a leader; tags never overlap.
 *  A one-letter label (N, S) sits on its point, in a circle. */
function placeLabels() {
  const list = goal.labels || [], id = JSON.stringify(list.map(l => [l[1], l[5] || '']));
  if (id !== labelId) {
    labelId = id; tags.replaceChildren(); lines.replaceChildren();
    for (const l of list) {
      const e = document.createElement('div'); e.className = 'tag' + (l[1].length === 1 ? ' ns' : '') + (l[5] ? ' ' + l[5] : ''); e.textContent = l[1]; tags.append(e);
      lines.append(document.createElementNS(SVG_NS, 'line'), document.createElementNS(SVG_NS, 'circle'));
    }
  }
  if (!list.length) return;
  const w = wrap.clientWidth, h = wrap.clientHeight, at = new T.Vector3(...cur.at).multiplyScalar(U).project(camera), cx = (at.x + 1) / 2 * w, cy = (1 - at.y) / 2 * h;
  const [top, foot] = typeof goal.tagRoom === 'function' ? goal.tagRoom(h) : [TAG.edge_px, TAG.edge_px];   // room kept clear of the screen's own buttons, px
  const placed = [], ln = lines.querySelectorAll('line'), ci = lines.querySelectorAll('circle'), reach = Math.min(TAG.reachMax_px, Math.max(TAG.reachMin_px, w * TAG.reach_frac));
  const vis = (q, on) => q.setAttribute('visibility', on ? 'visible' : 'hidden');                              // SVG has no hidden property
  list.forEach((l, i) => {
    const e = tags.children[i], [x, r, a] = l[2], [px, py, front] = project(x, r, a * DEG, l[3]), ew = e.offsetWidth, eh = e.offsetHeight;
    const shown = front && !cutAway(x, r, a * DEG, l[3]), ns = l[1].length === 1;
    e.hidden = !shown; vis(ln[i], shown && !ns); vis(ci[i], shown && !ns);
    if (!shown) return;
    if (ns) { e.style.transform = 'translate(' + Math.round(px - ew / 2) + 'px,' + Math.round(py - eh / 2) + 'px)'; return; }
    let dx = px - cx, dy = py - cy; const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
    if (Math.abs(dy) < TAG.flatDy) dy = dy < 0 ? -TAG.flatTo : TAG.flatTo;
    if (l[4]) { dy = l[4] * 0.9; dx *= 0.4; }                                                                     // the tour's up or down hint
    const clampX = v => Math.min(w - ew - TAG.edge_px, Math.max(TAG.edge_px, v)), clampY = v => Math.min(h - eh - foot, Math.max(top, v));
    let tx = clampX(px + dx * reach - (dx < 0 ? ew : 0)), ty = clampY(py + dy * reach - eh / 2);
    for (let n = 0; n < TAG.tries; n++) {
      const hit = placed.some(q => tx < q[0] + q[2] + TAG.gapX_px && tx + ew + TAG.gapX_px > q[0] && ty < q[1] + q[3] + TAG.gapY_px && ty + eh + TAG.gapY_px > q[1]);
      if (!hit) break; ty += (dy < 0 ? -1 : 1) * (eh + TAG.gapY_px);
      if (ty < top || ty > h - eh - foot) { ty = clampY(ty); tx = clampX(tx + (tx < w / 2 ? 1 : -1) * TAG.slide_px); dy = -dy; }
    }
    placed.push([tx, ty, ew, eh]); e.style.transform = 'translate(' + Math.round(tx) + 'px,' + Math.round(ty) + 'px)';
    const ex = Math.min(tx + ew, Math.max(tx, px)), ey = Math.min(ty + eh, Math.max(ty, py));
    ln[i].setAttribute('x1', px.toFixed(1)); ln[i].setAttribute('y1', py.toFixed(1)); ln[i].setAttribute('x2', ex.toFixed(1)); ln[i].setAttribute('y2', ey.toFixed(1));
    ci[i].setAttribute('cx', px.toFixed(1)); ci[i].setAttribute('cy', py.toFixed(1)); ci[i].setAttribute('r', String(TAG.dot_px));
  });
}

/* ═══ SNAPSHOT ═══ */
/** Draw view v once (no loop) at w × h px and copy it to a new plain canvas; the main view is drawn again next frame. */
function snapshot(v, w, h) {
  if (!renderer || !motor || !wrap.isConnected) return null;
  const hf = homeFit(sizes), c = Object.assign({}, HOME, hf, v || {}); if (!c.fit) c.fit = hf.fit; if (!c.at) c.at = hf.at;
  c.cutMode = c.cut ? c.cut[0] : ''; c.cutAt = c.cut ? c.cut[1] : 0;
  const W = Math.max(w, wrap.clientWidth), H = Math.max(h, wrap.clientHeight), L0 = L(), ratio = Math.min(devicePixelRatio || 1, L0.ratio, Math.sqrt(L0.dots / (w * h)));
  renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); camera.userData = {};
  pose(c, v && v.turn != null ? v.turn * DEG : 0, 0); aim(c, w, h);
  const out = document.createElement('canvas'); out.width = Math.round(w * ratio); out.height = Math.round(h * ratio);
  renderer.setScissorTest(true); renderer.setViewport(0, H - h, w, h); renderer.setScissor(0, H - h, w, h);
  renderer.clear(); renderer.render(scene, camera); renderer.setScissorTest(false);
  out.getContext('2d').drawImage(canvas, 0, 0, out.width, out.height, 0, 0, out.width, out.height);
  if (c.lit && c.lit.length) { const ring = outline(c.lit, !!c.open, null, W, H); out.getContext('2d').drawImage(ring, 0, 0, out.width, out.height, 0, 0, out.width, out.height); }
  const M = camera.projectionMatrix.clone().multiply(camera.matrixWorldInverse);
  /** Motor point x, y, z (mm, the scene's axes) to px in the still. */
  out.project = (x, y, z) => { const q = new T.Vector3(x * U, y * U, z * U).applyMatrix4(M); return [(q.x + 1) / 2 * w, (1 - q.y) / 2 * h]; };
  meter.total++; meter.frames++;
  ask(2);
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

/** Turn by drag, zoom by wheel or pinch, click a part. What the hand sets stays until the next view with reset. */
function bindPointer() {
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; pinch = 0; wake(); });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p || !goal) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptr.size === 1) { hand.az = goal.az = goal.az - dx * DRAG.az; hand.el = goal.el = Math.min(DRAG.elMax, Math.max(DRAG.elMin, goal.el + dy * DRAG.el)); cur.az = goal.az; cur.el = goal.el; }
    else { const [a, b] = [...ptr.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) hand.zoom = goal.zoom = Math.min(DRAG.zoomMax, Math.max(DRAG.zoomMin, (goal.zoom || 1) * l / pinch)); pinch = l; }
    ask(1);
  });
  const up = e => { ptr.delete(e.pointerId); pinch = 0; if (moved < DRAG.click_px && e.type === 'pointerup' && pickCb && motor) pickCb(hit(e.clientX, e.clientY), e); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', e => { if (!goal) return; e.preventDefault(); hand.zoom = goal.zoom = Math.min(DRAG.zoomMax, Math.max(DRAG.zoomMin, (goal.zoom || 1) * Math.exp(-e.deltaY * DRAG.wheel))); ask(1); }, { passive: false });
}

/* ═══ LOAD ═══ */
/** Readout: pictures in the last second, dots in a picture, triangles in the last picture, pictures in all, the chip. */
function info() { return { fps: meter.fps, dots: meter.dots, triangles: meter.tri, total: meter.total, chip: chip(), saver, quality, failed, resting, turning: turning(), slowdown: SLOWDOWN }; }
setInterval(() => { meter.fps = meter.frames; meter.frames = 0; }, 1000);

return {
  init, attach, setDesign, pair, view, snapshot, setSaver, info, ask, wake, limits: () => ({ LOAD, DRAG_FPS, TRI_BUDGET }),
  ok: () => !!renderer, failed: () => failed, saver: () => saver, sizes: () => sizes, motor: () => motor, goal: () => goal, current: () => cur,
  hand: () => hand, setHand: o => { hand = Object.assign({}, o); }, resting: () => resting,
  /** An outside driver of the current view (the opening's build): {moving, step(dt, cur) → moving, place(motor)}; null to end. */
  drive: d => { driver = d; ask(3); },
  onFail: cb => { failCb = cb; if (failed) cb(failed); }, onPick: cb => { pickCb = cb; },
  /** The view has come to rest (the outline is drawn): cb(); it moves again: cb2(). The page places its marks at rest. */
  onRest: (cb, cb2) => { restCb = cb; moveCb = cb2; },
  /** Screen point (px in the surface) of motor point x, r, a (mm, mm, rad) in group grp, as the labels use; [x, y, in front]. */
  point: (x, r, a, grp) => (motor ? project(x, r, a, grp) : null),
  /** Whether the view is at rest with its outline drawn. */
  marked: () => marked
};
})();
