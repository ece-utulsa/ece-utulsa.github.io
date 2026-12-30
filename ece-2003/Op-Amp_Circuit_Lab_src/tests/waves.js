// DEF-410 and DEF-411 checks on the test build (developer tests, not acceptance).
//  A. Defaults: with nothing stored, the inverting, non-inverting, summing and difference amplifiers open with 1 kHz
//     sines whose peaks are C20's values (v_c of the summing amplifier stays −0.2 V DC), in Ideal and Real: the scope
//     trace moves (source range in the window = ±peak), v_o's range is the C20 result, and the schematic's live source
//     value equals the engine's value at the time shown, at two different times.
//  B. Sawtooth and pulse on every circuit, Ideal and Real: each source value equals an independent formula at the time
//     shown; the pulse's share of time at +peak equals its duty cycle; and the physics holds:
//     inverting / non-inverting / follower / summing / difference (Ideal): v_o = the circuit's linear sum at every sample;
//     integrator (Ideal): dv_o/dt = −(v_s/R_in + v_o/R_f)/C on the ramps and the flat parts;
//     differentiator (Ideal): v_o = −R_f C dv_s/dt on the sawtooth ramp once R_s C has passed, a jump drives v_o to the
//     rail, and between pulse edges v_o decays to 0;
//     comparator (Ideal): v_o = +V_sat when v_s > V_ref, else −V_sat; Schmitt trigger (Ideal) with a sawtooth: v_o = −V_sat
//     above V_T+, +V_sat below V_T−;
//     inverting (Real): after a jump |dv_o/dt| ≤ SR; on the ramp v_o is within 3 % of the span of −(R_f/R_in) v_s.
//  C. Duty cycle as a field: the duty slider shows for a pulse only, has an accessible name and 5 %…95 % in 5 % steps;
//     an import with 4, 96, 37, "50", null or a list is refused naming the duty cycle and nothing changes; a file
//     without one (as before v4.1.0) loads with 50 %; stored settings with a bad duty reset that value alone; export
//     and import keep a 30 % pulse.
//  D. DEF-410 migration of settings saved by v4.0.x (no duty cycle stored): an untouched store moves each old DC default
//     to the sine default (scope moves, note shown once, nothing counted as reset, saved again); values the student
//     changed are kept (level, DC with another level or frequency); mixed sources; a v4.1.0 store and an imported old
//     file are not migrated.
//  E. v4.1.1 Code Quality findings on v4.1.0: CQ-OA410-001 a Schmitt trigger whose threshold a sawtooth or
//     triangle passes by 0.34 % of its peak switches in that period (and one it misses by the same amount never does),
//     under several frame timings; CQ-OA410-002 the window boxes give a sawtooth's, pulse's and triangle's extremes
//     exactly (sources and v_o, inverting, follower, summing with a 4 kHz source beside a 1 kHz one), in Ideal and Real;
//     CQ-OA410-003 resets and the migration together: the note names the moved sources and excepts them from "every
//     other saved value was kept"; CQ-OA410-004 a part block deleted from a circuit with no parts is not a reset.
// Usage: node waves.js <test build> <out.json>     (NODE_PATH must hold playwright)
const { chromium } = require('playwright');
const fs = require('fs');
const LS_KEY = 'opamp-lab-v4';
const TOL_IDEAL = 1e-6;      // relative, algebraic identities of the ideal model
const clone = o => JSON.parse(JSON.stringify(o));
/* an independent source formula (the waveforms as the page caption states them) */
function srcAt(s, t) {
  if (s.wave === 'dc') return s.amp;
  const ph = ((s.f * t) % 1 + 1) % 1;
  const u = s.wave === 'sine' ? Math.sin(2 * Math.PI * ph) : s.wave === 'square' ? (ph < 0.5 ? 1 : -1) : s.wave === 'sawtooth' ? 2 * ph - 1
    : s.wave === 'pulse' ? (ph < s.duty / 100 ? 1 : -1) : 1 - 4 * Math.abs(ph - 0.5);
  return s.off + s.amp * u;
}
/* a value printed by the page ("−0.444 mV", "3.2 V") in volts */
function volts(t) {
  const m = /(−|-)?([\d.]+)\s*([mµk]?)V/.exec(t.replace(/\u2009|\u00a0/g, ' ')); if (!m) return NaN;
  return (m[1] ? -1 : 1) * +m[2] * ({ m: 1e-3, 'µ': 1e-6, k: 1e3, '': 1 })[m[3]];
}
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const fails = [], res = { A: [], B: [], C: [], D: [], E: [] }; let n = 0;
  const ok = (c, what) => { n++; if (!c) fails.push(what); return !!c; };
  await p.goto('file://' + process.argv[2]); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const DEF = await p.evaluate(() => window.OPAMP_TEST.snapshot());
  // ── A. defaults ──
  const C20 = { inv: { vs: 0.8, vo: [-4, 4] }, ninv: { vs: 3, vo: [-6, 6] }, sum: { va: 1, vb: 0.5, vo: [-2.5, 4.5] }, diff: { va: 1, vb: 1.5, vo: [-2, 2] } };
  for (const mode of ['ideal', 'real']) for (const id of Object.keys(C20)) {
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
    await p.click('#circs button[data-c="' + id + '"]'); await p.click('input[name=mode][value=' + mode + ']'); await p.waitForTimeout(50);
    const r = await p.evaluate(() => { const T = window.OPAMP_TEST; T.run(3); const a = T.now(); return { M: a.M, last: a.last, snap: T.snapshot() }; });
    const want = C20[id], tol = mode === 'ideal' ? 0.002 : 0.03;
    for (const k of Object.keys(want).filter(q => q !== 'vo')) {
      const s = r.snap.c[id].s[k];
      ok(s.wave === 'sine' && s.f === 1e3 && s.amp === want[k] && Math.abs(r.M.max[k] - want[k]) <= 0.002 * want[k] && Math.abs(r.M.min[k] + want[k]) <= 0.002 * want[k],
        'A ' + id + ' ' + mode + ' ' + k + ': ' + JSON.stringify(s) + ' range ' + r.M.min[k] + ' to ' + r.M.max[k]);
    }
    if (id === 'sum') ok(r.snap.c.sum.s.vc.wave === 'dc' && r.snap.c.sum.s.vc.amp === -0.2, 'A sum v_c stays −0.2 V DC: ' + JSON.stringify(r.snap.c.sum.s.vc));
    const span = want.vo[1] - want.vo[0];
    ok(Math.abs(r.M.min.vo - want.vo[0]) <= tol * span && Math.abs(r.M.max.vo - want.vo[1]) <= tol * span, 'A ' + id + ' ' + mode + ' v_o range ' + r.M.min.vo + ' to ' + r.M.max.vo + ', C20 ' + want.vo);
    // the live source value on the schematic is the engine's value at the time shown, at two times
    const k0 = Object.keys(want)[0], seen = [];
    for (const dt of [0.13e-3, 0.29e-3]) {
      const q = await p.evaluate(([id, k0, dt]) => { const T = window.OPAMP_TEST; T.runTo(T.now().t + dt); T.run(0); return { v: T.now().last.n[k0], txt: document.getElementById('lv-' + id + '-' + k0).textContent }; }, [id, k0, dt]);
      seen.push(q.v);
      ok(Math.abs(volts(q.txt) - q.v) <= Math.max(0.01 * Math.abs(q.v), 1e-3), 'A ' + id + ' ' + mode + ' live ' + k0 + ' label "' + q.txt + '" vs engine ' + q.v);
    }
    ok(Math.abs(seen[0] - seen[1]) > 1e-3, 'A ' + id + ' ' + mode + ': the live value does not move: ' + seen);
    res.A.push([id, mode, r.M.min.vo, r.M.max.vo]);
  }
  // ── B. sawtooth and pulse on every circuit ──
  const ORDER = ['inv', 'ninv', 'buf', 'sum', 'diff', 'int', 'dif', 'cmp', 'sch'];
  for (const mode of ['ideal', 'real']) for (const id of ORDER) for (const wave of ['sawtooth', 'pulse']) {
    const d = clone(DEF); d.circ = id; d.mode = mode; d.running = false;
    const c = d.c[id], k0 = Object.keys(c.s)[0];
    c.s[k0] = { wave, amp: id === 'sch' ? 8 : id === 'cmp' ? 2 : id === 'dif' && wave === 'pulse' ? 0.5 : 1, f: 1e3, off: 0, duty: 30 };   // the differentiator's pulse stays off the rails
    if (id === 'cmp' || id === 'sch') c.s.vr = { wave: 'dc', amp: 0.5, f: 1e3, off: 0, duty: 50 };
    const tag = 'B ' + id + ' ' + mode + ' ' + wave;
    const why = await p.evaluate(dd => window.OPAMP_TEST.load(dd), d);
    if (!ok(why === null, tag + ' load refused: ' + why)) continue;
    const S0 = await p.evaluate(() => { const T = window.OPAMP_TEST; T.run(4); return { t: T.now().t, vsat: T.now().vsat, M: T.now().M, status: T.now().status }; });
    ok(Number.isFinite(S0.M.pLavg) && Number.isFinite(S0.M.max.vo) && S0.status, tag + ': readouts not finite or no status: ' + JSON.stringify(S0).slice(0, 200));
    // sample one period at 200 points (avoiding the exact edges)
    const T0 = Math.ceil(S0.t * 1e3) * 1e-3 + 1e-3, pts = [];
    for (let i = 0; i < 200; i++) {
      const tt = T0 + (i + 0.37) / 200 * 1e-3;
      pts.push(await p.evaluate(tt => { const T = window.OPAMP_TEST; T.runTo(tt); const a = T.now(); return { t: a.last.t, x: a.last.n, vo: a.last.n.vo, vc: a.vc }; }, tt));
    }
    const s0 = c.s[k0];
    ok(pts.every(q => Math.abs(q.x[k0] - srcAt(s0, q.t)) <= 1e-9 * Math.max(1, Math.abs(q.x[k0]))), tag + ': source value differs from the formula');
    if (wave === 'pulse') { const hi = pts.filter(q => q.x[k0] > 0).length / pts.length; ok(Math.abs(hi - 0.3) <= 0.011, tag + ': share at +peak ' + hi + ', duty 30 %'); }
    const P = c.p, vs = S0.vsat;
    if (mode === 'ideal') {
      const lin = { inv: x => -P.Rf / P.Rin * x.vs, ninv: x => P.R2 / (P.R1 + P.R2) * (1 + P.Rf / P.Rin) * x.vs, buf: x => x.vs,
        sum: x => -(P.Rf / P.Ra * x.va + P.Rf / P.Rb * x.vb + P.Rf / P.Rc * x.vc), diff: x => -P.R2 / P.R1 * x.va + P.R4 / (P.R3 + P.R4) * (1 + P.R2 / P.R1) * x.vb }[id];
      if (lin) ok(pts.every(q => Math.abs(q.vo - Math.max(-vs, Math.min(vs, lin(q.x)))) <= TOL_IDEAL * Math.max(1, Math.abs(q.vo))), tag + ': v_o is not the linear sum: ' + JSON.stringify(pts.slice(0, 2)));
      if (id === 'int') {   // slope between neighbouring samples on one segment against −(v_s/R_in + v_o/R_f)/C
        let worst = 0;
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1], z = pts[i], pha = ((a.t * 1e3) % 1), phz = ((z.t * 1e3) % 1);
          if (phz < pha || (wave === 'pulse' && (pha < 0.3) !== (phz < 0.3))) continue;   // an edge between them
          const slope = (z.vo - a.vo) / (z.t - a.t), want = -((a.x.vs + z.x.vs) / 2 / P.Rin + (a.vo + z.vo) / 2 / P.Rf) / P.C;
          worst = Math.max(worst, Math.abs(slope - want) / Math.abs(want));
        }
        ok(worst <= 0.01, tag + ': integrator slope off by ' + (worst * 100).toFixed(2) + ' %');
        res.B.push([tag, 'slope error', worst]);
      }
      if (id === 'dif') {
        const tau = P.Rs * P.C, sp = pts.map(q => ({ ph: (q.t * 1e3) % 1, vo: q.vo }));
        if (wave === 'sawtooth') {
          // on the ramp the R_s C transient of the jump (R_f/R_s × 2 V) has died to under 0.2 % of −R_f C dv_s/dt after 9 τ
          const late = sp.filter(q => q.ph > 9 * tau * 1e3 && q.ph < 0.995), want = -P.Rf * P.C * 2 * s0.amp * s0.f;
          ok(late.length && late.every(q => Math.abs(q.vo - want) <= 0.005 * Math.abs(want)), tag + ': ramp v_o ' + (late[0] || {}).vo + ', want ' + want);
          const early = sp.filter(q => q.ph < 0.004);   // just after the fall of 2·peak: + rail (R_f/R_s × 2 V = 20 V > V_sat)
          ok(early.length && early.every(q => q.vo >= vs - 1e-6), tag + ': after the jump v_o ' + early.map(q => q.vo.toFixed(2)) + ', rail ' + vs);
          res.B.push([tag, 'ramp', want, (late[0] || {}).vo, 'after jump', (early[0] || {}).vo]);
        } else {
          // off the rails each edge Δ = ±2·peak gives −(R_f/R_s)·Δ·e^(−t/τ) through R_s and C; the last three edges are summed
          const G = P.Rf / P.Rs, A2 = 2 * s0.amp, T = 1 / s0.f, D = 0.3 * T;
          const exact = t => { const ph = (t * s0.f) % 1 * T; const e = x => Math.exp(-x / tau);
            return ph < D ? -G * A2 * (e(ph) - e(ph + T - D) + e(ph + T)) : G * A2 * (e(ph - D) - e(ph) + e(ph - D + T)); };
          let worst = 0, worstAbs = 0;
          for (const q of pts) { const ex = exact(q.t), er = Math.abs(q.vo - ex); worstAbs = Math.max(worstAbs, er); worst = Math.max(worst, er / (G * A2)); }
          ok(worst <= 0.03, tag + ': v_o against the exact edge response off by ' + (worst * 100).toFixed(2) + ' % of the edge step (' + worstAbs.toFixed(3) + ' V)');
          res.B.push([tag, 'edge response error (fraction of R_f/R_s × 2 peak)', worst]);
        }
      }
      if (id === 'cmp') ok(pts.every(q => Math.abs(q.x.vs - q.x.vr) < 1e-6 || q.vo === (q.x.vs > q.x.vr ? vs : -vs)), tag + ': comparator output');
      if (id === 'sch') {
        const k = P.R2 / (P.R1 + P.R2), vtp = k * vs + (1 - k) * 0.5, vtn = -k * vs + (1 - k) * 0.5;   // thresholds with V_ref through R_1
        ok(pts.every(q => (q.x.vs > vtp + 1e-6 ? q.vo === -vs : q.x.vs < vtn - 1e-6 ? q.vo === vs : true)), tag + ': Schmitt output against V_T± ' + vtp.toFixed(3) + ', ' + vtn.toFixed(3));
      }
    } else if (id === 'inv') {
      const sr = d.oa.sr; let worstSR = 0;
      for (let i = 1; i < pts.length; i++) worstSR = Math.max(worstSR, Math.abs(pts[i].vo - pts[i - 1].vo) / (pts[i].t - pts[i - 1].t));
      ok(worstSR <= sr * 1.01, tag + ': |dv_o/dt| ' + worstSR.toExponential(3) + ' > SR ' + sr);
      if (wave === 'sawtooth') {
        const g = -P.Rf / P.Rin, mid = pts.filter(q => { const ph = (q.t * 1e3) % 1; return ph > 0.4 && ph < 0.9; }), span = 2 * Math.abs(g) * s0.amp;
        ok(mid.every(q => Math.abs(q.vo - g * q.x.vs) <= 0.03 * span), tag + ': Real ramp off the ideal by more than 3 % of the span');
      }
      res.B.push([tag, 'max slope', worstSR]);
    }
  }
  // ── C. the duty cycle as a field ──
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
  const ui = await p.evaluate(() => {
    const sel = [...document.querySelectorAll('select[data-src="vs"]')].find(x => x.offsetParent), duty = document.getElementById('ctl-inv-vs-duty');
    const shownSine = !!duty.offsetParent; sel.value = 'pulse'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    return { opts: [...sel.options].map(o => o.value), shownSine, shownPulse: !!duty.offsetParent, label: duty.getAttribute('aria-label'), min: duty.min, max: duty.max, step: duty.step, out: document.getElementById('ctl-inv-vs-duty-o').textContent,
      intOpts: [...document.querySelectorAll('select[data-src="vs"]')].filter(s => s.closest('[data-for="int"]')).map(s => [...s.options].map(o => o.value))[0] };
  });
  ok(ui.opts.includes('sawtooth') && ui.opts.includes('pulse') && ui.intOpts.includes('sawtooth') && ui.intOpts.includes('pulse') && !ui.intOpts.includes('dc'), 'C menus: ' + JSON.stringify(ui));
  ok(!ui.shownSine && ui.shownPulse && /duty cycle/.test(ui.label) && ui.min === '5' && ui.max === '95' && ui.step === '5' && /50\s*%/.test(ui.out), 'C duty slider: ' + JSON.stringify(ui));
  res.C.push(ui);
  for (const [vn, v, cause] of [['4', 4, /duty cycle = 4\s*% is outside 5\s*% to 95\s*%/], ['96', 96, /outside/], ['37', 37, /not on the 5 % steps/], ['text', '50', /duty cycle is the text “50”, expected a number/], ['null', null, /duty cycle is null/], ['list', [50], /duty cycle is a list/]]) {
    const before = await p.evaluate(() => JSON.stringify(window.OPAMP_TEST.snapshot()));
    const d = clone(DEF); d.c.inv.s.vs = { wave: 'pulse', amp: 1, f: 1e3, off: 0, duty: v };
    await p.setInputFiles('#impfile', { name: 'duty.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) }); await p.waitForTimeout(80);
    const note = (await p.textContent('#ionote')).replace(/\u2063/g, ''), after = await p.evaluate(() => JSON.stringify(window.OPAMP_TEST.snapshot()));
    ok(/^Import refused: /.test(note) && cause.test(note) && /Nothing changed\.$/.test(note) && after === before, 'C import duty ' + vn + ': ' + note);
    res.C.push([vn, note]);
  }
  { // a file without a duty cycle (earlier versions) loads with 50 %
    const d = clone(DEF); for (const id in d.c) for (const k in d.c[id].s) delete d.c[id].s[k].duty;
    await p.setInputFiles('#impfile', { name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(d)) }); await p.waitForTimeout(80);
    const note = await p.textContent('#ionote'), snap = await p.evaluate(() => window.OPAMP_TEST.snapshot());
    ok(/^Settings imported from old\.json\.$/.test(note) && Object.values(snap.c).every(c => Object.values(c.s).every(s => s.duty === 50)), 'C old file without duty: ' + note);
    // an old stored DC choice stays DC
    const o = clone(d); o.c.inv.s.vs = { wave: 'dc', amp: -0.6, f: 1e3, off: 0 };
    await p.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem(k, t); }, [LS_KEY, JSON.stringify(o)]); await p.reload(); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ note: document.getElementById('ionote').textContent, s: window.OPAMP_TEST.snapshot().c.inv.s.vs }));
    ok(r.note === 'Saved settings restored.' && r.s.wave === 'dc' && r.s.amp === -0.6 && r.s.duty === 50, 'C old stored DC stays DC: ' + JSON.stringify(r));
  }
  { // stored settings with a bad duty: that value alone reset, named and counted
    const d = clone(DEF); d.c.inv.s.vs = { wave: 'pulse', amp: 2, f: 2e3, off: 0.5, duty: 200 };
    await p.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem(k, t); }, [LS_KEY, JSON.stringify(d)]); await p.reload(); await p.waitForTimeout(200);
    const r = await p.evaluate(() => ({ note: document.getElementById('ionote').textContent, s: window.OPAMP_TEST.snapshot().c.inv.s.vs }));
    ok(/except one value, which was reset: .*duty cycle = 200\s*% is outside 5\s*% to 95\s*% \(set to its default, 50\s*%\)/.test(r.note.replace(/\u2063/g, '')) && r.s.wave === 'pulse' && r.s.amp === 2 && r.s.f === 2e3 && r.s.off === 0.5 && r.s.duty === 50, 'C stored bad duty: ' + JSON.stringify(r));
  }
  { // export then import keeps a 30 % pulse
    const d = clone(DEF); d.c.inv.s.vs = { wave: 'pulse', amp: 2, f: 2e3, off: 0, duty: 30 };
    await p.evaluate(dd => window.OPAMP_TEST.load(dd), d);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#expbtn')]);
    const txt = fs.readFileSync(await dl.path(), 'utf8');
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
    await p.setInputFiles('#impfile', { name: 'rt.json', mimeType: 'application/json', buffer: Buffer.from(txt) }); await p.waitForTimeout(80);
    const s = await p.evaluate(() => window.OPAMP_TEST.snapshot().c.inv.s.vs);
    ok(s.wave === 'pulse' && s.duty === 30, 'C export/import round trip: ' + JSON.stringify(s));
  }
  // ── D. DEF-410 one-time migration of settings saved by v4.0.x (saved settings only) ──
  const old = () => { const d = clone(DEF); for (const id in d.c) for (const k in d.c[id].s) delete d.c[id].s[k].duty;
    d.c.inv.s.vs = { wave: 'dc', amp: 0.8, f: 1e3, off: 0 }; d.c.ninv.s.vs = { wave: 'dc', amp: 3, f: 1e3, off: 0 };
    d.c.sum.s.va = { wave: 'dc', amp: 1, f: 1e3, off: 0 }; d.c.sum.s.vb = { wave: 'dc', amp: 0.5, f: 1e3, off: 0 };
    d.c.diff.s.va = { wave: 'dc', amp: 1, f: 1e3, off: 0 }; d.c.diff.s.vb = { wave: 'dc', amp: 1.5, f: 1e3, off: 0 }; return d; };   // as v4.0.8 stored its defaults
  const restore = async d => { await p.evaluate(([k, t]) => { localStorage.clear(); localStorage.setItem(k, t); }, [LS_KEY, JSON.stringify(d)]); await p.reload(); await p.waitForTimeout(700);   // past the save debounce
    return p.evaluate(k => ({ note: document.getElementById('ionote').textContent, c: window.OPAMP_TEST.snapshot().c, stored: JSON.parse(localStorage.getItem(k)) }), LS_KEY); };
  const sineOf = (s, a) => s.wave === 'sine' && s.amp === a && s.f === 1e3 && s.off === 0 && s.duty === 50;
  const MIG = /^Saved settings restored\. The lab now opens these circuits with a 1 kHz sine \((.*)\); your own settings were kept\. Choose DC in the waveform menu to go back\.$/;
  { // untouched v4.0.8 store: every old default moves, the note shows once, nothing is counted as reset
    const r = await restore(old()), m = MIG.exec(r.note.replace(/\u2063/g, ''));
    ok(m && sineOf(r.c.inv.s.vs, 0.8) && sineOf(r.c.ninv.s.vs, 3) && sineOf(r.c.sum.s.va, 1) && sineOf(r.c.sum.s.vb, 0.5) && sineOf(r.c.diff.s.va, 1) && sineOf(r.c.diff.s.vb, 1.5)
      && r.c.sum.s.vc.wave === 'dc' && r.c.sum.s.vc.amp === -0.2 && !/except|reset/.test(r.note), 'D untouched store migrates: ' + r.note + ' ' + JSON.stringify(r.c.inv.s.vs));
    ok(r.stored.c.inv.s.vs.wave === 'sine' && r.stored.c.inv.s.vs.duty === 50, 'D migrated store saved again: ' + JSON.stringify(r.stored.c.inv.s.vs));
    const M = await p.evaluate(() => { const T = window.OPAMP_TEST; T.run(3); return T.now().M; });
    ok(Math.abs(M.max.vs - 0.8) < 0.002 && Math.abs(M.min.vs + 0.8) < 0.002 && M.max.vo - M.min.vo > 7.9, 'D scope moves after migration: v_s ' + M.min.vs + ' to ' + M.max.vs + ', v_o ' + M.min.vo + ' to ' + M.max.vo);
    await p.reload(); await p.waitForTimeout(300);
    const n2 = await p.textContent('#ionote');
    ok(n2 === 'Saved settings restored.', 'D the note shows once: ' + n2);
    res.D.push(['untouched', m && m[1], n2]);
  }
  { // the student's own values are kept: inv v_s level changed, ninv chose DC with another level
    const d = old(); d.c.inv.s.vs.amp = 1.2; d.c.ninv.s.vs = { wave: 'dc', amp: -0.5, f: 1e3, off: 0 };
    const r = await restore(d), m = MIG.exec(r.note.replace(/\u2063/g, ''));
    ok(m && r.c.inv.s.vs.wave === 'dc' && r.c.inv.s.vs.amp === 1.2 && r.c.ninv.s.vs.wave === 'dc' && r.c.ninv.s.vs.amp === -0.5 && !/Inverting amplifier vs|Non-inverting/.test(m[1]) && sineOf(r.c.sum.s.va, 1),
      'D changed values kept: ' + r.note + ' ' + JSON.stringify([r.c.inv.s.vs, r.c.ninv.s.vs]));
    res.D.push(['changed', m && m[1]]);
    const d2 = old(); d2.c.inv.s.vs.f = 2e3; const r2 = await restore(d2);   // DC at another frequency keeps it too
    ok(r2.c.inv.s.vs.wave === 'dc' && r2.c.inv.s.vs.f === 2e3, 'D DC at another frequency kept: ' + JSON.stringify(r2.c.inv.s.vs));
  }
  { // mixed: one source of a circuit changed, the other untouched
    const d = old(); d.c.diff.s.va.amp = 2; const r = await restore(d), m = MIG.exec(r.note.replace(/\u2063/g, ''));
    ok(m && r.c.diff.s.va.wave === 'dc' && r.c.diff.s.va.amp === 2 && sineOf(r.c.diff.s.vb, 1.5) && /Difference amplifier vb/.test(m[1]) && !/Difference amplifier va/.test(m[1]), 'D mixed: ' + r.note + ' ' + JSON.stringify(r.c.diff.s));
    res.D.push(['mixed', m && m[1]]);
  }
  { // a store already written by v4.1.0 (duty present) is not migrated, even with the old DC values
    const d = old(); for (const id in d.c) for (const k in d.c[id].s) d.c[id].s[k].duty = 50; const r = await restore(d);
    ok(r.note === 'Saved settings restored.' && r.c.inv.s.vs.wave === 'dc', 'D v4.1.0 store with DC kept: ' + r.note);
  }
  { // an old file imported is NOT migrated
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
    await p.setInputFiles('#impfile', { name: 'old408.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(old())) }); await p.waitForTimeout(100);
    const r = await p.evaluate(() => ({ note: document.getElementById('ionote').textContent, s: window.OPAMP_TEST.snapshot().c.inv.s.vs }));
    ok(r.note === 'Settings imported from old408.json.' && r.s.wave === 'dc' && r.s.amp === 0.8, 'D import not migrated: ' + JSON.stringify(r));
  }
  { // CQ-OA410-003: values reset and sources moved by the migration in one restore
    const d = old(); d.c.inv.s.vs = null; const r = await restore(d), t = r.note.replace(/\u2063/g, '');
    const mv = /The lab also now opens these circuits with a 1 kHz sine, so these sources, which held their old DC defaults, were moved to it: (.*)\. Choose DC in the waveform menu to go back\. Every other saved value was kept\.$/.exec(t);
    ok(/^Saved settings restored, except 4 values, which were reset: /.test(t) && mv && /Non-inverting amplifier vs/.test(mv[1]) && !/Inverting amplifier vs/.test(mv[1])
      && t.indexOf('Every other saved value was kept') > t.indexOf('were moved to it') && sineOf(r.c.ninv.s.vs, 3), 'E CQ-003 resets and migration: ' + t);
    res.E.push(['CQ-003', t]);
  }
  { // CQ-OA410-004: a deleted part block of the follower and of the comparator (circuits with no parts) is not a reset
    for (const id of ['buf', 'cmp']) {
      const d = clone(DEF); delete d.c[id].p; const r = await restore(d), t = r.note.replace(/\u2063/g, '');
      ok(t === 'Saved settings restored.' && !/0 values/.test(t), 'E CQ-004 ' + id + ' part block deleted: ' + t);
      res.E.push(['CQ-004 ' + id, t]);
    }
    const d = clone(DEF); delete d.c.buf.p; d.c.inv.vcc = 99; const r = await restore(d), t = r.note.replace(/\u2063/g, '');   // with a real reset beside it: one value, named
    ok(/^Saved settings restored, except one value, which was reset: /.test(t) && !/Voltage follower part values/.test(t), 'E CQ-004 beside a real reset: ' + t);
  }
  // ── E. CQ-OA410-001 and 002 ──
  await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(200);
  const setup = async (circ, mode, edit) => { const d = clone(DEF); d.circ = circ; d.mode = mode; d.running = false; edit(d.c[circ]); return p.evaluate(dd => window.OPAMP_TEST.load(dd), d); };
  { // CQ-001: Code Quality's case. Schmitt, Ideal, 15 V, R1 20 kΩ, R2 10 kΩ, V_ref offset −0.25 V: V_T+ = −0.25·(2/3) + 15/3 = 4.8333 V
    const VTP = -0.25 * 2 / 3 + 15 / 3;   // (no pulse: it holds its peak for its duty cycle, many steps, so there is nothing to miss)
    for (const [w, f, duty] of [['sawtooth', 3e3, 50], ['tri', 3e3, 50], ['sawtooth', 7e3, 50], ['sawtooth', 150, 50]]) for (const over of [1.0034, 1 / 1.0034]) for (const timing of ['bulk', 'frames', 'odd']) {
      const peak = Math.round(VTP * over / 0.05) * 0.05;   // on the 0.05 V slider grid: 4.85 V passes V_T+ by 0.34 %, 4.80 V misses it by 0.69 %
      const why = await setup('sch', 'ideal', c => { c.vcc = 15; c.p = { R1: 20e3, R2: 10e3 }; c.s.vs = { wave: w, amp: peak, f, off: 0, duty }; c.s.vr = { wave: 'sine', amp: 0, f: 100, off: -0.25, duty: 50 }; });
      const r = await p.evaluate(([f, timing, w]) => {
        const T = window.OPAMP_TEST; T.reset(); const P = 1 / f, ends = [];
        const go = t => { if (timing === 'bulk') return T.runTo(t); if (timing === 'frames') { let u = T.now().t; while (u < t - 1e-15) u = T.runTo(Math.min(t, u + P / 37)).t; return T.runTo(t); }
          let u = T.now().t; while (u < t - 1e-15) u = T.runTo(Math.min(t, u + P * 0.0123456)).t; return T.runTo(t); };
        const tFirst = w === 'tri' ? 0.75 * P : 1.25 * P;   // after the first peak: triangle at P/2, sawtooth just before P
        go(tFirst); ends.push(T.now().vo);
        go(10.5 * P); ends.push(T.now().vo);
        return ends;
      }, [f, timing, w]);
      const want = over > 1 ? -15 : 15;
      ok(!why && r[0] === want, 'E CQ-001 ' + w + ' ' + f + ' Hz peak ' + peak + ' V (V_T+ ' + VTP.toFixed(4) + ' V) ' + timing + ': v_o after the first peak ' + r[0] + ', want ' + want + (why ? ' refused ' + why : ''));
      res.E.push(['CQ-001', w, f, peak, timing, r]);
    }
  }
  { // CQ-002: window extremes exact (Code Quality's cases, and pulse and triangle), Ideal and Real
    const cases = [
      ['inv', c => { c.s.vs = { wave: 'sawtooth', amp: 0.8, f: 1e3, off: 0, duty: 50 }; }, { vs: [0.8, -0.8], vo: [4, -4] }],
      ['inv', c => { c.s.vs = { wave: 'pulse', amp: 0.8, f: 1e3, off: 0.1, duty: 5 }; }, { vs: [0.9, -0.7], vo: [3.5, -4.5] }],
      ['inv', c => { c.s.vs = { wave: 'tri', amp: 0.8, f: 1e3, off: 0, duty: 50 }; }, { vs: [0.8, -0.8], vo: [4, -4] }],
      ['buf', c => { c.s.vs = { wave: 'sawtooth', amp: 10, f: 1e3, off: 0, duty: 50 }; }, { vs: [10, -10], vo: [10, -10] }],
      ['sum', c => { c.s.va = { wave: 'sawtooth', amp: 1, f: 4e3, off: 0, duty: 50 }; c.s.vb = { wave: 'sine', amp: 0.5, f: 1e3, off: 0, duty: 50 }; }, { va: [1, -1] }],
    ];
    for (const mode of ['ideal', 'real']) for (const [circ, edit, want] of cases) {
      const why = await setup(circ, mode, edit);
      const M = await p.evaluate(() => { const T = window.OPAMP_TEST; T.reset(); T.run(4); return T.now().M; });
      for (const k in want) {
        if (mode === 'real' && k === 'vo') continue;   // the Real output cannot jump: its extremes are what it reaches (not checked here)
        const [hi, lo] = want[k], tol = 1e-6 * Math.max(1, Math.abs(hi), Math.abs(lo));
        ok(!why && Math.abs(M.max[k] - hi) <= tol && Math.abs(M.min[k] - lo) <= tol, 'E CQ-002 ' + circ + ' ' + mode + ' ' + k + ': ' + M.max[k] + ' to ' + M.min[k] + ', want ' + hi + ' to ' + lo + (why ? ' refused ' + why : ''));
        res.E.push(['CQ-002', circ, mode, k, M.max[k], M.min[k]]);
      }
    }
  }
  ok(!errs.length, 'page errors: ' + errs.slice(0, 5).join('; '));
  fs.writeFileSync(process.argv[3], JSON.stringify({ errs, fails, res }, null, 1));
  for (const f of fails.slice(0, 40)) console.log('FAIL ' + f);
  console.log('waves: defaults ' + res.A.length + ' circuit-model cases, new waveforms 36 cases, duty ' + res.C.length + ', migration ' + res.D.length + ', v4.1.1 findings ' + res.E.length + ' recorded; checks ' + n + ', failed ' + fails.length);
  await b.close(); process.exitCode = fails.length ? 1 : 0;
})();
