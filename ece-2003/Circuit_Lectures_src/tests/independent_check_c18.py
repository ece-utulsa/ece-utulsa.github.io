#!/usr/bin/env python3
"""Independent check of every number C18 v2.0.0 (Mesh-Current Analysis) shows. Developer test, not acceptance.

Usage: python3 tests/independent_check_c18.py
Each circuit is solved here by NODAL analysis (numpy) from the circuit as drawn, not by the page's mesh lines, and the
mesh currents are then read off as element currents (an outside element carries its mesh current):
  - slides 4 to 8 (Type 1, three meshes, Type 2, the supermesh, Type 4 with its power check), Show me the mistake;
  - Your turn (three circuits and every listed wrong answer), the exit ticket;
  - the lab: every slider setting (V_s 0..60 V step 1, k 0..4 step 0.25, R 1..20 Ω step 1: 20,740 settings), nodal
    analysis against the page's own labSolve() run in node;
  - the four experiments.
Every compared number is also looked for in the built file as the page writes it. Exit status 1 on any disagreement.
Sign conventions as the page's model: mesh currents clockwise; node voltages from the node to ground (0 V). Units V, A, Ω, W.
"""
import json
import os
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
BUILT = os.path.join(SRC, '..', 'Circuit_Lectures', 'Week_07', 'C18_Mesh_Current_Analysis_v2.0.12.html')
TOL = 1e-9                                   # agreement of two exact computations
HALF2, HALF3 = 0.005, 0.0005                 # a value printed to 2 or 3 decimals is right within this
text = open(BUILT, encoding='utf-8').read()
n_checks, bad = 0, []


def agree(what, x, shown, tol=TOL):
    """Record one comparison of a computed value x with the value the page shows."""
    global n_checks
    n_checks += 1
    if abs(x - shown) > tol:
        bad.append('%s: computed %.6f, page shows %s' % (what, x, shown))


def present(s):
    """Record that string s appears in the built file."""
    global n_checks
    n_checks += 1
    if s not in text:
        bad.append('not in the built file: ' + s)


def nodal(n, res, isrc=(), vfix=None, extra=None):
    """Node voltages of nodes 1..n (0 is ground). res: (a, b, R); isrc: (from, to, I) pushing I from 'from' to 'to'
    through the source; vfix: {node: V} fixed by a voltage source to ground; extra(G, I) may add dependent terms."""
    G, I = np.zeros((n + 1, n + 1)), np.zeros(n + 1)
    for a, b, R in res:
        g = 1.0 / R
        G[a, a] += g; G[b, b] += g; G[a, b] -= g; G[b, a] -= g
    for a, b, i in isrc:
        I[a] -= i; I[b] += i
    if extra:
        extra(G, I)
    rows = list(range(1, n + 1))
    for k, v in (vfix or {}).items():
        G[k, :] = 0; G[k, k] = 1; I[k] = v
    v = np.zeros(n + 1)
    v[1:] = np.linalg.solve(G[np.ix_(rows, rows)], I[rows])
    return v


def two_mesh(V1, R1, R2, R3, V2):
    """Slide 4's layout: V1 up the left (+ top, node 1), R1 node 1-2, R2 node 2-ground (shared), R3 node 2-3, V2 down the
    right (+ top, node 3). Mesh currents: I1 = current 1->2 in R1, I2 = current 2->3 in R3."""
    v = nodal(3, [(1, 2, R1), (2, 0, R2), (2, 3, R3)], vfix={1: V1, 3: V2})
    return (v[1] - v[2]) / R1, (v[2] - v[3]) / R3


# Slide 4: Type 1
i1, i2 = two_mesh(32, 2, 6, 4, 2)
agree('slide 4 I1', i1, 7); agree('slide 4 I2', i2, 4); agree('slide 4 6 ohm', i1 - i2, 3)
agree('slide 4 check', 8 * 7 - 6 * 4, 32)
for s in ['I_1 is 7 amperes and I_2 is 4 amperes', '8(7) − 6(4) = 32', '7 − 4 = 3', '3 amperes, down']:
    present(s)
# Show me the mistake: each line without its neighbour, then KVL round mesh 1
w1, w2 = 32 / 8, -2 / 10
agree('mistake I1', w1, 4); agree('mistake I2', w2, -0.2); agree('mistake drops', 2 * w1 + 6 * (w1 - w2), 33.2)
present('33.2 V')

