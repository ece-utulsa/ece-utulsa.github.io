/* PAGE SHELL v0.7 (shell/v07/shell.js)
   The scrolling-page player of the ECE 2003 Circuit Analysis lectures C1, C2 and C4 to C14 (Weeks 1 to 4), from the
   Weeks 1–4 fix pass (Director gate summary of 29 Dec 2026, items 1 and 3–13, and Doug's decisions D1, D5 and D7 of the
   same day). Shells v05 and v06 stay as they are, so the pages built from them rebuild byte for byte. 0.7.0 is shell
   0.6.0 (one narration player at a time, captions stacked in one grid cell so the box is sized in the font on screen,
   the failed-clip line cleared by every player control, hidden dots not moved, dot spacing cached, header toggles in
   words, Freeze stops the row slide-in) with:
   - a go-to-stage method on the player: a stage chip renders its stage once and plays it (SH-CQ-002, CQ-W34-X01);
   - the page logic the thirteen lectures each carried, once, here: staged players with stage chips, the checked exit
     ticket, the worksheet (SH-CQ-003, CQ-W34-X03); the KCL lectures' choice ticket, experiment cards, test charge and
     potential graph, unused by these lectures, are left out (SH-CQ-007);
   - worksheet: every box bounded on write (5,000 characters), a stored record checked field by field so one bad field
     never discards the others, the cause named; "Clear my answers" removes this lecture's own stored answers after a
     confirm (SH-SEC-002, SH-TEST-001, D7);
   - exit ticket: an answer exactly at the stated tolerance counts, the tolerance is stated on the page, a mark and the
     score clear when the answer is edited, entries bounded in length (SH-CQ-005, SH-TEST-003, SH-SEC-001);
   - the failed-clip line also clears on a stage chip (SH-CQ-006); clocks: readouts that run on time (the labs' energy
     counters) keep counting while motion is frozen (SH-TEST-002); the frame loop runs only while something moves or
     counts (CQ-C10-001);
   - one subscript helper (x_{ab} or x_ab written as italic x with subscript ab) for chips, captions, messages and the
     Your-turn problem (SH-PPR-002, SH-T-007);
   - the Your-turn problem with Check and Hint and no Show solution (D1), set up from lecture data (YOUR_TURN), its
     answers kept in the worksheet.
   Uses from core/v2/circuit_core.js: $, H, S, append, setKids. The build supplies NOTES, CLIPS, LECTURE_ID,
   LECTURE_TITLE, LECTURE_VERSION and WORKSHEET_KEY; the lecture supplies CHIPS (stage chip names by player) and startLecture(). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SHELL_VERSION = '0.7.0';
const THEME_KEY = 'ece2003-theme';        /* localStorage key shared by the ECE 2003 lectures: "light" or "dark" */
const STAGE_MS = 7500;                    /* ms a stage stays up while playing (longer if its clip is still speaking) */
const DOT_SPEED = 60;                     /* px/s along the wire, current dots (schematic, not to scale) */
const DOT_I_MIN = 1e-6;                   /* A: below this a branch shows no dots */
const DOT_PHASE_STEP = 17;                /* px: start offset between successive dot streams, so they do not move in step */
const DOT_PHASE_MAX = 40;                 /* px: largest start offset */
/* Dot style. Spacing is max(gapMin, gapPerA / i) px: more current, denser dots. r and ring (a page-coloured edge that
   keeps touching dots apart) in px; cls null: the caller names the colour class. */
