#!/usr/bin/env python3
"""check_opamp.py: independent check of every number the Op-Amp Circuit Lab shows (developer test, not acceptance).

Drives the TEST build (TEST_BUILD = true, same code as the release plus the hook) with drive.js (beside this file), then:
  A. random sweep of valid settings (all nine circuits, Ideal and Real, DC and AC sources): from the engine's state
     (source values, v_o, v_C) recompute every node voltage, branch current and power with formulas written here
     from circuit analysis, and compare with every displayed value (3 significant figures; gains to 1 decimal);
     identities: ideal gain formulas inside the rails, clipping at exactly ±V_CC (ideal) or ±(V_CC − 1.2 V) (Real)
     with the orange "clipped" status, KCL at v_n, power balance (delivered = absorbed), comparator and Schmitt
     output signs and thresholds, slider value lists;
  B. dynamics against analytic steady states and an independent RK4 simulation of the one-pole model;
  C. the ten experiments' "what you should see" numbers;
  D. import validation: refusals name the cause and leave the state unchanged (format 5: speed, running, V/div);
  E. start-up excluded from the window boxes; slow scroll keeps the time step;
  F. Real-mode limit sweep (CQ-OA4-002): low resistances, low R_L, low V_CC and high levels: |v_o| within the rails,
     |dv_o/dt| ≤ SR on the window trace, |i_o| ≤ I_lim unless the status says the case is outside the model, and the
     status names every limit that acts.
The experiment numbers marked {key} in the page are compared with build.py's EXP_NUMBERS (they are not written).
Usage: python3 check_opamp.py [N_random]
  The test build is looked for beside build.py (where `python3 build.py` writes it) or in $OPAMP_BUILD_DIR.
  Needs Node.js with Playwright and Chromium (NODE_PATH pointing at the folder that holds playwright).
"""
import json, math, os, random, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))          # the tests folder
SRC = os.path.dirname(HERE)                                # Op-Amp_Circuit_Lab_src
BUILD = os.path.join(SRC, "build.py")
VERSION = re.search(r'^VERSION = "(v[0-9.]+)"', open(BUILD, encoding="utf-8").read(), re.M).group(1)
TEST = os.path.join(os.environ.get("OPAMP_BUILD_DIR", SRC), "Op-Amp_Circuit_Lab_%s_testbuild.html" % VERSION)
DRIVE = os.path.join(HERE, "drive.js")
LAB_JS = open(os.path.join(SRC, "lab.js"), encoding="utf-8").read()
SCOPE_SAMPLES = int(re.search(r"^const SCOPE_SAMPLES = (\d+);", LAB_JS, re.M).group(1))   # samples in the scope window
CYCLES = int(re.search(r"^const CYCLES = (\d+);", LAB_JS, re.M).group(1))                 # periods of the slowest source in the window
MIN_SPP = int(re.search(r"^const MIN_SAMPLES_PER_PERIOD = (\d+);", LAB_JS, re.M).group(1))   # samples per period below which a source is flagged
ALIAS_SPP = int(re.search(r"^const ALIAS_SAMPLES = (\d+);", LAB_JS, re.M).group(1))           # at or below this, "cannot draw"
SRC_STEPS = int(re.search(r"^const SRC_STEPS_PER_PERIOD = (\d+);", LAB_JS, re.M).group(1))      # engine steps per period of the fastest source
MAX_SRC_STEPS = float(re.search(r"^const MAX_SRC_STEPS_PER_WINDOW = ([0-9.e]+);", LAB_JS, re.M).group(1))   # their cap per window
TOL = 1e-9               # relative tolerance on a samples-per-period or step ratio
NODE_ENV = dict(os.environ)
WORK = tempfile.mkdtemp(prefix="opamp-check-")             # job and result files (outside the source folder)
FAILS, PASSES = [], [0]
SIG_TOL = 0.0051        # relative tolerance for a 3-significant-figure display (half a unit in the 3rd digit, 1e-4 slack)

def ok(cond, msg):
    if cond: PASSES[0] += 1
    else: FAILS.append(msg)

def drive(jobs):
    jf, of = os.path.join(WORK, "jobs.json"), os.path.join(WORK, "out.json")
    json.dump(jobs, open(jf, "w"))
    subprocess.run(["node", DRIVE, TEST, jf, of], check=True, env=NODE_ENV)
    d = json.load(open(of))
    ok(not d["errs"], "page errors: %s" % d["errs"])
    return d["out"]

# ═══ parse a displayed value ═══
PREF = {"f": 1e-15, "p": 1e-12, "n": 1e-9, "µ": 1e-6, "m": 1e-3, "": 1.0, "k": 1e3, "M": 1e6, "G": 1e9}
RATE = {"V/µs": 1e6, "V/ms": 1e3}
def parse(s):
    """'−0.366 mA' → -3.66e-4; '−5.0' → -5.0; returns (value, unit) or (None, s)."""
    s = s.replace("\u2212", "-").replace("±", "").replace("\u2060", "").replace("\u00a0", " ").strip()
    m = re.match(r"^(-?\d+(?:\.\d+)?)\s*(V/µs|V/ms)$", s)
    if m: return float(m.group(1)) * RATE[m.group(2)], "V/s"
    m = re.match(r"^(-?\d+(?:\.\d+)?)\s*([fpnµmkMG]?)(V/s|V|A|W|Ω|F|Hz|s)?$", s)
    if not m: return None, s
    v = float(m.group(1)); pre, unit = m.group(2), m.group(3) or ""
    if not unit and pre:            # a bare prefix without unit is not a value
        return None, s
    return v * PREF[pre], unit

def close(shown, true, tol=SIG_TOL, absf=1e-12):
    return abs(shown - true) <= tol * abs(true) + absf

# ═══ independent circuit analysis (written from KCL, not copied from lab.js) ═══
def analyse(circ, p, x, vo, vc, RL):
    """Node voltages and branch currents (along the drawn reference arrows) for the given v_o and v_C."""
    n, i = {"vo": vo}, {}
    G = lambda *r: sum(1.0 / q for q in r)
    if circ == "inv":
        vn = (x["vs"] / p["Rin"] + vo / p["Rf"]) / G(p["Rin"], p["Rf"])
        n.update(vs=x["vs"], vn=vn, vp=0.0); i["i"] = (x["vs"] - vn) / p["Rin"]; i["iRf"] = (vn - vo) / p["Rf"]
        i["iL"] = vo / RL; i["io"] = i["iL"] - i["iRf"]; n["ps"] = x["vs"] * i["i"]
    elif circ == "ninv":
        vn = vo * p["Rin"] / (p["Rin"] + p["Rf"]); i1 = x["vs"] / (p["R1"] + p["R2"])     # C20 slide 4: divider R_1–R_2 into +
        n.update(vs=x["vs"], vn=vn, vp=i1 * p["R2"]); i["i1"] = i1; i["i"] = vn / p["Rin"]; i["iRf"] = (vo - vn) / p["Rf"]
        i["iL"] = vo / RL; i["io"] = i["iL"] + i["iRf"]
    elif circ == "buf":
        n.update(vs=x["vs"], vn=vo, vp=x["vs"]); i["iL"] = vo / RL; i["io"] = i["iL"]
    elif circ == "sum":
        vn = (x["va"] / p["Ra"] + x["vb"] / p["Rb"] + x["vc"] / p["Rc"] + vo / p["Rf"]) / G(p["Ra"], p["Rb"], p["Rc"], p["Rf"])
        n.update(va=x["va"], vb=x["vb"], vc=x["vc"], vn=vn, vp=0.0)
        i.update(ia=(x["va"] - vn) / p["Ra"], ib=(x["vb"] - vn) / p["Rb"], ic=(x["vc"] - vn) / p["Rc"], **{"if": (vn - vo) / p["Rf"]})
        i["iL"] = vo / RL; i["io"] = i["iL"] - i["if"]
    elif circ == "diff":
        vp = x["vb"] * p["R4"] / (p["R3"] + p["R4"]); vn = (x["va"] / p["R1"] + vo / p["R2"]) / G(p["R1"], p["R2"])
        n.update(va=x["va"], vb=x["vb"], vn=vn, vp=vp); i.update(i1=(x["va"] - vn) / p["R1"], i2=(vn - vo) / p["R2"], i3=(x["vb"] - vp) / p["R3"], iR4=vp / p["R4"])
        i["iL"] = vo / RL; i["io"] = i["iL"] - i["i2"]
    elif circ == "int":       # v_C = v_n − v_o
        vn = vo + vc
        n.update(vs=x["vs"], vn=vn, vp=0.0, vc=vc); i.update(i=(x["vs"] - vn) / p["Rin"], **{"if": vc / p["Rf"]}); i["iC"] = i["i"] - i["if"]
        i["iL"] = vo / RL; i["io"] = i["iL"] - i["i"]; n["ps"] = x["vs"] * i["i"]
    elif circ == "dif":       # v_C = v_x − v_n; series R_s, C from v_s to n
        # KCL at n: (v_x − v_C... ) the R_s current equals the R_f current: (v_s − v_C − v_n)/R_s = (v_n − v_o)/R_f
        vn = ((x["vs"] - vc) * p["Rf"] + vo * p["Rs"]) / (p["Rs"] + p["Rf"])
        n.update(vs=x["vs"], vn=vn, vp=0.0, vc=vc, vx=vn + vc); i["i"] = (x["vs"] - n["vx"]) / p["Rs"]; i["iRf"] = (vn - vo) / p["Rf"]
        i["iL"] = vo / RL; i["io"] = i["iL"] - i["iRf"]; n["ps"] = x["vs"] * i["i"]
    elif circ == "cmp":
        n.update(vs=x["vs"], vr=x["vr"], vn=x["vr"], vp=x["vs"]); i["iL"] = vo / RL; i["io"] = i["iL"]
    elif circ == "sch":
        vp = (p["R2"] * vo + p["R1"] * x["vr"]) / (p["R1"] + p["R2"])
        n.update(vs=x["vs"], vr=x["vr"], vn=x["vs"], vp=vp); i["i"] = (vo - vp) / p["R1"]; i["iL"] = vo / RL; i["io"] = i["iL"] + i["i"]
    n["vd"] = n["vp"] - n["vn"]
    n["pL"] = vo * vo / RL; n["po"] = vo * i["io"]
    return n, i

