#!/usr/bin/env python3
"""Independent check of every number C17 v2.0.0 (Node-Voltage Analysis) shows. Developer test, not acceptance.

Usage: python3 tests/independent_check_c17.py
Each circuit is solved here by modified nodal analysis (numpy), from the circuit as drawn, not by the page's own lines:
  - slides 3 to 6 (Types 1 to 4) and slide 7 (every type, checked by power): node voltages, the currents the slides name,
    the simplified coefficients of each line (taken from the MNA conductance matrix), and the checks the slides print;
  - the predict question, Your turn (three circuits and every listed wrong answer), the exit ticket;
  - the lab: every slider setting (I1 0..20 A step 1, I2 0..4 A step 0.5, R2 1..20 Ω step 1: 3,780 settings), MNA against
    the page's own labSolve() run in node;
  - the four experiments.
Every compared number is also looked for in the built file as the page writes it. Exit status 1 on any disagreement.
Sign conventions as the page's model: node voltages from the node to the ground node (0 V); a current source's value
flows from its first node to its second through the source. Units V, A, Ω, ℧, W.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
BUILT = os.path.join(SRC, '..', 'Circuit_Lectures', 'Week_06', 'C17_Node_Voltage_Analysis_v2.0.10.html')
TOL = 1e-9                                   # agreement of two exact computations
HALF2 = 0.005                                # a value printed to 2 decimals is right within this
HALF3 = 0.0005                               # a value printed to 3 decimals is right within this
n_checks = 0
fails = []


def ok(cond, what):
    """Count one check; remember a failure."""
    global n_checks
    n_checks += 1
    if not cond:
        fails.append(what)


def mna(n_nodes, elems):
    """Solve a DC circuit. Nodes 1..n (0 is ground). elems: ('R', a, b, ohms); ('I', a, b, amps) flowing a→b through the
    source; ('V', a, b, volts) with V(a) − V(b) = volts; ('G', a, b, c, d, g): current g·(V(c) − V(d)) flows a→b through
    the source; ('E', a, b, c, d, mu): a voltage source with V(a) − V(b) = mu·(V(c) − V(d)). Returns the node voltages
    (index 0 = ground) and, for each voltage source in list order, the current that leaves its + end (node a) into the
    circuit, in A."""
    vs = [e for e in elems if e[0] in ('V', 'E')]
    N = n_nodes + len(vs)
    A = np.zeros((N, N)); z = np.zeros(N)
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
        r = n_nodes + k
        a, b = e[1], e[2]
        if a > 0: A[a - 1, r] += 1; A[r, a - 1] += 1
        if b > 0: A[b - 1, r] -= 1; A[r, b - 1] -= 1
        if e[0] == 'V':
            z[r] = e[3]
        else:
            _, _, _, c, d, mu = e
            if c > 0: A[r, c - 1] -= mu
            if d > 0: A[r, d - 1] += mu
    x = np.linalg.solve(A, z)
    # x[n + k] is the current leaving node a into the source k (it appears with + in node a's KCL "sum leaving = 0"),
    # so the current that leaves the source's + end into the circuit is −x[n + k].
    return np.concatenate(([0.0], x[:n_nodes])), -x[n_nodes:]


def near(x, y, tol=TOL):
    """Whether x and y agree within tol."""
    return abs(x - y) <= tol


def gmat(n, elems):
    """The nodal conductance matrix of the resistors alone (℧), nodes 1..n."""
    G = np.zeros((n, n))
    for e in elems:
        if e[0] == 'R':
            _, a, b, r = e
            for p, q, s in ((a, a, 1 / r), (b, b, 1 / r), (a, b, -1 / r), (b, a, -1 / r)):
                if p > 0 and q > 0:
                    G[p - 1, q - 1] += s
    return G


# ── predict ───────────────────────────────────────────────────────────────────────────────────────────────────
ok(near((16 - 8) / 4, 2), 'predict: (16 − 8)/4 = 2 A, A to B')

# ── slide 3, Type 1: 10 A into A; 2 Ω A–ground; 4 Ω A–B; 8 Ω B–ground; 1 A out of B ───────────────────────────────
t1 = [('I', 0, 1, 10.0), ('R', 1, 0, 2.0), ('R', 1, 2, 4.0), ('R', 2, 0, 8.0), ('I', 2, 0, 1.0)]
v, _ = mna(2, t1)
ok(near(v[1], 16) and near(v[2], 8), 'slide 3: V_A = 16 V, V_B = 8 V')
G = gmat(2, t1)
ok(near(G[0, 0], 0.75) and near(G[0, 1], -0.25) and near(G[1, 1], 0.375), 'slide 3: 0.75, −0.25, 0.375')
ok(near(0.75 * 16 - 0.25 * 8, 10) and near(0.75 * 16, 12) and near(0.25 * 8, 2), 'slide 3 check: 12 − 2 = 10')
ok(near((v[1] - v[2]) / 4, 2), 'slide 3: 2 A in the 4 Ω, A to B')
ok(near(v[1] / 2, 8) and near(v[2] / 8, 1), 'slide 3: 8 A and 1 A down')

# ── slide 4, Type 2: 30 V at A; 2 Ω A–B; 5 Ω B–ground; 8 Ω B–C; 4 Ω C–ground; 2 A into C ─────────────────────────
t2 = [('V', 1, 0, 30.0), ('R', 1, 2, 2.0), ('R', 2, 0, 5.0), ('R', 2, 3, 8.0), ('R', 3, 0, 4.0), ('I', 0, 3, 2.0)]
v, iv = mna(3, t2)
ok(near(v[1], 30) and near(v[2], 20) and near(v[3], 12), 'slide 4: 30, 20, 12 V')
G = gmat(3, t2)
ok(near(G[1, 1], 0.825) and near(G[1, 0], -0.5) and near(G[1, 2], -0.125) and near(G[2, 2], 0.375) and near(G[2, 1], -0.125),
   'slide 4: 0.825, −0.5, −0.125; 0.375, −0.125')
ok(near(0.825 * 20 - 0.5 * 30 - 0.125 * 12, 0), 'slide 4 check: node B = 0')
ok(near((v[1] - v[2]) / 2, 5) and near(v[2] / 5, 4) and near((v[2] - v[3]) / 8, 1) and near(v[3] / 4, 3), 'slide 4: 5, 4, 1, 3 A')
ok(near(iv[0], 5), 'slide 4: the source supplies 5 A')

# ── slide 5, Type 3: 9 A into A; 4 Ω A–ground; 8 V, + at B; 5 Ω B–ground; 8 Ω B–C; 2 Ω C–ground ─────────────────
t3 = [('I', 0, 1, 9.0), ('R', 1, 0, 4.0), ('V', 2, 1, 8.0), ('R', 2, 0, 5.0), ('R', 2, 3, 8.0), ('R', 3, 0, 2.0)]
v, iv = mna(3, t3)
ok(near(v[1], 12) and near(v[2], 20) and near(v[3], 4), 'slide 5: 12, 20, 4 V')
ok(near(iv[0], 6), 'slide 5: 6 A in the source from A to B, out of its + end at B (got %.6g)' % iv[0])
ok(near(9 - v[1] / 4 - v[2] / 5 - (v[2] - v[3]) / 8, 0) and near(v[1] / 4, 3) and near(v[2] / 5, 4) and near((v[2] - v[3]) / 8, 2),
   'slide 5 supernode: 9 − 3 − 4 − 2 = 0')
ok(near(1 / 5 + 1 / 8, 0.325) and near(1 / 8 + 1 / 2, 0.625), 'slide 5: 0.325 and 0.625')
ok(near(9 - 12 / 4, 6), 'slide 5: 9 − 3 = 6 A through the source')

# ── slide 6, Type 4: 11 A into A; 2 Ω A–ground; 8 Ω A–B (V_0, + at A); 4 Ω B–ground; 0.25 V_0 into B ─────────────
t4 = [('I', 0, 1, 11.0), ('R', 1, 0, 2.0), ('R', 1, 2, 8.0), ('R', 2, 0, 4.0), ('G', 0, 2, 1, 2, 0.25)]
v, _ = mna(2, t4)
ok(near(v[1], 20) and near(v[2], 12), 'slide 6: 20 V, 12 V')
ok(near(v[1] - v[2], 8) and near(0.25 * (v[1] - v[2]), 2), 'slide 6: V_0 = 8 V, 2 A')
ok(near(1 / 8 + 1 / 4 + 0.25, 0.625) and near(-1 / 8 - 0.25, -0.375) and near(1 / 2 + 1 / 8, 0.625), 'slide 6: 0.625, −0.375, 0.625')
ok(near(0.625 * 20 - 0.125 * 12, 11), 'slide 6 check: node A = 11')

# ── slide 7: 2 A into A; 1 Ω A–ground; 2V_0 from A (+) to B; 4 Ω B–ground (V_0); 2 Ω A–C; 8 Ω B–C; 13 V at C ────────
t7 = [('I', 0, 1, 2.0), ('R', 1, 0, 1.0), ('E', 1, 2, 2, 0, 2.0), ('R', 2, 0, 4.0), ('R', 1, 3, 2.0), ('R', 2, 3, 8.0), ('V', 3, 0, 13.0)]
v, iv = mna(3, t7)
VA, VB, VC = v[1], v[2], v[3]
ok(near(VA, 6.23, HALF2) and near(VB, 2.08, HALF2) and near(VC, 13), 'slide 7: 6.23, 2.08, 13 V')
ok(near(VA - 3 * VB, 0) and near(-1.5 * VA - 0.375 * VB + 0.625 * VC, -2), 'slide 7: V_A − 3V_B = 0; −1.5, −0.375, 0.625, −2')
ok(near(4.875 * VB, 10.125), 'slide 7: 4.875 V_B = 10.125')
pr = [VA ** 2 / 1, VB ** 2 / 4, (VA - VC) ** 2 / 2, (VB - VC) ** 2 / 8]
for got, want in zip(pr, (38.82, 1.08, 22.91, 14.91)):
    ok(near(got, want, HALF2), 'slide 7: resistor power %.2f W (got %.4f)' % (want, got))
i13 = iv[1]                                   # out of the 13 V source's + end (ordered second among the sources)
idep = iv[0]
ok(near(i13, 4.75, HALF2) and near((VC - VA) / 2 + (VC - VB) / 8, i13), 'slide 7: 4.75 A out of the 13 V source (got %.4f)' % i13)
ok(near(idep, 0.846, HALF3), 'slide 7: 0.846 A out of the dependent source (got %.5f)' % idep)
ps = [2 * VA, 13 * i13, 2 * VB * idep]
for got, want in zip(ps, (12.46, 61.75, 3.51)):
    ok(near(got, want, HALF2), 'slide 7: delivered %.2f W (got %.4f)' % (want, got))
ok(near(sum(pr), 77.73, HALF2) and near(sum(ps), sum(pr), 1e-9), 'slide 7: 77.73 W absorbed = delivered')

# ── Your turn ─────────────────────────────────────────────────────────────────────────────────────────────────
y1 = [('V', 1, 0, 26.0), ('R', 1, 2, 2.0), ('R', 2, 0, 4.0), ('R', 2, 3, 4.0), ('R', 3, 0, 4.0), ('I', 0, 3, 2.0)]
v, _ = mna(3, y1)
ok(near(gmat(3, y1)[1, 1], 1) and near(v[2], 16) and near(v[3], 12), 'Your turn 1: G = 1 ℧, V_B = 16 V, V_C = 12 V')
ok(near(1 / 4 + 1 / 4, 0.5) and near(1 / 2 + 1 / 4, 0.75) and near(2 + 4 + 4, 10), 'Your turn 1 wrong G: 0.75, 0.5, 10')
v, _ = mna(3, y1[:-1] + [('I', 3, 0, 2.0)])
ok(near(v[2], 13.7142857, 1e-7), 'Your turn 1 wrong V_B with the 2 A reversed: 13.7142857 (got %.8f)' % v[2])
y2 = [('I', 0, 1, 9.0), ('R', 1, 0, 2.0), ('V', 2, 1, 6.0), ('R', 2, 0, 4.0)]
v, iv = mna(2, y2)
ok(near(v[1], 10) and near(v[2], 16) and near(iv[0], 4), 'Your turn 2: 10 V, 16 V, 4 A from A to B')
v, _ = mna(2, [('I', 0, 1, 9.0), ('R', 1, 0, 2.0), ('V', 1, 2, 6.0), ('R', 2, 0, 4.0)])
ok(near(v[1], 14) and near(v[2], 8), 'Your turn 2 wrong (source reversed): 14 V and 8 V')
ok(near(9 / (1 / 2 + 1 / 4), 12) and near(9 * 2, 18) and near(10 / 2, 5), 'Your turn 2 wrong: 12, 18, 5')
y3 = [('V', 1, 0, 34.0), ('R', 1, 2, 4.0), ('R', 2, 0, 8.0), ('R', 2, 3, 4.0), ('R', 3, 0, 2.0), ('G', 0, 3, 1, 2, 2 / 4)]
v, _ = mna(3, y3)
ok(near(v[2], 20) and near(v[3], 16) and near((v[1] - v[2]) / 4, 3.5), 'Your turn 3: 20 V, 16 V, I_0 = 3.5 A')
ok(near(0.625 * 20 - 0.25 * 16, 8.5) and near(0.25 * 20 + 0.75 * 16, 17), 'Your turn 3: the done lines')

# ── exit ticket ───────────────────────────────────────────────────────────────────────────────────────────────
ok(near(1 / 4 + 1 / 5 + 1 / 20, 0.5), 'exit 1: 0.5')
v, _ = mna(1, [('V', 0, 1, 12.0), ('R', 1, 0, 1.0)]); ok(near(v[1], -12), 'exit 2: −12 V')
ok(near(3 + 5, 8), 'exit 3: 8 V')
ok(5 - 1 == 4, 'exit 4: 4 rows')

# ── lab: every slider setting against the page's labSolve ───────────────────────────────────────────────────────
settings = [(i1, i2 / 2, r2) for i1 in range(0, 21) for i2 in range(0, 9) for r2 in range(1, 21)]
lec = open(os.path.join(SRC, 'C17_NodeVoltage', 'lecture.js'), encoding='utf-8').read()
fn = ''.join(re.search(p, lec, re.S).group(0) + '\n' for p in (r'const LAB_R = [^\n]*', r'function labSolve\(o\) \{.*?\n\}'))
js = fn + 'const S = ' + json.dumps(settings) + ';\nprocess.stdout.write(JSON.stringify(S.map(function (s) { const r = labSolve({ I1: s[0], I2: s[1], R2: s[2] }); return [r.v1, r.v2, r.i1, r.i2, r.i3, r.G11, r.G12, r.G22]; })));'
page = json.loads(subprocess.run(['node', '-'], input=js, capture_output=True, text=True, check=True).stdout)
worst = 0.0
for (I1, I2, R2), got in zip(settings, page):
    el = [('I', 0, 1, float(I1)), ('R', 1, 0, 2.0), ('R', 1, 2, float(R2)), ('R', 2, 0, 8.0), ('I', 2, 0, float(I2))]
    v, _ = mna(2, el)
    G = gmat(2, el)
    want = [v[1], v[2], v[1] / 2, (v[1] - v[2]) / R2, v[2] / 8, G[0, 0], G[0, 1], G[1, 1]]
    worst = max(worst, max(abs(a - b) for a, b in zip(got, want)))
ok(worst < 1e-9, 'lab: %d settings, MNA = page labSolve (worst %.2g)' % (len(settings), worst))

# ── experiments ───────────────────────────────────────────────────────────────────────────────────────────────
def labv(I1, I2, R2):
    """Lab node voltages by MNA."""
    v, _ = mna(2, [('I', 0, 1, float(I1)), ('R', 1, 0, 2.0), ('R', 1, 2, float(R2)), ('R', 2, 0, 8.0), ('I', 2, 0, float(I2))])
    return v[1], v[2]
a, b = labv(10, 1, 4); ok(near(a, 16) and near(b, 8) and near(8 * (1 / 4 + 1 / 8) - 16 / 4, -1), 'experiment 1: 16, 8; 3 − 4 = −1')
a, b = labv(10, 0, 4); ok(near(a, 17.14, HALF2) and near(b, 11.43, HALF2), 'experiment 2: 17.14, 11.43')
a, b = labv(10, 1, 8); ok(near(a, 16.89, HALF2) and near(b, 4.44, HALF2) and near(1 / 2 + 1 / 8, 0.625) and near(1 / 8 + 1 / 8, 0.25),
                         'experiment 3: 0.625, −0.125, 0.25; 16.89, 4.44')
a, b = labv(7, 0, 4); ok(near(a, 12) and near(b, 8), 'experiment 4: 12, 8')

# ── the numbers as printed in the built file ─────────────────────────────────────────────────────────────────────
html = re.sub(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+', '', open(BUILT, encoding='utf-8').read())
for s in ('V_A is 16 volts and V_B is 8 volts', '0.75 times 16 is 12, 0.25 times 8 is 2, and 12 minus 2 is 10', '16 minus 8, over 4: 2 amperes',
          'V_A is 30 volts, V_B is 20 volts and V_C is 12 volts', '30 minus 20, over 2: 5 amperes',
          'one fifth plus one eighth is 0.325', 'V_A is 12 volts, V_B is 20 volts and V_C is 4 volts', 'The other 6 amperes',
          'is 0.625', 'is minus 0.375', 'V_A is 20 volts and V_B is 12 volts', '20 minus 12, or 8 volts', '0.25 times 8, or 2 amperes',
          'V_A is 6.23 volts, V_B is 2.08 volts and V_C is 13 volts', '38.82, 1.08, 22.91 and 14.91 watts: 77.73 watts',
          '4.75 amperes', '0.846 amperes', 'delivers 12.46 watts and the 13 volt source 61.75', '3.51 watts',
          '0.825(20) − 0.5(30) − 0.125(12) = 0', '9 − 3 − 4 − 2 = 0', '0.625(20) − 0.125(12) = 11', '0.75(16) − 0.25(8) = 10',
          '38.82 + 1.08 + 22.91 + 14.91 = 77.73 W', '6.23 V × 2 A = 12.46 W', '13 V × 4.75 A = 61.75 W', '0.846 A = 3.51 W',
          'data-ans="0.5"', 'data-ans="-12"', 'data-ans="8"', 'data-ans="4"', '(16 − 8)/4 = 2',
          '"ans": 1,', '"ans": 16,', '"ans": 12,', '"ans": 10,', '"ans": 4,', '"ans": 20,', '"ans": 3.5,', '"val": 13.7142857',
          '"val": 0.75', '"val": 14', '"val": 18', '"val": -3.5', 'V_B = 16 V and V_C = 12 V', 'V_A = 10 V and V_B = 16 V',
          'V_B = 20 V and V_C = 16 V', '17.14 V', '11.43 V', '16.89 V', '4.44 V', '3 − 4 = −1'):
    ok(s in html, 'in the built file: ' + s)

print('independent_check_c17: %d checks, %d disagree' % (n_checks, len(fails)))
for f in fails:
    print('  DISAGREE', f)
sys.exit(1 if fails else 0)
