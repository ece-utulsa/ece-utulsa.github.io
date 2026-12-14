/* ═══ LECTURE SHELL ═══
   ECE 2003 Circuit Analysis Lectures — lecture shell v0.3.0 (C3a from v3.1.0; C3b stays on shell v0.2).
   New in v0.3: the Start screen gives the main panel to the objectives (each with the slide that teaches it) and the
   pre-questions, and puts "How this lecture works" in the board with small animated demonstrations of the controls.
   From C3a v3.2.0: LECTURE.endSlide = true joins the summary and the exit ticket on one end slide (exit ticket on the
   stage, summary points with links back on the board); a light/dark theme switch (opens light, the choice is kept under
   the localStorage key THEME_KEY, the only key the shell writes); derivation steps may hold elements as well as text.
   Based on shell v0.2
   (Interactive Lecture Standard v1.0 T-7; pilot briefing 2026-12-11 step 4).
   New in v0.2: fixed zones (stage, readout strip, narration, board; rule 17); narration that stops and waits at decision
   points and plays a branch clip for a listed wrong answer; goal mode; derivation steppers; watch cues ①②③ with Step and
   Show me; pre-questions and an exit ticket the student can copy or save (nothing is sent); Lecture / Lab / Experiments
   tabs; a charge-flow engine (dot density ∝ branch current, constant speed).
   A lecture supplies LECTURE = {id, title, start, slides, summary, exit, lab, experiments, endSlide}; the build supplies NOTES (narration
   segments per screen, the same words as the notes, N-3), CLIPS (one embedded mp3 per segment, N-2), BRANCH_NOTES and
   BRANCH_CLIPS (one per listed wrong answer).
   TOC: CONSTANTS · DOM HELPERS · MATHML · CONTROLS · NUMBER ENTRY · CUES · ANIMATION · FLOW · NARRATION · BOARD ·
        CHECKS · EXIT TICKET · SCREENS · BOOT
*/
/* ═══ CONSTANTS ═══ */
const BOARD_SIZES = ['boardXL', '', 'boardDense'];   /* body class per board text size, largest first: 17 px, 15.5 px, 14.5 px */
const SHELL_VERSION = '0.3.0';
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const CUE_MARKS = '①②③④⑤⑥';              /* a segment that starts with one of these is a numbered watch cue */
const RING_PAD = 6;                       /* px around a ringed SVG target */
const DEFAULT_REL_TOL = 0.02;             /* answer tolerance: ±2 % of the answer */
const ABS_TOL_FLOOR = 0.01;               /* smallest absolute tolerance, for answers near zero (same unit as the answer) */
const NB_RIGHT = 'Right.';                /* number-entry feedback when a question gives none */
const NB_WRONG = 'Not yet. Check your working and try again.';
const HOW_CUE_S = 1.3;                    /* s each demo cue chip stays lit on the Start screen */
const HOW_PULSE_S = 1.6;                  /* s, period of the demo question box's pulse */
const HOW_DEMO_I = [1, 3];                /* A, the two demo wires' currents (dot spacing shows the ratio) */
const THEME_KEY = 'ece2003-circuit-lectures-theme';   /* localStorage key this shell writes: 'light' or 'dark' */
const SURVEY_URL = '';                    /* course lecture survey (L-8); empty until the ECE 2003 survey opens */
const NUMBER_RE = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const FLOW_GAP_K = 150;                   /* px·A: dot spacing = FLOW_GAP_K / |i| (density ∝ current) */
const FLOW_SPEED = 50;                    /* px/s, constant dot speed */
const FLOW_DOT_R = 4;                     /* px, dot radius */
const FLOW_MIN_DOTS = 0.5;                /* fewer dots than this on a stream loop → the stream shows none */
const FLASH_HALF = 7;                     /* px: a dot this close to a flash point is drawn flashed */
const MAX_DT = 0.1;                       /* s: longest frame step (a background tab does not jump the animation) */

/* ═══ DOM HELPERS ═══ */
/** Create an HTML element: attrs may hold class, text, on<event> handlers and any attribute; kids are nodes or strings. */
function h(tag, attrs, kids) {
  const el = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    const v = attrs[k];
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
    else if (v !== false && v !== undefined && v !== null) el.setAttribute(k, v === true ? '' : v);
  });
  (kids || []).forEach(function (c) { if (c) el.appendChild(typeof c === 'string' ? rich(c) : c); });
  return el;
}

/** Text with _{sub} and ^{sup} markup as a DOM fragment (no HTML parsing). */
function rich(text) {
  const f = document.createDocumentFragment();
  const re = /_\{([^}]*)\}|\^\{([^}]*)\}/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) f.appendChild(document.createTextNode(text.slice(last, m.index)));
    const s = document.createElement(m[1] !== undefined ? 'sub' : 'sup');
    s.textContent = m[1] !== undefined ? m[1] : m[2];
    f.appendChild(s);
    last = re.lastIndex;
  }
  if (last < text.length) f.appendChild(document.createTextNode(text.slice(last)));
  return f;
}

/** Remove every child of a node. */
function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

/** Spoken-style text as plain characters: _{ab} → ab (for the exported answers). */
function plain(text) { return String(text).replace(/[_^]\{([^}]*)\}/g, '$1'); }

/* ═══ MATHML ═══ equations are MathML (T-4), parsed from a small markup:
   x_{sub} x^{sup}  \frac{a}{b}  {group}  [ir:coloured run]  ~A (upright unit)  "text"  Σ_{k=1}^{N}  numbers  operators */