def powers(circ, p, n, i, RL):
    """Power delivered by each source (p_<name>) and absorbed by each element (p_<name>), from P = vi and P = i²R,
    with the source current taken out of its + terminal; plus the totals."""
    sq = lambda a, r: a * a * r
    vr = n.get("vr", 0.0)
    src = {"inv": lambda: {"p_v_s": n["vs"] * i["i"]}, "ninv": lambda: {"p_v_s": n["vs"] * i["i1"]}, "buf": lambda: {"p_v_s": 0.0},
           "sum": lambda: {"p_v_a": n["va"] * i["ia"], "p_v_b": n["vb"] * i["ib"], "p_v_c": n["vc"] * i["ic"]},
           "diff": lambda: {"p_v_a": n["va"] * i["i1"], "p_v_b": n["vb"] * i["i3"]},
           "int": lambda: {"p_v_s": n["vs"] * i["i"]}, "dif": lambda: {"p_v_s": n["vs"] * i["i"]},
           "cmp": lambda: {"p_v_s": 0.0, "p_V_ref": 0.0}, "sch": lambda: {"p_v_s": 0.0, "p_V_ref": -vr * i["i"]}}[circ]()
    ab = {"inv": lambda: {"p_R_in": sq(i["i"], p["Rin"]), "p_R_f": sq(i["iRf"], p["Rf"])},
          "ninv": lambda: {"p_R_1": sq(i["i1"], p["R1"]), "p_R_2": sq(i["i1"], p["R2"]), "p_R_in": sq(i["i"], p["Rin"]), "p_R_f": sq(i["iRf"], p["Rf"])},
          "buf": lambda: {}, "cmp": lambda: {},
          "sum": lambda: {"p_R_a": sq(i["ia"], p["Ra"]), "p_R_b": sq(i["ib"], p["Rb"]), "p_R_c": sq(i["ic"], p["Rc"]), "p_R_f": sq(i["if"], p["Rf"])},
          "diff": lambda: {"p_R_1": sq(i["i1"], p["R1"]), "p_R_2": sq(i["i2"], p["R2"]), "p_R_3": sq(i["i3"], p["R3"]), "p_R_4": sq(i["iR4"], p["R4"])},
          "int": lambda: {"p_R_in": sq(i["i"], p["Rin"]), "p_R_f": sq(i["if"], p["Rf"]), "p_C": n["vc"] * i["iC"]},
          "dif": lambda: {"p_R_s": sq(i["i"], p["Rs"]), "p_C": n["vc"] * i["i"], "p_R_f": sq(i["iRf"], p["Rf"])},
          "sch": lambda: {"p_R_1": sq(i["i"], p["R1"]), "p_R_2": sq((vr - n["vp"]) / p["R2"], p["R2"])}}[circ]()
    # PED-05 (TEST-OA46-005): the page shows two groups, every figure positive. A source (or the op-amp output) with
    # negative v·i is in the absorbed group with −v·i; a capacitor giving back energy is in the delivered group.
    # Quantity names: pd_<name> delivered, pa_<name> absorbed; both are given here (one of them is 0), so a figure
    # shown in the wrong group fails the comparison.
    out = {}
    signed_src = dict((k[2:], v) for k, v in src.items()); signed_src["o"] = n["po"]
    for nm, v in signed_src.items(): out["pd_" + nm] = max(v, 0.0); out["pa_" + nm] = max(-v, 0.0)
    for k, v in ab.items():
        nm = k[2:]
        if nm == "C": out["pa_C"] = max(v, 0.0); out["pd_C"] = max(-v, 0.0)
        else: out["pa_" + nm] = v
    out["pa_R_L"] = n["pL"]
    out["pdel"] = sum(v for k, v in out.items() if k.startswith("pd_")); out["pabs"] = sum(v for k, v in out.items() if k.startswith("pa_"))
    out["_signed_balance"] = (sum(src.values()) + n["po"], sum(ab.values()) + n["pL"])
    return out

def kcl_and_power(circ, p, n, i, RL):
    """KCL at v_n (sum of currents into n = 0) and power balance (sources + op-amp output deliver what resistors absorb)."""
    if circ == "inv":   kcl = i["i"] - i["iRf"]; absorbed = i["i"] ** 2 * p["Rin"] + i["iRf"] ** 2 * p["Rf"]
    elif circ == "ninv": kcl = i["iRf"] - i["i"]; absorbed = i["i"] ** 2 * p["Rin"] + i["iRf"] ** 2 * p["Rf"] + i["i1"] ** 2 * (p["R1"] + p["R2"])
    elif circ == "sum": kcl = i["ia"] + i["ib"] + i["ic"] - i["if"]; absorbed = sum(i[k] ** 2 * p[r] for k, r in (("ia", "Ra"), ("ib", "Rb"), ("ic", "Rc"), ("if", "Rf")))
    elif circ == "diff": kcl = i["i1"] - i["i2"]; absorbed = i["i1"] ** 2 * p["R1"] + i["i2"] ** 2 * p["R2"] + i["i3"] ** 2 * p["R3"] + i["iR4"] ** 2 * p["R4"]
    elif circ == "dif": kcl = i["i"] - i["iRf"]; absorbed = None
    elif circ == "int": kcl = i["i"] - i["if"] - i["iC"]; absorbed = None
    else: return None, None
    delivered = None
    if absorbed is not None:
        src = {"inv": lambda: n["vs"] * i["i"], "ninv": lambda: n["vs"] * i["i1"], "sum": lambda: n["va"] * i["ia"] + n["vb"] * i["ib"] + n["vc"] * i["ic"],
               "diff": lambda: n["va"] * i["i1"] + n["vb"] * i["i3"]}[circ]()
        delivered = src + n["po"]
        absorbed += n["pL"]
        return kcl, (delivered, absorbed)
    return kcl, None

E24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1]
R_LIST = sorted(set([round(m * 100, 6) for m in E24] + [k * 1000.0 for k in range(1, 101)] + [round(m * 1e5, 6) for m in E24] + [1e6, 2.2e6, 4.7e6, 1e7, 2.2e7, 4.7e7, 1e8]))
C_LIST = sorted(set(round(m * 10 ** d, 15) for d in range(-9, -5) for m in (1, 1.5, 2.2, 3.3, 4.7, 6.8)) | {1e-5})
F_LIST = sorted(set(round(m * 10 ** d, 6) for d in range(0, 6) for m in (1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9)) | {1e6})
PARAMS = {"inv": ["Rin", "Rf"], "ninv": ["R1", "R2", "Rin", "Rf"], "buf": [], "sum": ["Ra", "Rb", "Rc", "Rf"], "diff": ["R1", "R2", "R3", "R4"],
          "int": ["Rin", "C", "Rf"], "dif": ["Rs", "C", "Rf"], "cmp": [], "sch": ["R1", "R2"]}
SRCS = {"inv": ["vs"], "ninv": ["vs"], "buf": ["vs"], "sum": ["va", "vb", "vc"], "diff": ["va", "vb"], "int": ["vs"], "dif": ["vs"], "cmp": ["vs", "vr"], "sch": ["vs", "vr"]}
PRESETS = {"741": (2e5, 1e6, 0.5e6, 0.025), "LM358": (1e5, 1e6, 0.3e6, 0.04), "TL071": (2e5, 3e6, 13e6, 0.04), "OPA2134": (1e6, 8e6, 20e6, 0.04)}

