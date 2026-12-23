/* PAGE SHELL v0.6 (shell/v06/shell.js)
   The scrolling-page player of the ECE 2003 KCL and KVL lectures (C3a and C3b from v3.6.0). Shell v05 (0.5.0) stays as
   it is, so the fourteen pages built from it rebuild byte for byte. 0.5.0 gave: one narration player at a time; Play at
   the last stage plays it; Voice off stops the clip; a failed clip is said on screen; a slider keeps the test charge
   walking; solid dots; Freeze dots stops the pulse; one copy of the experiment cards, exit ticket and Your-turn.
   0.6.0 (fix pass to v3.6.0, briefing 2026-12-23_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.6.0_fixpass.md):
   - the narration box holds every caption of its player stacked in one grid cell (only the current one visible), so it
     is as tall as its longest caption in the font actually shown, with no measuring script: identical layout on every
     load, before and after the web font arrives, and no forced layouts at start (VIS-C3A-020, VIS-C3B-012, CQ-C3B-013);
   - the failed-clip line clears on Next, Back, any player's controls and Voice off (ruling 13, DEFECT-C3A-010);
   - Your-turn: the stated tolerance includes its edge; a refused Check clears every mark; field names and messages
     written x_{ab} or x_ab show as italic x with subscript ab; entries are bounded in length; inputs line up in one
     column; an optional figure sits beside the inputs (DEFECT-C3A-011..013, C3B-012..014, SEC-C3A-006, SEC-C3B-013,
     VIS-C3A-021, PPR-C3A-018, PPR-C3B-015);
   - the header buttons show their state in words (VIS-C3A-019); Freeze dots also stops the row slide-in (CQ-C3B-018);
   - hidden dot streams are not moved each frame; dot spacing is computed when the current changes (CQ-C3A-014, 021,
     CQ-C3B-015); walker and graph drawing sizes are named constants (CQ-C3A-010, CQ-C3B-004).
   Uses from core/v2/circuit_core.js: $, H, S, M, append, setKids, num, fmtV. The lecture supplies NOTES and CLIPS (one
   list per player) and startLecture(). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SHELL_VERSION = '0.6.0';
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
const MS_PER_S = 1000;                    /* ms in one second (timestamps are ms, speeds are per second) */
const WALKER_RING = 2;                    /* px, page-coloured edge of the test charge disc */
const WALKER_TEXT_DY = 5;                 /* px, baseline of "+q" below the disc centre */
const LABEL_WEIGHT = 700;                 /* font weight of the "+q" label */
const GRAPH_DOT_R = 7;                    /* px, the graph's position marker */
const GRAPH_AXIS_W = 1.5;                 /* px, graph axis stroke */
const GRAPH_TOP = 18;                     /* px, top end of the potential axis */
const GRAPH_VLABEL_DX = 8, GRAPH_VLABEL_Y = 14;   /* px: "V" axis label left of the axis, and its baseline */
const GRAPH_XLABEL_Y = 178;               /* px, baseline of "position around the loop" */
const GRAPH_TICK_DX = 5;                  /* px, grid line starts this far left of the axis */
const GRAPH_TICKLABEL_DX = 9, GRAPH_TICKLABEL_DY = 5;   /* px: tick value left of the axis, baseline below the grid line */
const GRAPH_CLIP_PAD = 6;                 /* px of trace shown past the marker, so the marker's half is not cut */
const YT_MAX_LEN = 12;                    /* characters: longest Your-turn entry accepted (SEC-C3A-006, SEC-C3B-013) */
const YT_TOL_EDGE = 1e-9;                 /* relative slack so an entry exactly at the stated ± tolerance is accepted (binary rounding) */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ── END CONSTANTS ────────────────────────────────────────────────────────────────────────────────

// ── THEME AND MOTION ─────────────────────────────────────────────────────────────────────────────
/** Show a toggle button's state in words beside its constant name: "· on" or "· off" (VIS-C3A-019; the name stays
    constant for assistive technology, which reads aria-pressed, so the word is aria-hidden). */