/** One MathML element with children (strings become text). */
function mm(tag, kids, attrs) {
  const el = document.createElementNS(MATHML_NS, tag);
  Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
  (kids || []).forEach(function (c) { el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return el;
}
const EQ_FUNCS = ['sin', 'cos', 'max', 'min'];
const EQ_OPS = '+−=≠≈⇒⇔·×()/,‖⋯✓<>|°:;!?∝∈→';
const EQ_GREEK = 'αβγδεθλμπρσφωΔΩ';

/** Parse equation markup into MathML nodes; sub = true reads letter runs as upright words (subscripts). */
function eqParse(src, sub) {
  let i = 0;
  const out = [];
  /** Read a {…} group starting at src[i] === '{'; returns its inner text. */
  function group() {
    let depth = 0, j = i;
    for (; j < src.length; j++) { if (src[j] === '{') depth++; else if (src[j] === '}' && --depth === 0) break; }
    const inner = src.slice(i + 1, j); i = j + 1; return inner;
  }
  /** Attach any _{…} / ^{…} that follows to the base node. */
  function scripts(base) {
    let lo = null, hi = null;
    while (src[i] === '_' || src[i] === '^') {
      const which = src[i]; i++;
      const inner = src[i] === '{' ? group() : src[i++];
      const node = mm('mrow', eqParse(inner, true));
      if (which === '_') lo = node; else hi = node;
    }
    if (lo && hi) return mm('msubsup', [base, lo, hi]);
    if (lo) return mm('msub', [base, lo]);
    if (hi) return mm('msup', [base, hi]);
    return base;
  }
  while (i < src.length) {
    const c = src[i];
    if (c === ' ') { i++; continue; }
    if (c === '\\' && src.slice(i, i + 5) === '\\frac') { i += 5; const a = group(), b = group(); out.push(mm('mfrac', [mm('mrow', eqParse(a)), mm('mrow', eqParse(b))])); continue; }
    if (c === '{') { out.push(scripts(mm('mrow', eqParse(group(), sub)))); continue; }
    if (c === '[') {
      const colon = src.indexOf(':', i);
      let depth = 0, j = i;
      for (; j < src.length; j++) { if (src[j] === '[') depth++; else if (src[j] === ']' && --depth === 0) break; }
      out.push(mm('mrow', eqParse(src.slice(colon + 1, j), sub), { 'class': 'c-' + src.slice(i + 1, colon) }));
      i = j + 1; continue;
    }
    if (c === '"') { const j = src.indexOf('"', i + 1); out.push(mm('mtext', [src.slice(i + 1, j)])); i = j + 1; continue; }
    if (c === '~') {
      i++; let j = i; while (j < src.length && /[A-Za-zΩµ]/.test(src[j])) j++;
      out.push(mm('mspace', [], { width: '0.2em' })); out.push(mm('mi', [src.slice(i, j)], { mathvariant: 'normal' })); i = j; continue;
    }
    if (c === 'Σ') { i++; out.push(scripts(mm('mo', ['Σ']))); continue; }
    if (/[0-9.]/.test(c)) { let j = i; while (j < src.length && /[0-9.]/.test(src[j])) j++; out.push(scripts(mm('mn', [src.slice(i, j)]))); i = j; continue; }
    if (/[A-Za-z]/.test(c)) {
      let j = i; while (j < src.length && /[A-Za-z]/.test(src[j])) j++;
      const word = src.slice(i, j); i = j;
      if (EQ_FUNCS.indexOf(word) >= 0 || (sub && word.length > 1)) { out.push(scripts(mm('mi', [word], { mathvariant: 'normal' }))); continue; }
      for (let k = 0; k < word.length - 1; k++) out.push(mm('mi', [word[k]]));
      out.push(scripts(mm('mi', [word[word.length - 1]])));
      continue;
    }
    if (EQ_GREEK.indexOf(c) >= 0) { i++; out.push(scripts(mm('mi', [c], c === 'Ω' || c === 'Δ' ? { mathvariant: 'normal' } : {}))); continue; }
    if (EQ_OPS.indexOf(c) >= 0) { i++; out.push(mm('mo', [c], c === '/' ? { stretchy: 'false' } : {})); continue; }
    i++; out.push(mm('mtext', [c]));
  }
  return out;
}

/** Inline MathML equation from markup. */
function eq(src) { return mm('math', [mm('mrow', eqParse(src))]); }

/* ═══ CONTROLS ═══ every control is labelled with the name the drawing uses (S-7) */
/** Slider: o = {label, aria, min, max, step, value, show(v), onInput(v)}. */
function slider(o) {
  const val = h('span', { 'class': 'val' });
  const inp = h('input', { type: 'range', min: o.min, max: o.max, step: o.step, value: o.value, 'aria-label': o.aria });
  const wrap = h('div', { 'class': 'ctl' }, [h('label', {}, [o.label]), inp, val]);
  /** Show the value beside the control and in its accessible value text. */
  function paint() { const t = o.show(Number(inp.value)); val.textContent = t; inp.setAttribute('aria-valuetext', t); }
  inp.addEventListener('input', function () { paint(); o.onInput(Number(inp.value)); });
  paint();
  return { el: wrap, input: inp, get: function () { return Number(inp.value); }, set: function (v, quiet) { inp.value = v; paint(); if (!quiet) o.onInput(Number(inp.value)); } };
}

/** On/off toggle button: o = {label, on, onChange(on)}. */
function toggle(o) {
  let on = o.on;
  const b = h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': String(on), onclick: function () { set(!on); } }, [o.label]);
  /** Set the state and report it. */
  function set(v) { on = v; b.setAttribute('aria-pressed', String(on)); b.textContent = o.label + (on ? ': on' : ': off'); o.onChange(on); }
  b.textContent = o.label + (on ? ': on' : ': off');
  return { el: b, get: function () { return on; }, set: set };
}

/** Readout value for the strip: label and value; cls picks the colour meaning; warn marks a value outside the model. */
function readout(label, cls) {
  const v = h('span', { 'class': 'v ' + (cls || '') });
  const el = h('span', { 'class': 'rv' }, [h('span', { 'class': 'k' }, [label]), v]);
  return { el: el, set: function (text, warn) { v.textContent = text; v.classList.toggle('warn', !!warn); } };
}

/** Number with a fixed count of decimals and a true minus sign (exact zero shows without a sign). */
function num(x, dec) { let s = x.toFixed(dec); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }

/* ═══ NUMBER ENTRY ═══ validated before it is used (Testing v2.0 §6 layer 4) */
/** Parse a typed number; returns {ok, x} or {ok:false, msg} naming the problem. */
function parseNumber(raw, unit) {
  const s = String(raw).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  if (!s) return { ok: false, msg: 'Type a number first.' };
  if (!NUMBER_RE.test(s)) return { ok: false, msg: 'Type only the number in ' + unit + ' (for example 2.5); leave out the unit and any letters.' };
  return { ok: true, x: Number(s) };
}
/** Is x within tolerance of the answer a? tol is relative; atol (same unit as a) widens it for answers near zero. */
function near(x, a, tol, atol) { return Math.abs(x - a) <= Math.max((tol || DEFAULT_REL_TOL) * Math.abs(a), atol || ABS_TOL_FLOOR); }
/** An answer value: a number, or a function read at checking time (a live model value). */
function ansOf(v) { return typeof v === 'function' ? v() : v; }

/* ═══ CUES ═══ watch cues ring their target and dim the rest; parts with class keep never dim (S-4) */
let cueTargets = {};
/** Ring the targets of cue k and dim other figure parts; k = 0 clears. */
function ringCue(k) {
  const svg = document.getElementById('fig');
  svg.querySelectorAll('.ringRect').forEach(function (r) { r.remove(); });
  document.querySelectorAll('.ringHtml').forEach(function (e) { e.classList.remove('ringHtml'); });
  svg.querySelectorAll('.part').forEach(function (p) { p.classList.remove('dimmed'); });
  const targets = k ? (cueTargets[k] || []) : [];
  if (!targets.length) return;
  const svgT = targets.filter(function (t) { return t instanceof SVGGraphicsElement; });
  targets.filter(function (t) { return !(t instanceof SVGGraphicsElement); }).forEach(function (t) { t.classList.add('ringHtml'); });
  if (!svgT.length) return;
  svg.querySelectorAll('.part').forEach(function (p) {
    if (p.classList.contains('keep')) return;
    if (!svgT.some(function (t) { return p === t || p.contains(t) || t.contains(p); })) p.classList.add('dimmed');
  });
  svgT.forEach(function (t) {
    const b = t.getBBox();
    if (b.width || b.height) svgEl('rect', { x: b.x - RING_PAD, y: b.y - RING_PAD, width: b.width + 2 * RING_PAD, height: b.height + 2 * RING_PAD, rx: 8, 'class': 'ringRect' }, svg);
  });
}

/* ═══ ANIMATION ═══ one requestAnimationFrame loop; a pause control; respects prefers-reduced-motion (V-5) */
const anim = { fns: [], paused: false, raf: 0, last: 0 };
let boardSize = 1;   /* index into BOARD_SIZES for the current screen */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
/** Is motion allowed right now? */
function motionOK() { return !reducedMotion.matches && !anim.paused; }
/** Has the student's system asked for reduced motion (static arrows replace the dots)? */
function stillMode() { return reducedMotion.matches; }
/** One frame: advance every registered animation by the elapsed time (s). */
function frame(ms) {
  const dt = anim.last ? Math.min((ms - anim.last) / 1000, MAX_DT) : 0;
  anim.last = ms;
  anim.fns.slice().forEach(function (f) { f.fn(dt); });
  anim.raf = motionOK() && anim.fns.length ? requestAnimationFrame(frame) : 0;
}
/** Start or stop the loop to match the current state; refresh the pause button. */
function syncLoop() {
  if (motionOK() && anim.fns.length && !anim.raf) { anim.last = 0; anim.raf = requestAnimationFrame(frame); }
  if (!motionOK() && anim.raf) { cancelAnimationFrame(anim.raf); anim.raf = 0; }
  document.body.classList.toggle('still', !motionOK());
  const b = document.getElementById('pause');
  b.hidden = !anim.fns.length && !document.querySelector('#fig .glow');
  b.textContent = reducedMotion.matches ? 'Motion off (system setting)' : anim.paused ? 'Play motion' : 'Pause motion';
  b.disabled = reducedMotion.matches;
  b.setAttribute('aria-pressed', String(anim.paused));
}
/** Register a per-frame function fn(dt); it is drawn once at dt = 0. Returns a handle with stop(). */
function animate(fn) {
  const rec = { fn: fn };
  anim.fns.push(rec); fn(0); syncLoop();
  return { stop: function () { const k = anim.fns.indexOf(rec); if (k >= 0) anim.fns.splice(k, 1); syncLoop(); } };
}
/** Run fn(frac) from 0 to 1 over dur seconds of motion (immediately 1 when motion is off); then done(). */
function tween(dur, fn, done) {
  if (!motionOK() || dur <= 0) { fn(1); if (done) done(); return { stop: function () {} }; }
  let t = 0;
  const hd = animate(function (dt) {
    t += dt; const f = Math.min(t / dur, 1); fn(f);
    if (f >= 1) { hd.stop(); if (done) done(); }
  });
  return hd;
}

/** Cumulative lengths of a polyline. */
function polyLengths(pts) { const c = [0]; for (let k = 1; k < pts.length; k++) c.push(c[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return c; }
/** Point at distance s along a polyline (clamped), with the index of its segment. */
function polyAt(pts, cum, s) {
  const L = cum[cum.length - 1]; s = Math.max(0, Math.min(L, s));
  let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
  const seg = cum[k] - cum[k - 1] || 1, f = (s - cum[k - 1]) / seg;
  return { x: pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, y: pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f, seg: k - 1 };
}

/* ═══ FLOW ═══ charge dots on closed routes; each route's dot spacing is FLOW_GAP_K/|i|, so where routes share a wire
   the dot density there is proportional to the wire's total current. Dots move at FLOW_SPEED in the direction of the
   solved sign. The colour of a dot may change by segment (a route can be green through the battery, amber elsewhere). */
/** Flow layer in parent; returns {set(streams), flash(points)}. stream = {pts (closed: last = first), colors (one or per
    segment), i (A, signed: + along pts), offset (0–1 of a gap)}. */
function flowLayer(parent) {
  const g = svgEl('g', { 'class': 'flow', 'aria-hidden': 'true' }, parent);
  let streams = [], flashPts = [];
  /** Lay out the dots of every stream at their current phase. */
  function draw() {
    streams.forEach(function (s) {
      const L = s.cum[s.cum.length - 1];
      for (let k = 0; k < s.dots.length; k++) {
        let d = ((s.phase + (k + s.offset) * s.gap) % L + L) % L;
        const p = polyAt(s.pts, s.cum, d), c = s.dots[k];
        c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1));
        const col = Array.isArray(s.colors) ? s.colors[p.seg] : s.colors;
        if (c.getAttribute('fill') !== col) c.setAttribute('fill', col);
        const fl = flashPts.some(function (q) { return Math.abs(q[0] - p.x) <= FLASH_HALF && Math.abs(q[1] - p.y) <= FLASH_HALF; });
        c.classList.toggle('flash', fl);
        c.setAttribute('r', fl ? FLOW_DOT_R + 2 : FLOW_DOT_R);
      }
    });
  }
  const hd = animate(function (dt) {
    streams.forEach(function (s) { s.phase += (s.i > 0 ? 1 : -1) * FLOW_SPEED * dt; });
    draw();
  });
  return {
    el: g,
    /** Replace the streams; phases of streams with the same key carry over so the motion stays continuous. */
    set: function (list) {
      const old = {};
      streams.forEach(function (s) { old[s.key] = s.phase; s.dots.forEach(function (d) { d.remove(); }); });
      streams = list.map(function (s, n) {
        const cum = polyLengths(s.pts), L = cum[cum.length - 1];
        const want = Math.abs(s.i) * L / FLOW_GAP_K;
        const count = want < FLOW_MIN_DOTS || stillMode() ? 0 : Math.max(1, Math.round(want));
        const key = s.key || String(n);
        const dots = [];
        for (let k = 0; k < count; k++) dots.push(svgEl('circle', { r: FLOW_DOT_R, 'class': 'fdot' }, g));
        return { key: key, pts: s.pts, cum: cum, colors: s.colors, i: s.i, gap: count ? L / count : 0, offset: s.offset || 0, phase: old[key] || 0, dots: dots };
      });
      draw();
    },
    /** Points where a passing dot is drawn flashed (closed-surface crossings). */
    flash: function (pts) { flashPts = pts || []; draw(); },
    stop: function () { hd.stop(); }
  };
}

/** Arrowhead walking a polyline once every period seconds; onPos(point, s, L) is called each frame. Returns {stop, restart}. */
function walker(parent, pts, period, cls, onPos) {
  const cum = polyLengths(pts), L = cum[cum.length - 1];
  const head = svgEl('polygon', { points: '0,-8 15,0 0,8', 'class': cls || 'walk' }, parent);
  let t = 0;
  /** Place the arrowhead at time t. */
  function place() {
    const s = (t % period) / period * L, p = polyAt(pts, cum, s), q = polyAt(pts, cum, Math.min(L, s + 1));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    head.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ')');
    if (onPos) onPos(p, s, L);
  }
  const hd = animate(function (dt) { t += dt; place(); });
  return { el: head, stop: hd.stop, restart: function () { t = 0; place(); }, at: function (frac) { t = frac * period; place(); } };
}

/* ═══ NARRATION ═══ per slide, started by the student, never autoplay; no device speech (N-1, N-2, T-8).
   Each segment is a beat: its clip start sets the stage state and reveals the board items of that beat; items with an
   "at" fraction appear at that fraction of the clip (rule 12). Before a segment listed in the slide's waits, the narration
   stops until the student answers on the board; a listed wrong answer plays its branch clip. */
const narr = { voice: false, audio: null, seg: -1, waitingFor: null, branch: null };
let beat = 0;                   /* beats shown on the current screen (0 = none yet) */
let notesAll = false;           /* All text pressed: every narration segment shown, not only the current cue's */
const solved = {};              /* interaction id → true once answered (or shown) */
let screen = null;              /* the current screen: {notes, clips, waits, onBeat, items, cueOf} */

/** Show a narration status message (warn = a problem the student must see). */
function narrStatus(msg, warn) { const st = document.getElementById('narrStatus'); st.textContent = msg || ''; st.classList.toggle('warn', !!warn); }
/** Is this a usable embedded clip? */
function clipOK(c) { return typeof c === 'string' && c.indexOf('data:audio/mpeg;base64,') === 0; }
/** Stop sound; voice = false also leaves voice mode. */
function stopAudio(leaveVoice) {
  if (narr.audio) { narr.audio.pause(); narr.audio = null; }
  narr.seg = -1; narr.branch = null;
  if (leaveVoice) { narr.voice = false; narr.waitingFor = null; }
  document.getElementById('listen').textContent = narr.voice ? '■ Stop' : '▶ Listen';
  document.querySelectorAll('#noteText p').forEach(function (p) { p.classList.remove('seg-on'); });
}
/** First unresolved wait at or before segment index k, or null. */
function blockingWait(k) {
  const w = screen.waits || {};
  for (let j = 0; j <= k; j++) if (w[j] && !solved[w[j]]) return { seg: j, id: w[j] };
  return null;
}
/** Mark the board box that a wait is for. */
function markWait(id) {
  document.querySelectorAll('.box.waiting').forEach(function (b) { b.classList.remove('waiting'); });
  if (!id) return;
  const box = document.querySelector('[data-wait="' + id + '"]');
  if (box) box.classList.add('waiting');
}
/** Continue the narration from segment k (stopping at an unresolved wait). */
function narrFrom(k) {
  const n = screen.clips.length;
  if (k >= n) { stopAudio(true); narrStatus('Finished. Use the cue buttons to see any part again.'); ringCue(0); markWait(null); return; }
  const w = screen.waits && screen.waits[k];
  if (w && !solved[w]) {
    narr.waitingFor = w; narr.seg = -1;
    narrStatus('Waiting for your answer on the board. The narration goes on when you answer (or press Show the answer).');
    markWait(w); return;
  }
  playSegment(k);
}
/** Play segment k and set beat k + 1. */
function playSegment(k) {
  const clip = screen.clips[k];
  if (!clipOK(clip)) { stopAudio(true); narrStatus('A narration clip is missing for this slide, so nothing will play. The text below is the narration; All text shows every cue.', true); return; }
  markWait(null);
  const a = new Audio(clip);
  narr.audio = a; narr.seg = k;
  document.querySelectorAll('#noteText p').forEach(function (p, j) { p.classList.toggle('seg-on', j === k); });
  showNote(k);
  narrStatus('Playing…');
  a.addEventListener('loadedmetadata', function () { if (narr.audio === a) setBeat(k + 1, a); });
  a.addEventListener('timeupdate', function () { if (narr.audio === a && a.duration) revealAt(k + 1, a.currentTime / a.duration); });
  a.addEventListener('ended', function () { if (narr.audio === a) { narr.audio = null; revealAt(k + 1, 1); narrFrom(k + 1); } });
  a.addEventListener('error', function () { if (narr.audio === a) { stopAudio(true); narrStatus('The narration clip could not be played in this browser. The text below is the same words; All text shows every cue.', true); } });
  a.play().catch(function () { if (narr.audio === a) { stopAudio(true); narrStatus('This browser blocked sound. The text below is the same words; All text shows every cue.', true); } });
}
/** Listen button: start voice mode from the next beat, or stop. */
function toggleListen() {
  if (narr.voice) { stopAudio(true); narrStatus('Stopped.'); markWait(null); return; }
  if (!screen.clips.length) return;
  if (screen.clips.some(function (c) { return !clipOK(c); })) { narrStatus('A narration clip is missing for this slide, so nothing will play. The text below is the narration; All text shows every cue.', true); return; }
  narr.voice = true;
  document.getElementById('listen').textContent = '■ Stop';
  narrFrom(beat < screen.clips.length ? beat : 0);
}
/** An interaction was answered (right, or shown): the narration may go on. */
function resolveWait(id) {
  solved[id] = true;
  if (narr.waitingFor !== id) return;
  narr.waitingFor = null; markWait(null);
  const next = screen.waits ? Object.keys(screen.waits).map(Number).find(function (k) { return screen.waits[k] === id; }) : beat;
  if (narr.branch) narr.after = next; else narrFrom(next);
}
/** Play the branch clip for a listed wrong answer, if the student has the voice on and no segment is playing. */
function playBranch(key, then) {
  if (!narr.voice || narr.seg >= 0 || !clipOK(BRANCH_CLIPS[key])) { if (then !== undefined) narrFrom(then); return; }
  if (narr.audio) narr.audio.pause();
  const a = new Audio(BRANCH_CLIPS[key]);
  narr.audio = a; narr.branch = key; narr.after = then;
  narrStatus('Playing a note on your answer…');
  const done = function () { if (narr.audio !== a) return; narr.audio = null; narr.branch = null; const t = narr.after; narr.after = undefined; if (t !== undefined) narrFrom(t); else narrStatus(narr.waitingFor ? 'Still waiting for your answer on the board.' : ''); };
  a.addEventListener('ended', done);
  a.addEventListener('error', done);
  a.play().catch(done);
}
/** Text of a branch note (the same words as its clip, N-3). */
function branchText(key) { return BRANCH_NOTES[key] || ''; }

/** Set beat k: stage state, board reveals; audio (if playing) times the sub-beat reveals. */
function setBeat(k, audio) {
  beat = k;
  showNote(Math.max(0, k - 1));
  if (screen.onBeat) screen.onBeat(k, { playing: !!audio, dur: audio && audio.duration ? audio.duration : 0 });
  screen.items.forEach(function (it) { if (it.cue < k || (it.cue === k && (!audio || it.at <= 0))) showItem(it); else if (it.cue > k) hideItem(it); else hideItem(it); });
  ringCue(screen.cueOf[k - 1] || 0);
  document.querySelectorAll('.cueBtn').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.seg) === k - 1)); });
}
/** Narration text: show only segment j (the cue on screen now) unless the student asked for all the text. */
function showNote(j) {
  document.querySelectorAll('#noteText p').forEach(function (p, n) { p.classList.toggle('off', !notesAll && n !== j); });
}
/** All text button: show every segment of the screen, or only the current one. */
function toggleAllText() {
  notesAll = !notesAll;
  document.getElementById('allText').setAttribute('aria-pressed', String(notesAll));
  showNote(Math.max(0, beat - 1));
}
/** Reveal the items of beat k whose fraction has been reached. */
function revealAt(k, frac) { screen.items.forEach(function (it) { if (it.cue === k && it.at <= frac + 1e-6) showItem(it); }); }
/** Show one board item (with a short fade the first time). */
function showItem(it) { if (it.shown) return; it.shown = true; it.el.classList.remove('hide'); it.el.classList.add('new'); if (it.onShow) it.onShow(); }
/** Hide one board item. */
function hideItem(it) { if (!it.shown && it.el.classList.contains('hide')) return; it.shown = false; it.el.classList.add('hide'); it.el.classList.remove('new'); }
/** Step ▶: show the next beat without sound (stops at an unresolved wait). */
function stepBeat() {
  if (!screen.clips.length && !screen.notes.length) return;
  if (beat >= screen.notes.length) { narrStatus('That was the last cue on this slide. Press Next ▶ for the next slide.'); return; }
  const w = blockingWait(beat);
  if (w) { narrStatus('Answer the question on the board first (or press Show the answer).'); markWait(w.id); return; }
  stopAudio(true); markWait(null);
  setBeat(beat + 1, null);
  narrStatus('');
}
/** Cue button: jump to segment j's beat (not past an unanswered question). */
function jumpCue(j) {
  const w = blockingWait(j);
  if (w) { narrStatus('Answer the question on the board first (or press Show the answer).'); markWait(w.id); return; }
  stopAudio(true); setBeat(j + 1, null); narrStatus('');
}