def rand_cfg(circ, rng, dc_only):
    """A random valid configuration for one circuit."""
    pick_r = lambda: rng.choice([r for r in R_LIST if 1e3 <= r <= 1e6])
    p = {k: (rng.choice([c for c in C_LIST if 1e-9 <= c <= 1e-6]) if k == "C" else pick_r()) for k in PARAMS[circ]}
    if circ == "int": p["Rf"] = rng.choice([r for r in R_LIST if 1e5 <= r <= 1e7])
    s = {}
    for k in SRCS[circ]:
        if circ == "int": wave = rng.choice(["sine", "square", "tri", "sawtooth", "pulse"])
        else: wave = "dc" if dc_only else rng.choice(["dc", "sine", "square", "tri", "sawtooth", "pulse"])
        amp = round(rng.uniform(-10, 10) / 0.05) * 0.05 if wave == "dc" else round(rng.uniform(0, 10) / 0.05) * 0.05
        off = 0.0 if (wave == "dc" or circ == "int") else round(rng.uniform(-5, 5) / 0.05) * 0.05
        s[k] = {"wave": wave, "amp": round(amp, 2), "f": rng.choice([f for f in F_LIST if 10 <= f <= 1e4]), "off": round(off, 2), "duty": rng.choice(range(5, 96, 5))}
    return {"vcc": rng.choice([x / 2 for x in range(6, 37)]), "RL": rng.choice([r for r in R_LIST if 1e3 <= r <= 1e5]), "p": p, "s": s}

# ═══ A. random sweep ═══
def sweep(N, seed=20261228):
    rng = random.Random(seed); jobs = []
    circs = ["inv", "ninv", "buf", "sum", "diff", "int", "dif", "cmp", "sch"]
    for k in range(N):
        circ = circs[k % 9]; mode = "real" if rng.random() < 0.3 else "ideal"
        cfg = rand_cfg(circ, rng, dc_only=rng.random() < 0.6)
        if mode == "real":                       # keep the Real runs short: f ≥ 1 kHz (step ≈ 1/(20π·GBW))
            for sk in cfg["s"].values(): sk["f"] = max(sk["f"], 1e3)
        pre = rng.choice(list(PRESETS)); A, gbw, sr, il = PRESETS[pre]
        jobs.append({"set": {"circ": circ, "mode": mode, "cfg": cfg, "oa": {"preset": pre, "aol": A, "gbw": gbw, "sr": sr, "ilim": il}}, "w": rng.choice([1, 2, 4])})
    out = drive(jobs)
    n_vals = 0
    for job, res in zip(jobs, out):
        tag = "%s/%s %s" % (job["set"]["circ"], job["set"]["mode"], json.dumps(job["set"]["cfg"])[:160])
        ok(res["why"] is None, "valid settings refused: %s: %s" % (res["why"], tag))
        if res["why"]: continue
        n_vals += check_one(job["set"]["circ"], job["set"]["mode"], res, tag)
    print("A. random sweep: %d settings, %d displayed values compared" % (N, n_vals))

