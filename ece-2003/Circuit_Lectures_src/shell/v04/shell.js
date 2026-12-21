/* ═══ C3b PAGE SHELL v0.4 ═══
   The scrolling-page player of Doug's approved C3b mockup (C3b_KVL_v3.3.0_mockups.html), ported from its script:
   string templates became DOM builders (no innerHTML), and the browser voice became the recorded narration clips.
   Contents: CONSTANTS · DOM BUILDERS · THEME AND MOTION · GEOMETRY · CURRENT DOTS AND TEST CHARGE · POTENTIAL GRAPH ·
   NARRATION AUDIO · NARRATION TEXT · STAGED PLAYER
   0.4.1 (C3a v3.4.0, Doug's approved change page C3a_KCL_v3.4.0_approved_change_mockup.html, 17 Dec 2026): a Restart
   button, the Read aloud box becomes a Voice on switch that starts on, and Pause motion is renamed Freeze dots.
   0.4.2 (C3b v3.4.0, Doug's approved change page C3b_KVL_v3.4.0_approved_change_mockup.html, 17 Dec 2026): a narration
   text writes x_{ab} as an italic x with ab as a subscript (v_{R2} shows as v with subscript R2), built as DOM nodes.
   0.4.3 (C3b v3.4.1, Doug's OK of 21 Dec 2026): the test charge's "q" is drawn in the page colour (class bgf), so it
   reads on the accent disc in both views (white on the dark view's light blue was 2.23:1).
   Uses from the circuit core: SVG_NS. The lecture supplies NOTES and CLIPS (one list per player) and startLecture(). */

/* ═══ CONSTANTS ═══ */
const SHELL_VERSION = '0.4.3';
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';
const THEME_KEY = 'ece2003-theme';        /* localStorage key shared by the ECE 2003 lectures: "light" or "dark" */
const STAGE_MS = 7500;                    /* ms a stage stays up while playing (longer if its clip is still speaking) */
const DOT_SPEED = 60;                     /* px/s along the wire, current dots (schematic, not to scale) */
const WALK_SPEED = 150;                   /* px/s, the test charge walking a loop */
const WALK_REST = 60;                     /* px of path: the test charge rests at the end before it starts again */
const DOT_GAP_MIN = 13;                   /* px: smallest spacing of the current dots */
const DOT_GAP_PER_A = 100;                /* px·A: dot spacing is max(DOT_GAP_MIN, DOT_GAP_PER_A / i), more current = denser dots */
const DOT_I_MIN = 1e-6;                   /* A: below this a branch shows no dots */
const DOT_R = 3.6;                        /* px, current dot radius */
const ZERO_V = 0.005;                     /* V: smaller magnitudes show as 0 */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ═══ DOM BUILDERS ═══ */
/** Element by id. */
const $ = function (id) { return document.getElementById(id); };
/** Build an element in a namespace (null = HTML) with attributes and children (strings become text nodes). */
function mk(ns, tag, attrs, kids) {
  const e = ns ? document.createElementNS(ns, tag) : document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]); });
  append(e, kids);
  return e;
}
/** Append children (nested arrays flattened; strings and numbers as text; null skipped). */
function append(e, kids) {
  (kids || []).forEach(function (c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) append(e, c);
    else e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  });
  return e;
}
/** HTML element. */
function H(tag, attrs, kids) { return mk(null, tag, attrs, kids); }
/** SVG element. */
function S(tag, attrs, kids) { return mk(SVG_NS, tag, attrs, kids); }
/** MathML element. */
function M(tag, attrs, kids) { return mk(MATHML_NS, tag, attrs, kids); }
/** Replace every child of e. */
function setKids(e, kids) { while (e.firstChild) e.removeChild(e.firstChild); return append(e, kids); }
/** Show or hide an SVG group by its opacity (the .fade class animates it). */
function vis(id, on) { const e = $(id); if (e) e.setAttribute('opacity', on ? 1 : 0); }
/** Number with dec decimals, true minus sign, no "−0". */
function num(x, dec) { let s = x.toFixed(dec); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
/** Volts as the mockup shows them: whole numbers bare, anything else to 2 decimals (V). */
function fmtV(x) { const v = Math.abs(x) < ZERO_V ? 0 : x; return num(v, Number.isInteger(+v.toFixed(2)) ? 0 : 2); }

/* ═══ THEME AND MOTION ═══ */
/** Apply a theme, label the switch with the other one, and remember it for every ECE 2003 lecture. */
function setTheme(t) {
  const tb = $('theme');
  document.documentElement.dataset.theme = t;
  tb.textContent = t === 'dark' ? 'Light view' : 'Dark view';
  tb.setAttribute('aria-pressed', t === 'dark');
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked: the choice lasts for this visit only */ }
}
/** Open in the remembered theme (light if none) and wire the switch. */
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
  setTheme(saved === 'dark' ? 'dark' : 'light');
  $('theme').onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
}
let motionOn = !RM;                       /* dots and test charges move; off under reduced motion or after Freeze dots */
let rafId = 0;
/** Wire the Freeze dots button (WCAG 2.2 SC 2.3.3); frozen, the dots stand still and each test charge waits at its start. */
function initMotion() {
  const b = $('motion');
  const label = function () { b.textContent = motionOn ? 'Freeze dots' : 'Resume dots'; b.setAttribute('aria-pressed', !motionOn); };
  b.onclick = function () {
    motionOn = !motionOn;
    walkers.forEach(function (w) { w.restart(); });
    if (motionOn && !rafId) rafId = requestAnimationFrame(frame);
    label();
  };
  label();
  if (motionOn) rafId = requestAnimationFrame(frame);
}

