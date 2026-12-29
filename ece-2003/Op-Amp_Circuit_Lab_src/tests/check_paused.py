#!/usr/bin/env python3
"""check_paused.py: CQ-OA4-001/004 developer test (not acceptance). Runs paused.js (beside this file) on the test build:
pause, then every slider and select of every circuit in Ideal and Real mode; after each change every displayed
number is checked with check_opamp.check_one (independent KCL analysis from the displayed state), and also:
the source values equal the waveforms at the state's time with the NEW settings (no stale sample), the schematic
part labels equal the slider outputs, the run stays paused, the scope's last v_o sample is the displayed v_o, and for
ideal DC circuits without a capacitor the whole v_o trace was recomputed (flat at the displayed v_o).
Also: a slider that keeps the run leaves the paused moment where it was (within one sample) and, once the window
was full, the recomputed window is full again (a part of a window is never shown as the whole).
Usage: python3 check_paused.py [seed]   (the build is found as in check_opamp.py)"""
import json, math, os, subprocess, sys
sys.dont_write_bytecode = True   # no __pycache__ in the source folder
import check_opamp as C

HERE = os.path.dirname(os.path.abspath(__file__))

def wave(s, t):
    if s["wave"] == "dc": return s["amp"]
    ph = ((s["f"] * t) % 1 + 1) % 1
    u = math.sin(2 * math.pi * ph) if s["wave"] == "sine" else (1 if ph < 0.5 else -1) if s["wave"] == "square" else 1 - 4 * abs(ph - 0.5)
    return s["off"] + s["amp"] * u

def main(seed):
    of = os.path.join(C.WORK, "paused.json")
    subprocess.run(["node", os.path.join(HERE, "paused.js"), C.TEST, of, str(seed)], check=True, env=C.NODE_ENV)
    d = json.load(open(of))
    C.ok(not d["errs"], "page errors: %s" % d["errs"])
    n_vals, n = 0, 0
    for rec in d["res"]:
        circ, mode, r = rec["circ"], rec["mode"], rec["r"]
        tag = "paused %s/%s after %s" % (circ, mode, rec["ctl"])
        C.ok(rec["state"]["circ"] == circ and rec["state"]["mode"] == mode, "wrong circuit or mode: " + tag)
        C.ok(not r["running"] and "Run" in rec["run"], "not paused: " + tag)
        cfg = rec["state"]["c"][circ]
        for k, s in cfg["s"].items():
            if k in r["x"]: C.ok(abs(r["x"][k] - wave(s, r["t"])) <= 1e-9 * max(1, abs(s["amp"]) + abs(s["off"])), "stale source %s: shown state %g, settings give %g at t = %g: %s" % (k, r["x"][k], wave(s, r["t"]), r["t"], tag))
        for k, lab, out in rec["labels"]: C.ok(lab.replace("\u2060", "") == out.replace("\u2060", "").lstrip("±"), "schematic label %s %r vs slider %r: %s" % (k, lab, out, tag))
        if rec["vo"]: C.ok(abs(rec["vo"][-1] - r["vo"]) <= 1e-6 * max(1, abs(r["vo"])), "scope's last v_o %g vs shown %g: %s" % (rec["vo"][-1], r["vo"], tag))
        if mode == "ideal" and circ not in ("int", "dif") and all(s["wave"] == "dc" for s in cfg["s"].values()) and circ not in ("sch",):
            C.ok(max(rec["vo"]) - min(rec["vo"]) <= 1e-6 * max(1, abs(r["vo"])), "ideal DC trace not recomputed (%g … %g): %s" % (min(rec["vo"]), max(rec["vo"]), tag))
        if rec.get("tBefore") is not None and not rec["reset"]:
            C.ok(abs(r["t"] - rec["tBefore"]) <= 1.001 * r["Tw"] / C.SCOPE_SAMPLES, "paused moment moved: t %g → %g: %s" % (rec["tBefore"], r["t"], tag))
            if rec["nBefore"] >= C.SCOPE_SAMPLES: C.ok(r["n"] >= C.SCOPE_SAMPLES - 2, "window not full after the recompute (%d samples): %s" % (r["n"], tag))
            C.ok(rec["note"].startswith("Paused:"), "no note on where the change applies: %r: %s" % (rec["note"], tag))
        n_vals += C.check_one(circ, mode, {"state": rec["state"], "r": r, "shown": rec["shown"]}, tag); n += 1
    b = d["res"][-1]
    C.ok(b["state"]["c"]["inv"]["p"]["Rf"] == C.R_LIST[139] and any(q == "Rf" and s.startswith(("%g" % (C.R_LIST[139] / 1e3))) for q, s in b["shown"]), "burst: final R_f not shown: %r" % ([s for q, s in b["shown"] if q == "Rf"],))
    print("paused controls: %d states after a change, %d displayed values compared; passed %d checks, failed %d" % (n, n_vals, C.PASSES[0], len(C.FAILS)))
    for f in C.FAILS[:200]: print("FAIL", f)
    return 1 if C.FAILS else 0

if __name__ == "__main__":
    sys.exit(main(int(sys.argv[1]) if len(sys.argv) > 1 else 7))
