#!/usr/bin/env python3
"""Independent check of every number C16b v2.0.0 (Two Equations at Once: Solving Equations with Matrices) shows (standard C-4).

Usage: python3 tests/independent_check_c16b.py [built.html]
Each set of equations is solved here by Gaussian elimination with exact fractions (complex numbers as pairs of fractions),
not by the page's inverse recipe or its calculator picture, and every value is compared with the text the page writes.
The strings the page writes are then looked up in the built file, so a value that changed there fails here.
Exit 1 on any disagreement.
"""
import cmath
import math
import os
import sys
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
BUILT = os.path.join(HERE, '..', '..', 'Circuit_Lectures', 'Week_06', 'C16b_Two_Equations_at_Once_v2.0.8.html')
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
    def __eq__(s, o): o = cc(o); return s.a == o.a and s.b == o.b
    __radd__ = __add__
    __rmul__ = __mul__
    def __rsub__(s, o): return cc(o) - s
    def __neg__(s): return C(-s.a, -s.b)
    def __repr__(s): return '%s%+sj' % (s.a, s.b)


def cc(v):
    """Any number as C."""
    return v if isinstance(v, C) else C(v)


def gauss(A, K):
    """Solve A X = K by Gaussian elimination with exact numbers; None when A is singular. Back-substitution is checked."""
    n = len(A)
    M = [[cc(v) for v in row] + [cc(k)] for row, k in zip(A, K)]
    for col in range(n):
        piv = next((r for r in range(col, n) if not M[r][col] == 0), None)
        if piv is None:
            return None
        M[col], M[piv] = M[piv], M[col]
        for r in range(n):
            if r != col and not M[r][col] == 0:
                f = M[r][col] / M[col][col]
                M[r] = [a - f * b for a, b in zip(M[r], M[col])]
    X = [M[r][n] / M[r][r] for r in range(n)]
    for row, k in zip(A, K):
        ok(sum((cc(a) * x for a, x in zip(row, X)), C(0)) == cc(k), 'back-substitution %r' % X)
    return X


def det2(A):
    """Determinant of a 2 by 2."""
    return cc(A[0][0]) * A[1][1] - cc(A[0][1]) * A[1][0]


def polar(z, d=2):
    """A complex number as the page writes it in magnitude and phase: '2.83∠−45°'."""
    w = complex(float(z.a), float(z.b))
    m, ph = abs(w), math.degrees(cmath.phase(w))
    t = lambda v: ('−' if round(v, d) < 0 else '') + ('%g' % abs(round(v, d)))
    return '%s∠%s°' % (t(m), t(ph))


J = C(0, 1)
FOUND = []


def says(s, what):
    """The page text s must be in the built file."""
    FOUND.append((s, what))


# ── LECTURE ── Example 1: 3x + y = 9, 2y = 8 − x (lined up: x + 2y = 8)
A1, K1 = [[3, 1], [1, 2]], [9, 8]
X1 = gauss(A1, K1)
ok(X1 == [2, 3], 'Example 1 answer %r' % X1)
ok(det2(A1) == 5, 'Example 1 determinant')
ok(3 * 2 == 6 and 1 * 1 == 1 and 6 - 1 == 5, 'Example 1 diagonals')
# the inverse by hand: swap 3 and 2, change the signs of the 1s, times 1/5; then times K
inv = [[F(2, 5), F(-1, 5)], [F(-1, 5), F(3, 5)]]
ok([inv[0][0] * 9 + inv[0][1] * 8, inv[1][0] * 9 + inv[1][1] * 8] == [2, 3], 'Example 1 inverse times K')
ok(2 * 9 == 18 and -1 * 8 == -8 and (18 - 8) / 5 == 2 and -1 * 9 == -9 and 3 * 8 == 24 and (-9 + 24) / 5 == 3, 'Example 1 rows')
ok(3 * 2 + 3 == 9 and 2 * 3 == 8 - 2, 'Example 1 checks')
for s, w in [('determinant = 6 − 1 = 5', 'Ex1 determinant'), ('${x} = (18 − 8)/5 = 2', 'Ex1 x'), ('${y} = (−9 + 24)/5 = 3', 'Ex1 y'),
             ("'2 · 9 = 18','−1 · 8 = −8','18 − 8 = 10','10/5 = 2'", 'Ex1 top row'), ("'−1 · 9 = −9','3 · 8 = 24','−9 + 24 = 15','15/5 = 3'", 'Ex1 bottom row'),
             ("i:['2','−1','−1','3'],k:['9','8'],d:'5',r:['2','3']", 'Ex1 inverse picture'), ("'3 × 2 = 6','1 × 1 = 1','6 − 1 = 5'", 'Ex1 diagonals'),
             ('3(2) + 3 = 9', 'Ex1 check 1'), ('2(3) = 8 − 2', 'Ex1 check 2'), ("K:['9','8'],X:['2','3']", 'Ex1 boxes')]:
    says(s, w)

