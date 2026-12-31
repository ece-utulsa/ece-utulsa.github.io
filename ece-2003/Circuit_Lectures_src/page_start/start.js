// ── START-UP AND VOICE WAIT ──────────────────────────────────────────────────────────────────────
/* Shared by C16b, C18b, C20, C20b, C25b and C26b (page_start/start.js, read unchanged by build.py; Doug's ruling of 31 Dec 2026,
   "fix all six", on the slow start). It runs first, so a later start-up error is caught.
   - While the page loads, the markup holds every player's controls inert, its section aria-busy and its Play button
     disabled, reading "Loading the lecture"; startReady(), the last line of the script, frees them.
   - A script error before that, or a clip the browser cannot decode, shows one plain line with a Reload button.
   - sayWhole() plays one sentence's clip whole: "Starting the voice…" shows if it has not begun VOICE_LATE_MS after it was
     asked for; the clip's own ended event ends the sentence (no fixed fallback, so a late clip is never cut off or overlapped);
     only a clip that never starts (VOICE_GIVE_UP_MS) or will not play stops the player, and a note says so.
   - playerUI() gives each player a progress bar (the clip's own time while the voice plays, the reading time with the voice off)
     and a note line under its controls (role status, aria-live polite).
   - Script first, sound after (31 Dec 2026, Doug: "the second order DE lecture does not start when you hit the play button"):
     build.py writes the clips and the portrait after the script, each as an inert <template> whose data-src holds the same
     base64 data, so the controls work as soon as the script is in instead of after the whole file. CLIPS holds each clip's
     element id; pageData() and whenData() read one when the parser has reached it. A press made before its clip has arrived
     plays a silent sound inside the press (so the browser lets the voice play later), shows "Loading the voice…" and starts
     the clip as soon as it arrives; the picture goes on by its own timing meanwhile. A clip missing when the page has finished
     loading shows the failure line.
   - A voice that stalls after it has begun (no progress for VOICE_STALL_MS) is stopped, the sentence ends and the player goes
     on; a note says so until the next clip begins. */
const VOICE_LATE_MS = 1500;                        // ms after a clip is asked for before "Starting the voice…" shows
const VOICE_GIVE_UP_MS = 30000;                    // ms a clip may take to start, once it has arrived, before the player stops and says so
const VOICE_STALL_MS = 4000;                       // ms a playing clip may make no progress before the sentence goes on without it
const LOADING_TEXT = 'Loading the lecture';        // the Play buttons' words in the markup until startReady()
const LATE_NOTE = 'Starting the voice…';
const LOADING_VOICE_NOTE = 'Loading the voice…';
const STALL_NOTE = 'The voice stopped part-way through a sentence, so the lecture went on without it. Press Pause and Play to try the voice again, or turn the voice off to read on.';
const MISSING_LINE = 'Part of the recorded voice did not arrive. Reload the page to try again, or turn the voice off to read on.';
/* A silent sound of 12 ms (8 kHz, 8-bit WAV), played inside a press whose clip has not arrived yet, so the browser counts the
   press for the clip that plays when it arrives. */
const SILENT_CLIP = 'data:audio/wav;base64,UklGRoUAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YWEAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
const NO_START_NOTE = 'The voice did not start for this sentence. Press Play to try again, or turn the voice off to read on.';
const NO_SOUND_LINE = 'The recorded voice could not be played in this browser. Reload the page to try again, or turn the voice off to read on.';
const SCRIPT_LINE = 'The lecture did not start: part of its script failed in this browser. Reload the page to try again.';
let pageStarted = false;                           // true once startReady() has freed the controls
let pageLoaded = false;                            // true once the parser has reached the end of the file (DOMContentLoaded)
const dataWaits = [];                              // [id, f, onMissing] still waiting for their element
let dataWatch = null;                              // the MutationObserver that serves dataWaits
let stallWatch = null;                             // { since, fire } for the clip that is playing, or null

