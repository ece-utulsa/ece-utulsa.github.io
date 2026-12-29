#!/usr/bin/env python3
"""check_paused.py: CQ-OA43-001 developer test (not acceptance; ruling 2026-12-29: a value changed while paused is held
until Run, not recalculated). Runs paused.js (beside this file) on the test build: pause, then every slider and select
of every circuit in Ideal and Real mode. Checks:
 - every state shown (plain, held, applied): every displayed number with check_opamp.check_one (independent KCL
   analysis from the displayed state); the source values equal the waveforms at the state's time with the settings in
   force; the scope's last v_o sample is the displayed v_o; the schematic part labels equal the slider outputs except
   for a held slider; the run stays paused;
 - held: the settings in force, every displayed value, the v_o trace and the paused moment are exactly as before the
   change; the slider's output shows the new value in warning colour; the note says it applies on Run and names it;
   both marks by the readouts show;
 - applied (after Run and Pause): the value is in force, nothing is held, the note and marks are gone, the window
   measures restart at the moment Run was pressed, and the model line shows a changed V_CC (CQ-OA43-003);
 - a reset-type change applies a held value; Reset and an experiment load drop it; an export holds the values in force
   and says the held one is not in it; a slider moved back ends the hold; two held values; a burst of events.
Usage: python3 check_paused.py [seed]   (the build is found as in check_opamp.py)"""
import json, math, os, re, subprocess, sys
sys.dont_write_bytecode = True   # no __pycache__ in the source folder
import check_opamp as C

HERE = os.path.dirname(os.path.abspath(__file__))
VSAT_HEADROOM = float(re.search(r"^const VSAT_HEADROOM = ([0-9.]+);", open(os.path.join(C.SRC, "lab.js"), encoding="utf-8").read(), re.M).group(1))   # V, the Real swing headroom

def wave(s, t):
    if s["wave"] == "dc": return s["amp"]
    ph = ((s["f"] * t) % 1 + 1) % 1
    w = s["wave"]
    u = (math.sin(2 * math.pi * ph) if w == "sine" else (1 if ph < 0.5 else -1) if w == "square" else 2 * ph - 1 if w == "sawtooth"
         else (1 if ph < s.get("duty", 50) / 100 else -1) if w == "pulse" else 1 - 4 * abs(ph - 0.5))
    return s["off"] + s["amp"] * u

def clean(t): return t.replace("\u2060", "").replace("\u200b", "")

def common(rec, tag):
    """The checks every recorded state gets; returns the number of displayed values compared."""
    circ, mode, r = rec["circ"], rec["mode"], rec["r"]
    C.ok(rec["state"]["circ"] == circ and rec["state"]["mode"] == mode, "wrong circuit or mode: " + tag)
    C.ok(not r["running"] and "Run" in rec["run"], "not paused: " + tag)
    cfg = rec["state"]["c"][circ]
    for k, s in cfg["s"].items():
        if k in r["x"]: C.ok(abs(r["x"][k] - wave(s, r["t"])) <= 1e-9 * max(1, abs(s["amp"]) + abs(s["off"])), "source %s: shown state %g, settings in force give %g at t = %g: %s" % (k, r["x"][k], wave(s, r["t"]), r["t"], tag))
    held = {h[0] for h in rec["held"]}
    for k, lab, out, sid in rec["labels"]:
        if sid not in held: C.ok(clean(lab) == clean(out).lstrip("±"), "schematic label %s %r vs slider %r: %s" % (k, lab, out, tag))
    if rec["vo"]: C.ok(abs(rec["vo"][-1] - r["vo"]) <= 1e-6 * max(1, abs(r["vo"])), "scope's last v_o %g vs shown %g: %s" % (rec["vo"][-1], r["vo"], tag))
    return C.check_one(circ, mode, {"state": rec["state"], "r": r, "shown": rec["shown"]}, tag)

def none_held(rec, tag):
    C.ok(not rec["held"] and not rec["warnOut"] and rec["marks"] == [False, False], "a value still held or marked: %r %r %r: %s" % (rec["held"], rec["warnOut"], rec["marks"], tag))
    C.ok(not rec["note"].startswith("Paused:"), "held-value note left: %r: %s" % (rec["note"], tag))

