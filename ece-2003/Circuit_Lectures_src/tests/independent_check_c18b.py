#!/usr/bin/env python3
"""Independent check of every number C18b (AC Circuits, Two Ways) shows (standard C-4).

Usage: python3 tests/independent_check_c18b.py [built.html]
Each circuit is solved here from its parts with exact fractions (complex numbers as pairs of fractions): node voltage by
elimination of the two KCL lines, mesh current by Cramer's rule on the two KVL lines, and each answer checked against the
other way and against KCL at every node. The page's own algebra is not used. Every rounded value is compared with the
text the page writes; then the strings the page writes are looked up in the built file, so a value that changed there
fails here. Exit 1 on any disagreement.
"""
import cmath
import math
import os
import re
import sys
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
BUILT = os.path.join(HERE, '..', '..', 'Circuit_Lectures', 'Week_07', 'C18b_AC_Circuits_Two_Ways_v1.0.11.html')
bad = 0
count = 0


def ok(cond, what):
    """Record one comparison."""
    global bad, count
    count += 1
    if not cond:
        bad += 1
        print('DISAGREE:', what)


class C:
    """An exact complex number a + jb with fraction parts."""
    def __init__(s, a, b=0): s.a, s.b = F(a), F(b)
    def __add__(s, o): o = cc(o); return C(s.a + o.a, s.b + o.b)
    def __sub__(s, o): o = cc(o); return C(s.a - o.a, s.b - o.b)
    def __mul__(s, o): o = cc(o); return C(s.a * o.a - s.b * o.b, s.a * o.b + s.b * o.a)
    def __truediv__(s, o):
        o = cc(o); m = o.a ** 2 + o.b ** 2
        return C((s.a * o.a + s.b * o.b) / m, (s.b * o.a - s.a * o.b) / m)
    def __rtruediv__(s, o): return cc(o) / s
    def __eq__(s, o): o = cc(o); return s.a == o.a and s.b == o.b
    __radd__ = __add__
    __rmul__ = __mul__
    def __rsub__(s, o): return cc(o) - s
    def __neg__(s): return C(-s.a, -s.b)
    def __repr__(s): return '%s%+sj' % (s.a, s.b)


def cc(v):
    """A number as C."""
    return v if isinstance(v, C) else C(v)


def polar(z, digits=3):
    """Magnitude to three significant figures and phase to 0.1 degree, as the page writes them (e.g. 31.6∠18.4°)."""
    w = complex(float(z.a), float(z.b))
    m = abs(w)
    ms = ('%d' % round(m)) if m >= 100 else ('%.1f' % m if m >= 10 else '%.2f' % m)
    ms = ms.rstrip('0').rstrip('.') if '.' in ms else ms
    a = round(math.degrees(cmath.phase(w)) * 10) / 10
    asx = ('%.1f' % abs(a)).rstrip('0').rstrip('.')
    return '%s∠%s%s°' % (ms, '−' if a < 0 else '', asx)


def node(vs, z1, zl, zc, z2):
    """Node voltages VB, VC: KCL at B and C, solved by elimination (VA = vs)."""
    yb = 1 / z1 + 1 / zl + 1 / zc
    yc = 1 / zc + 1 / z2
    # VB*yb - VC/zc = vs/z1 ; -VB/zc + VC*yc = 0  ->  VB = VC*yc*zc
    vc = (vs / z1) / (yc * zc * yb - 1 / zc)
    vb = vc * yc * zc
    return vb, vc


def mesh(vs, z1, zl, zc, z2):
    """Mesh currents I1, I2 (both clockwise) by Cramer's rule on the two KVL lines."""
    a, b, c, d = z1 + zl, -zl, -zl, zl + zc + z2
    det = a * d - b * c
    return (vs * d - b * 0) / det, (a * 0 - c * vs) / det


def circuit(name, vs, z1, zl, zc, z2):
    """Solve one circuit both ways and cross-check; returns VB, VC, I1, I2."""
    vb, vc = node(vs, z1, zl, zc, z2)
    i1, i2 = mesh(vs, z1, zl, zc, z2)
    ok(vc == i2 * z2, '%s: Vo by node (VC) equals Vo by mesh (R I2)' % name)
    ok(vb == (i1 - i2) * zl, '%s: VB equals the inductor current times jX' % name)
    ok(vs - vb == i1 * z1, '%s: KVL in mesh 1 through R1' % name)
    ok((vs - vb) / z1 == vb / zl + (vb - vc) / zc, '%s: KCL at node B' % name)
    ok((vb - vc) / zc == vc / z2, '%s: KCL at node C' % name)
    return vb, vc, i1, i2


# ── the lecture circuit: 60 cos(1000 t) V, 10 ohms, 10 mH, 200 uF, 10 ohms
W, R1, L, CAP, R2 = 1000, 10, F(10, 1000), F(200, 10 ** 6), 10
ZL = C(0, W * L)
ZC = 1 / C(0, W * CAP)
ok(ZL == C(0, 10), 'j omega L = j10')
ok(W * CAP == F(1, 5), 'omega C = 0.2')
ok(ZC == C(0, -5), '1/(j omega C) = -j5')
VB, VC, I1, I2 = circuit('lecture', C(60), C(R1), ZL, ZC, C(R2))
ok(VB == C(30, 10), 'VB = 30 + j10')
ok(VC == C(20, 20), 'VC = 20 + j20')
LEC = {'31.6∠18.4°': VB, '28.3∠45°': VC, '3.16∠−18.4°': I1, '2.83∠45°': I2}
for s, z in LEC.items():
    ok(polar(z) == s, 'lecture %s (computed %s)' % (s, polar(z)))