/* ═══ BOARD ═══ items appear on their watch cue (rule 19); the student step and hand-off sit at the foot */
/** Board builder for one screen; items are recorded on screen.items for the beat machinery. */
function makeBoard(boardEl, scr) {
  const host = boardEl;
  /** Register an element as a board item revealed at cue (0 = always) and fraction at of that cue's clip. */
  function item(el, o) {
    o = o || {};
    const it = { el: el, cue: o.cue || 0, at: o.at || 0, shown: false, onShow: o.onShow };
    el.classList.add('bitem');
    if (it.cue > 0) el.classList.add('hide'); else it.shown = true;
    host.appendChild(el);
    scr.items.push(it);
    return el;
  }
  const B = {
    item: item,
    /** A line of mixed text and MathML: parts are strings (text with _{} markup) or {m: 'equation markup'}. */
    line: function (parts, o) {
      const p = h('p', { 'class': 'bline' + ((o && o.cls) ? ' ' + o.cls : '') });
      (Array.isArray(parts) ? parts : [parts]).forEach(function (x) { p.appendChild(typeof x === 'string' ? rich(x) : x.m !== undefined ? eq(x.m) : x); });
      return item(p, o);
    },
    /** Boxed statement of a law or rule. */
    law: function (parts, o) { return B.line(parts, Object.assign({}, o, { cls: 'law' })); },
    /** Derivation stepper (IL-8): line k appears at o.plan[k] = [cue, fraction of that cue's clip], or by the Next step button. */
    steps: function (lines, o) {
      const ol = h('ol', { 'class': 'steps' });
      const lis = lines.map(function (ln) { const li = h('li', { 'class': 'hide' }); (Array.isArray(ln) ? ln : [ln]).forEach(function (x) { li.appendChild(typeof x === 'string' ? rich(x) : x.m !== undefined ? eq(x.m) : x); }); ol.appendChild(li); return li; });
      const count = h('span', {});
      let shown = 0;
      /** Show the first n lines. */
      function upTo(n) { shown = Math.max(shown, Math.min(n, lis.length)); lis.forEach(function (li, k) { li.classList.toggle('hide', k >= shown); }); count.textContent = 'step ' + shown + ' of ' + lis.length; nextB.disabled = shown >= lis.length; }
      const nextB = h('button', { type: 'button', 'class': 'btn small', onclick: function () { upTo(shown + 1); } }, ['Next step']);
      const wrap = h('div', {}, [ol, h('div', { 'class': 'stepbar' }, [nextB, count])]);
      item(wrap, { cue: o.plan[0][0], at: 0 });
      upTo(0);
      o.plan.forEach(function (pl, k) { scr.items.push({ el: h('span'), cue: pl[0], at: pl[1], shown: false, onShow: function () { upTo(k + 1); } }); });
      return { el: wrap, all: function () { upTo(lis.length); } };
    },
    /** Small table: head = [labels], rows = [[cells]]; returns {el, rows}. */
    table: function (head, rows, o) {
      const t = h('table', { 'class': 'bt' });
      t.appendChild(h('tr', {}, head.map(function (c, k) { return h('th', { 'class': k ? '' : 'l' }, [c]); })));
      const trs = rows.map(function (r) { const tr = h('tr', {}, r.map(function (c, k) { return h('td', { 'class': k ? '' : 'l' }, [typeof c === 'string' ? rich(c) : c]); })); t.appendChild(tr); return tr; });
      item(t, o);
      return { el: t, rows: trs };
    },
    /** Board host element (for builders that append their own boxes). */
    host: function () { return host; }
  };
  return B;
}

