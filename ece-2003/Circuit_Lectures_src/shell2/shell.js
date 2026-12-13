/* ═══ LECTURE SHELL v0.2 ═══
   ECE 2003 Circuit Analysis Lectures — lecture shell v0.2.0 (Interactive Lecture Standard v1.0, T-7). Used by C3a and C3b
   only until the principal approves the C3 pilot; C1–C7 keep shell v0.1.0 (shell/).
   New in v0.2: fixed zones (stage, readout strip, narration, board, student step, hand-off; circuits rule 17); one live
   model per stage that narration drives and the student can grab (rule 27); narration that stops and waits at decision
   points, with branch clips for common wrong answers; goal mode; derivation steppers; watch cues ①②③ with "Show me
   again"; Lecture / Lab / Experiments pages; pre-questions and an exit ticket the student can copy or save (nothing is
   sent anywhere and nothing is collected).
   A lecture supplies LECTURE = {id, title, slides, lab, exp}; the build supplies NOTES (speaker-note segments per slide,
   the narration words, N-3), CLIPS (one mp3 data URI per segment, N-2), BRANCHES and BCLIPS (wrong-answer clips).
   TOC: CONSTANTS · DOM HELPERS · MATHML · CONTROLS · NUMBER ENTRY · ANIMATION · QUESTIONS · EXPORT · STAGE API ·
        OPENING AND SUMMARY · NARRATION · SLIDE RENDER · PAGES · BOOT
*/
/* ═══ CONSTANTS ═══ */
const SHELL_VERSION = '0.2.0';
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const CUE_MARKS = '①②③④⑤⑥';              /* a note segment that starts with one of these begins that watch cue */
const SILENT_WPM = 150;                   /* words per minute used to time a segment when the voice is off */
const SILENT_MIN_S = 2.5;                 /* shortest timed segment with the voice off, s */
const DEFAULT_REL_TOL = 0.02;             /* number-entry tolerance: ±2 % of the answer */
const SURVEY_URL = '';                    /* course lecture survey (L-8); empty until the ECE 2003 survey opens */
const NUMBER_RE = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const MAX_FRAME_S = 0.1;                  /* longest time step one animation frame may take, s */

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
  (kids || []).forEach(function (c) { if (c !== null && c !== undefined) el.appendChild(typeof c === 'string' ? rich(c) : c); });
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

/** Set a node's content to rich text. */
function setRich(el, text) { clear(el); el.appendChild(rich(text)); }

