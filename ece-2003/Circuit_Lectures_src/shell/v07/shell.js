/* PAGE SHELL v0.7.3 (shell/v07/shell.js)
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
   0.7.1 (round-2 fix round, 30 Dec 2026) adds:
   - the lecture kit: the helpers and page-start code the thirteen lectures each carried (fx, putText, setLine, arrowTo,
     sum, par, share, branchPath, figureDots, flowsOn, EnergyCounter, balancedCents, openingPlayer, initPage and the
     checkModel comparisons), once, here; build.py leaves out of each page every helper it does not use (SH-CQ-003,
     SH-CQ-007), and the page look the lecture stylesheets shared moved to shell.css;
   - the frame loop skips a figure that is off screen and runs the clocks from a timer when nothing moves (SH-CQ-008);
   - the sticky nav's height is measured, so a section jumped to stops below it with its kicker whole (SH-VIS-003);
   - Your turn: an edited answer clears the old Check message at once (SH-CQ-013, SH-T-101);
   - worksheet move: a renumbered lecture's stored answers are moved under a journal, so a refused write never loses a
     record and the student is told; "Clear my answers" also removes the set-aside older record (SH67-TEST-001,
     SH67-TEST-002, CQ2-C67-01);
   - subscripts may be Greek letters (Z_Δ).
   0.7.2 (round-2 fix round, part B, 30 Dec 2026) adds, by Doug's ruling of 30 Dec 2026 ("every lecture with a lower
   section should have back to the lecture"):
   - a "Back to the lecture" button at the top of every lower part (each section after the opening with no lecture
     player: Your turn, the summary with its exit ticket, the lab, the experiments and worksheet). It scrolls to the
     lecture player the student last used (the opening if none) and moves the keyboard focus to its Play button. That
     player keeps its stage, so Play goes on from where the student left;
   - on narrow screens the sticky nav is one row that scrolls sideways, with the Opening link pinned at its left
     (shell.css), so the nav stays on screen without covering a section's first line (the scroll margin still follows
     the nav's measured height).
   0.7.3 (round-3 fix round, 30 Dec 2026):
   - Back to the lecture: on a fresh page it focuses the opening's Play button, as stated (SH-CQ-015); the claim that it
     stops a player playing in the lower part is dropped, with the branch that could never run (lower parts hold no
     player; a player playing elsewhere goes on playing, SH-CQ-014); when the slide is taller than the screen, the page
     lands on the player's figure instead, and if Play is still below the screen, scrolls just far enough to show it
     (DEFECT-SH-T-R3-001);
   - worksheet move: an unfinished move's journal is checked whole before it is applied (only this lecture's key, the
     other lecture's key and the set-aside key, each value a bounded worksheet record); anything else refuses the whole
     journal, names the cause and changes nothing. Its note is fixed text, never the journal's (SEC-W02-003). After a
     refused move, "Clear my answers" removes only this lecture's answers (and the journal and set-aside record), then
     tries the move again, so the other lecture's older answers are kept and this lecture's do not come back
     (CQ3-C67-01);
   - the progress pips, hidden by the style sheet since 0.7.0, are no longer made (SH-CQ-017);
   - the kit also carries sgn() (C4, C7), f2() (C5, C6, C7), slidesOf() (the slide players of C8–C12 and C14) and the
     animation clock of the lectures whose figures move with time (C5, C6):
     one ticker per moving section, named by that section, so no frames are asked for while none is on screen
     (SH-CQ-003, SH-CQ-008).
   Uses from core/v3/circuit_core.js: $, H, S, append, setKids, Flow. The build supplies NOTES, CLIPS, LECTURE_ID,
   LECTURE_TITLE, LECTURE_VERSION and WORKSHEET_KEY; the lecture supplies CHIPS (stage chip names by player) and startLecture(). */