/** Show the start-up failure line text with a Reload button (once), and stop calling the page busy. */
function startFail(text) {
  if (document.getElementById('startfail')) return;
  const box = document.createElement('div'), words = document.createElement('span'), again = document.createElement('button');
  box.id = 'startfail';
  box.setAttribute('role', 'alert');
  words.textContent = text;
  again.type = 'button';
  again.textContent = 'Reload';
  again.addEventListener('click', function () { location.reload(); });
  box.append(words, again);
  document.body.appendChild(box);
  document.querySelectorAll('[data-ready]').forEach(function (e) { if (e.textContent === LOADING_TEXT) e.textContent = 'Not started'; });
  document.querySelectorAll('[aria-busy="true"]').forEach(function (e) { e.setAttribute('aria-busy', 'false'); });
}
addEventListener('error', function () { if (!pageStarted) startFail(SCRIPT_LINE); });

/** Free the controls the markup held while loading: the last step of the script. */
function startReady() {
  pageStarted = true;
  document.querySelectorAll('.ctl[inert]').forEach(function (e) { e.removeAttribute('inert'); });
  document.querySelectorAll('[data-ready]').forEach(function (e) {
    e.disabled = false;
    if (e.textContent === LOADING_TEXT) e.textContent = e.dataset.ready;
  });
  document.querySelectorAll('[aria-busy="true"]').forEach(function (e) { e.setAttribute('aria-busy', 'false'); });
}

/** The data the element id carries (a clip or the portrait, written by build.py after the script), or '' if the parser has
    not reached it yet. A data: URI is returned as it is. */
function pageData(id) {
  if (id.slice(0, 5) === 'data:') return id;
  const e = document.getElementById(id);
  return e ? e.getAttribute('data-src') || '' : '';
}

/** Call f(data) once the element id has been parsed (at once if it has); onMissing() if the file ends without it. */
function whenData(id, f, onMissing) {
  const now = pageData(id);
  if (now) { f(now); return; }
  if (pageLoaded) { if (onMissing) onMissing(); return; }
  dataWaits.push([id, f, onMissing]);
  if (!dataWatch) {
    dataWatch = new MutationObserver(serveData);
    dataWatch.observe(document.body, { childList: true });
  }
}

/** Hand every element that has arrived to its waiting callers; at the end of the file, report the ones that never came. */
function serveData() {
  for (let j = 0; j < dataWaits.length; j++) {
    const w = dataWaits[j], v = pageData(w[0]);
    if (v || pageLoaded) {
      dataWaits.splice(j--, 1);
      if (v) w[1](v); else if (w[2]) w[2]();
    }
  }
  if (!dataWaits.length && dataWatch) { dataWatch.disconnect(); dataWatch = null; }
}
document.addEventListener('DOMContentLoaded', function () { pageLoaded = true; serveData(); });

/** Watch the shared voice for a stall: no progress for VOICE_STALL_MS while it should be playing calls stallWatch.fire(). */
function watchStalls() {
  const moved = function () { if (stallWatch) stallWatch.since = performance.now(); };
  VOICE.addEventListener('timeupdate', moved);
  VOICE.addEventListener('playing', moved);
  setInterval(function () {
    const w = stallWatch;
    if (w && !VOICE.paused && !VOICE.ended && performance.now() - w.since > VOICE_STALL_MS) { stallWatch = null; w.fire(); }
  }, VOICE_STALL_MS / 4);
}
let stallsWatched = false;                         // true once watchStalls() has run (on the first clip asked for)

/** A player's progress bar (inside its controls row ctl) and its note line (just after the row). */
function playerUI(ctl) {
  const bar = document.createElement('span'), fill = document.createElement('i'), note = document.createElement('p');
  bar.className = 'vbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.appendChild(fill);
  ctl.appendChild(bar);
  note.className = 'vnote';
  note.setAttribute('role', 'status');
  note.setAttribute('aria-live', 'polite');
  note.hidden = true;
  ctl.after(note);
  return { fill: fill, note: note, run: 0, raf: 0 };
}

/** Put text in the player's note line (empty hides it). */
function uiNote(ui, text) {
  ui.note.textContent = text;
  ui.note.hidden = !text;
}

/** Empty the progress bar and stop moving it. */
function uiReset(ui) {
  ui.run++;
  cancelAnimationFrame(ui.raf);
  ui.fill.style.width = '0';
}