def check_one(circ, mode, res, tag):
    """Every displayed value and identity for one result {state, r (the hook's now()), shown}; returns the count compared."""
    n_vals = 0
    if True:
        r = res["r"]
        cfg = res["state"]["c"][circ]; p, RL = cfg["p"], cfg["RL"]
        vsat = cfg["vcc"] if mode == "ideal" else max(cfg["vcc"] - 1.2, 0.5)
        ok(abs(r["vsat"] - vsat) < 1e-12, "V_sat %g vs %g: %s" % (r["vsat"], vsat, tag))
        x, vo, vc = r["x"], r["vo"], r["vc"]
        n, i = analyse(circ, p, x, vo, vc, RL)
        allq = dict(n); allq.update(i)
        for k, v in p.items(): allq[k] = v
        pw = powers(circ, p, n, i, RL); allq.update(pw)
        for k in SRCS[circ]: allq["src_" + k] = x[k]
        if circ == "ninv": allq["kdiv"] = p["R2"] / (p["R1"] + p["R2"])
        if circ == "sch":
            k_ = p["R2"] / (p["R1"] + p["R2"]); allq["VTp"] = x["vr"] * (1 - k_) + vsat * k_; allq["VTm"] = x["vr"] * (1 - k_) - vsat * k_; allq["VH"] = 2 * vsat * k_
        allq["RL"] = RL
        # display floors (lab: |x| < 1e-10 × the circuit's largest voltage / current / power shows as 0)
        sv = max([cfg["vcc"]] + [abs(v) for k, v in n.items() if not k.startswith("p")]); si = max([cfg["vcc"] / RL] + [abs(v) for v in i.values()])
        zfl = {"V": 1e-10 * sv, "A": 1e-10 * si, "W": 1e-10 * sv * si}
        ok(abs(pw["pdel"] - pw["pabs"]) <= 1e-9 * max(abs(pw["pabs"]), sv * si * 1e-9), "power balance (independent) %g vs %g: %s" % (pw["pdel"], pw["pabs"], tag))
        # CQ-OA43-002: a source with fewer than MIN_SPP scope samples per period is named above the scope, and the
        # v_o window range is in warning colour, exactly when one is (the window spans CYCLES periods of the slowest source)
        if "alias" in res:
            acs = [s_["f"] for k_, s_ in cfg["s"].items() if k_ in SRCS[circ] and s_["wave"] != "dc"]
            spp = [SCOPE_SAMPLES * min(acs) / (CYCLES * f_) for f_ in acs]
            fast = [q for q in spp if q < MIN_SPP * (1 - TOL)]
            # CQ-OA44-001: the step cap (history-dependent outputs only; capacitor circuits have a further τ/20 bound, not modelled here)
            hist = mode == "real" or circ in ("int", "dif", "sch")
            Tw = CYCLES / min(acs) if acs else None
            capped = None
            if acs and circ not in ("int", "dif"):
                dt = min(Tw / SCOPE_SAMPLES / 2, max(1 / (max(acs) * SRC_STEPS), Tw / MAX_SRC_STEPS) if hist else math.inf)
                if mode == "real": dt = min(dt, 1 / (20 * math.pi * res["state"]["oa"]["gbw"]))
                capped = hist and dt * max(acs) * SRC_STEPS > 1 + TOL
            elif not acs: capped = False
            if capped is not None: ok(res["stepWarn"] == capped and (("too fast for the engine" in res["alias"]) == capped), "engine step warning %s, want %s, sources %r: %s" % (res["stepWarn"], capped, acs, tag))
            # VIS-OA45-007: the status is marked only when it rests on the window's samples (a percentage, or "linear")
            wdep = bool(fast) and ("% of the window" in r["status"][0] or r["status"][1] == "ok")
            ok(bool(res["alias"]) == bool(fast or res["stepWarn"]) and res["voWarn"] == bool(fast) and res["stWarn"] == wdep and res["stFast"] == wdep,
               "undersampling warning %r (v_o range %s, status box %s, status line %s) with sources %r: %s" % (res["alias"][:60], res["voWarn"], res["stWarn"], res["stFast"], acs, tag))
            # CQ-OA44-002/003: at or below ALIAS_SPP "cannot draw"; otherwise the whole number of samples, tolerant of rounding
            for q in fast:
                if q <= ALIAS_SPP * (1 + TOL): ok("the scope cannot draw it" in res["alias"], "spp %.6g not called aliased: %s" % (q, tag))
                else: ok(("only %d samples per period" % math.floor(q * (1 + TOL))) in res["alias"], "spp %.6g: %r: %s" % (q, res["alias"][:120], tag))
            n_vals += 1
        # every displayed number
        for q, s in res["shown"]:
            if q in ("status", "gnote", "gnoteb", "swing", "stfast"): continue
            if q in ("gain", "gainb", "gp"):
                G = {"inv": -p.get("Rf", 1) / p.get("Rin", 1), "ninv": p.get("R2", 1) / (p.get("R1", 0) + p.get("R2", 1)) * (1 + p.get("Rf", 0) / p.get("Rin", 1)), "buf": 1.0}[circ]
                if q == "gp": G = 1 + p["Rf"] / p["Rin"]
                ok(abs(float(s.replace("\u2212", "-")) - G) <= 0.0501 + 1e-9 * abs(G), "%s %s vs %.4f: %s" % (q, s, G, tag)); n_vals += 1; continue
            if q in ("gmeas", "gmeasb"):
                gm = r["gmeas"]
                if gm is None: ok(s == "—", "measured gain shown %r with none: %s" % (s, tag)); continue
                ok(abs(float(s.replace("\u2212", "-")) - gm) <= 0.0501 + 1e-9 * abs(gm), "%s %s vs %.4f: %s" % (q, s, gm, tag))
                if cfg["s"]["vs"]["wave"] == "dc" and abs(x["vs"]) > 1e-9: ok(abs(gm - vo / x["vs"]) <= 1e-9 * max(1, abs(gm)), "DC measured gain %g vs v_o/v_s %g: %s" % (gm, vo / x["vs"], tag))
                n_vals += 1; continue
            if q in ("smax", "smin", "vomax", "vomin", "pLavg", "fc", "tauin", "tauf", "taus", "dvo", "r21", "r43", "vsat", "vcc", "aol", "fp", "sr", "ilim"): continue   # checked below
            v, unit = parse(s)
            if v is None: FAILS.append("unparsed %s = %r: %s" % (q, s, tag)); continue
            if q not in allq: FAILS.append("unknown quantity %s: %s" % (q, tag)); continue
            true = allq[q]
            zf = zfl.get(unit, 1e-15)
            if v == 0: ok(abs(true) < 2 * zf + 1e-15, "%s shown 0 but independent %.6g (floor %.3g): %s" % (q, true, zf, tag))
            else: ok(close(v, true, absf=1e-12) and abs(true) >= 0.5 * zf, "%s shown %s, independent %.6g: %s" % (q, s, true, tag))
            n_vals += 1
        # derived values in the equations
        sh = dict(res["shown"])
        if "tauin" in sh: ok(close(parse(sh["tauin"])[0], p["Rin"] * p["C"]), "R_in C: " + tag)
        if "tauf" in sh: ok(close(parse(sh["tauf"])[0], p["Rf"] * p["C"]), "R_f C: " + tag)
        if "taus" in sh: ok(close(parse(sh["taus"])[0], p["Rs"] * p["C"]), "R_s C: " + tag)
        if "dvo" in sh:
            if abs(vo) >= vsat - 1e-9: ok(parse(sh["dvo"])[0] == 0, "dv_o/dt %s while pinned at a rail: %s" % (sh["dvo"], tag))
            else: ok(close(parse(sh["dvo"])[0], -i["iC"] / p["C"]) or abs(i["iC"] / p["C"]) < 1e-15, "dv_o/dt: " + tag)
        if circ == "sch":
            k = p["R2"] / (p["R1"] + p["R2"]); hi, lo = x["vr"] * (1 - k) + vsat * k, x["vr"] * (1 - k) - vsat * k
            if mode == "ideal":
                ok(abs(abs(vo) - vsat) < 1e-12, "Schmitt output not at a rail: " + tag)
                if x["vs"] > hi + 1e-9: ok(vo < 0, "Schmitt: v_s above V_T+ but v_o > 0: " + tag)
                if x["vs"] < lo - 1e-9: ok(vo > 0, "Schmitt: v_s below V_T− but v_o < 0: " + tag)
        if circ == "cmp" and mode == "ideal" and abs(x["vs"] - x["vr"]) > 1e-9:
            ok(abs(vo - math.copysign(vsat, x["vs"] - x["vr"])) < 1e-12, "comparator output: " + tag)
        if circ == "diff":
            ok(close(float(sh["r21"]), p["R2"] / p["R1"]), "R_2/R_1: " + tag)
        # rails, gain formulas and clipping (ideal, DC: exact)
        ok(abs(vo) <= vsat + 1e-9, "|v_o| %g beyond the rail %g: %s" % (vo, vsat, tag))
        st = r["status"][0]
        if mode == "real":   # CQ-OA4-002: the current limit, and the status that names it
            il, f = res["state"]["oa"]["ilim"], r["flag"]
            if abs(i["io"]) > il * (1 + 1e-6):
                ok(f & 8 and st.startswith("outside the model") and "I_lim" in st, "|i_o| %g > I_lim %g but status %r (flag %d): %s" % (i["io"], il, st, f, tag))
            if f & 4: ok(abs(abs(i["io"]) - il) <= 1e-6 * il, "current-limited flag with |i_o| %g ≠ I_lim %g: %s" % (i["io"], il, tag))
            if f & 4: ok(st.startswith("current-limited now"), "current limit acts now but status %r: %s" % (st, tag))
            if f & 8 and abs(vo) >= vsat - 1e-9: ok("rail" in st and "I_lim" in st, "rail and current limit conflict, status %r: %s" % (st, tag))
        if mode == "ideal" and circ in ("inv", "ninv", "buf", "sum", "diff"):
            if circ == "inv": vid = -p["Rf"] / p["Rin"] * x["vs"]
            elif circ == "ninv": vid = p["R2"] / (p["R1"] + p["R2"]) * (1 + p["Rf"] / p["Rin"]) * x["vs"]
            elif circ == "buf": vid = x["vs"]
            elif circ == "sum": vid = -p["Rf"] * (x["va"] / p["Ra"] + x["vb"] / p["Rb"] + x["vc"] / p["Rc"])
            else: vid = (1 + p["R2"] / p["R1"]) * p["R4"] / (p["R3"] + p["R4"]) * x["vb"] - p["R2"] / p["R1"] * x["va"]
            if abs(vid) < vsat - 1e-9:
                ok(abs(vo - vid) <= 1e-9 * max(1, abs(vid)), "ideal gain formula: v_o %g vs %g: %s" % (vo, vid, tag))
                ok(abs(n["vn"] - n["vp"]) < 1e-9, "ideal: v_n ≠ v_p inside the rails: " + tag)
            else:
                ok(abs(vo - math.copysign(vsat, vid)) < 1e-12, "clipping: v_o %g, want %g: %s" % (vo, math.copysign(vsat, vid), tag))
                ok(st.startswith("clipped"), "clipped but status says %r: %s" % (st, tag))
                ok(r["status"][1] == "warn", "clipped status not a warning: " + tag)
            all_dc = all(cfg["s"][k]["wave"] == "dc" for k in SRCS[circ])
            if all_dc and abs(vid) < vsat - 1e-6: ok(st.startswith("linear"), "linear DC but status %r: %s" % (st, tag))
        if mode == "real" and circ != "cmp" and circ != "sch":
            pass
        # KCL at v_n and power balance (from the engine's own branch currents and from ours)
        kcl, pw = kcl_and_power(circ, p, n, i, RL)
        if kcl is not None:
            scale = max(abs(v) for k, v in i.items()) or 1
            ok(abs(kcl) <= 1e-9 * scale + 1e-15, "KCL at v_n: residual %g: %s" % (kcl, tag))
        if pw: ok(abs(pw[0] - pw[1]) <= 1e-9 * max(abs(pw[1]), 1e-12), "power balance %g vs %g: %s" % (pw[0], pw[1], tag))
        # status follows the state now (comparator and Schmitt)
        if circ in ("cmp", "sch") and abs(vo) >= vsat - 1e-9: ok("rail" in st and "slewing" not in st, "rail state but status %r: %s" % (st, tag))
        eng = res["r"]["last"]
        for k, v in eng["n"].items():
            if k in n: ok(abs(v - n[k]) <= 1e-9 * max(1, abs(n[k])), "engine node %s %g vs %g: %s" % (k, v, n[k], tag))
        for k, v in eng["i"].items():
            if k in i: ok(abs(v - i[k]) <= 1e-9 * max(1e-6, abs(i[k])), "engine current %s %g vs %g: %s" % (k, v, i[k], tag))
        # window boxes: v_o range and average load power agree with the window trace
        M = r["M"]
        ok(M["max"]["vo"] <= vsat + 1e-6 and M["min"]["vo"] >= -vsat - 1e-6, "window v_o beyond the rail: " + tag)
        if "vomax" in sh: ok(close(parse(sh["vomax"])[0], M["max"]["vo"], absf=1e-6) or abs(M["max"]["vo"]) < 1e-9, "box v_o max: " + tag)
        if "pLavg" in sh: ok(close(parse(sh["pLavg"])[0], M["pLavg"], absf=1e-12) or (parse(sh["pLavg"])[0] == 0 and M["pLavg"] < 2 * zfl["W"]), "box p_L %s vs %g: %s" % (sh["pLavg"], M["pLavg"], tag))
        if "fc" in sh:
            A, gbw = res["state"]["oa"]["aol"], res["state"]["oa"]["gbw"]
            beta = {"inv": lambda: p["Rin"] / (p["Rin"] + p["Rf"]), "ninv": lambda: p["Rin"] / (p["Rin"] + p["Rf"]), "buf": lambda: 1.0,
                    "sum": lambda: 1 / (1 + p["Rf"] * (1 / p["Ra"] + 1 / p["Rb"] + 1 / p["Rc"])), "diff": lambda: p["R1"] / (p["R1"] + p["R2"])}[circ]()
            ok(close(parse(sh["fc"])[0], (1 + A * beta) * gbw / A), "f−3dB: " + tag)
        return n_vals


# ═══ independent one-pole simulation (RK4 with the slew clamp, for the dynamic checks) ═══
def sim_real(circ, p, src, A, gbw, sr, vsat, T, dt, RL=1e4, ilim=1.0):
    """Integrate dv_o/dt = clamp(ω_p(A(v_p − v_n) − v_o), ±SR) (and the capacitor) with RK4; returns (t, v_o) lists."""
    wp = 2 * math.pi * gbw / A
    def deriv(t, y):
        vo, vc = y; vs = src(t)
        if circ == "inv": vn = (vs * p["Rf"] + vo * p["Rin"]) / (p["Rin"] + p["Rf"]); vp = 0; dvc = 0
        elif circ == "buf": vn = vo; vp = vs; dvc = 0
        elif circ == "dif":
            vn = ((vs - vc) * p["Rf"] + vo * p["Rs"]) / (p["Rs"] + p["Rf"]); vp = 0; dvc = (vs - vc - vn) / p["Rs"] / p["C"]
        elif circ == "cmp": vn = 0; vp = vs; dvc = 0
        d = wp * (A * (vp - vn) - vo)
        d = max(-sr, min(sr, d))
        if (vo >= vsat and d > 0) or (vo <= -vsat and d < 0): d = 0
        return (d, dvc)
    t, y, ts, vs_ = 0.0, (0.0, 0.0), [], []
    while t < T:
        k1 = deriv(t, y); k2 = deriv(t + dt / 2, (y[0] + dt / 2 * k1[0], y[1] + dt / 2 * k1[1]))
        k3 = deriv(t + dt / 2, (y[0] + dt / 2 * k2[0], y[1] + dt / 2 * k2[1])); k4 = deriv(t + dt, (y[0] + dt * k3[0], y[1] + dt * k3[1]))
        y = (y[0] + dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), y[1] + dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]))
        y = (max(-vsat, min(vsat, y[0])), y[1]); t += dt; ts.append(t); vs_.append(y[0])
    return ts, vs_