/* ═══ GEOMETRY ═══ polylines are lists of [x, y] in viewBox px */
/** Length of a polyline (px). */
function polyLen(p) { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return L; }
/** Point a distance d (px) along a polyline. */
function ptAt(p, d) {
  for (let k = 1; k < p.length; k++) {
    const a = p[k - 1], b = p[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l];
    d -= l;
  }
  return p[p.length - 1];
}
/** SVG path data of a polyline. */
function pathD(p) { return 'M' + p.map(function (q) { return q[0] + ',' + q[1]; }).join(' L'); }

/* ═══ CURRENT DOTS AND TEST CHARGE ═══ */
const flows = [], walkers = [];
/** Grey dots moving along a path at a density set by the current I (A). */
function Flow(layer, pts, I) {
  const f = { pts: pts, len: polyLen(pts), dots: [], ph: Math.random() * 40 };
  /** Set the current (A): the number of dots follows it. */
  f.set = function (i) {
    const want = i > DOT_I_MIN ? Math.round(f.len / Math.max(DOT_GAP_MIN, DOT_GAP_PER_A / i)) : 0;
    while (f.dots.length < want) f.dots.push(layer.appendChild(S('circle', { r: DOT_R, 'class': 'f-gray', opacity: '.55' })));
    while (f.dots.length > want) f.dots.pop().remove();
    f.place(lastT);
  };
  /** Put the dots where they are at time t (s). */
  f.place = function (t) {
    const n = f.dots.length; if (!n) return;
    const g = f.len / n, off = (t * DOT_SPEED + f.ph) % f.len;
    f.dots.forEach(function (c, k) { const q = ptAt(f.pts, (off + k * g) % f.len); c.setAttribute('cx', q[0].toFixed(1)); c.setAttribute('cy', q[1].toFixed(1)); });
  };
  f.set(I);
  flows.push(f);
  return f;
}
/** The test charge q: walks a closed path and drives a potential graph. */
function Walker(layer) {
  const g = layer.appendChild(S('g', {}, [S('circle', { r: 10, 'class': 'f-acc', stroke: 'var(--bg)', 'stroke-width': 2 }),
    S('text', { y: 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, 'class': 'bgf' }, ['q'])]));
  g.style.display = 'none';
  const w = { g: g, pts: null, len: 0, t0: 0, on: false, graph: null };
  /** Walk this path (null = hide), optionally moving a graph's marker with it. */
  w.set = function (walk, graph) {
    w.pts = walk ? walk.pts : null; w.len = walk ? walk.L : 0; w.graph = graph || null; w.on = !!walk;
    g.style.display = walk ? '' : 'none';
    w.restart();
  };
  /** Start again from the beginning; with motion off, wait at the start with the whole graph drawn. */
  w.restart = function () {
    w.t0 = performance.now();
    if (!w.on) return;
    const q = w.pts[0];
    g.setAttribute('transform', 'translate(' + q[0] + ',' + q[1] + ')');
    if (w.graph) w.graph.pos(motionOn ? 0 : w.len);
  };
  walkers.push(w);
  return w;
}
let lastT = 0;                            /* s, time of the last drawn frame */
/** One animation frame: move every dot and test charge. */
function frame(t) {
  rafId = 0;
  if (!motionOn) return;
  lastT = t / 1000;
  flows.forEach(function (f) { f.place(lastT); });
  walkers.forEach(function (w) {
    if (!w.on || !w.len) return;
    const d = Math.min(((t - w.t0) / 1000 * WALK_SPEED) % (w.len + WALK_REST), w.len), q = ptAt(w.pts, d);
    w.g.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + ')');
    if (w.graph) w.graph.pos(d);
  });
  rafId = requestAnimationFrame(frame);
}