function showToggle(btn, on) {
  btn.setAttribute('aria-pressed', on);
  let w = btn.querySelector('.tstate');
  if (!w) { w = H('span', { 'class': 'tstate', 'aria-hidden': 'true' }); btn.appendChild(w); }
  w.textContent = on ? ' · on' : ' · off';
}
/** Apply a theme, mark the Dark view button on when dark, and remember it for every ECE 2003 lecture. */
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  showToggle($('theme'), t === 'dark');
  try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* storage blocked: the choice lasts for this visit only */ }
}
/** Open in the remembered theme (light if none) and wire the Dark view button. */
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
  setTheme(saved === 'dark' ? 'dark' : 'light');
  /** Dark view button: switch theme. */
  $('theme').onclick = function () { setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); };
}
let motionOn = !RM;                       /* dots and test charges move; off under reduced motion or after Freeze dots */
let rafId = 0;
/** Mark the page frozen (stops the CSS pulse and row slide-in too) and mark Freeze dots on when motion is off. */
function showMotion() {
  document.documentElement.classList.toggle('frozen', !motionOn);
  showToggle($('motion'), !motionOn);
}
/** Wire the Freeze dots button (WCAG 2.2 SC 2.3.3); frozen, the dots stand still and each test charge shows its whole walk. */
function initMotion() {
  /** Freeze dots button: stop or restart every moving part. */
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
  const f = { P: prepPath(pts), dots: [], gap: 0, ph: (tickers.length * DOT_PHASE_STEP) % DOT_PHASE_MAX, on: true };
  /** Set the current (A): the number of dots, and their spacing (px), follow it. */
  f.set = function (i) {
    const want = i > DOT_I_MIN ? Math.round(f.P.L / Math.max(st.gapMin, st.gapPerA / i)) : 0;
    while (f.dots.length < want) {
      f.dots.push(layer.appendChild(S('circle', { r: st.r, 'class': cls || st.cls, stroke: st.ring ? 'var(--bg)' : null,
        'stroke-width': st.ring || null, opacity: f.on ? 1 : 0 })));
    }
    while (f.dots.length > want) f.dots.pop().remove();
    f.gap = want ? f.P.L / want : 0;
    f.place(lastT);
  };
  /** Show or hide the dots; shown again, they are put where they belong now (hidden dots are not moved each frame). */
  f.show = function (on) {
    if (on === f.on) return;
    f.on = on;
    if (on) f.place(lastT);
    f.dots.forEach(function (c) { c.setAttribute('opacity', on ? 1 : 0); });
  };
  /** Put the dots where they are at time t (s); nothing to do while hidden. */
  f.place = function (t) {
    const n = f.dots.length; if (!n || !f.on) return;
    const off = (t * DOT_SPEED + f.ph) % f.P.L;
    for (let k = 0; k < n; k++) { const q = ptAt(f.P, (off + k * f.gap) % f.P.L); f.dots[k].setAttribute('cx', q[0].toFixed(1)); f.dots[k].setAttribute('cy', q[1].toFixed(1)); }
  };
  f.set(I);
  tickers.push(f);
  return f;
}
/** The positive test charge +q: walks a closed path and drives a potential graph. */
function Walker(layer) {
  const g = layer.appendChild(S('g', { 'aria-hidden': 'true' }, [S('circle', { r: WALKER_R, 'class': 'f-acc', stroke: 'var(--bg)', 'stroke-width': WALKER_RING }),
    S('text', { y: WALKER_TEXT_DY, 'text-anchor': 'middle', 'font-size': WALKER_FONT, 'font-weight': LABEL_WEIGHT, 'class': 'bgf' }, ['+q'])]));
  g.style.display = 'none';
  const w = { g: g, P: null, t0: 0, on: false, graph: null };
  /** Distance walked at time t (ms), resting WALK_REST px at the end of each lap. */
  w.dist = function (t) { return Math.min(((t - w.t0) / MS_PER_S * WALK_SPEED) % (w.P.L + WALK_REST), w.P.L); };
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
  /** Frame hook: t (s) unused, ms the frame time. */
  w.place = function (t, ms) { if (w.on && w.P.L) w.at(w.dist(ms)); };
  walkers.push(w); tickers.push(w);
  return w;
}
/** One animation frame: move every dot, test charge and frame hook. */
function frame(ms) {
  rafId = 0;
  if (!motionOn) return;
  lastT = ms / MS_PER_S;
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
  const dot = S('circle', { r: GRAPH_DOT_R, 'class': 'f-acc dot' });
  dot.style.display = 'none';
  append(svg, [S('defs', {}, [S('clipPath', { id: id }, [clip])]),
    S('text', { x: GX0 - GRAPH_VLABEL_DX, y: GRAPH_VLABEL_Y, 'class': 'ts', 'text-anchor': 'end' }, ['V']),
    S('line', { x1: GX0, y1: GRAPH_TOP, x2: GX0, y2: GYB, 'class': 'wire', 'stroke-width': GRAPH_AXIS_W }),
    S('line', { x1: GX0, y1: GYB, x2: GX1, y2: GYB, 'class': 'wire', 'stroke-width': GRAPH_AXIS_W }),
    S('text', { x: (GX0 + GX1) / 2, y: GRAPH_XLABEL_Y, 'class': 'ts', 'text-anchor': 'middle' }, ['position around the loop']),
    ticks, tr, dot]);
  const G = { L: 1, vmax: 1, pts: [] };
  /** Graph x (px) of distance d walked (px). */
  const xp = function (d) { return GX0 + (GX1 - GX0) * d / G.L; };
  /** Graph y (px) of potential v (V, up). */
  const yp = function (v) { return GYB - GH * v / G.vmax; };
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
      return [S('line', { x1: GX0 - GRAPH_TICK_DX, x2: GX1, y1: yp(x), y2: yp(x), 'class': 'gridl' }),
        S('text', { x: GX0 - GRAPH_TICKLABEL_DX, y: yp(x) + GRAPH_TICKLABEL_DY, 'class': 'ts', 'text-anchor': 'end' }, [fmtV(x)])];
    }));
    G.pos(0);
  };
  /** Reveal the profile up to distance d (px) and put the marker there. */
  G.pos = function (d) {
    clip.setAttribute('width', xp(d) + GRAPH_CLIP_PAD);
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
/* One clip plays at a time and belongs to one player. Stopping a clip never moves any player on. */
let audio = null, audioOwner = null;
/** Play clip src (data URI) for player owner; done() when it ends, fail() if it cannot play. */
function playClip(src, owner, done, fail) {
  stopClip();
  if (!src) { fail(); return; }
  const a = new Audio(src);
  audio = a; audioOwner = owner;
  /** Whether clip a is still the one playing (a stopped clip's late events are ignored). */
  const mine = function () { return audio === a; };
  /** Clip finished: release it and tell the owner. */
  a.onended = function () { if (mine()) { audio = null; audioOwner = null; done(); } };
  /** Clip could not load: release it and tell the owner. */
  a.onerror = function () { if (mine()) { audio = null; audioOwner = null; fail(); } };
  a.play().catch(function () { if (mine()) { a.pause(); audio = null; audioOwner = null; fail(); } });
}
/** Stop the clip that is playing (only owner's clip, if owner is given). */
function stopClip(owner) {
  if (!audio || (owner && audioOwner !== owner)) return;
  const a = audio;
  audio = null; audioOwner = null;
  a.onended = null; a.onerror = null; a.pause();
}
/** Fraction (0–1) of owner's clip played so far, or null when owner has no clip playing. */
function clipFrac(owner) { return audio && audioOwner === owner && audio.duration > 0 ? audio.currentTime / audio.duration : null; }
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
/* Restart / Back / Play / Next, "Stage n of N", Voice on, progress bar and pips under each figure.
   Fixed caption zone (rules 17): the shell moves the markup's cue and caption (.nar > .cue + .txt) into a live layer
   and stacks, in the same grid cell, one hidden copy of every caption of the player (.nar-size, aria-hidden,
   visibility hidden). The box is therefore always as tall as its longest caption in the font on screen, re-flowing by
   itself when the web font arrives or the width changes; no script measures it (VIS-C3A-020, VIS-C3B-012, CQ-C3B-013). */
let activePlayer = null;                  /* the player that is playing, if any: at most one */
const clipErrors = [];                    /* every player's failed-clip line */
/** Hide every player's failed-clip line (ruling 13: any player's control, Next, Back or Voice off clears it). */
function clearClipErrors() { clipErrors.forEach(function (e) { e.hidden = true; }); }
/** Stack the live caption and a hidden copy of each caption N in the narration box nar (see the section note). */
function stackCaptions(nar, cue, txt, N) {
  const live = H('div', { 'class': 'nar-live' });
  nar.insertBefore(live, cue);
  append(live, [cue, txt]);
  N.forEach(function (s, k) {
    const t = H('span', { 'class': 'stxt' });
    setNarration(t, s);
    nar.appendChild(H('div', { 'class': 'nar-size', 'aria-hidden': 'true' }, [H('span', { 'class': 'cue' }, [String(k + 1)]), t]));
  });
}
/** Player for the box data-p=p, narration N (one text per stage), clips C, and render(stage, rows). Returns the player. */
function Player(p, N, C, render) {
  const box = document.querySelector('[data-p="' + p + '"]'), txt = box.querySelector('.txt'), cue = box.querySelector('.cue'), ctl = box.querySelector('.ctl');
  stackCaptions(txt.closest('.nar'), cue, txt, N);
  const rs = H('button', { 'class': 'rs', 'aria-label': 'Restart from stage 1' }, ['↺ Restart']);
  const back = H('button', { 'class': 'b', 'aria-label': 'Back' }, ['◀ Back']), pl = H('button', { 'class': 'pri pl' }, ['▶ Play']);
  const nx = H('button', { 'class': 'n', 'aria-label': 'Next' }, ['Next ▶']), pos = H('span', { 'class': 'pos' });
  const spk = H('input', { type: 'checkbox', role: 'switch', 'class': 'spk' });   /* Voice on: Play speaks each stage; off: read silently */
  spk.checked = true;
  append(ctl, [rs, back, pl, nx, pos, H('label', { 'class': 'vo' }, [spk, ' Voice on'])]);
  const bar = H('i'), pips = N.map(function () { return H('span'); });
  const err = H('p', { 'class': 'clip-err', role: 'alert' });
  err.hidden = true;
  clipErrors.push(err);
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
    /** Go on to the next stage once both the stage time and its clip are done (and this run is still current). */
    const next = function () { if (my !== tok || !tDone || !sDone) return; if (st < N.length - 1) { st++; show(); run(); } else stop(); };
    /** Voice switched off during this stage: stop waiting for its clip. */
    voiceOff = function () { sDone = true; next(); };
    timer = setTimeout(function () { tDone = true; next(); }, STAGE_MS);
    if (!sDone) playClip(C[k], me, function () { if (my === tok) { sDone = true; next(); } }, function () { if (my === tok) failed(k); });
  }
  /** Start playing from the current stage, stopping any other player first. */
  function play() {
    if (activePlayer && activePlayer !== me) activePlayer.stop();
    activePlayer = me; playing = true; pl.textContent = '❚❚ Pause'; show(); run();
  }
  /** Play / Pause button. */
  pl.onclick = function () { clearClipErrors(); if (playing) stop(); else play(); };
  /** Restart button: from stage 1, playing. */
  rs.onclick = function () { clearClipErrors(); stop(); st = 0; play(); };
  /** Next button: one stage on, stopped. */
  nx.onclick = function () { clearClipErrors(); stop(); st = Math.min(N.length - 1, st + 1); show(); };
  /** Back button: one stage back, stopped. */
  back.onclick = function () { clearClipErrors(); stop(); st = Math.max(0, st - 1); show(); };
  /** Voice on switch: switched off, the clip stops, the stage runs on its timer and any failed-clip line goes. */
  spk.onchange = function () {
    if (spk.checked) return;
    clearClipErrors();
    if (playing) { stopClip(me); if (voiceOff) voiceOff(); }
  };
  /** Arrow keys in the player step like Next and Back (not while typing in an input). */
  box.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { nx.click(); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { back.click(); e.preventDefault(); }
  });
  me.stop = stop;
  /** Fraction of this player's clip played, or null. */
  me.clipFrac = function () { return clipFrac(me); };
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
    /** A choice pressed: mark it chosen and say right or wrong, naming the slide. */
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
/* A numeric problem in host (id). spec keys, every one the function reads:
     fields   [{k (key), name, label (DOM kids), ans (number), unit (text)}]
     tol      the ± tolerance, same unit as the answers; an entry exactly tol away counts as right
     wrong    [{k, val, msg}]: a known wrong answer (matched within tol) and the error it names; optional
     hint(k)  feedback for any other wrong value of field k
     done     text or DOM kids shown when every field is right
     solution DOM kids, shown by Show solution
     figure   optional: an element (e.g. an inline <svg> built with S()) shown beside the inputs; markup may give the
              figure instead as a child of the host with class "yt-fig" (see shell.css .yt-work)
   name, msg, hint(k) and done may be text, in which x_{ab} or x_ab is written as italic x with subscript ab (so
   'v_R2' shows as v with subscript R2), or DOM kids. Entries are trimmed, at most YT_MAX_LEN characters and plain
   decimals; any other entry is refused with the reason, every mark is cleared and nothing is judged. */
