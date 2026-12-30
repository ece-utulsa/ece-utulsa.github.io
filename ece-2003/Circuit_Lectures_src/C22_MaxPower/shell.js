/* PAGE SHELL v0.5 (shell/v05/shell.js), C22 v2.0.0 copy: the page's own copy of the shell, as on the page Doug played
   (version 1798637007-dc2a), with its browser voice replaced by the recorded clips (NARRATION AUDIO, as C17 v2.0.0).
   The scrolling-page player of the ECE 2003 KCL and KVL lectures (C3a and C3b from v3.5.0). Shell v04 (0.4.3) stays as
   it is, so the released pages built from it rebuild byte for byte; this copy carries the v3.5.0 fix pass (briefing
   2026-12-21_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.5.0_fixpass.md):
   - one narration player at a time: Play on one player stops any other; a stage moves on only when its own clip ends;
   - Play at the last stage plays that stage; switching Voice off stops the clip and the stage runs on its timer;
   - a clip that fails to play stops the player and says so on screen;
   - a slider move keeps the test charge walking from where it was and redraws the graph to that point;
   - dots are drawn solid at 3:1 or better, path lengths are computed once per path, nothing is looked up per frame;
   - Freeze dots also stops the side-panel pulse; the theme and motion buttons keep one name and use aria-pressed;
   - the narration box keeps the height of its longest caption, so the controls under it do not move between stages;
   - shared page parts in one copy: experiment cards, the checked exit ticket and the numeric Your-turn problem.
   Uses from core/v2/circuit_core.js: $, H, S, M, append, setKids, num. The lecture supplies NOTES and CLIPS (one list
   per player) and startLecture(). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SHELL_VERSION = '0.5.0';
const THEME_KEY = 'ece2003-theme';        /* localStorage key shared by the ECE 2003 lectures: "light" or "dark" */
const STAGE_MS = 7500;                    /* ms a stage stays up while playing (longer if its clip is still speaking) */
const DOT_SPEED = 60;                     /* px/s along the wire, current dots (schematic, not to scale) */
const WALK_SPEED = 150;                   /* px/s, the test charge walking a loop */
const WALK_REST = 60;                     /* px of path: the test charge rests at the end before it starts again */
const DOT_I_MIN = 1e-6;                   /* A: below this a branch shows no dots */
const DOT_PHASE_STEP = 17;                /* px: start offset between successive dot streams, so they do not move in step */
const DOT_PHASE_MAX = 40;                 /* px: largest start offset */
/* Dot styles. Spacing is max(gapMin, gapPerA / i) px: more current, denser dots. r and ring (a page-coloured edge that
   keeps touching dots apart) in px. plain: one colour for current (KVL lecture); colour: green/orange/purple (KCL lecture). */
const DOT_STYLE = { plain: { cls: 'f-dot', r: 3.6, ring: 0, gapMin: 13, gapPerA: 100 },
  colour: { cls: null, r: 4.6, ring: 1.2, gapMin: 11, gapPerA: 90 } };