def tri(t, f, a):
    ph = (f * t) % 1.0
    return a * (1 - 4 * abs(ph - 0.5))

# ═══ B/C. dynamics and the experiments ═══
def dynamics():
    jobs = [{"exp": n, "w": 6, "trace": "vs"} for n in range(1, 11)]
    def ed(n, w, edits): return {"exp": n, "w": w, "edit": edits, "trace": "vs"}
    jobs += [ed(1, 4, [["c.inv.p.Rf", 150e3]]), ed(1, 4, [["c.inv.p.Rf", 200e3]]),
             ed(2, 8, [["c.inv.s.vs.f", 90e3]]), ed(2, 8, [["oa.preset", "TL071"], ["oa.gbw", 3e6], ["oa.sr", 13e6], ["oa.ilim", 0.04]]),
             ed(3, 6, [["c.buf.s.vs.wave", "sine"], ["c.buf.s.vs.f", 20e3]]),
             ed(5, 6, [["c.sum.p.Rb", 5e3]]), ed(6, 6, [["c.diff.p.R4", 22e3]]),
             ed(7, 600, []),
             ed(8, 6, [["c.dif.p.Rs", 100]]), ed(8, 6, [["c.dif.p.Rs", 100], ["mode", "real"], ["oa.preset", "TL071"], ["oa.aol", 2e5], ["oa.gbw", 3e6], ["oa.sr", 13e6], ["oa.ilim", 0.04]]),
             ed(9, 6, [["c.sch.s.vr.amp", 3]]), ed(10, 6, [["c.cmp.s.vs.f", 20e3]])]
    out = drive(jobs)
    res = {k: o for k, o in zip(["e%d" % n for n in range(1, 11)] + ["e1a", "e1b", "e2a", "e2b", "e3a", "e5a", "e6a", "e7a", "e8a", "e8b", "e9a", "e10a"], out)}
    for k, o in res.items(): ok(o["why"] is None, "experiment setup refused: %s %s" % (k, o["why"]))
    M = lambda k: res[k]["r"]["M"]
    # Exp 1: gain −2 → ±2 V; R_f = 150 kΩ → ±15 V just reached (linear); 200 kΩ → clipped
    ok(abs(M("e1")["max"]["vo"] - 2) < 0.01 and abs(M("e1")["min"]["vo"] + 2) < 0.01, "Exp 1 range %s" % M("e1")["max"]["vo"])
    ok(abs(M("e1a")["max"]["vo"] - 15) < 0.02, "Exp 1 R_f = 150 kΩ peak %g" % M("e1a")["max"]["vo"])
    ok(res["e1b"]["r"]["M"]["sat"] > 0.05 and abs(M("e1b")["max"]["vo"] - 15) < 1e-9, "Exp 1 R_f = 200 kΩ clipped at 15 V")
    # Exp 2: one-pole closed loop, f−3dB = (1 + Aβ)GBW/A
    A, gbw = 2e5, 1e6; beta = 10 / 110; fc = (1 + A * beta) * gbw / A; G0 = 10 / (1 + 1 / (A * beta))
    for key, f, want_txt in (("e2", 50e3, 0.438), ("e2a", 90e3, 0.355)):
        want = 0.05 * G0 / math.sqrt(1 + (f / fc) ** 2)
        got = (M(key)["max"]["vo"] - M(key)["min"]["vo"]) / 2
        ok(abs(got - want) / want < 0.01, "Exp 2 at %g Hz: engine %.4f, analytic %.4f" % (f, got, want))
        ok(abs(want - want_txt) < 0.0015, "Exp 2 text %.3f vs analytic %.4f" % (want_txt, want))
    ok(abs(float("%.3g" % fc) - 90900) < 1e-6, "Exp 2 fc %g" % fc)
    g2 = res["e2"]["r"]["gmeas"]; ok(g2 is not None and round(g2, 1) == -8.8 and "finite" in res["e2"]["r"]["gnote"], "Exp 2 measured gain %s, note %r" % (g2, res["e2"]["r"]["gnote"])); fcT = (1 + A * beta) * 3e6 / A
    wantT = 0.05 * G0 / math.sqrt(1 + (50e3 / fcT) ** 2); gotT = (M("e2b")["max"]["vo"] - M("e2b")["min"]["vo"]) / 2
    ok(abs(gotT - wantT) / wantT < 0.01 and abs(wantT - 0.492) < 0.0015 and abs(fcT - 272.7e3) < 100, "Exp 2 TL071: %.4f vs %.4f" % (gotT, wantT))
    # Exp 3: 20 V edge at 0.5 V/µs = 40 µs; slew-limited sine → triangle of SR/(4f)
    vo, vs_ = res["e3"]["vo"], res["e3"]["vsT"]; Ts = res["e3"]["r"]["Tw"] / len(vo)
    up = [k for k in range(1, len(vo)) if vo[k - 1] <= -9 and vo[k] > -9]
    if up:
        k0 = up[-1]; k1 = next((k for k in range(k0, len(vo)) if vo[k] >= 9), None)
        ok(k1 is not None and abs((k1 - k0) * Ts - 36e-6) < 2 * Ts, "Exp 3: −9 → +9 V in %.1f µs, want 36 µs (18 V at 0.5 V/µs)" % ((k1 - k0) * Ts * 1e6 if k1 else -1))
    else: FAILS.append("Exp 3: no rising edge found")
    ok(res["e3"]["r"]["M"]["slew"] > 0.1 and res["e3"]["shown"] and "slew" in res["e3"]["r"]["status"][0], "Exp 3 status slew-limited: %r" % res["e3"]["r"]["status"][0])
    pk = (M("e3a")["max"]["vo"] - M("e3a")["min"]["vo"]) / 2
    ok(abs(pk - 0.5e6 / (4 * 20e3)) < 0.06, "Exp 3 sine: triangle peak %.3f vs SR/4f = 6.25" % pk)
    # Exp 4 (C20 slide 4 divider): v_p = ⅔ v_s peaks at 2 V; v_o = ±6 V; v_n lies on v_p; the Load sets the 741
    ok(abs(M("e4")["max"]["vo"] - 6) < 0.01 and abs(M("e4")["max"]["vn"] - 2) < 0.01 and abs(M("e4")["max"]["vp"] - 2) < 0.01, "Exp 4")
    ok(res["e4"]["state"]["oa"]["preset"] == "741", "Exp 4 Load sets the 741")
    vd = 2 * math.pi * 1e3 * 6 / (2 * math.pi * 1e6); ok(abs(vd - 6e-3) < 1e-12, "Exp 4 6 mV")
    # Exp 5: −(sin x + ½ sin 2x + ½): range −1.80 … 0.799 V; R_b = 5 kΩ: −(sin x + sin 2x + ½)
    xs = [2 * math.pi * k / 200000 for k in range(200000)]
    e5 = [-(math.sin(t) + 0.5 * math.sin(2 * t) + 0.5) for t in xs]; e5a = [-(math.sin(t) + math.sin(2 * t) + 0.5) for t in xs]
    for key, arr, txt in (("e5", e5, (-1.80, 0.799)), ("e5a", e5a, (-2.26, 1.26))):
        lo, hi = min(arr), max(arr)
        ok(abs(M(key)["min"]["vo"] - lo) < 0.01 and abs(M(key)["max"]["vo"] - hi) < 0.01, "Exp 5 %s engine %.3f…%.3f vs %.3f…%.3f" % (key, M(key)["min"]["vo"], M(key)["max"]["vo"], lo, hi))
        ok(abs(float("%.3g" % lo) - txt[0]) < 1e-9 and abs(float("%.3g" % hi) - txt[1]) < 1e-9, "Exp 5 text %s vs %.4f, %.4f" % (txt, lo, hi))
    ok(abs(max(math.sin(t) + 0.5 * math.sin(2 * t) for t in xs) - 1.30) < 0.005, "Exp 5: max sin x + ½ sin 2x = 1.30")
    # Exp 6: 1 V flat; R_4 = 22 kΩ: + path gain 22/32 × 3 = 2.0625 → 0.0625 sin leaks: 0.969 … 1.09 V
    ok(abs(M("e6")["max"]["vo"] - 1) < 1e-6 and abs(M("e6")["min"]["vo"] - 1) < 1e-6, "Exp 6 flat 1 V")
    g = 22 / 32 * 3; amp = g - 2; lo6, hi6 = g * 0.5 - amp, g * 0.5 + amp
    ok(abs(M("e6a")["min"]["vo"] - lo6) < 0.005 and abs(M("e6a")["max"]["vo"] - hi6) < 0.005, "Exp 6 R_4 = 22k: %.4f…%.4f vs %.4f…%.4f" % (M("e6a")["min"]["vo"], M("e6a")["max"]["vo"], lo6, hi6))
    ok(abs(float("%.3g" % lo6) - 0.969) < 1e-9 and abs(float("%.3g" % hi6) - 1.09) < 1e-9, "Exp 6 text")
    # Exp 7: integrator square: p-p ≈ A/(R_in C)/(2f) = 0.5 V; steady state with leak: V* = A(R_f/R_in) tanh(T/(4 R_f C))
    pp = M("e7")["max"]["vo"] - M("e7")["min"]["vo"]; T = 1e-3; Vst = 1 * (1e6 / 1e4) * math.tanh(T / (4 * 1e6 * 1e-7))
    ok(abs(pp - 2 * Vst) < 0.008, "Exp 7 p-p %.4f vs 2V* = %.4f (steady state; the window still drifts towards 0)" % (pp, 2 * Vst))
    # v4.1.1: the window box now has the exact corners, so compare with the exact transient over the same window: from
    # v_C = 0, each half period v_C relaxes to ±A·R_f/R_in with time constant R_f C; v_o = −v_C; window = last 3 ms of 18 ms
    tau7, vinf, vc, t, hi, lo = 1e6 * 1e-7, 1e6 / 1e4, 0.0, 0.0, -1e9, 1e9
    for half in range(36):
        u = vinf if half % 2 == 0 else -vinf
        if t >= 15e-3 - 1e-12: hi, lo = max(hi, -vc), min(lo, -vc)
        vc = u + (vc - u) * math.exp(-0.5e-3 / tau7); t += 0.5e-3
        if t >= 15e-3 - 1e-12: hi, lo = max(hi, -vc), min(lo, -vc)
    ok(abs(M("e7")["max"]["vo"] - hi) < 1e-4 and abs(M("e7")["min"]["vo"] - lo) < 1e-4, "Exp 7 window %.5f…%.5f vs exact %.5f…%.5f" % (M("e7")["min"]["vo"], M("e7")["max"]["vo"], lo, hi))
    mid0 = (M("e7")["max"]["vo"] + M("e7")["min"]["vo"]) / 2; mid1 = (M("e7a")["max"]["vo"] + M("e7a")["min"]["vo"]) / 2
    ok(-0.5 <= mid0 <= 0 and abs(mid1) < abs(mid0) and abs(mid1) < 0.02, "Exp 7 centring: %.3f → %.3f" % (mid0, mid1))
    # Exp 8: ideal plateau R_f C·4Af·tanh(T/(4 R_s C)); R_s = 100 Ω → 4.00 V
    for key, Rs, txt in (("e8", 1e3, 3.95), ("e8a", 100, 4.00)):
        want = 1e4 * 1e-7 * 4 * 1 * 1e3 * math.tanh(1e-3 / (4 * Rs * 1e-7))
        got = M(key)["max"]["vo"]
        ok(abs(got - want) / want < 0.002, "Exp 8 %s: engine %.4f vs analytic %.4f" % (key, got, want))
        ok(abs(float("%.3g" % want) - txt) < 1e-9, "Exp 8 text %.2f vs %.4f" % (txt, want))
    # Exp 8 Real TL071, R_s = 100 Ω: compare the overshoot with an independent RK4 run
    p8 = {"Rs": 100.0, "C": 1e-7, "Rf": 1e4}
    ts, vv = sim_real("dif", p8, lambda t: tri(t, 1e3, 1.0), 2e5, 3e6, 13e6, 13.8, 6e-3, 2e-9)
    last = [v for t, v in zip(ts, vv) if t > 3e-3]
    lt = [t for t in ts if t > 3e-3]
    kmax = max(range(len(last)), key=lambda k: last[k]); ring = last[kmax]
    k = kmax
    while k + 1 < len(last) and last[k + 1] <= last[k]: k += 1
    dip = last[k]
    eng = M("e8b")["max"]["vo"]
    ok(abs(ring - eng) / ring < 0.02, "Exp 8 Real overshoot: engine %.3f, RK4 %.3f" % (eng, ring))
    tr = res["e8b"]["vo"]; km = max(range(len(tr)), key=lambda q: tr[q]); q = km
    while q + 1 < len(tr) and tr[q + 1] <= tr[q]: q += 1
    ok(abs(tr[q] - dip) < 0.02, "Exp 8 Real dip after the overshoot: engine %.3f, RK4 %.3f" % (tr[q], dip))
    ok(dip > 3.9 and lt[k] - lt[kmax] < 60e-6, "Exp 8 Real: one overshoot then settles (dip %.3f)" % dip)
    # a second overshoot (ringing) would show as a second local maximum above 4.0 V after the dip
    k2 = k
    while k2 + 1 < len(last) and last[k2 + 1] >= last[k2]: k2 += 1
    ok(last[k2] < 4.0 + 0.2 * (ring - 4.0), "Exp 8 Real: second peak %.4f is small (no ringing)" % last[k2])
    # loop gain L = A(s)·β(s), β(s) = (1 + sR_sC)/(1 + s(R_s + R_f)C): crossover and phase margin
    def loop(Rs, f):
        s = 2j * math.pi * f; A = 2e5 / (1 + s / (2 * math.pi * 3e6 / 2e5)); b = (1 + s * Rs * 1e-7) / (1 + s * (Rs + 1e4) * 1e-7); return A * b
    def cross(Rs):
        lo, hi = 1e2, 1e8
        for _ in range(200):
            mid = math.sqrt(lo * hi)
            if abs(loop(Rs, mid)) > 1: lo = mid
            else: hi = mid
        L = loop(Rs, lo); return lo, 180 + math.degrees(math.atan2(L.imag, L.real))
    fx100, pm100 = cross(100); fx1k, pm1k = cross(1e3)
    ok(30e3 < fx100 < 36e3 and 60 < pm100 < 68 and fx1k > 250e3 and pm1k > 85, "Exp 8 loop: %g Hz %g°, %g Hz %g°" % (fx100, pm100, fx1k, pm1k))
    ok(abs(1 / (2 * math.pi * 100 * 1e-7) - 15.9e3) < 50, "Exp 8 R_sC corner 15.9 kHz")
    NUMS.update(peak="%.2f" % ring, dip="%.2f" % dip, fx100="%.0f" % (fx100 / 1e3), pm100="%.1f" % pm100, fx1k="%.0f" % (fx1k / 1e3), pm1k="%.0f" % pm1k)
    # Exp 9: thresholds ±5 V; V_ref = 3 V → 7 V and −3 V
    vo9, vs9 = res["e9"]["vo"], res["e9"]["vsT"]
    sw = [vs9[k] for k in range(1, len(vo9)) if vo9[k - 1] > 0 and vo9[k] < 0]
    ok(sw and all(abs(s - 5) < 0.15 for s in sw), "Exp 9 switching at %s" % sw[:3])
    vo9a, vs9a = res["e9a"]["vo"], res["e9a"]["vsT"]
    swd = [vs9a[k] for k in range(1, len(vo9a)) if vo9a[k - 1] > 0 and vo9a[k] < 0]; swu = [vs9a[k] for k in range(1, len(vo9a)) if vo9a[k - 1] < 0 and vo9a[k] > 0]
    ok(swd and swu and all(abs(s - 7) < 0.15 for s in swd) and all(abs(s + 3) < 0.15 for s in swu), "Exp 9 V_ref = 3 V: %s %s" % (swd[:2], swu[:2]))
    # Exp 10: ±13.8 V; edge 27.6 V / 0.5 V/µs = 55.2 µs; 20 kHz: swing SR × 25 µs = 12.5 V p-p
    ok(abs(M("e10")["max"]["vo"] - 13.8) < 1e-6 and abs(M("e10")["min"]["vo"] + 13.8) < 1e-6, "Exp 10 rails")
    vo10 = res["e10"]["vo"]; Ts10 = res["e10"]["r"]["Tw"] / len(vo10)
    e0 = [k for k in range(1, len(vo10)) if vo10[k - 1] <= -13.79 and vo10[k] > -13.79]
    if e0:
        k1 = next((k for k in range(e0[-1], len(vo10)) if vo10[k] >= 13.79), None)
        ok(k1 is not None and abs((k1 - e0[-1]) * Ts10 - 55.2e-6) < 2 * Ts10, "Exp 10 edge %.1f µs" % ((k1 - e0[-1]) * Ts10 * 1e6 if k1 else -1))
    else: FAILS.append("Exp 10: no edge")
    sw10 = M("e10a")["max"]["vo"] - M("e10a")["min"]["vo"]
    ts, vv = sim_real("cmp", {}, lambda t: 2 * math.sin(2 * math.pi * 20e3 * t), 2e5, 1e6, 0.5e6, 13.8, 0.5e-3, 2e-9)
    tail = [v for t, v in zip(ts, vv) if t > 0.3e-3]; swr = max(tail) - min(tail)
    ok(abs(sw10 - swr) < 0.03 and abs(float("%.3g" % swr) - 12.3) < 1e-9 and swr < 12.5, "Exp 10 20 kHz swing: engine %.3f, RK4 %.3f (SR × 25 µs = 12.5)" % (sw10, swr))
    NUMS["swing"] = "%.3g" % swr
    ok(any(q == "swing" for q, s in res["e10a"]["shown"]), "Exp 10 20 kHz: the v_o box explains the offset")
    
    print("B/C. dynamics and experiments checked; Exp 8 Real overshoot RK4 %.3f V, engine %.3f V" % (ring, eng))