# Example 2: 4x − y = 10, 3y = 2x (lined up: −2x + 3y = 0)
A2, K2 = [[4, -1], [-2, 3]], [10, 0]
X2 = gauss(A2, K2)
ok(X2 == [3, 2], 'Example 2 answer %r' % X2)
ok(4 * 3 - 2 == 10 and 3 * 2 == 2 * 3, 'Example 2 checks')
for s, w in [('${x} = 3,&ensp;${y} = 2', 'Ex2 answer'), ('4(3) − 2 = 10', 'Ex2 check 1'), ('3(2) = 2(3)', 'Ex2 check 2'),
             ("K:['10','0'],X:['3','2']", 'Ex2 boxes')]:
    says(s, w)

# Example 3: x + 2y = 8, 2x + 4y = 10: singular
A3 = [[1, 2], [2, 4]]
ok(gauss(A3, [8, 10]) is None and det2(A3) == 0, 'Example 3 singular')
ok(1 * 4 == 4 and 2 * 2 == 4, 'Example 3 diagonals')
# with 16 the second line is the first one doubled (every point), with 10 parallel (none)
ok(all(2 * a == b for a, b in zip([1, 2, 8], [2, 4, 16])) and 2 * 8 != 10, 'Example 3 same line with 16, parallel with 10')
for s, w in [('determinant = 4 − 4 = 0', 'Ex3 determinant'), ("['1 × 4 = 4','2 × 2 = 4','4 − 4 = 0']", 'Ex3 diagonals')]:
    says(s, w)

# Example 4: three node voltages (circuit 12 V source, 2 Ω, 2 Ω, 1 Ω, 1 Ω): the node equations as given, then times 2
G = lambda r: F(1, r)
# node B: VB(1/2 + 1/2 + 1/1) − VA(1/2) − VC(1/1) = 0; node C: VC(1/1 + 1/1) − VB(1/1) = 0
ok((G(2) + G(2) + G(1)) * 2 == 4 and G(2) * 2 == 1 and G(1) * 2 == 2 and G(1) + G(1) == 2, 'Example 4 cleared fractions')
A4, K4 = [[1, 0, 0], [-1, 4, -2], [0, -1, 2]], [12, 0, 0]
X4 = gauss(A4, K4)
ok(X4 == [12, 4, 2], 'Example 4 answer %r' % X4)
ok(-12 + 4 * 4 - 2 * 2 == 0 and -4 + 2 * 2 == 0, 'Example 4 checks')
ok(gauss(A4, [24, 0, 0]) == [24, 8, 4], 'Example 4 with a 24 V source')
for s, w in [('${VA} = 12 V, ${VB} = 4 V, ${VC} = 2 V', 'Ex4 answer'), ('−12 + 16 − 4 = 0', 'Ex4 check B'), ("'−4 + 4 = 0'", 'Ex4 check C'),
             ('source 24 V: 24 V, 8 V, 4 V', 'Ex4 24 V'), ("K:['12','0','0'],X:['12','4','2']", 'Ex4 boxes'),
             ("mx(['24'],['8'],['4'])", 'Ex4 24 V answer'), ("['12 V','4 V','2 V']", 'Ex4 circuit labels')]:
    says(s, w)

# Example 5: (1 + j2)x − jy = 6∠0°, −jx + (1 + j)y = 0
A5, K5 = [[1 + 2 * J, -J], [-J, 1 + J]], [6, 0]
X5 = gauss(A5, K5)
ok(X5 == [2 - 2 * J, C(2)], 'Example 5 answer %r' % X5)
ok(polar(X5[0]) == '2.83∠−45°' and polar(X5[1]) == '2∠0°', 'Example 5 polar %s %s' % (polar(X5[0]), polar(X5[1])))
ok(-J * (2 - 2 * J) == -2 - 2 * J and (1 + J) * 2 == 2 + 2 * J, 'Example 5 check products')
for s, w in [('${x} = 2.83∠−45°', 'Ex5 x'), ('${y} = 2∠0°', 'Ex5 y'), ('(−2 − ${j}2) + (2 + ${j}2) = 0', 'Ex5 check'),
             ("X:['2.83∠−45°','2∠0°']", 'Ex5 boxes'), ('${x} = 2 − ${j}2 = ', 'Ex5 rectangular')]:
    says(s, w)

