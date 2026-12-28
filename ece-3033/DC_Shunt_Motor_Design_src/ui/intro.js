/* TOC: INTRODUCTION (v0.9.0 stage 3): the opening screen, the music and the whole 3D page behind "Meet the motor"
 *   CONSTANTS   names, the three "try it" motors (changes to the 5 hp reference), cut and pull-apart ranges
 *   VIEW        one target view per stop and sentence, then what the student changed by hand; drawn by Stage3D
 *   TOUR        sentences, voice and captions, the stop list, "More about this part", "try it" with the engine's numbers
 *   CONTROLS    cut, pull apart, show flux/current/force/names, turn, reset, Save power, click a part
 *   OPENING     the parts slide together (silent), then one line and two buttons; "Play it with music"
 *   SCREEN      show and leave; both ways out ("Start designing") land in the design tool
 * Ported from approved/opening/app.js (Doug: "perfect", "Keep the music", "The full mockup should be the introduction").
 * Left out, as the briefing says: the #test hook, window.motorTest, window.__u, flat.js (the tool's cross section takes its place),
 * Google fonts, the Sources dialog, the "Mockup for review" line and the dark view. The introduction always shows the 5 hp
 * reference motor and says so. Lengths mm, angles degrees. Author: Claude Code.
 */
const Intro = (function () {
const $ = id => document.getElementById('in-' + id);
const { HOME, SECTION, STOPS, INTRO, CARRY } = Tour;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), copy = o => JSON.parse(JSON.stringify(o));
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══ CONSTANTS ═══ */
const INTRO_SHOW = 'every';            // Doug's open choice (briefing §7): 'every' built (two buttons, one press passes it); 'first' would store an item
/** Every part's name, for "Names": [part, text, [x mm, r mm, angle deg], group, up/down hint] (approved page). */
const ALL = [['frame', 'Frame (yoke)', [55, 155, 20], 'frame'], ['pole', 'Pole', [-49, 100, 200], 'frame', 1], ['coil', 'Field coil', [-66, 112, 282], 'frame'], ['core', 'Armature core', [-30, 80, 40], 'rotor0', -1], ['wind', 'Winding ends', [-66, 74, 110], 'rotor0', 1], ['comm', 'Commutator', [118, 60, 95], 'rotor0', 1], ['brush', 'Brush', [108, 85, 135], 'brushes', 1], ['shaft', 'Shaft', [-205, 17, 100], 'rotor0', 1], ['fan', 'Fan', [-96, 62, 20], 'rotor0', -1], ['bearing', 'Bearing', [-168, 30, 60], 'shieldD'], ['shield', 'End shield', [130, 140, 20], 'shieldC']];
/** The tour's "try it" motors: the change to the 5 hp reference that each one makes (a choice, or a size the tool holds fixed). */
const VARIANT = Object.freeze({ frame12: { ch: { t_y_mm: 12 } }, pole35: { d: { w_p: 0.035 } }, slot64: { ch: { w_s_mm: 6.4 } } });
const VARIANT_B = Object.freeze({ frame12: ['Frame flux density', 'B_y'], pole35: ['Pole flux density', 'B_p'], slot64: ['Tooth flux density', 'B_t'] });
const CUT_ACROSS = [-75, 210], CUT_ALONG = 150;   // mm: the across cut runs from −75 over 210 mm; the along cut from 150 mm to 0 (approved page)
const APART_FIT = [235, 30], APART_AT = 165;      // mm the view widens, rises and moves when pulled fully apart (approved page)
const CUT_VIEW = { across: { az: -66, el: 10 }, along: { az: -12, el: 11 } };
const NEXT_LINE_MS = 260, NEXT_STOP_MS = 900, NEXT_STOP_FULL_MS = 1900;   // pauses in the spoken tour (approved page)
const TAG_TOP_PX = 50, TAG_FOOT_PX = 108, TAG_FOOT_SHORT_PX = 58, TAG_SHORT_H = 420;   // px kept clear of the stage's buttons by labels
const TICK_MS = 1000;                              // ms between checks of whether the motor has rested (text only)

/* ═══ VIEW ═══ */
let tool = null, refR = null, shown = false, full = false, stop = 0, line = 0, playing = false, stopped = reduce, names = false, variant = 'ref', user = {}, restSeen = false;
let goal = copy(HOME);

/** Sentences of a stop as [text, view step]: the short introduction, or every sentence when full. */
const lines = i => full ? STOPS[i].say.map((t, k) => [t, k]) : INTRO[STOPS[i].id];
const route = () => STOPS.map((s, i) => i).filter(i => full || INTRO[STOPS[i].id]);
const step = d => { const r = route(); return r[clamp(r.indexOf(stop) + d, 0, r.length - 1)]; };
const atEnd = () => stop === STOPS.length - 1 && line === lines(stop).length - 1;
const still = () => stopped || Stage3D.resting();

/** The view for this stop and sentence, then whatever the person changed by hand; sent to the one 3D surface. */
function retarget(reset) {
  const s = STOPS[stop]; let v = { ...copy(HOME), ...copy(s.view) };
  for (let k = 1; k <= lines(stop)[line][1]; k++) if (s.then && s.then[k]) v = { ...v, ...copy(s.then[k]) };
  goal = { ...v, ...user };
  const w0 = variant !== 'ref' && s.tryit, list = names ? ALL : (goal.labels || []).map(l => w0 && w0[4] ? [l[0], l[1].replace(w0[4], w0[5]), l[2], l[3], l[4]] : l);
  if (Stage3D.ok()) Stage3D.view({ ...goal, spin: stopped ? 0 : goal.spin, labels: list, tagRoom }, { reset: !!reset });
  syncTools();
}

/** Room the labels keep clear at the top (the stage's buttons) and bottom (its tools), px, for a stage h px high (approved page). */
function tagRoom(h) { return [TAG_TOP_PX, h > TAG_SHORT_H ? TAG_FOOT_PX : TAG_FOOT_SHORT_PX]; }

/** Something the person changed: kept over the tour's views until the next stop. */
function hand(o) { Object.assign(user, o); retarget(); }

/* ═══ TOUR ═══ */
let timer = 0;
/** A message over the stage, with one button. */
function tell(t, btn) {
  const m = $('msg'); m.textContent = t; m.hidden = !t; if (!t) return;
  const b = document.createElement('button'); b.type = 'button'; b.textContent = btn ? btn[0] : 'OK'; b.onclick = () => { m.hidden = true; if (btn && btn[1]) btn[1](); };
  m.append(document.createElement('br'), b);
}
/** Show sentence k as the one being said, and move the view to it. */
function setLine(k) { line = k; [...$('say').children].forEach((li, i) => li.classList.toggle('on', i === k && (playing || k > 0))); const li = $('say').children[k]; if (li && playing) li.scrollIntoView({ block: 'nearest' }); retarget(); play(); }
/** Say the current sentence, then the next, stop by stop, until paused or at the end. The voice keeps the motor awake. */
function run() {
  if (!playing) return; setLine(line); Stage3D.wake();
  Voice.say('intro.' + STOPS[stop].id + '.' + line, lines(stop)[line][0], () => {
    if (line + 1 < lines(stop).length) { setLine(line + 1); timer = setTimeout(run, NEXT_LINE_MS); }
    else timer = setTimeout(() => { if (stop + 1 < STOPS.length) { open(step(1)); run(); } else pause(); }, full ? NEXT_STOP_FULL_MS : NEXT_STOP_MS);
  });
}
function hush() { clearTimeout(timer); Voice.hush(); }
function pause() { playing = false; hush(); play(); }
/** The play button's words. */
function play() { const b = $('bplay'); b.textContent = playing ? 'Pause' : stop === 0 && line === 0 ? (full ? 'Start the tour' : 'Play intro') : atEnd() ? 'Start again' : 'Continue'; }
/** Open stop i: its words, what it carries, the common-sense box, the facts, and its view. */
function open(i) {
  stop = i; line = 0; user = {}; if (variant !== 'ref') useMotor(refR); variant = 'ref'; const s = STOPS[i], put = (id, t) => { $(id).textContent = t; };
  put('name', s.name); const c = $('carry'); c.textContent = '';
  if (s.carries) { const b = document.createElement('b'); b.textContent = 'Carries:'; c.append(b); for (const k of s.carries) { const e = document.createElement('span'); e.className = 'c-' + k; e.textContent = CARRY[k]; c.append(e); } }
  const ol = $('say'); ol.textContent = '';
  lines(i).forEach(([t], k) => { const li = document.createElement('li'); li.textContent = t; li.tabIndex = 0; const go = () => { hush(); if (playing) { line = k; run(); } else setLine(k); play(); }; li.onclick = go; li.onkeydown = e => { if (e.key === 'Enter') go(); }; ol.append(li); });
  $('sense').querySelector('h4').textContent = s.sense[0]; $('sense').querySelector('p').textContent = s.sense[1]; $('btry').hidden = !s.tryit; if (s.tryit) $('btry').textContent = s.tryit[1]; $('cmp').textContent = ''; put('fine', s.fine ? 'By hand: ' + s.fine : '');
  const dl = $('facts'); dl.textContent = ''; for (const [a, b] of s.facts) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = a; dd.textContent = b; dl.append(dt, dd); }
  [...$('stops').children].forEach((b, k) => { if (k === i) { b.setAttribute('aria-current', 'step'); const n = $('stops'); n.scrollLeft = b.offsetLeft - n.offsetLeft - n.clientWidth / 2 + b.offsetWidth / 2; } else b.removeAttribute('aria-current'); if (k < i) b.classList.add('done'); });
  $('panel').scrollTop = 0; $('panel').classList.toggle('short', !full); $('bmore').textContent = full ? 'Back to the short introduction' : 'More about this part'; $('stops').classList.toggle('short', !full);
  $('bprev').disabled = i === 0; $('bnext').disabled = i === STOPS.length - 1; if (!Stage3D.ok()) drawFlat(); retarget(true); play();
}
/** Show a motor on the one surface (the reference, or a "try it" motor). */
function useMotor(r) { Stage3D.setDesign(r); if (!Stage3D.ok()) drawFlat(r); }
/** Swap in the changed motor and show what the design tool's engine calculates for it. */
function tryIt() {
  const s = STOPS[stop], [v, , back, at] = s.tryit, on = variant === 'ref'; if (playing) pause(); if (on) { user = {}; setLine(at); }
  const vr = on ? variantResult(v) : refR; useMotor(vr); variant = on ? v : 'ref';
  $('btry').textContent = on ? back : s.tryit[1]; const c = $('cmp'); c.textContent = ''; retarget(); if (!on) return;
  if (!vr.op || !refR.op) { const d = document.createElement('div'); d.textContent = 'This motor does not run at 5 hp, so there are no numbers to compare.'; c.append(d); return; }
  const a = refR.op, b = vr.op, f = (x, n) => x.toLocaleString('en-US', { minimumFractionDigits: n, maximumFractionDigits: n });
  const row = (n, p, q) => { const d = document.createElement('div'), e = document.createElement('span'), g = document.createElement('span'); e.textContent = n; g.textContent = p + ' → ' + q; d.append(e, g); c.append(d); };
  const B = VARIANT_B[v];
  row('Flux per pole', f(a.phi * 1e3, 2), f(b.phi * 1e3, 2) + ' mWb'); row(B[0], f(a.mag[B[1]], 2), f(b.mag[B[1]], 2) + ' T');
  row('Speed at 5 hp', f(a.n, 0), f(b.n, 0) + ' rpm'); row('Torque at 5 hp', f(a.torque, 1), f(b.torque, 1) + ' N·m');
}
/** A "try it" motor solved by the tool's engine: the reference with one change. */
function variantResult(v) { const q = VARIANT[v]; return tool.solve(Object.assign({}, REFERENCE_CHOICE, q.ch || {}, { variant: v }), q.d || null); }