NUMS = {}

# ═══ E. start-up excluded from the window boxes; slow scroll keeps the time step (item 4) ═══
def startup_and_scroll():
    d0 = {"vcc": 15, "RL": 1e4, "p": {"Rs": 1e3, "C": 1e-7, "Rf": 1e4}, "s": {"vs": {"wave": "tri", "amp": 1, "f": 1e3, "off": 0}}}
    i0 = {"vcc": 12, "RL": 1e4, "p": {"Rin": 4e3, "Rf": 2e4}, "s": {"vs": {"wave": "dc", "amp": 0.8, "f": 1e3, "off": 0}}}
    jobs = [{"set": {"circ": "dif", "mode": "ideal", "cfg": d0}, "w": 1}, {"set": {"circ": "inv", "mode": "real", "cfg": i0}, "w": 1},
            {"set": {"circ": "dif", "mode": "real", "cfg": d0, "oa": {"preset": "TL071", "aol": 2e5, "gbw": 3e6, "sr": 13e6, "ilim": 0.04}}, "w": 1}]
    def fr(circ, f, oa):
        c = {"vcc": 15, "RL": 1e4, "p": {"Rin": 1e4, "Rf": 1e5}, "s": {"vs": {"wave": "sine", "amp": 0.5, "f": f, "off": 0}}}
        return {"set": {"circ": circ, "mode": "real", "cfg": c, "oa": oa}, "frames": 30, "rdt": 1 / 60}
    jobs += [fr("inv", 20, {"preset": "741", "aol": 2e5, "gbw": 1e6, "sr": 0.5e6, "ilim": 0.025}), fr("inv", 40, {"preset": "741", "aol": 2e5, "gbw": 1e6, "sr": 0.5e6, "ilim": 0.025}),
             fr("inv", 100, {"preset": "TL071", "aol": 2e5, "gbw": 3e6, "sr": 13e6, "ilim": 0.04}), fr("inv", 150, {"preset": "TL071", "aol": 2e5, "gbw": 3e6, "sr": 13e6, "ilim": 0.04}),
             fr("inv", 1e3, {"preset": "custom", "aol": 2e5, "gbw": 2e7, "sr": 20e6, "ilim": 0.04}), fr("inv", 1e3, {"preset": "custom", "aol": 2e5, "gbw": 5e7, "sr": 20e6, "ilim": 0.04})]
    out = drive(jobs)
    M = [o["r"]["M"] if o["r"] else None for o in out]
    ok(abs(M[0]["max"]["vo"] - 3.9465) < 0.002, "differentiator box max after the start-up %.4f (not 9.51)" % M[0]["max"]["vo"])
    want = -0.8 * 5 / (1 + 6 / 2e5)          # one-pole DC: −(R_f/R_in) v_s / (1 + 1/(Aβ)), β = 1/6
    ok(abs(M[1]["max"]["vo"] - want) < 1e-6 and abs(M[1]["min"]["vo"] - want) < 1e-6, "DC inverting Real: box %.6g to %.6g, want %.6g both (no start-up leftover)" % (M[1]["max"]["vo"], M[1]["min"]["vo"], want))
    ok(abs(M[2]["max"]["vo"] - 3.9465) < 0.02, "differentiator Real box max %.4f" % M[2]["max"]["vo"])
    for o, j in zip(out[3:], jobs[3:]):
        f = o["frames"]; tag = "%s %g Hz GBW %g" % (j["set"]["oa"]["preset"], j["set"]["cfg"]["s"]["vs"]["f"], j["set"]["oa"]["gbw"])
        ok(f["capped"], "slow-scroll case not capped (test does not exercise the cap): " + tag)
        ok(abs(f["maxDt"] - f["dt0"]) <= 1e-12 * f["dt0"], "time step changed when capped: %g vs %g: %s" % (f["maxDt"], f["dt0"], tag))
        ok(abs(f["vo"] - o["ref"]["vo"]) <= 1e-6 + 1e-4 * abs(o["ref"]["vo"]), "capped run v_o %g vs uncapped %g at t = %g: %s" % (f["vo"], o["ref"]["vo"], f["t"], tag))
        ok(abs(o["ref"]["t"] - f["t"]) < 1e-12 + 1e-9 * f["t"], "reference time: " + tag)
    print("E. start-up and slow scroll: slowdown factors", ["%.1f" % o["frames"]["slowF"] for o in out[3:]])

