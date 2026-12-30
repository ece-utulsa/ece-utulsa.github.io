// Shows that ref.js's own sawtooth offset at small R_in comes from its step (developer evidence for longrun.js, not acceptance):
// the integrator at R_in 100 Ω, C 1 µF, R_f 1 MΩ, 1 V 1 kHz sawtooth, run from t = 0 to 7 s with ref.js at its step dt and at
// dt/2; its window max and min are printed beside the exact figures (+0.8333, −1.6667 V). Usage: node refjsDt.js
const ref = require('./ref_oracle_v410.js');
const F = 1e3, T_END = 7;   // Hz, s
const q = { vcc: 15, RL: 10e3, p: { Rin: 100, C: 1e-6, Rf: 1e6 }, s: { vs: { wave: 'sawtooth', amp: 1, f: F, off: 0, duty: 50 } } };
for (const div of [1, 2]) {
  const dt = 1 / (20000 * F * div), ts = []; for (let k = 0; k < 400; k++) ts.push(T_END + k / (400 * F));
  const v = ref.simulate('int', q, 'ideal', {}, 0, dt, ts).map(o => o.vo);
  console.log('ref.js dt = ' + dt.toExponential(3) + ' s: max ' + Math.max(...v).toFixed(4) + ' V, min ' + Math.min(...v).toFixed(4) + ' V (exact +0.8333, −1.6667)');
}
