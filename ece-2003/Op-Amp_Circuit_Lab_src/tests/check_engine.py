#!/usr/bin/env python3
"""Developer check of the engine step (CQ-OA44-001), not acceptance.

Runs random settings of the circuits whose output depends on its past or on a fast threshold: the Schmitt trigger
(ideal and Real, with an AC or DC V_ref), the comparator (ideal and Real) and Real slewing (follower, inverting
amplifier), with the two sources up to 10^5 apart in frequency. Each lab run is compared, sample by sample, with
an independent fine-step reference worked out here:
  - ideal Schmitt: the state at a moment is set by the last excursion of v_s beyond V_T+ or V_T− (V_T moving with
    V_ref), found on a grid 20 times finer than the lab's step;
  - ideal comparator: v_o = ±V_CC by the sign of v_s − V_ref at that moment;
  - Real: the one-pole model (SR, rails) integrated with RK4 at a step far below the lab's.
A run either agrees with its reference or shows the step-cap warning (and then may differ). The CQ v4.0.4
evidence cases are included. Uses the test build named by OPAMP_BUILD_DIR, as tests/check_opamp.py does.
Usage: python3 tests/check_engine.py [N]"""
import math, os, random, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import check_opamp as C

REF_FINE = 20            # the ideal Schmitt reference grid is this many times finer than the lab's source-bound step
AMBIG_STEPS = 2          # a sample within this many lab steps of a reference flip is not counted (either side is right)
REAL_TOL = 0.02          # Real: largest allowed |v_o − reference| as a fraction of the rail-to-rail span 2·V_sat
VSAT_HR = 1.2            # V, the Real model's headroom (lab.js VSAT_HEADROOM)
REAL_REF_PTS = 4000      # Real reference: RK4 steps per period of the fastest source (or finer, for the op-amp pole)
F_STOPS = sorted(f for f in C.F_LIST if 1 <= f <= 1e6)

def wave(s, t):
    """lab.js wave(): a source's value at the times t (numpy array)."""
    if s["wave"] == "dc": return np.full_like(t, s["amp"])
    ph = np.mod(s["f"] * t, 1.0)
    w = s["wave"]
    if w == "sine": u = np.sin(2 * np.pi * ph)
    elif w == "square": u = np.where(ph < 0.5, 1.0, -1.0)
    elif w == "sawtooth": u = 2 * ph - 1                                   # −1 rising to +1, then the jump back
    elif w == "pulse": u = np.where(ph < s.get("duty", 50) / 100, 1.0, -1.0)   # +1 for the duty cycle, −1 after
    else: u = 1 - 4 * np.abs(ph - 0.5)
    return s["off"] + s["amp"] * u

def wave1(s, t):
    """wave() at one time, as a float."""
    return float(wave(s, np.array([t]))[0])

def near_jump(s, t, w):
    """t lies within w of a jump of the source (square, sawtooth, pulse edges): a sample there may show either side."""
    if s["wave"] not in ("square", "sawtooth", "pulse"): return False
    edges = {"square": (0.0, 0.5), "sawtooth": (0.0,), "pulse": (0.0, s.get("duty", 50) / 100)}[s["wave"]]
    ph = (s["f"] * t) % 1.0
    return any(min(abs(ph - e), 1 - abs(ph - e)) / s["f"] < w for e in edges)

