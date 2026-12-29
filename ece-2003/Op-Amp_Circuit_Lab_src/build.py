#!/usr/bin/env python3
"""build.py: builds the ECE 2003 Op-Amp Circuit Lab, v4.0.1, from this folder.

Two outputs from one source: the release Op-Amp_Circuit_Lab_v4.0.1.html and a separate test build
Op-Amp_Circuit_Lab_v4.0.1_testbuild.html (the release plus the test hook; never shipped).

The page is drawn in the house look of the circuit lectures (C20 Op-Amp Circuits): Figtree, light view first with a
dark switch, C20's schematic helpers and names (v_s, v_n, v_p, v_o, R_in, R_f, ...). It is self-contained: the
Figtree font is embedded (figtree_fontface.css), there are no network calls, no inline style attributes, no
innerHTML; the script and the style sheet are pinned by SHA-256 in the CSP, recomputed on every build.
lab.js holds the application script; the test build sets TEST_BUILD = true and keeps the hook block, which the
release strips. The release must rebuild byte for byte from this folder (CLAUDE.md §4).

Usage: python3 build.py [--out DIR]     (default DIR: this folder)
"""
import argparse, base64, hashlib, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = "v4.0.1"
RELEASED = "2026-12-29"
FROM = "v4.0.0 (2026-12-28)"
CHANGELOG = ("v4.0.1 fixes the Code Quality findings on v4.0.0: CQ-OA4-001 (a change while paused recomputes the present state), "
             "002 (the current limit obeys the rails and SR; the status says which limits act), 003 (the strip and card prediction "
             "boxes stay in step both ways), 004 (t = 0 solved for the capacitor circuits), 005 (per-frame constants cached), "
             "006 (one reset and one sync per action), 007 (named constants; slider ranges from the validator's constants), "
             "008, 013 (shared helpers), 009 (purpose comments), 010 (dead code and unused CSS removed), 011 (speed, run state "
             "and V/div saved), 012 (renames), 014 (reduced-motion rule for the card animation). Settings files are format 5.")
REL_NAME = "Op-Amp_Circuit_Lab_%s.html" % VERSION
TEST_NAME = "Op-Amp_Circuit_Lab_%s_testbuild.html" % VERSION
BASE_CSS = open(os.path.join(HERE, "c15_base.css"), encoding="utf-8").read()
FONT_CSS = open(os.path.join(HERE, "figtree_fontface.css"), encoding="utf-8").read()
JS_SRC = open(os.path.join(HERE, "lab.js"), encoding="utf-8").read()
# the Real model's output headroom, read from lab.js so the page text and the script cannot disagree
VSAT_HEADROOM = float(re.search(r"const VSAT_HEADROOM = ([0-9.]+);", JS_SRC).group(1))
HR = "%g V" % VSAT_HEADROOM

# ═══ CONSTANTS (SVG user units; schematic native coordinates as in C20) ═══
ZW = "\u200b"            # zero-width space that closes a subscript run
SUB_DY = 4               # subscript drop
SUB_FS = "90%"           # subscript size (≥ 11 px at the 125 % layout)
R_SRC = 22               # source circle radius
R_TERM = 6               # open terminal radius
R_DOT = 5                # junction dot radius
ZZ_AMP = 12              # resistor zigzag half-height (C20)
OA_W, OA_H = 84, 92      # op-amp triangle (C20); inputs at H/4 above and below the axis
RAIL_L = 20              # rail stub length
ARR_GAP = 6              # extra space between an arrow end and a label beside it (native units)
OUT_MIN = 116            # least run from the op-amp tip to the load R_L (native units), so i_o clears the + mark
GAP_LBL = 9              # gap between a zigzag peak and its label
CAP_HALF = 16            # capacitor plate half-length
CAP_GAP = 12             # gap between the plates
FIG_W = 760              # figure width; the circuit fills 0 … CKT_W, the readout column starts at SEP_X
CKT_W, SEP_X, RO_X = 498, 508, 520
RO_Y0, RO_DY = 34, 30    # readout column: header baseline and line pitch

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
    return '<g class="el" data-pins="%s" data-body="%s">%s</g>' % (" ".join("%g,%g" % p for p in pins), body, inner)
def wire(d):
    """A wire: straight M/H/V runs."""
    return '<path d="%s" class="wire"/>' % d
def dot(x, y):
    """Junction dot, only where three or more wires meet."""
    return '<circle cx="%g" cy="%g" r="%d" class="fink jd"/>' % (x, y, R_DOT)
def opamp(x0, y, cid, W=OA_W, Hh=OA_H):
    """Op-amp pointing right, left edge x0, axis y; − on top (C20); rail stubs labelled right of the stub (live ids)."""
    q = Hh / 4.0
    pn, pp, xm = (x0, y - q), (x0, y + q), x0 + W / 2.0
    pts = [(x0, y - Hh / 2.0), (x0 + W, y), (x0, y + Hh / 2.0)]
    s = '<polygon points="%s" class="oa"/>' % " ".join("%g,%g" % p for p in pts)
    s += txt(x0 + 15, pn[1] + 8, "−", "tsym fink", "middle") + txt(x0 + 15, pp[1] + 8, "+", "tsym fink", "middle")
    s += '<path d="M%g,%g V%g M%g,%g V%g" class="rail"/>' % (xm, y - q, y - q - RAIL_L, xm, y + q, y + q + RAIL_L)
    lab = ('<text x="%g" y="%g" class="tc fink" id="lv-%s-vccp">+15 V</text>' % (xm + 7, y - q - RAIL_L + 7, cid) +
           '<text x="%g" y="%g" class="tc fink" id="lv-%s-vccn">−15 V</text>' % (xm + 7, y + q + RAIL_L + 15, cid))
    return _el(s, [pn, pp, (x0 + W, y)], "t," + ",".join("%g,%g" % p for p in pts)) + lab
def ground(x, y):
    """Ground: a 14-unit stub down from (x, y), then three bars."""
    d = "M%g,%g V%g M%g,%g H%g M%g,%g H%g M%g,%g H%g" % (x, y, y + 14, x - 16, y + 14, x + 16, x - 10, y + 20, x + 10, x - 4, y + 26, x + 4)
    return _el('<path d="%s" class="gnd"/>' % d, [(x, y)], "b,%g,%g,%g,%g" % (x - 16, y + 13, x + 16, y + 27))