/* ═══ POTENTIAL GRAPH ═══ potential of the test charge (V, up) against distance walked (px, right) */
const GX0 = 70, GX1 = 640, GYB = 150, GH = 120;   /* px in the 680×190 viewBox: axis left, right, baseline, full height */
let graphCount = 0;
/** Potential graph in an SVG: set(walk, v0, vmax) draws the profile, pos(d) reveals it up to distance d. */
function Graph(svg) {
  const id = 'gc' + (graphCount++);
  const clip = S('rect', { x: 0, y: 0, width: GX0, height: 190 });
  const tr = S('g', { 'clip-path': 'url(#' + id + ')', 'class': 'trace' }), ticks = S('g', { 'class': 'ticks' });
  const dot = S('circle', { r: 7, 'class': 'f-acc dot' });
  dot.style.display = 'none';
  append(svg, [S('defs', {}, [S('clipPath', { id: id }, [clip])]),
    S('text', { x: GX0 - 8, y: 14, 'class': 'ts', 'text-anchor': 'end' }, ['V']),
    S('line', { x1: GX0, y1: 18, x2: GX0, y2: GYB, 'class': 'wire', 'stroke-width': 1.5 }),
    S('line', { x1: GX0, y1: GYB, x2: GX1, y2: GYB, 'class': 'wire', 'stroke-width': 1.5 }),
    S('text', { x: (GX0 + GX1) / 2, y: 178, 'class': 'ts', 'text-anchor': 'middle' }, ['position around the loop']),
    ticks, tr, dot]);
  const G = { L: 1, vmax: 1, pts: [] };
  const xp = function (d) { return GX0 + (GX1 - GX0) * d / G.L; }, yp = function (v) { return GYB - GH * v / G.vmax; };
  G.set = function (walk, v0, vmax) {
    if (!walk) { setKids(tr, []); setKids(ticks, []); dot.style.display = 'none'; G.pts = []; return; }
    G.L = walk.L; G.vmax = vmax || Math.max.apply(null, [1].concat(walk.levels(v0)));
    const P = [[0, v0]], parts = [];
    let v = v0;
    walk.segs.forEach(function (s) {
      parts.push({ x0: P[P.length - 1][0], x1: s.d0, va: v, vb: v, c: 'var(--ink2)' }); P.push([s.d0, v]);
      parts.push({ x0: s.d0, x1: s.d1, va: v, vb: v + s.dv, c: Math.abs(s.dv) < 1e-9 ? 'var(--ink2)' : s.dv > 0 ? 'var(--c-in)' : 'var(--c-out)' });
      v += s.dv; P.push([s.d1, v]);
    });
    parts.push({ x0: P[P.length - 1][0], x1: G.L, va: v, vb: v, c: 'var(--ink2)' });
    G.pts = P.concat([[G.L, v]]);
    setKids(tr, parts.map(function (p) {
      return S('line', { x1: xp(p.x0).toFixed(1), y1: yp(p.va).toFixed(1), x2: xp(p.x1).toFixed(1), y2: yp(p.vb).toFixed(1), stroke: p.c,
        'stroke-width': p.c === 'var(--ink2)' ? 3 : 5, 'stroke-linecap': 'round' });
    }));
    const lv = walk.levels(v0).map(function (x) { return +x.toFixed(2); }).filter(function (x, k, a) { return a.indexOf(x) === k; });
    setKids(ticks, lv.map(function (x) {
      return [S('line', { x1: GX0 - 5, x2: GX1, y1: yp(x), y2: yp(x), stroke: 'var(--line)', 'stroke-dasharray': '3 5' }),
        S('text', { x: GX0 - 9, y: yp(x) + 5, 'class': 'ts', 'text-anchor': 'end' }, [fmtV(x)])];
    }));
    G.pos(0);
  };
  G.pos = function (d) {
    clip.setAttribute('width', xp(d) + 6);
    let v = G.pts.length ? G.pts[0][1] : 0;
    for (let k = 1; k < G.pts.length; k++) {
      const a = G.pts[k - 1][0], va = G.pts[k - 1][1], b = G.pts[k][0], vb = G.pts[k][1];
      if (d >= a && d <= b) { v = b > a ? va + (vb - va) * (d - a) / (b - a) : vb; break; }
      if (d > b) v = vb;
    }
    if (G.pts.length) { dot.style.display = ''; dot.setAttribute('cx', xp(d)); dot.setAttribute('cy', yp(v)); }
  };
  return G;
}