const NUM_RE = /^[+\-−]?(\d+(\.\d*)?|\.\d+)$/;   /* a plain decimal number, true minus allowed */
const SYM_RE = /([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g;   /* x_{ab} or x_ab: italic x with subscript ab */
/** DOM kids for a Your-turn text t: x_{ab} / x_ab become <i>x</i><sub>ab</sub>; DOM kids pass through unchanged. */
function symKids(t) {
  if (typeof t !== 'string') return t;
  const out = [];
  let at = 0, m;
  SYM_RE.lastIndex = 0;
  while ((m = SYM_RE.exec(t)) !== null) {
    out.push(t.slice(at, m.index), H('i', {}, [m[1]]), H('sub', {}, [m[2] || m[3]]));
    at = m.index + m[0].length;
  }
  out.push(t.slice(at));
  return out;
}
/** Whether entry v is right for answer ans within tol, the edge included (|v − ans| ≤ tol up to binary rounding). */
function withinTol(v, ans, tol) { return Math.abs(v - ans) <= tol * (1 + YT_TOL_EDGE); }
/** Build the Your-turn problem spec in host (id). */
function yourTurn(host, spec) {
  const box = $(host), fb = H('div', { 'class': 'fb', 'aria-live': 'polite' }), sol = H('div', { 'class': 'sol' }, spec.solution);
  sol.hidden = true;
  const ins = {}, marks = {};
  const rows = spec.fields.map(function (f) {
    ins[f.k] = H('input', { type: 'text', inputmode: 'decimal', id: host + '-' + f.k, autocomplete: 'off', maxlength: YT_MAX_LEN });
    marks[f.k] = H('span', { 'class': 'mark', 'aria-live': 'polite' });
    return H('div', { 'class': 'yt-row' }, [H('label', { 'for': host + '-' + f.k }, f.label), ins[f.k], H('span', { 'class': 'unit' }, [f.unit]), marks[f.k]]);
  });
  const check = H('button', { 'class': 'pri' }, ['Check']), show = H('button', {}, ['Show solution']);
  const fig = spec.figure || box.querySelector('.yt-fig');
  const inputs = H('div', { 'class': 'yt-inputs' }, [H('div', { 'class': 'yt-grid' }, rows), H('p', {}, [check, ' ', show]), fb, sol]);
  append(box, [fig ? H('div', { 'class': 'yt-work' }, [fig, inputs]) : inputs]);
  if (fig) fig.classList.add('yt-fig');
  /** Field name f as DOM kids. */
  const nameOf = function (f) { return symKids(f.name); };
  /** Check: refuse non-numbers (clearing every mark), else mark each field and explain each wrong one. */
  check.onclick = function () {
    const val = {}, bad = [];
    spec.fields.forEach(function (f) {
      const s = ins[f.k].value.trim().replace('−', '-');
      if (s.length <= YT_MAX_LEN && NUM_RE.test(s)) val[f.k] = parseFloat(s); else bad.push(f);
    });
    if (bad.length) {
      spec.fields.forEach(function (f) { marks[f.k].textContent = ''; marks[f.k].className = 'mark'; });
      const names = [];
      bad.forEach(function (f, k) { if (k) names.push(', '); names.push.apply(names, [].concat(nameOf(f))); });
      setKids(fb, [H('span', { 'class': 'warn' }, ['Enter a number in every box first ('].concat(names, [').']))]);
      return;
    }
    const msgs = [];
    let right = 0;
    spec.fields.forEach(function (f) {
      const ok = withinTol(val[f.k], f.ans, spec.tol);
      if (ok) right++;
      marks[f.k].textContent = ok ? ' ✓ right' : ' ✗ not yet';
      marks[f.k].className = 'mark ' + (ok ? 'ok' : 'warn');
      if (ok) return;
      const w = (spec.wrong || []).find(function (x) { return x.k === f.k && withinTol(val[f.k], x.val, spec.tol); });
      msgs.push(H('p', {}, [H('b', {}, [].concat(nameOf(f), [': ']))].concat(symKids(w ? w.msg : spec.hint(f.k)))));
    });
    setKids(fb, right === spec.fields.length ? [H('p', { 'class': 'ok' }, [].concat(symKids(spec.done)))] : msgs);
  };
  /** Show solution button. */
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
  /** Set up loads that experiment into the lab; Show result reveals its answer. */
  $('exps').onclick = function (e) {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.set) { EXP[+b.dataset.set].set(); $('lab').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); }
    if (b.dataset.ans) $('ea' + b.dataset.ans).hidden = false;
  };
}
// ── END EXPERIMENT CARDS ─────────────────────────────────────────────────────────────────────────