/* ═══ CONTROLS ═══ */
/** Buttons and sliders show the view as it is. */
function syncTools() {
  const m = goal.cut ? goal.cut[0] : ''; document.querySelectorAll('#in-root [data-cut]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cut === m))); const r = $('cutpos'); r.disabled = !m;
  if (m === 'across') r.value = (goal.cut[1] - CUT_ACROSS[0]) / CUT_ACROSS[1] * 100; if (m === 'along') r.value = (CUT_ALONG - goal.cut[1]) / CUT_ALONG * 100; $('apart').value = goal.ex * 100;
  document.querySelectorAll('#in-root [data-show]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.show === 'names' ? names : !!goal[b.dataset.show])));
  document.querySelectorAll('#in-key span').forEach(e => e.classList.toggle('on', goal[e.dataset.k] > 0 || e.dataset.k === 'cur' && goal.hero > 0));
  restSeen = Stage3D.resting(); $('bspin').textContent = still() ? 'Turn it' : 'Stop turning';
  const sp = still() || (goal.ex > 0.9 && !goal.spin) ? 0 : goal.spin, slow = Stage3D.info().slowdown;
  $('slow').textContent = sp ? Math.round(slow / sp / 50) * 50 + '× slower than real' : 'Not turning';
  $('bsave').setAttribute('aria-pressed', String(Stage3D.saver()));
}
/** Wire the controls once. */
function bind() {
  document.querySelectorAll('#in-root [data-cut]').forEach(b => { b.onclick = () => { const m = b.dataset.cut; hand({ cut: m ? [m, 0] : null, ex: 0, fan: 0, hideFrame: 0, fit: m ? SECTION.fit : HOME.fit, at: [0, -5, 0], ...(CUT_VIEW[m] || {}), zoom: 1, labels: [], focus: null }); }; });
  $('cutpos').oninput = e => { const f = e.target.value / 100; if (goal.cut) hand({ cut: [goal.cut[0], goal.cut[0] === 'across' ? CUT_ACROSS[0] + CUT_ACROSS[1] * f : CUT_ALONG * (1 - f)] }); };
  $('apart').oninput = e => { const f = e.target.value / 100; hand({ ex: f, cut: null, fan: 0, hideFrame: 0, focus: null, labels: [], fit: [HOME.fit[0] + APART_FIT[0] * f, HOME.fit[1] + APART_FIT[1] * f], at: [APART_AT * f, -5, 0], zoom: 1 }); };
  document.querySelectorAll('#in-root [data-show]').forEach(b => { b.onclick = () => {
    const k = b.dataset.show;
    if (k === 'names') { names = !names; if (names) { if (!goal.cut && goal.ex < 0.9) { $('apart').value = 100; $('apart').oninput({ target: $('apart') }); } hand({ focus: null, gap: 0, hideFrame: 0 }); } else retarget(); return; }
    const on = goal[k] > 0 ? 0 : 1, o = { [k]: on };
    if (on && Stage3D.ok() && k !== 'cur' && !goal.cut) Object.assign(o, { cut: ['across', 0], ex: 0, fan: 0, hideFrame: 0, az: -66, el: 10, fit: SECTION.fit, at: [0, 0, 0], labels: [], focus: null });
    hand(o);
  }; });
  $('bspin').onclick = () => { if (Stage3D.resting()) Stage3D.wake(); else stopped = !stopped; retarget(); };
  $('bsave').onclick = () => { Stage3D.setSaver(!Stage3D.saver()); syncTools(); };
  $('breset').onclick = () => { user = {}; names = false; retarget(true); };
  $('bplay').onclick = () => { if (playing) return pause(); if (atEnd()) open(0); playing = true; play(); run(); };
  const jump = i => { hush(); open(clamp(i, 0, STOPS.length - 1)); if (playing) run(); };
  $('bnext').onclick = () => jump(step(1)); $('bprev').onclick = () => jump(step(-1));
  $('bmore').onclick = () => { if (playing) pause(); full = !full; jump(full || INTRO[STOPS[stop].id] ? stop : stop + 1); };
  $('bvoice').onclick = () => { Voice.setEnabled(!Voice.enabled()); $('bvoice').setAttribute('aria-pressed', String(Voice.enabled())); $('bvoice').textContent = Voice.enabled() ? 'Voice' : 'Voice off'; if (playing) { hush(); run(); } };
  $('btry').onclick = tryIt;
  STOPS.forEach((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.chip; b.onclick = () => jump(i); if (!INTRO[s.id]) b.className = 'deep'; $('stops').append(b); });
  $('bmeet').onclick = () => { Opening.leave(); $('bplay').focus(); }; $('bhello').onclick = () => Opening.start(); $('bmusic').onclick = () => Opening.music(); $('bhush').onclick = () => Opening.hushMusic();
  $('bdesign').onclick = leave; $('bdesign2').onclick = leave;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { if (shown && Opening.moving && !Opening.loud) Opening.finish(); }, { capture: true });   // any press finishes the silent build
  addEventListener('keydown', e => {
    if (!shown) return;
    if (e.key === 'Escape' && Opening.loud) { Opening.hushMusic(); return; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || Opening.on) return;
    if (e.key === 'ArrowRight') jump(step(1)); else if (e.key === 'ArrowLeft') jump(step(-1));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && Music.src) Opening.hushMusic(); });
  addEventListener('resize', () => { if (shown && Opening.on) { Opening.frameWhole(); if (!Opening.moving) hand(copy(Opening.WHOLE)); } if (shown && !Stage3D.ok()) drawFlat(); });
  Voice.onBroken(t => { if (shown) tell(t); });
  const voiceButton = () => { $('bvoice').hidden = !Voice.available(); }; Voice.onChange(voiceButton); voiceButton();   // no voice: captions run by themselves
  setInterval(() => { if (shown && Stage3D.resting() !== restSeen) syncTools(); }, TICK_MS);
}
/** A click on a part: its name beside the pointer. */
function pick(k, e) {
  const t = $('tip'); if (!k) { t.hidden = true; return; }
  const b = $('stage').getBoundingClientRect(); t.textContent = Motor3D.PART[k] ? Motor3D.PART[k].name : k; t.hidden = false;
  t.style.left = clamp(e.clientX - b.left + 12, 0, b.width - 150) + 'px'; t.style.top = (e.clientY - b.top - 30) + 'px';
}
/** No 3D here: the tool's own cross section of the motor in its place. */
function drawFlat(r) { const box = $('flat'); box.replaceChildren(tool.sectionSvg(r || (variant === 'ref' ? refR : variantResult(variant)), Math.max(200, box.clientWidth || 600))); }