// ── CONSTANTS ────────────────────────────────────────────────────────────────────────────────────
const SHELL_VERSION = '0.7.3';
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
const WS_REC_MAX = 40 * WS_MAX;           /* characters: longest stored worksheet record a move's journal may carry (40 full boxes) */
const WS_KEY_MAX = 40;                    /* characters of an unknown stored key shown in a load note */
const URL_HOLD_MS = 1000;                 /* ms the exported file's address is kept before it is released */
const YT_PREFIX = 'yt-';                  /* worksheet keys of Your-turn answers: yt-<problem id>-<field key> */
const YT_RETRY = 'Not yet. Check your working, or press Hint.';   /* Your turn: default message for an unknown wrong value */
const YT_DONE = 'Every answer is right.';   /* Your turn: default message when every answer is right */
const NUM_RE = /^[+\-−]?(\d+(\.\d*)?|\.\d+)$/;   /* a plain decimal number, true minus allowed */
const MINUS_RE = /−/g;                    /* every true minus (U+2212), read as "-" */
const SYM_RE = /([A-Za-z])_(?:\{([^{}]+)\}|([A-Za-z0-9Α-Ωα-ω]+))/g;   /* x_{ab} or x_ab: italic x with subscript ab (Latin or Greek
                                          letters and digits, so Z_Δ shows as Z with subscript Δ) */
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HALO_R = 2;                        /* px: how far a figure label's halo reaches round its glyphs (keeps grid lines off it) */
const NAV_GAP = 8;                        /* px left between the sticky nav and a section jumped to (its kicker stays whole) */
const PLAY_GAP = 16;                      /* px left under a Play button that Back to the lecture brings on screen */
const NEAR_MARGIN = '200px';              /* animation clock: a moving section this close to the screen is drawn as it comes near */
const DT_MAX = 0.05;                      /* s: the most animation time one frame may add (after a pause or a slow frame) */
/* Lecture kit (helpers the lectures share; build.py leaves out of each page those it does not use). */
const ONE_DP_FROM = 10;                   /* fx: readouts show one decimal from this size up, two below */
const FX_DP = { big: 1, small: 2 };       /* fx: decimals at and above ONE_DP_FROM, and below it */
const MINUS = '−';                        /* U+2212, the minus sign as the pages print it */
const CENTS = 100;                        /* per W: a balance line rounds powers to 0.01 W */
const CENTS_DP = 2;                       /* decimals of a balance line's watts (to 0.01 W, as CENTS) */
const KJ = 1000;                          /* J: an energy counter changes to kJ at this */
const KJ_DP = 2;                          /* decimals of an energy counter in kJ */
const ARROW_W = 6;                        /* px: stroke width of a solid arrow (CSS svg line[marker-end]) */
const HEAD_LEN = 5 * ARROW_W;             /* px: arrowhead length, tip to base (10 marker units × ARROW_W/2) */
const HALF_DIGIT = 0.5;                   /* checkModel: a printed value is right within half a unit of its last decimal */
const FLOAT_SLACK = 1e-9;                 /* checkModel: binary-rounding allowance when a printed value is compared */
const EXACT = 9;                          /* checkModel: decimals that stand for "exact" */
const ANGLE_DP = 2;                       /* checkModel: angles are printed to two decimals (°) */
const DEG_PER_RAD = 180 / Math.PI;        /* degrees in one radian */
const F2_DP = 2;                          /* f2: decimals of a two-decimal readout (C5, C6, C7) */
const SHOW_ZERO = 0.005;                  /* f2: a readout smaller than this in size shows as 0.00 (half its last digit) */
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
/* One requestAnimationFrame loop. Tickers (objects with place(t s, ms), optionally motion(), and optionally el, the figure
   they draw in) move while motion is on; a ticker whose figure is off screen is skipped until it scrolls back into view
   (SH-CQ-008). Clocks (functions of the time in ms) run every CLOCK_MS whether or not motion is on, for readouts that
   count time: from the frame loop while something moves, else from a plain CLOCK_MS timer, so a frozen page asks for no
   frames at all. The loop stops when nothing needs it and starts again when Freeze is released, a ticker or a clock is
   added, or a figure with a ticker scrolls into view. */
let rafId = 0, clockTimer = 0, lastT = 0, lastClock = -Infinity;   /* frame request, clock timer; s, time of the last moving frame; ms, last clock run */
const tickers = [];                       /* everything with place(t) is moved each frame while motion is on */
const clocks = [];                        /* functions run every CLOCK_MS, motion or not */
const onScreen = new WeakMap();           /* figure → whether it is on screen (figures watched by watchScreen) */
let screenWatch = null;                   /* the IntersectionObserver of the watched figures, made on first use */
/** Add tickers (the lectures call tickers.push): their figures are watched and the loop starts if it was idle. */
tickers.push = function () {
  const n = Array.prototype.push.apply(tickers, arguments);
  Array.prototype.forEach.call(arguments, function (k) { if (k.el) watchScreen(k.el); });
  ensureLoop();
  return n;
};
/** Watch whether figure el is on screen (counted as on screen until the browser first reports). */
function watchScreen(el) {
  if (onScreen.has(el) || !window.IntersectionObserver) return;
  onScreen.set(el, true);
  if (!screenWatch) {
    /** A watched figure came into view or left it. */
    screenWatch = new IntersectionObserver(function (list) {
      list.forEach(function (e) { onScreen.set(e.target, e.isIntersecting); });
      ensureLoop();
    });
  }
  screenWatch.observe(el);
}
/** Whether ticker k has its figure on screen (true when it names none). */
function tickerShown(k) { return !k.el || onScreen.get(k.el) !== false; }
/** Whether the frame loop has work: something on screen to move, with motion on. */
function framesWanted() { return motionOn && tickers.some(tickerShown); }
/** Request the next frame if something moves, else keep the clocks running on a timer. */
function ensureLoop() {
  if (framesWanted()) { if (!rafId) rafId = requestAnimationFrame(frame); }
  else if (clocks.length && !clockTimer) clockTimer = setTimeout(clockTick, CLOCK_MS);
}
/** Add a clock hook fn(ms): it runs every CLOCK_MS while the page is visible, frozen or not (SH-TEST-002). */
function addClock(fn) { clocks.push(fn); ensureLoop(); }
/** Run the clocks if CLOCK_MS has passed since they last ran, or now if forced (ms: the time now). */
function runClocks(ms, force) {
  if (!clocks.length || (!force && ms - lastClock < CLOCK_MS)) return;
  lastClock = ms;
  for (let k = 0; k < clocks.length; k++) clocks[k](ms);
}
/** The clock timer: run the clocks (a timer can fire a little early, so it does not wait for a whole CLOCK_MS), then go
    on with frames or the timer. */
