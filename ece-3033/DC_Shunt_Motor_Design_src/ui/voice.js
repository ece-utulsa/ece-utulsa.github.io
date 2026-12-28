/* TOC: VOICE (v0.9.0): one function speaks every line, only after a press; captions always show the same words
 *   CONSTANTS   the voice source (Doug's open choice: 'browser' is built), the speech rules, timings
 *   VOICES      the best voice on this computer: Ryan, then Libby, then British English, then any English
 *   SAY         say(id, text, done): speaks, or times the caption when there is no voice; hush() stops it
 * The speech rules start from the opening page's list (the voice Doug heard) and add what the decision lines need.
 * The music never plays while the voice speaks: say() stops it, and Music.play is only called after hush(). Author: Claude Code.
 */
const Voice = (function () {
/* ═══ CONSTANTS ═══ */
const VOICE_SOURCE = 'browser';         // Doug's open choice (briefing §7): 'browser' built; 'recorded' would need media-src data: (a Security ruling)
const WORDS_PER_S = 2.45, LEAD_S = 0.9;  // caption timing with no voice: words a second, plus a lead (approved page)
const RATE = 0.97;                       // speaking rate (approved page)
const START_WAIT_MS = 4000;              // a voice that has not started by then is taken as broken: captions run instead
const END_SLACK = 2.4, END_LEAD_MS = 4000;   // a started line that never reports its end is ended after slack × its caption time + lead
/** Speech rules: [pattern, spoken]. The opening page's list as Doug heard it, with the additions of briefing §7; the two unit
 *  rules that the page's "A" rule would otherwise cut in half come first (the introduction's lines hold neither). */
const SPOKEN = Object.freeze([
  [/(\d)\s?A\/mm²/g, '$1 amps per square millimetre'], [/(\d)\s?A\/m\b/g, '$1 amps per metre'],
  [/(\d),(\d{3})/g, '$1$2'], [/5 hp, 240 V DC/g, '5 horsepower, 240 volt D C'], [/N·m/g, 'newton metres'], [/ ÷ /g, ' divided by '],
  [/(\d) mm\b/g, '$1 millimetres'], [/(\d) ms\b/g, '$1 milliseconds'], [/(\d) T\b/g, '$1 teslas'], [/(\d) A\b/g, '$1 amps'],
  [/(\d) V supply/g, '$1 volt supply'], [/(\d) V\b/g, '$1 volts'], [/(\d) W\b/g, '$1 watts'], [/(\d) hp\b/g, '$1 horsepower'],
  [/(\d) Ω/g, '$1 ohms'], [/\brpm\b/g, 'R P M'], [/\bvoltage/gi, 'voltidge'], [/’/g, "'"],
  // added for the decision lines (briefing §7)
  [/\s?→\s?/g, ' to '], [/(\d)\s?%/g, '$1 percent'], [/(\d)\s?µm\b/g, '$1 micrometres'],
  [/(\d)\s?mWb\b/g, '$1 milliwebers'], [/(\d)\s?°C\b/g, '$1 degrees'], [/(\d)\s?kg\b/g, '$1 kilograms'],
  [/(\d)\s?MPa\b/g, '$1 megapascals'], [/(\d)\s?N\b/g, '$1 newtons'], [/−/g, 'minus ']
]);

/* ═══ VOICES ═══ */
const synth = typeof window.speechSynthesis === 'object' ? window.speechSynthesis : null;
let voice = null, on = true, broken = !synth, timer = 0, ticket = 0, current = null, utter = null, brokenCb = null, changeCb = null;

/** Spoken form of a line (the speech rules applied in order). */
function spoken(t) { return SPOKEN.reduce((s, [a, b]) => s.replace(a, b), t); }

/** Best voice on this computer: the course's Ryan or Libby if present, then any British English voice, then any English one. */
function findVoice() {
  if (!synth) return;
  const en = synth.getVoices().filter(v => /^en/i.test(v.lang));
  const rank = v => /ryan/i.test(v.name) ? 0 : /libby/i.test(v.name) ? 1 : 9, gb = v => /GB/i.test(v.lang) ? 0 : 1, nat = v => /natural|google|premium|enhanced/i.test(v.name) ? 0 : 1;
  en.sort((a, b) => rank(a) - rank(b) || gb(a) - gb(b) || nat(a) - nat(b)); voice = en[0] || null;
  if (changeCb) changeCb();
}
if (synth) { findVoice(); synth.addEventListener('voiceschanged', findVoice); }

/* ═══ SAY ═══ */
/** Speak line id with text (only call from a press or a tour started by one); done() runs when it ends or is timed out.
 *  With no voice the caption is timed instead. A newer say() or hush() cancels this one without calling its done(). */
function say(id, text, done) {
  const my = ++ticket, secs = text.split(/\s+/).length / WORDS_PER_S + LEAD_S; clearTimeout(timer); current = id;
  if (typeof Music === 'object' && Music.src) Music.stop();                     // music and voice never together
  const end = () => { if (my === ticket) { ticket++; clearTimeout(timer); current = null; if (done) done(); } };
  const silent = () => { timer = setTimeout(end, secs * 1000); };
  if (!on || broken || !voice || VOICE_SOURCE !== 'browser') return silent();
  synth.cancel(); const u = new SpeechSynthesisUtterance(spoken(text)); u.voice = voice; u.lang = voice.lang; u.rate = RATE; let began = false;
  u.onstart = () => { began = true; clearTimeout(timer); timer = setTimeout(end, secs * 1000 * END_SLACK + END_LEAD_MS); };
  u.onend = () => { if (began) end(); };
  u.onerror = e => { if (my !== ticket || e.error === 'interrupted' || e.error === 'canceled') return; fail(); clearTimeout(timer); silent(); };
  timer = setTimeout(() => { if (!began && my === ticket) { fail(); synth.cancel(); silent(); } }, START_WAIT_MS);
  utter = u;                                                                    // held here so the browser does not drop it mid-line
  synth.speak(u);
}

/** The browser's voice did not start: captions from now on, and the page is told once. */
function fail() { if (broken) return; broken = true; if (brokenCb) brokenCb('Your browser\u2019s voice did not start, so the words run as captions.'); if (changeCb) changeCb(); }

/** Stop speaking now (no done() is called). */
function hush() { ticket++; clearTimeout(timer); current = null; utter = null; if (synth) synth.cancel(); }

return {
  say, hush, spoken,
  /** Whether a voice can speak here (no voice: "Hear it" is not shown and captions run by themselves). */
  available: () => !!synth && !broken && !!voice && VOICE_SOURCE === 'browser',
  speaking: () => current, enabled: () => on,
  setEnabled: v => { on = !!v; if (!on) hush(); },
  onBroken: cb => { brokenCb = cb; },
  /** cb() runs whenever available() may have changed (voices loaded, or the voice broke). */
  onChange: cb => { changeCb = cb; }
};
})();