/* ═══ CHECKS ═══ predict (L-4), solve and goal (wait points), your turn (L-5); feedback text = the branch clip's words */
/** Prediction: any choice resolves the wait; a listed wrong choice plays its branch. p = {id, q, options, correct, branch: {k: key}, explain}. */
function predictBox(p) {
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const btns = p.options.map(function (op, k) {
    return h('button', { type: 'button', 'class': 'btn', 'aria-pressed': String(solved[p.id + ':pick'] === k), onclick: function () {
      solved[p.id + ':pick'] = k;
      btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
      const key = p.branch && p.branch[k];
      clear(fb); fb.className = 'fb';
      fb.appendChild(rich(key ? branchText(key) : p.explain));
      if (p.onPick) p.onPick(k);
      const was = narr.waitingFor === p.id;
      solved[p.id] = true;
      if (was) { narr.waitingFor = null; markWait(null); }
      if (key && narr.voice) playBranch(key, was ? waitSeg(p.id) : undefined); else if (was) narrFrom(waitSeg(p.id));
    } }, [op]);
  });
  return h('div', { 'class': 'box', 'data-wait': p.id }, [h('h4', { text: p.title || 'Predict first' }), h('p', {}, [p.q]), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Your prediction' }, btns), fb]);
}
/** Segment index a wait id holds. */
function waitSeg(id) { const w = screen.waits || {}; const k = Object.keys(w).find(function (j) { return w[j] === id; }); return k === undefined ? beat : Number(k); }

/** Number-entry question. q = {id, title, q, fields: [{label, unit, answer, tol}], errors: [{value: [..], branch | msg}],
    right, otherBranch | wrong, solution, button}. Returns {el, check()}. */
function numberBox(q) {
  const fields = q.fields || [{ label: '', unit: q.unit, answer: q.answer, tol: q.tol, atol: q.atol }];
  const inps = fields.map(function (f) { return h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': (f.label ? plain(f.label) + ' ' : 'Answer ') + 'in ' + f.unit }); });
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const sol = h('p', { 'class': 'fb', hidden: true }, [q.solution || '']);
  let last = '', lastBranch = null;
  /** Grade the typed values; a refused entry changes nothing else. */
  function check(silent) {
    const xs = [];
    clear(fb);
    for (let k = 0; k < fields.length; k++) {
      const r = parseNumber(inps[k].value, fields[k].unit);
      if (!r.ok) { fb.className = 'fb bad'; fb.appendChild(rich(r.msg)); last = 'not answered'; return false; }
      xs.push(r.x);
    }
    last = xs.map(function (x, k) { return (fields[k].label ? plain(fields[k].label) + ' = ' : '') + x + ' ' + fields[k].unit; }).join(', ');
    const good = fields.every(function (f, k) { return near(xs[k], ansOf(f.answer), f.tol, f.atol); });
    if (good) {
      fb.className = 'fb good'; fb.appendChild(rich(q.right || NB_RIGHT));
      if (q.id) resolveWait(q.id);
      if (q.onRight) q.onRight();
      return true;
    }
    const hit = (q.errors || []).find(function (e) { const v = Array.isArray(e.value) ? e.value : [e.value]; return v.every(function (val, k) { return near(xs[k], ansOf(val), fields[k].tol, fields[k].atol); }); });
    const key = hit ? hit.branch : q.otherBranch;
    fb.className = 'fb bad'; fb.appendChild(rich(key ? branchText(key) : (hit && hit.msg) || q.wrong || NB_WRONG));
    lastBranch = key || null;
    if (key && !silent) playBranch(key);
    if (q.solution) solBtn.hidden = false;
    return false;
  }
  const solBtn = h('button', { type: 'button', 'class': 'btn small', hidden: true, onclick: function () { sol.hidden = false; solBtn.hidden = true; if (q.id) resolveWait(q.id); if (q.onRight) q.onRight(); } }, [q.id ? 'Show the answer' : 'Show the working']);
  inps.forEach(function (inp) { inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); }); });
  const row = h('div', { 'class': 'answerRow' }, []);
  fields.forEach(function (f, k) { if (f.label) row.appendChild(h('span', {}, [f.label + ' ='])); row.appendChild(inps[k]); row.appendChild(h('span', {}, [f.unit])); });
  if (q.button !== false) row.appendChild(h('button', { type: 'button', 'class': 'btn primary', onclick: function () { check(); } }, ['Check']));
  row.appendChild(solBtn);
  if (q.id && q.solution) solBtn.hidden = false;
  const el = h('div', { 'class': q.bare ? '' : 'box', 'data-wait': q.id || null }, [q.title ? h('h4', { text: q.title }) : null, h('p', {}, [q.q]), row, fb, sol]);
  return { el: el, check: check, answer: function () { return last; }, branch: function () { return lastBranch; } };
}

/** Goal mode: o = {id, title, text, test(), status(), near: [{test(), branch}], otherBranch, right}. Returns {el, update()}. */
function goalBox(o) {
  const st = h('p', { 'class': 'goal', 'aria-live': 'polite' });
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  let done = false;
  /** Re-test the goal against the live model. */
  function update() {
    st.textContent = o.status();
    if (!done && o.test()) {
      done = true; clear(fb); fb.className = 'fb good'; fb.appendChild(rich(o.right));
      resolveWait(o.id);
    }
  }
  const claim = h('button', { type: 'button', 'class': 'btn', onclick: function () {
    if (o.test()) { update(); return; }
    const hit = (o.near || []).find(function (n) { return n.test(); });
    const key = hit ? hit.branch : o.otherBranch;
    clear(fb); fb.className = 'fb bad'; fb.appendChild(rich(branchText(key)));
    playBranch(key);
  } }, ['I am there']);
  const show = h('button', { type: 'button', 'class': 'btn small', onclick: function () { if (o.show) o.show(); update(); resolveWait(o.id); } }, ['Show the answer']);
  const el = h('div', { 'class': 'box', 'data-wait': o.id }, [h('h4', { text: o.title || 'Goal' }), h('p', {}, [o.text]), st, h('div', { 'class': 'answerRow' }, [claim, show]), fb]);
  return { el: el, update: update };
}

/** Multiple-choice question for the exit ticket: q = {q, options, correct, right, wrong}. Returns {el, check(), answer()}. */
function choiceBox(q) {
  let pick = -1;
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const btns = q.options.map(function (op, k) {
    return h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': 'false', onclick: function () { pick = k; btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); }); } }, [op]);
  });
  /** Grade the chosen option and explain. */
  function check() {
    clear(fb);
    if (pick < 0) { fb.className = 'fb bad'; fb.appendChild(rich('Choose an answer first.')); return false; }
    const good = pick === q.correct;
    fb.className = 'fb ' + (good ? 'good' : 'bad'); fb.appendChild(rich(good ? q.right : q.wrong));
    return good;
  }
  return { el: h('div', {}, [h('p', {}, [q.q]), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Answer choices' }, btns), fb]), check: check, answer: function () { return pick < 0 ? 'not answered' : plain(q.options[pick]); } };
}

/* ═══ EXIT TICKET ═══ checked in the page (L-6); the student may copy or save the answers; nothing is sent (§9) */
const preAnswers = [];          /* the start screen's pre-question answers (stay in this page) */
/** Exit ticket in host: questions = [{type: 'num' | 'choice', ...}]. */
function exitTicket(host, questions) {
  const qs = questions.map(function (q) { return q.type === 'choice' ? choiceBox(q) : numberBox(Object.assign({ button: false, bare: true }, q)); });
  const score = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const out = h('textarea', { readonly: true, 'aria-label': 'Your answers as text', hidden: true });
  const note = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  let results = [];
  /** The answers as plain text for copying or saving. */
  function text() {
    const lines = [LECTURE.id + ' · ' + LECTURE.title + ' ' + LECTURE_VERSION + ' — exit ticket', ''];
    questions.forEach(function (q, k) { lines.push('Q' + (k + 1) + '. ' + plain(q.q)); lines.push('    your answer: ' + qs[k].answer() + (results[k] === undefined ? '' : results[k] ? '  (correct)' : '  (not yet)')); });
    if (preAnswers.some(function (a) { return a.value; })) { lines.push('', 'Before the lecture:'); preAnswers.forEach(function (a) { lines.push('- ' + plain(a.q)); lines.push('    ' + (a.value || '(no answer)')); }); }
    lines.push('', 'This text stays on your computer unless you choose to share it.');
    return lines.join('\n');
  }
  host.appendChild(h('div', { 'class': 'exitGrid' }, qs.map(function (q, k) { return h('div', { 'class': 'exitQ box' }, [h('h4', { text: 'Question ' + (k + 1) }), q.el]); })));
  host.appendChild(h('div', { 'class': 'answerRow' }, [
    h('button', { type: 'button', 'class': 'btn primary', onclick: function () {
      results = qs.map(function (q) { return q.check(true); });
      const n = results.filter(Boolean).length;
      const firstWrong = qs.find(function (q, k) { return !results[k] && q.branch && q.branch(); });
      if (firstWrong) playBranch(firstWrong.branch());
      score.textContent = n + ' of ' + qs.length + ' correct.' + (n === qs.length ? ' You have met the objectives of this lecture.' : ' Look again at the slide each note names, then try again.');
    } }, ['Check my answers']),
    h('button', { type: 'button', 'class': 'btn small', onclick: function () {
      out.value = text(); out.hidden = false; out.select();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(out.value).then(function () { note.textContent = 'Copied. Nothing was sent anywhere.'; }, function () { note.textContent = 'Select the text and copy it. Nothing was sent anywhere.'; });
      else note.textContent = 'Select the text and copy it. Nothing was sent anywhere.';
    } }, ['Copy my answers']),
    h('button', { type: 'button', 'class': 'btn small', onclick: function () {
      const url = URL.createObjectURL(new Blob([text()], { type: 'text/plain' }));
      const a = h('a', { href: url, download: LECTURE.id + '_exit_ticket.txt' });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 0);
      note.textContent = 'Saved as a text file on this computer. Nothing was sent anywhere.';
    } }, ['Save as a file'])]));
  host.appendChild(h('div', { 'class': 'exportBox' }, [score, out, note]));
}

/* ═══ SCREENS ═══ Start (objectives, misconception, pre-questions), slides 1–6, Summary; Lab and Experiments tabs */
let current = 0, page = 'lec';
/** The screens of the lecture tab in order. */
/** The lecture's screens: Start, the slides, then either one last slide holding the summary and the exit ticket
    (LECTURE.endSlide) or separate Exit ticket and Summary screens. */
function screens() {
  const tail = LECTURE.endSlide ? [{ kind: 'end' }] : [{ kind: 'exit' }, { kind: 'summary' }];
  return [{ kind: 'start' }].concat(LECTURE.slides.map(function (s) { return { kind: 'slide', s: s }; }), tail);
}
/** Number of slides as the student counts them (the end slide counts). */
function slideCount() { return LECTURE.slides.length + (LECTURE.endSlide ? 1 : 0); }

/** A stage whose layers go into group g (so a whole drawing can be shown or hidden at once). */
function subStage(st, g) { return Object.assign({}, st, { part: function (keep) { return svgEl('g', { 'class': 'part' + (keep ? ' keep' : '') }, g); } }); }

/** Stage handed to a screen's builders: the drawing, strip, board and helpers. */
function makeStage() {
  const svg = document.getElementById('fig');
  return {
    svg: svg,
    /** A drawing layer; keep = persistent context that cues never dim. */
    part: function (keep) { return svgEl('g', { 'class': 'part' + (keep ? ' keep' : '') }, svg); },
    viewBox: function (w, hgt) { svg.setAttribute('viewBox', '0 0 ' + w + ' ' + hgt); },
    caption: function (t) { const c = document.getElementById('figcap'); clear(c); c.appendChild(rich(t)); },
    strip: function (node) { document.getElementById('strip').appendChild(node.el || node); return node; },
    panel: function () { svg.setAttribute('hidden', ''); const p = document.getElementById('panel'); p.hidden = false; return p; },
    animate: animate, tween: tween, motionOK: motionOK, stillMode: stillMode
  };
}

/** Reset every zone before a screen is drawn. */
function resetZones() {
  stopAudio(true); narrStatus(''); markWait(null); ringCue(0);
  anim.fns = []; if (anim.raf) { cancelAnimationFrame(anim.raf); anim.raf = 0; }
  cueTargets = {};
  ['board', 'strip', 'noteText', 'cueBtns', 'figcap'].forEach(function (id) { clear(document.getElementById(id)); });
  const svg = document.getElementById('fig'); clear(svg); svg.removeAttribute('hidden'); svg.setAttribute('viewBox', '0 0 700 320');
  const p = document.getElementById('panel'); clear(p); p.hidden = true;
  beat = 0;
}

/** Show the narration notes (captions) of a screen with their cue buttons. */
function renderNotes(scr) {
  const box = document.getElementById('noteText'), cb = document.getElementById('cueBtns');
  document.getElementById('narr').hidden = !scr.notes.length;
  scr.cueOf = [];
  scr.notes.forEach(function (seg, j) {
    const mark = CUE_MARKS.indexOf(seg.charAt(0));
    scr.cueOf.push(mark >= 0 ? mark + 1 : 0);
    const p = h('p');
    if (mark >= 0) { p.appendChild(h('span', { 'class': 'mark' }, [seg.charAt(0)])); p.appendChild(rich(seg.slice(1).trim())); cb.appendChild(h('button', { type: 'button', 'class': 'cueBtn', 'data-seg': j, 'aria-pressed': 'false', 'aria-label': 'Watch cue ' + (mark + 1) + ': show it on the stage', onclick: function () { jumpCue(j); } }, [seg.charAt(0)])); }
    else p.appendChild(rich(seg));
    box.appendChild(p);
  });
}

/** Render lecture screen k. */
function render(k) {
  const list = screens(), sc = list[k];
  current = k; page = 'lec';
  resetZones();
  document.getElementById('nav').hidden = false;
  document.getElementById('pos').textContent = sc.kind === 'start' ? 'Start' : sc.kind === 'summary' ? 'Summary' : sc.kind === 'exit' ? 'Exit ticket' : 'Slide ' + k + ' of ' + slideCount();
  document.getElementById('prev').disabled = k === 0;
  document.getElementById('next').disabled = k === list.length - 1;
  screen = { notes: NOTES[k] || [], clips: CLIPS[k] || [], waits: {}, items: [], onBeat: null, cueOf: [] };
  renderNotes(screen);
  const st = makeStage(), board = document.getElementById('board');
  if (sc.kind === 'start') renderStart(st, board);
  else if (sc.kind === 'summary') renderSummary(st, board);
  else if (sc.kind === 'exit') renderExit(st, board);
  else if (sc.kind === 'end') renderEnd(st, board);
  else {
    const s = sc.s;
    board.appendChild(h('h2', {}, [s.title]));
    if (s.from) board.appendChild(h('p', { 'class': 'from' }, [s.from]));
    screen.waits = s.waits || {};
    const B = makeBoard(board, screen);
    const view = s.build(st, B) || {};
    cueTargets = view.cues || {};
    screen.onBeat = view.beat || null;
        if (s.step) board.appendChild(h('p', { 'class': 'stud' }, [s.step]));
    if (s.handoff) board.appendChild(h('p', { 'class': 'handoff' }, [s.handoff]));
  }
  setBeat(0, null);
  fitBoard();
  syncLoop();
}

/** Set the board text size: index into BOARD_SIZES. */
function setBoardSize(k) { BOARD_SIZES.forEach(function (c) { if (c) document.body.classList.remove(c); }); if (BOARD_SIZES[k]) document.body.classList.add(BOARD_SIZES[k]); boardSize = k; }

/** Does the board's content fit its zone? */
function boardFits() { const b = document.getElementById('board'); return b.scrollHeight <= b.clientHeight + 1; }

/** Content added after the screen opened (an answer, a revealed box) that would not fit steps the board text down a size. */
function keepBoardFit() { while (!boardFits() && boardSize < BOARD_SIZES.length - 1) setBoardSize(boardSize + 1); }

/** Board text size: the largest size at which the screen's board fits with every item revealed, chosen once per screen so it does not change mid-slide. */
function fitBoard() {
  const hid = [...document.getElementById('board').querySelectorAll('.hide')];
  hid.forEach(function (e) { e.classList.remove('hide'); });
  let k = 0; setBoardSize(k);
  while (!boardFits() && k < BOARD_SIZES.length - 1) setBoardSize(++k);
  hid.forEach(function (e) { e.classList.add('hide'); });
}

/** Objective text (an objective is a string or {t, slides}). */
function objText(o) { return typeof o === 'string' ? o : o.t; }

/** Start screen: the objectives (L-1) with the slide that teaches each, the mistake to watch for and the pre-questions
    fill the main panel; the board explains how the lecture works, with small animated demonstrations. */
function renderStart(st, board) {
  const p = st.panel(), S = LECTURE.start;
  p.appendChild(h('h3', { 'class': 'startHead', text: 'By the end of this lecture you will be able to' }));
  p.appendChild(h('ol', { 'class': 'objList' }, S.objectives.map(function (o) {
    return h('li', {}, [rich(objText(o)), o.slides ? h('span', { 'class': 'objWhere' }, [' (' + o.slides + ')']) : null]);
  })));
  p.appendChild(h('p', { 'class': 'mis' }, ['The mistake to watch for: ' + S.misconception]));
  p.appendChild(h('h3', { 'class': 'preHead', text: 'Before you start' }));
  p.appendChild(h('p', { 'class': 'preNote' }, ['Answer these in a sentence or a number. Nobody sees them; you will meet each one again in the lecture.']));
  p.appendChild(h('div', { 'class': 'preGrid' }, S.pre.map(function (q, k) {
    if (!preAnswers[k]) preAnswers[k] = { q: q.q, value: '' };
    const ta = h('textarea', { 'aria-label': 'Your answer to pre-question ' + (k + 1) });
    ta.value = preAnswers[k].value;
    ta.addEventListener('input', function () { preAnswers[k].value = ta.value; });
    return h('div', { 'class': 'box pre' }, [h('h4', { text: 'Question ' + (k + 1) }), h('p', {}, [q.q]), ta, h('p', { 'class': 'where' }, [q.where])]);
  })));
  if (S.model) st.caption(S.model);
  board.appendChild(h('h2', {}, ['How this lecture works']));
  howDemos(board, S.how);
  board.appendChild(h('p', { 'class': 'handoff' }, [S.handoff]));
}

/** "How this lecture works": each point with a small demonstration that moves (cue chips lighting in turn, a waiting
    question box, dots at two currents). The demos run on the shell's animation loop, so Pause motion and the
    reduced-motion setting stop them. how = {listen, wait, dots, tabs} (strings). */
function howDemos(board, how) {
  const chips = ['①', '②', '③'].map(function (c) { return h('span', { 'class': 'demoChip' }, [c]); });
  const listen = h('div', { 'class': 'howRow' }, [h('div', { 'class': 'demo', 'aria-hidden': 'true' }, [h('span', { 'class': 'demoBtn' }, ['▶ Listen'])].concat(chips)), h('p', {}, [how.listen])]);
  const qbox = h('div', { 'class': 'demo demoQ', 'aria-hidden': 'true' }, [h('span', {}, ['?'])]);
  const wait = h('div', { 'class': 'howRow' }, [qbox, h('p', {}, [how.wait])]);
  const NS = 'http://www.w3.org/2000/svg', W = 150, H = 54;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'demo demoDots'); svg.setAttribute('aria-hidden', 'true');
  const flow = flowLayer(svgEl('g', {}, svg));
  HOW_DEMO_I.forEach(function (i, k) {
    const y = 14 + 26 * k;
    symWire(svg, [[6, y], [W - 34, y]]);
    svgText(svg, W - 4, y + 4, i + ' A', 'small', 'end');
  });
  flow.set(HOW_DEMO_I.map(function (i, k) { const y = 14 + 26 * k; return { key: 'd' + k, pts: [[6, y], [W - 34, y]], colors: '#1d4ed8', i: i }; }));
  svg.appendChild(flow.el);
  const dots = h('div', { 'class': 'howRow' }, [svg, h('p', {}, [how.dots])]);
  board.appendChild(listen); board.appendChild(wait); board.appendChild(dots);
  if (how.tabs) board.appendChild(h('div', { 'class': 'howRow' }, [h('div', { 'class': 'demo', 'aria-hidden': 'true' }, [h('span', { 'class': 'demoBtn' }, ['Lab']), h('span', { 'class': 'demoBtn' }, ['Experiments'])]), h('p', {}, [how.tabs])]));
  let t = 0;
  animate(function (dt) {
    t += dt;
    const k = Math.floor(t / HOW_CUE_S) % chips.length;
    chips.forEach(function (c, j) { c.classList.toggle('on', j === k); });
    qbox.style.outlineColor = 'rgba(194, 65, 12, ' + (0.35 + 0.65 * Math.abs(Math.sin(Math.PI * t / HOW_PULSE_S))).toFixed(2) + ')';
  });
}

/** Exit ticket screen (L-6): the questions fill the stage zone; the board says what they check. */
function renderExit(st, board) {
  const p = st.panel(), E = LECTURE.exit;
  exitTicket(p, E.questions);   /* the board's heading names the screen; the panel holds only the questions */
  board.appendChild(h('h2', {}, ['Exit ticket']));
  board.appendChild(h('p', {}, [E.text]));
  /* each question may say what it checks (q.checks); otherwise the board lists the objectives */
  const checks = E.questions.every(function (q) { return q.checks; });
  board.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'What it checks' }), h(checks ? 'ol' : 'ul', { 'class': 'steps' }, checks
    ? E.questions.map(function (q) { return h('li', {}, [rich(q.checks)]); })
    : LECTURE.start.objectives.map(function (o) { return h('li', {}, [rich(objText(o))]); }))]));
  board.appendChild(h('p', { 'class': 'stud' }, ['Answer all the questions, press Check my answers, then copy or save your answers if your instructor asks for them. Nothing is sent anywhere.']));
  board.appendChild(h('p', { 'class': 'handoff' }, [E.handoff]));
}