function clockTick() { clockTimer = 0; runClocks(performance.now(), true); ensureLoop(); }
/** One animation frame: move every ticker on screen (motion on), run the clocks when due, ask for the next frame if needed. */
function frame(ms) {
  rafId = 0;
  if (motionOn) {
    lastT = ms / MS_PER_S;
    for (let k = 0; k < tickers.length; k++) if (tickerShown(tickers[k])) tickers[k].place(lastT, ms);
  }
  runClocks(ms);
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
  const f = { P: prepPath(pts), dots: [], gap: 0, ph: (tickers.length * DOT_PHASE_STEP) % DOT_PHASE_MAX, on: true, el: layer.ownerSVGElement || layer };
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
/* Restart / Back / Play / Next, "Stage n of N", Voice on and a progress bar under each figure.
   Fixed caption zone: the shell moves the markup's cue and caption (.nar > .cue + .txt) into a live layer and stacks,
   in the same grid cell, one hidden copy of every caption of the player (.nar-size, aria-hidden, visibility hidden).
   The box is therefore always as tall as its longest caption in the font on screen, re-flowing by itself when the web
   font arrives or the width changes; no script measures it (SH-CQ-001). */
let activePlayer = null;                  /* the player that is playing, if any: at most one */
let lastLecture = null;                   /* the lecture player the student last used ({box, play, stop}), for Back to the lecture */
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
  const bar = H('i');
  const err = H('p', { 'class': 'clip-err', role: 'alert' });
  err.hidden = true;
  clipErrors.push(err);
  ctl.after(H('div', { 'class': 'bar' }, [bar]), err);
  const me = {};
  let st = 0, timer = null, playing = false, tok = 0, voiceOff = null;
  /** Draw the current stage. */
  function show() {
    setNarration(txt, N[st]); cue.textContent = st + 1; pos.textContent = 'Stage ' + (st + 1) + ' of ' + N.length;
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
    activePlayer = me; lastLecture = me; playing = true; pl.textContent = '❚❚ Pause'; show(); run();
  }
  /** Play / Pause button. */
  pl.onclick = function () { clearClipErrors(); lastLecture = me; if (playing) stop(); else play(); };
  /** Restart button: from stage 1, playing. */
  rs.onclick = function () { clearClipErrors(); stop(); st = 0; play(); };
  /** Next button: one stage on, stopped. */
  nx.onclick = function () { clearClipErrors(); stop(); lastLecture = me; st = Math.min(N.length - 1, st + 1); show(); };
  /** Back button: one stage back, stopped. */
  back.onclick = function () { clearClipErrors(); stop(); lastLecture = me; st = Math.max(0, st - 1); show(); };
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
  me.box = box; me.playBtn = pl;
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
   any other entry is refused with the reason and nothing is marked. Editing an answer clears its mark and the feedback
   (a verdict always belongs to the answers on screen). The answers are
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
    /** An edited answer: its old mark and the feedback under the problem no longer apply (SH-CQ-013, SH-T-101). */
    ins[f.k].addEventListener('input', function () { marks[f.k].className = 'mark'; marks[f.k].textContent = ''; setKids(fb, []); });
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
   browser under WORKSHEET_KEY (ece2003-<id>-worksheet) and exported as a text file to hand in. A lecture that was
   renumbered (C6 and C7, decision D2) also makes a move (see WORKSHEET MOVE): its keys are the only other ones it touches.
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
/** Load saved answers, save on every change, and wire Export and Clear my answers. A renumbered lecture passes the
    result of its move, wsMove(WS_MOVE), made just before: if the browser refused the move, nothing is loaded or saved on
    this visit (so no stored record is overwritten) and the note says so. */
function worksheet(moved) {
  const B = wsBoxes(), note = $('wsnote'), key = WORKSHEET_KEY, file = LECTURE_ID + '_worksheet.txt';
  const mv = moved || { ok: true, said: '', keys: [], other: '' };
  let kept = {};                          /* the record as last loaded or stored */
  B.forEach(function (b) { if (b.el.tagName !== 'SELECT') b.el.setAttribute('maxlength', b.max); });
  let saved = null;
  try { saved = mv.ok ? localStorage.getItem(key) : null; } catch (e) { saved = null; }
  if (saved !== null) {
    const r = wsParse(saved, B);
    if (r.why) note.textContent = 'Answers saved earlier in this browser were not loaded: ' + r.why + '. The worksheet starts empty.';
    else {
      kept = r.data;
      B.forEach(function (b) { if (r.data[b.key] !== undefined) b.el.value = r.data[b.key]; });
      if (r.bad.length) note.textContent = 'Some answers saved earlier in this browser were not loaded: ' + r.bad.join('; ') + '. Everything else was loaded.';
    }
  }
  if (mv.said) note.textContent = mv.said + (note.textContent ? ' ' + note.textContent : '');
  /** Store every box; a box over its limit keeps its last stored value and the note says so. Not while an older record
      could not be moved (its key may still hold it). */
  function save() {
    if (!mv.ok) return;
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
  /** Clear my answers (D7): after a confirm, remove this lecture's stored answers (with a move, also its older answers
      kept aside and any unfinished move: SEC-W02-001) and empty its boxes; the page goes on working and saves again on
      the next change. After a refused move only this lecture's records go, and the move is tried again, so the other
      lecture's older answers are kept (CQ3-C67-01). */
  clr.onclick = function () {
    const also = !mv.keys.length ? '' : mv.ok ? ', including older answers kept aside from an earlier version'
      : ', including this lecture\'s older answers that could not be moved (the ' + mv.other + ' lecture\'s older answers are kept)';
    if (!window.confirm('Remove your answers to this lecture from this browser' + also + '? Export them first if you need them.')) return;
    let left = '';
    try {
      if (mv.ok) [key].concat(mv.keys).forEach(function (k) { localStorage.removeItem(k); });
      else { mv.clearOwn(); const r = mv.retry(); mv.ok = r.ok; left = r.said ? ' ' + r.said : ''; }
    } catch (e) { note.textContent = 'This browser would not clear the stored answers.'; return; }
    kept = {};
    B.forEach(function (b) { b.el.value = ''; });
    document.querySelectorAll('.yt .mark').forEach(function (m) { m.className = 'mark'; m.textContent = ''; });
    document.querySelectorAll('.yt .fb').forEach(function (f) { setKids(f, []); });
    note.textContent = 'Your answers to this lecture were removed from this browser.' + left;
  };
}
// ── END WORKSHEET ────────────────────────────────────────────────────────────────────────────────

// ── WORKSHEET MOVE ───────────────────────────────────────────────────────────────────────────────
/* For two lectures that swapped numbers (C6 and C7, decision D2 of 29 Dec 2026): a record saved by the older version
   under one lecture's key may belong to the other. A lecture's WS_MOVE names: other (the other lecture's key), ownMark
   and otherMark (each lecture's Your-turn key, which every record saved by the new version holds), otherName and otherId
   (the other lecture, for the note), keep (where an older record goes when its new home already holds newer answers) and
   journal (one key both lectures share). A record with neither mark is an older record of the lecture that used that key
   then. The move never loses a record (SH67-TEST-001, CQ2-C67-02): every write it will make is first stored, whole, in
   the journal; only then are the keys written; the journal is removed last. If the browser refuses the journal, nothing
   has changed; if it refuses a later write, the journal still holds every record and the move is finished on the next
   visit to either lecture. Either way the student is told, and the worksheet neither loads nor saves on that visit. */
/** A stored record by key: the object, null (none) or 'bad' (not a worksheet record). */
function wsGet(k) {
  const s = localStorage.getItem(k);
  return s === null ? null : wsParseRec(s) || 'bad';
}
/** Whether stored record d (from wsGet), found under this lecture's key (home true) or the other's, belongs under the other
    key (move m): an older record, with neither lecture's Your-turn mark; with m.byMark (the second swap, 31 Dec 2026, back
    to the keys of the oldest version), a record holding only the mark of the lecture whose key it is not under. */
function wsLegacy(d, m, home) {
  if (d === null || d === 'bad') return false;
  if (!m.byMark) return !(m.ownMark in d) && !(m.otherMark in d);
  return home ? m.otherMark in d && !(m.ownMark in d) : m.ownMark in d && !(m.otherMark in d);
}
/** Record d with the Your-turn mark key added, as stored text. */
function wsMarked(d, k) { const c = Object.assign({}, d); c[k] = ''; return JSON.stringify(c); }
/** The writes ({set: [[key, text]], del: [keys]}) and the note of the move m, or null when nothing needs to move. */
function wsPlan(m) {
  const own = wsGet(WORKSHEET_KEY), oth = wsGet(m.other), ownOld = wsLegacy(own, m, true), othOld = wsLegacy(oth, m, false);
  const othFree = oth === null || othOld, ownFree = own === null || ownOld;
  const out = 'Answers saved here by the older version belonged to the ' + m.otherName + ' lecture (now ' + m.otherId + ')';
  if (ownOld && othOld) {
    return { set: [[m.other, wsMarked(own, m.otherMark)], [WORKSHEET_KEY, wsMarked(oth, m.ownMark)]], del: [],
      said: out + ' and were moved there; this lecture\'s older answers were moved here.' };
  }
  if (ownOld && othFree) return { set: [[m.other, wsMarked(own, m.otherMark)]], del: [WORKSHEET_KEY], said: out + ' and were moved there.' };
  if (ownOld) {
    return { set: [[m.keep, JSON.stringify(own)]], del: [WORKSHEET_KEY],
      said: out + ', which already has newer answers in this browser; they were kept aside and not loaded (Clear my answers removes them).' };
  }
  if (othOld && ownFree) {
    return { set: [[WORKSHEET_KEY, wsMarked(oth, m.ownMark)]], del: [m.other], said: 'This lecture\'s answers saved by the older version were moved here from the old key.' };
  }
  return null;
}
/** Make the writes of plan p (keys written, then removed). */
function wsApply(p) {
  p.set.forEach(function (kv) { localStorage.setItem(kv[0], kv[1]); });
  p.del.forEach(function (k) { localStorage.removeItem(k); });
}
/** Finish an unfinished move, or make the move m that is needed: {ok (keys safe to load and save), said (for the note),
    keys (the move's own keys, which Clear my answers also removes), other (the other lecture's name), clearOwn() (after a
    refused move: remove this lecture's records only) and retry() (make the move again: {ok, said})}. */
function wsMove(m) {
  const r = wsMoveRun(m);
  return { ok: r.ok, said: r.said, keys: [m.keep, m.journal], other: m.otherName,
    clearOwn: function () { wsClearOwn(m); }, retry: function () { return wsMoveRun(m); } };
}
/** After a refused move, remove this lecture's records and no other (CQ3-C67-01): the journal and the set-aside record
    (the move's own keys), this lecture's key unless it holds the other lecture's older answers (a record with neither
    mark), and the other lecture's key only when it holds this lecture's older answers (a record with neither mark). */
function wsClearOwn(m) {
  if (wsLegacy(wsGet(m.other), m, false)) localStorage.removeItem(m.other);
  if (!wsLegacy(wsGet(WORKSHEET_KEY), m, true)) localStorage.removeItem(WORKSHEET_KEY);
  localStorage.removeItem(m.keep);
  localStorage.removeItem(m.journal);
}
/** Check the text j of an unfinished move's journal for move m before anything is applied (SEC-W02-003): {set, del} when
    every entry is one the move itself could have written (a key that is this lecture's, the other lecture's or the
    set-aside key; a value that is a worksheet record no longer than WS_REC_MAX characters), else {why} naming the cause. */
function wsJournal(j, m) {
  const own = [WORKSHEET_KEY, m.other, m.keep];
  const ours = function (k) { return typeof k === 'string' && own.indexOf(k) >= 0; };
  let p;
  try { p = JSON.parse(j); } catch (e) { return { why: 'is not in the move format' }; }
  if (!p || !Array.isArray(p.set) || !Array.isArray(p.del) || p.set.length > own.length || p.del.length > own.length) return { why: 'is not in the move format' };
  for (let k = 0; k < p.set.length; k++) {
    const kv = p.set[k];
    if (!Array.isArray(kv) || kv.length !== 2 || typeof kv[1] !== 'string') return { why: 'is not in the move format' };
    if (!ours(kv[0])) return { why: 'names a key that is not one of these two lectures\' worksheets' };
    if (kv[1].length > WS_REC_MAX) return { why: 'holds a record longer than ' + WS_REC_MAX.toLocaleString('en-US') + ' characters' };
    if (!wsParseRec(kv[1])) return { why: 'holds a record that is not a worksheet' };
  }
  if (!p.del.every(ours)) return { why: 'names a key that is not one of these two lectures\' worksheets' };
  return { set: p.set, del: p.del };
}
/** Stored text s as a worksheet record (an object), or null if it is not one. */
function wsParseRec(s) {
  try { const d = JSON.parse(s); return d && typeof d === 'object' && !Array.isArray(d) ? d : null; } catch (e) { return null; }
}
/** The move itself (see wsMove): {ok, said}. */
function wsMoveRun(m) {
  const failed = 'This browser refused to store the answers saved by the older version in their new place, so they were left as they were';
  const unsaved = ' Answers you type now are not saved: use Export.';
  let plan = null, step = 'read';
  try {
    const j = localStorage.getItem(m.journal);
    if (j !== null) {
      plan = wsJournal(j, m);
      if (plan.why) {
        return { ok: false, said: 'The record of an unfinished move of older answers ' + plan.why + ', so it was not used and nothing was changed (Clear my answers removes it).' + unsaved };
      }
      plan.said = 'A move of older answers left unfinished on an earlier visit was finished.';
      step = 'finish';
    } else {
      plan = wsPlan(m);
      if (!plan) return { ok: true, said: '' };
      step = 'journal';
      localStorage.setItem(m.journal, JSON.stringify({ set: plan.set, del: plan.del }));
    }
    step = 'write';
    wsApply(plan);
    localStorage.removeItem(m.journal);
    return { ok: true, said: plan.said };
  } catch (e) {
    if (step === 'read') return { ok: true, said: '' };   /* storage not readable at all: the worksheet says so when it saves */
    return { ok: false, said: failed + (step === 'journal' ? '' : '; the move will be finished the next time you open this lecture or the ' + m.otherName + ' lecture')
      + '.' + unsaved };
  }
}
// ── END WORKSHEET MOVE ───────────────────────────────────────────────────────────────────────────

// ── LECTURE KIT ──────────────────────────────────────────────────────────────────────────────────
/* Helpers the lectures share (SH-CQ-003): page start, the opening's predict question, text and line setters, the
   readout format, sums and divider shares, parallel-branch dot paths, the labs' energy counter and power balance, and
   the checks every lecture's checkModel() makes. A page carries only the ones it uses (build.py's dead-code pass). */
/** Element x, or the element whose id is x. */
function elOf(x) { return typeof x === 'string' ? $(x) : x; }
/** Keep a section jumped to from the sticky nav clear of it, however many rows the nav wraps to (SH-VIS-003): the
    sections' scroll margin follows the nav's height (CSS var --navh, px). */
function trackNav() {
  const nav = document.querySelector('nav');
  if (!nav) return;
  /** Store the nav's height for the sections' scroll margin. */
  const fit = function () { document.documentElement.style.setProperty('--navh', (nav.offsetHeight + NAV_GAP) + 'px'); };
  if (window.ResizeObserver) new ResizeObserver(fit).observe(nav);
  fit();
}
/** Make the label-halo filter (#lbl-halo, used by the CSS class .lbl-halo): the label's outline grown by HALO_R px,
    filled with the page colour (it follows the theme), drawn under the label. */
function haloFilter() {
  const f = S('filter', { id: 'lbl-halo', x: '-50%', y: '-50%', width: '200%', height: '200%', 'color-interpolation-filters': 'sRGB' }, [
    S('feMorphology', { 'in': 'SourceAlpha', operator: 'dilate', radius: HALO_R, result: 'grown' }),
    S('feFlood', { result: 'page' }),                  /* its colour, the page's, from shell.css */
    S('feComposite', { 'in': 'page', in2: 'grown', operator: 'in', result: 'halo' }),
    S('feMerge', {}, [S('feMergeNode', { 'in': 'halo' }), S('feMergeNode', { 'in': 'SourceGraphic' })])]);
  document.body.appendChild(S('svg', { width: 0, height: 0, 'aria-hidden': 'true', focusable: 'false', 'class': 'defs-only' }, [S('defs', {}, [f])]));
}
/** Back to the lecture (Doug's ruling, 30 Dec 2026): a button at the top of every lower part, a section after the
    opening with no lecture player. It scrolls to the lecture player last used (the opening's if none) and puts the
    keyboard focus on its Play button; that player keeps its stage. A player that is playing goes on playing. */
function backButtons() {
  const secs = Array.prototype.slice.call(document.querySelectorAll('main section'));
  secs.forEach(function (sec, i) {
    if (i === 0 || sec.querySelector('[data-p]')) return;
    const head = sec.querySelector('h2');
    const b = H('button', { type: 'button', 'class': 'back-lec' }, ['↑ Back to the lecture']);
    /** Back to the lecture: go to the last lecture player (the opening's on a fresh page) and focus its Play button. */
    b.onclick = function () {
      const box = lastLecture ? lastLecture.box : document.querySelector('[data-p="op"]');
      const play = lastLecture ? lastLecture.playBtn : box.querySelector('.pl');
      window.scrollTo({ top: landingY(box.closest('section'), box, play), behavior: RM ? 'auto' : 'smooth' });
      play.focus({ preventScroll: true });
    };
    const row = H('p', { 'class': 'back-row' }, [b]);
    if (head) head.after(row); else sec.insertBefore(row, sec.firstChild);
  });
}
/** Where Back to the lecture scrolls to (px from the page top): the section sec's top just below the sticky nav; if its
    Play button play would then be below the screen, the top of the player box instead (the slide's figure); if Play is
    still below the screen, just far enough down that Play shows PLAY_GAP px above the bottom (DEFECT-SH-T-R3-001). */
function landingY(sec, box, play) {
  const top = function (el) { return el.getBoundingClientRect().top + window.scrollY; };
  const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 0;
  const playEnd = play.getBoundingClientRect().bottom + window.scrollY + PLAY_GAP;
  const fits = function (y) { return playEnd - y <= window.innerHeight; };
  const ySec = top(sec) - navH, yBox = top(box) - navH;
  return fits(ySec) ? ySec : fits(yBox) ? yBox : playEnd - window.innerHeight;
}
/** Start the page: theme, motion, the nav's scroll margin, the label halo, the Back to the lecture buttons and the
    Model and assumptions button. */
function initPage() {
  initTheme(); initMotion(); trackNav(); haloFilter(); backButtons();
  /** Model and assumptions: open or close the panel. */
  $('modelbtn').onclick = function () { const on = $('model').classList.toggle('open'); $('modelbtn').setAttribute('aria-expanded', on); };
}
/** The opening: its staged player on notes k (extra as for staged) and the predict question's Show answer button
    (#preBtn reveals #preAns). Returns the player. */
function openingPlayer(k, extra) {
  const pl = staged('op', k, extra);
  $('preBtn').setAttribute('aria-expanded', 'false');
  /** Show answer: reveal the predict answer. */
  $('preBtn').onclick = function () { $('preAns').hidden = false; $('preBtn').setAttribute('aria-expanded', 'true'); };
  return pl;
}
/** Put text t into element (or id) e only when it changes; with x and y (px) also move it there. */
function putText(e, t, x, y) {
  const el = elOf(e);
  if (el.textContent !== t) el.textContent = t;
  if (x !== undefined) { el.setAttribute('x', x); el.setAttribute('y', y); }
}
/** Set the two ends (px) of line element (or id) e. */
function setLine(e, x1, y1, x2, y2) { const el = elOf(e); el.setAttribute('x1', x1); el.setAttribute('y1', y1); el.setAttribute('x2', x2); el.setAttribute('y2', y2); }
/** Draw vector e from (x1, y1) to (x2, y2) px. At least HEAD_LEN long: with its marker head, the line stopping ARROW_W
    short so that the head's tip lands on (x2, y2). Shorter: no head (it would reach back past the start), and the line
    ends on (x2, y2). Returns whether the head is drawn. */
function arrowTo(e, x1, y1, x2, y2) {
  if (!e.dataset.mk) e.dataset.mk = e.getAttribute('marker-end');
  const L = Math.hypot(x2 - x1, y2 - y1), head = L >= HEAD_LEN, k = head ? (L - ARROW_W) / L : 1;
  if (head) e.setAttribute('marker-end', e.dataset.mk); else e.removeAttribute('marker-end');
  setLine(e, x1, y1, (x1 + (x2 - x1) * k).toFixed(1), (y1 + (y2 - y1) * k).toFixed(1));
  return head;
}
const ANIM = { t: 0, last: null };       /* animation clock (animClock): t, s of animation time; last, s of the last frame counted (null after a pause) */
/** Figures that move with the animation time ANIM.t (C5, C6; SH-CQ-003). parts maps a section id to {draw, move, moves}:
    draw() redraws the section once (when it comes within NEAR_MARGIN of the screen), move() redraws it at a frame
    (default draw) and moves() says whether it moves at its current stage (default: always). Each section is one ticker
    with the section as its figure, so the frame loop asks for no frames while no moving section is on screen
    (SH-CQ-008). The clock advances once a frame, by at most DT_MAX s, and stands still while motion is frozen;
    onFreeze(), if given, runs when Freeze is pressed or released. */
function animClock(parts, onFreeze) {
  const near = {};                        /* section id → within NEAR_MARGIN of the screen (true until the observer reports) */
  /** Advance the clock to frame time t (s), once a frame however many sections call it. */
  const advance = function (t) {
    if (t === ANIM.last) return;
    if (ANIM.last !== null) ANIM.t += Math.min(DT_MAX, Math.max(0, t - ANIM.last));
    ANIM.last = t;
  };
  const io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { near[e.target.id] = e.isIntersecting; if (e.isIntersecting) parts[e.target.id].draw(); });
  }, { rootMargin: NEAR_MARGIN }) : null;
  Object.keys(parts).forEach(function (id, n) {
    const pt = parts[id], move = pt.move || pt.draw;
    near[id] = true;
    if (io) io.observe($(id));
    tickers.push({ el: $(id),
      place: function (t) { advance(t); if (near[id] && (!pt.moves || pt.moves())) move(); },
      motion: function () { ANIM.last = null; if (n === 0 && onFreeze) onFreeze(); } });
  });
}
/** A lecture's slide players (C8–C12, C14; SH-CQ-003m): each entry {p, notes, chain} of list is a staged player on its
    notes; chain, where it is 0 or more, is the index in chains of the figure whose charge dots follow its stage
    (figureDots, colour class cls). The dots move each frame while motion is on. */