# ═══ F. Real-mode limits: current limit, SR and rails together (CQ-OA4-002) ═══
def limits(N=120, seed=20261229):
    rng = random.Random(seed); jobs = []
    lowR = [r for r in R_LIST if 100 <= r <= 2e3]
    # the CQ evidence case first: Real 741, inverting, R_in = R_f = 100 Ω, level 10 V, V_CC = 3 V
    ev = {"vcc": 3, "RL": 1e4, "p": {"Rin": 100, "Rf": 100}, "s": {"vs": {"wave": "dc", "amp": 10, "f": 1e3, "off": 0}}}
    jobs.append({"set": {"circ": "inv", "mode": "real", "cfg": ev, "oa": {"preset": "741", "aol": 2e5, "gbw": 1e6, "sr": 0.5e6, "ilim": 0.025}}, "w": 2, "trace": "vs"})
    circs = ["inv", "ninv", "buf", "sum", "diff", "cmp", "sch", "int", "dif"]
    for k in range(N):
        circ = circs[k % len(circs)]
        cfg = rand_cfg(circ, rng, dc_only=rng.random() < 0.4)
        for q in cfg["p"]:
            if q != "C": cfg["p"][q] = rng.choice(lowR)
        if circ == "int": cfg["p"]["Rf"] = rng.choice([r for r in R_LIST if 1e4 <= r <= 1e5])
        cfg["RL"] = rng.choice([r for r in R_LIST if 100 <= r <= 2e3]); cfg["vcc"] = rng.choice([x / 2 for x in range(6, 37)])
        for sk in cfg["s"].values():
            sk["f"] = max(sk["f"], 1e3)
            if sk["wave"] == "dc": sk["amp"] = round(rng.choice([-1, 1]) * rng.uniform(2, 10) / 0.05) * 0.05; sk["amp"] = round(sk["amp"], 2)
            else: sk["amp"] = round(round(rng.uniform(2, 10) / 0.05) * 0.05, 2)
        pre = rng.choice(list(PRESETS)); A, gbw, sr, il = PRESETS[pre]
        jobs.append({"set": {"circ": circ, "mode": "real", "cfg": cfg, "oa": {"preset": pre, "aol": A, "gbw": gbw, "sr": sr, "ilim": il}}, "w": rng.choice([1, 2]), "trace": "vs"})
    out = drive(jobs)
    n_vals, n_ilim, n_over = 0, 0, 0
    for job, res in zip(jobs, out):
        circ = job["set"]["circ"]; tag = "limits %s %s %s" % (circ, job["set"]["oa"]["preset"], json.dumps(job["set"]["cfg"])[:140])
        ok(res["why"] is None, "valid settings refused: %s: %s" % (res["why"], tag))
        if res["why"]: continue
        n_vals += check_one(circ, "real", res, tag)
        r = res["r"]; vsat = res["state"]["c"][circ]["vcc"] - 1.2; sr = job["set"]["oa"]["sr"]
        tr, tb = res["vo"], res["tb"]
        ok(max(abs(v) for v in tr) <= vsat + 1e-6, "window trace beyond the rail %g: %s" % (vsat, tag))
        slope = max((abs(tr[k] - tr[k - 1]) / (tb[k] - tb[k - 1]) for k in range(1, len(tr))), default=0)   # Float32 samples: 1e-6 V slack
        ok(slope <= sr * (1 + 1e-4) + 2e-6 / min(tb[k] - tb[k - 1] for k in range(1, len(tb))), "trace slope %g V/s above SR %g: %s" % (slope, sr, tag))
        n_ilim += bool(r["M"]["ilim"] > 0 or r["flag"] & 4); n_over += bool(r["M"]["over"] > 0 or r["flag"] & 8)
    e = out[0]["r"]
    ok(abs(e["vo"]) <= 1.8 + 1e-12, "CQ evidence: |v_o| = %g > 1.8 V" % e["vo"])
    ok("rail" in e["status"][0] and "I_lim" in e["status"][0], "CQ evidence status: %r" % e["status"][0])
    print("F. limits: %d settings, %d values; current limit acted in %d, outside-the-model case in %d; evidence case: v_o = %.4g V, status %r"
          % (len(jobs), n_vals, n_ilim, n_over, e["vo"], e["status"][0]))

