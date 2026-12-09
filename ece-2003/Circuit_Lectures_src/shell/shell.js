/* ═══ LECTURE SHELL ═══
   ECE 2003 Circuit Analysis Lectures — shared lecture shell v0.1.0 (Interactive Lecture Standard v1.0, T-7).
   A lecture supplies LECTURE = {id, title, slides: [...]}; the build supplies NOTES (speaker-note segments per slide,
   the same words as the narration, N-3) and CLIPS (one embedded mp3 data URI per segment, N-2).
   TOC: CONSTANTS · DOM HELPERS · MATHML · CONTROLS · NUMBER ENTRY · CUES · NARRATION · ANIMATION · CHECKS · SLIDE RENDER · BOOT
*/
/* ═══ CONSTANTS ═══ */
const SHELL_VERSION = '0.1.0';
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const CUE_MARKS = '①②③④⑤⑥';              /* a note segment that starts with one of these fires that watch cue */
const RING_PAD = 7;                       /* px around a ringed SVG target */
const DEFAULT_REL_TOL = 0.02;             /* Your-turn and exit-check tolerance: ±2 % of the answer */
const SURVEY_URL = '';                    /* course lecture survey (L-8); empty until the ECE 2003 survey opens */
const NUMBER_RE = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;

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
  (kids || []).forEach(function (c) { el.appendChild(typeof c === 'string' ? rich(c) : c); });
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