function slidesOf(list, chains, cls) {
  const show = (chains || []).map(function (c) { return figureDots(c, cls); });
  list.forEach(function (sl) { staged(sl.p, sl.notes, sl.chain >= 0 ? show[sl.chain] : undefined); });
}
/** x to F2_DP decimals with a true minus sign; a size below SHOW_ZERO shows as 0.00 (C5, C6, C7). */
function f2(x) { return num(Math.abs(x) < SHOW_ZERO ? 0 : x, F2_DP); }
/** x as the page writes a slider value: a true minus sign, no trailing zeros; −0 shows as 0 (C4, C7). */
function sgn(x) { return x < 0 ? MINUS + String(-x) : String(Math.abs(x)); }
/** A readout: FX_DP.big decimals from ONE_DP_FROM up, FX_DP.small below, true minus. */
function fx(x) { return num(x, Math.abs(x) >= ONE_DP_FROM ? FX_DP.big : FX_DP.small); }
/** Sum of an array of numbers. */
function sum(a) { return a.reduce(function (s, x) { return s + x; }, 0); }
/** Two resistances (Ω) in parallel, or two admittances (℧) in series. */
function par(a, b) { return a * b / (a + b); }
/** Divider share: x × k / (sum of all). Voltage division: the voltage (V) across R_k of the series resistances all (Ω)
    across x (V). Current division: the current (A) in the branch of admittance k of the admittances all (℧) fed by x
    (A); with two resistances, the current in Ra is x × Rb / (Ra + Rb), share(Rb, [Ra, Rb], x). */