def vsrc(cx, cy, name, vid, side="l"):
    """Independent voltage source, + at the top, marks inside the circle; name over its live value (blue)."""
    s = '<circle cx="%g" cy="%g" r="%d" class="bgf wire"/>' % (cx, cy, R_SRC)
    s += txt(cx, cy - 4, "+", "tpm fink", "middle") + txt(cx, cy + 17, "−", "tpm fink", "middle")
    el = _el(s, [(cx, cy - R_SRC), (cx, cy + R_SRC)], "c,%g,%g,%d" % (cx, cy, R_SRC))
    xl, an = (cx - R_SRC - 9, "end") if side == "l" else (cx + R_SRC + 9, "start")
    return el + txt(xl, cy - 4, name, "tc f-blue", an) + '<text x="%g" y="%g" class="tc f-blue" text-anchor="%s" id="%s">0 V</text>' % (xl, cy + 20, an, vid)
def resistor(x1, y1, x2, y2, name, vid, side=None, loff=0):
    """Zigzag resistor (six peaks), horizontal or vertical; 'name = value' (horizontal, side 'a'/'b') or name over value
    (vertical, side 'r'/'l'), clear of the zigzag by GAP_LBL; the value is a live tspan."""
    if y1 == y2:
        L = x2 - x1
        pts = [(x1, y1), (x1 + L / 14.0, y1)] + [(x1 + (2 * k + 2) * L / 14.0, y1 + (-ZZ_AMP if k % 2 == 0 else ZZ_AMP)) for k in range(6)] + [(x1 + 13 * L / 14.0, y1), (x2, y2)]
        body = "b,%g,%g,%g,%g" % (min(x1, x2) + abs(L) / 14.0, y1 - ZZ_AMP, max(x1, x2) - abs(L) / 14.0, y1 + ZZ_AMP)
    else:
        L = y2 - y1
        pts = [(x1, y1), (x1, y1 + L / 14.0)] + [(x1 + (-ZZ_AMP + 1 if k % 2 == 0 else ZZ_AMP - 1), y1 + (2 * k + 2) * L / 14.0) for k in range(6)] + [(x1, y1 + 13 * L / 14.0), (x2, y2)]
        body = "b,%g,%g,%g,%g" % (x1 - ZZ_AMP, min(y1, y2) + abs(L) / 14.0, x1 + ZZ_AMP, max(y1, y2) - abs(L) / 14.0)
    s = _el('<polyline points="%s" class="wire"/>' % " ".join("%.1f,%.1f" % p for p in pts), [(x1, y1), (x2, y2)], body)
    vt = '<tspan id="%s">…</tspan>' % vid
    if y1 == y2:
        xc = (x1 + x2) / 2.0
        y = y1 - ZZ_AMP - GAP_LBL if side in (None, "a") else y1 + ZZ_AMP + GAP_LBL + 15
        return s + '<text x="%g" y="%g" class="tc fink" text-anchor="middle">%s = %s</text>' % (xc, y, T(name), vt)
    yc = (y1 + y2) / 2.0
    xl, an = (x1 + ZZ_AMP + GAP_LBL + loff, "start") if side in (None, "r") else (x1 - ZZ_AMP - GAP_LBL - loff, "end")
    return s + txt(xl, yc - 5, name, "tc fink", an) + '<text x="%g" y="%g" class="tc fink" text-anchor="%s">%s</text>' % (xl, yc + 19, an, vt)
def capacitor(x1, y, x2, name, vid, side="a", lx=None):
    """Horizontal capacitor between (x1, y) and (x2, y): leads to two plates CAP_GAP apart; 'C = value' above or below;
    + beside the left plate and − beside the right plate on the other side (v_C is measured left plate minus right)."""
    xm = (x1 + x2) / 2.0
    a, b = xm - CAP_GAP / 2.0, xm + CAP_GAP / 2.0
    s = wire("M%g,%g H%g" % (x1, y, a)) + wire("M%g,%g H%g" % (b, y, x2))
    s += '<path d="M%g,%g V%g M%g,%g V%g" class="wire cap"/>' % (a, y - CAP_HALF, y + CAP_HALF, b, y - CAP_HALF, y + CAP_HALF)
    el = _el(s, [(x1, y), (x2, y)], "b,%g,%g,%g,%g" % (a - 2, y - CAP_HALF, b + 2, y + CAP_HALF))
    ly = y - CAP_HALF - 8 if side == "a" else y + CAP_HALF + 22
    my = y + CAP_HALF + 10 if side == "a" else y - CAP_HALF + 2
    marks = txt(a - 11, my, "+", "tpm f-blue", "middle") + txt(b + 11, my, "−", "tpm f-blue", "middle")
    return el + marks + '<text x="%g" y="%g" class="tc fink" text-anchor="middle">%s = <tspan id="%s">…</tspan></text>' % (lx if lx is not None else xm, ly, T(name), vid)
def arrow(x1, y1, x2, y2, label=None, lx=None, ly=None, anchor="middle"):
    """Current reference arrow beside a wire (never on an element), red, with its name."""
    s = '<line x1="%g" y1="%g" x2="%g" y2="%g" class="s-pur arr" marker-end="url(#mk-pur)"/>' % (x1, y1, x2, y2)
    if label:   # a label beside an end of the arrow is pushed ARR_GAP further out, clear of the arrowhead and the tail
        if anchor == "start" and lx >= max(x1, x2): lx += ARR_GAP
        elif anchor == "end" and lx <= min(x1, x2): lx -= ARR_GAP
        s += txt(lx, ly, label, "tc f-pur", anchor)
    return s
def out_stage(cid, tip=324, xdot=362, xl=420, y=173):
    """Output wire from the op-amp tip to the load R_L (to ground), the feedback take-off dot, the + v_o − marks,
    the load-current arrow i_L and the output-pin current arrow i_o (out of the op-amp)."""
    xl = max(xl, tip + OUT_MIN)   # room for the i_o label between the arrow and the + mark
    s = wire("M%g,%g H%g V%g" % (tip, y, xl, y + 17))
    if xdot: s += dot(xdot, y)
    s += resistor(xl, y + 17, xl, y + 89, "R_L", "lv-%s-RL" % cid, "r") + ground(xl, y + 89)
    s += txt(xl - 18, y + 36, "+", "tpm f-blue", "middle") + txt(xl - 24, y + 60, "v_o", "tc f-blue", "end") + txt(xl - 18, y + 84, "−", "tpm f-blue", "middle")
    ax = (xdot or tip) + 10
    s += arrow(ax, y - 16, ax + 34, y - 16, "i_L", ax + 48, y - 10, "start")
    s += arrow(tip + 4, y + 24, tip + 26, y + 24) + txt(tip + 38 + ARR_GAP, y + 31, "i_o", "tc f-pur", "start")   # out of the output pin; label right of the arrow
    return s