/* ═══ MATHML ═══ equations are MathML (T-4), built node by node */
/** One MathML element with children (strings become text). */
function mm(tag, kids, attrs) {
  const el = document.createElementNS(MATHML_NS, tag);
  Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
  (kids || []).forEach(function (c) { el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
  return el;
}
const M = {
  /** Inline equation. */ inl: function () { return mm('math', [mm('mrow', Array.prototype.slice.call(arguments))]); },
  /** Identifier (italic variable). */ i: function (s) { return mm('mi', [s]); },
  /** Upright identifier (unit or name). */ u: function (s) { return mm('mi', [s], { mathvariant: 'normal' }); },
  /** Number. */ n: function (s) { return mm('mn', [s]); },
  /** Operator. */ o: function (s) { return mm('mo', [s]); },
  /** Text run. */ t: function (s) { return mm('mtext', [s]); },
  /** Row of nodes. */ row: function () { return mm('mrow', Array.prototype.slice.call(arguments)); },
  /** Fraction a/b. */ frac: function (a, b) { return mm('mfrac', [a, b]); },
  /** Subscript. */ sub: function (a, b) { return mm('msub', [a, b]); },
  /** Sum with limits under and over. */ sum: function (lo, hi) { return mm('munderover', [mm('mo', ['∑']), lo, hi]); },
  /** Coloured run (cls is a c* colour class). */ c: function (cls, node) { const r = mm('mrow', [node]); r.setAttribute('class', cls); return r; },
  /** Symbol with a subscript, e.g. M.s('i', 'r'); multi-letter or numeric subscripts upright. */
  s: function (a, b) { return mm('msub', [mm('mi', [a]), mm('mi', [b], b.length > 1 || /[0-9]/.test(b) ? { mathvariant: 'normal' } : {})]); },
  /** Space of the given width in em. */ sp: function (w) { return mm('mspace', [], { width: w + 'em' }); },
  /** Unit symbol after a number, with a thin space. */ unit: function (s) { return mm('mrow', [mm('mspace', [], { width: '0.22em' }), mm('mi', [s], { mathvariant: 'normal' })]); }
};

/* ═══ CONTROLS ═══ every control is labelled with the name the schematic uses (S-7) */
/** Slider: o = {label, aria, min, max, step, value, show(v), onInput(v)}; returns {el, get, set}. */
function slider(o) {
  const val = h('span', { 'class': 'val' });
  const inp = h('input', { type: 'range', min: o.min, max: o.max, step: o.step, value: o.value, 'aria-label': o.aria });
  /** Show the value beside the label and in the accessible value text. */
  function paint() { const t = o.show(Number(inp.value)); val.textContent = t; inp.setAttribute('aria-valuetext', t); }
  inp.addEventListener('input', function () { paint(); o.onInput(Number(inp.value)); });
  paint();
  return { el: h('div', { 'class': 'ctl' }, [h('label', {}, [o.label]), inp, val]), input: inp,
    get: function () { return Number(inp.value); },
    set: function (v) { inp.value = v; paint(); o.onInput(Number(inp.value)); },
    /** Show v on the control without reporting it (an animation drives the model itself). */ mirror: function (v) { inp.value = v; paint(); } };
}

/** Segmented choice: o = {label, options: [{value, label}], value, onChange(v)}; returns {el, get, set}. */
function segmented(o) {
  let cur = o.value;
  const btns = o.options.map(function (op) {
    return h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': String(op.value === cur), onclick: function () { set(op.value); } }, [op.label]);
  });
  /** Select one option and report it. */
  function set(v) { cur = v; btns.forEach(function (b, k) { b.setAttribute('aria-pressed', String(o.options[k].value === v)); }); o.onChange(v); }
  return { el: h('div', { 'class': 'ctl' }, [h('label', {}, [o.label]), h('span', { 'class': 'seg', role: 'group', 'aria-label': o.aria || o.label }, btns)]),
    get: function () { return cur; }, set: set };
}

/* ═══ NUMBER ENTRY ═══ validated before it is used (Testing v2.0 §6 layer 4) */
/** Parse a typed number; returns {ok, x} or {ok:false, msg} naming the problem. */
function parseNumber(raw, unit) {
  const s = String(raw).trim().replace(/−/g, '-').replace(/\s+/g, '');
  if (!s) return { ok: false, msg: 'Type a number first.' };
  if (!NUMBER_RE.test(s)) return { ok: false, msg: 'Type only the number in ' + unit + ' (for example −2.5); leave out the unit and any letters.' };
  return { ok: true, x: Number(s) };
}

/** Is x within the relative tolerance of target? */
function near(x, target, tol) { return Math.abs(x - target) <= (tol || DEFAULT_REL_TOL) * Math.max(Math.abs(target), 1e-9); }

/* ═══ ANIMATION ═══ one requestAnimationFrame loop; a pause control; respects prefers-reduced-motion (V-5) */
const anim = { fns: [], paused: false, raf: 0, last: 0, t: 0 };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
/** Is motion allowed right now? */
function motionOK() { return !reducedMotion.matches && !anim.paused; }
/** One frame: advance every registered animation by the elapsed time (s). */
function frame(ms) {
  const dt = anim.last ? Math.min((ms - anim.last) / 1000, MAX_FRAME_S) : 0;
  anim.last = ms; anim.t += dt;
  anim.fns.forEach(function (f) { f(dt, anim.t); });
  anim.raf = motionOK() && anim.fns.length ? requestAnimationFrame(frame) : 0;
}
/** Start or stop the loop to match the current state, and label the pause button. */
function syncLoop() {
  if (motionOK() && anim.fns.length && !anim.raf) { anim.last = 0; anim.raf = requestAnimationFrame(frame); }
  if (!motionOK() && anim.raf) { cancelAnimationFrame(anim.raf); anim.raf = 0; }
  const b = document.getElementById('pause');
  b.hidden = !anim.fns.length;
  b.textContent = reducedMotion.matches ? 'Motion off (system setting)' : anim.paused ? 'Play motion' : 'Pause motion';
  b.disabled = reducedMotion.matches;
  b.setAttribute('aria-pressed', String(anim.paused));
}
/** Register a per-frame function f(dt, t) for the current page; drawn once at dt = 0 so a still frame is complete. */
function animate(f) { anim.fns.push(f); f(0, anim.t); syncLoop(); }

/* ═══ QUESTIONS ═══ predict (L-4), wait points, Your turn (L-5), goal mode, exit ticket (L-6) */
const mem = { slides: {}, pre: {}, lab: {}, exp: {} };   /* answers kept while the page is open (never sent) */
let qReg = {};                                          /* questions on the current page by id */

/** Play a wrong-answer branch clip (voice on) and return its words, which also appear as feedback (N-3). */
function branchSay(key) {
  if (typeof BRANCHES === 'undefined' || !BRANCHES[key]) return '';
  playBranch(key);
  return BRANCHES[key];
}

/** Build a question box. d = {type: 'choice'|'num'|'goal', title, q, wait, commit, options, answer, unit, tol, abs,
    errors, right, wrong, solution, check, onDone}. Answers live in store[id] so a re-render keeps them. Returns the element. */
function makeQuestion(store, id, d) {
  const st = store[id] || (store[id] = { done: false, good: null, value: '', pick: -1, fb: '', fbCls: '', tries: 0, shown: false });
  st.label = d.label || d.title || id;                                       /* for the copied or saved answers */
  st.opts = d.options ? d.options.map(function (o) { return o.label; }) : null;
  const fb = h('p', { 'class': 'fb' + (st.fbCls ? ' ' + st.fbCls : ''), 'aria-live': 'polite' }, [st.fb]);
  const kids = [h('h4', {}, [d.title || 'Question', d.wait ? h('span', { 'class': 'tag', text: 'the narration waits here' }) : null]), h('p', {}, [d.q])];
  /** Show feedback and remember it. */
  const say = function (text, cls) { st.fb = text; st.fbCls = cls; fb.className = 'fb ' + cls; setRich(fb, text); };
  /** Mark the question answered and release a waiting narration. */
  const solve = function (good) { st.done = true; st.good = good; if (d.onDone) d.onDone(good); questionSolved(id); };
  let showBtn = null;
  if (d.type === 'choice') {
    const btns = d.options.map(function (op, k) {
      return h('button', { type: 'button', 'class': 'btn', 'aria-pressed': String(st.pick === k), onclick: function () {
        st.pick = k; btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
        if (op.good) { say(op.msg || d.right, 'good'); solve(true); }
        else { const said = op.branch ? branchSay(op.branch) : ''; say(said || op.msg || d.wrong, d.commit ? 'info' : 'bad'); if (d.commit) solve(false); else st.tries++; }
      } }, [op.label]);
    });
    kids.push(h('div', { 'class': 'choices', role: 'group', 'aria-label': 'Answer choices' }, btns));
  } else {
    const inp = d.type === 'num' ? h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Answer in ' + d.unit, value: st.value }) : null;
    /** Grade the typed value (num) or the live model state (goal); a refused entry changes nothing else. */
    const check = function () {
      if (d.type === 'goal') {
        const r = d.check();
        if (r.ok) { say(r.msg || d.right, 'good'); solve(true); return; }
        st.tries++;
        say((r.branch ? branchSay(r.branch) : '') || r.msg || d.wrong, 'bad');
      } else {
        st.value = inp.value;
        const r = parseNumber(inp.value, d.unit);
        if (!r.ok) { say(r.msg, 'bad'); return; }
        const ans = typeof d.answer === 'function' ? d.answer() : d.answer;
        /** Within tolerance: absolute d.abs when given (answers that can be near zero), else relative. */
        const close = function (x, t, tol) { return d.abs !== undefined ? Math.abs(x - t) <= d.abs : near(x, t, tol || d.tol); };
        if (close(r.x, ans)) { say(typeof d.right === 'function' ? d.right() : d.right, 'good'); solve(true); return; }
        st.tries++;
        const hit = (d.errors || []).find(function (e) { return close(r.x, typeof e.value === 'function' ? e.value() : e.value, e.tol); });
        say((hit && hit.branch ? branchSay(hit.branch) : '') || (hit && hit.msg) || (typeof d.wrong === 'function' ? d.wrong(r.x) : d.wrong), 'bad');
      }
      if (d.solution && showBtn) showBtn.hidden = false;
    };
    if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    showBtn = d.solution ? h('button', { type: 'button', 'class': 'btn small', hidden: !(st.tries > 0 && !st.done), onclick: function () {
      st.shown = true; showBtn.hidden = true; say(typeof d.solution === 'function' ? d.solution() : d.solution, 'info'); solve(false);
    } }, ['Show the answer']) : null;
    kids.push(h('div', { 'class': 'answerRow' }, [inp, inp ? h('span', {}, [d.unit]) : null, h('button', { type: 'button', 'class': 'btn primary', onclick: check }, ['Check']), showBtn]));
  }
  kids.push(fb);
  const el = h('div', { 'class': 'q' + (ui.waitQ === id ? ' waiting' : ''), id: 'q-' + id }, kids);
  qReg[id] = { el: el, st: st, d: d };
  return el;
}

/** Called when a question is answered or its answer shown; continues a narration that was waiting for it. */
function questionSolved(id) {
  if (ui.waitQ !== id) return;
  const q = qReg[id]; if (q) q.el.classList.remove('waiting');
  ui.waitQ = null;
  setStatus('');
  if (ui.resume !== null) { const k = ui.resume; ui.resume = null; startSegment(k, ui.single); }
}

/* ═══ EXPORT ═══ the student may copy or save their answers; nothing leaves the page otherwise (§9) */
/** Plain-text summary of this page's answers (pre-questions, wait points, Your turn, exit ticket). */
function answersText() {
  const lines = [LECTURE.id + ' · ' + LECTURE.title + ' · ' + document.querySelector('meta[name=version]').content, 'Saved ' + new Date().toLocaleString(), ''];
  const pre = LECTURE.preQuestions || [];
  if (pre.length) { lines.push('Before the lecture'); pre.forEach(function (p, k) { lines.push((k + 1) + '. ' + p + '\n   ' + (mem.pre[k] || '(no answer)')); }); lines.push(''); }
  LECTURE.slides.forEach(function (s, k) {
    const store = mem.slides[k]; if (!store) return;
    Object.keys(store).forEach(function (id) {
      const a = store[id];
      if (!a || !a.label || (!a.done && !a.tries && !a.value && a.pick < 0)) return;
      const val = a.pick >= 0 && a.opts ? a.opts[a.pick] : a.value;
      lines.push(a.label + ': ' + (val || '—') + (a.done ? (a.good ? '  (correct)' : a.shown ? '  (answer shown)' : '  (recorded)') : '  (not yet correct)'));
    });
  });
  return lines.join('\n').replace(/_\{([^}]*)\}/g, '_$1').replace(/\^\{([^}]*)\}/g, '^$1');   /* plain text: drop the markup braces */
}