const DOT_STYLE = { colour: { cls: null, r: 4.6, ring: 1.2, gapMin: 11, gapPerA: 90 } };
const MS_PER_S = 1000;                    /* ms in one second (timestamps are ms, speeds are per second) */
const CLOCK_MS = 250;                     /* ms between two runs of a clock hook (a counter shown to 1 J needs no more) */
const ANSWER_MAX_LEN = 12;                /* characters: longest exit-ticket or Your-turn entry accepted */
const TOL_EDGE = 1e-9;                    /* relative slack so an entry exactly at the stated ± tolerance is accepted (binary rounding) */
const EXIT_TOL = 0.02;                    /* relative tolerance of a numeric exit answer (2 %, stated on the page) */
const PERCENT = 100;                      /* per unit, for stating a relative tolerance in % */
const WS_MAX = 5000;                      /* characters: longest worksheet answer stored or loaded */
const WS_DATE_RE = /^(\d{4}-\d{2}-\d{2})?$/;   /* a worksheet date: empty or yyyy-mm-dd (the date box's value) */
const WS_KEY_MAX = 40;                    /* characters of an unknown stored key shown in a load note */
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const YT_PREFIX = 'yt-';                  /* worksheet keys of Your-turn answers: yt-<problem id>-<field key> */
const YT_RETRY = 'Not yet. Check your working, or press Hint.';   /* Your turn: default message for an unknown wrong value */
const YT_DONE = 'Every answer is right.';   /* Your turn: default message when every answer is right */
const NUM_RE = /^[+\-−]?(\d+(\.\d*)?|\.\d+)$/;   /* a plain decimal number, true minus allowed */
const MINUS_RE = /−/g;                    /* every true minus (U+2212), read as "-" */
const SYM_RE = /([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9]+))/g;   /* x_{ab} or x_ab: italic x with subscript ab */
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
let motionOn = !RM;                       /* dots and figures move; off under reduced motion or after Freeze */
/** Mark the page frozen (stops the CSS pulse and row slide-in too) and mark the Freeze button on when motion is off. */
function showMotion() {
  document.documentElement.classList.toggle('frozen', !motionOn);
  showToggle($('motion'), !motionOn);
}
/** Wire the Freeze button (WCAG 2.2 SC 2.3.3): frozen, the dots and moving figures stand still; clocks go on. */
function initMotion() {
  /** Freeze button: stop or restart every moving part. */
  $('motion').onclick = function () {
    motionOn = !motionOn;
    tickers.forEach(function (k) { if (k.motion) k.motion(); });
    ensureLoop();
    showMotion();
  };
  showMotion();
  ensureLoop();
}
// ── END THEME AND MOTION ─────────────────────────────────────────────────────────────────────────

// ── FRAME LOOP ───────────────────────────────────────────────────────────────────────────────────
/* One requestAnimationFrame loop. Tickers (objects with place(t s, ms) and optionally motion()) move while motion is on;
   clocks (functions of the frame time in ms) run every CLOCK_MS whether or not motion is on, for readouts that count
   time. The loop stops when nothing needs it and starts again when Freeze is released, a ticker or a clock is added. */
let rafId = 0, lastT = 0, lastClock = -Infinity;   /* pending frame request; s, time of the last moving frame; ms, last clock run */
const tickers = [];                       /* everything with place(t) is moved each frame while motion is on */
const clocks = [];                        /* functions run every CLOCK_MS, motion or not */
/** Add tickers (the lectures call tickers.push): the loop starts if it was idle. */
tickers.push = function () { const n = Array.prototype.push.apply(tickers, arguments); ensureLoop(); return n; };
/** Whether the loop has work: something to move (motion on) or a clock. */
function loopWanted() { return (motionOn && tickers.length > 0) || clocks.length > 0; }
/** Request the next frame if the loop has work and none is pending. */
function ensureLoop() { if (!rafId && loopWanted()) rafId = requestAnimationFrame(frame); }
/** Add a clock hook fn(ms): it runs every CLOCK_MS while the page is visible, frozen or not (SH-TEST-002). */
function addClock(fn) { clocks.push(fn); ensureLoop(); }
/** One animation frame: move every ticker (motion on), run the clocks when due, ask for the next frame if needed. */
function frame(ms) {
  rafId = 0;
  if (motionOn) {
    lastT = ms / MS_PER_S;
    for (let k = 0; k < tickers.length; k++) tickers[k].place(lastT, ms);
  }
  if (clocks.length && ms - lastClock >= CLOCK_MS) {
    lastClock = ms;
    for (let k = 0; k < clocks.length; k++) clocks[k](ms);
  }
  ensureLoop();
}
// ── END FRAME LOOP ───────────────────────────────────────────────────────────────────────────────