# ═══ CIRCUITS (native coordinates; each returns (svg body, native width, native height, caption)) ═══
def c_inv():
    c = "inv"
    s = wire("M50,210 V150 H100") + wire("M180,150 H240") + wire("M240,196 H215 V226")
    s += wire("M215,150 V64 H240") + wire("M320,64 H362 V173")
    s += resistor(100, 150, 180, 150, "R_in", "lv-inv-Rin", "b") + resistor(240, 64, 320, 64, "R_f", "lv-inv-Rf", "a")
    s += opamp(240, 173, c) + vsrc(50, 232, "v_s", "lv-inv-vs") + ground(50, 254) + ground(215, 226)
    s += dot(215, 150) + out_stage(c)
    s += txt(204, 134, "v_n", "tc f-blue", "end") + txt(207, 214, "v_p", "tc f-blue", "end")
    s += arrow(118, 120, 162, 120, "i", 110, 127, "end") + arrow(258, 92, 302, 92, "i", 316, 99, "start")
    return s, "i: v_s → R_in → n → R_f → output; a negative value flows against its arrow"

def c_ninv():
    """C20 slide 4: v_s into + through the R_1–R_2 divider; R_in from n to ground, R_f from the output to n."""
    c = "ninv"
    s = vsrc(70, 320, "v_s", "lv-ninv-vs") + ground(70, 342) + wire("M70,298 V240 H100")
    s += resistor(100, 240, 180, 240, "R_1", "lv-ninv-R1", "a") + wire("M180,240 H275 V196 H300")
    s += resistor(210, 240, 210, 320, "R_2", "lv-ninv-R2", "r") + ground(210, 320) + dot(210, 240)
    s += ground(130, 150) + wire("M130,150 H150") + resistor(150, 150, 230, 150, "R_in", "lv-ninv-Rin", "a") + wire("M230,150 H300") + dot(255, 150)
    s += wire("M255,150 V64 H290") + resistor(290, 64, 370, 64, "R_f", "lv-ninv-Rf", "a") + wire("M370,64 H420 V173")
    s += opamp(300, 173, c) + out_stage(c, tip=384, xdot=420, xl=480)
    s += txt(282, 140, "v_n", "tc f-blue", "middle") + txt(268, 230, "v_p", "tc f-blue", "end")
    s += arrow(118, 270, 158, 270, "i_1", 110, 277, "end") + arrow(180, 288, 180, 322, "i_1", 166, 316, "end")
    s += arrow(212, 178, 168, 178, "i", 154, 185, "end") + arrow(352, 92, 308, 92, "i", 294, 99, "end")
    return s, "i_1: v_s → R_1 → p → R_2 → ground; i: output → R_f → n → R_in → ground; negative: against the arrow"

def c_buf():
    c = "buf"
    s = vsrc(140, 262, "v_s", "lv-buf-vs") + ground(140, 284) + wire("M140,240 V196 H240")
    s += wire("M362,173 V96 H215 V150 H240") + opamp(240, 173, c) + out_stage(c)
    s += txt(204, 140, "v_n", "tc f-blue", "end") + txt(205, 186, "v_p", "tc f-blue", "middle")
    s += txt(290, 86, "v_n = v_o: a wire", "tc fink", "middle")
    return s, "R_f = 0 (a wire) and R_in removed; i_p = 0; a negative value flows against its arrow"

def c_sum():
    c = "sum"
    s = ""
    rows = [(90, "v_a", "va", "R_a", "Ra", "i_a"), (200, "v_b", "vb", "R_b", "Rb", "i_b"), (310, "v_c", "vc", "R_c", "Rc", "i_c")]
    for y, vn_, vk, rn, rk, il in rows:
        s += vsrc(80, y + 52, vn_, "lv-sum-" + vk) + ground(80, y + 74) + wire("M80,%d V%d H140" % (y + 30, y))
        s += resistor(140, y, 220, y, rn, "lv-sum-" + rk, "a") + wire("M220,%d H260" % y)
        s += arrow(158, y + 31, 202, y + 31, il, 210, y + 38, "start")
    s += wire("M260,90 V310 H300") + dot(260, 200) + dot(260, 310)
    s += opamp(300, 333, c) + wire("M300,356 H280 V380") + ground(280, 380)
    s += wire("M260,90 V40 H300") + resistor(300, 40, 380, 40, "R_f", "lv-sum-Rf", "a") + dot(260, 90)
    s += wire("M380,40 H440 V333") + arrow(318, 68, 362, 68, "i_f", 370, 75, "start")
    s += out_stage(c, tip=384, xdot=440, xl=490, y=333)
    s += txt(286, 296, "v_n", "tc f-blue", "middle")
    return s, "i_a, i_b, i_c flow into n; i_f from n through R_f to the output; a negative value flows against its arrow"

def c_diff():
    c = "diff"
    s = vsrc(60, 230, "v_a", "lv-diff-va") + ground(60, 252) + wire("M60,208 V150 H130")
    s += resistor(130, 150, 210, 150, "R_1", "lv-diff-R1", "a") + wire("M210,150 H310") + dot(250, 150)
    s += vsrc(130, 300, "v_b", "lv-diff-vb") + ground(130, 322) + wire("M130,278 V240 H160")
    s += resistor(160, 240, 240, 240, "R_3", "lv-diff-R3", "a") + wire("M240,240 H275 V196 H310") + dot(275, 240)
    s += resistor(275, 240, 275, 330, "R_4", "lv-diff-R4", "r") + ground(275, 330)
    s += opamp(310, 173, c) + wire("M250,150 V64 H270") + resistor(270, 64, 350, 64, "R_2", "lv-diff-R2", "a") + wire("M350,64 H430 V173")
    s += out_stage(c, tip=394, xdot=430, xl=490)
    s += txt(280, 140, "v_n", "tc f-blue", "middle") + txt(300, 230, "v_p", "tc f-blue", "middle")
    s += arrow(148, 180, 192, 180, "i_1", 140, 187, "end") + arrow(288, 92, 332, 92, "i_2", 346, 99, "start")
    s += arrow(178, 271, 222, 271, "i_3", 170, 278, "end")
    return s, "i_1: v_a → R_1 → n; i_2 = i_1: n → R_2 → output; i_3: v_b → R_3 → p → R_4 → ground; negative: against the arrow"

