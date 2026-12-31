#!/usr/bin/env python3
"""Independent check of every number C15 v2.0.0 (Thévenin and Norton equivalents) shows. Developer test, not acceptance.

Usage: python3 tests/independent_check_c15.py
Each circuit is solved here by nodal analysis (modified nodal analysis with numpy), not by the page's own steps:
  - Type 1 (slide 3), Type 2 (slide 4, the dependent source 0.5 i_x), Type 3 (slide 5, the dependent source 0.25 v_ab):
    open-circuit voltage, short-circuit current, the resistance seen with a 1 A test source, and the slides' own
    intermediate values (i_x, i, v_1, the wrong answers 4.4 Ω and 6 Ω);
  - the predict question, slide 6's load table and power bars (7 px per W) and its peak, the exit ticket, Your turn;
  - the lab: every slider setting (V_s 0..72 V, I_s 0..6 A step 0.5, R_L 1..40 Ω: 37,960 settings), the original circuit's
    load current by MNA against the Thévenin equivalent's, and against the page's own labSolve() run in node;
  - the four experiments.
Every compared number is also looked for in the built file as the page writes it. Exit status 1 on any disagreement.
Sign conventions as the page's model: i leaves terminal a, v from a to b; a current source's value flows from its a to b
node through the source. Units V, A, Ω, ℧, W.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
BUILT = os.path.join(SRC, '..', 'Circuit_Lectures', 'Week_05', 'C15_Thevenin_and_Norton_v2.0.15.html')
TOL = 1e-9                                   # agreement of two exact computations
HALF = 0.005                                 # a value printed to 2 decimals is right within this
n_checks = 0
fails = []


def ok(cond, what):
    """Count one check; remember a failure."""
    global n_checks
    n_checks += 1
    if not cond:
        fails.append(what)


def mna(n_nodes, elems):
    """Solve a DC circuit. Nodes 1..n (0 is ground). elems: ('R', a, b, ohms), ('I', a, b, amps) (flows a→b through the
    source), ('V', a, b, volts) (V(a) − V(b) = volts), ('G', a, b, c, d, g) (current g·(V(c) − V(d)) flows a→b),
    ('F', a, b, k, vsrc_index) (current k · i(vsrc) flows a→b, i(vsrc) the current through voltage source vsrc from a
    to b). Returns node voltages (index 0 = ground) and the voltage-source currents."""
    vs = [e for e in elems if e[0] == 'V']
    N = n_nodes + len(vs)
    A = np.zeros((N, N)); z = np.zeros(N)
    def add(r, c, v):
        if r > 0 and c is not None:
            A[r - 1, c] += v
    col = lambda node: node - 1 if node > 0 else None
    for e in elems:
        if e[0] == 'R':
            _, a, b, r = e; g = 1 / r
            for p, q, s in ((a, a, g), (b, b, g), (a, b, -g), (b, a, -g)):
                if p > 0 and q > 0:
                    A[p - 1, q - 1] += s
        elif e[0] == 'I':
            _, a, b, i = e
            if a > 0: z[a - 1] -= i
            if b > 0: z[b - 1] += i
        elif e[0] == 'G':
            _, a, b, c, d, g = e
            for p, sgn in ((a, 1), (b, -1)):
                if p > 0:
                    if c > 0: A[p - 1, c - 1] += sgn * g
                    if d > 0: A[p - 1, d - 1] -= sgn * g
    for k, e in enumerate(vs):
        _, a, b, v = e; r = n_nodes + k
        if a > 0: A[a - 1, r] += 1; A[r, a - 1] += 1
        if b > 0: A[b - 1, r] -= 1; A[r, b - 1] -= 1
        z[r] = v
    for e in elems:
        if e[0] == 'F':
            _, a, b, kk, vi = e; r = n_nodes + vi
            if a > 0: A[a - 1, r] += kk
            if b > 0: A[b - 1, r] -= kk
    x = np.linalg.solve(A, z)
    return np.concatenate(([0.0], x[:n_nodes])), x[n_nodes:]


def thevenin(build, a):
    """Open-circuit voltage, short-circuit current and test-source resistance at terminal node a of build(term),
    where term is 'open', 'short' or 'test' (1 A into a)."""
    v, _ = mna(*build('open')); voc = v[a]
    v, i = mna(*build('short')); isc = i[-1]           # current through the short from a to b (MNA: into its + node a)
    v, _ = mna(*build('test')); rth = (v[a] - voc) / 1.0   # superposition: the 1 A test current adds R_Th × 1 A to V_oc
    return voc, isc, rth


def terminal(elems, a, term):
    """Add the terminal condition at node a (b is ground)."""
    if term == 'short':
        return elems + [('V', a, 0, 0.0)]
    if term == 'test':
        return elems + [('I', 0, a, 1.0)]
    return elems


# ── Type 1, slide 3: 36 V – 6 Ω – node 1; 3 Ω and 2 A (up, into node 1) to b; 6 Ω to a ──────────────────────────
def t1(term, V=36.0, I=2.0, sources=True):
    """Nodes: 1 the source top, 2 node 1, 3 terminal a."""
    e = [('V', 1, 0, V if sources else 0.0), ('R', 1, 2, 6.0), ('R', 2, 0, 3.0), ('I', 0, 2, I if sources else 0.0), ('R', 2, 3, 6.0)]
    return 3, terminal(e, 3, term)
voc, isc, rth = thevenin(t1, 3)
ok(abs(voc - 16) < TOL and abs(isc - 2) < TOL and abs(rth - 8) < TOL and abs(voc / isc - rth) < TOL, 'Type 1: 16 V, 2 A, 8 Ω')
v, _ = mna(*t1('open')); ok(abs(v[2] - 16) < TOL, 'Type 1: v_1 = 16 V open')
ok(abs(36 / 6 - 6) < TOL and abs(6 * 3 / 9 - 2) < TOL and abs(8 * 2 - 16) < TOL, 'Type 1: 6 A, 6 ∥ 3 = 2 Ω, 8 × 2 = 16 V')

# ── Type 2, slide 4: 24 V – 6 Ω (i_x) – top; 4 Ω (i, down) and 0.5 i_x (up) to b; 2 Ω to a ─────────────────────
def t2(term, dep=True):
    """Nodes 1 source top, 2 the top of the 4 Ω, 3 terminal a; a 0 V source in the 6 Ω branch measures i_x (node 4)."""
    e = [('V', 1, 0, 24.0), ('V', 4, 1, 0.0), ('R', 4, 2, 6.0), ('R', 2, 0, 4.0), ('R', 2, 3, 2.0)]
    # i_x flows from the source through the 6 Ω into node 2: it is the current of the 0 V source from node 1 to node 4,
    # i.e. minus the MNA current of ('V', 4, 1) taken from 4 to 1.
    if dep:
        e.append(('F', 0, 2, -0.5, 1))   # 0.5 i_x into node 2, i_x = −i(V index 1)
    return 4, terminal(e, 3, term)
voc2, isc2, rth2 = thevenin(t2, 3)
ok(abs(voc2 - 12) < TOL and abs(isc2 - 3) < TOL and abs(rth2 - 4) < TOL, 'Type 2: 12 V, 3 A, 4 Ω (got %.6g %.6g %.6g)' % (voc2, isc2, rth2))
v, i = mna(*t2('open')); ix = -i[1]; ok(abs(ix - 2) < TOL and abs(v[2] / 4 - 3) < TOL, 'Type 2 open: i_x = 2 A, i = 3 A')
v, i = mna(*t2('short')); ok(abs(v[2] / 4 - 1.5) < TOL, 'Type 2 shorted: i = 1.5 A')
ok(abs((6 * 4 / 10 + 2) - 4.4) < TOL, 'Type 2: 6 ∥ 4 + 2 = 4.4 Ω (dependent source wrongly off)')
_, _, rwrong = thevenin(lambda term: (4, terminal([('V', 1, 0, 0.0), ('V', 4, 1, 0.0), ('R', 4, 2, 6.0), ('R', 2, 0, 4.0), ('R', 2, 3, 2.0)], 3, term)), 3)
ok(abs(rwrong - 4.4) < TOL, 'Type 2: 4.4 Ω by MNA with the dependent source removed')


# ── Type 3, slide 5: a – 2 Ω – top; 4 Ω and 0.25 v_ab (down) to b ────────────────────────────────────────────────
def t3(term, g=0.25):
    """Nodes 1 terminal a, 2 the top of the 4 Ω."""
    e = [('R', 1, 2, 2.0), ('R', 2, 0, 4.0), ('G', 2, 0, 1, 0, g)]
    return 2, terminal(e, 1, term)
v, _ = mna(*t3('open')); ok(abs(v[1]) < TOL, 'Type 3: V_oc = 0')
v, _ = mna(*t3('test')); ok(abs(v[1] - 3) < TOL and abs(v[2] / 4 - 0.25) < TOL, 'Type 3: v_ab = 3 V, i = 0.25 A with 1 A')
v, _ = mna(*t3('test', g=0.0)); ok(abs(v[1] - 6) < TOL, 'Type 3: 2 + 4 = 6 Ω ignoring the dependent source')

# ── predict, slide 6, exit ticket, Your turn ─────────────────────────────────────────────────────────────────────
ok(abs(16 / 2 - 8) < TOL and abs(16 / (8 + 8) - 1) < TOL, 'predict: 8 Ω, 1 A')
rows = []
for RL in (2, 4, 8, 12, 24):
    v, _ = mna(3, t1('open')[1] + [('R', 3, 0, float(RL))])
    iL = v[3] / RL
    rows.append((RL, iL, iL * RL, iL * iL * RL, iL * iL * RL * 7))
ok(max(rows, key=lambda r: r[3])[0] == 8, 'slide 6: the peak of the listed loads is at 8 Ω')
grid = [r / 100 for r in range(100, 4001)]
best = max(grid, key=lambda RL: (16 / (8 + RL)) ** 2 * RL)
ok(abs(best - 8) < 0.011 and abs((16 / 16) ** 2 * 8 - 8) < TOL, 'slide 6: the load power peaks at 8 Ω, 8 W (dense sweep)')
ok(abs(10 / 2 - 5) < TOL and abs(16 / (8 + 24) - 0.5) < TOL and abs(12 / 4 - 3) < TOL, 'exit ticket 1-3: 5, 0.5, 3')


def yt(term):
    """Your turn: 20 V – 4 Ω – node 1; 4 Ω and 1 A (up) to b; 3 Ω to a."""
    return 3, terminal([('V', 1, 0, 20.0), ('R', 1, 2, 4.0), ('R', 2, 0, 4.0), ('I', 0, 2, 1.0), ('R', 2, 3, 3.0)], 3, term)
vy, iy, ry = thevenin(yt, 3)
v, _ = mna(3, yt('open')[1] + [('R', 3, 0, 7.0)])
ok(abs(vy - 12) < TOL and abs(ry - 5) < TOL and abs(v[3] / 7 - 1) < TOL and abs(iy - 2.4) < TOL, 'Your turn: 12 V, 5 Ω, 1 A (I_sc 2.4 A, a listed wrong answer)')
ok(abs(12 / 7 - 1.71) < HALF, 'Your turn: the 12/7 = 1.71 wrong answer')

# ── lab: every slider setting, MNA against the equivalent and against the page's labSolve ───────────────────────
settings = [(V, I / 2, RL) for V in range(0, 73) for I in range(0, 13) for RL in range(1, 41)]
lec = open(os.path.join(SRC, 'C15_TheveninNorton', 'lecture.js'), encoding='utf-8').read()
fn = ''.join(re.search(p, lec, re.S).group(0) + '\n' for p in (r'const LAB_R = [^\n]*', r'function par\(a, b\) [^\n]*', r'function loadI\([^\n]*', r'function labSolve\(o\) \{.*?\n\}'))
js = fn + 'const S = ' + json.dumps(settings) + ';\nprocess.stdout.write(JSON.stringify(S.map(function (s) { const r = labSolve({ V: s[0], I: s[1], RL: s[2] }); return [r.i1, r.i2, r.VT, r.RT]; })));'
page = json.loads(subprocess.run(['node', '-'], input=js, capture_output=True, text=True, check=True).stdout)
worst = 0.0
for (V, I, RL), (i1, i2, VT, RT) in zip(settings, page):
    v, _ = mna(3, t1('open', V, I)[1] + [('R', 3, 0, float(RL))])
    iL = v[3] / RL
    worst = max(worst, abs(iL - i1), abs(iL - i2), abs(RT - 8))
ok(worst < 1e-9, 'lab: %d settings, MNA load current = page original = page equivalent, R_Th = 8 Ω (worst %.2g)' % (len(settings), worst))
for V in range(0, 73, 6):
    for I in (0, 1.5, 6):
        vo, _, ro = thevenin(lambda term, V=V, I=I: t1(term, V, I), 3)
        ok(abs(vo - (V / 6 + I) * 2) < TOL and abs(ro - 8) < TOL, 'lab: V_Th = (V_s/6 + I_s)(6 ∥ 3) at %g V, %g A' % (V, I))
# experiments
v, _ = mna(3, t1('open')[1] + [('R', 3, 0, 8.0)]); ok(abs(v[3] / 8 - 1) < TOL and abs(v[3] - 8) < TOL, 'experiment 1: 1 A and 8 V')
vo, _, ro = thevenin(lambda term: t1(term, 72.0, 2.0), 3); ok(abs(vo - 28) < TOL and abs(ro - 8) < TOL, 'experiment 3: 28 V, 8 Ω')
vo, _, _ = thevenin(lambda term: t1(term, 24.0, 1.0), 3); ok(abs(vo - 10) < TOL and abs(vo / 12 - 0.83) < HALF, 'experiment 4: 10 V, 0.83 A')

# ── the numbers as printed in the built file ─────────────────────────────────────────────────────────────────────
html = re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+', '', open(BUILT, encoding='utf-8').read())
for RL, iL, vL, pL, px in rows:
    s = '[%d, %.2f, %.2f, %.2f, %.1f]' % (RL, iL, vL, pL, px)
    ok(s in html, 'slide 6 row as printed: ' + s)
for s in ('8 times 2 is 16 volts', '16 over 8, 2 amperes', '16 volts over 2 amperes', 'i x is 2 amperes, and i is 3 amperes',
          'i is 1.5 amperes', '12 volts over 3 amperes, 4 ohms', '4.4 ohms', 'the terminal voltage is 3 volts',
          '3 volts over 1 ampere, 3 ohms', '2 plus 4, 6 ohms', '1.6 amperes', '1.33 amperes', '8 ohms, 8 watts', '16/(8 + 8) = 1 A',
          'data-ans="5"', 'data-ans="0.5"', 'data-ans="3"', 'data-ans="4.4"', "name: 'V_Th', ans: 12", "name: 'R_Th', ans: 5",
          "name: 'i_L', ans: 1", "val: 2.4", "val: 1.71", '28 V', '0.83 A', 'Both give 1 A and 8 V'):
    ok(s in html, 'in the built file: ' + s)

print('independent_check_c15: %d checks, %d disagree' % (n_checks, len(fails)))
for f in fails:
    print('  DISAGREE', f)
sys.exit(1 if fails else 0)
