#!/usr/bin/env python3
"""build.py: builds the ECE 2003 Op-Amp Circuit Lab from this folder (the version is VERSION below).

Two outputs from one source: the release Op-Amp_Circuit_Lab_<VERSION>.html and a separate test build
Op-Amp_Circuit_Lab_<VERSION>_testbuild.html (the release plus the test hook; never shipped).

The page is drawn in the house look of the circuit lectures (C20 Op-Amp Circuits): Figtree, light view first with a
dark switch, C20's schematic helpers and names (v_s, v_n, v_p, v_o, R_in, R_f, ...). It is self-contained: the
Figtree font is embedded (figtree_fontface.css), there are no network calls, no inline style attributes, no
innerHTML; the script and the style sheet are pinned by SHA-256 in the CSP, recomputed on every build.
lab.js holds the application script; the test build sets TEST_BUILD = true and keeps the hook block, which the
release strips. Values the page text and the controls share with the script are read from lab.js (section
VALUES READ FROM lab.js): the V/div stops, speeds, presets and default part, the output headroom, the resistor
range, the voltage step, the window rules, the scope's sample count and sampling limits, the round-off floor, the
storage keys, the schematic subscript drop and size, the worksheet box size and the ten experiment setups (EXPS),
whose values the experiment cards are written from. Worked numbers in the Real-mode cards are computed here from
those values. What is typed here is the page's own: layout, wording, and the example
values that the worked numbers start from (named in the PAGE SECTIONS constants).
The release must rebuild byte for byte from this folder (CLAUDE.md §4).

Usage: python3 build.py [--out DIR]     (default DIR: this folder)
"""
# ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
# TABLE OF CONTENTS (each entry is a "# ═══ … ═══" section below)
#   VERSION AND SOURCES      version, release date, changelog, the source files
#   VALUES READ FROM lab.js  lists, presets and limits the markup shares with the script
#   CONSTANTS                schematic geometry (SVG user units) and figure layout
#   TEXT HELPERS             SVG and HTML text with subscripts
#   SCHEMATIC HELPERS        wires, dots, op-amp, ground, source, resistor, capacitor, arrows, output stage
#   CIRCUITS                 one coordinate table and one drawing function per circuit; the figure wrapper
#   CONTROLS                 the side panel's static markup (the script binds it by data-path)
#   PAGE SECTIONS            lab, scope, Real mode, experiments, saving
#   PAGE                     style sheet, model panel, experiment numbers, the page and its CSP
#   BUILD                    command line: write the release and the test build
# ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════
import argparse, base64, hashlib, json, math, os, re

# ═══ VERSION AND SOURCES ═══
HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = "v4.1.1"
RELEASED = "2026-12-30"
FROM = "v4.1.0 (2026-12-29)"
CHANGELOG = ("v4.1.1 answers the Critical finding of the Test gate on v4.1.0 and the six Minor findings of the Code Quality gate on it. "
             "TEST-OA410-001: the engine now ends a step at every jump and corner of a square, pulse, sawtooth or triangle source, "
             "with the source's value just before and just after each one, so a jump is never taken as a ramp across a step and "
             "no error builds up in the integrator, the differentiator's capacitor or the Real op-amp, whatever the frame timing "
             "(checked over ten simulated minutes against the exact solution and Test's oracle). CQ-OA410-001: for the same reason a "
             "sawtooth, pulse, square or triangle that passes a Schmitt or comparator threshold at its peak switches it, however "
             "little it passes; the model panel says so. CQ-OA410-002: the window boxes also take the values just before and just "
             "after every such jump and corner, so a sawtooth's or pulse's extremes are exact. CQ-OA410-003: when the restore "
             "resets values and also moves untouched DC sources to the sine default, the note names the moved sources and "
             "excepts them from \"every other saved value was kept\". CQ-OA410-004: a damaged block that leaves every value as "
             "stored (the part block of a circuit with no parts) is no longer reported as \"0 values reset\". CQ-OA410-005: "
             "the waveform menus and the experiment text take the waveform names from lab.js, and the build stops on a waveform "
             "it has no name for. CQ-OA410-006: the duplicate per-cent constant is gone and the restore-note names and the "
             "migration values are in the constants block.")
REL_NAME = "Op-Amp_Circuit_Lab_%s.html" % VERSION
TEST_NAME = "Op-Amp_Circuit_Lab_%s_testbuild.html" % VERSION
BASE_CSS = open(os.path.join(HERE, "c15_base.css"), encoding="utf-8").read()
FONT_CSS = open(os.path.join(HERE, "figtree_fontface.css"), encoding="utf-8").read()
JS_SRC = open(os.path.join(HERE, "lab.js"), encoding="utf-8").read()

# ═══ VALUES READ FROM lab.js ═══
def js_const(name, pattern=r"([^;]+)"):
    """The text of lab.js's `const NAME = …;` (the build stops if lab.js no longer defines it)."""
    m = re.search(r"^const %s = %s;" % (name, pattern), JS_SRC, re.M | re.S)
    assert m, "lab.js has no const %s" % name
    return m.group(1).strip()
def js_list(name):
    """A lab.js list of numbers, `const NAME = [a, b, …];`, as floats."""
    return [float(v) for v in js_const(name, r"\[([^\]]*)\]").split(",")]
VSAT_HEADROOM = float(js_const("VSAT_HEADROOM"))         # V, the Real model's output headroom
WAVES = re.findall(r"'(\w+)'", js_const("WAVES", r"\[([^\]]*)\]"))   # waveform keys, in menu order
WAVE_WORDS = dict(re.findall(r"(\w+): '([^']*)'", js_const("WAVE_WORDS", r"\{([^}]*)\}")))   # each waveform as the page writes it
assert set(WAVES) == set(WAVE_WORDS), "lab.js WAVES and WAVE_WORDS name different waveforms"
NO_DC_CIRCS = {"int"}                                     # circuits whose menu offers no DC (the integrator)
HR = "%g V" % VSAT_HEADROOM
VDIV_LIST = js_list("VDIV_LIST")                          # V/div stops of the scope
SPEEDS = js_list("SPEEDS")                                # scroll speeds
SPEED0 = float(re.search(r"^const S = \{.*?\bspeed: ([0-9.]+)", JS_SRC, re.M).group(1))   # the speed the lab starts at
WS_MAX_CHARS = int(js_const("WS_MAX_CHARS"))              # characters per worksheet box
DEF_PART = js_const("DEF_PART").strip("'")
PRESETS = {m.group(1): dict((k, float(v)) for k, v in re.findall(r"(\w+): ([0-9.e]+)", m.group(2)))
           for m in re.finditer(r"'(\w+)':\s*\{([^}]*)\}", js_const("PRESETS", r"\{(.*?)\n\}"))}   # aol, gbw (Hz), sr (V/s), ilim (A)
assert DEF_PART in PRESETS and SPEED0 in SPEEDS
MV_PER_V, HZ_PER_MHZ, VS_PER_VUS, MA_PER_A = 1e3, 1e6, 1e6, 1e3   # unit conversions for the page text
MV_BELOW = 0.1           # V/div stops below this are written in mV
DECIMAL = 10.0           # the base of a power of ten
SPEED_GLYPH = {0.25: "¼", 0.5: "½"}   # speeds written as fractions
NAME_MAX, SECTION_MAX = 80, 40        # characters in the worksheet's name and section boxes
SUB_DY = int(js_const("SUB_DY"))                          # SVG user units, subscript drop (lab.js's SVG text uses the same)
SUB_FS = js_const("SUB_FS").strip("'")                    # subscript size
R_MIN, R_MAX = float(js_const("R_MIN")), float(js_const("R_MAX"))   # Ω, the resistor sliders' ends
V_STEP = float(js_const("V_STEP"))                        # V, the level / peak / offset step
DC_WINDOW_T = float(js_const("DC_WINDOW_T"))              # s, the scope window when every source is DC
CYCLES = int(js_const("CYCLES"))                          # periods of the slowest source in the window
ZERO_REL = float(js_const("ZERO_REL"))                    # relative floor below which a value prints as 0
LS_KEY, WS_KEY = js_const("LS_KEY").strip("'"), js_const("WS_KEY").strip("'")   # this tool's own storage keys
SCOPE_SAMPLES = int(js_const("SCOPE_SAMPLES"))            # samples across the scope window
MIN_SPP = int(js_const("MIN_SAMPLES_PER_PERIOD"))         # scope samples per period below which a source is flagged
ALIAS_SAMPLES = int(js_const("ALIAS_SAMPLES"))            # at or below this many samples per period a source is aliased
SRC_STEPS = int(js_const("SRC_STEPS_PER_PERIOD"))         # engine steps per period of the fastest source (history-dependent outputs)
MAX_SRC_STEPS = float(js_const("MAX_SRC_STEPS_PER_WINDOW"))   # cap on those steps per scope window
STEP_MISS = (math.pi / SRC_STEPS) ** 2 / 2               # a sine peak above a threshold for less than one step (1/SRC_STEPS of a period) passes it by less than this fraction of the peak
assert (ALIAS_SAMPLES, SRC_STEPS, MAX_SRC_STEPS) == (4, 200, 2.4e7), "the changelog names these values"
def js_object(text):
    """A lab.js object literal of numbers, quoted strings, objects and unquoted keys, as a Python dict."""
    t = re.sub(r"([{,]\s*)(\w+):", r'\1"\2":', text)    # quote the keys
    t = re.sub(r",(\s*[}\]])", r"\1", t.replace("'", '"'))   # double quotes; no trailing commas
    return json.loads(t)
EXPS = {int(k): v for k, v in js_object("{" + js_const("EXPS", r"\{(.*?)\n\}") + "}").items()}   # the ten experiment setups
EXP2_PART = EXPS[2]["oa"]                                 # Experiment 2's part (the Real-mode cards use it)
EXP2 = dict(EXPS[2]["p"], **EXPS[2]["s"]["vs"])           # its resistors, source peak (amp) and frequency (f)
assert EXP2_PART in PRESETS and {"Rin", "Rf", "amp", "f"} <= set(EXP2)
SMALL_UNIT_FLOOR = float(js_const("SMALL_UNIT_FLOOR"))    # a unit is shown down to this fraction before the next prefix
MS_PER_S = 1e3           # ms per s
NUMBER_WORDS = {2: "two", 3: "three", 4: "four", 5: "five"}   # small counts written as words
DATE_LIMITS = re.search(r"const DATE_MIN = '([0-9-]+)', DATE_MAX = '([0-9-]+)';", JS_SRC).groups()   # the worksheet date box's min and max
MILLION = float(js_const("MILLION"))                      # one million (lab.js's constant)
PERCENT = float(js_const("PERCENT"))                      # per cent
def f_stops():
    """The frequency slider's stops (Hz), read from lab.js's F_LIST builder: its decades, its mantissas, its figures and
    the stop it adds at the top (the build stops if the builder no longer has that form)."""
    src = js_const("F_LIST", r"(\(\(\) => \{.*?\}\)\(\))")
    m = re.search(r"for \(let d = (-?\d+); d < (\d+); d\+\+\) for \(const m of \[([^\]]*)\]\) out\.push\(\+\(m \* Math\.pow\(10, d\)\)\.toPrecision\((\d+)\)\);", src)
    top = re.search(r"out\.push\(([0-9.e]+)\);", src)
    assert m and top, "lab.js F_LIST is no longer the builder build.py reads"
    fig = int(m.group(4))
    return sorted({float("%.*g" % (fig, mt * 10 ** d)) for d in range(int(m.group(1)), int(m.group(2))) for mt in map(float, m.group(3).split(","))} | {float(top.group(1))})
F_STOPS = f_stops()                                       # Hz, the frequency slider's stops