def c_int():
    c = "int"
    s = wire("M50,290 V230 H100") + resistor(100, 230, 180, 230, "R_in", "lv-int-Rin", "b") + wire("M180,230 H240")
    s += wire("M240,276 H215 V306") + ground(215, 306)
    s += wire("M215,230 V40") + capacitor(215, 40, 362, "C", "lv-int-C", "b") + wire("M362,40 V253")
    s += wire("M215,145 H240") + resistor(240, 145, 320, 145, "R_f", "lv-int-Rf", "b") + wire("M320,145 H362")
    s += dot(215, 230) + dot(215, 145) + dot(362, 145)
    s += opamp(240, 253, c) + vsrc(50, 312, "v_s", "lv-int-vs") + ground(50, 334) + out_stage(c, y=253)
    s += txt(206, 220, "v_n", "tc f-blue", "end") + txt(207, 294, "v_p", "tc f-blue", "end")
    s += arrow(118, 200, 162, 200, "i", 110, 207, "end")
    s += arrow(212, 12, 242, 12, "i_C", 204, 19, "end") + arrow(258, 106, 300, 106, "i_f", 312, 113, "start")
    return s, "i: v_s → R_in → n; i_C and i_f: n → output; v_C = v_n − v_o (+ at n); negative: against the arrow"

def c_dif():
    c = "dif"
    s = wire("M30,210 V150 H66") + resistor(66, 150, 130, 150, "R_s", "lv-dif-Rs", "b") + wire("M130,150 H165")
    s += capacitor(165, 150, 275, "C", "lv-dif-C", "b") + wire("M275,150 H310") + dot(292, 150)
    s += wire("M310,196 H285 V226") + ground(285, 226)
    s += wire("M292,150 V64 H310") + resistor(310, 64, 390, 64, "R_f", "lv-dif-Rf", "a") + wire("M390,64 H432 V173")
    s += opamp(310, 173, c) + vsrc(30, 232, "v_s", "lv-dif-vs") + ground(30, 254) + out_stage(c, tip=394, xdot=432, xl=476)
    s += txt(282, 138, "v_n", "tc f-blue", "end") + txt(277, 214, "v_p", "tc f-blue", "end") + txt(152, 134, "v_x", "tc f-blue", "middle")
    s += arrow(80, 114, 116, 114, "i", 72, 121, "end") + arrow(328, 92, 372, 92, "i", 386, 99, "start")
    return s, "i: v_s → R_s → C → n → R_f → output; v_C = v_x − v_n; negative: against the arrow"

def c_cmp():
    c = "cmp"
    s = vsrc(80, 232, "V_ref", "lv-cmp-vr") + ground(80, 254) + wire("M80,210 V150 H240")
    s += vsrc(170, 300, "v_s", "lv-cmp-vs") + ground(170, 322) + wire("M170,278 V196 H240")
    s += opamp(240, 173, c) + out_stage(c, xdot=None)
    s += txt(204, 140, "v_n", "tc f-blue", "end") + txt(207, 186, "v_p", "tc f-blue", "end")
    s += txt(282, 70, "no feedback: open loop", "tc fink", "middle")
    return s, "no feedback path: v_o goes to the + rail when v_p > v_n and to the − rail when v_p < v_n"

def c_sch():
    c = "sch"
    s = vsrc(50, 215, "v_s", "lv-sch-vs") + ground(50, 237) + wire("M50,193 V150 H240")
    s += vsrc(90, 330, "V_ref", "lv-sch-vr") + ground(90, 352) + wire("M90,308 V270 H110")
    s += resistor(110, 270, 180, 270, "R_2", "lv-sch-R2", "a") + wire("M180,270 H215 V196 H240") + dot(215, 270)
    s += wire("M215,270 V390 H262") + resistor(262, 390, 342, 390, "R_1", "lv-sch-R1", "a") + wire("M342,390 H392 V173")
    s += opamp(240, 173, c) + out_stage(c, xdot=392, xl=446)
    s += txt(204, 140, "v_n", "tc f-blue", "end") + txt(207, 186, "v_p", "tc f-blue", "end")
    s += arrow(324, 420, 280, 420, "i", 266, 427, "end")
    return s, "positive feedback: R_1 from the output to the + input; i: output → R_1 → p → R_2 → V_ref"

CIRCS = [("inv", "Inverting", c_inv), ("ninv", "Non-inverting", c_ninv), ("buf", "Follower", c_buf), ("sum", "Summing", c_sum),
         ("diff", "Difference", c_diff), ("int", "Integrator", c_int), ("dif", "Differentiator", c_dif), ("cmp", "Comparator", c_cmp),
         ("sch", "Schmitt", c_sch)]
NAMES = {"inv": "Inverting amplifier", "ninv": "Non-inverting amplifier", "buf": "Voltage follower", "sum": "Summing amplifier",
         "diff": "Difference amplifier", "int": "Integrator", "dif": "Differentiator", "cmp": "Comparator", "sch": "Schmitt trigger (inverting)"}
BOX = {"inv": (-90, 30, 530, 300), "ninv": (-60, 20, 600, 375), "buf": (30, 60, 530, 320), "sum": (-50, 10, 600, 420), "diff": (-70, 30, 605, 360),
       "int": (-90, -16, 530, 380), "dif": (-95, 30, 590, 300), "cmp": (-50, 50, 530, 360), "sch": (-80, 110, 545, 445)}

