"""check_recompute.py: the paused recompute's bounded step against the full running step (developer test, not acceptance).

A paused recompute steps at least 1/RECOMPUTE_STEPS_PER_SAMPLE of a sample interval (lab.js), longer than the running
step only when the op-amp's 1/(20π·GBW) or a capacitor's τ/20 asks for less. This check drives the TEST build
(recompute.js, beside this file): random circuits, models, parts, waves and frequencies chosen so that the running
step needs more than that bound (otherwise both rules are the same step), runs each, makes one paused change, and
completes the recompute both ways from the same state (both on the scope's sample grid). It compares the v_o trace
as the scope draws it: the distance, in pixels of a 1366-wide layout, from each recomputed point to the full-step
polyline (an edge that is vertical on screen shows no error from a small shift in time). It also compares every
displayed quantity (three-figure text): a readout may differ only by one in its last figure, or, for a voltage
near zero, by less than a millionth of the trace's full scale. The paused moment must
be the same within one recompute step.
Plus the worst case named by Code Quality: follower, Real 741, 1 Hz sine, a full window, R_L changed.
Usage: python3 check_recompute.py [N_random] [seed]   (the build is found as in check_opamp.py)
"""
import json, os, random, re, subprocess, sys
sys.dont_write_bytecode = True   # no __pycache__ in the source folder
import check_opamp as C

HERE = os.path.dirname(os.path.abspath(__file__))
LAB = open(os.path.join(C.SRC, "lab.js"), encoding="utf-8").read()
PER_SAMPLE = int(re.search(r"^const RECOMPUTE_STEPS_PER_SAMPLE = (\d+);", LAB, re.M).group(1))
HTML = open(C.TEST, encoding="utf-8").read()
F_LIST = sorted({float("%.3g" % (m * 10 ** d)) for d in range(6) for m in (1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9)} | {1e6})
AMPS = [0.5, 1, 2, 5]                       # V, peaks on the slider's step
PARTS = list(C.PRESETS) if hasattr(C, "PRESETS") else ["741", "LM358", "TL071", "OPA2134"]
TOL_PX = 1.0                                # px: the traces must agree to one pixel
PX_PER_SAMPLE = 0.5                         # px per sample across the scope at 1366 × 768 (about 550 px for 1200 samples)
PX_FULL = 250                               # px for the scope's full height, −full scale to +full scale
MIN_FULL = C.SCOPE_SAMPLES * PER_SAMPLE      # windows needing more steps than the bound (else both rules agree)
MAX_FULL = 1.5e7                             # running-step windows above this take too long to run here

def circuits():
    """{circuit: (sources, paused-change controls)} from the test build's markup."""
    out = {}
    for c in ("inv", "ninv", "buf", "sum", "diff", "int", "dif", "cmp", "sch"):
        srcs = sorted(set(re.findall(r'id="ctl-%s-(\w+)-amp"' % c, HTML)))
        ctls = [m.group(1) for m in re.finditer(r'<input type="range" id="(ctl-%s-[\w-]+)"([^>]*)>' % c, HTML) if 'data-reset="1"' not in m.group(2)]
        out[c] = (srcs, ctls)
    return out

def jobs(n, seed):
    """Candidate setups (the driver keeps the first n whose running step is past the bound)."""
    rnd, cs, out = random.Random(seed), circuits(), []
    for _ in range(40 * n):
        c = rnd.choice(list(cs)); srcs, ctls = cs[c]
        s = {k: {"wave": rnd.choice(["sine", "square", "tri"]), "amp": rnd.choice(AMPS), "f": rnd.choice(F_LIST[:24]), "off": 0} for k in srcs}
        out.append(dict(circ=c, mode=rnd.choice(["real", "real", "ideal"]), part=rnd.choice(PARTS), s=s, ctl=rnd.choice(ctls),
                        delta=rnd.choice([-3, -1, 1, 2, 5]), windows=rnd.choice([0.6, 1.3]), perSample=PER_SAMPLE,
                        minFull=MIN_FULL, maxFull=MAX_FULL, limit=n))
    return out

def seg_dist(px, py, x1, y1, x2, y2):
    """Distance from (px, py) to the segment (x1, y1)–(x2, y2)."""
    dx, dy = x2 - x1, y2 - y1; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / L))
    return ((px - x1 - t * dx) ** 2 + (py - y1 - t * dy) ** 2) ** 0.5
def last_digit(x, y):
    """True when two readout texts differ only by one in their last figure (the same unit, the same digit count)."""
    mx, my = re.match(r"^([−-]?)([0-9.]+)(.*)$", x or ""), re.match(r"^([−-]?)([0-9.]+)(.*)$", y or "")
    if not (mx and my) or mx.group(1) != my.group(1) or mx.group(3) != my.group(3): return False
    a, b = mx.group(2), my.group(2)
    dec = max(len(a.split(".")[1]) if "." in a else 0, len(b.split(".")[1]) if "." in b else 0)
    return abs(float(a) - float(b)) <= 1.0001 * 10 ** -dec