# ═══ CONSTANTS ═══
# Experiment cards: the changes they suggest after the Load (setup text and answer both use these), and units
EXP3_SINE_AMP = 10.0     # V, Experiment 3's follow-up sine peak
EXP3_SINE_F = 20e3       # Hz, its frequency
EXP9_VREF = 3.0          # V, Experiment 9's follow-up V_ref
EXP10_F2 = 20e3          # Hz, Experiment 10's follow-up frequency
HZ_PER_KHZ = 1e3         # Experiment 2's frequency ratio is written in kHz
MINUS = "\u2212"         # the page's minus sign
NBSP, WJ = "\u00a0", "\u2060"   # no-break space (number to unit) and word joiner (inside V/µs): a unit never breaks across lines
# Schematic geometry and figure layout (SVG user units; native coordinates as in C20).
# Every length below is in SVG user units of a circuit's native frame (x to the right, y down), before schematic()
# scales the circuit into the figure; font sizes are set by the CSS classes, not here.
ZW = "\u200b"            # zero-width space that closes a subscript run
# parts
R_SRC = 22               # source circle radius
R_DOT = 5                # junction dot radius
ZZ_AMP = 12              # resistor zigzag half-height (C20)
ZZ_SEGS = 14             # a resistor's length is cut into 14 equal parts: lead, six peaks two parts apart, lead
ZZ_PEAKS = 6             # zigzag peaks per resistor
ZZ_V_INSET = 1           # a vertical zigzag is this much narrower each side than a horizontal one
OA_W, OA_H = 84, 92      # op-amp triangle (C20); inputs at H/4 above and below the axis
OA_PIN_DIV = 4           # the input pins sit OA_H / OA_PIN_DIV above (−) and below (+) the axis
OA_PIN = OA_H / OA_PIN_DIV
OA_SIGN_DX, OA_SIGN_DY = 15, 8   # − and + marks: right of the left edge, below the pin line
RAIL_L = 20              # rail stub length
RAIL_LBL_DX = 7          # − rail label: right of the bottom stub
RAIL_LBL_GAP_TOP = 5     # + rail label: centred on the top stub, its baseline this far above the stub end
RAIL_LBL_DY_BOT = 15     # − rail label baseline below the bottom stub end
GND_STUB = 14            # ground: stub down from the connection point
GND_BARS = ((16, 0), (10, 6), (4, 12))     # ground bars: (half-width, drop below the stub end)
GND_BODY_PAD = 1         # the ground's body box reaches this far beyond the first and last bar
SRC_PLUS_DY, SRC_MINUS_DY = -4, 17         # + and − marks inside the source circle, baselines from the centre
SRC_LBL_GAP = 9          # source name and value: this far outside the circle
SRC_NAME_DY, SRC_VAL_DY = -4, 20           # source name and value baselines from the centre
ARR_GAP = 6              # extra space between an arrow end and a label beside it (native units)
OUT_MIN = 116            # least run from the op-amp tip to the load R_L (native units), so i_o clears the + mark
GAP_LBL = 9              # gap between a zigzag peak and its label
LBL_BELOW_DY = 15        # a label under a horizontal part: extra drop for its baseline
RV_NAME_DY, RV_VAL_DY = -5, 19             # vertical resistor: name and value baselines from its middle
CAP_HALF = 16            # capacitor plate half-length
CAP_GAP = 12             # gap between the plates
CAP_BODY_PAD = 2         # the capacitor's body box reaches this far beyond the plates
CAP_LBL_ABOVE, CAP_LBL_BELOW = 8, 22       # 'C = value' baseline above the plates, or below them
CAP_MARK_DX = 11         # + and − marks: this far outside the plates
CAP_MARK_BELOW, CAP_MARK_ABOVE = 10, 2     # mark baselines: below the plates (label above), or inside the top (label below)
# output stage (from the op-amp tip to the load)
OUT_DROP = 17            # the output wire turns down this far to the top of R_L
RL_LEN = 72              # load resistor length
VO_MARK_DX = 21          # + and − of v_o: this far left of R_L (clear of its zigzag)
VO_LBL_DX = 24           # the v_o name: this far left of R_L (right-aligned)
VO_PLUS_DY, VO_LBL_DY, VO_MINUS_DY = 36, 60, 84   # + mark, v_o name and − mark baselines below the output wire
IL_DX, IL_DY, IL_LEN = 10, 16, 34          # i_L arrow: right of the take-off dot, above the output wire, length
IL_LBL_DX, IL_LBL_DY = 48, 10              # i_L label: from the arrow start, above the output wire
IO_X0, IO_X1, IO_DY = 4, 26, 24            # i_o arrow: from and to (right of the tip), below the output wire
IO_LBL_DX, IO_LBL_DY = 38, 31              # i_o label: right of the tip (plus ARR_GAP), below the output wire
# figure
FIG_W = 760              # figure width; the circuit fills 0 … CKT_W, the readout column starts at SEP_X
CKT_W, SEP_X, RO_X = 480, 490, 502
RO_Y0, RO_DY = 34, 30    # readout column: header baseline and line pitch
RO_HEAD_DY = 8           # the 'readouts (now)' header sits this far above RO_Y0
RO_FIRST_DY = 22         # first readout line below RO_Y0
RO_LINES = 6             # readout lines (filled by the script)
FIG_TOP = 8              # the circuit starts this far below the top of the figure
FIG_PAD_H = 70           # figure height below the scaled circuit: room for the caption
FIG_MIN_H = 330          # least figure height
SEP_TOP, SEP_BOT = 12, 50   # dashed separator: from this y to this far above the bottom
CAP_X, CAP_DY = 14, 18   # caption: left inset, baseline above the bottom

# ═══ TEXT HELPERS ═══
def T(s):
    """SVG text with real subscripts: 'v_n', 'R_in', 'V_{ref}'."""
    sub = lambda m: '<tspan dy="%d" font-size="%s">%s</tspan><tspan dy="-%d">%s</tspan>' % (SUB_DY, SUB_FS, m.group(1), SUB_DY, ZW)
    s = re.sub(r"_\{([^}]*)\}", sub, s)
    return re.sub(r"_([A-Za-z0-9]+)", sub, s)
def H(s):
    """HTML text with subscripts."""
    s = re.sub(r"_\{([^}]*)\}", r"<sub>\1</sub>", s)
    return re.sub(r"_([A-Za-z0-9]+)", r"<sub>\1</sub>", s)
def txt(x, y, s, cls="tl", anchor="start", extra=""):
    """One SVG text line."""
    return '<text x="%g" y="%g" class="%s" text-anchor="%s"%s>%s</text>' % (x, y, cls, anchor, extra, T(s))

# ═══ SCHEMATIC HELPERS (C20's, with live-value ids) ═══
def _el(inner, pins, body):
    """An element group: its pins and body box as data attributes (for layout checks), the drawing inside."""
    return '<g class="el" data-pins="%s" data-body="%s">%s</g>' % (" ".join("%g,%g" % p for p in pins), body, inner)
def svgpath(*segs):
    """SVG path data from ("M", x, y), ("H", x) and ("V", y) runs: 'M50,210 V150 H100'."""
    return " ".join("M%g,%g" % sg[1:] if sg[0] == "M" else "%s%g" % sg for sg in segs)
def wire(d):
    """A wire: straight M/H/V runs."""
    return '<path d="%s" class="wire"/>' % d
def dot(x, y):
    """Junction dot, only where three or more wires meet."""
    return '<circle cx="%g" cy="%g" r="%d" class="fink jd"/>' % (x, y, R_DOT)
def opamp(x0, y, cid, W=OA_W, Hh=OA_H):
    """Op-amp pointing right, left edge x0, axis y; − on top (C20); rail stubs labelled right of the stub (live ids)."""
    q = Hh / float(OA_PIN_DIV)
    pn, pp, xm = (x0, y - q), (x0, y + q), x0 + W / 2.0
    pts = [(x0, y - Hh / 2.0), (x0 + W, y), (x0, y + Hh / 2.0)]
    s = '<polygon points="%s" class="oa"/>' % " ".join("%g,%g" % p for p in pts)
    s += txt(x0 + OA_SIGN_DX, pn[1] + OA_SIGN_DY, "−", "tsym fink", "middle") + txt(x0 + OA_SIGN_DX, pp[1] + OA_SIGN_DY, "+", "tsym fink", "middle")
    s += '<path d="M%g,%g V%g M%g,%g V%g" class="rail"/>' % (xm, y - q, y - q - RAIL_L, xm, y + q, y + q + RAIL_L)
    lab = ('<text x="%g" y="%g" class="tc fink" text-anchor="middle" id="lv-%s-vccp">+15 V</text>' % (xm, y - q - RAIL_L - RAIL_LBL_GAP_TOP, cid) +
           '<text x="%g" y="%g" class="tc fink" id="lv-%s-vccn">−15 V</text>' % (xm + RAIL_LBL_DX, y + q + RAIL_L + RAIL_LBL_DY_BOT, cid))
    return _el(s, [pn, pp, (x0 + W, y)], "t," + ",".join("%g,%g" % p for p in pts)) + lab
def ground(x, y):
    """Ground: a GND_STUB stub down from (x, y), then three bars."""
    d = "M%g,%g V%g" % (x, y, y + GND_STUB) + "".join(" M%g,%g H%g" % (x - hw, y + GND_STUB + dy, x + hw) for hw, dy in GND_BARS)
    w0, (_, last) = GND_BARS[0][0], GND_BARS[-1]
    return _el('<path d="%s" class="gnd"/>' % d, [(x, y)], "b,%g,%g,%g,%g" % (x - w0, y + GND_STUB - GND_BODY_PAD, x + w0, y + GND_STUB + last + GND_BODY_PAD))
def vsrc(cx, cy, name, vid, side="l"):
    """Independent voltage source, + at the top, marks inside the circle; name over its live value (blue)."""
    s = '<circle cx="%g" cy="%g" r="%d" class="bgf wire"/>' % (cx, cy, R_SRC)
    s += txt(cx, cy + SRC_PLUS_DY, "+", "tpm fink", "middle") + txt(cx, cy + SRC_MINUS_DY, "−", "tpm fink", "middle")
    el = _el(s, [(cx, cy - R_SRC), (cx, cy + R_SRC)], "c,%g,%g,%d" % (cx, cy, R_SRC))
    xl, an = (cx - R_SRC - SRC_LBL_GAP, "end") if side == "l" else (cx + R_SRC + SRC_LBL_GAP, "start")
    return el + txt(xl, cy + SRC_NAME_DY, name, "tc f-blue", an) + '<text x="%g" y="%g" class="tc f-blue" text-anchor="%s" id="%s">0 V</text>' % (xl, cy + SRC_VAL_DY, an, vid)
def resistor(x1, y1, x2, y2, name, vid, side=None, loff=0):
    """Zigzag resistor (six peaks), horizontal or vertical; 'name = value' (horizontal, side 'a'/'b') or name over value
    (vertical, side 'r'/'l'), clear of the zigzag by GAP_LBL; the value is a live tspan. loff moves a vertical
    resistor's label further out, and a horizontal resistor's label along the resistor (negative: to the left)."""
    seg = float(ZZ_SEGS)
    if y1 == y2:
        L = x2 - x1
        pts = [(x1, y1), (x1 + L / seg, y1)] + [(x1 + (2 * k + 2) * L / seg, y1 + (-ZZ_AMP if k % 2 == 0 else ZZ_AMP)) for k in range(ZZ_PEAKS)] + [(x1 + (ZZ_SEGS - 1) * L / seg, y1), (x2, y2)]
        body = "b,%g,%g,%g,%g" % (min(x1, x2) + abs(L) / seg, y1 - ZZ_AMP, max(x1, x2) - abs(L) / seg, y1 + ZZ_AMP)
    else:
        L = y2 - y1
        pts = [(x1, y1), (x1, y1 + L / seg)] + [(x1 + (-ZZ_AMP + ZZ_V_INSET if k % 2 == 0 else ZZ_AMP - ZZ_V_INSET), y1 + (2 * k + 2) * L / seg) for k in range(ZZ_PEAKS)] + [(x1, y1 + (ZZ_SEGS - 1) * L / seg), (x2, y2)]
        body = "b,%g,%g,%g,%g" % (x1 - ZZ_AMP, min(y1, y2) + abs(L) / seg, x1 + ZZ_AMP, max(y1, y2) - abs(L) / seg)
    s = _el('<polyline points="%s" class="wire"/>' % " ".join("%.1f,%.1f" % p for p in pts), [(x1, y1), (x2, y2)], body)
    vt = '<tspan id="%s">…</tspan>' % vid
    if y1 == y2:
        xc = (x1 + x2) / 2.0 + loff
        y = y1 - ZZ_AMP - GAP_LBL if side in (None, "a") else y1 + ZZ_AMP + GAP_LBL + LBL_BELOW_DY
        return s + '<text x="%g" y="%g" class="tc fink" text-anchor="middle">%s = %s</text>' % (xc, y, T(name), vt)
    yc = (y1 + y2) / 2.0
    xl, an = (x1 + ZZ_AMP + GAP_LBL + loff, "start") if side in (None, "r") else (x1 - ZZ_AMP - GAP_LBL - loff, "end")
    return s + txt(xl, yc + RV_NAME_DY, name, "tc fink", an) + '<text x="%g" y="%g" class="tc fink" text-anchor="%s">%s</text>' % (xl, yc + RV_VAL_DY, an, vt)
def capacitor(x1, y, x2, name, vid, side="a", lx=None):
    """Horizontal capacitor between (x1, y) and (x2, y): leads to two plates CAP_GAP apart; 'C = value' above or below;
    + beside the left plate and − beside the right plate on the other side (v_C is measured left plate minus right)."""
    xm = (x1 + x2) / 2.0
    a, b = xm - CAP_GAP / 2.0, xm + CAP_GAP / 2.0
    s = wire("M%g,%g H%g" % (x1, y, a)) + wire("M%g,%g H%g" % (b, y, x2))
    s += '<path d="M%g,%g V%g M%g,%g V%g" class="wire cap"/>' % (a, y - CAP_HALF, y + CAP_HALF, b, y - CAP_HALF, y + CAP_HALF)
    el = _el(s, [(x1, y), (x2, y)], "b,%g,%g,%g,%g" % (a - CAP_BODY_PAD, y - CAP_HALF, b + CAP_BODY_PAD, y + CAP_HALF))
    ly = y - CAP_HALF - CAP_LBL_ABOVE if side == "a" else y + CAP_HALF + CAP_LBL_BELOW
    my = y + CAP_HALF + CAP_MARK_BELOW if side == "a" else y - CAP_HALF + CAP_MARK_ABOVE
    marks = txt(a - CAP_MARK_DX, my, "+", "tpm f-blue", "middle") + txt(b + CAP_MARK_DX, my, "−", "tpm f-blue", "middle")
    return el + marks + '<text x="%g" y="%g" class="tc fink" text-anchor="middle">%s = <tspan id="%s">…</tspan></text>' % (lx if lx is not None else xm, ly, T(name), vid)
def arrow(x1, y1, x2, y2, label=None, lx=None, ly=None, anchor="middle"):
    """Current reference arrow beside a wire (never on an element), red, with its name."""
    s = '<line x1="%g" y1="%g" x2="%g" y2="%g" class="s-pur arr" marker-end="url(#mk-pur)"/>' % (x1, y1, x2, y2)
    if label:   # a label beside an end of the arrow is pushed ARR_GAP further out, clear of the arrowhead and the tail
        if anchor == "start" and lx >= max(x1, x2): lx += ARR_GAP
        elif anchor == "end" and lx <= min(x1, x2): lx -= ARR_GAP
        s += txt(lx, ly, label, "tc f-pur", anchor)
    return s
def out_stage(cid, tip, xdot, xl, y):
    """Output wire from the op-amp tip to the load R_L (to ground), the feedback take-off dot, the + v_o − marks,
    the load-current arrow i_L and the output-pin current arrow i_o (out of the op-amp). tip: op-amp tip x; xdot:
    take-off dot x (None: no feedback); xl: R_L x (at least tip + OUT_MIN); y: the op-amp axis."""
    xl = max(xl, tip + OUT_MIN)   # room for the i_o label between the arrow and the + mark
    s = wire("M%g,%g H%g V%g" % (tip, y, xl, y + OUT_DROP))
    if xdot: s += dot(xdot, y)
    s += resistor(xl, y + OUT_DROP, xl, y + OUT_DROP + RL_LEN, "R_L", "lv-%s-RL" % cid, "r") + ground(xl, y + OUT_DROP + RL_LEN)
    s += (txt(xl - VO_MARK_DX, y + VO_PLUS_DY, "+", "tpm f-blue", "middle") + txt(xl - VO_LBL_DX, y + VO_LBL_DY, "v_o", "tc f-blue", "end")
          + txt(xl - VO_MARK_DX, y + VO_MINUS_DY, "−", "tpm f-blue", "middle"))
    ax = (xdot or tip) + IL_DX
    s += arrow(ax, y - IL_DY, ax + IL_LEN, y - IL_DY, "i_L", ax + IL_LBL_DX, y - IL_LBL_DY, "start")
    s += arrow(tip + IO_X0, y + IO_DY, tip + IO_X1, y + IO_DY) + txt(tip + IO_LBL_DX + ARR_GAP, y + IO_LBL_DY, "i_o", "tc f-pur", "start")   # out of the output pin; label right of the arrow
    return s