def schematic(cid):
    """One circuit in its own <svg>: the circuit scaled into 0 … CKT_W, the dashed separator, the readout column
    (filled by the script) and the current-direction caption."""
    body, cap = dict((k, f) for k, _, f in CIRCS)[cid]()
    x0, y0, x1, y1 = BOX[cid]
    sc = min(CKT_W / float(x1 - x0), 1.0)
    h = max(int((y1 - y0) * sc) + 70, 330)
    tr = "translate(%g,%g) scale(%.4f)" % (-x0 * sc, 8 - y0 * sc, sc)
    s = '<g class="ckt" transform="%s">%s</g>' % (tr, body)
    s += '<line x1="%d" y1="12" x2="%d" y2="%d" class="sep"/>' % (SEP_X, SEP_X, h - 50)
    s += txt(RO_X, RO_Y0 - 8, "readouts (now)", "tl fink")
    for k in range(6):
        s += '<text x="%d" y="%d" class="tl ro fink"></text>' % (RO_X, RO_Y0 + 22 + k * RO_DY)
    s += txt(14, h - 18, cap, "ts")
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
            '<label class="inl">Speed <select id="speed" aria-label="scroll speed"><option value="0.25">¼×</option><option value="0.5">½×</option>'
            '<option value="1" selected>1×</option><option value="2">2×</option></select></label></div>\n'
            '<p class="ctlnote" id="ctlnote" role="status"></p>\n')
    for cid, _, _ in CIRCS:
        out += '<div data-for="%s"%s>\n' % (cid, "" if cid == "inv" else " hidden")
        for k, lab in PARAMS[cid]:
            kind = "C" if k == "C" else "R"
            out += slider(cid, k, "p." + k, kind, lab, reset=(kind == "C"))
        for sk, lab in SRCS[cid]:
            waves = [("sine", "sine"), ("square", "square"), ("tri", "triangle")] if cid == "int" else [("dc", "DC"), ("sine", "sine"), ("square", "square"), ("tri", "triangle")]
            opts = "".join('<option value="%s">%s</option>' % w for w in waves)
            out += ('<div class="srcbox"><label class="wsel"><span class="sname">%s</span> <select data-src="%s" aria-label="%s waveform">%s</select></label>\n'
                    % (H(lab), sk, SPOKEN[lab], opts))
            if cid != "int":
                out += '<div data-src="%s" data-wave="dc">%s</div>' % (sk, slider(cid, sk + "-lvl", "s.%s.amp" % sk, "V", "level", spoken=SPOKEN[lab] + " DC level", role="level"))
            out += '<div data-src="%s" data-wave="ac">%s%s%s</div></div>\n' % (sk,
                slider(cid, sk + "-amp", "s.%s.amp" % sk, "V", "peak", spoken=SPOKEN[lab] + " peak", role="peak"),
                slider(cid, sk + "-f", "s.%s.f" % sk, "F", "f", reset=True, spoken=SPOKEN[lab] + " frequency"),
                "" if cid == "int" else slider(cid, sk + "-off", "s.%s.off" % sk, "V", "offset", spoken=SPOKEN[lab] + " offset", role="offset"))
        out += slider(cid, "vcc", "c.vcc", "VCC", "V_CC", role="vcc")
        out += slider(cid, "RL", "c.RL", "R", "R_L")
        out += "</div>\n"
    out += ('<fieldset class="mode"><legend>Op-amp model</legend><label><input type="radio" name="mode" value="ideal" checked> Ideal</label>'
            '<label><input type="radio" name="mode" value="real"> Real (one pole)</label></fieldset>\n'
            '<div id="realbox" hidden><label class="inl">Part <select id="preset" aria-label="op-amp part preset">'
            '<option value="741">741</option><option value="LM358">LM358</option><option value="TL071">TL071</option><option value="OPA2134">OPA2134</option>'
            '<option value="custom" disabled>custom</option></select></label>\n')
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
    out += '<div class="fig">\n' + "".join(schematic(cid) for cid, _, _ in CIRCS) + '<p class="stline" id="stline" aria-live="off"></p><p class="sr" id="stlive" role="status"></p></div>\n'
    out += ('<div class="key"><span class="k k-blue">voltage</span><span class="k k-pur">current</span><span class="k k-in">power</span>'
            '<span class="k k-lin">linear (status)</span><span class="k k-out">clipped or limited: warning</span></div>\n'
            '<p class="ts2">i<sub>o</sub>: the current out of the op-amp’s output pin; i<sub>L</sub>: down through R<sub>L</sub>.</p>\n')
    out += "".join('<p class="ts2 beyond" data-for="%s" hidden>%s</p>\n' % (k, v) for k, v in BEYOND.items())
    out += '<div class="live" id="liveeq" aria-live="off"></div>\n</div>\n'
    out += controls() + "</div>\n</section>\n"
    return out

VDIV = [(1e-3, "1 mV"), (2e-3, "2 mV"), (5e-3, "5 mV"), (1e-2, "10 mV"), (2e-2, "20 mV"), (5e-2, "50 mV"), (0.1, "0.1 V"), (0.2, "0.2 V"), (0.5, "0.5 V"), (1, "1 V"), (2, "2 V"), (5, "5 V")]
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
    out += '<div class="scopegrid">\n'
    out += ('<div><div class="fig"><canvas id="scopecv" role="img" aria-label="Rolling oscilloscope: the sources and v sub o against time, with the rails dashed"></canvas>'
            '<div class="legend" id="legend"></div></div>'
            '<p class="ts2">Rolling display of the last three periods of the slowest source (2 ms when every source is DC), scrolled slower than real time so it can be read. '
            'Dashed orange: the rails the model uses; when they are off the chosen scale the plot says so. Wider traces are drawn first, so traces that lie on each other show as nested stripes; a dashed trace gets a background-coloured edge so it stays visible on top of another. v<sub>o</sub> is a second blue, deeper than v<sub>s</sub> in the light theme and paler in the dark one, and thinner than v<sub>s</sub>. '
            '<span id="slow" class="q-w" hidden>This circuit needs more steps than one frame allows, because of <span id="slowwhy"></span>, so the scroll runs about <span id="slowf">1</span>× slower than the speed setting. '
            'The time step is kept, so every value is as accurate as at full speed.</span></p></div>\n')
    out += ('<div id="xywrap"><div class="fig"><canvas id="xy" role="img" aria-label="Transfer plot: v sub o against the input, with the model transfer curve dashed"></canvas></div>'
            '<p class="ts2">v<sub>o</sub> against v<sub>s</sub>. Dashed grey: the model’s DC transfer curve '
            '(the gain line clipped at the rails, or the comparator and Schmitt steps); solid, in v<sub>o</sub>’s blue from the scope: the run; the dot is the point now.</p></div>\n</div>\n')
    out += '<div class="boxes">' + box("vs", "v<sub>s</sub> range in the window", "max to min") + box("vo", "v<sub>o</sub> range in the window", "")
    out += box("g", "gain v<sub>o</sub>/v<sub>s</sub>", "") + box("fc", "closed-loop f<sub>−3dB</sub>", "") + box("pl", "average p absorbed by R<sub>L</sub>", "v<sub>o</sub>²/R<sub>L</sub> over the window")
    out += box("st", "status", "now") + "</div>\n</section>\n"
    return out