function share(k, all, x) { return k * x / sum(all); }
/** The dot path of one parallel branch at x: from (x0, y0) up to the top wire yt, across, down to yb and back to (x0, y1). */
function branchPath(x0, y0, yt, x, yb, y1) { return [[x0, y0], [x0, yt], [x, yt], [x, yb], [x0, yb], [x0, y1]]; }
/** The dots of one figure c {svg (id), paths (polylines), I (A, one for all paths or a list, one per path), from (stage,
    from 1, the dots first show)}: a Flow per path in the figure's .flowlayer, class cls. Returns show(stage from 1). */
function figureDots(c, cls) {
  const layer = $(c.svg).querySelector('.flowlayer');
  const flows = c.paths.map(function (pts, k) { return Flow(layer, pts, Array.isArray(c.I) ? c.I[k] : c.I, DOT_STYLE.colour, cls); });
  /** Show the dots at stage s (from 1). */
  return function (s) { flows.forEach(function (f) { f.show(s >= c.from); }); };
}
/** Flows of the currents I (A) along the paths P in the group layer, class cls (one per current). */
function flowsOn(layer, P, I, cls) { return I.map(function (i, k) { return Flow(layer, P[k], i, DOT_STYLE.colour, cls); }); }
/** An energy counter shown in element id: the joules delivered since Reset at the power set with setP (W), counted from
    the clock (performance.now) every CLOCK_MS, under Freeze and reduced motion too (SH-TEST-002). */