/** Summary: each equation beside the slide that demonstrated it (L-7), feedback link (L-8), next lecture. */
function renderSummary(st, board) {
  const p = st.panel(), S = LECTURE.summary;
  const rows = [];
  S.equations.forEach(function (e) {
    rows.push(h('span', {}, [e.label]));
    rows.push(h('div', {}, [eq(e.m)]));
    rows.push(h('button', { type: 'button', 'class': 'btn small', onclick: function () { render(e.slide); } }, ['shown on slide ' + e.slide]));
  });
  p.appendChild(h('h3', { text: 'Equations used in this lecture' }));
  p.appendChild(h('div', { 'class': 'eqList' }, rows));
  board.appendChild(h('h2', {}, ['Summary']));
  board.appendChild(h('p', {}, [S.text]));
  if (preAnswers.some(function (a) { return a.value; })) {
    board.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Your answers before the lecture' })].concat(preAnswers.map(function (a, k) { return h('p', {}, [(k + 1) + '. ' + (a.value || '(no answer)')]); }))));
  }
  board.appendChild(h('div', { 'class': 'box links' }, [h('h4', { text: 'Next lecture' }), h('p', {}, [S.next])]));
  board.appendChild(h('div', { 'class': 'box links' }, [h('h4', { text: 'Tell us how this lecture worked' }),
    SURVEY_URL ? h('a', { href: SURVEY_URL, rel: 'noopener' }, ['Open the anonymous lecture survey']) : h('p', {}, ['The anonymous course survey link appears here when the survey opens.'])]));
}

