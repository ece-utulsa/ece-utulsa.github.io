#!/usr/bin/env python3
"""Independent recomputation of the numbers of C16 Thévenin and Norton: Harder Cases v2.0.0 (Week 5,
C16_TheveninNortonHarder/, the page Doug played and approved on 30 Dec 2026), Interactive Lecture Standard C-4.

Usage: python3 tests/independent_check_c16.py
Every circuit on the page is solved here by modified nodal analysis (a general complex MNA written below: resistors,
impedances, independent sources and the four dependent sources), not by the loop equations the lecture teaches and not
by the lecture's checkModel. For each circuit: the open-circuit voltage, the short-circuit current, the Thévenin
resistance or impedance from a separate test-source solve with the independent sources off, the controlling variables
in each state and the branch currents the narration names; slide 4's power balance; the predict question, Your turn,
the exit ticket and the four experiments. Each value is compared, at the decimals the page prints, with the text the
page shows (page.html, notes.json and lecture.js). Last, the lab: every setting its three sliders allow
(61 × 21 × 40 = 51,240) is solved by MNA with the load in place and compared with V_oc/(R_Th + R_L) from separate open,
short and test-source solves, and R_Th with the page's closed form 3 + (6/4)/(1/4 + g).
Exit status 0 when every number agrees.
"""
import cmath
import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = 'C16_TheveninNortonHarder'
W = 1000.0                                   # rad/s, slides 5 and 6
ROWS, BAD = [], []


def text(name):
    """Text of a file in the lecture folder."""
    return open(os.path.join(HERE, LEC, name), encoding='utf-8').read()


PAGE = text('page.html')
NOTES = ' '.join(' '.join(s) for s in json.load(open(os.path.join(HERE, LEC, 'notes.json'), encoding='utf-8'))['slides'])
LECTURE = text('lecture.js')
ALL = PAGE + NOTES + LECTURE