// ── GEOMETRY ─────────────────────────────────────────────────────────────────────────────────────
/* Polylines are lists of [x, y] in viewBox px. A prepared path also holds the distance to each vertex, computed once. */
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

// ── CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────────
/** Dots moving along path pts in layer at a density set by the current I (A); style DOT_STYLE.colour, cls the colour
    class ('f-blue', 'f-pur', …). */
function Flow(layer, pts, I, style, cls) {
  const st = style || DOT_STYLE.colour;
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
// ── END CHARGE DOTS ──────────────────────────────────────────────────────────────────────────────

// ── NARRATION AUDIO ──────────────────────────────────────────────────────────────────────────────
/* One clip plays at a time and belongs to one player. Stopping a clip never moves any player on.
   Site build (C18 v2.0.0, as C17 v2.0.0): each stage's narration is its recorded clips, one per sentence (CLIPS, from build.py), played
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
addEventListener('pagehide', function () { stopClip(); });
// ── END NARRATION AUDIO ──────────────────────────────────────────────────────────────────────────

// ── SYMBOLS AND SUBSCRIPTS ───────────────────────────────────────────────────────────────────────
/* One notation for every text the shell shows from lecture data (chip names, captions, messages, the Your-turn
   problem): x_{ab} or x_ab is the symbol x in italics with subscript ab, so 'R_eq' shows as R with subscript eq and
   'v_{R2}' as v with subscript R2. Anything else is plain text. */
/** DOM kids for text t: each x_{ab} / x_ab becomes <i>x</i><sub>ab</sub>; a non-string (DOM kids) passes through. */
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
/** Plain words for text t, for aria-labels and the exported file: x_{ab} / x_ab becomes "x ab". */
function symPlain(t) { return String(t).replace(SYM_RE, function (m, x, b, c) { return x + ' ' + (b || c); }); }
/** Put text s into element el with symKids (captions). */
function setNarration(el, s) { setKids(el, [symKids(s)]); }
// ── END SYMBOLS AND SUBSCRIPTS ───────────────────────────────────────────────────────────────────

// ── STAGED PLAYER ────────────────────────────────────────────────────────────────────────────────
/* Restart / Back / Play / Next, "Stage n of N", Voice on, progress bar and pips under each figure.
   Fixed caption zone: the shell moves the markup's cue and caption (.nar > .cue + .txt) into a live layer and stacks,
   in the same grid cell, one hidden copy of every caption of the player (.nar-size, aria-hidden, visibility hidden).
   The box is therefore always as tall as its longest caption in the font on screen, re-flowing by itself when the web
   font arrives or the width changes; no script measures it (SH-CQ-001). */
let activePlayer = null;                  /* the player that is playing, if any: at most one */
const clipErrors = [];                    /* every player's failed-clip line */
/** Hide every player's failed-clip line (any player's control, a chip, Next, Back, Restart or Voice off clears it). */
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
/** Player for the box data-p=p, narration N (one text per stage), clips C, and render(stage from 0). Returns the
    player: stop(), go(k) (stage k from 0, rendered once, then played) and stage() (current stage from 0). */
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
  const me = {};
  let st = 0, timer = null, playing = false, tok = 0, voiceOff = null;
  /** Draw the current stage. */
  function show() {
    setNarration(txt, N[st]); cue.textContent = st + 1; pos.textContent = 'Stage ' + (st + 1) + ' of ' + N.length;
    pips.forEach(function (e, k) { e.classList.toggle('on', k <= st); });
    render(st);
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
  /** Go straight to stage k (from 0) and play it: one render, the failed-clip line cleared (SH-CQ-002). */
  me.go = function (k) { clearClipErrors(); stop(); st = Math.max(0, Math.min(N.length - 1, k)); play(); };
  /** The current stage (from 0). */
  me.stage = function () { return st; };
  show();
  return me;
}
// ── END STAGED PLAYER ────────────────────────────────────────────────────────────────────────────

// ── STAGED SLIDES ────────────────────────────────────────────────────────────────────────────────
/* A lecture's slide players. Markup: the player box [data-p=p] in a section whose staged parts carry data-s (the stage,
   from 1, at which they appear) and optionally data-to (the last stage they stay for); side-panel rows are .row.st; the
   chip box is #<p>-chips. The lecture's CHIPS[p] names one chip per stage: a string (x_ab notation for subscripts) or
   [text, subscript]. The current stage's row is ringed (.now) and its chip pressed; a chip plays its stage. */
const stageOf = {};                       /* the current stage (from 1) of each staged player, by its data-p */
/** A chip's label kids for name nm (string with x_ab notation, or [text, subscript]). */
function chipKids(nm) { return Array.isArray(nm) ? [nm[0], H('sub', {}, [nm[1]])] : symKids(nm); }
/** A chip's name in plain words, for its aria-label. */
function chipSaid(nm) { return Array.isArray(nm) ? nm.join(' ') : symPlain(nm); }
/** Player p on notes k: shows the parts of each stage, rings its row, presses its chip, then calls extra(stage from 1).
    Returns the player. */
function staged(p, k, extra) {
  const box = document.querySelector('[data-p="' + p + '"]'), sec = box.closest('section');
  const parts = Array.prototype.slice.call(sec.querySelectorAll('.st[data-s]'));
  const rows = parts.filter(function (e) { return e.classList.contains('row'); });
  const chipBox = $(p + '-chips');
  const chips = CHIPS[p].map(function (nm, i) {
    return H('button', { type: 'button', 'data-k': i, 'aria-pressed': 'false', 'aria-label': 'Play stage ' + (i + 1) + ': ' + chipSaid(nm) }, [(i + 1) + ' '].concat(chipKids(nm)));
  });
  append(chipBox, chips);
  stageOf[p] = 1;
  const player = Player(p, NOTES[k], CLIPS[k], function (st) {
    stageOf[p] = st + 1;
    parts.forEach(function (e) { e.classList.toggle('off', +e.dataset.s > st + 1 || (e.dataset.to !== undefined && st + 1 > +e.dataset.to)); });
    rows.forEach(function (e) { e.classList.toggle('now', +e.dataset.s === st + 1); });
    chips.forEach(function (b, i) { b.classList.toggle('on', i === st); b.setAttribute('aria-pressed', i === st); });
    if (extra) extra(st + 1);
  });
  /** A stage chip: go straight to its stage and play it. */
  chipBox.onclick = function (e) { const b = e.target.closest('button'); if (b) player.go(+b.dataset.k); };
  return player;
}
// ── END STAGED SLIDES ────────────────────────────────────────────────────────────────────────────

// ── EXIT TICKET ──────────────────────────────────────────────────────────────────────────────────
/* Markup: in .exit, each answer box carries data-ans (a number, or a word for a <select>) and data-slide (the slide
   that teaches it); #exitchk checks, #exitres shows the score. Numbers count within ±EXIT_TOL of the answer, the edge
   included; the tolerance is stated above the Check button. A box that does not hold a number is refused with that
   reason, an unanswered choice asks for one, a wrong answer names the slide to look at again. Editing a box clears its
   mark and the score. */
/** Whether entry v is right for answer ans within tol (same unit), the edge included (|v − ans| ≤ tol up to binary rounding). */
function withinTol(v, ans, tol) { return Math.abs(v - ans) <= tol * (1 + TOL_EDGE); }
/** Text s as a number if it is a plain decimal of at most ANSWER_MAX_LEN characters (true minus allowed), else null. */
function readNumber(s) {
  const v = s.trim().replace(MINUS_RE, '-');
  return v.length <= ANSWER_MAX_LEN && NUM_RE.test(v) ? parseFloat(v) : null;
}
/** Judge answer box el: 'ok', 'no', 'nan' (not a number where one is asked) or 'none' (no choice made). */
function judge(el) {
  const a = el.dataset.ans;
  if (isNaN(+a)) return el.value === '' ? 'none' : el.value.trim() === a ? 'ok' : 'no';
  const v = readNumber(el.value);
  if (v === null) return 'nan';
  return withinTol(v, +a, EXIT_TOL * Math.abs(+a)) ? 'ok' : 'no';
}
/** Wire the exit ticket: bounded number boxes, the stated tolerance, Check, and marks that clear on edit. */
function exitCheck() {
  const boxes = Array.prototype.slice.call(document.querySelectorAll('.exit [data-ans]'));
  const marks = boxes.map(function (el) { return el.parentNode.appendChild(H('span', { 'class': 'mark', 'aria-live': 'polite' })); });
  const res = $('exitres');
  if (boxes.some(function (el) { return !isNaN(+el.dataset.ans); })) {
    $('exitchk').before(H('p', { 'class': 'ts2 exit-tol' }, ['A number counts as right within ±' + EXIT_TOL * PERCENT + ' % of the answer.']));
  }
  boxes.forEach(function (el, k) {
    if (el.tagName === 'INPUT') el.setAttribute('maxlength', ANSWER_MAX_LEN);
    /** An edited answer: its old mark and the score no longer apply. */
    const clear = function () { marks[k].className = 'mark'; marks[k].textContent = ''; res.textContent = ''; };
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', clear);
  });
  /** Check my answers: mark every box and show the score. */
  $('exitchk').onclick = function () {
    let ok = 0;
    boxes.forEach(function (el, k) {
      const r = judge(el);
      if (r === 'ok') ok++;
      marks[k].className = 'mark ' + (r === 'ok' ? 'ok' : 'no');
      marks[k].textContent = r === 'ok' ? ' ✓' : r === 'nan' ? ' ✗ enter a number' : r === 'none' ? ' ✗ choose an answer' : ' ✗ try again (slide ' + el.dataset.slide + ')';
    });
    res.textContent = ok + ' of ' + boxes.length + ' right.';
  };
}
// ── END EXIT TICKET ──────────────────────────────────────────────────────────────────────────────

// ── YOUR TURN ────────────────────────────────────────────────────────────────────────────────────
/* Your-turn problems (decision D1, 29 Dec 2026: Check and Hint, no Show solution), set up from the lecture's data
   YOUR_TURN, a list (empty: nothing is shown). Each problem is drawn into the element whose id it names. Keys:
     id       the host element's id (markup: <div class="box yt" id="…"></div> in the lecture's Your-turn section)
     problem  text, or a list of texts (one paragraph each), x_ab notation for subscripts
     tol      default ± tolerance of every answer, in the answer's unit (> 0); a field may give its own tol
     fields   [{k (key, letters and digits), name (x_ab text, e.g. 'i_1'), ans (number), unit (text), tol (optional),
              retry (optional: the message for a wrong value that is not a known one)}]
     wrong    optional [{k, val, msg}]: a known wrong answer (matched within the field's tol) and the error it names
     hints    optional list of texts, shown one per press of Hint
     retry    optional default message for a wrong value that is not a known one
     done     optional text shown when every answer is right (default YT_DONE)
   The tolerance is stated under the problem. Entries are trimmed, at most ANSWER_MAX_LEN characters and plain decimals;
   any other entry is refused with the reason and nothing is marked. Editing an answer clears its mark. The answers are
   kept in the worksheet (keys yt-<id>-<k>) and exported with it. */
const ytBoxes = [];                       /* Your-turn answer boxes for the worksheet: {key, el, label, max, unit} */
/** Throw if Your-turn problem spec is malformed (caught at load, like each lecture's checkModel). */
function ytValidate(spec) {
  const bad = function (what) { throw new Error('Your-turn ' + (spec && spec.id) + ': ' + what); };
  if (!spec || typeof spec.id !== 'string' || !$(spec.id)) bad('no host element');
  if (!spec.fields || !spec.fields.length) bad('no fields');
  spec.fields.forEach(function (f) {
    const tol = f.tol === undefined ? spec.tol : f.tol;
    if (!/^[A-Za-z0-9]+$/.test(f.k) || typeof f.ans !== 'number' || !isFinite(f.ans) || typeof f.unit !== 'string' || !(tol > 0)) bad('field ' + f.k);
  });
}
/** The tolerance sentence of a problem: one tolerance for all, or one per answer. */
function ytTolKids(spec) {
  const tolOf = function (f) { return f.tol === undefined ? spec.tol : f.tol; };
  const same = spec.fields.every(function (f) { return tolOf(f) === tolOf(spec.fields[0]) && f.unit === spec.fields[0].unit; });
  if (same) return ['Answers within ±' + tolOf(spec.fields[0]) + ' ' + spec.fields[0].unit + ' count as right.'];
  const out = ['Answers count as right within '];
  spec.fields.forEach(function (f, n) { out.push(n ? (n === spec.fields.length - 1 ? ' and ' : ', ') : '', '±' + tolOf(f) + ' ' + f.unit + ' for ', symKids(f.name)); });
  out.push('.');
  return out;
}
/** Draw one Your-turn problem spec into its host and wire Check and Hint. */
function yourTurn(spec) {
  ytValidate(spec);
  const host = $(spec.id), fb = H('div', { 'class': 'fb', 'aria-live': 'polite' }), hintBox = H('ol', { 'class': 'yt-hints', 'aria-live': 'polite' });
  const hints = spec.hints || [], ins = {}, marks = {};
  /** Tolerance of field f. */
  const tolOf = function (f) { return f.tol === undefined ? spec.tol : f.tol; };
  const rows = spec.fields.map(function (f) {
    const id = spec.id + '-' + f.k;
    ins[f.k] = H('input', { type: 'text', inputmode: 'decimal', id: id, autocomplete: 'off', maxlength: ANSWER_MAX_LEN });
    marks[f.k] = H('span', { 'class': 'mark', 'aria-live': 'polite' });
    ytBoxes.push({ key: YT_PREFIX + spec.id + '-' + f.k, el: ins[f.k], label: 'Your turn: ' + symPlain(f.name), max: ANSWER_MAX_LEN, unit: f.unit });
    /** An edited answer: its old mark no longer applies. */
    ins[f.k].addEventListener('input', function () { marks[f.k].className = 'mark'; marks[f.k].textContent = ''; });
    return H('div', { 'class': 'yt-row' }, [H('label', { 'for': id }, symKids(f.name).concat([' ='])), ins[f.k], H('span', { 'class': 'unit' }, [f.unit]), marks[f.k]]);
  });
  const check = H('button', { 'class': 'pri', type: 'button' }, ['Check']);
  const hint = H('button', { type: 'button' }, ['Hint']);
  hint.disabled = !hints.length;
  const probs = [].concat(spec.problem).map(function (t) { return H('p', {}, symKids(t)); });
  append(host, [probs, H('p', { 'class': 'ts2 yt-tol' }, ytTolKids(spec)),
    H('div', { 'class': 'yt-inputs' }, [H('div', { 'class': 'yt-grid' }, rows), H('p', {}, [check, ' ', hint]), hintBox, fb])]);
  /** Hint: show the next hint; when all are shown the button says so. */
  hint.onclick = function () {
    const n = hintBox.children.length;
    if (n >= hints.length) return;
    hintBox.appendChild(H('li', {}, symKids(hints[n])));
    if (n + 1 >= hints.length) { hint.disabled = true; hint.textContent = 'No more hints'; }
    else hint.textContent = 'Hint (' + (n + 1) + ' of ' + hints.length + ' shown)';
  };
  /** Check: refuse non-numbers (clearing every mark), else mark each answer and explain each wrong one. */
  check.onclick = function () {
    const val = {}, bad = [];
    spec.fields.forEach(function (f) { const v = readNumber(ins[f.k].value); if (v === null) bad.push(f); else val[f.k] = v; });
    if (bad.length) {
      spec.fields.forEach(function (f) { marks[f.k].textContent = ''; marks[f.k].className = 'mark'; });
      const names = [];
      bad.forEach(function (f, n) { if (n) names.push(', '); names.push(symKids(f.name)); });
      setKids(fb, [H('span', { 'class': 'warn' }, ['Enter a number (at most ' + ANSWER_MAX_LEN + ' characters) in every box first (', names, ').'])]);
      return;
    }
    const msgs = [];
    let right = 0;
    spec.fields.forEach(function (f) {
      const ok = withinTol(val[f.k], f.ans, tolOf(f));
      if (ok) right++;
      marks[f.k].textContent = ok ? ' ✓ right' : ' ✗ not yet';
      marks[f.k].className = 'mark ' + (ok ? 'ok' : 'warn');
      if (ok) return;
      const w = (spec.wrong || []).find(function (x) { return x.k === f.k && withinTol(val[f.k], x.val, tolOf(f)); });
      msgs.push(H('p', {}, [H('b', {}, [symKids(f.name), ': ']), symKids(w ? w.msg : f.retry || spec.retry || YT_RETRY)]));
    });
    setKids(fb, right === spec.fields.length ? [H('p', { 'class': 'ok' }, symKids(spec.done || YT_DONE))] : msgs);
  };
}
/** Draw every Your-turn problem of list (the lecture's YOUR_TURN; empty draws nothing). Call before worksheet(). */
function yourTurns(list) { (list || []).forEach(yourTurn); }
// ── END YOUR TURN ────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET ────────────────────────────────────────────────────────────────────────────────────
/* Markup: in #experiments, boxes with data-k (name, section, date, e1 … eN; each experiment .xp starts with its <b>
   heading), the Export button #wsexp and the note #wsnote. The answers, and the Your-turn answers, are kept in this
   browser under WORKSHEET_KEY (ece2003-<id>-worksheet, this lecture's only key) and exported as a text file to hand in.
   Every box is bounded (WS_MAX characters; Your-turn boxes ANSWER_MAX_LEN), on write and on load. A stored record is
   checked field by field: each valid field is loaded, each bad one is left out and named with its cause, so one bad
   field never empties the sheet. "Clear my answers" removes this lecture's stored answers after a confirm. */
/** Worksheet boxes: {key, el, label, max} for each data-k box in #experiments, then each Your-turn answer box. */
function wsBoxes() {
  const out = Array.prototype.map.call(document.querySelectorAll('#experiments [data-k]'), function (el) {
    const lab = el.closest('label'), own = lab ? lab.firstChild.textContent.trim() : '';
    return { key: el.dataset.k, el: el, label: own || el.getAttribute('aria-label') || el.dataset.k, max: WS_MAX };
  });
  return out.concat(ytBoxes);
}
/** Check stored worksheet text s against boxes B: {data (the valid fields), bad (["label (cause)"])} or {why}. */
function wsParse(s, B) {
  let d;
  try { d = JSON.parse(s); } catch (e) { return { why: 'they are not in the worksheet format' }; }
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { why: 'they are not in the worksheet format' };
  const byKey = {}, data = {}, bad = [];
  B.forEach(function (b) { byKey[b.key] = b; });
  Object.keys(d).forEach(function (k) {
    const b = Object.prototype.hasOwnProperty.call(byKey, k) ? byKey[k] : null, v = d[k];
    if (!b) bad.push('"' + k.slice(0, WS_KEY_MAX) + '" (not a box on this page)');
    else if (typeof v !== 'string') bad.push(b.label + ' (not text)');
    else if (v.length > b.max) bad.push(b.label + ' (longer than ' + b.max.toLocaleString('en-US') + ' characters)');
    else if (k === 'date' && !WS_DATE_RE.test(v)) bad.push(b.label + ' (not a date)');
    else data[k] = v;
  });
  return { data: data, bad: bad };
}
/** Load saved answers, save on every change, and wire Export and Clear my answers. */
function worksheet() {
  const B = wsBoxes(), note = $('wsnote'), key = WORKSHEET_KEY, file = LECTURE_ID + '_worksheet.txt';
  let kept = {};                          /* the record as last loaded or stored */
  B.forEach(function (b) { if (b.el.tagName !== 'SELECT') b.el.setAttribute('maxlength', b.max); });
  let saved = null;
  try { saved = localStorage.getItem(key); } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved, B);
    if (r.why) note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
    else {
      kept = r.data;
      B.forEach(function (b) { if (r.data[b.key] !== undefined) b.el.value = r.data[b.key]; });
      if (r.bad.length) note.textContent = 'Some answers saved earlier in this browser were not loaded: ' + r.bad.join('; ') + '. Everything else was loaded.';
    }
  }
  /** Store every box; a box over its limit keeps its last stored value and the note says so. */
  function save() {
    const d = {}, over = [];
    B.forEach(function (b) {
      if (b.el.value.length <= b.max) d[b.key] = b.el.value;
      else { over.push(b.label); if (kept[b.key] !== undefined) d[b.key] = kept[b.key]; }
    });
    try { localStorage.setItem(key, JSON.stringify(d)); kept = d; } catch (e) { note.textContent = 'This browser would not save the answers; Export them before you leave the page.'; return; }
    if (over.length) note.textContent = 'Not saved, longer than the limit: ' + over.join(', ') + '. Shorten it to save it.';
  }
  B.forEach(function (b) { b.el.addEventListener('input', save); });
  /** Export worksheet: write the answers to a text file. */
  $('wsexp').onclick = function () {
    const heads = Array.prototype.slice.call(document.querySelectorAll('#experiments .xp > b')).map(function (b) { return b.textContent; });
    const val = function (k) { const b = B.find(function (x) { return x.key === k; }); return b ? b.el.value : ''; };
    const lines = ['ECE 2003 · ' + LECTURE_TITLE + ' ' + LECTURE_VERSION + ' · Experiments', '',
      'Name: ' + val('name'), 'Section: ' + val('section'), 'Date: ' + val('date'), ''];
    B.filter(function (b) { return /^e\d+$/.test(b.key); }).forEach(function (b, n) { lines.push(heads[n] || 'Experiment ' + (n + 1)); lines.push(b.el.value, ''); });
    if (ytBoxes.length) { lines.push('Your turn'); ytBoxes.forEach(function (b) { lines.push(b.label.replace('Your turn: ', '') + ' = ' + b.el.value + ' ' + b.unit); }); lines.push(''); }
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain' })), a = H('a', { href: url, download: file });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, URL_HOLD_MS);
    note.textContent = 'Exported to ' + file + '.';
  };
  const clr = H('button', { type: 'button', id: 'wsclr' }, ['Clear my answers']);
  $('wsexp').after(' ', clr);
  /** Clear my answers (D7): after a confirm, remove this lecture's stored answers and empty its boxes; the page goes on
      working and saves again on the next change. */
  clr.onclick = function () {
    if (clr.dataset.sure !== '1') { clr.dataset.sure = '1'; clr.textContent = 'Press again to clear'; setTimeout(function () { clr.dataset.sure = ''; clr.textContent = 'Clear my answers'; }, 4000); return; }
    clr.dataset.sure = ''; clr.textContent = 'Clear my answers';
    try { localStorage.removeItem(key); } catch (e) { note.textContent = 'This browser would not clear the stored answers.'; return; }
    kept = {};
    B.forEach(function (b) { b.el.value = ''; });
    document.querySelectorAll('.yt .mark').forEach(function (m) { m.className = 'mark'; m.textContent = ''; });
    document.querySelectorAll('.yt .fb').forEach(function (f) { setKids(f, []); });
    note.textContent = 'Your answers to this lecture were removed from this browser.';
  };
}
// ── END WORKSHEET ────────────────────────────────────────────────────────────────────────────────