# Experiments: setup, predict, "what you should see". Numbers marked {key} come from EXP_NUMBERS (below, next to page());
# check_opamp.py recomputes every number in this text independently.
BEYOND_TAG = '<a class="beyondtag" href="#real">Beyond C20: uses Real mode</a>'
EXP_TEXT = [
    (1, "Inverting", "Gain is a resistor ratio",
     "R<sub>in</sub> = 10 kΩ, R<sub>f</sub> = 20 kΩ, a 1 V sine at 1 kHz, ideal, ±15 V. Predict the range of v<sub>o</sub>. Then raise R<sub>f</sub>: at what R<sub>f</sub> does the output reach the rails?",
     "Gain −2: v<sub>o</sub> runs from −2 V to 2 V, upside down. The output reaches ±15 V when the gain is −15, at R<sub>f</sub> = 150 kΩ; above that the tops flatten on the dashed rails, the status line turns orange (clipped) and the measured gain falls below the ideal one."),
    (2, "Inverting · Real 741", "Gain-bandwidth product",
     "Gain −10 (R<sub>in</sub> = 10 kΩ, R<sub>f</sub> = 100 kΩ), a 50 mV sine at 50 kHz, Real 741, ±15 V. Predict f<sub>−3dB</sub> and the peak of v<sub>o</sub>.",
     "β = 10/110, so f<sub>−3dB</sub> = (1 + Aβ)·GBW/A = 90.9 kHz. At 50 kHz the gain is 10/√(1 + (50/90.9)²) = 8.76, so v<sub>o</sub> peaks near 0.438 V, not 0.5 V, and the measured gain reads −8.8 against the ideal −10.0. At 90 kHz it falls to about 0.355 V (close to 0.707 × 0.5 V). Pick the TL071 (3 MHz): f<sub>−3dB</sub> = 273 kHz and the 50 kHz peak recovers to about 0.492 V."),
    (3, "Follower · Real 741", "Slew-rate limiting",
     "A ±10 V square at 5 kHz into the follower, Real 741 (SR = 0.5 V/µs), ±15 V. Predict how long each edge takes. Then try a 10 V sine at 20 kHz.",
     "Each 20 V edge is a straight ramp of 20 V ÷ 0.5 V/µs = 40 µs, and the status says slew-limited. The sine’s steepest slope is 2π × 20 kHz × 10 V = 1.26 V/µs, more than SR, so v<sub>o</sub> becomes a triangle of only about 6.2 V peak (SR/4f = 6.25 V). The OPA2134 (20 V/µs) follows both cleanly."),
    (4, "Non-inverting · 741", "Where does v<sub>n</sub> sit?",
     "C20 slide 4’s circuit and values: R<sub>1</sub> = 10 kΩ, R<sub>2</sub> = 20 kΩ, R<sub>in</sub> = 5 kΩ, R<sub>f</sub> = 10 kΩ, with v<sub>s</sub> a 3 V sine at 1 kHz instead of 3 V DC, ideal, ±15 V. Tick “show v<sub>p</sub> and v<sub>n</sub>” above the scope. Predict the v<sub>n</sub> trace.",
     "The divider gives v<sub>p</sub> = ⅔ v<sub>s</sub>, a 2 V peak, and v<sub>o</sub> = 3 v<sub>p</sub> runs from −6 V to 6 V. The dashed v<sub>n</sub> trace (dashes with a background-coloured edge) lies on the wider v<sub>p</sub> trace, not on v<sub>s</sub>, although v<sub>n</sub> is wired only to the R<sub>in</sub>–R<sub>f</sub> divider: that is negative feedback. The Load also picks the 741 for Real mode: switch to Real and tick “show v<sub>p</sub> − v<sub>n</sub>”. It is about 6 mV near each zero crossing of v<sub>o</sub>, where v<sub>o</sub> changes fastest (2π × 1 kHz × 6 V ÷ (2π × 1 MHz) = 6 mV, from the 741’s 1 MHz GBW), and only tens of µV near a peak (6 V ÷ 2 × 10<sup>5</sup> = 30 µV)."),
    (5, "Summing", "Mixing three signals",
     "v<sub>a</sub> = 1 V sine at 1 kHz, v<sub>b</sub> = 0.5 V sine at 2 kHz, v<sub>c</sub> = 0.5 V DC, every resistor 10 kΩ, ideal, ±15 V. Predict the range of v<sub>o</sub>.",
     "v<sub>o</sub> = −(v<sub>a</sub> + v<sub>b</sub> + v<sub>c</sub>). The two sines never peak together (the largest value of sin x + ½ sin 2x is 1.30), so v<sub>o</sub> runs from −1.80 V to 0.799 V. Set R<sub>b</sub> = 5 kΩ: only v<sub>b</sub>’s weight doubles and the range becomes −2.26 V to 1.26 V. The other inputs do not notice: n is held at 0 V."),
    (6, "Difference", "Common mode cancels",
     "R<sub>2</sub>/R<sub>1</sub> = R<sub>4</sub>/R<sub>3</sub> = 2. v<sub>a</sub> = 1 V sine; v<sub>b</sub> = the same sine with a 0.5 V offset. Ideal, ±15 V. Predict v<sub>o</sub>.",
     "The shared sine cancels: v<sub>o</sub> = 2(v<sub>b</sub> − v<sub>a</sub>) = 1 V, flat. Set R<sub>4</sub> = 22 kΩ: the + path gain becomes 22/32 × 3 = 2.06, a 0.0625 V sine leaks through and v<sub>o</sub> runs from 0.969 V to 1.09 V. The equations say “not balanced”."),
    (7, "Integrator", "Square in, triangle out",
     "R<sub>in</sub> = 10 kΩ, C = 100 nF (R<sub>in</sub>C = 1 ms), a ±1 V square at 1 kHz, leak R<sub>f</sub> = 1 MΩ, ideal, ±15 V. Predict the swing of v<sub>o</sub>.",
     "v<sub>o</sub> ramps at 1 V/ms (1 V ÷ 1 ms) for 0.5 ms each way: a 0.5 V peak-to-peak triangle. It starts between 0 and −0.5 V (C began uncharged), and the R<sub>f</sub>C = 100 ms leak slowly centres it on 0 V. A smaller R<sub>f</sub> centres it faster."),
    (8, "Differentiator", "Triangle in, square out, and why R<sub>s</sub> is there",
     "A ±1 V triangle at 1 kHz, C = 100 nF, R<sub>f</sub> = 10 kΩ, R<sub>s</sub> = 1 kΩ, ideal, ±15 V. Predict v<sub>o</sub>. Then set R<sub>s</sub> = 100 Ω, and then switch to Real TL071.",
     "dv<sub>s</sub>/dt = ±4 V/ms, so v<sub>o</sub> = ∓R<sub>f</sub>C × 4 V/ms = ∓4 V, a square. With R<sub>s</sub> = 1 kΩ each corner is rounded over R<sub>s</sub>C = 0.1 ms and the flat tops reach 3.95 V (4 V × tanh 2.5). With R<sub>s</sub> = 100 Ω the corners sharpen and the tops reach 4.00 V. "
     "Real TL071 with R<sub>s</sub> = 100 Ω: after each corner v<sub>o</sub> makes one overshoot, to about {peak} V, and one dip, to about {dip} V, then settles: no sustained ringing. "
     "Why: at high frequency C is a short, so the feedback divider is R<sub>s</sub> and R<sub>f</sub>: β = R<sub>s</sub>/(R<sub>s</sub> + R<sub>f</sub>) = 1/101, a noise gain of 101. "
     "The loop gain Aβ then falls to 1 at about {fx100} kHz, close to the R<sub>s</sub>C corner at 15.9 kHz, where the capacitor’s phase is not yet all gone: a phase margin of about {pm100}°, enough for one overshoot. "
     "With R<sub>s</sub> = 1 kΩ the crossover is about {fx1k} kHz, far above its 1.59 kHz corner, and the phase margin is about {pm1k}°: no overshoot. Switch back to the ideal model and the overshoot disappears at both values of R<sub>s</sub>, because the ideal op-amp has no bandwidth limit."),
    (9, "Schmitt trigger", "Hysteresis",
     "R<sub>1</sub> = 20 kΩ, R<sub>2</sub> = 10 kΩ, V<sub>ref</sub> = 0, an 8 V sine at 1 kHz, ideal, ±15 V. Predict where v<sub>o</sub> switches. Then set V<sub>ref</sub> = 3 V.",
     "V<sub>T±</sub> = ±15 V × 10/30 = ±5 V: v<sub>o</sub> drops to −15 V as v<sub>s</sub> rises through 5 V and returns to +15 V as it falls through −5 V. The transfer plot draws the loop. With V<sub>ref</sub> = 3 V the thresholds move to 3 × 20/30 ± 5 = 7 V and −3 V."),
    (10, "Comparator · Real 741", "A 741 is a slow comparator",
     "V<sub>ref</sub> = 0, a 2 V sine at 5 kHz, Real 741, ±15 V. Predict the edge time. Then raise f to 20 kHz.",
     "The Real swing is ±(15 − {hr}) V = ±{vsat10} V, so each edge slews {edge10} V at 0.5 V/µs: {tedge10} µs. At 5 kHz a half-period is 100 µs, so v<sub>o</sub> reaches both rails. At 20 kHz a half-period is only 25 µs: v<sub>o</sub> swings about {swing} V peak to peak, a little under SR × 25 µs = 12.5 V, a triangle that never settles at a rail. "
     "Read the swing, not the level: the triangle stays where the output happened to be when it started, and the v<sub>o</sub> box says so. Comparator chips (LM311, LM339) are built for this speed."),
]
BEYOND_EXPS = {2, 3, 8, 10}
def sec_experiments(nums):
    """The experiments section: the worksheet fields and the ten cards (setup, prediction box, Load, what you should see)."""
    out = '<section id="experiments">\n<p class="kicker">Experiments</p>\n<h2>Ten experiments: predict, then load and check</h2>\n'
    out += ('<p>Write your prediction in each box before you press Load. The answers stay in this browser (under this lab’s own key) and '
            '<b>Export worksheet</b> saves them, with your name, as a text file to hand in. Load shows the experiment above the lab, so you can read it while you work.</p>\n'
            '<div class="ws"><label>Name <input type="text" data-k="name" maxlength="80" aria-label="your name"></label>'
            '<label>Section <input type="text" data-k="section" maxlength="40" aria-label="your section"></label>'
            '<label>Date <input type="date" data-k="date" aria-label="date"></label>'
            '<button type="button" id="wsexp">Export worksheet</button></div>\n<p class="ionote" id="wsnote" role="status"></p>\n<div class="sumgrid">\n')
    for n, tag, title, body, see in EXP_TEXT:
        see = see.format(**nums)
        out += ('<div class="xp" data-n="%d"><p class="kicker">Experiment %d · %s</p><b>%s</b>%s<p class="xtext">%s</p>'
                '<label class="pred">Your prediction<textarea data-k="e%d" rows="2" maxlength="4000" aria-label="your prediction for experiment %d"></textarea></label>'
                '<button type="button" class="pri" data-exp="%d">Load the setup</button>'
                '<details><summary>What you should see</summary><p>%s</p></details></div>\n') % (
                n, n, tag, title, (" " + BEYOND_TAG) if n in BEYOND_EXPS else "", body, n, n, n, see)
    out += "</div>\n</section>\n"
    return out