def solve(A, b):
    """Gaussian elimination with partial pivoting (complex)."""
    n = len(b)
    M = [list(A[i]) + [b[i]] for i in range(n)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        assert abs(M[p][c]) > 1e-12, 'singular'
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c and M[r][c] != 0:
                f = M[r][c] / M[c][c]
                M[r] = [x - f * y for x, y in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]


def mna(nodes, parts):
    """Node voltages and source currents of a circuit. nodes: names other than '0'. parts: tuples
    ('Z', a, b, Z) impedance; ('V', a, b, V, name) voltage source, + at a (its current, a to b through it, is returned
    as name); ('I', a, b, J) current J from a to b through the source; ('VCVS', a, b, c, d, mu) V(a) − V(b) = mu (V(c) − V(d));
    ('VCCS', a, b, c, d, g) current g (V(c) − V(d)) from a to b through the source; ('CCVS', a, b, name, r) V(a) − V(b) = r ·
    I(name); ('CCCS', a, b, name, beta) current beta · I(name) from a to b. A controlling current I(name) is a voltage
    source's current (a 0 V source in series measures a branch)."""
    idx = {n: i for i, n in enumerate(nodes)}
    vs = [p for p in parts if p[0] in ('V', 'VCVS', 'CCVS')]
    names = {}
    for k, p in enumerate(vs):
        names[p[4] if p[0] == 'V' else 'x%d' % k] = len(nodes) + k
    n = len(nodes) + len(vs)
    A = [[0j] * n for _ in range(n)]
    b = [0j] * n
    N = lambda x: idx.get(x)
    for k, p in enumerate(vs):
        row = len(nodes) + k
        a, c = N(p[1]), N(p[2])
        for node, s in ((a, 1), (c, -1)):
            if node is not None:
                A[node][row] += s                    # source current leaves a's KCL row (out of a into the source)
                A[row][node] += s
        if p[0] == 'V':
            b[row] = p[3]
        elif p[0] == 'VCVS':
            for node, s in ((N(p[3]), -p[5]), (N(p[4]), p[5])):
                if node is not None:
                    A[row][node] += s
        else:                                        # CCVS
            A[row][names[p[3]]] -= p[4]
    for p in parts:
        if p[0] == 'Z':
            a, c, y = N(p[1]), N(p[2]), 1 / p[3]
            for i, j, s in ((a, a, 1), (c, c, 1), (a, c, -1), (c, a, -1)):
                if i is not None and j is not None:
                    A[i][j] += s * y
        elif p[0] == 'I':
            a, c = N(p[1]), N(p[2])
            if a is not None:
                b[a] -= p[3]
            if c is not None:
                b[c] += p[3]
        elif p[0] == 'VCCS':
            a, c = N(p[1]), N(p[2])
            for row, s in ((a, 1), (c, -1)):
                if row is None:
                    continue
                for node, t in ((N(p[3]), 1), (N(p[4]), -1)):
                    if node is not None:
                        A[row][node] += s * t * p[5]
        elif p[0] == 'CCCS':
            a, c = N(p[1]), N(p[2])
            for row, s in ((a, 1), (c, -1)):
                if row is not None:
                    A[row][names[p[3]]] += s * p[4]
    x = solve(A, b)
    out = {nd: x[i] for nd, i in idx.items()}
    out['0'] = 0j
    out.update({nm: -x[i] for nm, i in names.items()})   # current from + to − through the source's outside circuit sign: a→b inside
    return out


def thevenin(build):
    """V_oc, I_sc and Z_Th (test source, independent sources off) of a circuit with terminals 'a' and '0'.
    build(state) returns (nodes, parts) for state 'open', 'short' (a 0 V source 'sc' from a to 0) or 'test' (1 A into a)."""
    o = mna(*build('open'))
    s = mna(*build('short'))
    t = mna(*build('test'))
    return o, s, t, o['a'], -s['sc'], t['a'] / 1.0


def row(what, got, shown, dp, where=None):
    """Compare a recomputed value with the number the page prints (to dp decimals) and, if given, find the text."""
    ok = abs(got - shown) <= 0.5 * 10 ** -dp + 1e-9
    found = where is None or where in ALL
    ROWS.append((what, got, shown, ok and found))
    if not ok or not found:
        BAD.append('%s: computed %r, page %r%s' % (what, got, shown, '' if found else ', text "%s" not found' % where))


def pol(z):
    """Magnitude and angle (degrees) of z."""
    return abs(z), math.degrees(cmath.phase(z))


# ── Slide 2: 18 V, 3 Ω, 6 Ω (i_x down, measured by a 0 V source), 6i_x (+ toward a), 4 Ω to a
def s2(state):
    parts = [('V', 's', '0', 18, 'vs'), ('Z', 's', 'n1', 3), ('Z', 'n1', 'm', 6), ('V', 'm', '0', 0, 'ix'),
             ('CCVS', 'n2', 'n1', 'ix', 6), ('Z', 'n2', 'a', 4)]
    return state_parts(['s', 'n1', 'm', 'n2', 'a'], parts, state)


def state_parts(nodes, parts, state, kill=('vs',)):
    """The circuit in state open, short or test (independent voltage sources named in kill set to 0)."""
    if state == 'short':
        return nodes, parts + [('V', 'a', '0', 0, 'sc')]
    if state == 'test':
        return nodes, [('V',) + p[1:3] + (0,) + p[4:] if p[0] == 'V' and p[4] in kill else p for p in parts] + [('I', '0', 'a', 1)]
    return nodes, parts


o, s, t, Voc, Isc, Zt = thevenin(s2)
ixo, ixs = o['ix'].real, s['ix'].real
row('slide 2 open i_x (A)', -ixo, 2, 9, 'i x is 2 amperes')
row('slide 2 V_oc (V)', Voc.real, 24, 9, '24 volts')
row('slide 2 shorted i_x (A)', -ixs, 1, 9, 'i x is 1 ampere')
row('slide 2 shorted i_1 = 4 i_x (A)', (18 - s['n1'].real) / 3 / -ixs, 4, 9, 'i 1 equal to 4 times i x')
row('slide 2 I_sc = 3 i_x (A)', Isc.real, 3, 9, 'the short-circuit current is 3 amperes')
row('slide 2 R_Th = V_oc/I_sc (Ω)', (Voc / Isc).real, 8, 9, '8 ohms')
row('slide 2 R_Th by test source (Ω)', Zt.real, 8, 9)
row('slide 2 R_Th with the source wrongly off (Ω)', 3 * 6 / 9 + 4, 6, 9, 'plus 4: 6 ohms')

# ── Slide 3: 30 V, 5 Ω, 20 Ω (i down), 2 Ω, 0.25 v_1 from node 2 down, 3 Ω to a
def s3(state, V=30, g=0.25, RL=None):
    parts = [('V', 's', '0', V, 'vs'), ('Z', 's', 'n1', 5), ('Z', 'n1', '0', 20), ('Z', 'n1', 'n2', 2),
             ('VCCS', 'n2', '0', 'n1', '0', g), ('Z', 'n2', 'a', 3)]
    if RL is not None:
        parts = parts + [('Z', 'a', '0', RL)]
    return state_parts(['s', 'n1', 'n2', 'a'], parts, state)


o, s, t, Voc, Isc, Zt = thevenin(s3)
io, is_ = o['n1'].real / 20, s['n1'].real / 20
row('slide 3 open i (A)', io, 0.6, 9, 'i is 0.6 amperes')
row('slide 3 open v_1 (V)', o['n1'].real, 12, 9, 'v 1 is 12 volts')
row('slide 3 open i_2 = 5i (A)', 0.25 * o['n1'].real / io, 5, 9, 'so i 2 is 5 i')
row('slide 3 open i_1 = 6i (A)', (30 - o['n1'].real) / 5 / io, 6, 9, 'so i 1 is 6 i')
row('slide 3 V_oc = 10i (V)', Voc.real, 6, 9, 'is 10 i, 6 volts')
row('slide 3 shorted i (A)', is_, 0.5, 9, 'i is 0.5 amperes')
row('slide 3 shorted v_1 (V)', s['n1'].real, 10, 9, 'v 1 is 10 volts')
row('slide 3 shorted I_sc = 2i', Isc.real / is_, 2, 9, 'the short-circuit current is 2 i')
row('slide 3 shorted i_2 = 7i', (Isc.real + 0.25 * s['n1'].real) / is_, 7, 9, 'i 2 is 7 i')
row('slide 3 shorted i_1 = 8i', (30 - s['n1'].real) / 5 / is_, 8, 9, 'i 1 is 8 i')
row('slide 3 I_sc (A)', Isc.real, 1, 9, 'the short-circuit current is 1 ampere')
row('slide 3 R_Th (Ω)', (Voc / Isc).real, 6, 9, '6 volts over 1 ampere, 6 ohms')
row('slide 3 R_Th by test source (Ω)', Zt.real, 6, 9)
row('slide 3 R_Th wrongly off (Ω)', 5 * 20 / 25 + 2 + 3, 9, 9, '9 ohms, which is wrong')
row('slide 3 dependent current open (A)', 0.25 * o['n1'].real, 3, 9, 'draws 3 amperes')
row('slide 3 dependent current shorted (A)', 0.25 * s['n1'].real, 2.5, 9, '2.5 amperes')

# ── Slide 4: 4 Ω across a–b, 2 Ω from a to node 1, 8 Ω node 1 down (i_x), 3i_x up into node 1; 1 V test at a
parts4 = [('V', 'a', '0', 1, 'vt'), ('Z', 'a', '0', 4), ('Z', 'a', 'n1', 2), ('Z', 'n1', 'm', 8), ('V', 'm', '0', 0, 'ix'),
          ('CCCS', '0', 'n1', 'ix', 3)]
r4 = mna(['a', 'n1', 'm'], parts4)
ix4 = -r4['ix'].real                          # current down the 8 Ω (into the 0 V source at its + end)
itest = r4['vt'].real                         # current the 1 V source drives into terminal a
i1 = (1 - r4['n1'].real) / 2
row('slide 4 i_3 in the 4 Ω (A)', 1 / 4, 0.25, 9, 'a quarter of an ampere')
row('slide 4 i_x (A)', ix4, 0.25, 9, 'i x is a quarter of an ampere')
row('slide 4 i_1 (A)', i1, -0.5, 9, 'i 1 is minus half an ampere')
row('slide 4 i_test (A)', itest, -0.25, 9, 'minus 0.25 amperes')
row('slide 4 R_Th (Ω)', 1 / itest, -4, 9, 'minus 4 ohms')
row('slide 4 R_Th wrongly off (Ω)', 4 * 10 / 14, 2.86, 2, '2.86 ohms')
pres = 1 ** 2 / 4 + i1 ** 2 * 2 + ix4 ** 2 * 8
pdep = 3 * ix4 * r4['n1'].real
row('slide 4 dependent source supplies (W)', pdep, 1.5, 9, '1.5 watts')
row('slide 4 resistors absorb (W)', pres, 1.25, 9, '1.25 watts')
row('slide 4 delivered to the test source (W)', -1 * itest, 0.25, 9, 'a quarter of a watt')
row('slide 4 balance supplied − absorbed (W)', pdep - pres, 0.25, 9)

# ── Slide 5: 20∠0° through 4 Ω, 250 µF across, 3 mH to a, ω = 1000 rad/s
ZC, ZL5 = 1 / (1j * W * 250e-6), 1j * W * 3e-3


def s5(state):
    parts = [('V', 's', '0', 20, 'vs'), ('Z', 's', 'n1', 4), ('Z', 'n1', '0', ZC), ('Z', 'n1', 'a', ZL5)]
    return state_parts(['s', 'n1', 'a'], parts, state)


o, s, t, Voc, Isc, Zt = thevenin(s5)
row('slide 5 Z_C imaginary (Ω)', ZC.imag, -4, 9, 'minus j 4 ohms')
row('slide 5 Z_L imaginary (Ω)', ZL5.imag, 3, 9, 'j 3 ohms')
row('slide 5 |V_oc| (V)', abs(Voc), 14.14, 2, '14.14')
row('slide 5 angle V_oc (°)', pol(Voc)[1], -45, 9, '14.14∠−45°')
row('slide 5 V_oc real (V)', Voc.real, 10, 9)
row('slide 5 V_oc imag (V)', Voc.imag, -10, 9)
row('slide 5 |I_sc| (A)', abs(Isc), 6.325, 3, '6.325')
row('slide 5 angle I_sc (°)', pol(Isc)[1], -71.57, 2, '−71.57°')
row('slide 5 Z_Th real (Ω)', Zt.real, 2, 9, '2 + j1')
row('slide 5 Z_Th imag (Ω)', Zt.imag, 1, 9)
row('slide 5 |Z_Th| (Ω)', abs(Zt), 2.236, 3, '2.236∠26.57°')
row('slide 5 angle Z_Th (°)', pol(Zt)[1], 26.57, 2)
row('slide 5 4 ∥ −j4 real (Ω)', (4 * ZC / (4 + ZC)).real, 2, 9, '2 minus j 2 ohms')
row('slide 5 4 ∥ −j4 imag (Ω)', (4 * ZC / (4 + ZC)).imag, -2, 9)
row('slide 5 Z_Th = V_oc/I_sc real (Ω)', (Voc / Isc).real, 2, 9)
row('slide 5 Y_N real (℧)', (1 / Zt).real, 0.4, 9, '0.4 − j0.2')
row('slide 5 Y_N imag (℧)', (1 / Zt).imag, -0.2, 9)
row('slide 5 L_Th (mH)', Zt.imag / W * 1e3, 1, 9, 'a 1 millihenry coil')
row('slide 5 |I_N||Z_Th| = |V_Th| (V)', abs(Isc) * abs(Zt), 14.14, 2, '6.325 times 2.236 is 14.14')
row('slide 5 lag of I_N behind V_Th (°)', pol(Voc)[1] - pol(Isc)[1], 26.57, 2, 'by 26.57 degrees')
row('slide 5 I_sc lags the source (°)', -pol(Isc)[1], 71.57, 2, 'lags the source by 71.57 degrees')

# ── Slide 6: the same source, 4 Ω and capacitor; 0.5 V_1 (+ toward the coil) in series with 4 mH (j4 Ω) to a
ZL6 = 1j * W * 4e-3


def s6(state):
    parts = [('V', 's', '0', 20, 'vs'), ('Z', 's', 'n1', 4), ('Z', 'n1', '0', ZC), ('VCVS', 'n2', 'n1', 'n1', '0', 0.5),
             ('Z', 'n2', 'a', ZL6)]
    return state_parts(['s', 'n1', 'n2', 'a'], parts, state)


o, s, t, Voc, Isc, Zt = thevenin(s6)
IC = s['n1'] / ZC
row('slide 6 Z_L imaginary (Ω)', ZL6.imag, 4, 9, 'j 4 ohms')
row('slide 6 |V_oc| (V)', abs(Voc), 21.21, 2, '21.21∠−45°')
row('slide 6 angle V_oc (°)', pol(Voc)[1], -45, 9)
row('slide 6 shorted V_1 real (V)', s['n1'].real, 16, 9)
row('slide 6 shorted V_1 imag (V)', s['n1'].imag, 8, 9)
row('slide 6 |I_C| shorted (A)', abs(IC), 4.472, 3, '4.472∠116.57°')
row('slide 6 angle I_C (°)', pol(IC)[1], 116.57, 2)
row('slide 6 I_sc = −1.5 I_C real (A)', (-1.5 * IC).real, Isc.real, 9)
row('slide 6 i_1 = −0.5 I_C real (A)', ((20 - s['n1']) / 4).real, (-0.5 * IC).real, 9)
row('slide 6 |I_sc| (A)', abs(Isc), 6.708, 3, '6.708∠−63.43°')
row('slide 6 angle I_sc (°)', pol(Isc)[1], -63.43, 2)
row('slide 6 Z_Th real (Ω)', Zt.real, 3, 9, '3 + j1')
row('slide 6 Z_Th imag (Ω)', Zt.imag, 1, 9)
row('slide 6 |Z_Th| (Ω)', abs(Zt), 3.162, 3, '3.162∠18.43°')
row('slide 6 angle Z_Th (°)', pol(Zt)[1], 18.43, 2)
row('slide 6 Z_Th = V_oc/I_sc imag (Ω)', (Voc / Isc).imag, 1, 9)
row('slide 6 Y_N real (℧)', (1 / Zt).real, 0.3, 9, '0.3 − j0.1')
row('slide 6 Y_N imag (℧)', (1 / Zt).imag, -0.1, 9)
row('slide 6 wrongly off real (Ω)', (4 * ZC / (4 + ZC) + ZL6).real, 2, 9, '2 + j2')
row('slide 6 wrongly off imag (Ω)', (4 * ZC / (4 + ZC) + ZL6).imag, 2, 9)
row('slide 6 check |I_N||Z_Th| (V)', abs(Isc) * abs(Zt), 21.21, 2, '6.708 times 3.162 is 21.21')
row('slide 6 lag (°)', pol(Voc)[1] - pol(Isc)[1], 18.43, 2, 'by 18.43 degrees')

# ── Predict, Your turn, exit ticket
zp = 10 / cmath.rect(2, math.radians(-30))
row('predict |Z| (Ω)', abs(zp), 5, 9, '5∠30°')
row('predict angle (°)', pol(zp)[1], 30, 9)
row('predict R (Ω)', zp.real, 4.33, 2, '4.33 + j2.5')
row('predict X (Ω)', zp.imag, 2.5, 9)


def yt(state):
    parts = [('V', 's', '0', 16, 'vs'), ('Z', 's', 'n1', 4), ('Z', 'n1', 'm', 4), ('V', 'm', '0', 0, 'ix'),
             ('CCVS', 'n2', 'n1', 'ix', 2), ('Z', 'n2', 'a', 1)]
    return state_parts(['s', 'n1', 'm', 'n2', 'a'], parts, state)


o, s, t, Voc, Isc, Zt = thevenin(yt)
row('Your turn V_oc (V)', Voc.real, 12, 9, "k: 'voc', name: 'V_oc', ans: 12")
row('Your turn I_sc (A)', Isc.real, 3, 9, "k: 'isc', name: 'I_sc', ans: 3")
row('Your turn R_Th (Ω)', (Voc / Isc).real, 4, 9, "k: 'rth', name: 'R_Th', ans: 4")
row('Your turn R_Th by test source (Ω)', Zt.real, 4, 9)
row('Your turn shorted i_x (A)', -s['ix'].real, 0.5, 9, 'i_x = 0.5 A')
row('Your turn wrong: middle 4 Ω voltage (V)', o['n1'].real, 8, 9, "k: 'voc', val: 8")
row('Your turn wrong: subtracted (V)', o['n1'].real - 2 * -o['ix'].real, 4, 9, "k: 'voc', val: 4")
row('Your turn wrong: open i_x kept (A)', (8 + 2 * 2) / 1, 12, 9, "k: 'isc', val: 12")
row('Your turn wrong: source off (Ω)', 4 * 4 / 8 + 1, 3, 9, "k: 'rth', val: 3")
row('exit 1 R_Th (Ω)', 2 / -0.4, -5, 9, 'data-ans="-5"')
row('exit 2 slide 3 wrongly off (Ω)', 5 * 20 / 25 + 2 + 3, 9, 9, 'data-ans="9"')
q3 = 10 / (3 + 4j)
row('exit 3 |I_N| (A)', abs(q3), 2, 9, 'data-ans="2"')
row('exit 4 angle I_N (°)', pol(q3)[1], -53.13, 2, 'data-ans="-53.13"')

# ── Experiments and the lab (every slider setting)
def lab(V, g, RL):
    """Load current with the load in place, and V_oc, I_sc, R_Th by separate solves."""
    ld = mna(*s3('open', V, g, RL))
    o, s, t, Voc, Isc, Zt = thevenin(lambda st: s3(st, V, g))
    return (ld['a'] / RL).real, Voc.real, Isc.real, Zt.real


i, Voc, Isc, R = lab(30, 0.25, 6)
row('experiment 1 i_L (A)', i, 0.5, 9, 'Both give 0.5 A')
row('experiment 1 v_L (V)', i * 6, 3, 9, '3 V')
row('experiment 1 P_L (W)', i * i * 6, 1.5, 9, '1.5 W')
i, Voc, Isc, R = lab(0, 0.25, 6)
row('experiment 2 R_Th (Ω)', R, 6, 9, 'stays 6 Ω')
row('experiment 2 V_oc (V)', Voc, 0, 9)
i, Voc, Isc, R = lab(30, 0, 6)
row('experiment 3 V_oc (V)', Voc, 24, 9, '24 V')
row('experiment 3 R_Th (Ω)', R, 9, 9, '9 Ω = 5 ∥ 20 + 2 + 3')
row('experiment 3 V_oc/I_sc (Ω)', Voc / Isc, 9, 9)
i, Voc, Isc, R = lab(60, 0.25, 4)
row('experiment 4 V_oc (V)', Voc, 12, 9, '12 V (twice 6 V')
row('experiment 4 R_Th (Ω)', R, 6, 9, '6 Ω, unchanged')
row('experiment 4 i_L (A)', i, 1.2, 9, '1.2 A')

rng = {k: re.search(r'id="%s"[^>]*' % k, PAGE).group(0) for k in ('Vs', 'g', 'RL')}
attr = lambda k, a: float(re.search(r'%s="([^"]+)"' % a, rng[k]).group(1))
grid = {k: (attr(k, 'min'), attr(k, 'max'), attr(k, 'step')) for k in rng}
assert grid == {'Vs': (0, 60, 1), 'g': (0, 1, 0.05), 'RL': (1, 40, 1)}, grid
worst, n = 0.0, 0
for gi in range(21):
    g = round(gi * 0.05, 2)
    o, s, t, _, _, Zt = thevenin(lambda st: s3(st, 1, g))      # per volt of V_s (the circuit is linear in V_s)
    form = 3 + (6 / 4) / (1 / 4 + g)
    worst = max(worst, abs(Zt.real - form))
    for V in range(61):
        for RL in range(1, 41):
            ld = mna(*s3('open', V, g, RL))
            iL = (ld['a'] / RL).real
            iE = (V * o['a'].real) / (Zt.real + RL)
            worst = max(worst, abs(iL - iE))
            n += 1
ROWS.append(('lab: %d settings, load current both ways and R_Th closed form, worst difference %.2e' % (n, worst), worst, 0, worst < 1e-9))
if worst >= 1e-9:
    BAD.append('lab worst difference %g' % worst)

for what, got, shown, ok in ROWS:
    print('%-4s %-62s %s' % ('ok' if ok else 'BAD', what, shown))
print('%d numbers, %d disagree' % (len(ROWS), len(BAD)))
for b in BAD:
    print('  - ' + b)
sys.exit(1 if BAD else 0)