/** Copy or save buttons for the answers; a fallback box appears where the clipboard is blocked. */
function exportBox() {
  const box = h('textarea', { 'class': 'export', readonly: true, 'aria-label': 'Your answers as text', hidden: true });
  const msg = h('p', { 'class': 'fb info' });
  const copy = h('button', { type: 'button', 'class': 'btn small', onclick: function () {
    const t = answersText();
    box.value = t;
    const fallback = function () { box.hidden = false; box.focus(); box.select(); setRich(msg, 'Select the text in the box and copy it (Ctrl+C).'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { setRich(msg, 'Copied. Nothing was sent anywhere.'); }, fallback);
    else fallback();
  } }, ['Copy my answers']);
  const save = h('button', { type: 'button', 'class': 'btn small', onclick: function () {
    const url = URL.createObjectURL(new Blob([answersText()], { type: 'text/plain' }));
    const a = h('a', { href: url, download: LECTURE.id + '_answers.txt' });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setRich(msg, 'Saved to your computer. Nothing was sent anywhere.');
  } }, ['Save as .txt']);
  return h('div', {}, [h('div', { 'class': 'answerRow' }, [copy, save, h('span', { 'class': 'cMute', text: 'Stays on your computer.' })]), msg, box]);
}

/* ═══ STAGE API ═══ handed to a slide's build(S) and to the Lab and Experiments pages */
/** The stage, strip, board, step and hand-off zones of the current page, with helpers. */
function makeStage(store) {
  const svg = document.getElementById('fig'), board = document.getElementById('board'), strip = document.getElementById('strip');
  return {
    svg: svg, board: board, strip: strip, store: store,
    /** A figure layer. */ g: function (cls, parent) { return svgEl('g', { 'class': 'part' + (cls ? ' ' + cls : '') }, parent || svg); },
    /** Model caption under the figure (C-5). */ caption: function (t) { setRich(document.getElementById('figcap'), t); },
    /** Readout chip in the strip: {set(text, warn)}. */
    chip: function (label, cls) {
      const v = h('span', { 'class': 'v ' + (cls || '') });
      strip.appendChild(h('span', { 'class': 'chip' }, [h('span', { 'class': 'k' }, [label]), v]));
      return { set: function (text, warn) { v.textContent = text; v.classList.toggle('warn', !!warn); } };
    },
    /** Put a control (slider or segmented) in the strip, beside the readouts. */ control: function (c) { strip.appendChild(c.el); return c; },
    /** Append nodes to the board. */ add: function (node) { board.appendChild(node.el || node); return node; },
    /** Board line holding text or MathML; later = hidden until shown. */
    line: function (kids, later, cls) { const el = h('div', { 'class': 'bline' + (later ? ' later' : '') + (cls ? ' ' + cls : '') }, kids); board.appendChild(el); return el; },
    /** Derivation stepper (S-6): steps = [kids]; returns {el, show(n), shown()}. */
    stepper: function (steps, parent) {
      const rows = steps.map(function (kids, k) { return h('div', { 'class': 'st later' }, [h('span', { 'class': 'n', text: String(k + 1) }), h('span', {}, kids)]); });
      let n = 0;
      const prevB = h('button', { type: 'button', 'class': 'btn small', onclick: function () { show(n - 1); } }, ['◀ step']);
      const nextB = h('button', { type: 'button', 'class': 'btn small', onclick: function () { show(n + 1); } }, ['step ▶']);
      const pos = h('span', { 'class': 'cMute' });
      /** Show the first k steps (the k-th marked as current). */
      function show(k) {
        n = Math.max(0, Math.min(rows.length, k));
        rows.forEach(function (r, j) { r.classList.toggle('later', j >= n); r.classList.toggle('now', j === n - 1); });
        prevB.disabled = n === 0; nextB.disabled = n === rows.length;
        pos.textContent = 'step ' + n + ' of ' + rows.length;
      }
      const el = h('div', { 'class': 'stepper' }, rows.concat([h('div', { 'class': 'stepbar' }, [prevB, nextB, pos])]));
      (parent || board).appendChild(el);
      show(0);
      return { el: el, show: show, shown: function () { return n; } };
    },
    /** Question box stored with this page's answers. */ question: function (id, d) { return makeQuestion(store, id, d); },
    /** Sub-tabs inside the board; only the chosen tab's content is in the page. tabs = [{name, render(el)}]. */
    subtabs: function (tabs, key) {
      const body = h('div', { 'class': 'col' });
      const btns = tabs.map(function (t, k) { return h('button', { type: 'button', 'class': 'btn small', 'aria-pressed': 'false', onclick: function () { pick(k); } }, [t.name]); });
      /** Show tab k. */
      function pick(k) {
        store['tab:' + key] = k; qRegDrop(body); clear(body);
        btns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === k)); });
        tabs[k].render(body);
      }
      board.appendChild(h('div', { 'class': 'subtabs', role: 'group', 'aria-label': 'Board pages' }, btns));
      board.appendChild(body);
      pick(store['tab:' + key] || 0);
      return { pick: pick };
    },
    /** Student step box text. */ step: function (t) { const b = document.getElementById('stepBox'); clear(b); b.hidden = !t; if (t) { b.appendChild(h('h4', { text: 'Your step' })); b.appendChild(h('p', {}, [t])); } },
    /** Hand-off line: the question this slide leaves for the next. */ handoff: function (t) { setRich(document.getElementById('handoff'), t ? 'Next: ' + t : ''); },
    /** Show (or hide) elements marked later. */ show: function (els, on) { [].concat(els).forEach(function (e) { if (e) e.classList.toggle('later', on === false); }); },
    animate: animate, motionOK: motionOK,
    /** Text panel in place of the figure (opening and summary). */
    panel: function () { const p = document.getElementById('panel'); p.hidden = false; svg.setAttribute('hidden', ''); return p; }
  };
}