function EnergyCounter(id) {
  const c = { W: 0, t: performance.now(), P: 0 };   /* J since Reset, ms of the last count, W now */
  /** Add the energy delivered since the last count at the power then in force. */
  c.count = function () { const now = performance.now(); c.W += c.P * (now - c.t) / MS_PER_S; c.t = now; };   /* W × ms / (ms per s) = J */
  /** Show the counter (kJ from KJ joules up), true minus. */
  c.show = function () { c.count(); $(id).textContent = (Math.abs(c.W) >= KJ ? (c.W / KJ).toFixed(KJ_DP) + ' kJ' : c.W.toFixed(0) + ' J').replace('-', MINUS); };
  /** A new power P (W) from now on. */
  c.setP = function (P) { c.count(); c.P = P; c.show(); };
  /** Reset to 0 J. */
  c.reset = function () { c.count(); c.W = 0; c.show(); };
  addClock(c.show);
  return c;
}
/** Absorbed powers p (W) rounded to 0.01 W so that they add up to the delivered power ps rounded to 0.01 W (largest
    remainders take the leftover hundredths). Returns cents. */
function balancedCents(p, ps) {
  const want = Math.round(ps * CENTS), raw = p.map(function (x) { return x * CENTS; });
  const out = raw.map(Math.floor);
  let left = want - sum(out);
  const order = raw.map(function (x, k) { return k; }).sort(function (a, b) { return (raw[b] - out[b]) - (raw[a] - out[a]); });
  for (let j = 0; left > 0 && j < order.length; j++, left--) out[order[j]]++;
  return out;
}
/** checkModel: whether x printed to dp decimals is y (EXACT: equal up to binary rounding). */
function shownAt(x, y, dp) { return Math.abs(x - y) <= HALF_DIGIT * Math.pow(10, -dp) + FLOAT_SLACK; }
/** checkModel: whether a and b agree within tol (same unit). */
function shownNear(a, b, tol) { return Math.abs(a - b) <= tol; }
/** checkModel: stop the page, naming what disagrees. */
function modelFail(what) { throw new Error(what + ' disagrees with the model'); }
/** A shown { re, im } as a complex number. */
function cxOf(o) { return cx(o.re, o.im); }
/** The angle of complex number p in degrees. */
function angDeg(p) { return Math.atan2(p.im, p.re) * DEG_PER_RAD; }
/** checkModel: fail unless complex p has the shown magnitude and angle n { mag, deg } (printed to magDp, default EXACT,
    and angDp, default ANGLE_DP, decimals). */
function checkPolar(p, n, what, magDp, angDp) {
  if (!shownAt(cAbs(p), n.mag, magDp === undefined ? EXACT : magDp) || !shownAt(angDeg(p), n.deg, angDp === undefined ? ANGLE_DP : angDp)) modelFail(what);
}
/** checkModel: fail unless complex p has the shown parts n { re, im } (printed to dp decimals, default EXACT). */
function checkRect(p, n, what, dp) { const d = dp === undefined ? EXACT : dp; if (!shownAt(p.re, n.re, d) || !shownAt(p.im, n.im, d)) modelFail(what); }
// ── END LECTURE KIT ──────────────────────────────────────────────────────────────────────────────