def schmitt_ref(cfg, ts, vsat, dt_lab):
    """Ideal inverting Schmitt: v_o at each sample time, and whether the sample is unambiguous."""
    p, s = cfg["p"], cfg["s"]; k = p["R2"] / (p["R1"] + p["R2"])
    fs = s["vs"]["f"] if s["vs"]["wave"] != "dc" else 0
    look = 1.5 / fs if fs else 0            # look back one and a half periods of v_s
    h = dt_lab / REF_FINE
    out, okm = [], []
    for t in ts:
        if not fs: out.append(None); okm.append(False); continue
        g = np.arange(max(0.0, t - look), t + h / 2, h)
        if g[-1] > t: g[-1] = t
        vs_, vr_ = wave(s["vs"], g), wave(s["vr"], g)
        hi, lo = vr_ * (1 - k) + vsat * k, vr_ * (1 - k) - vsat * k
        up, dn = vs_ > hi, vs_ < lo         # v_s above V_T+ → v_o at −V_sat; below V_T− → +V_sat
        ex = np.nonzero(up | dn)[0]
        if not len(ex): out.append(None); okm.append(False); continue
        j = ex[-1]; v = -vsat if up[j] else vsat
        run = j
        same = up if up[j] else dn
        while run > 0 and same[run - 1]: run -= 1
        start, end = g[run], g[j]
        # ambiguous: the excursion began within AMBIG_STEPS lab steps of t, or was shorter than that (a step may miss it)
        amb = (t - start) < AMBIG_STEPS * dt_lab or (end - start) < AMBIG_STEPS * dt_lab or run == 0
        amb = amb or near_jump(s["vs"], t, AMBIG_STEPS * dt_lab) or near_jump(s["vr"], t, AMBIG_STEPS * dt_lab)   # a sample on an edge (v4.1.0)
        out.append(v); okm.append(not amb)
    return out, okm

def real_ref(circ, cfg, oa, T):
    """Real one-pole model (SR, rails) by RK4 from t = 0 to T; returns (t, v_o) arrays."""
    p, s = cfg["p"], cfg["s"]; A, gbw, sr = oa["aol"], oa["gbw"], oa["sr"]; vsat = max(cfg["vcc"] - VSAT_HR, 0.5)
    wp = 2 * math.pi * gbw / A
    fmax = max([x["f"] for x in s.values() if x["wave"] != "dc"] + [1.0])
    dt = min(1 / (REAL_REF_PTS * fmax), 1 / (100 * gbw))
    def vin(t):
        if circ == "inv": return 0.0, (wave1(s["vs"], t) * p["Rf"]) / (p["Rin"] + p["Rf"]), p["Rin"] / (p["Rin"] + p["Rf"])
        if circ == "buf": return wave1(s["vs"], t), 0.0, 1.0
        if circ == "cmp": return wave1(s["vs"], t), wave1(s["vr"], t), 0.0
        k = p["R2"] / (p["R1"] + p["R2"]); return wave1(s["vr"], t) * (1 - k), wave1(s["vs"], t), -k   # sch: v_p = vr(1−k) + k v_o
    def d(t, vo):
        vp0, vn0, kn = vin(t)
        vp, vn = (vp0 - kn * vo, vn0) if circ == "sch" else (vp0, vn0 + kn * vo)
        r = wp * (A * (vp - vn) - vo); r = max(-sr, min(sr, r))
        if (vo >= vsat and r > 0) or (vo <= -vsat and r < 0): r = 0.0
        return r
    n = int(math.ceil(T / dt)); dt = T / n; vo = 0.0
    ts, vs_ = np.empty(n + 1), np.empty(n + 1); ts[0] = 0; vs_[0] = vo; t = 0.0
    for i in range(n):
        k1 = d(t, vo); k2 = d(t + dt / 2, vo + dt / 2 * k1); k3 = d(t + dt / 2, vo + dt / 2 * k2); k4 = d(t + dt, vo + dt * k3)
        vo = max(-vsat, min(vsat, vo + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4))); t += dt; ts[i + 1] = t; vs_[i + 1] = vo
    return ts, vs_

def src(wave_, amp, f, off=0.0):
    return {"wave": wave_, "amp": amp, "f": f, "off": off}