def oa_of(G, cid):
    """The op-amp of a circuit table G (see CIRCUITS)."""
    return opamp(G["oa"][0], G["oa"][1], cid)
def out_of(G, cid):
    """The output stage of a circuit table G: from the op-amp tip to R_L."""
    ox, oy = G["oa"]
    return out_stage(cid, ox + OA_W, G["out_x"], G["load_x"], oy)
def labels_of(G):
    """The node-name labels of a circuit table G."""
    return "".join(txt(x, y, t, cls, an) for x, y, t, cls, an in G["labels"])
def arrows_of(G):
    """The current arrows of a circuit table G."""
    return "".join(arrow(x1, y1, x2, y2, t, lx, ly, an) for x1, y1, x2, y2, t, lx, ly, an in G["arrows"])
def place(G, cid):
    """The op-amp, its output stage, then the labels and arrows of a circuit table G (drawn in that order)."""
    return oa_of(G, cid) + out_of(G, cid) + labels_of(G) + arrows_of(G)

# ═══ CIRCUITS ═══
# One coordinate table per circuit, then the function that draws it. Units: SVG user units of the circuit's native
# frame; origin: the top-left of that frame (x to the right, y down); schematic() scales the frame (BOX, below) into
# the figure. Common keys: src = source centre (x, y); oa = op-amp left edge x and axis y; out_x = output take-off x
# (None: no feedback); load_x = R_L x (at least tip + OUT_MIN); labels = (x, y, text, class, anchor) node names;
# arrows = (x1, y1, x2, y2, name, label x, label y, anchor) current arrows. The input wires reach the op-amp at its
# pins, oa y ∓ OA_PIN; a source's wire leaves its top pin, src y − R_SRC, and its ground is at src y + R_SRC.
# Each function returns (svg body, caption).
N_BLUE, N_INK = "tc f-blue", "tc fink"   # label classes: node voltage names (blue), plain notes (ink)

G_INV = dict(src=(50, 232), oa=(240, 173), out_x=362, load_x=420,
             rin=(100, 180),            # R_in from x to x on the n row (oa y − OA_PIN)
             n_x=215,                   # n junction, and the column down to the + input's ground
             gnd_p_y=226,               # + input ground
             fb_y=64, rf=(240, 320),    # feedback row and R_f ends
             labels=[(204, 134, "v_n", N_BLUE, "end"), (207, 214, "v_p", N_BLUE, "end")],
             arrows=[(118, 120, 162, 120, "i", 110, 127, "end"), (258, 92, 302, 92, "i", 316, 99, "start")])
