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
     and a note line under its controls (role status, aria-live polite). */
const VOICE_LATE_MS = 1500;                        // ms after a clip is asked for before "Starting the voice…" shows
const VOICE_GIVE_UP_MS = 30000;                    // ms a clip may take to start before the player stops and says so
const LOADING_TEXT = 'Loading the lecture';        // the Play buttons' words in the markup until startReady()
const LATE_NOTE = 'Starting the voice…';
const NO_START_NOTE = 'The voice did not start for this sentence. Press Play to try again, or turn the voice off to read on.';
const NO_SOUND_LINE = 'The recorded voice could not be played in this browser. Reload the page to try again, or turn the voice off to read on.';
const SCRIPT_LINE = 'The lecture did not start: part of its script failed in this browser. Reload the page to try again.';
let pageStarted = false;                           // true once startReady() has freed the controls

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

/** Speak one sentence's clip src for owner, whole. live() is true while the sentence is still the one playing; onStart when the
    voice begins, onEnd when the clip has really ended; onGiveUp (the player stops) if it never starts or will not play. */
function sayWhole(ui, src, owner, live, onStart, onEnd, onGiveUp) {
  uiStop(ui);
  let begun = false, over = false;
  const late = setTimeout(function () { if (live() && !begun && !over) uiNote(ui, LATE_NOTE); }, VOICE_LATE_MS);
  const never = setTimeout(function () { if (live() && !begun && !over) giveUp(NO_START_NOTE); }, VOICE_GIVE_UP_MS);
  /** Stop waiting: stop the clip and the player, and say why under the controls. */
  function giveUp(text) {
    over = true;
    clearTimeout(late);
    clearTimeout(never);
    hushClip(owner);
    onGiveUp();
    uiNote(ui, text);
  }
  sayClip(src, owner, function () {
    if (!live() || over) return;
    begun = true;
    clearTimeout(late);
    clearTimeout(never);
    uiNote(ui, '');
    uiFollow(ui);
    onStart();
  }, function () {
    if (live() && !over) onEnd();
  }, function (err) {
    if (!live() || over || (err && err.name === 'AbortError')) return;   // an aborted play() is followed by the clip itself or the give-up timer
    if (VOICE.error) { giveUp(NO_SOUND_LINE); startFail(NO_SOUND_LINE); } else giveUp(NO_START_NOTE);
  });
}
// ── END START-UP AND VOICE WAIT ──────────────────────────────────────────────────────────────────