/** End slide: the exit ticket fills the stage zone; the board gives the summary (each point with the slide that showed
    it), the student's pre-lecture answers, the next lecture and the survey. */
function renderEnd(st, board) {
  const p = st.panel(), E = LECTURE.exit, S = LECTURE.summary;
  p.appendChild(h('p', { 'class': 'exitIntro' }, [E.text]));
  exitTicket(p, E.questions);
  board.appendChild(h('h2', {}, [S.title || 'Summary']));
  board.appendChild(h('ol', { 'class': 'steps sumList' }, S.points.map(function (pt) {
    return h('li', {}, [rich(pt.t), pt.m ? h('span', {}, [' ', eq(pt.m)]) : null, ' ',
      h('button', { type: 'button', 'class': 'btn small', 'aria-label': 'Go back to slide ' + pt.slide, onclick: function () { render(pt.slide); } }, ['slide ' + pt.slide])]);
  })));
  if (preAnswers.some(function (a) { return a.value; })) {
    board.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Your answers before the lecture' })].concat(preAnswers.map(function (a, k) { return h('p', {}, [(k + 1) + '. ' + (a.value || '(no answer)')]); }))));
  }
  board.appendChild(h('p', { 'class': 'links' }, [SURVEY_URL ? h('a', { href: SURVEY_URL, rel: 'noopener' }, ['Open the anonymous lecture survey']) : 'The anonymous course survey link appears here when the survey opens.']));
  board.appendChild(h('p', { 'class': 'handoff' }, [S.next]));
}