/** Forget the registered questions inside a node that is about to be cleared. */
function qRegDrop(node) { Object.keys(qReg).forEach(function (id) { if (node.contains(qReg[id].el)) delete qReg[id]; }); }

/* ═══ OPENING AND SUMMARY ═══ */
/** Opening slide (L-1): objectives, the misconception, how the page works; pre-questions on the board, answers kept in
    the page only (they appear in the copied or saved answers). o = {objectives, misconception, how, pre}. */
function buildOpening(S, o) {
  const p = S.panel();
  p.appendChild(h('h3', { text: 'By the end of this lecture you will be able to' }));
  p.appendChild(h('ul', {}, o.objectives.map(function (t) { return h('li', {}, [t]); })));
  p.appendChild(h('p', { 'class': 'mis' }, ['A common belief we will test: ' + o.misconception]));
  p.appendChild(h('h3', { text: 'How this lecture works' }));
  p.appendChild(h('ul', {}, o.how.map(function (t) { return h('li', {}, [t]); })));
  S.add(h('h3', { text: 'Before you start' }));
  S.add(h('p', {}, ['Write a first answer to each question. Nothing is graded or sent; you will meet each one again in the lecture.']));
  o.pre.forEach(function (q, k) {
    const inp = h('input', { type: 'text', 'class': 'preIn', autocomplete: 'off', 'aria-label': 'Your first answer to question ' + (k + 1), value: mem.pre[k] || '' });
    inp.addEventListener('input', function () { mem.pre[k] = inp.value; });
    S.add(h('div', { 'class': 'q' }, [h('h4', {}, [(k + 1) + '. ' + q]), inp]));
  });
  S.step('Answer the three questions in a few words, then press Next.');
}