def cases(N, seed=20261229):
    """Random settings: (tag, circ, mode, cfg, oa, windows)."""
    rng = random.Random(seed); out = []
    pres = C.PRESETS
    def oa_of(name): A, gbw, sr, il = pres[name]; return {"preset": name, "aol": A, "gbw": gbw, "sr": sr, "ilim": il}
    # the CQ v4.0.4 evidence: Schmitt, ideal, V_ref = sine 1 Hz amplitude 0, v_s 8 V sine at 100 kHz and 3 kHz
    for fs in (100e3, 3e3):
        cfg = {"vcc": 15, "RL": 1e4, "p": {"R1": 20e3, "R2": 10e3}, "s": {"vs": src("sine", 8, fs), "vr": src("sine", 0, 1)}}
        out.append(("evidence sch 1 Hz + %g Hz" % fs, "sch", "ideal", cfg, oa_of("741"), 1))
    for i in range(N):
        kind = i % 6
        ratio = 10 ** rng.uniform(0, 5)
        if kind in (0, 1):                  # ideal Schmitt, AC or DC V_ref
            fr = rng.choice([f for f in F_STOPS if f <= 100])
            fs = min(F_STOPS, key=lambda f: abs(math.log(f / (fr * ratio))))
            R1, R2 = rng.choice([r for r in C.R_LIST if 10e3 <= r <= 100e3]), rng.choice([r for r in C.R_LIST if 3e3 <= r <= 30e3])
            vcc = rng.choice([5, 9, 12, 15]); vt = vcc * R2 / (R1 + R2)
            ramp = round(rng.uniform(0, 2) / 0.05) * 0.05
            amp = min(10.0, round((vt + ramp * R1 / (R1 + R2) + rng.uniform(0.2, 4)) / 0.05) * 0.05)
            vr = src(rng.choice(["sine", "tri", "square", "sawtooth", "pulse"]), round(ramp, 2), fr) if kind == 0 else src("dc", round(ramp, 2), 1e3)
            cfg = {"vcc": vcc, "RL": 1e4, "p": {"R1": R1, "R2": R2}, "s": {"vs": src(rng.choice(["sine", "tri", "sawtooth"]), round(amp, 2), fs), "vr": vr}}
            out.append(("sch ideal %d" % i, "sch", "ideal", cfg, oa_of("741"), 1))
        elif kind == 2:                     # ideal comparator
            fr = rng.choice([f for f in F_STOPS if f <= 100]); fs = min(F_STOPS, key=lambda f: abs(math.log(f / (fr * ratio))))
            cfg = {"vcc": 12, "RL": 1e4, "p": {}, "s": {"vs": src("sine", round(rng.uniform(1, 8), 1), fs), "vr": src("sine", round(rng.uniform(0, 3), 1), fr)}}
            out.append(("cmp ideal %d" % i, "cmp", "ideal", cfg, oa_of("741"), 1))
        else:                               # Real: Schmitt, comparator, follower, inverting; ratios kept small for the Python reference
            circ = ["sch", "cmp", "buf", "inv"][(i // 6) % 4]
            part = rng.choice(["741", "LM358", "TL071"])
            fmin = rng.choice([f for f in F_STOPS if 2e3 <= f <= 2e4]); fmax = min(F_STOPS, key=lambda f: abs(math.log(f / (fmin * 10 ** rng.uniform(0, 1.3)))))
            if circ == "sch":
                cfg = {"vcc": 15, "RL": 1e4, "p": {"R1": 20e3, "R2": 10e3}, "s": {"vs": src("sine", 8, fmax), "vr": src("sine", round(rng.uniform(0, 2), 1), fmin)}}
            elif circ == "cmp":
                cfg = {"vcc": 15, "RL": 1e4, "p": {}, "s": {"vs": src("sine", round(rng.uniform(1, 8), 1), fmax), "vr": src("sine", round(rng.uniform(0, 1), 1), fmin)}}
            elif circ == "buf":
                cfg = {"vcc": 15, "RL": 1e4, "p": {}, "s": {"vs": src(rng.choice(["sine", "square", "sawtooth", "pulse"]), round(rng.uniform(1, 10), 1), fmax)}}
            else:
                cfg = {"vcc": 15, "RL": 1e4, "p": {"Rin": 10e3, "Rf": rng.choice([10e3, 22e3, 47e3])}, "s": {"vs": src("sine", round(rng.uniform(0.5, 4), 1), fmax)}}
            out.append(("%s real %s %d" % (circ, part, i), circ, "real", cfg, oa_of(part), 1))
    rd = random.Random(seed + 1)                # a pulse gets a random duty cycle on the slider's 5 % steps
    for case in out:
        for sk in case[3]["s"].values():
            sk["duty"] = rd.choice(range(5, 96, 5)) if sk["wave"] == "pulse" else 50
    return out

def main(N):
    cs = cases(N)
    jobs = [{"set": {"circ": c, "mode": m, "cfg": cfg, "oa": oa}, "w": w, "trace": "vs"} for _, c, m, cfg, oa, w in cs]
    res = C.drive(jobs)
    stats = {"runs": 0, "warned": 0, "samples": 0, "ambiguous": 0, "wrong": 0, "wrong_unwarned": 0}
    worst_real = 0.0
    for (tag, circ, mode, cfg, oa, w), r in zip(cs, res):
        C.ok(r["why"] is None, "refused: %s: %s" % (tag, r["why"]))
        if r["why"]: continue
        stats["runs"] += 1
        ts, vo = np.array(r["tb"]), np.array(r["vo"])
        warned = r.get("stepWarn", False); stats["warned"] += warned
        acs = [x["f"] for x in cfg["s"].values() if x["wave"] != "dc"]
        fmax, Tw = max(acs), C.CYCLES / min(acs)
        need = Tw * fmax * C.SRC_STEPS
        C.ok(warned == (need > C.MAX_SRC_STEPS * (1 + C.TOL)) or mode == "real" or circ != "sch", "step warning %s with %.3g steps needed per window: %s" % (warned, need, tag))
        vsat = cfg["vcc"] if mode == "ideal" else max(cfg["vcc"] - VSAT_HR, 0.5)
        if mode == "ideal":
            dt_lab = max(1 / (fmax * C.SRC_STEPS), Tw / C.MAX_SRC_STEPS) if circ == "sch" else Tw / C.SCOPE_SAMPLES / 2
            if circ == "sch": ref, good = schmitt_ref(cfg, ts, vsat, dt_lab)
            else:
                d = wave(cfg["s"]["vs"], ts) - wave(cfg["s"]["vr"], ts)
                ref = list(np.where(d > 0, vsat, -vsat)); good = list(np.abs(d) > 1e-9 * vsat)
            bad = [k for k in range(len(ts)) if good[k] and abs(vo[k] - ref[k]) > 1e-9 * vsat]
            stats["samples"] += sum(good); stats["ambiguous"] += len(ts) - sum(good); stats["wrong"] += len(bad)
            if bad and not warned:
                stats["wrong_unwarned"] += len(bad)
                k = bad[0]; FAILS_DETAIL.append("%s: %d/%d samples wrong without a warning, first at t = %.9g s (lab %g, reference %g)" % (tag, len(bad), sum(good), ts[k], vo[k], ref[k]))
            C.ok(not bad or warned, "%s: %d samples differ from the reference and no step warning" % (tag, len(bad)))
        else:
            T = ts[-1]
            rt, rv = real_ref(circ, cfg, oa, T)
            delta = AMBIG_STEPS / (fmax * C.SRC_STEPS)          # allow this much timing offset
            err = 0.0
            for t, v in zip(ts, vo):
                i0, i1 = np.searchsorted(rt, t - delta), np.searchsorted(rt, t + delta)
                seg = rv[max(i0 - 1, 0):min(i1 + 1, len(rv))]
                e = float(np.min(np.abs(seg - v))) if len(seg) else abs(v - float(np.interp(t, rt, rv)))
                err = max(err, e)
            rel = err / (2 * vsat); worst_real = max(worst_real, rel)
            stats["samples"] += len(ts)
            C.ok(rel <= REAL_TOL or warned, "%s: Real v_o differs from the RK4 reference by %.3g V (%.2f %% of 2 V_sat)" % (tag, err, 100 * rel))
        if tag.startswith("evidence"):
            print("  %s: step warning %s; samples wrong %s" % (tag, warned, "n/a" if mode != "ideal" else len(bad)))
    print("engine sweep: %d runs (%d with the step warning), %d samples compared, %d ambiguous (within %d steps of a flip) not counted, "
          "%d differ (%d without a warning); worst Real error %.3f %% of 2 V_sat" % (stats["runs"], stats["warned"], stats["samples"], stats["ambiguous"], AMBIG_STEPS,
                                                                                    stats["wrong"], stats["wrong_unwarned"], 100 * worst_real))
    for f in FAILS_DETAIL[:20]: print("  detail:", f)
    print("passed %d checks, failed %d" % (C.PASSES[0], len(C.FAILS)))
    for f in C.FAILS[:40]: print("FAIL", f)
    return 1 if C.FAILS else 0

FAILS_DETAIL = []
if __name__ == "__main__":
    sys.exit(main(int(sys.argv[1]) if len(sys.argv) > 1 else 72))