# Slide 5: three meshes. Nodes 1 top (2 V +), 2 middle, 3 right middle, 4 between the 5 ohm and the 3 V source.
v = nodal(4, [(1, 2, 1), (1, 3, 6), (2, 3, 9), (3, 0, 7), (2, 4, 5)], vfix={1: 2, 4: -3})
I1 = None
I2 = (v[1] - v[3]) / 6; I3 = v[3] / 7; I1 = (v[1] - v[2]) / 1 + I2      # 1 ohm carries I1 - I2 from node 1 to 2
agree('slide 5 I1', I1, 0.989, HALF3); agree('slide 5 I2', I2, 0.150, HALF3); agree('slide 5 I3', I3, 0.157, HALF3)
agree('slide 5 outside loop', 6 * I2 + 7 * I3, 2)
A5 = np.array([[6, -1, -5], [-1, 16, -9], [-5, -9, 21]]); agree('slide 5 matrix', np.abs(A5 @ [I1, I2, I3] - [5, 0, -3]).max(), 0)
for s in ['I_1 is 0.989 amperes, I_2 is 0.150 and I_3 is 0.157', 'drop 2 volts']:
    present(s)

# Slide 6: Type 2. 38 V at node 1, 2 ohm 1-2, 4 ohm 2-ground, 3 ohm 2-3, 2 A pushed up from ground into node 3.
v = nodal(3, [(1, 2, 2), (2, 0, 4), (2, 3, 3)], isrc=[(0, 3, 2)], vfix={1: 38})
I1, I2 = (v[1] - v[2]) / 2, (v[2] - v[3]) / 3
agree('slide 6 I1', I1, 5); agree('slide 6 I2', I2, -2); agree('slide 6 4 ohm', I1 - I2, 7); agree('slide 6 Vx', v[3], 34)
for s in ['I_1 is 5 amperes and I_2 is minus 2 amperes', '6(5) − 4(−2) = 38', '5 minus negative 2: 7 amperes, down', 'V_x is 34 volts']:
    present(s)


def supermesh(Vs, k, R, fixed=None):
    """Slides 7, 8 and the lab: node P (V_s +), Q, S. 4 ohm P-Q (I0 = I1), 10 ohm P-S, 2 ohm S-Q, R from Q to ground,
    the current source pushing up from ground into S: fixed (A) or k*I0. Returns I1, I2, I3, node voltages."""
    def dep(G, I):
        if fixed is None:                      # k*I0 = k*(V_P - V_Q)/4 into S
            G[3, 1] -= k / 4; G[3, 2] += k / 4
    v = nodal(3, [(1, 2, 4), (1, 3, 10), (3, 2, 2), (2, 0, R)], isrc=[(0, 3, fixed)] if fixed is not None else [], vfix={1: Vs}, extra=dep)
    I1 = (v[1] - v[2]) / 4
    I2 = I1 + (v[1] - v[3]) / 10               # the 10 ohm carries I2 - I1 from P to S
    I3 = v[2] / R                              # R carries I3 alone
    return I1, I2, I3, v


I1, I2, I3, _ = supermesh(36, 0, 8, fixed=1)
agree('slide 7 I1', I1, 2); agree('slide 7 I2', I2, 2.5); agree('slide 7 I3', I3, 3.5)
agree('slide 7 check', -12 * 2 + 10 * 2.5 + 10 * 3.5, 36)
for s in ['I_1 is 2 amperes, I_2 is 2.5 and I_3 is 3.5', '−12(2) + 10(2.5) + 10(3.5) = 36']:
    present(s)

I1, I2, I3, v = supermesh(35, 3, 8)
agree('slide 8 I1', I1, 1.010, HALF3); agree('slide 8 I2', I2, 0.841, HALF3); agree('slide 8 I3', I3, 3.870, HALF3)
p_vs, vdep = 35 * I2, v[3]
p_dep = vdep * 3 * I1
absorbed = [4 * I1 ** 2, 10 * (I2 - I1) ** 2, 2 * (I3 - I1) ** 2, 8 * I3 ** 2]
agree('slide 8 35 V source', p_vs, 29.45, HALF2); agree('slide 8 dependent voltage', vdep, 36.68, HALF2)
agree('slide 8 dependent current', 3 * I1, 3.03, HALF2); agree('slide 8 dependent power', p_dep, 111.11, HALF2)
for name, x, s in zip(['4', '10', '2', '8'], absorbed, [4.08, 0.28, 16.37, 119.83]):
    agree('slide 8 %s ohm' % name, x, s, HALF2)
agree('slide 8 delivered', p_vs + p_dep, 140.55, HALF2); agree('slide 8 absorbed', sum(absorbed), 140.55, HALF2)
agree('slide 8 balance', p_vs + p_dep - sum(absorbed), 0, 1e-9)
for s in ['I_1 is 1.010 amperes, I_2 is 0.841 and I_3 is 3.870', '35 × 0.841 = 29.45 W',
          '36.68 volts across it and drives 3.03 amperes, so it delivers 111.11 watts', '4.08 + 0.28 + 16.37 + 119.83 = 140.55 W',
          'the total is 140.55 watts', '3.870 − 0.841 = 3(1.010)']:
    present(s)