/** The player stopped: empty bar, no note. */
function uiStop(ui) {
  uiReset(ui);
  uiNote(ui, '');
}

/** Voice off: fill the bar over the sentence's reading time ms. */
function uiRead(ui, ms) {
  uiStop(ui);
  const run = ui.run, t0 = performance.now();
  const f = function (t) {
    if (run !== ui.run) return;
    const u = Math.min(1, Math.max(0, (t - t0) / ms));
    ui.fill.style.width = (100 * u) + '%';
    if (u < 1) ui.raf = requestAnimationFrame(f);
  };
  ui.raf = requestAnimationFrame(f);
}

/** Voice on: the bar follows the clip that is playing until it ends or stops. */
function uiFollow(ui) {
  uiReset(ui);
  const run = ui.run;
  const f = function () {
    if (run !== ui.run) return;
    const d = VOICE.duration;
    if (d > 0 && isFinite(d)) ui.fill.style.width = (VOICE.ended ? 100 : Math.min(100, 100 * VOICE.currentTime / d)) + '%';
    if (!VOICE.ended && !VOICE.paused) ui.raf = requestAnimationFrame(f);
  };
  ui.raf = requestAnimationFrame(f);
}

/** Speak one sentence's clip src (a clip's element id, or a data: URI) for owner, whole. live() is true while the sentence is
    still the one playing; onStart when the voice begins, onEnd when the clip has really ended (or stalled part-way);
    onGiveUp (the player stops) if it never starts, will not play or never arrived. */
function sayWhole(ui, src, owner, live, onStart, onEnd, onGiveUp) {
  const stalled = ui.stalled;
  uiStop(ui);
  if (stalled) uiNote(ui, STALL_NOTE);             // the last sentence went on without its voice: say so until this one begins
  if (!stallsWatched) { stallsWatched = true; watchStalls(); }
  stallWatch = null;
  let begun = false, over = false, arrived = !!pageData(src), never = 0;
  const late = setTimeout(function () { if (live() && !begun && !over) uiNote(ui, arrived ? LATE_NOTE : LOADING_VOICE_NOTE); }, VOICE_LATE_MS);
  /** Stop waiting: stop the clip and the player, and say why under the controls. */
  function giveUp(text) {
    over = true;
    clearTimeout(late);
    clearTimeout(never);
    hushClip(owner);
    onGiveUp();
    uiNote(ui, text);
  }
  /** The clip's data is here: play it. */
  function speak(data) {
    if (!live() || over) return;
    arrived = true;
    never = setTimeout(function () { if (live() && !begun && !over) giveUp(NO_START_NOTE); }, VOICE_GIVE_UP_MS);
    sayClip(data, owner, function () {
      if (!live() || over) return;
      begun = true;
      ui.stalled = false;
      clearTimeout(late);
      clearTimeout(never);
      uiNote(ui, '');
      uiFollow(ui);
      stallWatch = { since: performance.now(), fire: function () {
        if (!live() || over) return;
        over = true;
        hushClip(owner);
        ui.stalled = true;
        uiReset(ui);
        uiNote(ui, STALL_NOTE);
        onEnd();
      } };
      onStart();
    }, function () {
      stallWatch = null;
      if (live() && !over) onEnd();
    }, function (err) {
      if (!live() || over || (err && err.name === 'AbortError')) return;   // an aborted play() is followed by the clip itself or the give-up timer
      if (VOICE.error) { giveUp(NO_SOUND_LINE); startFail(NO_SOUND_LINE); } else giveUp(NO_START_NOTE);
    });
  }
  if (arrived) { speak(pageData(src)); return; }
  /* Not here yet: a silent sound now, inside the press, then the clip as soon as the parser reaches it. */
  sayClip(SILENT_CLIP, owner, null, null, function () { /* the silent sound is only for the browser's permission */ });
  if (!stalled) uiNote(ui, LOADING_VOICE_NOTE);
  whenData(src, speak, function () { if (live() && !over) { giveUp(MISSING_LINE); startFail(MISSING_LINE); } });
}
// ── END START-UP AND VOICE WAIT ──────────────────────────────────────────────────────────────────