def c_inv():
    """C20 slide 2: v_s through R_in into n, R_f from n to the output, + input grounded."""
    G, c = G_INV, "inv"
    (sx, sy), (ox, oy), ny, py = G["src"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN
    s = wire(svgpath(("M", sx, sy - R_SRC), ("V", ny), ("H", G["rin"][0]))) + wire(svgpath(("M", G["rin"][1], ny), ("H", ox)))
    s += wire(svgpath(("M", ox, py), ("H", G["n_x"]), ("V", G["gnd_p_y"])))
    s += wire(svgpath(("M", G["n_x"], ny), ("V", G["fb_y"]), ("H", G["rf"][0]))) + wire(svgpath(("M", G["rf"][1], G["fb_y"]), ("H", G["out_x"]), ("V", oy)))
    s += resistor(G["rin"][0], ny, G["rin"][1], ny, "R_in", "lv-inv-Rin", "b") + resistor(G["rf"][0], G["fb_y"], G["rf"][1], G["fb_y"], "R_f", "lv-inv-Rf", "a")
    s += oa_of(G, c) + vsrc(sx, sy, "v_s", "lv-inv-vs") + ground(sx, sy + R_SRC) + ground(G["n_x"], G["gnd_p_y"]) + dot(G["n_x"], ny)
    return s + out_of(G, c) + labels_of(G) + arrows_of(G), "i: v_s → R_in → n → R_f → output; a negative value flows against its arrow"

G_NINV = dict(src=(70, 320), oa=(300, 173), out_x=420, load_x=480,
              p_row=240, r1=(100, 180),  # the divider row (to p) and R_1 ends
              p_x=275,                   # column from the divider row up to the + input
              r2_x=210, r2_y1=320,       # R_2 from the divider row down to its ground
              gnd_n_x=130, rin=(150, 230), n_x=255,   # R_in from its ground to n (on the n row), n junction
              rin_loff=-24,              # R_in's label: moved left, clear of the n column at its widest (100 MΩ)
              fb_y=64, rf=(290, 370),
              labels=[(282, 140, "v_n", N_BLUE, "middle"), (268, 230, "v_p", N_BLUE, "end")],
              arrows=[(118, 270, 158, 270, "i_1", 110, 277, "end"), (180, 288, 180, 322, "i_1", 166, 316, "end"),
                      (212, 178, 168, 178, "i", 161, 185, "end"), (352, 92, 308, 92, "i", 294, 99, "end")])
def c_ninv():
    """C20 slide 4: v_s into + through the R_1–R_2 divider; R_in from n to ground, R_f from the output to n."""
    G, c = G_NINV, "ninv"
    (sx, sy), (ox, oy), ny, py, pr = G["src"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN, G["p_row"]
    s = vsrc(sx, sy, "v_s", "lv-ninv-vs") + ground(sx, sy + R_SRC) + wire(svgpath(("M", sx, sy - R_SRC), ("V", pr), ("H", G["r1"][0])))
    s += resistor(G["r1"][0], pr, G["r1"][1], pr, "R_1", "lv-ninv-R1", "a") + wire(svgpath(("M", G["r1"][1], pr), ("H", G["p_x"]), ("V", py), ("H", ox)))
    s += resistor(G["r2_x"], pr, G["r2_x"], G["r2_y1"], "R_2", "lv-ninv-R2", "r") + ground(G["r2_x"], G["r2_y1"]) + dot(G["r2_x"], pr)
    s += (ground(G["gnd_n_x"], ny) + wire(svgpath(("M", G["gnd_n_x"], ny), ("H", G["rin"][0]))) + resistor(G["rin"][0], ny, G["rin"][1], ny, "R_in", "lv-ninv-Rin", "a", G["rin_loff"])
          + wire(svgpath(("M", G["rin"][1], ny), ("H", ox))) + dot(G["n_x"], ny))
    s += wire(svgpath(("M", G["n_x"], ny), ("V", G["fb_y"]), ("H", G["rf"][0]))) + resistor(G["rf"][0], G["fb_y"], G["rf"][1], G["fb_y"], "R_f", "lv-ninv-Rf", "a")
    s += wire(svgpath(("M", G["rf"][1], G["fb_y"]), ("H", G["out_x"]), ("V", oy)))
    return s + place(G, c), "i_1: v_s → R_1 → p → R_2 → ground; i: output → R_f → n → R_in → ground; negative: against the arrow"

G_BUF = dict(src=(140, 262), oa=(240, 173), out_x=362, load_x=420,
             fb_y=96, n_x=215,          # the feedback wire: up from the output to fb_y, left to n_x, down to the n row
             labels=[(204, 140, "v_n", N_BLUE, "end"), (205, 186, "v_p", N_BLUE, "middle"), (290, 86, "v_n = v_o: a wire", N_INK, "middle")],
             arrows=[])
def c_buf():
    """C20's voltage follower: v_s into +, the output wired straight back to n."""
    G, c = G_BUF, "buf"
    (sx, sy), (ox, oy), ny, py = G["src"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN
    s = vsrc(sx, sy, "v_s", "lv-buf-vs") + ground(sx, sy + R_SRC) + wire(svgpath(("M", sx, sy - R_SRC), ("V", py), ("H", ox)))
    s += wire(svgpath(("M", G["out_x"], oy), ("V", G["fb_y"]), ("H", G["n_x"]), ("V", ny), ("H", ox)))
    return s + place(G, c), "R_f = 0 (a wire) and R_in removed; i_p = 0; a negative value flows against its arrow"

G_SUM = dict(oa=(300, 333), out_x=440, load_x=490,
             rows=[(90, "v_a", "va", "R_a", "Ra", "i_a"), (200, "v_b", "vb", "R_b", "Rb", "i_b"), (310, "v_c", "vc", "R_c", "Rc", "i_c")],
             src_x=80, src_dy=52,       # each source: at src_x, its centre src_dy below its row
             r=(140, 220), bus_x=260,   # each input resistor's ends; the n bus
             arr_x=(158, 202), arr_dy=31, arr_lbl=(210, 38),   # each input's current arrow: x ends, drop below its row; label x and drop
             gnd_p=(280, 380),          # + input ground
             fb_y=40, rf=(300, 380),
             labels=[(286, 296, "v_n", N_BLUE, "middle")],
             arrows=[(318, 68, 362, 68, "i_f", 370, 75, "start")])
def c_sum():
    """C20's summing amplifier: three sources through R_a, R_b, R_c into n, R_f to the output."""
    G, c = G_SUM, "sum"
    (ox, oy), py, bx, sx = G["oa"], G["oa"][1] + OA_PIN, G["bus_x"], G["src_x"]
    s = ""
    for y, vn_, vk, rn, rk, il in G["rows"]:
        cy = y + G["src_dy"]
        s += vsrc(sx, cy, vn_, "lv-sum-" + vk) + ground(sx, cy + R_SRC) + wire(svgpath(("M", sx, cy - R_SRC), ("V", y), ("H", G["r"][0])))
        s += resistor(G["r"][0], y, G["r"][1], y, rn, "lv-sum-" + rk, "a") + wire(svgpath(("M", G["r"][1], y), ("H", bx)))
        s += arrow(G["arr_x"][0], y + G["arr_dy"], G["arr_x"][1], y + G["arr_dy"], il, G["arr_lbl"][0], y + G["arr_lbl"][1], "start")
    y0, y1, y2 = (r[0] for r in G["rows"])
    s += wire(svgpath(("M", bx, y0), ("V", y2), ("H", ox))) + dot(bx, y1) + dot(bx, y2)
    s += oa_of(G, c) + wire(svgpath(("M", ox, py), ("H", G["gnd_p"][0]), ("V", G["gnd_p"][1]))) + ground(*G["gnd_p"])
    s += wire(svgpath(("M", bx, y0), ("V", G["fb_y"]), ("H", G["rf"][0]))) + resistor(G["rf"][0], G["fb_y"], G["rf"][1], G["fb_y"], "R_f", "lv-sum-Rf", "a") + dot(bx, y0)
    s += wire(svgpath(("M", G["rf"][1], G["fb_y"]), ("H", G["out_x"]), ("V", oy))) + arrows_of(G)
    return s + out_of(G, c) + labels_of(G), "i_a, i_b, i_c flow into n; i_f from n through R_f to the output; a negative value flows against its arrow"

G_DIFF = dict(oa=(310, 173), out_x=430, load_x=490,
              src_a=(60, 230), r1=(130, 210), n_x=250,          # v_a, R_1 ends on the n row, n junction
              src_b=(130, 300), p_row=240, r3=(160, 240), p_x=275, r4_y1=330,   # v_b, the R_3–R_4 row, column up to +, R_4 bottom
              fb_y=64, r2=(270, 350),
              labels=[(280, 140, "v_n", N_BLUE, "middle"), (294, 232, "v_p", N_BLUE, "middle")],
              arrows=[(148, 180, 192, 180, "i_1", 140, 187, "end"), (288, 92, 332, 92, "i_2", 346, 99, "start"), (178, 271, 222, 271, "i_3", 170, 278, "end")])
def c_diff():
    """C20 slide 5: v_a through R_1 into n with R_2 to the output; v_b through the R_3–R_4 divider into +."""
    G, c = G_DIFF, "diff"
    (ax_, ay), (bx_, by), (ox, oy), ny, py, pr = G["src_a"], G["src_b"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN, G["p_row"]
    s = vsrc(ax_, ay, "v_a", "lv-diff-va") + ground(ax_, ay + R_SRC) + wire(svgpath(("M", ax_, ay - R_SRC), ("V", ny), ("H", G["r1"][0])))
    s += resistor(G["r1"][0], ny, G["r1"][1], ny, "R_1", "lv-diff-R1", "a") + wire(svgpath(("M", G["r1"][1], ny), ("H", ox))) + dot(G["n_x"], ny)
    s += vsrc(bx_, by, "v_b", "lv-diff-vb") + ground(bx_, by + R_SRC) + wire(svgpath(("M", bx_, by - R_SRC), ("V", pr), ("H", G["r3"][0])))
    s += resistor(G["r3"][0], pr, G["r3"][1], pr, "R_3", "lv-diff-R3", "a") + wire(svgpath(("M", G["r3"][1], pr), ("H", G["p_x"]), ("V", py), ("H", ox))) + dot(G["p_x"], pr)
    s += resistor(G["p_x"], pr, G["p_x"], G["r4_y1"], "R_4", "lv-diff-R4", "r") + ground(G["p_x"], G["r4_y1"])
    s += oa_of(G, c) + wire(svgpath(("M", G["n_x"], ny), ("V", G["fb_y"]), ("H", G["r2"][0]))) + resistor(G["r2"][0], G["fb_y"], G["r2"][1], G["fb_y"], "R_2", "lv-diff-R2", "a")
    s += wire(svgpath(("M", G["r2"][1], G["fb_y"]), ("H", G["out_x"]), ("V", oy)))
    return s + out_of(G, c) + labels_of(G) + arrows_of(G), "i_1: v_a → R_1 → n; i_2 = i_1: n → R_2 → output; i_3: v_b → R_3 → p → R_4 → ground; negative: against the arrow"

G_INT = dict(src=(50, 312), oa=(240, 253), out_x=362, load_x=420,
             rin=(100, 180), n_x=215, gnd_p_y=306,   # R_in ends on the n row; n column (also down to the + ground)
             cap_y=40,                               # C row (from the n column to the output column)
             rf_y=145, rf=(240, 320),                # leak R_f row and ends
             labels=[(206, 220, "v_n", N_BLUE, "end"), (207, 294, "v_p", N_BLUE, "end")],
             arrows=[(118, 200, 162, 200, "i", 110, 207, "end"), (212, 12, 242, 12, "i_C", 204, 19, "end"), (258, 106, 300, 106, "i_f", 312, 113, "start")])
def c_int():
    """C20's integrator with a leak: v_s through R_in into n, C and R_f in parallel from n to the output."""
    G, c = G_INT, "int"
    (sx, sy), (ox, oy), ny, py, nx, xo = G["src"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN, G["n_x"], G["out_x"]
    s = wire(svgpath(("M", sx, sy - R_SRC), ("V", ny), ("H", G["rin"][0]))) + resistor(G["rin"][0], ny, G["rin"][1], ny, "R_in", "lv-int-Rin", "b") + wire(svgpath(("M", G["rin"][1], ny), ("H", ox)))
    s += wire(svgpath(("M", ox, py), ("H", nx), ("V", G["gnd_p_y"]))) + ground(nx, G["gnd_p_y"])
    s += wire(svgpath(("M", nx, ny), ("V", G["cap_y"]))) + capacitor(nx, G["cap_y"], xo, "C", "lv-int-C", "b") + wire(svgpath(("M", xo, G["cap_y"]), ("V", oy)))
    s += wire(svgpath(("M", nx, G["rf_y"]), ("H", G["rf"][0]))) + resistor(G["rf"][0], G["rf_y"], G["rf"][1], G["rf_y"], "R_f", "lv-int-Rf", "b") + wire(svgpath(("M", G["rf"][1], G["rf_y"]), ("H", xo)))
    s += dot(nx, ny) + dot(nx, G["rf_y"]) + dot(xo, G["rf_y"])
    s += oa_of(G, c) + vsrc(sx, sy, "v_s", "lv-int-vs") + ground(sx, sy + R_SRC)
    return s + out_of(G, c) + labels_of(G) + arrows_of(G), "i: v_s → R_in → n; i_C and i_f: n → output; v_C = v_n − v_o (+ at n); negative: against the arrow"

G_DIF = dict(src=(30, 232), oa=(310, 173), out_x=432, load_x=476,
             rs=(66, 130), cap=(165, 275), n_x=292,  # R_s ends, C ends, n junction (all on the n row)
             gnd_p=(285, 226),                       # + input ground
             fb_y=64, rf=(310, 390),
             labels=[(282, 138, "v_n", N_BLUE, "end"), (277, 214, "v_p", N_BLUE, "end"), (152, 134, "v_x", N_BLUE, "middle")],
             arrows=[(80, 114, 116, 114, "i", 72, 121, "end"), (328, 92, 372, 92, "i", 386, 99, "start")])
def c_dif():
    """C20's differentiator with R_s: v_s through R_s and C into n, R_f from n to the output."""
    G, c = G_DIF, "dif"
    (sx, sy), (ox, oy), ny, py = G["src"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN
    s = wire(svgpath(("M", sx, sy - R_SRC), ("V", ny), ("H", G["rs"][0]))) + resistor(G["rs"][0], ny, G["rs"][1], ny, "R_s", "lv-dif-Rs", "b") + wire(svgpath(("M", G["rs"][1], ny), ("H", G["cap"][0])))
    s += capacitor(G["cap"][0], ny, G["cap"][1], "C", "lv-dif-C", "b") + wire(svgpath(("M", G["cap"][1], ny), ("H", ox))) + dot(G["n_x"], ny)
    s += wire(svgpath(("M", ox, py), ("H", G["gnd_p"][0]), ("V", G["gnd_p"][1]))) + ground(*G["gnd_p"])
    s += wire(svgpath(("M", G["n_x"], ny), ("V", G["fb_y"]), ("H", G["rf"][0]))) + resistor(G["rf"][0], G["fb_y"], G["rf"][1], G["fb_y"], "R_f", "lv-dif-Rf", "a")
    s += wire(svgpath(("M", G["rf"][1], G["fb_y"]), ("H", G["out_x"]), ("V", oy)))
    s += oa_of(G, c) + vsrc(sx, sy, "v_s", "lv-dif-vs") + ground(sx, sy + R_SRC)
    return s + out_of(G, c) + labels_of(G) + arrows_of(G), "i: v_s → R_s → C → n → R_f → output; v_C = v_x − v_n; negative: against the arrow"

G_CMP = dict(oa=(240, 173), out_x=None, load_x=420,
             src_r=(80, 232), src_s=(170, 300),      # V_ref (to n) and v_s (to p)
             labels=[(204, 140, "v_n", N_BLUE, "end"), (207, 186, "v_p", N_BLUE, "end"), (282, 70, "no feedback: open loop", N_INK, "middle")],
             arrows=[])
def c_cmp():
    """Comparator: V_ref into n, v_s into +, no feedback."""
    G, c = G_CMP, "cmp"
    (rx, ry), (sx, sy), ox, ny, py = G["src_r"], G["src_s"], G["oa"][0], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN
    s = vsrc(rx, ry, "V_ref", "lv-cmp-vr") + ground(rx, ry + R_SRC) + wire(svgpath(("M", rx, ry - R_SRC), ("V", ny), ("H", ox)))
    s += vsrc(sx, sy, "v_s", "lv-cmp-vs") + ground(sx, sy + R_SRC) + wire(svgpath(("M", sx, sy - R_SRC), ("V", py), ("H", ox)))
    return s + place(G, c), "no feedback path: v_o goes to the + rail when v_p > v_n and to the − rail when v_p < v_n"

G_SCH = dict(oa=(240, 173), out_x=392, load_x=446,
             src_s=(50, 215), src_r=(90, 330),       # v_s (to n) and V_ref (through R_2 to p)
             p_row=270, r2=(110, 180), p_x=215,      # the R_2 row, R_2 ends, p junction (column up to +)
             fb_y=390, r1=(262, 342),                # feedback row under the circuit and R_1 ends
             labels=[(204, 140, "v_n", N_BLUE, "end"), (207, 186, "v_p", N_BLUE, "end")],
             arrows=[(324, 420, 280, 420, "i", 266, 427, "end")])
def c_sch():
    """Inverting Schmitt trigger: v_s into n; R_1 from the output and R_2 from V_ref set p."""
    G, c = G_SCH, "sch"
    (sx, sy), (rx, ry), (ox, oy), ny, py, pr, px = G["src_s"], G["src_r"], G["oa"], G["oa"][1] - OA_PIN, G["oa"][1] + OA_PIN, G["p_row"], G["p_x"]
    s = vsrc(sx, sy, "v_s", "lv-sch-vs") + ground(sx, sy + R_SRC) + wire(svgpath(("M", sx, sy - R_SRC), ("V", ny), ("H", ox)))
    s += vsrc(rx, ry, "V_ref", "lv-sch-vr") + ground(rx, ry + R_SRC) + wire(svgpath(("M", rx, ry - R_SRC), ("V", pr), ("H", G["r2"][0])))
    s += resistor(G["r2"][0], pr, G["r2"][1], pr, "R_2", "lv-sch-R2", "a") + wire(svgpath(("M", G["r2"][1], pr), ("H", px), ("V", py), ("H", ox))) + dot(px, pr)
    s += wire(svgpath(("M", px, pr), ("V", G["fb_y"]), ("H", G["r1"][0]))) + resistor(G["r1"][0], G["fb_y"], G["r1"][1], G["fb_y"], "R_1", "lv-sch-R1", "a")
    s += wire(svgpath(("M", G["r1"][1], G["fb_y"]), ("H", G["out_x"]), ("V", oy)))
    return s + place(G, c), "positive feedback: R_1 from the output to the + input; i: output → R_1 → p → R_2 → V_ref"

CIRCS = [("inv", "Inverting", c_inv), ("ninv", "Non-inverting", c_ninv), ("buf", "Follower", c_buf), ("sum", "Summing", c_sum),
         ("diff", "Difference", c_diff), ("int", "Integrator", c_int), ("dif", "Differentiator", c_dif), ("cmp", "Comparator", c_cmp),
         ("sch", "Schmitt", c_sch)]
NAMES = {"inv": "Inverting amplifier", "ninv": "Non-inverting amplifier", "buf": "Voltage follower", "sum": "Summing amplifier",
         "diff": "Difference amplifier", "int": "Integrator", "dif": "Differentiator", "cmp": "Comparator", "sch": "Schmitt trigger (inverting)"}
# each circuit's native frame (x0, y0, x1, y1), in its own units: the part of the drawing scaled into 0 … CKT_W
BOX = {"inv": (-98, 30, 545, 300), "ninv": (-77, 20, 600, 375), "buf": (-7, 60, 545, 320), "sum": (-67, 5, 600, 420), "diff": (-87, 30, 605, 360), "int": (-98, -16, 545, 380), "dif": (-117, 30, 615, 300), "cmp": (-66, 50, 545, 360), "sch": (-97, 110, 545, 445)}

def schematic(cid):
    """One circuit in its own <svg>: the circuit scaled into 0 … CKT_W, the dashed separator, the readout column
    (filled by the script) and the current-direction caption."""
    body, cap = dict((k, f) for k, _, f in CIRCS)[cid]()
    x0, y0, x1, y1 = BOX[cid]
    sc = min(CKT_W / float(x1 - x0), 1.0)
    h = max(int((y1 - y0) * sc) + FIG_PAD_H, FIG_MIN_H)
    tr = "translate(%g,%g) scale(%.4f)" % (-x0 * sc, FIG_TOP - y0 * sc, sc)
    s = '<g class="ckt" transform="%s">%s</g>' % (tr, body)
    s += '<line x1="%d" y1="%d" x2="%d" y2="%d" class="sep"/>' % (SEP_X, SEP_TOP, SEP_X, h - SEP_BOT)
    s += txt(RO_X, RO_Y0 - RO_HEAD_DY, "readouts (now)", "tl fink rohead")
    for k in range(RO_LINES):
        s += '<text x="%d" y="%d" class="tl ro fink"></text>' % (RO_X, RO_Y0 + RO_FIRST_DY + k * RO_DY)
    s += txt(CAP_X, h - CAP_DY, cap, "ts")
    return ('<svg viewBox="0 0 %d %d" role="img" class="sch" id="sch-%s" aria-label="%s schematic with live values"%s>\n%s</svg>\n'
            % (FIG_W, h, cid, NAMES[cid], "" if cid == "inv" else " hidden", s))

# ═══ CONTROLS (static markup; the script binds them by data-path) ═══
PARAMS = {"inv": [("Rin", "R_in"), ("Rf", "R_f")], "ninv": [("R1", "R_1"), ("R2", "R_2"), ("Rin", "R_in"), ("Rf", "R_f")], "buf": [],
          "sum": [("Ra", "R_a"), ("Rb", "R_b"), ("Rc", "R_c"), ("Rf", "R_f")], "diff": [("R1", "R_1"), ("R2", "R_2"), ("R3", "R_3"), ("R4", "R_4")],
          "int": [("Rin", "R_in"), ("C", "C"), ("Rf", "R_f (leak)")], "dif": [("Rs", "R_s"), ("C", "C"), ("Rf", "R_f")], "cmp": [], "sch": [("R1", "R_1"), ("R2", "R_2")]}
SRCS = {"inv": [("vs", "v_s")], "ninv": [("vs", "v_s")], "buf": [("vs", "v_s")], "sum": [("va", "v_a"), ("vb", "v_b"), ("vc", "v_c")],
        "diff": [("va", "v_a"), ("vb", "v_b")], "int": [("vs", "v_s")], "dif": [("vs", "v_s")], "cmp": [("vs", "v_s"), ("vr", "V_ref")], "sch": [("vs", "v_s"), ("vr", "V_ref")]}
SPOKEN = {"R_in": "R in", "R_f": "R f", "R_f (leak)": "R f, the leak resistor", "R_a": "R a", "R_b": "R b", "R_c": "R c", "R_1": "R 1", "R_2": "R 2",
          "R_3": "R 3", "R_4": "R 4", "R_s": "R s", "C": "C", "v_s": "v s", "v_a": "v a", "v_b": "v b", "v_c": "v c", "V_ref": "V ref", "R_L": "R L", "V_CC": "V C C"}

def slider(cid, name, path, kind, label, reset=False, spoken=None, role=None):
    """A labelled slider row: name, live value (output), range input with an accessible name (spoken, in full).
    No min/max/step here: lab.js sets them at start-up from the constants its import validator uses (data-kind for
    the list sliders, data-role for the value sliders)."""
    sid = "ctl-%s-%s" % (cid, name)
    return ('<label class="sl" for="%s"><span>%s</span><output id="%s-o" for="%s">…</output>'
            '<input type="range" id="%s" data-path="%s" data-kind="%s"%s%s aria-label="%s"></label>\n'
            % (sid, H(label), sid, sid, sid, path, kind, ' data-role="%s"' % role if role else "", ' data-reset="1"' if reset else "",
               spoken or SPOKEN.get(label, label)))

def controls():
    """The side panel: circuit-specific components and sources, the op-amp model and the run controls."""
    out = '<div class="side" id="ctls">\n<h3>Controls</h3>\n'
    out += ('<div class="runrow"><button id="runbtn" class="pri">❚❚ Pause</button>'
            '<button id="resetbtn" class="rs">↺ Reset</button>'
            '<label class="inl">Speed <select id="speed" aria-label="scroll speed">' + "".join(
                '<option value="%g"%s>%s×</option>' % (v, " selected" if v == SPEED0 else "", SPEED_GLYPH.get(v, "%g" % v)) for v in SPEEDS)
            + '</select></label></div>\n'
            '<p class="ctlnote" id="ctlnote" role="status"></p>\n')
    for cid, _, _ in CIRCS:
        out += '<div data-for="%s"%s>\n' % (cid, "" if cid == "inv" else " hidden")
        for k, lab in PARAMS[cid]:
            kind = "C" if k == "C" else "R"
            out += slider(cid, k, "p." + k, kind, lab, reset=(kind == "C"))
        for sk, lab in SRCS[cid]:
            waves = [(w, WAVE_WORDS[w]) for w in WAVES if not (w == "dc" and cid in NO_DC_CIRCS)]
            opts = "".join('<option value="%s">%s</option>' % w for w in waves)
            out += ('<div class="srcbox"><label class="wsel"><span class="sname">%s</span> <select data-src="%s" aria-label="%s waveform">%s</select></label>\n'
                    % (H(lab), sk, SPOKEN[lab], opts))
            if cid != "int":
                out += '<div data-src="%s" data-wave="dc">%s</div>' % (sk, slider(cid, sk + "-lvl", "s.%s.amp" % sk, "V", "level", spoken=SPOKEN[lab] + " DC level", role="level"))
            out += '<div data-src="%s" data-wave="ac">%s%s%s</div>' % (sk,
                slider(cid, sk + "-amp", "s.%s.amp" % sk, "V", "peak", spoken=SPOKEN[lab] + " peak", role="peak"),
                slider(cid, sk + "-f", "s.%s.f" % sk, "F", "f", reset=True, spoken=SPOKEN[lab] + " frequency"),
                "" if cid == "int" else slider(cid, sk + "-off", "s.%s.off" % sk, "V", "offset", spoken=SPOKEN[lab] + " offset", role="offset"))
            out += '<div data-src="%s" data-wave="pulse">%s</div></div>\n' % (sk, slider(cid, sk + "-duty", "s.%s.duty" % sk, "D", "duty", spoken=SPOKEN[lab] + " pulse duty cycle", role="duty"))
        out += slider(cid, "vcc", "c.vcc", "VCC", "V_CC", role="vcc")
        out += slider(cid, "RL", "c.RL", "R", "R_L")
        out += "</div>\n"
    out += ('<fieldset class="mode"><legend>Op-amp model</legend><label><input type="radio" name="mode" value="ideal" checked> Ideal</label>'
            '<label><input type="radio" name="mode" value="real"> Real (one pole)</label></fieldset>\n'
            '<div id="realbox" hidden><label class="inl">Part <select id="preset" aria-label="op-amp part preset">'
            + "".join('<option value="%s">%s</option>' % (k, k) for k in PRESETS) +
            '<option value="custom">custom</option></select></label>\n')
    out += slider("oa", "aol", "oa.aol", "A", "A", reset=True) + slider("oa", "gbw", "oa.gbw", "GBW", "GBW", reset=True)
    out += slider("oa", "sr", "oa.sr", "SR", "SR", reset=True) + slider("oa", "ilim", "oa.ilim", "ILIM", "I_lim", reset=True)
    out += '</div>\n<p class="ts2" id="modeltxt"></p>\n</div>\n'
    return out

# ═══ PAGE SECTIONS ═══
BEYOND = {
    "int": "Beyond C20: R<sub>f</sub>, the leak, is not in C20’s integrator. Without it, any DC in v<sub>s</sub> or charge left from the start would ramp v<sub>o</sub> into a rail; R<sub>f</sub> lets C forget it over about R<sub>f</sub>C.",
    "dif": "Beyond C20: R<sub>s</sub> is not in C20’s differentiator. It caps the gain at high frequency at R<sub>f</sub>/R<sub>s</sub>, so fast edges and noise are not multiplied without limit, and it rounds each corner over about R<sub>s</sub>C.",
    "cmp": "Beyond C20: C20’s rules assume negative feedback. With none, v<sub>o</sub> goes to a rail, V<sub>sat</sub>: ±V<sub>CC</sub> in the ideal model, ±(V<sub>CC</sub> − %s) in Real mode." % HR,
    "sch": "Beyond C20: positive feedback. v<sub>o</sub> sits at ±V<sub>sat</sub> and flips when v<sub>s</sub> rises above V<sub>T+</sub> or falls below V<sub>T−</sub>; the hysteresis V<sub>T+</sub> − V<sub>T−</sub> is why noise smaller than it cannot make the output chatter.",
}
def sec_lab():
    """The lab section: the experiment strip, circuit chips, the nine schematics, status line, key, equations and the controls."""
    chips = "".join('<button type="button" data-c="%s" aria-pressed="%s">%s</button>' % (cid, "true" if cid == "inv" else "false", tab) for cid, tab, _ in CIRCS)
    out = '<section id="lab">\n<p class="kicker">Lab</p>\n<h2>Nine op-amp circuits, drawn as in C20, with live values</h2>\n'
    out += ('<div class="xstrip" id="expstrip" hidden><div class="xshead"><b id="xstitle"></b><button type="button" id="xsclose">Hide</button></div>'
            '<div id="xsbody"></div></div>\n')
    out += '<div class="labgrid">\n<div>\n'
    out += '<div class="chips" id="circs" role="group" aria-label="Circuit"><span class="w">Circuit:</span>%s</div>\n' % chips
    out += '<div class="fig">\n' + "".join(schematic(cid) for cid, _, _ in CIRCS) + '<p class="stline" id="stline" aria-live="off"></p><p class="sr" id="stlive" role="status"></p><p class="ctlnote q-w" id="heldlab" hidden></p><p class="ctlnote q-w" id="steplab" hidden></p></div>\n'
    out += ('<div class="key"><span class="k k-blue">voltage</span><span class="k k-pur">current</span><span class="k k-in">power</span>'
            '<span class="k k-lin">linear (status)</span><span class="k k-out">clipped or limited: warning</span></div>\n'
            '<p class="ts2">i<sub>o</sub>: the current out of the op-amp’s output pin; i<sub>L</sub>: down through R<sub>L</sub>.</p>\n')
    out += "".join('<p class="ts2 beyond" data-for="%s" hidden>%s</p>\n' % (k, v) for k, v in BEYOND.items())
    out += '<div class="live" id="liveeq" aria-live="off"></div>\n</div>\n'
    out += controls() + "</div>\n</section>\n"
    return out

VDIV = [(v, "%g mV" % (v * MV_PER_V) if v < MV_BELOW else "%g V" % v) for v in VDIV_LIST]   # (value, label) of each V/div stop
def sec_scope():
    """The scope section: run and display controls, the rolling scope, the transfer plot and the readout boxes."""
    box = lambda i, lab, sub: ('<div class="bx"><div class="bxl" id="bxl-%s">%s</div><output class="bxv" id="bx-%s">—</output><div class="bxs" id="bxs-%s">%s</div></div>'
                               % (i, lab, i, i, sub))
    out = '<section id="scope">\n<p class="kicker">Scope</p>\n<h2>Live scope and transfer plot</h2>\n'
    out += ('<div class="runrow"><button id="runbtn2" class="pri">❚❚ Pause</button>'
            '<label class="inl">V/div <select id="vdiv" aria-label="scope volts per division"><option value="auto">auto</option>'
            + "".join('<option value="%g">%s</option>' % v for v in VDIV) + '</select></label>'
            '<label class="inl"><input type="checkbox" id="shownp"><span>show v<sub>p</sub> and v<sub>n</sub> (v<sub>n</sub> dashed)</span></label>'
            '<label class="inl" id="vdwrap"><input type="checkbox" id="showvd"><span>show v<sub>p</sub> − v<sub>n</sub> (right axis)</span></label></div>\n')
    out += '<div class="ctlnote q-w alias" id="alias" role="note" hidden></div>\n<div class="scopegrid">\n'
    out += ('<div><div class="fig"><canvas id="scopecv" role="img" aria-label="Rolling oscilloscope: the sources and v sub o against time, with the rails dashed"></canvas>'
            '<div class="legend" id="legend"></div></div>'
            '<p class="ts2">Rolling display of the last ' + NUMBER_WORDS[CYCLES] + ' periods of the slowest source (' + ("%g ms" % (DC_WINDOW_T * MS_PER_S)) + ' when every source is DC), scrolled slower than real time so it can be read. '
            'A sawtooth rises from −peak to +peak over each period and drops back at once; a pulse sits at +peak for its duty cycle and at −peak for the rest of the period (50 % is the square wave); the offset is added to both. '
            'Dashed orange: the rails the model uses; when they are off the chosen scale the plot says so. Wider traces are drawn first, so traces that lie on each other show as nested stripes; a dashed trace gets a background-coloured edge so it stays visible on top of another. v<sub>o</sub> is a second blue, deeper than v<sub>s</sub> in the light theme and paler in the dark one, and thinner than v<sub>s</sub>. '
            '<span id="slow" class="q-w" hidden>This circuit needs more steps than one frame allows (its step is <span id="slowwhy"></span>), so the scroll runs about <span id="slowf">1</span>× slower than the speed setting. '
            'Slowing the scroll keeps the step, so it changes no value.</span></p></div>\n')
    out += ('<div id="xywrap"><div class="fig"><canvas id="xy" role="img" aria-label="Transfer plot: v sub o against the input, with the model transfer curve dashed"></canvas></div>'
            '<p class="ts2">v<sub>o</sub> against v<sub>s</sub>. Dashed grey: the model’s DC transfer curve '
            '(the gain line clipped at the rails, or the comparator and Schmitt steps); solid, in v<sub>o</sub>’s blue from the scope: the run; the dot is the point now.</p></div>\n</div>\n')
    out += '<p class="ctlnote q-w" id="heldbox" hidden></p><div class="boxes">' + box("vs", "v<sub>s</sub> range in the window", "max to min") + box("vo", "v<sub>o</sub> range in the window", "")
    out += box("g", "gain v<sub>o</sub>/v<sub>s</sub>", "") + box("fc", "closed-loop f<sub>−3dB</sub>", "") + box("pl", "average p absorbed by R<sub>L</sub>", "v<sub>o</sub>²/R<sub>L</sub> over the window")
    out += box("st", "status", "now") + "</div>\n</section>\n"
    return out

# Experiments: setup, predict, "what you should see". The setups are written from lab.js EXPS (exp_fields: {Rin},
# {vs_amp}, {vcc}, {part}, {mode}, ...); numbers marked {key} in "what you should see" come from EXP_NUMBERS (below,
# next to page()); tests/check_opamp.py recomputes every number in this text independently.
BEYOND_TAG = '<a class="beyondtag" href="#real">Beyond C20: uses Real mode</a>'
EXP_TEXT = [
    (1, "Inverting", "Gain is a resistor ratio",
     "R<sub>in</sub> = {Rin}, R<sub>f</sub> = {Rf}, a {vs_amp} {vs_wave} at {vs_f}, {mode}, ±{vcc}. Predict the range of v<sub>o</sub>. Then raise R<sub>f</sub>: at what R<sub>f</sub> does the output reach the rails?",
     "Gain −{e1_g}: v<sub>o</sub> runs from −{e1_vo} to {e1_vo}, upside down. The output reaches ±{vcc} when the gain is −{e1_gc}, at R<sub>f</sub> = {e1_Rfc}; above that the tops flatten on the dashed rails, the status line turns orange (clipped) and the measured gain falls below the ideal one."),
    (2, "Inverting · Real {part}", "Gain-bandwidth product",
     "Gain −{Rf_Rin} (R<sub>in</sub> = {Rin}, R<sub>f</sub> = {Rf}), a {vs_amp} {vs_wave} at {vs_f}, {mode}, ±{vcc}. Predict f<sub>−3dB</sub> and the peak of v<sub>o</sub>.",
     "β = {e2_b}, so f<sub>−3dB</sub> = (1 + Aβ)·GBW/A = {e2_f3}. At {vs_f} the gain is {e2_g0}/√(1 + ({e2_fr})²) = {e2_gf}, so v<sub>o</sub> peaks near {e2_pk}, not {e2_pk0}, and the measured gain reads −{e2_gm} against the ideal −{e2_gi}. At {e2_fn} it falls to about {e2_pkn} (close to 0.707 × {e2_pk0}). Pick the TL071 ({TL071_gbw}): f<sub>−3dB</sub> = {e2_f3t} and the {vs_f} peak recovers to about {e2_pkt}."),
    (3, "Follower · Real {part}", "Slew-rate limiting",
     "A ±{vs_amp} {vs_wave} at {vs_f} into the follower, {mode} (SR = {SR}), ±{vcc}. Predict how long each edge takes. Then try a {e3_sa} sine at {e3_sf}.",
     "Each {e3_edge} edge is a straight ramp of {e3_edge} ÷ {SR} = {e3_t}, and the status says slew-limited. The sine’s steepest slope is 2π × {e3_sf} × {e3_sa} = {e3_slope}, more than SR, so v<sub>o</sub> becomes a triangle of only about SR/4f = {e3_tri} peak. The OPA2134 ({OPA2134_sr}) follows both cleanly."),
    (4, "Non-inverting · {part}", "Where does v<sub>n</sub> sit?",
     "C20 slide 4’s circuit and values: R<sub>1</sub> = {R1}, R<sub>2</sub> = {R2}, R<sub>in</sub> = {Rin}, R<sub>f</sub> = {Rf}, with v<sub>s</sub> a {vs_amp} {vs_wave} at {vs_f} instead of {vs_amp} DC, {mode}, ±{vcc}. Tick “show v<sub>p</sub> and v<sub>n</sub>” above the scope. Predict the v<sub>n</sub> trace.",
     "The divider gives v<sub>p</sub> = ⅔ v<sub>s</sub>, a 2 V peak, and v<sub>o</sub> = 3 v<sub>p</sub> runs from −6 V to 6 V. The dashed v<sub>n</sub> trace (dashes with a background-coloured edge) lies on the wider v<sub>p</sub> trace, not on v<sub>s</sub>, although v<sub>n</sub> is wired only to the R<sub>in</sub>–R<sub>f</sub> divider: that is negative feedback. The Load also picks the 741 for Real mode: switch to Real and tick “show v<sub>p</sub> − v<sub>n</sub>”. It is about 6 mV near each zero crossing of v<sub>o</sub>, where v<sub>o</sub> changes fastest (2π × 1 kHz × 6 V ÷ (2π × 1 MHz) = 6 mV, from the 741’s 1 MHz GBW), and only tens of µV near a peak (6 V ÷ 2 × 10<sup>5</sup> = 30 µV)."),
    (5, "Summing", "Mixing three signals",
     "v<sub>a</sub> = {va_amp} {va_wave} at {va_f}, v<sub>b</sub> = {vb_amp} {vb_wave} at {vb_f}, v<sub>c</sub> = {vc_amp} DC, every resistor {Rf}, {mode}, ±{vcc}. Predict the range of v<sub>o</sub>.",
     "v<sub>o</sub> = −(v<sub>a</sub> + v<sub>b</sub> + v<sub>c</sub>). The two sines never peak together (the largest value of sin x + ½ sin 2x is 1.30), so v<sub>o</sub> runs from −1.80 V to 0.799 V. Set R<sub>b</sub> = 5 kΩ: only v<sub>b</sub>’s weight doubles and the range becomes −2.26 V to 1.26 V. The other inputs do not notice: n is held at 0 V."),
    (6, "Difference", "Common mode cancels",
     "R<sub>2</sub>/R<sub>1</sub> = R<sub>4</sub>/R<sub>3</sub> = {R2_R1} (R<sub>1</sub> = {R1}, R<sub>2</sub> = {R2}, R<sub>3</sub> = {R3}, R<sub>4</sub> = {R4}). v<sub>a</sub> = {va_amp} {va_wave} at {va_f}; v<sub>b</sub> = the same {vb_wave} with a {vb_off} offset. {Mode}, ±{vcc}. Predict v<sub>o</sub>.",
     "The shared sine cancels: v<sub>o</sub> = 2(v<sub>b</sub> − v<sub>a</sub>) = 1 V, flat. Set R<sub>4</sub> = 22 kΩ: the + path gain becomes 22/32 × 3 = 2.06, a 0.0625 V sine leaks through and v<sub>o</sub> runs from 0.969 V to 1.09 V. The equations say “not balanced”."),
    (7, "Integrator", "Square in, triangle out",
     "R<sub>in</sub> = {Rin}, C = {C} (R<sub>in</sub>C = {RinC}), a ±{vs_amp} {vs_wave} at {vs_f}, leak R<sub>f</sub> = {Rf}, {mode}, ±{vcc}. Predict the swing of v<sub>o</sub>.",
     "v<sub>o</sub> ramps at 1 V/ms (1 V ÷ 1 ms) for 0.5 ms each way: a 0.5 V peak-to-peak triangle. It starts between 0 and −0.5 V (C began uncharged), and the R<sub>f</sub>C = 100 ms leak slowly centres it on 0 V. A smaller R<sub>f</sub> centres it faster."),
    (8, "Differentiator", "Triangle in, square out, and why R<sub>s</sub> is there",
     "A ±{vs_amp} {vs_wave} at {vs_f}, C = {C}, R<sub>f</sub> = {Rf}, R<sub>s</sub> = {Rs}, {mode}, ±{vcc}. Predict v<sub>o</sub>. Then set R<sub>s</sub> = 100 Ω, and then switch to Real TL071.",
     "dv<sub>s</sub>/dt = ±4 V/ms, so v<sub>o</sub> = ∓R<sub>f</sub>C × 4 V/ms = ∓4 V, a square. With R<sub>s</sub> = 1 kΩ each corner is rounded over R<sub>s</sub>C = 0.1 ms and the flat tops reach 3.95 V (4 V × tanh 2.5). With R<sub>s</sub> = 100 Ω the corners sharpen and the tops reach 4.00 V. "
     "Real TL071 with R<sub>s</sub> = 100 Ω: after each corner v<sub>o</sub> makes one overshoot, to about {peak} V, and one dip, to about {dip} V, then settles: no sustained ringing. "
     "Why: at high frequency C is a short, so the feedback divider is R<sub>s</sub> and R<sub>f</sub>: β = R<sub>s</sub>/(R<sub>s</sub> + R<sub>f</sub>) = 1/101, a noise gain of 101. "
     "The loop gain Aβ then falls to 1 at about {fx100} kHz, close to the R<sub>s</sub>C corner at 15.9 kHz, where the capacitor’s phase is not yet all gone: a phase margin of about {pm100}°, enough for one overshoot. "
     "With R<sub>s</sub> = 1 kΩ the crossover is about {fx1k} kHz, far above its 1.59 kHz corner, and the phase margin is about {pm1k}°: no overshoot. Switch back to the ideal model and the overshoot disappears at both values of R<sub>s</sub>, because the ideal op-amp has no bandwidth limit."),
    (9, "Schmitt trigger", "Hysteresis",
     "R<sub>1</sub> = {R1}, R<sub>2</sub> = {R2}, V<sub>ref</sub> = {vr_amp}, {vs_an} {vs_amp} {vs_wave} at {vs_f}, {mode}, ±{vcc}. Predict where v<sub>o</sub> switches. Then set V<sub>ref</sub> = {e9_vref}.",
     "V<sub>T±</sub> = ±{vcc} × {e9_r} = ±{e9_vt}: v<sub>o</sub> drops to −{vcc} as v<sub>s</sub> rises through {e9_vt} and returns to +{vcc} as it falls through −{e9_vt}. The transfer plot draws the loop. With V<sub>ref</sub> = {e9_vref} the thresholds move to {e9_vref} × {e9_rr} ± {e9_vt} = {e9_hi} and {e9_lo}."),
    (10, "Comparator · Real {part}", "A {part} is a slow comparator",
     "V<sub>ref</sub> = {vr_amp}, a {vs_amp} {vs_wave} at {vs_f}, {mode}, ±{vcc}. Predict the edge time. Then raise f to {e10_f2}.",
     "The Real swing is ±({vcc_v} − {hr}) V = ±{vsat10} V, so each edge slews {edge10} V at {SR}: {tedge10} µs. At {vs_f} a half-period is {e10_h1}, so v<sub>o</sub> reaches both rails. At {e10_f2} a half-period is only {e10_h2}: v<sub>o</sub> swings about {swing} V peak to peak, a little under SR × {e10_h2} = {e10_sw}, a triangle that never settles at a rail. "
     "Read the swing, not the level: the triangle stays where the output happened to be when it started, and the v<sub>o</sub> box says so. Comparator chips (LM311, LM339) are built for this speed."),
]
BEYOND_EXPS = {2, 3, 8, 10}
AN_NUMBER = r"8|1[18](?![0-9])"   # numbers said with a vowel first (8, 80, 11, 18, ...) take "an"
def wave_word(w):
    """A source's waveform as the cards write it (lab.js WAVE_WORDS); the build stops on a waveform with no name."""
    assert w in WAVE_WORDS, "lab.js WAVE_WORDS has no name for the waveform %r" % w
    return WAVE_WORDS[w]
def vtext(v):
    """A voltage as the cards write it (0 V when it is zero)."""
    return si(v, "V") if v else "0 V"
signed = lambda txt: txt.replace("-", MINUS, 1) if txt.startswith("-") else txt   # a negative value with the page's minus sign
def see_fields(n, e):
    """The numbers Experiment n's "what you should see" text is written from, worked out from EXPS[n], PRESETS and the
    suggested follow-up changes above, so the answers follow any edit to a setup. The build stops (assert) where the
    text's words would no longer be true: a rail reached, a sine faster than SR, an edge shorter than a half-period."""
    if n not in (1, 2, 3, 9, 10): return {}
    p, vs, vcc = e["p"], e["s"]["vs"], e["vcc"]
    oa = PRESETS[e.get("oa", DEF_PART)]
    kohm = lambda r: "%g" % (r / OHM_PER_KOHM)
    if n == 1:
        g = p["Rf"] / p["Rin"]; gc = vcc / vs["amp"]
        assert g * vs["amp"] < vcc, "Experiment 1 is written as linear at its setup"
        return {"e1_g": "%g" % g, "e1_vo": si(g * vs["amp"], "V"), "e1_gc": "%g" % gc, "e1_Rfc": si(gc * p["Rin"], "Ω")}
    if n == 2:
        A, beta, g0 = oa["aol"], p["Rin"] / (p["Rin"] + p["Rf"]), p["Rf"] / p["Rin"]
        f3 = (1 + A * beta) * oa["gbw"] / A
        gf = g0 / math.sqrt(1 + (vs["f"] / f3) ** 2)
        fn = max(x for x in F_STOPS if x <= f3)                      # the slider stop just below f−3dB
        tl = PRESETS["TL071"]; f3t = (1 + tl["aol"] * beta) * tl["gbw"] / tl["aol"]
        assert vs["f"] < f3 < f3t, "Experiment 2 is written with its frequency below f−3dB"
        return {"e2_b": "%s/%s" % (kohm(p["Rin"]), kohm(p["Rin"] + p["Rf"])), "e2_f3": si(f3, "Hz"), "e2_g0": "%g" % g0,
                "e2_fr": "%.3g/%.3g" % (vs["f"] / HZ_PER_KHZ, f3 / HZ_PER_KHZ), "e2_gf": "%.3g" % gf, "e2_pk": si(vs["amp"] * gf, "V"),
                "e2_pk0": si(vs["amp"] * g0, "V"), "e2_gm": "%.1f" % gf, "e2_gi": "%.1f" % g0, "e2_fn": si(fn, "Hz"),
                "e2_pkn": si(vs["amp"] * g0 / math.sqrt(1 + (fn / f3) ** 2), "V"), "e2_f3t": si(f3t, "Hz"),
                "e2_pkt": si(vs["amp"] * g0 / math.sqrt(1 + (vs["f"] / f3t) ** 2), "V")}
    if n == 3:
        sr = oa["sr"]; edge = 2 * vs["amp"]; slope = 2 * math.pi * EXP3_SINE_F * EXP3_SINE_AMP
        assert edge < 2 * vcc and slope > sr and 1 / (4 * vs["f"]) > edge / sr, "Experiment 3's text no longer holds for its setup"
        return {"e3_edge": si(edge, "V"), "e3_t": si(edge / sr, "s"), "e3_sf": si(EXP3_SINE_F, "Hz"), "e3_sa": si(EXP3_SINE_AMP, "V"),
                "e3_slope": "%.3g" % (slope / VS_PER_VUS) + NBSP + "V/" + WJ + "µs", "e3_tri": si(sr / (4 * EXP3_SINE_F), "V")}
    if n == 9:
        r1, r2 = p["R1"], p["R2"]; vt = vcc * r2 / (r1 + r2); mid = EXP9_VREF * r1 / (r1 + r2)
        assert vs["amp"] > vt + abs(mid), "Experiment 9's source must cross both thresholds"
        return {"e9_r": "%s/%s" % (kohm(r2), kohm(r1 + r2)), "e9_rr": "%s/%s" % (kohm(r1), kohm(r1 + r2)), "e9_vt": si(vt, "V"),
                "e9_vref": si(EXP9_VREF, "V"), "e9_hi": signed(si(mid + vt, "V")), "e9_lo": signed(si(mid - vt, "V"))}
    sr = oa["sr"]; tedge = 2 * (vcc - VSAT_HEADROOM) / sr; h1, h2 = 1 / (2 * vs["f"]), 1 / (2 * EXP10_F2)   # n == 10
    assert h1 > tedge > h2, "Experiment 10 is written with the rails reached at its setup and not at the follow-up frequency"
    return {"e10_h1": si(h1, "s"), "e10_f2": si(EXP10_F2, "Hz"), "e10_h2": si(h2, "s"), "e10_sw": si(sr * h2, "V")}
def exp_fields(n):
    """The values Experiment n's card is written from, all from lab.js EXPS[n] and PRESETS: each part value by its
    key ({Rin}, {C}), each source's peak, frequency, offset and waveform ({vs_amp}, {vs_f}, {vs_off}, {vs_wave},
    {vs_an}: its article), the supply ({vcc}, {vcc_v}), the part and model ({part}, {mode}, {Mode}, {SR}), the
    resistor ratios and time constant the setups name ({Rf_Rin}, {R2_R1}, {RinC}) and each preset's GBW and SR
    ({TL071_gbw}, {OPA2134_sr})."""
    e = EXPS[n]; part = e.get("oa", DEF_PART); p = e["p"]
    mode = "Real " + part if e["mode"] == "real" else "ideal"
    out = {"vcc": si(e["vcc"], "V"), "vcc_v": "%g" % e["vcc"], "part": part, "mode": mode, "Mode": mode[0].upper() + mode[1:],
           "SR": "%g" % (PRESETS[part]["sr"] / VS_PER_VUS) + NBSP + "V/" + WJ + "µs"}
    for k, v in p.items(): out[k] = si(v, "F" if k == "C" else "Ω")
    for k, src in e["s"].items():
        out.update({k + "_amp": vtext(src["amp"]), k + "_f": si(src["f"], "Hz"), k + "_off": vtext(src["off"]), k + "_wave": wave_word(src["wave"])})
        out[k + "_an"] = "an" if re.match(AN_NUMBER, out[k + "_amp"]) else "a"
    if "Rin" in p and "Rf" in p: out["Rf_Rin"] = "%g" % (p["Rf"] / p["Rin"])
    if "R2" in p and "R1" in p: out["R2_R1"] = "%g" % (p["R2"] / p["R1"])
    if e["circ"] == "diff": assert p["R2"] / p["R1"] == p["R4"] / p["R3"], "Experiment %d is written as balanced" % n
    if "Rin" in p and "C" in p: out["RinC"] = si(p["Rin"] * p["C"], "s")
    for k, v in PRESETS.items(): out.update({k + "_gbw": si(v["gbw"], "Hz"), k + "_sr": "%g" % (v["sr"] / VS_PER_VUS) + NBSP + "V/" + WJ + "µs"})
    out.update(see_fields(n, e))
    return out
def sec_experiments(nums):
    """The experiments section: the worksheet fields and the ten cards (setup, prediction box, Load, what you should see)."""
    out = '<section id="experiments">\n<p class="kicker">Experiments</p>\n<h2>Ten experiments: predict, then load and check</h2>\n'
    out += ('<p>Write your prediction in each box before you press Load. The answers stay in this browser (under this lab’s own key) and '
            '<b>Export worksheet</b> saves them, with your name, as a text file to hand in. Load shows the experiment above the lab, so you can read it while you work.</p>\n'
            '<div class="ws"><label>Name <input type="text" data-k="name" maxlength="%d" aria-label="your name"></label>'
            '<label>Section <input type="text" data-k="section" maxlength="%d" aria-label="your section"></label>'
            '<label>Date <input type="date" data-k="date" aria-label="date" min="%s" max="%s"></label>'
            '<button type="button" id="wsexp">Export worksheet</button></div>\n<p class="ionote" id="wsnote" role="status"></p>\n<div class="sumgrid">\n') % ((NAME_MAX, SECTION_MAX) + DATE_LIMITS)
    for n, tag, title, body, see in EXP_TEXT:
        fields = exp_fields(n)
        tag, title, body, see = tag.format_map(fields), title.format_map(fields), body.format_map(fields), see.format_map(dict(fields, **nums))
        out += ('<div class="xp" data-n="%d"><p class="kicker">Experiment %d · %s</p><b>%s</b>%s<p class="xtext">%s</p>'
                '<label class="pred">Your prediction<textarea data-k="e%d" rows="2" maxlength="%d" aria-label="your prediction for experiment %d"></textarea></label>'
                '<button type="button" class="pri" data-exp="%d">Load the setup</button>'
                '<details><summary>What you should see</summary><p>%s</p></details></div>\n') % (
                n, n, tag, title, (" " + BEYOND_TAG) if n in BEYOND_EXPS else "", body, n, WS_MAX_CHARS, n, n, see)
    out += "</div>\n</section>\n"
    return out

# Example values the Real-mode worked numbers start from (the page's own; every other number is computed)
EX_STEP_V = 20           # V, an output step for the slew-rate example
EX_PEAK_V = 10           # V, a sine peak for the slew-rate example
EX_RL = 100              # Ω, a small load for the current-limit example
EX_DC_VO = 6             # V, a DC output for the v_p − v_n example (Experiment 4's peak)
DB_PER_DECADE = 20       # dB per decade of a voltage ratio (20 log10)
OHM_PER_KOHM = 1e3       # the feedback ratio is written in kΩ, as the resistor values are
SI_PREFIXES = [(1e9, "G"), (1e6, "M"), (1e3, "k"), (1.0, ""), (1e-3, "m"), (1e-6, "µ"), (1e-9, "n")]
def si(v, unit):
    """A value to three significant figures with an SI prefix, as the page writes it: the largest prefix that keeps
    the number at 1 or more, except that V, A and W go down to SMALL_UNIT_FLOOR of a prefix first, as lab.js does
    (90.9 kHz, 100 kΩ, 40 µs; 0.438 V, 21.9 mV)."""
    floor = SMALL_UNIT_FLOOR if unit in ("V", "A", "W") else 1
    for f, pre in SI_PREFIXES:
        if abs(v) / f >= floor: return "%.3g %s%s" % (v / f, pre, unit)
    return "%.3g %s" % (v, unit)
def sec_real():
    """What Real mode adds beyond C20's ideal op-amp, one worked number each, computed from lab.js's preset for
    Experiment 2's part and Experiment 2's setup."""
    oa, e2 = PRESETS[EXP2_PART], EXP2
    A, gbw, sr, ilim = oa["aol"], oa["gbw"], oa["sr"], oa["ilim"]
    fp = gbw / A                                           # Hz, the open-loop pole
    a_f = gbw / e2["f"]                                    # |A| at Experiment 2's frequency (above the pole)
    beta = e2["Rin"] / (e2["Rin"] + e2["Rf"]); gain = e2["Rf"] / e2["Rin"]
    f3 = (1 + A * beta) * gbw / A                          # Hz, closed-loop f−3dB
    vo_pk = e2["amp"] * gain / math.sqrt(1 + (e2["f"] / f3) ** 2)   # V, output peak at Experiment 2's frequency
    name, aol = EXP2_PART, aol_text(A)
    rows = [
        ("Open-loop gain A, in dB", "A = %s (%s) is %d log<sub>10</sub>(%s) = %.3g dB. The lab shows A in one form, %s." % (aol, name, DB_PER_DECADE, aol, DB_PER_DECADE * math.log10(A), aol)),
        ("Gain-bandwidth product GBW", "Above its pole the gain falls as GBW/f: the %s’s pole is at GBW/A = %s ÷ %s = %s, and at %s |A| ≈ %s ÷ %s = %.3g."
         % (name, si(gbw, "Hz"), aol, si(fp, "Hz"), si(e2["f"], "Hz"), si(gbw, "Hz"), si(e2["f"], "Hz"), a_f)),
        ("Feedback factor β and noise gain 1/β", "β is the fraction of v<sub>o</sub> fed back to v<sub>n</sub>: β = R<sub>in</sub>/(R<sub>in</sub> + R<sub>f</sub>). For R<sub>in</sub> = %s, R<sub>f</sub> = %s, β = %g/%g and 1/β = %.3g, while the signal gain is −%.3g."
         % (si(e2["Rin"], "Ω"), si(e2["Rf"], "Ω"), e2["Rin"] / OHM_PER_KOHM, (e2["Rin"] + e2["Rf"]) / OHM_PER_KOHM, 1 / beta, gain)),
        ("Closed-loop f<sub>−3dB</sub>", "f<sub>−3dB</sub> = (1 + Aβ)·GBW/A ≈ β·GBW = %s ÷ %.3g = %s for that inverting amplifier (Experiment 2)." % (si(gbw, "Hz"), 1 / beta, si(f3, "Hz"))),
        ("The one-pole model", "dv<sub>o</sub>/dt = ω<sub>p</sub>(A(v<sub>p</sub> − v<sub>n</sub>) − v<sub>o</sub>), ω<sub>p</sub> = 2π × %s: a gain A that rolls off at −20 dB per decade above %s." % (si(fp, "Hz"), si(fp, "Hz"))),
        ("Slew rate SR", "|dv<sub>o</sub>/dt| ≤ %g V/µs: a %g V step takes %g V ÷ %g V/µs = %s, and a %g V-peak sine is followed only up to SR/(2π × %g V) = %s."
         % (sr / VS_PER_VUS, EX_STEP_V, EX_STEP_V, sr / VS_PER_VUS, si(EX_STEP_V / sr, "s"), EX_PEAK_V, EX_PEAK_V, si(sr / (2 * math.pi * EX_PEAK_V), "Hz"))),
        ("Output current limit I<sub>lim</sub>", "|i<sub>o</sub>| ≤ %s: into R<sub>L</sub> = %s the output can reach only %s × %s = %s (less when the feedback resistors also draw current)."
         % (si(ilim, "A"), si(EX_RL, "Ω"), si(ilim, "A"), si(EX_RL, "Ω"), si(ilim * EX_RL, "V"))),
        ("Why v<sub>p</sub> − v<sub>n</sub> becomes millivolts", "In size, |v<sub>p</sub> − v<sub>n</sub>| = |v<sub>o</sub>|/|A(f)|. At DC that is %g V ÷ %s = %s, close enough to 0. At %s |A| ≈ %.3g, so a %s peak output needs about %s ÷ %.3g = %s peak between the inputs: v<sub>n</sub> = v<sub>p</sub> is only approximate."
         % (EX_DC_VO, aol, si(EX_DC_VO / A, "V"), si(e2["f"], "Hz"), a_f, si(vo_pk, "V"), si(vo_pk, "V"), a_f, si(vo_pk / a_f, "V"))),
    ]
    out = '<section id="real">\n<p class="kicker">Real mode</p>\n<h2>What Real mode adds to C20’s ideal op-amp</h2>\n'
    out += '<p>C20 treats the op-amp as ideal. The Real (one pole) model adds the quantities below (%s values); Experiments 2, 3, 8 and 10, which follow, use them and are marked “Beyond C20”.</p>\n<div class="sumgrid">\n' % name
    out += "".join('<div class="row c-blue"><b>%s</b><small>%s</small></div>\n' % r for r in rows)
    out += "</div>\n</section>\n"
    return out

EX_BAD_R = 5e9           # Ω, a refused resistor value for the example refusals
EX_BAD_LEVEL = 0.42      # V, a refused level (off the voltage step) for the example refusals
EX_SR_FROM = "TL071"     # the example refusal gives the default part this other part's slew rate
def sec_io():
    """The saving section: what is saved where, Export and Import, and example refusals."""
    out = '<section id="saving">\n<p class="kicker">Saving</p>\n<h2>Save, export and import</h2>\n<div class="grid"><div class="side">\n'
    out += ('<p>The lab saves its settings in this browser under its own key, <b>' + LS_KEY + '</b>, and the worksheet under <b>' + WS_KEY + '</b>; it touches no other key. '
            '<b>Export</b> writes the settings to a file; <b>Import</b> reads a file back. Every value is checked against its control before anything changes: '
            'a value out of range, of the wrong type or off the slider’s stops refuses the whole file, the message names the value and the reason, and the lab stays as it was. '
            'The experiments load through the same check. The settings saved in this browser are checked the same way when the lab opens: each value that fails is set to its default alone (a bad value of a named op-amp part takes that part’s value; a source’s peak or level whose default does not suit its waveform is reset together with the waveform) and named in the note below, and every other value is kept; '
            'a saved worksheet answer that cannot be read is left empty and named, and every other answer is restored.</p>\n'
            '<div class="runrow"><button id="expbtn" type="button">Export settings</button>'
            '<label class="filebtn">Import settings <input type="file" id="impfile" accept="application/json,.json"></label></div>\n'
            '<p class="ionote" id="ionote" role="status"></p>\n</div>\n')
    out += ('<div class="side"><h3>Example refusals (as the page words them)</h3><ul class="sum">'
            '<li>Import refused: Inverting amplifier R<sub>f</sub> = ' + si(EX_BAD_R, "Ω") + ' is not one of the slider values (' + si(R_MIN, "Ω") + ' to ' + si(R_MAX, "Ω") + '). Nothing changed.</li>'
            + ('<li>Import refused: Inverting amplifier v<sub>s</sub> level = %g V is not on the %g V steps of its slider. Nothing changed.</li>' % (EX_BAD_LEVEL, V_STEP))
            + ('<li>Import refused: the part is named %s but its SR is %g V/µs (the %s has %g V/µs); name it “custom” or use the part’s values. Nothing changed.</li>'
               % (DEF_PART, PRESETS[EX_SR_FROM]["sr"] / VS_PER_VUS, DEF_PART, PRESETS[DEF_PART]["sr"] / VS_PER_VUS)) +
            '<li>Import refused: the integrator takes no DC input. Nothing changed.</li></ul></div></div>\n')
    out += "</section>\n"
    return out

# ═══ PAGE ═══
EXTRA_CSS = r"""
/* lab rules (the colour blocks .L and .D are in the base sheet: one shade for lines and text, so every coloured
   label reaches 4.5:1 on figure and panel backgrounds) */
.tc{font-size:21px;font-weight:600}
.tsym{font-size:26px;font-weight:700}
.tpm{font-size:21px;font-weight:700}
.oa{fill:var(--bg);stroke:var(--wire);stroke-width:2.6;stroke-linejoin:round}
.rail,.gnd{stroke:var(--wire);stroke-width:2.4;fill:none;stroke-linecap:round}
.wire.cap{stroke-width:4px}
.f-v{fill:var(--c-blue)}.f-i{fill:var(--c-pur)}.f-p,.f-g{fill:var(--c-in)}.f-w{fill:var(--c-out);font-weight:700}
.q-v{color:var(--c-blue);font-weight:600}.q-i{color:var(--c-pur);font-weight:600}.q-p,.q-g{color:var(--c-in);font-weight:600}.q-w{color:var(--c-out);font-weight:700}
.live div{margin:2px 0}
.live.clip{background:var(--t-out);border-left-color:var(--c-out)}
label.sl output{font-weight:600}
.srcbox{border-top:1px solid var(--line);padding-top:6px;margin-top:6px}
.wsel{display:flex;gap:8px;align-items:center;font-weight:600;margin-bottom:4px}
.runrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}
.inl{display:inline-flex;gap:6px;align-items:center;font-size:15px;font-weight:600}
fieldset.mode{border:1px solid var(--line);border-radius:9px;margin:10px 0 6px;padding:4px 10px;display:flex;gap:14px;flex-wrap:wrap}
fieldset.mode legend{font-weight:700;font-size:15px}
fieldset.mode label{display:flex;gap:6px;align-items:center}
#modeltxt{margin:8px 0 0}
.scopegrid{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:14px;align-items:start}
#scopecv{width:100%;height:300px;display:block}
#xy{width:100%;height:300px;display:block}
.legend{display:flex;flex-wrap:wrap;gap:12px;font-size:14px;margin-top:6px;color:var(--ink2)}
.lg::before{content:"";display:inline-block;width:18px;height:3px;margin-right:5px;vertical-align:4px;background:var(--c-blue)}
.lg-vb::before,.lg-vp::before{background:var(--tr2)}.lg-vc::before{background:var(--tr3)}.lg-vr::before{background:repeating-linear-gradient(90deg,var(--tr3) 0 8px,transparent 8px 11px)}.lg-vn::before{background:none;border-top:3px dashed var(--tr4);height:0}
.lg-vo::before{background:var(--c-vo)}.lg-rail::before{background:none;border-top:2px dashed var(--c-out);height:0}
.lg-vs::before,.lg-va::before{height:6px;vertical-align:2px}
.lg-vd::before{background:none;border-top:3px dotted var(--tr3);height:0}
.stline{margin:4px 0 0;padding:5px 10px;font-size:17px;font-weight:600;border-left:5px solid var(--c-in);background:var(--panel);overflow-wrap:anywhere}
.stline.warn{border-left-color:var(--c-out);background:var(--t-out)}.stline.info{border-left-color:var(--ink2)}
.ctlnote{min-height:0;margin:0 0 6px;font-size:15px;font-weight:600}
input.bad{border-color:var(--c-out);box-shadow:0 0 0 2px var(--c-out)}
#liveeq .eqhead{font-weight:700;margin-top:4px}#liveeq .eqitem{padding-left:1.2em}
.alias p{margin:0}.alias ul{margin:2px 0 0;padding-left:20px;font-weight:500}
#circs button[aria-pressed="true"]{background:var(--acc);border-color:var(--acc);color:var(--bg);font-weight:700}
label.sl input.held{accent-color:var(--c-out)}
.sch.unrel .ro,.sch.unrel .ro tspan{fill:var(--c-out)}.sch.unrel .rohead{fill:var(--c-out);font-weight:700}
.beyond{border-left:4px solid var(--acc);padding-left:8px}
.beyondtag{display:inline-block;margin-left:8px;padding:1px 8px;border:1px solid var(--acc);border-radius:8px;font-size:13px;font-weight:700;color:var(--acc)}
.xstrip{scroll-margin-top:72px;background:var(--panel);border:2px solid var(--acc);border-radius:12px;padding:8px 12px;margin-bottom:12px}
.xstrip p{margin:4px 0}.xshead{display:flex;justify-content:space-between;align-items:center;gap:10px}
.ws{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:10px;align-items:center}
.ws label{display:inline-flex;gap:6px;align-items:center;font-weight:600}
.ws input,.xp textarea,.xstrip textarea{font:inherit;font-size:15px;color:var(--ink);background:var(--bg);border:1px solid var(--ink2);border-radius:9px;padding:4px 6px}
.pred{display:block;font-size:15px;font-weight:600;margin-top:6px}.pred textarea{display:block;width:100%;box-sizing:border-box;margin-top:2px}
.boxes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px;margin-top:12px}
.bx{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:6px 10px}
.bxl{font-size:14px;font-weight:700;color:var(--ink2)}.bxv{display:block;font-size:18px;font-weight:700;margin:2px 0}.bxs{font-size:14px;color:var(--ink2)}.bxs.q-w{color:var(--c-out)}
.xp{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
.xp p{margin:4px 0}.xp b{font-size:18px}.xp button{margin:6px 0}
.filebtn{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:9px;padding:6px 12px;min-height:40px;cursor:pointer;font-size:15px;background:var(--bg)}
.filebtn input{width:17em;font-size:14px;border:0;background:transparent}
.ionote{font-weight:600;min-height:1.5em}
.vfoot{margin:18px 0 8px;text-align:center}
[hidden]{display:none!important}
@media(max-width:1100px){.scopegrid{grid-template-columns:1fr}}
@media(max-width:1150px) and (min-width:821px){.labgrid{grid-template-columns:minmax(0,1.95fr) minmax(0,1fr)}}
.k-lin::before{background:none;border:2px solid var(--c-in);box-sizing:border-box}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
"""
DEFS = ('<svg width="0" height="0" class="defs" aria-hidden="true"><defs>\n'
        '<marker id="mk-pur" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">\n<path d="M0,0 L10,5 L0,10 z" class="f-pur"/></marker>'
        '</defs></svg>\n')

def aol_text(a):
    """An open-loop gain as the page writes it: 2 × 10<sup>5</sup>, or 10<sup>6</sup> for a mantissa of 1."""
    e = floor_log10(a); m = a / DECIMAL ** e
    return ("" if m == 1 else "%g × " % m) + "10<sup>%d</sup>" % e
def floor_log10(a):
    """floor(log10 a) for a > 0, exact at powers of ten."""
    e = 0
    while DECIMAL ** (e + 1) <= a: e += 1
    while DECIMAL ** e > a: e -= 1
    return e
def preset_text():
    """The presets in words, from lab.js's PRESETS: '741 A = 2 × 10<sup>5</sup>, 1 MHz, 0.5 V/µs, 25 mA; LM358 …'."""
    return "; ".join("%s %s%s, %g MHz, %g V/µs, %g mA" % (k, "A = " if i == 0 else "", aol_text(v["aol"]), v["gbw"] / HZ_PER_MHZ, v["sr"] / VS_PER_VUS, v["ilim"] * MA_PER_A)
                     for i, (k, v) in enumerate(PRESETS.items()))
def model_box():
    """The 'Model and assumptions' panel (opened from the header)."""
    return ('<div class="side model" id="model">\n<h3>Model and assumptions</h3>'
            '<p><b>Ideal</b> (as C20): i<sub>n</sub> = i<sub>p</sub> = 0. With negative feedback and the output inside the rails, v<sub>n</sub> = v<sub>p</sub>; '
            'the output clips at exactly ±V<sub>CC</sub>, and then v<sub>n</sub> is worked out from the resistors, not from v<sub>n</sub> = v<sub>p</sub>. '
            'With no feedback (comparator) v<sub>o</sub> = ±V<sub>CC</sub> by the sign of v<sub>p</sub> − v<sub>n</sub>; with positive feedback (Schmitt trigger) v<sub>o</sub> sits at ±V<sub>CC</sub> and flips at V<sub>T+</sub> and V<sub>T−</sub>.</p>'
            '<p><b>Real (one pole)</b>: dv<sub>o</sub>/dt = ω<sub>p</sub>(A(v<sub>p</sub> − v<sub>n</sub>) − v<sub>o</sub>) with ω<sub>p</sub> = 2π·GBW/A, '
            '|dv<sub>o</sub>/dt| ≤ SR, |v<sub>o</sub>| ≤ V<sub>CC</sub> − ' + HR + ', and |i<sub>o</sub>| ≤ I<sub>lim</sub> on the total output current (load and feedback). '
            'The current limit is applied first, then SR, then the rails, so v<sub>o</sub> never leaves the rails. When the network forces more than I<sub>lim</sub> '
            'through the output while a rail (or SR) holds v<sub>o</sub>, the model cannot meet both: it keeps the rail, and the status line says the case is outside the model. '
            'Presets are representative datasheet values (carried from v3.1.1): ' + preset_text() + '.</p>'
            '<p><b>Signs</b>: every voltage from ground. Each current is drawn with one reference arrow and shown with its sign; a negative value flows against its arrow. '
            'i<sub>o</sub> is the current out of the op-amp’s output pin. Power is listed in two groups, <i>Delivered to the circuit</i> and <i>Absorbed from the circuit</i>, every figure positive (PED-05): a source delivers, '
            'unless the analysis shows it (or the op-amp output) absorbing power, and then it is listed with the absorbed power; a capacitor giving back stored energy is listed with the delivered. The two totals are shown equal.</p>'
            '<p><b>Numbers</b>: three significant figures, every value worked out before rounding; gains to one decimal. A negative value put into a formula is shown in parentheses. '
            'Values smaller than 10<sup>' + ("−%d" % -floor_log10(ZERO_REL)) + '</sup> of the circuit’s largest voltage (or current, or power) are round-off and show as 0. Readouts in the figure are the values now; '
            'the boxes under the scope cover the window after the start-up.</p>'
            '<p><b>A change while paused</b> is held, not worked out: the run is not recalculated (ruling of 29 December 2026). Everything shown, the '
            'schematic values, readouts, boxes, scope and this model line, stays the run computed with the values in force, so nothing claims a result that '
            'was not computed. The held value and its slider show in warning colour, and the note under the run buttons and a mark by the readouts and by the '
            'boxes name it. Run applies it and the run goes on from where it paused; the boxes then cover only the time after that moment. A change that '
            'restarts the run (a frequency, C, the op-amp’s values, a waveform, the circuit, model or part) applies every held value first and the note '
            'under the run buttons says so until Run, Reset, a load or another note; Reset, loading an experiment and importing drop them.</p>'
            '<p><b>Sampling</b>: the scope keeps %d samples of its window, which spans %s periods of the slowest source. A faster source with fewer than %d '
            'samples per period is named in a warning above the scope: its shape is coarse, and at %d samples per period or fewer it cannot be drawn '
            '(what shows may be a false wave, or nothing). The window boxes, and a status that rests on the window (a percentage of it, or “linear”), come from those samples, so they are then marked not exact. '
            'The readouts in the figure are the state at the latest recorded sample, not read from the drawn trace.</p>'
            '<p><b>Time step</b>: the engine steps at most half a sample interval. Where the output depends on its past (Real mode, a capacitor, the Schmitt '
            'trigger), the step is also at most 1/%d of the fastest source’s period, so a sine is followed unless it passes a threshold by less than about '
            '%.1g %% of its peak (then the crossing can be missed). A square, pulse, sawtooth or triangle has its peaks at its jumps and corners, and a step always ends at each '
            'of them, so a threshold its peak passes is crossed, however little. The scroll slows when a frame cannot take that many steps, and the note under the scope gives the step '
            'and what sets it. That bound is capped at %s million steps per window. When the step in force is then longer than 1/%d of the fastest period, '
            'a warning above the scope gives the step and what sets it, and the warning, a note under the status line and the readouts’ heading say that v<sub>o</sub>, the readouts, the status and the boxes can be wrong. '
            'In the ideal model with no feedback or negative feedback, v<sub>o</sub> is worked out at each step from the sources alone, so the step does not change it.</p><p>The engine' % (
            SCOPE_SAMPLES, NUMBER_WORDS[CYCLES], MIN_SPP, ALIAS_SAMPLES, SRC_STEPS, STEP_MISS * PERCENT, "%g" % (MAX_SRC_STEPS / MILLION), SRC_STEPS) +' ends a step at every jump and corner of a square, pulse, sawtooth or triangle source and takes the source just before and just after each one, so a step never spans a jump: '
            'the capacitor is stepped with the input taken as a ramp across each step, exact for these shapes and with no step-size lag for a ramp, and no error builds up however the frames fall. '
            'The window boxes also take every trace just before and just after each jump and corner, so those extremes are exact. '
            'Schematics are not to scale.</p></div>\n')

# Numbers in the experiment text marked {key}: computed by tests/check_opamp.py (section C) from an independent RK4
# solution of the one-pole model and checked against the lab's own run; that check fails if any of them no longer agrees.
EXP_NUMBERS = {"peak": "4.41", "dip": "3.98", "fx100": "33", "pm100": "64.5", "fx1k": "273", "pm1k": "90", "swing": "12.3"}
EXP10_VCC = EXPS[10]["vcc"]                               # V, Experiment 10's supply (from lab.js EXPS)
EXP10_SR_V_PER_US = PRESETS[EXPS[10]["oa"]]["sr"] / VS_PER_VUS   # Experiment 10's part's slew rate, V/µs
EXP_NUMBERS.update(hr="%g" % VSAT_HEADROOM, vsat10="%.3g" % (EXP10_VCC - VSAT_HEADROOM), edge10="%.3g" % (2 * (EXP10_VCC - VSAT_HEADROOM)),
                   tedge10="%.3g" % (2 * (EXP10_VCC - VSAT_HEADROOM) / EXP10_SR_V_PER_US))

def page(mode):
    """mode: 'release', or 'test' (the release plus the test hook, never shipped)."""
    js = JS_SRC
    if mode == "test":
        js = js.replace("const TEST_BUILD = false;", "const TEST_BUILD = true;")
    else:
        js = re.sub(r"\n  if \(TEST_BUILD\) window\.OPAMP_TEST = \{.*?\n  \};\n", "\n", js, flags=re.S)
        js = re.sub(r"const TEST_BUILD = false;[^\n]*\n", "", js)
        assert "OPAMP_TEST" not in js and "TEST_BUILD" not in js and "window.__" not in js
    css = FONT_CSS + "\n" + BASE_CSS + EXTRA_CSS
    h_js = base64.b64encode(hashlib.sha256(js.encode("utf-8")).digest()).decode()
    h_css = base64.b64encode(hashlib.sha256(css.encode("utf-8")).digest()).decode()
    csp = ("default-src 'none'; script-src 'sha256-%s'; style-src 'sha256-%s'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'" % (h_js, h_css))
    what = " — test build (not for release)" if mode == "test" else ""
    head = ('<!DOCTYPE html>\n<!--\n  Op-Amp Circuit Lab %s%s\n  ECE 2003 Circuit Analysis, University of Tulsa ECE. Goes with C20 Op-Amp Circuits.\n'
            '  Version: %s\n  Released: %s\n  Author: Claude Code. Owner: Douglas Jussaume, University of Tulsa ECE.\n'
            '  From: %s; built from Op-Amp_Circuit_Lab_src/ with build.py.\n  Changelog: %s\n'
            '  CSP script hash: sha256-%s\n  CSP style hash:  sha256-%s\n-->\n'
            '<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'
            '<meta http-equiv="Content-Security-Policy" content="%s">\n<meta name="version" content="%s">\n'
            '<title>Op-Amp Circuit Lab %s</title>\n<style>%s</style></head><body class="L">\n') % (
            VERSION, what, VERSION, RELEASED, FROM, CHANGELOG, h_js, h_css, csp, VERSION, VERSION, css)
    top = ('<main>\n<div class="hdr">\n<div><h1>Op-Amp Circuit Lab</h1>\n<p class="sub">ECE 2003 Circuit Analysis · goes with C20 Op-Amp Circuits · <span class="badge" id="badge">%s</span></p></div>\n'
           '<div class="hb">\n<button id="modelbtn" aria-expanded="false" aria-controls="model">Model and assumptions</button>\n<button id="theme" aria-pressed="false">Dark view</button></div></div>\n'
           % VERSION)
    top += model_box()
    top += ('<nav aria-label="Sections">\n<a href="#lab" class="t2">Lab</a>\n<a href="#scope" class="t4">Scope</a>\n'
            '<a href="#real" class="t3">Real mode</a>\n<a href="#experiments" class="t1">Experiments</a>\n<a href="#saving" class="t0">Saving</a></nav>\n')
    body = sec_lab() + sec_scope() + sec_real() + sec_experiments(EXP_NUMBERS) + sec_io()
    top, body = (re.sub(r"(\d) V/µs", lambda m: m.group(1) + NBSP + "V/" + WJ + "µs", t) for t in (top, body))   # every remaining "0.5 V/µs" in the text: kept on one line
    foot = ('<footer class="ts2 vfoot"><span id="ver">%s · released %s · author Claude Code · owner Douglas Jussaume, University of Tulsa ECE</span></footer>\n' % (VERSION, RELEASED))
    return head + DEFS + top + body + foot + "</main>\n<script>" + js + "</script>\n</body></html>\n"

# ═══ BUILD ═══
if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Build the Op-Amp Circuit Lab release and its test build.")
    ap.add_argument("--out", default=HERE, help="folder to write into (default: this folder)")
    out_dir = ap.parse_args().out
    for name, mode in ((REL_NAME, "release"), (TEST_NAME, "test")):
        html = page(mode)
        path = os.path.join(out_dir, name)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(html)
        print(path, len(html.encode("utf-8")), "bytes, sha256", hashlib.sha256(html.encode("utf-8")).hexdigest())