# Your turn
i1, i2 = two_mesh(20, 4, 8, 2, 4)
agree('YT1 sum', 4 + 8, 12); agree('YT1 I1', i1, 3); agree('YT1 I2', i2, 2)
agree('YT1 wrong (4 V sign)', np.linalg.solve([[12, -8], [-8, 10]], [20, 4])[0], 4.142857, 1e-6)
present('give I_1 = 3 A and I_2 = 2 A')
v = nodal(3, [(1, 2, 2), (2, 3, 4), (3, 0, 3)], isrc=[(0, 2, 3)], vfix={1: 30})      # 3 A up the middle into node 2
agree('YT2 I1', (v[1] - v[2]) / 2, 1); agree('YT2 I2', (v[2] - v[3]) / 4, 4); agree('YT2 Vx', v[2], 28)
x = np.linalg.solve([[-1, 1], [2, 7]], [-3, 30])                                        # source reversed
agree('YT2 wrong I1', x[0], 5.666667, 1e-6); agree('YT2 wrong I2', x[1], 2.666667, 1e-6)
present('so V_x = 30 − 2 = 28 V')
# YT3: 22 V at node 1, 2 ohm 1-2, 4 ohm 2-ground (Ix down), 3 ohm 2-3, 2Ix voltage source node 3 (+) to ground
vb = 22 / 2 / (1 / 2 + 1 / 4 + (1 - 0.5) / 3)
ix = vb / 4; vc = 2 * ix
agree('YT3 Ix', ix, 3); agree('YT3 I1', (22 - vb) / 2, 5); agree('YT3 I2', (vb - vc) / 3, 2)
x = np.linalg.solve([[6, -4], [-6, 9]], [22, 0])                                        # Ix reversed: I2(7) - 4I1 + 2(I2 - I1) = 0
agree('YT3 wrong I1', x[0], 6.6, 1e-9)
present('so I_x = 3 A')
for k, ans in [('"ans": 12', 0), ('"ans": 28', 0), ('"val": 4.142857', 0), ('"val": 5.666667', 0), ('"val": 2.666667', 0), ('"val": 6.6', 0)]:
    present(k)

# Exit ticket
agree('exit 1', 3 - 5, -2); agree('exit 2', -4, -4)
agree('exit 3', two_mesh(10, 2, 6, 4, 2)[0], 2); agree('exit 4', 4 - 1, 3)
for s in ['data-ans="-2"', 'data-ans="-4"', 'data-ans="2"', 'data-ans="3"']:
    present(s)

# Experiments
I1, I2, I3, _ = supermesh(35, 3, 8)
agree('exp 1 2 ohm', I3 - I1, 2.861, HALF3); agree('exp 1 from rounded', round(I3, 3) - round(I1, 3), 2.860, 1e-9)
_, b2, c2, _ = supermesh(35, 0, 8)
agree('exp 2 I2', b2, 3.182, HALF3); agree('exp 2 I3', c2, 3.182, HALF3)
for Vs in (0, 17, 35, 60):
    for R in (1, 8, 20):
        a3, b3, _, _ = supermesh(Vs, 2, R)
        agree('exp 3 10 ohm at k = 2, %d V, %d ohm' % (Vs, R), b3 - a3, 0, 1e-9)
a4, b4, c4, _ = supermesh(50, 1, 2)
agree('exp 4 I1', a4, 6); agree('exp 4 I2', b4, 7); agree('exp 4 I3', c4, 13)
for s in ['2.861 A', '2.860', '3.182 A', 'which gives k = 2', 'data-y="6"', 'data-y="7"', 'data-y="13"']:
    present(s)

# Lab: every setting, nodal here against the page's labSolve in node
lec = open(os.path.join(SRC, 'C18_MeshCurrent', 'lecture.js'), encoding='utf-8').read()
cut = lambda a, b: lec[lec.index(a):lec.index(b, lec.index(a))]
js = (cut('const R4 = 4', '\n') + '\n' + cut('function solveReal', '// ── END NUMBERS') + cut('function labSolve', '/** The live line')
      + 'const out=[];for(let V=0;V<=60;V++)for(let q=0;q<=16;q++)for(let R=1;R<=20;R++){const s=labSolve({V:V,k:q/4,R:R});'
      'out.push([V,q/4,R,s.a,s.b,s.c,s.del,s.abs]);}console.log(JSON.stringify(out));')
rows = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
worst = 0.0
for V, k, R, a, b, c, dl, ab in rows:
    I1, I2, I3, v = supermesh(V, k, R)
    worst = max(worst, abs(I1 - a), abs(I2 - b), abs(I3 - c), abs(dl - ab))
agree('lab: %d settings, worst difference' % len(rows), worst, 0, 1e-9)

print('independent_check_c18: %d checks, %d disagree' % (n_checks, len(bad)))
for b in bad:
    print('  DISAGREE ' + b)
sys.exit(1 if bad else 0)