/** Summary slide (L-7, L-8): each equation beside the slide that showed it, the next lecture and the survey link.
    o = {equations: [{label, math(), slide}], next: {file, title} | null, nextNote}. */
function buildSummary(S, o) {
  const p = S.panel();
  const rows = [];
  o.equations.forEach(function (e) {
    rows.push(h('span', {}, [e.label]));
    rows.push(h('div', {}, [e.math()]));
    rows.push(h('button', { type: 'button', 'class': 'btn small', onclick: function () { renderSlide(e.slide); } }, ['shown on slide ' + e.slide]));
  });
  p.appendChild(h('h3', { text: 'What this lecture showed' }));
  p.appendChild(h('div', { 'class': 'eqList' }, rows));
  if (o.next) S.add(h('div', { 'class': 'q links' }, [h('h4', { text: 'Next lecture' }), h('a', { href: o.next.file }, [o.next.title])]));
  if (o.nextNote) S.add(h('div', { 'class': 'q' }, [h('h4', { text: 'Next lecture' }), h('p', {}, [o.nextNote])]));
  S.add(h('div', { 'class': 'q' }, [h('h4', { text: 'Your answers' }), h('p', {}, ['Copy or save everything you answered in this lecture, including your first answers.']), exportBox()]));
  S.add(h('div', { 'class': 'q links' }, [h('h4', { text: 'Tell us how this lecture worked' }),
    SURVEY_URL ? h('a', { href: SURVEY_URL, rel: 'noopener' }, ['Open the anonymous lecture survey']) : h('p', {}, ['The anonymous course survey link appears here when the survey opens.'])]));
}