# ── BUILD IT ── six sets: the rows the page expects, and the answers it shows
BQ = [([[2, 1], [1, 3]], [7, 6], [3, 1], ['2(3) + 1 = 7', '3 + 3(1) = 6']),
      ([[5, -2], [1, 3]], [6, 8], [2, 2], ['5(2) = 6 + 2(2)', '3(2) + 2 = 8']),        # 5x = 6 + 2y, 3y + x = 8
      ([[-3, 2], [1, -1]], [0, -2], [4, 6], ['2(6) = 3(4)', '4 − 6 = −2']),           # 2y = 3x, x − y = −2
      ([[1, 1, 1], [2, 0, 1], [0, 3, -2]], [6, 5, 0], [1, 2, 3], ['1 + 2 + 3 = 6', '2(1) + 3 = 5', '3(2) = 2(3)']),
      ([[1, 0, 0], [-1, 3, -1], [0, -1, 2]], [20, 0, 0], [20, 8, 4], ['20 = 20', '3(8) − 20 − 4 = 0', '2(4) − 8 = 0']),
      ([[5, -2], [-2, 4]], [16, 0], [4, 2], ['4(5) − 2(2) − 16 = 0', '2(4) − 4(2) = 0'])]
for A, K, X, chk in BQ:
    ok(gauss(A, K) == X, 'Build set %r' % (A,))
    says('A:%s,K:%s,X:%s' % (str(A).replace(' ', ''), str(K).replace(' ', ''), str(X).replace(' ', '')), 'Build set data')
    says("c:['%s']" % "','".join(chk), 'Build set checks')
ok(5 * 2 == 6 + 2 * 2 and 3 * 2 + 2 == 8 and 2 * 6 == 3 * 4 and 4 - 6 == -2 and 3 * 8 - 20 - 4 == 0 and 2 * 4 - 8 == 0, 'Build checks')
ok(4 * 5 - 2 * 2 - 16 == 0 and 2 * 4 - 4 * 2 == 0, 'Build mesh checks')

# ── YOUR TURN ──
# 1: 4x + y = 9, 3y = 2x + 13 (lined up: −2x + 3y = 13)
T1 = [[4, 1], [-2, 3]]
ok(det2(T1) == 14 and gauss(T1, [9, 13]) == [1, 5], 'Your turn 1')
ok(4 * 3 - (1 * -2) == 14 and (3 * 9 - 1 * 13) / 14 == 1 and (2 * 9 + 4 * 13) / 14 == 5 and 27 - 13 == 14 and 18 + 52 == 70, 'Your turn 1 working')
ok(4 * 1 + 5 == 9 and 3 * 5 == 2 * 1 + 13, 'Your turn 1 check')
# 2: 2x − 3y = 6, −4x + 6y = 9: det 0, −2 × (2, −3, 6) = (−4, 6, −12) ≠ 9: parallel
T2 = [[2, -3], [-4, 6]]
ok(det2(T2) == 0 and gauss(T2, [6, 9]) is None and -2 * 6 == -12 and -2 * 6 != 9, 'Your turn 2')
# 3: V_A = 14 (14 V, 2 Ω, 6 Ω, 3 Ω, 6 Ω): node B: VB(1/2 + 1/6 + 1/3) − VA(1/2) − VC(1/3) = 0; node C: VC(1/3 + 1/6) − VB(1/3) = 0
ok([x * 6 for x in (G(2) + G(6) + G(3), G(2), G(3))] == [6, 3, 2] and [x * 6 for x in (G(3) + G(6), G(3))] == [3, 2], 'Your turn 3 times 6')
T3 = [[1, 0, 0], [-3, 6, -2], [0, -2, 3]]
ok(gauss(T3, [14, 0, 0]) == [14, 9, 6], 'Your turn 3')
ok(-3 * 14 + 6 * 9 - 2 * 6 == 0 and -42 + 54 - 12 == 0 and -2 * 9 + 3 * 6 == 0 and -18 + 18 == 0, 'Your turn 3 check')
for s, w in [("f:[['determinant','',14],[x,'',1],[y,'',5]]", 'YT1 answers'), ("'determinant = 12 − (−2) = 14'", 'YT1 determinant'),
             ('${x} = (27 − 13)/14 = 1', 'YT1 x'), ('${y} = (18 + 52)/14 = 5', 'YT1 y'), ("f:[['determinant','',0]]", 'YT2 answer'),
             ("'determinant = 12 − 12 = 0'", 'YT2 determinant'), ("f:[[VB,' V',9],[VC,' V',6]]", 'YT3 answers'),
             ('${VA} = 14 V,&ensp;${VB} = 9 V,&ensp;${VC} = 6 V', 'YT3 solution'), ('check: −42 + 54 − 12 = 0,&ensp;−18 + 18 = 0', 'YT3 check'),
             ("['14 V','9 V','6 V']", 'YT3 circuit labels'), ("mx(['1','0','0'],['−3','6','−2'],['0','−2','3'])", 'YT3 matrix'),
             ("Yes. 4(1) + 5 = 9, and 3(5) = 2(1) + 13.", 'YT1 feedback')]:
    says(s, w)

html = open(sys.argv[1] if len(sys.argv) > 1 else BUILT, encoding='utf-8').read()
for s, w in FOUND:
    ok(s in html, 'not in the built file: %s (%s)' % (s, w))
print('independent_check_c16b: %d comparisons, %d disagree' % (count, bad))
sys.exit(1 if bad else 0)