def main(seed):
    of = os.path.join(C.WORK, "paused.json")
    subprocess.run(["node", os.path.join(HERE, "paused.js"), C.TEST, of, str(seed)], check=True, env=C.NODE_ENV)
    d = json.load(open(of))
    C.ok(not d["errs"], "page errors: %s" % d["errs"])
    n_vals, n, kinds = 0, 0, {}
    prev = None
    for rec in d["res"]:
        k = rec["kind"]; tag = "%s %s/%s after %s" % (k, rec["circ"], rec["mode"], rec["ctl"]); kinds[k] = kinds.get(k, 0) + 1
        n_vals += common(rec, tag); n += 1
        if k == "plain": none_held(rec, tag)
        elif k == "held":
            b = rec["before"]
            C.ok(rec["state"] == b["state"], "settings in force changed while held: " + tag)
            C.ok(rec["shown"] == b["shown"], "a displayed value changed while held: %r: %s" % ([x for x in rec["shown"] if x not in b["shown"]][:4], tag))
            C.ok(rec["vo"] == b["vo"] and rec["r"]["t"] == b["r"]["t"], "trace or paused moment changed while held: " + tag)
            C.ok(rec["held"] == [[rec["id"], rec["out"]]], "held list %r, expected %r: %s" % (rec["held"], [rec["id"], rec["out"]], tag))
            C.ok(rec["warnOut"] == [rec["id"] + "-o"], "slider output not in warning colour: %r: %s" % (rec["warnOut"], tag))
            C.ok(rec["marks"] == [True, True] and rec["note"].startswith("Paused:") and "when you press Run" in rec["note"] and clean(rec["out"]) in clean(rec["note"]),
                 "held note or marks wrong: %r %r: %s" % (rec["note"], rec["marks"], tag))
        elif k == "applied":
            none_held(rec, tag)
            C.ok(clean(rec["out"]) in [clean(x[2]) for x in rec["labels"]] or not any(x[3] == rec["id"] for x in rec["labels"]), "applied value not shown: " + tag)
            th, Ts = prev["r"]["t"], rec["r"]["Tw"] / C.SCOPE_SAMPLES   # the paused moment shown while held; the sample interval
            C.ok(prev["kind"] == "held" and th <= rec["r"]["t0"] <= th + 1.001 * Ts and rec["r"]["tMeas"] >= rec["r"]["t0"],
                 "window measures did not restart where Run took over (held at t %g; t0 %g, tMeas %g): %s" % (th, rec["r"]["t0"], rec["r"]["tMeas"], tag))
            if rec["id"].endswith("-vcc"):
                vcc = rec["state"]["c"][rec["circ"]]["vcc"]; want = vcc if rec["mode"] == "ideal" else vcc - VSAT_HEADROOM
                C.ok(any(abs(C.parse(w)[0] - want) <= 1e-9 * want for w in re.findall(r"[0-9.]+ V", rec["model"].replace("\u2060", ""))), "model line not showing V_CC = %g: %r: %s" % (vcc, rec["model"], tag))
        elif k == "reset-type":
            none_held(rec, tag)
            C.ok(any(x[0] == "RL" and clean(x[1]) == clean(rec["out"]) for x in rec["labels"]), "held R_L not applied by the reset-type change: " + tag)
        elif k in ("dropped", "back", "burst-applied", "applied2"): none_held(rec, tag)
        elif k == "applied-kept": C.ok("applied when the run restarted: RL = " in rec["note"].replace("_", ""), "applied note gone after a later input: %r: %s" % (rec["note"], tag))
        elif k == "applied-ended": C.ok("applied when the run restarted" not in rec["note"], "applied note left after Run: %r: %s" % (rec["note"], tag))
        elif k == "applied-circ":
            none_held(rec, tag)
            C.ok("held while paused on the Inverting amplifier" in rec["note"] and "before the switch to the Non-inverting amplifier" in rec["note"], "applied note does not name the circuits: %r: %s" % (rec["note"], tag))
        elif k == "export":
            C.ok(rec["exported"]["c"]["inv"]["RL"] == rec["state"]["c"]["inv"]["RL"] and "not in the file" in rec["io"], "export: %r, %r: %s" % (rec["exported"]["c"]["inv"]["RL"], rec["io"], tag))
        elif k == "two": C.ok(len(rec["held"]) == 2 and " apply when" in rec["note"], "two held values: %r: %s" % (rec["note"], tag))
        elif k == "burst": C.ok(len(rec["held"]) == 1 and rec["held"][0][0] == "ctl-inv-Rf" and rec["state"]["c"]["inv"]["p"]["Rf"] != C.R_LIST[139], "burst: %r: %s" % (rec["held"], tag))
        if k == "applied2":
            vcc = rec["state"]["c"]["inv"]["vcc"]
            C.ok(clean(rec["outs"][0][1]).lstrip("±").split(" ")[0] == "%g" % vcc, "V_CC not applied: %r vs %g" % (rec["outs"], vcc))
        if k == "burst-applied": C.ok(rec["state"]["c"]["inv"]["p"]["Rf"] == C.R_LIST[139], "burst: final R_f not applied: %g" % rec["state"]["c"]["inv"]["p"]["Rf"])
        prev = rec
    print("paused controls: %d states (%s), %d displayed values compared; passed %d checks, failed %d" % (n, ", ".join("%s %d" % kv for kv in sorted(kinds.items())), n_vals, C.PASSES[0], len(C.FAILS)))
    for f in C.FAILS[:200]: print("FAIL", f)
    return 1 if C.FAILS else 0

if __name__ == "__main__":
    sys.exit(main(int(sys.argv[1]) if len(sys.argv) > 1 else 7))