/* ═══ NARRATION ═══ per slide, started by the student, never autoplay; voice or timed captions; no device speech (N-1–N-6, T-8)
   A segment's beats fire at fractions of its measured clip length and its sweep runs over the clip (rules 10–12). */
const ui = { page: 'lec', slide: 0, seg: 0, playing: false, single: false, voice: true, waitQ: null, resume: null, segs: [], run: null };
const audio = new Audio();

/** Narration status line; wait = the narration is waiting for the student. */
function setStatus(text, wait) { const s = document.getElementById('narrStatus'); s.textContent = text; s.classList.toggle('wait', !!wait); }

/** The watch-cue number (1-based) that segment k of the current slide belongs to, or 0 before the first cue. */
function cueOf(k) {
  const notes = NOTES[ui.slide] || [];
  for (let j = k; j >= 0; j--) { const m = CUE_MARKS.indexOf((notes[j] || '').charAt(0)); if (m >= 0) return m + 1; }
  return 0;
}
/** First segment of watch cue c (1-based). */
function segOfCue(c) { const notes = NOTES[ui.slide] || []; for (let j = 0; j < notes.length; j++) if (notes[j].charAt(0) === CUE_MARKS.charAt(c - 1)) return j; return 0; }

/** Show segment k's words as the caption and mark its cue button. */
function showCaption(k) {
  const t = (NOTES[ui.slide] || [])[k] || '';
  const cap = document.getElementById('caption');
  clear(cap);
  const mark = CUE_MARKS.indexOf(t.charAt(0));
  if (mark >= 0) { cap.appendChild(h('span', { 'class': 'mark', text: t.charAt(0) })); cap.appendChild(rich(t.slice(1).trim())); } else cap.appendChild(rich(t));
  const c = cueOf(k);
  document.querySelectorAll('.cueBtn').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.cue) === c); });
}

/** Stop the clip and the segment clock; the stage stays where it is. */
function haltRun() {
  if (ui.run) { cancelAnimationFrame(ui.run.raf); ui.run = null; }
  audio.onended = null; audio.onerror = null; audio.pause();
}
/** Stop narration (keeps the stage state and any wait). */
function stopNarration(msg) {
  haltRun();
  ui.playing = false; ui.resume = null;
  document.getElementById('listen').textContent = '▶ Listen';
  if (msg !== undefined) setStatus(msg);
}

/** Apply segment k at once: enter, every beat, the sweep at its end. */
function applyNow(k) {
  const s = ui.segs[k]; if (!s) return;
  if (s.enter) s.enter();
  (s.beats || []).forEach(function (b) { b[1](); });
  if (s.sweep) s.sweep(1);
}

/** Words-per-minute timing of a segment when the voice is off, s. */
function silentDur(k) { return Math.max(SILENT_MIN_S, ((NOTES[ui.slide] || [])[k] || '').split(/\s+/).length / SILENT_WPM * 60); }