/* ═══ OPENING ═══ */
/** The parts slide together in order, then one line and two buttons. It opens silent. "Play it with music" takes the motor apart
 *  and builds it again in time with Music (music.js): a strike as each part locks in. Any press finishes the move at once. */
const Opening = {
  t: 0, b: 0, moving: false, loud: false, SECS: 6, FROM: 2.2,        // s: the silent build; beat it starts from (the first bar of the music shows the parts apart)
  APART: { az: -33, el: 18, fit: [640, 260], at: [70, -8, 0] }, WHOLE: { az: -38, el: 16, fit: [285, 288], at: [0, -56, 0] },
  /** Part, how far out it starts (hundreds of mm along the shaft), beats of travel; it lands on the matching beat of Music.HITS. */
  PARTS: [['pole0', -2.1, 1.6], ['pole1', -2.1, 1.6], ['pole2', -2.1, 1.6], ['pole3', -2.1, 1.6], ['rotor', 3.75, 3], ['brushes', 4.75, 2.6], ['shieldC', 5.7, 2.6], ['shieldD', -4.1, 2.8]],
  /** Size and height of the finished motor, so it fits the space above the words on any screen. */
  frameWhole() { const st = $('stage'), w = st.clientWidth || 1, h = st.clientHeight || 1, t = $('hello').offsetHeight, pad = h < 420 ? 1.12 : 1.2, v = 228 * h / Math.max(80, h - t) / pad, half = Math.max(v, 225 * h / w) * pad; this.WHOLE = { ...this.WHOLE, fit: [225, v], at: [0, v * 0.06 + 6 - half * t / h, 0] }; },
  get on() { return $('root').classList.contains('opening'); },
  start() { if (playing) pause(); hush(); Music.stop(); names = false; tell(''); full = false; open(0); $('root').classList.add('opening'); this.begin(false); },
  begin(loud) {
    const R = $('root').classList, whole = !R.contains('making'); R.add('making'); R.toggle('loud', loud); this.loud = loud; this.t = 0; this.back = loud && whole ? 1.3 : 0; this.b = this.back ? Music.BEATS : loud ? 0 : this.FROM; this.frameWhole();
    hand({ ...copy(this.WHOLE), spin: 0, labels: [], focus: null, cut: null }); this.moving = Stage3D.ok() && !reduce; if (this.moving) { Stage3D.drive(this); this.pose(); } else this.finish();
  },
  out(p) { const [, off, beats] = this.PARTS[p], u = clamp((this.b - Music.HITS[p] + beats) / beats, 0, 1); return off * (1 - (this.loud ? u * u * u : u * u * (3 - 2 * u))); },
  /** The camera follows the parts in. */
  pose(cur) {
    cur = cur || Stage3D.current(); if (!cur) return;
    const q = clamp((this.b - 10) / (Music.BEATS - 10), 0, 1), c = q * q * (3 - 2 * q), a = this.APART, b = this.WHOLE, mix = (x, y) => x + (y - x) * c;
    cur.az = mix(a.az, b.az); cur.el = mix(a.el, b.el); cur.fit = a.fit.map((v, i) => mix(v, b.fit[i])); cur.at = a.at.map((v, i) => mix(v, b.at[i])); cur.ex = Math.max(...this.PARTS.map((_, i) => Math.abs(this.out(i))));
    Object.assign(cur, { zoom: 1, fan: 0, flux: 0, cur: 0, force: 0, hero: 0, gap: 0, spin: 0, cutMode: '' });
  },
  /** Called for every picture after Motor.explode: puts each part where the build has it. */
  place(m) {
    const on = this.moving, g = m.g; m.poles.forEach((p, i) => { p.arm.position.x = on ? this.out(i % 4) : 0; }); if (!on) return;
    m.explode(0); m.poles.forEach((p, i) => { p.arm.position.x = this.out(i % 4); }); g.rotor.position.x = this.out(4); g.brushes.position.x = this.out(5); g.shieldC.position.x = this.out(6); g.shieldD.position.x = this.out(7);
    const lift = Math.min(0.3, this.out(5) * 0.5); for (const a of m.arms) a.children.forEach(c => { c.position.y = lift; });
  },
  /** One picture's step of the build; returns true while it moves. */
  step(dt, cur) {
    if (this.back > 0) { this.back -= Math.min(dt, 0.25); this.b = Music.BEATS * Math.max(0, this.back) / 1.3; if (this.back <= 0 && this.ready) this.ready(); }   // the motor comes apart first
    else if (this.loud) { if (Music.src) this.b = Math.max(0, Music.now() / Music.BEAT); }
    else { this.t += Math.min(dt, 0.25); this.b = this.FROM + (Music.BEATS - this.FROM) * this.t / this.SECS; }
    this.pose(cur); if (this.b >= Music.BEATS) this.finish(); return true;
  },
  finish() { if (this.moving) { this.b = Music.BEATS; this.pose(); } this.moving = false; hand({ ...copy(this.WHOLE), spin: 1 }); $('root').classList.remove('making'); Stage3D.ask(3); },
  async music() {
    hush(); this.begin(true); const apart = this.moving && this.back > 0 ? new Promise(r => { this.ready = r; }) : null, ok = await Music.play(() => $('root').classList.remove('loud'), apart);
    if (ok === null) return; if (!ok) { $('root').classList.remove('loud'); this.begin(false); $('quiet').textContent = 'This browser gave no sound, so the motor was built without it.'; }
  },
  hushMusic() { Music.stop(); this.back = 0; $('root').classList.remove('loud'); if (this.moving) this.finish(); },
  leave() { this.hushMusic(); $('root').classList.remove('opening', 'making'); this.moving = false; open(0); }
};