const WALKER_R = 10;                      /* px, test charge disc radius */
const WALKER_FONT = 14;                   /* px, the "+q" on the test charge */
const GX0 = 70, GX1 = 640, GYB = 150, GH = 120;   /* px in the 680×190 graph viewBox: axis left, right, baseline, full height */
const GRAPH_H = 190;                      /* px, graph viewBox height */
const TRACE_W = 5, FLAT_W = 3;            /* px: graph stroke of a rise or drop, and of a flat wire run */
const DV_ZERO = 1e-9;                     /* V: a step smaller than this is drawn as a flat wire run */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── THEME AND MOTION ─────────────────────────────────────────────────────────────────────────────
/** Apply a theme, press the Dark view button when dark, and remember it for every ECE 2003 lecture. */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  $('theme').setAttribute('aria-pressed', t === 'dark');
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked: the choice lasts for this visit only */ }
}
/** Open in the remembered theme (light if none) and wire the Dark view button. */
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
  setTheme(saved === 'dark' ? 'dark' : 'light');
  $('theme').onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
}
let motionOn = !RM;                       /* dots and test charges move; off under reduced motion or after Freeze dots */
let rafId = 0;
/** Mark the page frozen (stops the CSS pulse too) and press the Freeze dots button when motion is off. */
function showMotion() {
  document.documentElement.classList.toggle('frozen', !motionOn);
  $('motion').setAttribute('aria-pressed', !motionOn);
}
/** Wire the Freeze dots button (WCAG 2.2 SC 2.3.3); frozen, the dots stand still and each test charge shows its whole walk. */
function initMotion() {
  $('motion').onclick = function () {
    motionOn = !motionOn;
    walkers.forEach(function (w) { w.restart(); });
    tickers.forEach(function (k) { if (k.motion) k.motion(); });
    if (motionOn && !rafId) rafId = requestAnimationFrame(frame);
    showMotion();
  };
  showMotion();
  if (motionOn) rafId = requestAnimationFrame(frame);
}
// ── END THEME AND MOTION ─────────────────────────────────────────────────────────────────────────