/* ═══ NARRATION AUDIO ═══ one clip plays at a time; starting another ends the first */
let audio = null, audioDone = null;
/** Play a narration clip (data URI) and call done when it ends, fails or is cut off. */
function playClip(src, done) {
  stopClip();
  if (!src) { done(); return; }
  audio = new Audio(src); audioDone = done;
  const end = function () { if (audioDone === done) { audio = null; audioDone = null; done(); } };
  audio.onended = end; audio.onerror = end;
  audio.play().catch(end);
}
/** Stop the clip that is playing (its player then moves on, as the mockup's voice did when cancelled). */
function stopClip() {
  if (!audio) return;
  const d = audioDone;
  audio.pause(); audio = null; audioDone = null;
  if (d) d();
}

/* ═══ NARRATION TEXT ═══ */
const SUB_RE = /([A-Za-z])_\{([^{}]+)\}/g;  /* x_{ab} in a narration text: italic symbol x with subscript ab */
/** Put narration text s into el: each x_{ab} becomes <i>x</i><sub>ab</sub>, everything else plain text. */
function setNarration(el, s) {
  el.textContent = '';
  let at = 0, m;
  SUB_RE.lastIndex = 0;
  while ((m = SUB_RE.exec(s)) !== null) {
    append(el, [s.slice(at, m.index), H('i', {}, [m[1]]), H('sub', {}, [m[2]])]);
    at = m.index + m[0].length;
  }
  append(el, [s.slice(at)]);
}

/* ═══ STAGED PLAYER ═══ Restart / Back / Play / Next, "Stage n of N", Voice on, progress bar and pips under each figure */
/** Player for the box data-p=p, narration N (one text per stage), clips C, and render(stage, rows). */
function Player(p, N, C, render) {
  const box = document.querySelector('[data-p="' + p + '"]'), txt = box.querySelector('.txt'), cue = box.querySelector('.cue'), ctl = box.querySelector('.ctl');
  const rs = H('button', { 'class': 'rs', 'aria-label': 'Restart from stage 1' }, ['↺ Restart']);
  const back = H('button', { 'class': 'b', 'aria-label': 'Back' }, ['◀ Back']), pl = H('button', { 'class': 'pri pl' }, ['▶ Play']);
  const nx = H('button', { 'class': 'n', 'aria-label': 'Next' }, ['Next ▶']), pos = H('span', { 'class': 'pos' });
  const spk = H('input', { type: 'checkbox', role: 'switch', 'class': 'spk' });   /* Voice on: Play speaks each stage; untick to read silently */
  spk.checked = true;
  append(ctl, [rs, back, pl, nx, pos, H('label', { 'class': 'vo' }, [spk, ' Voice on'])]);
  const bar = H('i'), pips = N.map(function () { return H('span'); });
  ctl.after(H('div', { 'class': 'bar' }, [bar]), H('div', { 'class': 'pips' }, pips));
  const rows = Array.prototype.slice.call(box.querySelectorAll('[data-r]'));
  let st = 0, timer = null, playing = false, tok = 0;
  /** Draw the current stage. */
  function show() {
    setNarration(txt, N[st]); cue.textContent = st + 1; pos.textContent = 'Stage ' + (st + 1) + ' of ' + N.length;
    pips.forEach(function (e, k) { e.classList.toggle('on', k <= st); });
    render(st, rows);
  }
  /** Stop playing. */
  function stop() {
    playing = false; clearTimeout(timer); tok++; pl.textContent = '▶ Play';
    bar.style.transition = 'none'; bar.style.width = '0';
    stopClip();
  }
  /** Play the current stage; move on when its time is up and, with Voice on, its clip has ended. */
  function run() {
    const my = ++tok;
    bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth;
    bar.style.transition = 'width ' + STAGE_MS + 'ms linear'; bar.style.width = '100%';
    let tDone = false, sDone = !spk.checked;
    const next = function () { if (my !== tok || !tDone || !sDone) return; if (st < N.length - 1) { st++; show(); run(); } else stop(); };
    timer = setTimeout(function () { tDone = true; next(); }, STAGE_MS);
    if (!sDone) playClip(C[st], function () { sDone = true; next(); });
  }
  /** Start playing from the current stage. */
  function play() { playing = true; pl.textContent = '❚❚ Pause'; show(); run(); }
  pl.onclick = function () { if (playing) { stop(); return; } if (st === N.length - 1) st = 0; play(); };
  rs.onclick = function () { stop(); st = 0; play(); };
  nx.onclick = function () { stop(); st = Math.min(N.length - 1, st + 1); show(); };
  back.onclick = function () { stop(); st = Math.max(0, st - 1); show(); };
  box.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { nx.click(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { back.click(); e.preventDefault(); }
  });
  show();
}
/** Show side-panel rows 0..n and mark row cur. */
function rowsUpTo(rows, n, cur) {
  const c = cur === undefined ? n : cur;
  rows.forEach(function (r) { const k = +r.dataset.r; r.classList.toggle('on', k <= n); r.classList.toggle('cur', k === c); });
}