def sec_real():
    """What Real mode adds beyond C20's ideal op-amp, one worked number each (741 values unless named)."""
    rows = [
        ("Open-loop gain A, in dB", "A = 2 × 10<sup>5</sup> (741) is 20 log<sub>10</sub>(2 × 10<sup>5</sup>) = 106 dB. The lab shows A in one form, 2 × 10<sup>5</sup>."),
        ("Gain-bandwidth product GBW", "Above its pole the gain falls as GBW/f: the 741’s pole is at GBW/A = 1 MHz ÷ 2 × 10<sup>5</sup> = 5 Hz, and at 50 kHz |A| ≈ 1 MHz ÷ 50 kHz = 20."),
        ("Feedback factor β and noise gain 1/β", "β is the fraction of v<sub>o</sub> fed back to v<sub>n</sub>: β = R<sub>in</sub>/(R<sub>in</sub> + R<sub>f</sub>). For R<sub>in</sub> = 10 kΩ, R<sub>f</sub> = 100 kΩ, β = 10/110 and 1/β = 11, while the signal gain is −10."),
        ("Closed-loop f<sub>−3dB</sub>", "f<sub>−3dB</sub> = (1 + Aβ)·GBW/A ≈ β·GBW = 1 MHz ÷ 11 = 90.9 kHz for that inverting amplifier (Experiment 2)."),
        ("The one-pole model", "dv<sub>o</sub>/dt = ω<sub>p</sub>(A(v<sub>p</sub> − v<sub>n</sub>) − v<sub>o</sub>), ω<sub>p</sub> = 2π × 5 Hz: a gain A that rolls off at −20 dB per decade above 5 Hz."),
        ("Slew rate SR", "|dv<sub>o</sub>/dt| ≤ 0.5 V/µs: a 20 V step takes 20 V ÷ 0.5 V/µs = 40 µs, and a 10 V-peak sine is followed only up to SR/(2π × 10 V) = 7.96 kHz."),
        ("Output current limit I<sub>lim</sub>", "|i<sub>o</sub>| ≤ 25 mA: into R<sub>L</sub> = 100 Ω the output can reach only 25 mA × 100 Ω = 2.5 V (less when the feedback resistors also draw current)."),
        ("Why v<sub>p</sub> − v<sub>n</sub> becomes millivolts", "In size, |v<sub>p</sub> − v<sub>n</sub>| = |v<sub>o</sub>|/|A(f)|. At DC that is 6 V ÷ 2 × 10<sup>5</sup> = 30 µV, close enough to 0. At 50 kHz |A| ≈ 20, so a 0.438 V peak output needs about 0.438 V ÷ 20 = 22 mV peak between the inputs: v<sub>n</sub> = v<sub>p</sub> is only approximate."),
    ]
    out = '<section id="real">\n<p class="kicker">Real mode</p>\n<h2>What Real mode adds to C20’s ideal op-amp</h2>\n'
    out += '<p>C20 treats the op-amp as ideal. The Real (one pole) model adds the quantities below; Experiments 2, 3, 8 and 10, which follow, use them and are marked “Beyond C20”.</p>\n<div class="sumgrid">\n'
    out += "".join('<div class="row c-blue"><b>%s</b><small>%s</small></div>\n' % r for r in rows)
    out += "</div>\n</section>\n"
    return out