/** Lab or Experiments tab: the same live model, explored freely (no narration). */
function renderTab(which) {
  page = which;
  resetZones();
  document.getElementById('nav').hidden = true;
  screen = { notes: [], clips: [], waits: {}, items: [], onBeat: null, cueOf: [] };
  renderNotes(screen);
  const st = makeStage(), board = document.getElementById('board');
  const B = makeBoard(board, screen);
  const view = (which === 'lab' ? LECTURE.lab : LECTURE.experiments)(st, B) || {};
  cueTargets = view.cues || {};
  fitBoard();
  syncLoop();
}

/** Switch tabs. */
function showPage(which) {
  document.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.page === which)); });
  if (which === 'lec') render(current); else renderTab(which);
}

/* ═══ THEME ═══ opens light; a student's choice of dark is remembered in this browser (only THEME_KEY is touched) */
/** Apply the theme ('light' or 'dark') and show it on the switch. */
function applyTheme(t) {
  const dark = t === 'dark';
  document.body.classList.toggle('dark', dark);
  const b = document.getElementById('theme');
  b.setAttribute('aria-pressed', String(dark));
  b.textContent = dark ? 'Light theme' : 'Dark theme';
}
/** The remembered theme, or 'light' (storage may be refused, e.g. in a private window: then light, not remembered). */
function storedTheme() { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } }
/** Switch between light and dark and remember the choice. */
function toggleTheme() {
  const t = document.body.classList.contains('dark') ? 'light' : 'dark';
  applyTheme(t);
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { narrStatus('This browser would not save the theme choice; it applies until the page is closed.', true); }
}