# ═══ D. import refusals ═══
def imports():
    base = lambda **kw: dict({"vcc": 12, "RL": 1e4, "p": {"Rin": 4e3, "Rf": 2e4}, "s": {"vs": {"wave": "dc", "amp": 0.8, "f": 1e3, "off": 0}}}, **kw)
    jobs = [{"set": {"circ": "inv", "mode": "ideal"}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(p={"Rin": 4e3, "Rf": 5e9})}, "w": 1},
            {"set": {"circ": "int", "mode": "ideal", "cfg": {"vcc": 15, "RL": 1e4, "p": {"Rin": 1e4, "C": 1e-7, "Rf": 1e6}, "s": {"vs": {"wave": "dc", "amp": 1, "f": 1e3, "off": 0}}}}, "w": 1},
            {"set": {"circ": "cmp", "mode": "ideal", "cfg": {"vcc": 15, "RL": 1e4, "p": {}, "s": {"vs": {"wave": "sine", "amp": 2, "f": 1e3, "off": 0}, "vr": {"wave": "dc", "amp": 0, "f": 1e3, "off": 0}}}}, "w": 1},
            {"set": {"circ": "inv", "mode": "warp"}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(vcc=12.3)}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(s={"vs": {"wave": "dc", "amp": 0.42, "f": 1e3, "off": 0}})}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "oa": {"preset": "custom", "aol": 1.5e5}}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "oa": {"preset": "741", "aol": 2e5, "gbw": 1e6, "sr": 13e6, "ilim": 0.025}}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(p={"Rin": 4e3})}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(s={"vs": {"wave": "dc", "amp": -12, "f": 1e3, "off": 0}})}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(s={"vs": {"wave": "sine", "amp": 1, "f": 1e3, "off": 0.33}})}, "w": 1},
            {"set": {"circ": "int", "mode": "ideal", "cfg": {"vcc": 15, "RL": 1e4, "p": {"Rin": 1e4, "C": 1e-7, "Rf": 1e6}, "s": {"vs": {"wave": "sine", "amp": 1, "f": 1e3, "off": 0.5}}}}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(s={"vs": {"wave": "sine", "amp": 1, "f": 1001, "off": 0}})}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal", "cfg": base(p={"Rin": 4001, "Rf": 2e4})}, "w": 1},
            {"set": {"circ": "inv", "mode": "ideal"}, "edit": [["speed", 3]], "w": 1},
            {"set": {"circ": "inv", "mode": "ideal"}, "edit": [["running", "yes"]], "w": 1},
            {"set": {"circ": "inv", "mode": "ideal"}, "edit": [["vdiv", 0.3]], "w": 1},
            {"set": {"circ": "inv", "mode": "ideal"}, "edit": [["version", 4]], "w": 1},
            {"set": {"circ": "inv", "mode": "ideal"}, "edit": [["speed", 2], ["running", False], ["vdiv", 0.5]], "w": 1}]
    out = drive(jobs)
    w = [(o["why"] or "").replace("\u2060", "").replace("\u00a0", " ").replace("\u2063", "") for o in out]
    ok(out[0]["why"] is None, "defaults refused")
    ok("R_f = 5 GΩ is not one of the slider values (100 Ω to 100 MΩ)" in w[1], "bad R_f: %r" % w[1])
    for k in range(1, 15):   # jobs 15 on load a valid state first, then refuse an edit
        if out[k]["why"]: ok(out[k]["state"] == out[k - 1]["state"], "refused import changed the state: %r" % out[k]["why"])
    ok("no DC input" in w[2] and "OA-R3" not in w[2], "integrator DC: %r" % w[2])
    ok(out[3]["why"] is None and out[3]["state"]["c"]["cmp"]["s"]["vr"]["amp"] == 0, "V_ref = 0 V kept as 0 V")
    ok("model" in w[4], "bad mode: %r" % w[4])
    ok("0.5 V step" in w[5] and "12.3 V" in w[5], "V_CC step: %r" % w[5])
    ok("0.42 V is not on the 0.05 V steps" in w[6], "level off step: %r" % w[6])
    ok("A = 1.5 × 10⁵ is not one of the slider values" in w[7], "A off-list: %r" % w[7])
    ok("named 741" in w[8] and "13 V/µs" in w[8] and "0.5 V/µs" in w[8], "preset contradiction: %r" % w[8])
    ok("R_f is missing" in w[9] and "undefined" not in w[9], "missing key: %r" % w[9])
    ok("level = \u221212 V is outside \u221210 V to 10 V" in w[10], "negative level message (real minus, units): %r" % w[10])
    ok("offset = 0.33 V is not on the 0.05 V steps" in w[11], "offset off step: %r" % w[11])
    ok("no offset" in w[12] and "0.5 V" in w[12], "integrator offset: %r" % w[12])
    ok("frequency = 1.001 kHz is not one of" in w[13], "off-list frequency at full precision: %r" % w[13])
    ok("R_in = 4.001 kΩ is not one of" in w[14], "off-list resistor at full precision: %r" % w[14])
    ok("the speed is the number 3, expected one of the numbers 0.25, 0.5, 1, 2" in w[15], "bad speed: %r" % w[15])
    ok("“running” is the text “yes”, expected true or false" in w[16], "bad running: %r" % w[16])
    ok("the scope V/div is the number 0.3, expected “auto” or one of the numbers" in w[17], "bad V/div: %r" % w[17])
    ok("the settings version is the number 4, expected the number 5" in w[18], "old format: %r" % w[18])
    ok(out[19]["why"] is None and out[19]["state"]["speed"] == 2 and out[19]["state"]["running"] is False and out[19]["state"]["vdiv"] == 0.5, "speed, running, V/div kept: %r" % (out[19]["state"],))
    for s in w:
        ok("-" not in re.sub(r"[A-Za-z]-[A-Za-z]", "", s) and not re.search(r"\b0 (\S+ )?to 0\b", s) and "undefined" not in s and "NaN" not in s, "message wording: %r" % s)
    print("D. import: refusals →", w[1:])

# ═══ E. the experiments' answers on the page (CQ-OA44-004: written from EXPS by the build) ═══
ANSWERS = {   # worked by hand from each setup (Section C checks the engine against the same values)
    1: ["Gain −2: vo runs from −2 V to 2 V", "reaches ±15 V when the gain is −15, at Rf = 150 kΩ"],
    2: ["β = 10/110", "= 90.9 kHz", "At 50 kHz the gain is 10/√(1 + (50/90.9)²) = 8.76", "peaks near 0.438 V, not 0.5 V", "reads −8.8 against the ideal −10.0",
        "At 90 kHz it falls to about 0.355 V (close to 0.707 × 0.5 V)", "f−3dB = 273 kHz and the 50 kHz peak recovers to about 0.492 V"],
    3: ["Each 20 V edge is a straight ramp of 20 V ÷ 0.5 V/µs = 40 µs", "2π × 20 kHz × 10 V = 1.26 V/µs", "SR/4f = 6.25 V", "Then try a 10 V sine at 20 kHz"],
    9: ["VT± = ±15 V × 10/30 = ±5 V", "drops to −15 V as vs rises through 5 V and returns to +15 V as it falls through −5 V", "3 V × 20/30 ± 5 V = 7 V and −3 V", "Then set Vref = 3 V"],
    10: ["At 5 kHz a half-period is 100 µs", "At 20 kHz a half-period is only 25 µs", "SR × 25 µs = 12.5 V", "Then raise f to 20 kHz"]}
def answers():
    page = open(TEST, encoding="utf-8").read()
    for n, want in ANSWERS.items():
        m = re.search(r'<div class="xp" data-n="%d">(.*?)(?=<div class="xp"|</div>\n</div>)' % n, page, re.S)
        ok(m is not None, "Experiment %d card not found" % n)
        if not m: continue
        txt = re.sub(r"<[^>]+>", "", m.group(1)).replace("&amp;", "&").replace("\u00a0", " ").replace("\u2060", "")
        for w in want: ok(w in txt, "Experiment %d text lacks %r" % (n, w))
    print("E. experiment answers on the page checked")

if __name__ == "__main__":
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 450
    sweep(N); dynamics(); startup_and_scroll(); imports(); limits(); answers()
    if NUMS:
        built = eval(re.search(r"^EXP_NUMBERS = (\{.*?\})$", open(BUILD, encoding="utf-8").read(), re.M).group(1))
        for k, v in NUMS.items(): ok(built.get(k) == v, "experiment number %s: page %r, independent %r" % (k, built.get(k), v))
        print("experiment numbers (independent):", NUMS, "page:", built)
    print("passed %d checks, failed %d" % (PASSES[0], len(FAILS)))
    for f in FAILS[:60]: print("FAIL", f)
    sys.exit(1 if FAILS else 0)