/** Play segment k (voice or timed captions); beats and sweep follow its clock; at the end go on, or wait. */
function startSegment(k, single) {
  const s = ui.segs[k];
  if (!s) { stopNarration('Finished.'); return; }
  if (s.waitBefore && !(mem.slides[ui.slide][s.waitBefore] || {}).done) { waitFor(s.waitBefore, k, single); return; }
  haltRun();
  ui.seg = k; ui.playing = true; ui.single = !!single;
  document.getElementById('listen').textContent = '■ Stop';
  setStatus(ui.voice ? 'Playing…' : 'Captions (voice off)…');
  showCaption(k);
  if (s.enter) s.enter();
  const beats = (s.beats || []).map(function (b) { return { f: b[0], fn: b[1], done: false }; });
  const run = { raf: 0, t0: performance.now(), dur: silentDur(k) };
  ui.run = run;
  /** Fire the beats due by fraction f and advance the sweep. */
  const step = function (f) { beats.forEach(function (b) { if (!b.done && f >= b.f) { b.done = true; b.fn(); } }); if (s.sweep) s.sweep(Math.min(1, f)); };
  /** End of the segment: next segment, a wait, or the end. */
  const finish = function () {
    if (ui.run !== run) return;
    step(1); haltRun();
    const nextIsCue = CUE_MARKS.indexOf(((NOTES[ui.slide] || [])[k + 1] || '').charAt(0)) >= 0;
    if (s.wait && !(mem.slides[ui.slide][s.wait] || {}).done) { waitFor(s.wait, k + 1, single); return; }
    if (k + 1 >= ui.segs.length || (single && nextIsCue)) { stopNarration(k + 1 >= ui.segs.length ? 'Finished.' : ''); return; }
    startSegment(k + 1, single);
  };
  /** Clock tick: clip time when the voice plays, elapsed time when it does not. */
  const tick = function () {
    if (ui.run !== run) return;
    let f;
    if (ui.voice && audio.duration && isFinite(audio.duration)) f = audio.currentTime / audio.duration;
    else f = (performance.now() - run.t0) / 1000 / run.dur;
    step(f);
    if (!ui.voice && f >= 1) { finish(); return; }
    run.raf = requestAnimationFrame(tick);
  };
  if (ui.voice) {
    const clip = (CLIPS[ui.slide] || [])[k];
    if (typeof clip !== 'string' || clip.indexOf('data:audio/mpeg;base64,') !== 0) {
      stopNarration('A narration clip is missing for this part, so nothing will play. The caption is the full narration.');
      document.getElementById('narrStatus').classList.add('warn');
      return;
    }
    audio.src = clip;
    audio.onended = finish;
    audio.onerror = function () { if (ui.run === run) { setVoice(false); setStatus('The voice could not play in this browser; captions continue on their own.'); run.t0 = performance.now(); } };
    audio.play().catch(function () { if (ui.run === run) { setVoice(false); setStatus('This browser blocked sound; captions continue on their own.'); run.t0 = performance.now(); } });
  }
  run.raf = requestAnimationFrame(tick);
}

/** Stop and wait for question id; when it is answered the narration continues at segment resumeAt. */
function waitFor(id, resumeAt, single) {
  haltRun();
  ui.waitQ = id; ui.resume = resumeAt < ui.segs.length ? resumeAt : null; ui.single = !!single;
  ui.playing = false;
  document.getElementById('listen').textContent = '▶ Listen';
  setStatus('Waiting for your answer on the board →', true);
  const q = qReg[id];
  if (q) { q.el.classList.add('waiting'); const b = q.el.querySelector('button, input'); if (b) b.focus({ preventScroll: true }); }
}

/** Play one branch clip for a wrong answer (voice on); the narration stays where it was. */
function playBranch(key) {
  if (!ui.voice || typeof BCLIPS === 'undefined') return;
  const clip = BCLIPS[key];
  if (typeof clip !== 'string' || clip.indexOf('data:audio/mpeg;base64,') !== 0) return;
  haltRun();
  audio.src = clip;
  audio.play().catch(function () { setVoice(false); });
}

/** Switch the voice on or off (off = timed captions). */
function setVoice(on) {
  ui.voice = on;
  const b = document.getElementById('voice');
  b.textContent = on ? 'voice on' : 'voice off';
  b.setAttribute('aria-pressed', String(on));
}

/** Go to segment k of the current slide: rebuild the slide, apply the earlier segments at once, then play k
    (play) or apply it at once. single = stop at the next watch cue. */
function jump(k, play, single) {
  renderSlide(ui.slide, true);
  for (let j = 0; j < k; j++) applyNow(j);
  ui.seg = k;
  if (play) startSegment(k, single);
  else { applyNow(k); showCaption(k); }
}

/* ═══ SLIDE RENDER ═══ */
/** Clear the zones for a new page (stage, strip, board, step, hand-off, panel). */
function clearZones() {
  stopNarration(''); ui.waitQ = null;
  anim.fns = []; syncLoop();
  qReg = {};
  ['board', 'strip', 'stepBox', 'handoff', 'panel'].forEach(function (id) { clear(document.getElementById(id)); });
  const svg = document.getElementById('fig');
  clear(svg); svg.removeAttribute('hidden'); svg.setAttribute('viewBox', '0 0 680 320');
  document.getElementById('panel').hidden = true;
  document.getElementById('figcap').textContent = '';
  document.getElementById('strip').hidden = false;
  document.getElementById('stepBox').hidden = true;
}