/* ═══ SCREEN ═══ */
/** Show the introduction: 'opening' (the opening screen) or 'tour' (Meet the motor). The design underneath is kept. */
function show(mode) {
  if (!refR) refR = tool.solve(Object.assign({}, REFERENCE_CHOICE), null);
  shown = true; $('root').hidden = false; document.body.classList.add('intro-on');
  Stage3D.init(); Stage3D.setDesign(refR); variant = 'ref';
  if (Stage3D.ok()) { Stage3D.attach($('stage')); $('root').classList.remove('isflat'); }
  else { $('root').classList.add('isflat'); tell(Stage3D.failed() || 'This browser cannot draw 3D, so this is the flat cross section. The tour is the same.'); }
  syncTools();
  if (mode === 'tour') { Opening.leave(); $('bplay').focus(); } else { Opening.start(); $('bmeet').focus(); }
}
/** "Start designing": stop the music and the voice, close the introduction and go to the design tool. */
function leave() {
  Opening.hushMusic(); pause(); Stage3D.drive(null); shown = false; $('root').hidden = true; document.body.classList.remove('intro-on'); tell('');
  tool.onStart();
}
/** Start the introduction module: tool gives solve(ch, dOverride), sectionSvg(r, w) and onStart(). Opens on page load (INTRO_SHOW). */
function init(t) {
  tool = t; bind();
  if (INTRO_SHOW === 'every') show('opening');
}

return { init, show, pick, shown: () => shown, lostContext: () => { if (shown) { $('root').classList.add('isflat'); drawFlat(); tell(Stage3D.failed()); } } };
})();