/* ═══ MATHML ═══ equations are MathML (T-4), built node by node */
/** One MathML element with children (strings become text). */
function mm(tag, kids, attrs) {
  const el = document.createElementNS(MATHML_NS, tag);
  Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
  (kids || []).forEach(function (c) { el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return el;
}
const M = {
  /** Block equation. */ math: function () { return mm('math', [mm('mrow', Array.prototype.slice.call(arguments))], { display: 'block' }); },
  /** Inline equation. */ inl: function () { return mm('math', [mm('mrow', Array.prototype.slice.call(arguments))]); },
  /** Identifier (italic variable). */ i: function (s) { return mm('mi', [s]); },
  /** Upright identifier (unit or name). */ u: function (s) { return mm('mi', [s], { mathvariant: 'normal' }); },
  /** Number. */ n: function (s) { return mm('mn', [s]); },
  /** Operator. */ o: function (s) { return mm('mo', [s]); },
  /** Text run. */ t: function (s) { return mm('mtext', [s]); },
  /** Row of nodes. */ row: function () { return mm('mrow', Array.prototype.slice.call(arguments)); },
  /** Fraction a/b. */ frac: function (a, b) { return mm('mfrac', [a, b]); },
  /** Subscript. */ sub: function (a, b) { return mm('msub', [a, b]); },
  /** Superscript. */ sup: function (a, b) { return mm('msup', [a, b]); },
  /** Coloured run: cls is one of v-volt, v-curr, v-pabs, v-pdel. */ c: function (cls, node) { const r = mm('mrow', [node]); r.setAttribute('class', cls); return r; },
  /** Symbol with a subscript, e.g. M.s('v', 'ab'). */ s: function (a, b) { return mm('msub', [mm('mi', [a]), mm('mi', [b], b.length > 1 || /[0-9]/.test(b) ? { mathvariant: 'normal' } : {})]); }
};

/* ═══ CONTROLS ═══ every control is labelled with the name the schematic uses (S-7) */
/** Slider: o = {label, aria, min, max, step, value, show(v), onInput(v)}. */
function slider(o) {
  const val = h('span', { 'class': 'val' });
  const inp = h('input', { type: 'range', min: o.min, max: o.max, step: o.step, value: o.value, 'aria-label': o.aria });
  const lab = h('label', {}, [o.label]);
  const wrap = h('div', { 'class': 'ctl' }, [lab, val, inp]);
  /** Show the value beside the label and in the accessible value text. */
  function paint() { const t = o.show(Number(inp.value)); val.textContent = t; inp.setAttribute('aria-valuetext', t); }
  inp.addEventListener('input', function () { paint(); o.onInput(Number(inp.value)); });
  paint();
  return { el: wrap, get: function () { return Number(inp.value); }, set: function (v) { inp.value = v; paint(); o.onInput(Number(inp.value)); } };
}

/** Segmented choice: o = {label, options: [{value, label}], value, onChange(v)}. */
function segmented(o) {
  let cur = o.value;
  const btns = o.options.map(function (op) {
    return h('button', { type: 'button', 'class': 'btn', 'aria-pressed': String(op.value === cur), onclick: function () { set(op.value); } }, [op.label]);
  });
  /** Select one option and report it. */
  function set(v) { cur = v; btns.forEach(function (b, k) { b.setAttribute('aria-pressed', String(o.options[k].value === v)); }); o.onChange(v); }
  const el = h('div', { 'class': 'ctl' }, [h('label', {}, [o.label]), h('span'), h('div', { 'class': 'seg', role: 'group', 'aria-label': o.aria || o.label }, btns)]);
  return { el: el, get: function () { return cur; }, set: set };
}

/** Readout row: label on the left, value on the right; cls picks the colour meaning. */
function readout(label, cls) {
  const v = h('span', { 'class': 'v ' + (cls || '') });
  const el = h('div', { 'class': 'ro' }, [h('span', { 'class': 'k' }, [label]), v]);
  return { el: el, set: function (text, warn) { v.textContent = text; v.classList.toggle('warn', !!warn); } };
}

/* ═══ NUMBER ENTRY ═══ validated before it is used (Testing v2.0 §6 layer 4) */
/** Parse a typed number; returns {ok, x} or {ok:false, msg} naming the problem. */
function parseNumber(raw, unit) {
  const s = String(raw).trim().replace(/−/g, '-').replace(/\s+/g, '');
  if (!s) return { ok: false, msg: 'Type a number first.' };
  if (!NUMBER_RE.test(s)) return { ok: false, msg: 'Type only the number in ' + unit + ' (for example 2.5); leave out the unit and any letters.' };
  return { ok: true, x: Number(s) };
}

/** Grade x against q = {answer, tol, errors: [{value, msg}]}: {good, msg}. */
function grade(x, q) {
  const tol = q.tol || DEFAULT_REL_TOL;
  const near = function (a, b) { return Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-9); };
  if (near(x, q.answer)) return { good: true, msg: q.right };
  const hit = (q.errors || []).find(function (e) { return near(x, e.value); });
  return { good: false, msg: hit ? hit.msg : q.wrong };
}

/* ═══ CUES ═══ watch cues ring their target and dim the rest; parts with class keep never dim (S-4) */
let cueTargets = {};
/** Ring the targets of cue k (1-based) and dim other figure parts; k = 0 clears. */
function ringCue(k) {
  const svg = document.getElementById('fig');
  svg.querySelectorAll('.ringRect').forEach(function (r) { r.remove(); });
  document.querySelectorAll('.ringHtml').forEach(function (e) { e.classList.remove('ringHtml'); });
  svg.querySelectorAll('.part').forEach(function (p) { p.classList.remove('dimmed'); });
  const targets = k ? (cueTargets[k] || []) : [];
  if (!targets.length) return;
  const svgTargets = targets.filter(function (t) { return t instanceof SVGGraphicsElement; });
  targets.filter(function (t) { return !(t instanceof SVGGraphicsElement); }).forEach(function (t) { t.classList.add('ringHtml'); });
  if (svgTargets.length) {
    svg.querySelectorAll('.part').forEach(function (p) {
      if (p.classList.contains('keep')) return;
      if (!svgTargets.some(function (t) { return p === t || p.contains(t) || t.contains(p); })) p.classList.add('dimmed');
    });
    svgTargets.forEach(function (t) {
      const b = t.getBBox();
      svgEl('rect', { x: b.x - RING_PAD, y: b.y - RING_PAD, width: b.width + 2 * RING_PAD, height: b.height + 2 * RING_PAD, rx: 8, 'class': 'ringRect' }, svg);
    });
  }
}

/* ═══ NARRATION ═══ per slide, started by the student, never autoplay; no device speech (N-1, N-2, T-8) */
const narr = { audio: null, seg: -1, slide: -1 };
/** Stop any narration and reset the Listen button. */
function stopNarration(msg) {
  if (narr.audio) { narr.audio.pause(); narr.audio = null; }
  narr.seg = -1;
  document.getElementById('listen').textContent = '▶ Listen';
  document.querySelectorAll('#noteText p').forEach(function (p) { p.classList.remove('seg-on'); });
  const st = document.getElementById('narrStatus');
  st.textContent = msg || ''; st.classList.toggle('warn', !!msg && msg.indexOf('missing') >= 0);
}
/** Play segment k of the current slide, then the next; each segment's cue fires when its clip starts (N-5). */
function playSegment(k) {
  const clips = CLIPS[narr.slide] || [], notes = NOTES[narr.slide] || [];
  if (k >= clips.length) { stopNarration('Finished.'); ringCue(0); return; }
  narr.seg = k;
  document.querySelectorAll('#noteText p').forEach(function (p, j) { p.classList.toggle('seg-on', j === k); });
  const mark = CUE_MARKS.indexOf(notes[k].charAt(0));
  ringCue(mark >= 0 ? mark + 1 : 0);
  const a = new Audio(clips[k]);
  narr.audio = a;
  a.addEventListener('ended', function () { if (narr.audio === a) playSegment(k + 1); });
  a.addEventListener('error', function () { if (narr.audio === a) stopNarration('The narration clip could not be played in this browser. The notes above are the same words.'); });
  a.play().catch(function () { if (narr.audio === a) stopNarration('This browser blocked sound. The notes above are the same words.'); });
}
/** Listen button: start the slide's narration, or stop it. */
function toggleNarration(slideIndex) {
  if (narr.audio) { stopNarration('Stopped.'); ringCue(0); return; }
  const clips = CLIPS[slideIndex] || [];
  if (!clips.length || clips.some(function (c) { return typeof c !== 'string' || c.indexOf('data:audio/mpeg;base64,') !== 0; })) {
    stopNarration('A narration clip is missing for this slide, so nothing will play. The notes above are the full narration.');
    return;
  }
  narr.slide = slideIndex;
  document.getElementById('listen').textContent = '■ Stop';
  document.getElementById('narrStatus').textContent = 'Playing…';
  playSegment(0);
}

/* ═══ ANIMATION ═══ one requestAnimationFrame loop; a pause control; respects prefers-reduced-motion (V-5) */
const anim = { fns: [], paused: false, raf: 0, last: 0 };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
/** Is motion allowed right now? */
function motionOK() { return !reducedMotion.matches && !anim.paused; }
/** One frame: advance every registered animation by the elapsed time (s). */
function frame(ms) {
  const dt = anim.last ? Math.min((ms - anim.last) / 1000, 0.1) : 0;
  anim.last = ms;
  anim.fns.forEach(function (f) { f(dt); });
  anim.raf = motionOK() && anim.fns.length ? requestAnimationFrame(frame) : 0;
}
/** Start or stop the loop to match the current state. */
function syncLoop() {
  if (motionOK() && anim.fns.length && !anim.raf) { anim.last = 0; anim.raf = requestAnimationFrame(frame); }
  if (!motionOK() && anim.raf) { cancelAnimationFrame(anim.raf); anim.raf = 0; }
  const b = document.getElementById('pause');
  b.hidden = !anim.fns.length;
  b.textContent = reducedMotion.matches ? 'Motion off (system setting)' : anim.paused ? 'Play motion' : 'Pause motion';
  b.disabled = reducedMotion.matches;
  b.setAttribute('aria-pressed', String(anim.paused));
}
/** Register a per-frame function f(dt) for the current slide; it is drawn once at dt = 0 when motion is off. */
function animate(f) { anim.fns.push(f); f(0); syncLoop(); }

/* ═══ CHECKS ═══ predict-then-show (L-4), your turn (L-5), exit check (L-6) */
/** Predict box: choose, then Show me runs the slide's demo and says whether the prediction held. */
function predictBox(p, demo) {
  let pick = -1;
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const show = h('button', { type: 'button', 'class': 'btn primary', disabled: true, onclick: function () {
    demo();
    const good = pick === p.correct;
    fb.className = 'fb ' + (good ? 'good' : 'bad');
    clear(fb); fb.appendChild(rich((good ? 'Your prediction holds. ' : 'Not this time. ') + p.explain));
  } }, ['Show me']);
  const btns = p.options.map(function (op, k) {
    return h('button', { type: 'button', 'class': 'btn', 'aria-pressed': 'false', onclick: function () {
      pick = k; btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); }); show.disabled = false;
    } }, [op]);
  });
  return h('div', { 'class': 'box' }, [h('h4', { text: 'Predict first' }), h('p', {}, [p.q]), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Your prediction' }, btns.concat([show])), fb]);
}

/** Number-entry question (Your turn or exit check): returns {el, check()} where check() grades and shows feedback. */
function numberQuestion(q, withButton) {
  const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Answer in ' + q.unit });
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const sol = h('p', { 'class': 'fb', hidden: true }, [q.solution || '']);
  /** Grade the typed value; a refused entry changes nothing else. */
  function check() {
    const r = parseNumber(inp.value, q.unit);
    clear(fb);
    if (!r.ok) { fb.className = 'fb bad'; fb.appendChild(rich(r.msg)); return false; }
    const g = grade(r.x, q);
    fb.className = 'fb ' + (g.good ? 'good' : 'bad');
    fb.appendChild(rich(g.msg));
    if (!g.good && q.solution) solBtn.hidden = false;
    return g.good;
  }
  const solBtn = h('button', { type: 'button', 'class': 'btn', hidden: true, onclick: function () { sol.hidden = false; solBtn.hidden = true; } }, ['Show the working']);
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
  const row = h('div', { 'class': 'answerRow' }, [inp, h('span', {}, [q.unit])]);
  if (withButton) row.appendChild(h('button', { type: 'button', 'class': 'btn primary', onclick: check }, ['Check']));
  row.appendChild(solBtn);
  return { el: h('div', {}, [h('p', {}, [q.q]), row, fb, sol]), check: check };
}

/** Multiple-choice question for the exit check: returns {el, check()}. */
function choiceQuestion(q) {
  let pick = -1;
  const fb = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  const btns = q.options.map(function (op, k) {
    return h('button', { type: 'button', 'class': 'btn', 'aria-pressed': 'false', onclick: function () {
      pick = k; btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
    } }, [op]);
  });
  /** Grade the chosen option and explain. */
  function check() {
    clear(fb);
    if (pick < 0) { fb.className = 'fb bad'; fb.appendChild(rich('Choose an answer first.')); return false; }
    const good = pick === q.correct;
    fb.className = 'fb ' + (good ? 'good' : 'bad');
    fb.appendChild(rich(good ? q.right : q.wrong));
    return good;
  }
  return { el: h('div', {}, [h('p', {}, [q.q]), h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Answer choices' }, btns), fb]), check: check };
}

/* ═══ SLIDE RENDER ═══ */
let current = 0;
/** Stage handed to a slide's build(): the figure, the side panel and helpers. */
function makeStage() {
  const svg = document.getElementById('fig');
  return {
    svg: svg,
    side: document.getElementById('side'),
    /** A figure layer; keep = persistent context that cues never dim. */
    part: function (keep) { return svgEl('g', { 'class': 'part' + (keep ? ' keep' : '') }, svg); },
    caption: function (t) { const c = document.getElementById('figcap'); clear(c); c.appendChild(rich(t)); },
    add: function (node) { document.getElementById('side').appendChild(node.el || node); return node; },
    eq: function () { const b = h('div', { 'class': 'eqbox', 'aria-live': 'polite' }); document.getElementById('side').appendChild(b); return b; },
    animate: animate,
    motionOK: motionOK
  };
}

/** Show the speaker notes of slide k with their watch-cue buttons. */
function renderNotes(k) {
  const box = document.getElementById('noteText');
  clear(box);
  (NOTES[k] || []).forEach(function (seg) {
    const mark = CUE_MARKS.indexOf(seg.charAt(0));
    const p = h('p');
    if (mark >= 0) {
      p.appendChild(h('button', { type: 'button', 'class': 'cueBtn', 'aria-label': 'Watch cue ' + (mark + 1) + ': ring it on the figure', onclick: function () { ringCue(mark + 1); } }, [seg.charAt(0)]));
      p.appendChild(rich(seg.slice(1).trim()));
    } else p.appendChild(rich(seg));
    box.appendChild(p);
  });
}

/** Replace the figure with a plain panel (exit check, summary); 'wide' also hides the side panel. */
function panelMode(on) {
  const fig = document.getElementById('fig'), card = document.getElementById('figCard');
  fig.style.display = on ? 'none' : '';
  document.getElementById('stageWrap').classList.toggle('wide', on === 'wide');
  document.getElementById('side').hidden = on === 'wide';
  card.classList.toggle('panelOn', !!on);
  const old = document.getElementById('panel'); if (old) old.remove();
  if (!on) return null;
  const p = h('div', { id: 'panel' });
  card.appendChild(p);
  return p;
}

/** Render slide k of the lecture. */
function render(k) {
  const L = LECTURE, s = L.slides[k];
  current = k;
  stopNarration(); ringCue(0);
  anim.fns = []; syncLoop();
  cueTargets = {};
  ['text', 'side'].forEach(function (id) { clear(document.getElementById(id)); });
  clear(document.getElementById('fig'));
  document.getElementById('figcap').textContent = '';
  document.getElementById('pos').textContent = 'Slide ' + (k + 1) + ' of ' + L.slides.length;
  document.getElementById('prev').disabled = k === 0;
  document.getElementById('next').disabled = k === L.slides.length - 1;
  const text = document.getElementById('text');
  const panel = panelMode(s.kind === 'exit' ? 'wide' : s.kind === 'summary');
  const st = makeStage();
  let built = {};
  if (s.kind === 'opening') {
    text.appendChild(h('p', { 'class': 'kicker', text: 'Lecture ' + L.id }));
    text.appendChild(h('h2', {}, [s.title]));
    text.appendChild(h('p', {}, ['By the end of this lecture you will be able to:']));
    text.appendChild(h('ul', {}, s.objectives.map(function (o) { return h('li', {}, [o]); })));
    text.appendChild(h('p', { 'class': 'mis' }, ['A common mistake: ' + s.misconception]));
  } else {
    text.appendChild(h('h2', {}, [s.title]));
  }
  (s.text || []).forEach(function (t) { text.appendChild(h('p', {}, [t])); });
  if (s.build) built = s.build(st) || {};
  cueTargets = built.cues || {};
  if (s.predict) text.appendChild(predictBox(s.predict, built.demo));
  if (s.yourTurn) text.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Your turn' }), numberQuestion(s.yourTurn, true).el]));
  if (s.kind === 'exit') renderExit(s, panel);
  if (s.kind === 'summary') renderSummary(s, panel);
  renderNotes(k);
}

/** Exit check: the questions sit in the figure area, one button checks them all (L-6). */
function renderExit(s, panel) {
  const qs = s.questions.map(function (q) { return q.type === 'num' ? numberQuestion(q, false) : choiceQuestion(q); });
  const score = h('p', { 'class': 'fb', 'aria-live': 'polite' });
  panel.appendChild(h('div', {}, qs.map(function (q, k) { return h('div', { 'class': 'exitQ box' }, [h('h4', { text: 'Question ' + (k + 1) }), q.el]); })));
  panel.appendChild(h('div', { 'class': 'answerRow' }, [h('button', { type: 'button', 'class': 'btn primary', onclick: function () {
    const n = qs.reduce(function (a, q) { return a + (q.check() ? 1 : 0); }, 0);
    score.textContent = n + ' of ' + qs.length + ' correct.' + (n === qs.length ? ' You have met the objectives of this lecture.' : ' Look again at the slide each explanation names, then try again.');
  } }, ['Check my answers']), score]));
}

/** Summary: each equation beside the slide that demonstrated it (L-7), feedback link (L-8), see-also and next links. */
function renderSummary(s, panel) {
  const rows = [];
  s.equations.forEach(function (e) {
    rows.push(h('span', {}, [e.label]));
    rows.push(h('div', {}, [e.math()]));
    rows.push(h('button', { type: 'button', 'class': 'btn', onclick: function () { render(e.slide - 1); } }, ['shown on slide ' + e.slide]));
  });
  panel.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Equations used in this lecture' }), h('div', { 'class': 'eqList' }, rows)]));
  const side = document.getElementById('side');
  if (s.next) side.appendChild(h('div', { 'class': 'box links' }, [h('h4', { text: 'Next lecture' }), h('a', { href: s.next.file }, [s.next.title])]));
  else if (s.nextNote) side.appendChild(h('div', { 'class': 'box' }, [h('h4', { text: 'Next lecture' }), h('p', {}, [s.nextNote])]));
  if (s.seeAlso && s.seeAlso.length) side.appendChild(h('div', { 'class': 'box links' }, [h('h4', { text: 'See also' })].concat(s.seeAlso.map(function (a) { return h('p', {}, [h('a', { href: a.file }, [a.title])]); }))));
  side.appendChild(h('div', { 'class': 'box links' }, [h('h4', { text: 'Tell us how this lecture worked' }),
    SURVEY_URL ? h('a', { href: SURVEY_URL, rel: 'noopener' }, ['Open the anonymous lecture survey']) : h('p', {}, ['The anonymous course survey link appears here when the survey opens.'])]));
}

/* ═══ BOOT ═══ */
/** Wire the page controls and show the first slide. */
function startLecture() {
  document.getElementById('prev').addEventListener('click', function () { if (current > 0) render(current - 1); });
  document.getElementById('next').addEventListener('click', function () { if (current < LECTURE.slides.length - 1) render(current + 1); });
  document.getElementById('listen').addEventListener('click', function () { toggleNarration(current); });
  document.getElementById('pause').addEventListener('click', function () { anim.paused = !anim.paused; syncLoop(); });
  reducedMotion.addEventListener('change', syncLoop);
  document.addEventListener('keydown', function (e) {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if (e.key === 'PageDown' && current < LECTURE.slides.length - 1) render(current + 1);
    if (e.key === 'PageUp' && current > 0) render(current - 1);
  });
  render(0);
}