def sec_io():
    """The saving section: what is saved where, Export and Import, and example refusals."""
    out = '<section id="saving">\n<p class="kicker">Saving</p>\n<h2>Save, export and import</h2>\n<div class="grid"><div class="side">\n'
    out += ('<p>The lab saves its settings in this browser under its own key, <b>opamp-lab-v4</b>, and the worksheet under <b>opamp-lab-v4-worksheet</b>; it touches no other key. '
            '<b>Export</b> writes the settings to a file; <b>Import</b> reads a file back. Every value is checked against its control before anything changes: '
            'a value out of range, of the wrong type or off the slider’s stops refuses the whole file, the message names the value and the reason, and the lab stays as it was. '
            'The experiments load through the same check.</p>\n'
            '<div class="runrow"><button id="expbtn" type="button">Export settings</button>'
            '<label class="filebtn">Import settings <input type="file" id="impfile" accept="application/json,.json"></label></div>\n'
            '<p class="ionote" id="ionote" role="status"></p>\n</div>\n')
    out += ('<div class="side"><h3>Example refusals (as the page words them)</h3><ul class="sum">'
            '<li>Import refused: Inverting amplifier R<sub>f</sub> = 5 GΩ is not one of the slider values (100 Ω to 100 MΩ). Nothing changed.</li>'
            '<li>Import refused: Inverting amplifier v<sub>s</sub> level = 0.42 V is not on the 0.05 V steps of its slider. Nothing changed.</li>'
            '<li>Import refused: the part is named 741 but its SR is 13 V/µs (the 741 has 0.5 V/µs); name it “custom” or use the part’s values. Nothing changed.</li>'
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
.lg-vb::before,.lg-vp::before{background:var(--tr2)}.lg-vc::before,.lg-vr::before{background:var(--tr3)}.lg-vn::before{background:none;border-top:3px dashed var(--tr4);height:0}
.lg-vo::before{background:var(--c-vo)}.lg-rail::before{background:none;border-top:2px dashed var(--c-out);height:0}
.lg-vs::before,.lg-va::before{height:6px;vertical-align:2px}
.lg-vd::before{background:none;border-top:3px dotted var(--tr3);height:0}
.stline{margin:4px 0 0;padding:5px 10px;font-size:17px;font-weight:600;border-left:5px solid var(--c-in);background:var(--panel);overflow-wrap:anywhere}
.stline.warn{border-left-color:var(--c-out);background:var(--t-out)}.stline.info{border-left-color:var(--ink2)}
.ctlnote{min-height:0;margin:0 0 6px;font-size:15px;font-weight:600}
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
.bxl{font-size:14px;font-weight:700;color:var(--ink2)}.bxv{display:block;font-size:18px;font-weight:700;margin:2px 0}.bxs{font-size:14px;color:var(--ink2)}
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
            'Presets are representative datasheet values (carried from v3.1.1): 741 A = 2 × 10<sup>5</sup>, 1 MHz, 0.5 V/µs, 25 mA; LM358 10<sup>5</sup>, 1 MHz, 0.3 V/µs, 40 mA; '
            'TL071 2 × 10<sup>5</sup>, 3 MHz, 13 V/µs, 40 mA; OPA2134 10<sup>6</sup>, 8 MHz, 20 V/µs, 40 mA.</p>'
            '<p><b>Signs</b>: every voltage from ground. Each current is drawn with one reference arrow and shown with its sign; a negative value flows against its arrow. '
            'i<sub>o</sub> is the current out of the op-amp’s output pin. Source power is the power a source delivers; element power is the power it absorbs; the two totals are shown equal.</p>'
            '<p><b>Numbers</b>: three significant figures, every value worked out before rounding; gains to one decimal. A negative value put into a formula is shown in parentheses. '
            'Values smaller than 10<sup>−10</sup> of the circuit’s largest voltage (or current, or power) are round-off and show as 0. Readouts in the figure are the values now; '
            'the boxes under the scope cover the window after the start-up. The engine steps the capacitor with the input taken as a ramp across each step, so a ramp input has no step-size lag. '
            'Schematics are not to scale.</p></div>\n')

# Numbers in the experiment text marked {key}: computed by check_opamp.py from an independent RK4 solution of the
# one-pole model (and checked against the lab's own run); check_opamp.py fails if any of them no longer agrees.
EXP_NUMBERS = {"peak": "4.41", "dip": "3.98", "fx100": "33", "pm100": "64.5", "fx1k": "273", "pm1k": "90", "swing": "12.3"}
EXP10_VCC, EXP10_SR_V_PER_US = 15, 0.5   # Experiment 10 setup: ±15 V, 741 slew rate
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
    foot = ('<footer class="ts2 vfoot"><span id="ver">%s · released %s · author Claude Code · owner Douglas Jussaume, University of Tulsa ECE</span></footer>\n' % (VERSION, RELEASED))
    return head + DEFS + top + body + foot + "</main>\n<script>" + js + "</script>\n</body></html>\n"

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