/* ═══ BOOT ═══ */
/** Wire the page controls and show the start screen. */
function startLecture() {
  document.getElementById('prev').addEventListener('click', function () { if (current > 0) render(current - 1); });
  document.getElementById('next').addEventListener('click', function () { if (current < screens().length - 1) render(current + 1); });
  document.getElementById('listen').addEventListener('click', toggleListen);
  document.getElementById('step').addEventListener('click', stepBeat);
  document.getElementById('allText').addEventListener('click', toggleAllText);
  document.getElementById('theme').addEventListener('click', toggleTheme);
  applyTheme(storedTheme());
  document.getElementById('replay').addEventListener('click', function () { if (narr.voice) return; setBeat(beat, null); });
  document.getElementById('pause').addEventListener('click', function () { anim.paused = !anim.paused; syncLoop(); });
  document.querySelectorAll('.tab').forEach(function (t) { t.addEventListener('click', function () { showPage(t.dataset.page); }); });
  reducedMotion.addEventListener('change', function () { showPage(page); });
  window.addEventListener('resize', fitBoard);
  new MutationObserver(keepBoardFit).observe(document.getElementById('board'), { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  document.addEventListener('keydown', function (e) {
    if (page !== 'lec' || /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key === 'PageDown' && current < screens().length - 1) render(current + 1);
    if (e.key === 'PageUp' && current > 0) render(current - 1);
  });
  document.getElementById('model').textContent = LECTURE.modelNote || '';
  render(0);
}