ok(polar(10 * I2) == '28.3∠45°', 'Vo = 10 I2 = 28.3∠45°')
# the simplified node lines (times 10): -VA + (1 + j)VB - j2 VC = 0 ; -j2 VB + (1 + j2) VC = 0
ok(10 * (1 / C(R1) + 1 / ZL + 1 / ZC) == C(1, 1), 'bracket of VB times 10 = 1 + j')
ok(10 / ZL == C(0, -1) and 10 / ZC == C(0, 2), '10/j10 = -j, 10/(-j5) = j2')
ok(10 * (1 / ZC + 1 / C(R2)) == C(1, 2), 'bracket of VC times 10 = 1 + j2')
ok(-C(60) + C(1, 1) * VB - C(0, 2) * VC == 0, 'node B line holds with the answers')
ok(-C(0, 2) * VB + C(1, 2) * VC == 0, 'node C line holds with the answers')
# the mesh lines and the divide by 5
ok(C(R1) + ZL == C(10, 10) and ZL + ZC + C(R2) == C(10, 5), 'mesh brackets 10 + j10 and 10 + j5')
ok(C(10, 10) / 5 == C(2, 2) and C(10, 5) / 5 == C(2, 1) and ZL / 5 == C(0, 2) and C(60) / 5 == 12, 'divide by 5: 2 + j2, 2 + j, j2, 12')
ok(C(2, 2) * I1 - C(0, 2) * I2 == 12 and -C(0, 2) * I1 + C(2, 1) * I2 == 0, 'the mesh lines hold with the answers')
ok(C(R2) + ZC == C(10, -5), 'the shortcut: 10 + (-j5) = 10 - j5')
# the time function
ok(abs(abs(complex(float(VC.a), float(VC.b))) - 28.284) < 1e-3, 'vo amplitude 28.3 (20 sqrt 2)')

# ── Your turn 1: 30∠0° V, 5, j5, -j10, 5 ohms (node voltage)
vb, vc, i1, i2 = circuit('your turn 1', C(30), C(5), C(0, 5), C(0, -10), C(5))
ok(10 * (1 / C(5) + 1 / C(0, 5) + 1 / C(0, -10)) == C(2, -1), 'your turn 1: bracket of VB times 10 = 2 - j (mb [2,-1])')
ok(10 * (1 / C(0, -10) + 1 / C(5)) == C(2, 1), 'your turn 1: bracket of VC times 10 = 2 + j (mb [2,1])')
ok(10 / C(5) == 2 and 10 / C(0, -10) == C(0, 1), 'your turn 1: -2 on VA, -j on VC')
ok(polar(vb) == '22.4∠26.6°', 'your turn 1: VB = %s' % polar(vb))
ok(polar(vc) == '10∠90°', 'your turn 1: VC = %s' % polar(vc))
ok(vc == C(0, 10), 'your turn 1: VC = j10 exactly (a quarter turn ahead)')

# ── Your turn 2: 100∠0° V, 10, j5, -j20, 10 ohms (mesh current)
vb, vc, i1, i2 = circuit('your turn 2', C(100), C(10), C(0, 5), C(0, -20), C(10))
ok((C(10) + C(0, 5)) / 5 == C(2, 1), 'your turn 2: (10 + j5)/5 = 2 + j (mb [2,1])')
ok((C(0, 5) + C(0, -20) + C(10)) / 5 == C(2, -3), 'your turn 2: (j5 - j20 + 10)/5 = 2 - j3 (mb [2,-3])')
ok(C(100) / 5 == 20 and C(0, 5) / 5 == C(0, 1), 'your turn 2: 20∠0° and -j')
ok(polar(i1) == '8.06∠−29.7°', 'your turn 2: I1 = %s' % polar(i1))
ok(polar(i2) == '2.24∠116.6°', 'your turn 2: I2 = %s' % polar(i2))
ok(polar(10 * i2) == '22.4∠116.6°', 'your turn 2: Vo = 10 I2 = %s' % polar(10 * i2))

# ── the strings in the built file (the spec's Key numbers and the page data)
path = sys.argv[1] if len(sys.argv) > 1 else BUILT
text = open(path, encoding='utf-8').read()
spec = open(os.path.join(HERE, '..', 'specs', 'Week_07', 'C18b_AC_Circuits_Two_Ways_v1.0.0_slide_spec.md'), encoding='utf-8').read()
keys = re.findall(r'^\|\s*`([^`]+)`', spec.split('## Key numbers')[1], re.M)
for k in keys:
    ok(k in text, 'key number `%s` in the built file' % k)
for k in ["const st={w:1000,l:10,c:200,r:10}", "vs:[60,0],z1:[10,0],zl:[0,s0.w*s0.l/1000],zc:[0,-1e6/(s0.w*s0.c)],z2:[s0.r,0]",
          "{vs:[30,0],z1:[5,0],zl:[0,5],zc:[0,-10],z2:[5,0]", "mb:[[2,-1],[2,1]]",
          "{vs:[100,0],z1:[10,0],zl:[0,5],zc:[0,-20],z2:[10,0]", "mb:[[2,1],[2,-3]]",
          "data-w=\"1000 10 200 10\"", "data-w=\"200 10 200 10\"", "data-w=\"4000 10 200 10\"", "fly([30,10],[20,20],2600,2)"]:
    ok(k in text, 'page data `%s` in the built file' % k)
print('independent_check_c18b: %d comparisons, %d disagree' % (count, bad))
sys.exit(1 if bad else 0)
