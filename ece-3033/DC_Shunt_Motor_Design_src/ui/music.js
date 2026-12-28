/* TOC: MUSIC
 *   SCORE   an original four-bar piece in 12/8, D minor, written for this page: war drums, a horn call, heavy chords
 *   SOUNDS  every sound is calculated here from sines, saws and noise; there is no recording and no outside file
 *   PLAYER  renders the piece once, then plays it only after a press
 */
'use strict';
const Music = {
  BEAT: 0.6, BEATS: 16, TAIL: 3.4,                                   // s a beat (three eighths); beats until the motor is whole; s of ringing after it
  HITS: [4, 5, 6, 7, 10, 12, 14, 16],                                // beats where a part locks in: four poles, rotor, brushes, two end shields
  /* horn call: [length in eighths, midi note, second voice from bar two] */
  HORN: [[3, 50], [4, 57], [1, 55], [1, 57], [3, 60], [6, 57, 50], [3, 53, 48], [3, 55, 48], [4, 58, 53], [1, 57, 53], [1, 55, 50], [5, 60, 55], [1, 58, 55], [3, 55, 50], [3, 57, 50], [3, 60, 57], [3, 64, 57], [15, 62, 57]],
  /* chords: [beat, length in beats, root midi note, muted] */
  CHORDS: [[4, 1, 38], [5, 1, 38], [6, 1, 41], [7, 1, 36], [8, 1.9, 34], [10, 1.9, 36], [12, 1.9, 31], [14, 1.9, 33], [16, 5.4, 38]],
  /** Write the whole piece into an audio context (used offline). */
  write(c, out) {
    const f = m => 440 * 2 ** ((m - 69) / 12), B = this.BEAT, E = B / 3, len = c.length / c.sampleRate, nz = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), nd = nz.getChannelData(0);
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1; for (let i = 0; i < nd.length; i++) nd[i] = rnd();
    const gain = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; }, filt = (type, hz, q, to, db = 0) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = hz; n.Q.value = q; n.gain.value = db; n.connect(to); return n; };
    const pan = (v, to) => { const p = c.createStereoPanner(); p.pan.value = v; p.connect(to); return p; }, osc = (type, hz, t, d, to, det = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, t); o.detune.value = det; o.connect(to); o.start(t); o.stop(t + d); return o; };
    const hiss = (t, d, to) => { const s = c.createBufferSource(); s.buffer = nz; s.loop = true; s.connect(to); s.start(t, (t * 0.37) % 1.5); s.stop(t + d); };
    const fall = (g, t, v, d, a = 0.002) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(v * 0.001, t + d); };
    /* the hall: decaying noise, darker as it fades */
    const ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate); for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); let y = 0; for (let i = 0; i < a.length; i++) { const x = i / a.length; y += (rnd() - y) * (0.55 - 0.45 * x); a[i] = y * (1 - x) ** 3.2; } }
    const hall = c.createConvolver(); hall.buffer = ir; hall.connect(gain(0.55, out)); const dry = (v, wet, p = 0) => { const n = pan(p, out), g = gain(v, n); if (wet) g.connect(gain(wet, hall)); return g; };
    /* big drum: a falling tone and a skin slap */
    const boom = (t, v, hz = 54, p = 0) => { const g = dry(1, 0.3, p), e = gain(0, g); fall(e, t, v * 0.75, 0.6); const o = osc('sine', hz * 2.6, t, 0.8, e); o.frequency.exponentialRampToValueAtTime(hz, t + 0.09); const s = gain(0, filt('lowpass', 900, 0.7, g)); fall(s, t, v * 0.9, 0.13); hiss(t, 0.15, s); const k = gain(0, g); fall(k, t, v * 0.5, 0.16); const q = osc('triangle', hz * 5.2, t, 0.2, k); q.frequency.exponentialRampToValueAtTime(hz * 3, t + 0.12); };   // the knock is what a laptop's small speakers can play
    /* iron: partials that do not line up, as on a struck bar */
    const iron = (t, v, base = 610, d = 0.9) => { const g = dry(1, 0.5, 0.15); [1, 1.52, 2.42, 3.17, 4.31, 5.83].forEach((r, i) => { const e = gain(0, g); fall(e, t, v / (i + 1.6), d / (1 + i * 0.35)); osc('sine', base * r, t, d, e); }); const s = gain(0, filt('highpass', 3500, 0.7, g)); fall(s, t, v * 0.5, 0.05); hiss(t, 0.06, s); };
    const crash = (t, v, d) => { const g = dry(1, 0.35, -0.2), e = gain(0, filt('highpass', 4200, 0.5, g)); fall(e, t, v, d); hiss(t, d, e); };
    /* heavy strings: root, fifth and octave pushed hard, one player on each side */
    const curve = new Float32Array(2049).map((_, i) => Math.tanh((i / 1024 - 1) * 5.5));
    const heavy = [-1, 1].map(side => { const o = dry(0.62, 0.12, side * 0.62), cab = filt('lowpass', 4400, 0.8, filt('peaking', 2200, 0.8, filt('peaking', 260, 0.8, filt('highpass', 95, 0.7, o), -4), 7)), sh = c.createWaveShaper(); sh.curve = curve; sh.oversample = '2x'; sh.connect(cab); return { sh, side }; });
    const chord = (t, d, m, mute) => { for (const h of heavy) { const low = filt('lowpass', mute ? 1500 : 6500, 0.7, h.sh), e = gain(0, low), G = e.gain; G.setValueAtTime(0, t); G.linearRampToValueAtTime(0.5, t + 0.006); G.setTargetAtTime(mute ? 0 : 0.26, t + 0.02, mute ? 0.045 : d * 0.6); G.setTargetAtTime(0, t + d - 0.05, 0.03); for (const [k, v] of [[0, 1], [7, 0.75], [12, 0.6]]) for (const det of [-6, 7]) osc('sawtooth', f(m + k), t, d + 0.15, gain(v * 0.5, e), det + h.side * 4 + k * 0.3); } const s = gain(0, dry(0.5, 0)); fall(s, t, mute ? 0.16 : 0.26, mute ? 0.16 : d); osc('triangle', f(m - 12), t, d + 0.1, s); };
    /* horns: brass opens up as it gets louder, and reaches each note from just below */
    const horn = (t, d, m, v, p) => { const g = dry(v, 0.7, p), lp = filt('lowpass', 300, 1.1, g), F = lp.frequency, e = gain(0, lp), G = e.gain, last = d > 2; F.setValueAtTime(260, t); F.linearRampToValueAtTime(2900, t + 0.13); F.setTargetAtTime(1900, t + 0.15, 0.25); G.setValueAtTime(0, t); G.linearRampToValueAtTime(1, t + 0.07); G.setTargetAtTime(0.75, t + 0.1, 0.2); G.setTargetAtTime(0, t + d - (last ? 1.6 : 0.09), last ? 0.5 : 0.045); for (const det of [-9, 0, 8]) { const o = osc('sawtooth', f(m) * 0.955, t, d + 0.3, gain(0.3, e), det + p * 8); o.frequency.exponentialRampToValueAtTime(f(m), t + 0.07); const w = c.createOscillator(), wg = c.createGain(); w.frequency.value = 5.1; wg.gain.setValueAtTime(0, t); wg.gain.linearRampToValueAtTime(f(m) * 0.006, t + Math.min(d, 0.6)); w.connect(wg); wg.connect(o.frequency); w.start(t); w.stop(t + d + 0.3); } };
    /* ── the score ── */
    for (let b = 0; b < this.BEATS; b++) { const t = b * B, big = b % 2 === 0; boom(t, big ? 0.95 : 0.6, big ? 50 : 66, big ? 0 : 0.25); if (b % 2) { boom(t + E, 0.4, 82, -0.35); boom(t + 2 * E, 0.55, 74, 0.35); } if (b > 7) boom(t + 2 * E, 0.45, 50); if (b === 15) for (let i = 0; i < 6; i++) boom(t + i * E / 2, 0.35 + i * 0.08, 90 - i * 6, (i % 2 - 0.5) * 0.7); }
    let e = 0; for (const [n, m, under] of this.HORN) { horn(e * E, n * E * (n > 5 ? 0.97 : 0.94), m, 0.64, -0.25); if (under) horn(e * E, n * E * 0.94, under, 0.28, 0.35); if (n === 15) horn(e * E, n * E, 50, 0.22, 0.1); e += n; }
    for (const [b, d, m] of this.CHORDS) { if (d < 1.5 || b === 16) chord(b * B, d * B * (b < 8 ? 0.94 : 1), m); else { chord(b * B, 0.95 * B, m); for (let i = 3; i < 6; i++) chord(b * B + i * E, E * 0.9, m, true); } }
    for (const b of this.HITS) { const end = b === 16; iron(b * B, end ? 0.42 : 0.3, b < 8 ? 560 + (b - 4) * 45 : 520, end ? 2.2 : 0.9); boom(b * B, end ? 1 : 0.7, end ? 41 : 58); if (b === 4 || b === 10 || end) crash(b * B, end ? 0.3 : 0.16, end ? 3 : 1.1); }
  },
  /** The finished piece as a buffer, scaled so its loudest point is at 0.7 of full scale: loud enough, and it cannot clip. */
  async render(rate = 44100) {
    if (this.buffer) return this.buffer; const O = window.OfflineAudioContext, c = new O(2, Math.ceil((this.BEATS * this.BEAT + this.TAIL) * rate), rate), comp = c.createDynamicsCompressor(); Object.assign(comp.threshold, { value: -20 }); comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18; const low = c.createBiquadFilter(); low.type = 'highpass'; low.frequency.value = 42; comp.connect(low); low.connect(c.destination);
    this.write(c, comp); const b = await c.startRendering(); let top = 0; for (let k = 0; k < 2; k++) for (const v of b.getChannelData(k)) top = Math.max(top, Math.abs(v)); const n = b.length, end = Math.floor(rate * 1.2);
    for (let k = 0; k < 2; k++) { const a = b.getChannelData(k); for (let i = 0; i < n; i++) a[i] *= 0.7 / top * (i > n - end ? ((n - i) / end) ** 1.5 : 1); } return this.buffer = b;
  },
  /** Call from a press. Resolves to true once sound is running, or false if this browser gives none. */
  async play(done, wait) {
    this.stop(0.05); const my = this.ticket = (this.ticket || 0) + 1;
    try {
      const A = window.AudioContext; if (!A) return false; this.ctx = this.ctx || new A(); const wake = this.ctx.resume(); await new Promise(r => setTimeout(r, 40)); const b = await this.render(); await wait; await Promise.race([wake, new Promise(r => setTimeout(r, 800))]); if (my !== this.ticket) return null; if (this.ctx.state !== 'running') return false;
      const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.connect(g); g.connect(this.ctx.destination); this.t0 = this.ctx.currentTime + 0.12; s.start(this.t0); s.onended = () => { if (this.src === s) { this.src = null; this.ctx.suspend(); done(); } }; this.src = s; this.vol = g; return true;
    } catch (e) { console.warn(e); return false; }
  },
  /** Seconds into the piece as heard. */
  now() { return this.ctx.currentTime - this.t0 - (this.ctx.outputLatency || this.ctx.baseLatency || 0); },
  stop(fade = 0.3) { this.ticket = (this.ticket || 0) + 1; const s = this.src; if (!s) return; this.src = null; const t = this.ctx.currentTime; this.vol.gain.setValueAtTime(1, t); this.vol.gain.linearRampToValueAtTime(0, t + fade); s.stop(t + fade + 0.02); }
};