// ── GEOMETRY ─────────────────────────────────────────────────────────────────────────────────────
/* Polylines are lists of [x, y] in viewBox px. A prepared path also holds the distance to each vertex, computed once. */
/** Length of a polyline (px). */
function polyLen(p) { let L = 0; for (let k = 1; k < p.length; k++) L += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return L; }
/** A polyline with its cumulative vertex distances (px) and length, for ptAt. */
function prepPath(p) {
  const cum = [0];
  for (let k = 1; k < p.length; k++) cum.push(cum[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
  return { pts: p, cum: cum, L: cum[cum.length - 1] };
}
/** Point a distance d (px) along a prepared path. */
function ptAt(P, d) {
  const p = P.pts, c = P.cum;
  for (let k = 1; k < p.length; k++) {
    if (d <= c[k]) { const f = c[k] > c[k - 1] ? (d - c[k - 1]) / (c[k] - c[k - 1]) : 0; return [p[k - 1][0] + (p[k][0] - p[k - 1][0]) * f, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * f]; }
  }
  return p[p.length - 1];
}
/** SVG path data of a polyline. */
function pathD(p) { return 'M' + p.map(function (q) { return q[0] + ',' + q[1]; }).join(' L'); }
// ── END GEOMETRY ─────────────────────────────────────────────────────────────────────────────────

// ── DOTS AND TEST CHARGE ─────────────────────────────────────────────────────────────────────────
const tickers = [], walkers = [];         /* everything with place(t) is moved each frame; walkers also restart on Freeze */
let lastT = 0;                            /* s, time of the last drawn frame */
/** Dots moving along path pts in layer at a density set by the current I (A); style DOT_STYLE.plain or .colour, cls
    overrides the style's colour class ('f-in', 'f-out', 'f-pur'). */
function Flow(layer, pts, I, style, cls) {
  const st = style || DOT_STYLE.plain;
  const f = { P: prepPath(pts), dots: [], ph: (tickers.length * DOT_PHASE_STEP) % DOT_PHASE_MAX, on: true };
  /** Set the current (A): the number of dots follows it. */
  f.set = function (i) {
    const want = i > DOT_I_MIN ? Math.round(f.P.L / Math.max(st.gapMin, st.gapPerA / i)) : 0;
    while (f.dots.length < want) {
      f.dots.push(layer.appendChild(S('circle', { r: st.r, 'class': cls || st.cls, stroke: st.ring ? 'var(--bg)' : null,
        'stroke-width': st.ring || null, opacity: f.on ? 1 : 0 })));
    }
    while (f.dots.length > want) f.dots.pop().remove();
    f.place(lastT);
  };
  /** Show or hide the dots. */
  f.show = function (on) { if (on === f.on) return; f.on = on; f.dots.forEach(function (c) { c.setAttribute('opacity', on ? 1 : 0); }); };
  /** Put the dots where they are at time t (s). */
  f.place = function (t) {
    const n = f.dots.length; if (!n) return;
    const g = f.P.L / n, off = (t * DOT_SPEED + f.ph) % f.P.L;
    for (let k = 0; k < n; k++) { const q = ptAt(f.P, (off + k * g) % f.P.L); f.dots[k].setAttribute('cx', q[0].toFixed(1)); f.dots[k].setAttribute('cy', q[1].toFixed(1)); }
  };
  f.set(I);
  tickers.push(f);
  return f;
}
/** The positive test charge +q: walks a closed path and drives a potential graph. */
function Walker(layer) {
  const g = layer.appendChild(S('g', { 'aria-hidden': 'true' }, [S('circle', { r: WALKER_R, 'class': 'f-acc', stroke: 'var(--bg)', 'stroke-width': 2 }),
    S('text', { y: 5, 'text-anchor': 'middle', 'font-size': WALKER_FONT, 'font-weight': 700, 'class': 'bgf' }, ['+q'])]));
  g.style.display = 'none';
  const w = { g: g, P: null, t0: 0, on: false, graph: null };
  /** Distance walked at time t (ms), resting WALK_REST px at the end of each lap. */
  w.dist = function (t) { return Math.min(((t - w.t0) / 1000 * WALK_SPEED) % (w.P.L + WALK_REST), w.P.L); };
  /** Draw the charge (and the graph's marker) at distance d. */
  w.at = function (d) {
    const q = ptAt(w.P, d);
    g.setAttribute('transform', 'translate(' + q[0].toFixed(1) + ',' + q[1].toFixed(1) + ')');
    if (w.graph) w.graph.pos(d);
  };
  /** Walk this walk ({pts, L}; null hides it), optionally moving a graph's marker with it. keep: the same loop with new
      values (a lab slider), so the charge goes on from the distance it had reached instead of starting again. */
  w.set = function (walk, graph, keep) {
    const was = w.on;
    w.P = walk ? prepPath(walk.pts) : null; w.graph = graph || null; w.on = !!walk;
    g.style.display = walk ? '' : 'none';
    if (keep && was && w.on && motionOn) w.at(w.dist(performance.now()));
    else w.restart();
  };
  /** Start again from the beginning; with motion off, wait at the start with the whole graph drawn. */
  w.restart = function () {
    w.t0 = performance.now();
    if (!w.on) return;
    const q = w.P.pts[0];
    g.setAttribute('transform', 'translate(' + q[0] + ',' + q[1] + ')');
    if (w.graph) w.graph.pos(motionOn ? 0 : w.P.L);
  };
  /** Frame hook. */
  w.place = function (t, ms) { if (w.on && w.P.L) w.at(w.dist(ms)); };
  walkers.push(w); tickers.push(w);
  return w;
}
/** One animation frame: move every dot, test charge and frame hook. */
function frame(ms) {
  rafId = 0;
  if (!motionOn) return;
  lastT = ms / 1000;
  for (let k = 0; k < tickers.length; k++) tickers[k].place(lastT, ms);
  rafId = requestAnimationFrame(frame);
}
// ── END DOTS AND TEST CHARGE ─────────────────────────────────────────────────────────────────────

// ── POTENTIAL GRAPH ──────────────────────────────────────────────────────────────────────────────
/* Potential of the test charge (V, up) against distance walked (px, right). */
let graphCount = 0;
/** Potential graph in an SVG: set(walk, v0, vmax) draws the profile, pos(d) reveals it up to distance d. */
function Graph(svg) {
  const id = 'gc' + (graphCount++);
  const clip = S('rect', { x: 0, y: 0, width: GX0, height: GRAPH_H });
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
  /** Draw the profile of a walk starting at potential v0 (V), scaled to vmax (V); null clears the graph. */
  G.set = function (walk, v0, vmax) {
    if (!walk) { setKids(tr, []); setKids(ticks, []); dot.style.display = 'none'; G.pts = []; return; }
    const lv = walk.levels(v0);
    G.L = walk.L; G.vmax = vmax || Math.max.apply(null, [1].concat(lv));
    const P = [[0, v0]], parts = [];
    let v = v0;
    walk.segs.forEach(function (s) {
      parts.push({ x0: P[P.length - 1][0], x1: s.d0, va: v, vb: v, c: null }); P.push([s.d0, v]);
      parts.push({ x0: s.d0, x1: s.d1, va: v, vb: v + s.dv, c: Math.abs(s.dv) < DV_ZERO ? null : s.dv > 0 ? 'var(--c-in)' : 'var(--c-out)' });
      v += s.dv; P.push([s.d1, v]);
    });
    parts.push({ x0: P[P.length - 1][0], x1: G.L, va: v, vb: v, c: null });
    G.pts = P.concat([[G.L, v]]);
    setKids(tr, parts.map(function (p) {
      return S('line', { x1: xp(p.x0).toFixed(1), y1: yp(p.va).toFixed(1), x2: xp(p.x1).toFixed(1), y2: yp(p.vb).toFixed(1), stroke: p.c || 'var(--ink2)',
        'stroke-width': p.c ? TRACE_W : FLAT_W, 'stroke-linecap': 'round' });
    }));
    const marks = lv.map(function (x) { return +x.toFixed(2); }).filter(function (x, k, a) { return a.indexOf(x) === k; });
    setKids(ticks, marks.map(function (x) {
      return [S('line', { x1: GX0 - 5, x2: GX1, y1: yp(x), y2: yp(x), 'class': 'gridl' }),
        S('text', { x: GX0 - 9, y: yp(x) + 5, 'class': 'ts', 'text-anchor': 'end' }, [fmtV(x)])];
    }));
    G.pos(0);
  };
  /** Reveal the profile up to distance d (px) and put the marker there. */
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
// ── END POTENTIAL GRAPH ──────────────────────────────────────────────────────────────────────────

// ── NARRATION AUDIO ──────────────────────────────────────────────────────────────────────────────
/* One clip plays at a time and belongs to one player. Stopping a clip never moves any player on.
   Site build (C22 v2.0.0, as C17 v2.0.0): each stage's narration is its recorded clips, one per sentence (CLIPS, from build.py), played
   in order with the page's short pause between sentences; the page spoke each sentence with the browser's voice. */
const PIECE_GAP_MS = 120;                 /* ms of silence between two sentences of one stage (the page's pause) */
let audio = null, audioOwner = null, gapTimer = null;
/** Play the clips srcs (data URIs, one per sentence) in order for player owner; done() after the last ends, fail() if
    one cannot play. */
function playClip(srcs, owner, done, fail) {
  stopClip();
  if (!srcs || !srcs.length || srcs.some(function (s) { return !s; })) { fail(); return; }
  let k = 0;
  /** Play sentence k, then the next after the pause, then done(). */
  const one = function () {
    const a = new Audio(srcs[k]);
    audio = a; audioOwner = owner;
    /** Whether clip a is still the one playing (a stopped clip's late events are ignored). */
    const mine = function () { return audio === a; };
    /** Clip finished: the next sentence after the pause, or release and tell the owner. */
    a.onended = function () {
      if (!mine()) return;
      if (++k < srcs.length) { gapTimer = setTimeout(function () { gapTimer = null; if (mine()) one(); }, PIECE_GAP_MS); return; }
      audio = null; audioOwner = null; done();
    };
    /** Clip could not load: release it and tell the owner. */
    a.onerror = function () { if (mine()) { audio = null; audioOwner = null; fail(); } };
    a.play().catch(function () { if (mine()) { a.pause(); audio = null; audioOwner = null; fail(); } });
  };
  one();
}
/** Stop the clip that is playing (only owner's clip, if owner is given). */
function stopClip(owner) {
  if (!audio || (owner && audioOwner !== owner)) return;
  const a = audio;
  audio = null; audioOwner = null;
  clearTimeout(gapTimer); gapTimer = null;
  a.onended = null; a.onerror = null; a.pause();
}
/** The page reports no progress inside a stage's narration (its player asks; null means none). */
function clipFrac() { return null; }
addEventListener('pagehide', function () { stopClip(); });
// ── END NARRATION AUDIO ──────────────────────────────────────────────────────────────────────────

// ── NARRATION TEXT ───────────────────────────────────────────────────────────────────────────────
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
// ── END NARRATION TEXT ───────────────────────────────────────────────────────────────────────────

// ── STAGED PLAYER ────────────────────────────────────────────────────────────────────────────────
/* Restart / Back / Play / Next, "Stage n of N", Voice on, progress bar and pips under each figure. */
let activePlayer = null;                  /* the player that is playing, if any: at most one */
const reservers = [];                     /* each player's caption-height reservation, rerun when the window is resized */
let resizeQueued = false;
/** Rerun every caption reservation once per animation frame after a resize. */
function onResize() {
  if (resizeQueued) return;
  resizeQueued = true;
  requestAnimationFrame(function () { resizeQueued = false; reservers.forEach(function (r) { r(); }); });
}
/** Player for the box data-p=p, narration N (one text per stage), clips C, and render(stage, rows). Returns the player. */
function Player(p, N, C, render) {
  const box = document.querySelector('[data-p="' + p + '"]'), txt = box.querySelector('.txt'), cue = box.querySelector('.cue'), ctl = box.querySelector('.ctl');
  const nar = txt.closest('.nar');
  const rs = H('button', { 'class': 'rs', 'aria-label': 'Restart from stage 1' }, ['↺ Restart']);
  const back = H('button', { 'class': 'b', 'aria-label': 'Back' }, ['◀ Back']), pl = H('button', { 'class': 'pri pl' }, ['▶ Play']);
  const nx = H('button', { 'class': 'n', 'aria-label': 'Next' }, ['Next ▶']), pos = H('span', { 'class': 'pos' });
  const spk = H('input', { type: 'checkbox', role: 'switch', 'class': 'spk' });   /* Voice on: Play speaks each stage; off: read silently */
  spk.checked = true;
  append(ctl, [rs, back, pl, nx, pos, H('label', { 'class': 'vo' }, [spk, ' Voice on'])]);
  const bar = H('i'), pips = N.map(function () { return H('span'); });
  const err = H('p', { 'class': 'clip-err', role: 'alert' });
  err.hidden = true;
  ctl.after(H('div', { 'class': 'bar' }, [bar]), H('div', { 'class': 'pips' }, pips), err);
  const rows = Array.prototype.slice.call(box.querySelectorAll('[data-r]'));
  const me = {};
  let st = 0, timer = null, playing = false, tok = 0, voiceOff = null;
  /** Draw the current stage. */
  function show() {
    setNarration(txt, N[st]); cue.textContent = st + 1; pos.textContent = 'Stage ' + (st + 1) + ' of ' + N.length;
    pips.forEach(function (e, k) { e.classList.toggle('on', k <= st); });
    render(st, rows);
  }
  /** Stop playing (and this player's clip). */
  function stop() {
    playing = false; clearTimeout(timer); tok++; voiceOff = null; pl.textContent = '▶ Play';
    bar.style.transition = 'none'; bar.style.width = '0';
    stopClip(me);
    if (activePlayer === me) activePlayer = null;
  }
  /** A clip that would not play: stop, and say so under the controls. */
  function failed(k) {
    stop();
    err.textContent = 'The narration for stage ' + (k + 1) + ' did not play. Its text is shown above. Press Play to try again, or switch Voice off to go on without sound.';
    err.hidden = false;
  }
  /** Play the current stage; move on when its time is up and, with Voice on, its own clip has ended. */
  function run() {
    const my = ++tok, k = st;
    err.hidden = true;
    bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth;
    bar.style.transition = 'width ' + STAGE_MS + 'ms linear'; bar.style.width = '100%';
    let tDone = false, sDone = !spk.checked;
    const next = function () { if (my !== tok || !tDone || !sDone) return; if (st < N.length - 1) { st++; show(); run(); } else stop(); };
    voiceOff = function () { sDone = true; next(); };
    timer = setTimeout(function () { tDone = true; next(); }, STAGE_MS);
    if (!sDone) playClip(C[k], me, function () { if (my === tok) { sDone = true; next(); } }, function () { if (my === tok) failed(k); });
  }
  /** Start playing from the current stage, stopping any other player first. */
  function play() {
    if (activePlayer && activePlayer !== me) activePlayer.stop();
    activePlayer = me; playing = true; pl.textContent = '❚❚ Pause'; show(); run();
  }
  pl.onclick = function () { if (playing) stop(); else play(); };
  rs.onclick = function () { stop(); st = 0; play(); };
  nx.onclick = function () { stop(); st = Math.min(N.length - 1, st + 1); show(); };
  back.onclick = function () { stop(); st = Math.max(0, st - 1); show(); };
  spk.onchange = function () { if (!spk.checked && playing) { stopClip(me); if (voiceOff) voiceOff(); } };
  box.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { nx.click(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { back.click(); e.preventDefault(); }
  });
  /** Hold the narration box at the height of its longest caption at the current width. */
  function reserve() {
    nar.style.minHeight = '';
    let h = 0;
    N.forEach(function (s) { setNarration(txt, s); h = Math.max(h, nar.offsetHeight); });
    nar.style.minHeight = h + 'px';
    setNarration(txt, N[st]);
  }
  me.stop = stop;
  /** Fraction of this player's clip played, or null. */
  me.clipFrac = function () { return clipFrac(me); };
  /** Whether this player is playing. */
  me.playing = function () { return playing; };
  if (!reservers.length) window.addEventListener('resize', onResize);
  reservers.push(reserve);
  reserve();
  show();
  return me;
}
/** Show side-panel rows 0..n and mark row cur. */
function rowsUpTo(rows, n, cur) {
  const c = cur === undefined ? n : cur;
  rows.forEach(function (r) { const k = +r.dataset.r; r.classList.toggle('on', k <= n); r.classList.toggle('cur', k === c); });
}
/** Show or hide an SVG group by its opacity (the .fade class animates it). */
function vis(id, on) { const e = $(id); if (e) e.setAttribute('opacity', on ? 1 : 0); }
/** Summary player: list items li of host appear one per stage. */
function summaryPlayer(p, N, C, host) {
  const li = Array.prototype.slice.call(document.querySelectorAll(host + ' li'));
  return Player(p, N, C, function (st) { li.forEach(function (e, k) { e.classList.toggle('on', k <= st); e.classList.toggle('cur', k === st); }); });
}
// ── END STAGED PLAYER ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Markup: each question is <div class="q" data-why="Slide n: ..."> with its text and <span class="opts"> of choice
   buttons; the right one carries data-ok. A choice is checked at once; the feedback names the slide that teaches it. */
/** Wire the exit ticket in host (id). */
function exitTicket(host) {
  document.querySelectorAll('#' + host + ' .q').forEach(function (q) {
    const fb = H('p', { 'class': 'fb', 'aria-live': 'polite' });
    q.appendChild(fb);
    q.querySelector('.opts').onclick = function (e) {
      const b = e.target.closest('button'); if (!b) return;
      q.querySelectorAll('.opts button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      const ok = b.hasAttribute('data-ok');
      setKids(fb, [H('b', { 'class': ok ? 'ok' : 'warn' }, [ok ? '✓ Right. ' : '✗ Not this one. ']), q.dataset.why]);
    };
  });
}
// ── END EXIT TICKET ──────────────────────────────────────────────────────────────────────────────

// ── YOUR TURN ────────────────────────────────────────────────────────────────────────────────────
/* A numeric problem: fields [{k, label (DOM kids), ans, unit}], tol (same unit), wrong [{k, val, msg}] (a known wrong
   answer and the error it shows), hint(k) (feedback for any other wrong value), solution (DOM kids). Input is refused,
   with the reason, if it is not a number; nothing is marked until every field holds one. */
const NUM_RE = /^[+\-−]?(\d+(\.\d*)?|\.\d+)$/;   /* a plain decimal number, true minus allowed */
/** Build the Your-turn problem spec in host (id). */
function yourTurn(host, spec) {
  const box = $(host), fb = H('div', { 'class': 'fb', 'aria-live': 'polite' }), sol = H('div', { 'class': 'sol' }, spec.solution);
  sol.hidden = true;
  const ins = {}, marks = {};
  const rows = spec.fields.map(function (f) {
    ins[f.k] = H('input', { type: 'text', inputmode: 'decimal', id: host + '-' + f.k, autocomplete: 'off', size: 6 });
    marks[f.k] = H('span', { 'class': 'mark', 'aria-live': 'polite' });
    return H('div', { 'class': 'yt-row' }, [H('label', { 'for': host + '-' + f.k }, f.label), ins[f.k], ' ' + f.unit, marks[f.k]]);
  });
  const check = H('button', { 'class': 'pri' }, ['Check']), show = H('button', {}, ['Show solution']);
  append(box, [rows, H('p', {}, [check, ' ', show]), fb, sol]);
  check.onclick = function () {
    const val = {}, bad = [];
    spec.fields.forEach(function (f) {
      const s = ins[f.k].value.trim().replace('−', '-');
      if (NUM_RE.test(s)) val[f.k] = parseFloat(s); else bad.push(f);
    });
    if (bad.length) {
      setKids(fb, [H('span', { 'class': 'warn' }, ['Enter a number in every box first (', bad.map(function (f) { return f.name; }).join(', '), ').'])]);
      return;
    }
    const msgs = [];
    let right = 0;
    spec.fields.forEach(function (f) {
      const ok = Math.abs(val[f.k] - f.ans) <= spec.tol;
      if (ok) right++;
      marks[f.k].textContent = ok ? ' ✓ right' : ' ✗ not yet';
      marks[f.k].className = 'mark ' + (ok ? 'ok' : 'warn');
      if (ok) return;
      const w = (spec.wrong || []).find(function (x) { return x.k === f.k && Math.abs(val[f.k] - x.val) <= spec.tol; });
      msgs.push(H('p', {}, [H('b', {}, [f.name + ': ']), w ? w.msg : spec.hint(f.k)]));
    });
    setKids(fb, right === spec.fields.length ? [H('p', { 'class': 'ok' }, [spec.done])] : msgs);
  };
  show.onclick = function () { sol.hidden = false; };
}
// ── END YOUR TURN ────────────────────────────────────────────────────────────────────────────────

// ── EXPERIMENT CARDS ─────────────────────────────────────────────────────────────────────────────
/** Experiment cards in #exps from EXP [{h, p, set(), a}]: Set up loads the lab and scrolls to it; Show result reveals a. */
function experimentCards(EXP) {
  setKids($('exps'), EXP.map(function (x, i) {
    return H('div', { 'class': 'card' }, [H('h4', {}, x.h), H('p', {}, x.p),
      H('p', {}, [H('button', { 'class': 'pri', 'data-set': i }, ['Set up in the lab']), ' ', H('button', { 'data-ans': i }, ['Show result'])]),
      H('p', { 'class': 'ans', id: 'ea' + i, hidden: '' }, x.a)]);
  }));
  $('exps').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) { EXP[+b.dataset.set].set(); $('lab').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
    if (b.dataset.ans) $('ea' + b.dataset.ans).hidden = false;
  };
}
// ── END EXPERIMENT CARDS ─────────────────────────────────────────────────────────────────────────