/** Render slide k of the lecture; keep = keep the narration position (a jump within the slide). */
function renderSlide(k, keep) {
  const L = LECTURE, s = L.slides[k];
  clearZones();
  ui.page = 'lec'; ui.slide = k;
  if (!keep) ui.seg = 0;
  const teachNo = L.slides.slice(0, k + 1).filter(function (x) { return x.kind === 'teach'; }).length;
  const nTeach = L.slides.filter(function (x) { return x.kind === 'teach'; }).length;
  document.getElementById('kicker').textContent = s.kind === 'teach' ? 'Slide ' + teachNo + ' of ' + nTeach + (s.from ? ' · ' + s.from : '') : s.kind === 'open' ? 'Before you start' : 'Summary';
  setRich(document.getElementById('slideTitle'), s.title);
  document.getElementById('pos').textContent = (s.kind === 'teach' ? 'Slide ' + teachNo : s.kind === 'open' ? 'Start' : 'Summary') + ' · page ' + (k + 1) + ' of ' + L.slides.length;
  document.getElementById('prev').disabled = k === 0;
  document.getElementById('next').disabled = k === L.slides.length - 1;
  if (s.viewBox) document.getElementById('fig').setAttribute('viewBox', s.viewBox);
  const store = mem.slides[k] || (mem.slides[k] = {});
  const S = makeStage(store);
  const built = s.build(S) || {};
  ui.segs = built.segs || [];
  if (ui.segs.length !== (NOTES[k] || []).length) throw new Error(L.id + ' slide ' + (k + 1) + ': ' + ui.segs.length + ' segments built but ' + (NOTES[k] || []).length + ' narration segments');
  if (s.caption) S.caption(s.caption);
  const narr = document.getElementById('narr');
  narr.hidden = !ui.segs.length;
  const cues = document.getElementById('cues');
  clear(cues);
  (NOTES[k] || []).forEach(function (t) {
    const m = CUE_MARKS.indexOf(t.charAt(0));
    if (m >= 0) cues.appendChild(h('button', { type: 'button', 'class': 'btn small cueBtn', 'data-cue': String(m + 1), 'aria-label': 'Watch cue ' + (m + 1) + ': play this part', onclick: function () { jump(segOfCue(m + 1), true, true); } }, [t.charAt(0)]));
  });
  if (!document.getElementById('strip').childNodes.length) document.getElementById('strip').hidden = true;
  if (ui.segs.length && !keep) showCaption(0);
}

/* ═══ PAGES ═══ Lecture · Lab · Experiments share the stage and the model code (rule 27) */
/** Show one page: 'lec' (the current slide), 'lab' or 'exp'. */
function setPage(p) {
  document.querySelectorAll('#tabs button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.page === p)); });
  document.getElementById('nav').hidden = p !== 'lec';
  if (p === 'lec') { renderSlide(ui.slide); return; }
  clearZones();
  ui.page = p;
  const page = LECTURE[p];
  document.getElementById('kicker').textContent = p === 'lab' ? 'Lab · explore the live model' : 'Experiments · same live model';
  setRich(document.getElementById('slideTitle'), page.title);
  document.getElementById('narr').hidden = true;
  const S = makeStage(mem[p]);
  page.build(S);
  if (!document.getElementById('strip').childNodes.length) document.getElementById('strip').hidden = true;
}

/* ═══ BOOT ═══ */
/** Wire the page controls and show the first slide. */
function startLecture() {
  document.getElementById('prev').addEventListener('click', function () { if (ui.slide > 0) renderSlide(ui.slide - 1); });
  document.getElementById('next').addEventListener('click', function () { if (ui.slide < LECTURE.slides.length - 1) renderSlide(ui.slide + 1); });
  document.getElementById('listen').addEventListener('click', function () {
    if (ui.playing) { stopNarration('Stopped.'); return; }
    if (ui.waitQ) { setStatus('Answer the question on the board first, or use a watch cue to skip ahead.', true); return; }
    jump(ui.seg, true, false);
  });
  document.getElementById('replay').addEventListener('click', function () { jump(segOfCue(cueOf(ui.seg) || 1), true, true); });
  document.getElementById('voice').addEventListener('click', function () { setVoice(!ui.voice); if (ui.playing) jump(ui.seg, true, ui.single); });
  document.getElementById('pause').addEventListener('click', function () { anim.paused = !anim.paused; syncLoop(); });
  document.querySelectorAll('#tabs button').forEach(function (b) { b.addEventListener('click', function () { setPage(b.dataset.page); }); });
  reducedMotion.addEventListener('change', function () { if (ui.page === 'lec') renderSlide(ui.slide); else setPage(ui.page); });
  document.addEventListener('keydown', function (e) {
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) || ui.page !== 'lec') return;
    if (e.key === 'PageDown' && ui.slide < LECTURE.slides.length - 1) renderSlide(ui.slide + 1);
    if (e.key === 'PageUp' && ui.slide > 0) renderSlide(ui.slide - 1);
  });
  renderSlide(0);
}