PREFIX = {"G": 1e9, "M": 1e6, "k": 1e3, "": 1, "m": 1e-3, "µ": 1e-6, "n": 1e-9, "p": 1e-12}
NEAR_ZERO = 1e-6                            # a voltage readout within this fraction of full scale of the other agrees
def volts(x):
    """A voltage readout's value in V, or None if it is not one."""
    m = re.match(r"^([−-]?)([0-9.]+) ([GMkmµnp]?)V$", x or "")
    return None if not m else (-1 if m.group(1) else 1) * float(m.group(2)) * PREFIX[m.group(3)]
def compare(r):
    """(largest on-screen distance in px, largest |Δv_o| in V, displayed quantities that differ)."""
    a, b = r["k"]["vo"], r["f"]["vo"]; m = min(len(a), len(b)); a, b = a[-m:], b[-m:]
    fs = max(1e-12, max(abs(x) for x in b)); ky = PX_FULL / (2 * fs); d = max(abs(x - y) for x, y in zip(a, b))
    near = 3                                                  # samples either side searched for the nearest segment
    dpx = 0
    for P, Q in ((a, b), (b, a)):
        for i in range(m):
            best = min(seg_dist(i * PX_PER_SAMPLE, P[i] * ky, j * PX_PER_SAMPLE, Q[j] * ky, (j + 1) * PX_PER_SAMPLE, Q[j + 1] * ky)
                       for j in range(max(0, i - near), min(m - 1, i + near))) if m > 1 else 0
            dpx = max(dpx, best)
    sa, sb = dict(map(tuple, r["k"]["shown"])), dict(map(tuple, r["f"]["shown"]))
    diff = [(q, sa.get(q), sb[q]) for q in sb if sa.get(q) != sb[q]]
    return dpx, d, diff

def run(job_list):
    """Run the driver over job_list; returns its results."""
    jf, of = os.path.join(C.WORK, "rjobs.json"), os.path.join(C.WORK, "rout.json")
    json.dump(job_list, open(jf, "w"))
    subprocess.run(["node", os.path.join(HERE, "recompute.js"), C.TEST, jf, of], check=True, env=C.NODE_ENV)
    d = json.load(open(of)); assert not d["errs"], d["errs"]
    return [r for r in d["res"] if "skip" not in r]

def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    worst = dict(circ="buf", mode="real", part="741", s={"vs": {"wave": "sine", "amp": 2, "f": 1, "off": 0}}, ctl="ctl-buf-RL", delta=2,
                 windows=1.3, perSample=PER_SAMPLE, minFull=0, maxFull=1e10, limit=1)
    res = run(jobs(n, seed)) + run([worst])
    bad, n_q, n_qd, n_ld, n_nz, emax, rows = 0, 0, 0, 0, 0, 0, []
    for r in res:
        frac, dv, diff = compare(r); j = r["job"]; n_q += len(r["f"]["shown"]); n_qd += len(diff); emax = max(emax, frac)
        ts = r["f"]["times"]; Ts = (ts[-1] - ts[0]) / max(1, len(ts) - 1)
        same_t = abs(r["k"]["t"] - r["f"]["t"]) <= Ts / PER_SAMPLE   # the same paused moment, within one recompute step
        fsv = max(abs(v) for v in r["f"]["vo"]) or 1
        n_last_digit = sum(1 for q, x, y in diff if last_digit(x, y)); n_ld += n_last_digit
        n_near0 = sum(1 for q, x, y in diff if not last_digit(x, y) and volts(x) is not None and volts(y) is not None and abs(volts(x) - volts(y)) <= NEAR_ZERO * fsv)
        n_nz += n_near0; ok_ro = n_last_digit + n_near0 == len(diff)
        tag = "%s/%s %s %s %s, %s %+d" % (j["circ"], j["mode"], j["part"], ",".join("%s %s %g V %g Hz" % (k, v["wave"], v["amp"], v["f"]) for k, v in j["s"].items()), "t0 > 0" if r["k"]["t0"] > 0 else "t0 = 0", j["ctl"], j["delta"])
        ok = frac <= TOL_PX and same_t and ok_ro; bad += not ok
        rows.append("%s %s: steps %d (%.0f ms) vs full %d (%.0f ms); largest distance %.2f px (max |Δv_o| %.3g V); %d of %d readouts differ%s"
                    % ("ok  " if ok else "FAIL", tag, r["k"]["steps"], r["k"]["ms"], r["f"]["steps"], r["f"]["ms"], frac, dv, len(diff), len(r["f"]["shown"]),
                       (": " + "; ".join("%s %s vs %s" % x for x in diff[:4])) if diff else ""))
    print("\n".join(rows))
    print("recompute check: %d cases (running step past the bound); largest on-screen distance %.2f px (limit %.1f px); readouts differing %d of %d (%d by one in the last figure, %d near zero by under a millionth of full scale); failed %d"
          % (len(res), emax, TOL_PX, n_qd, n_q, n_ld, n_nz, bad))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
