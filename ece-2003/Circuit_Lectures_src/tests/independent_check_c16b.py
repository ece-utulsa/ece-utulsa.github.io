#!/usr/bin/env python3
"""Independent check of every number C16b (Two Equations at Once) shows (standard C-4).

Usage: python3 tests/independent_check_c16b.py [built.html]
Each pair of equations is solved here by elimination with exact fractions (complex numbers as pairs of fractions), not
by the page's inverse recipe, and every value is compared with the text the page writes. The strings the page writes are
then looked up in the built file, so a value that changed there fails here. Exit 1 on any disagreement.
"""
import os
import re
import sys
from fractions import Fraction as F

HERE = os.path.dirname(os.path.abspath(__file__))
BUILT = os.path.join(HERE, '..', '..', 'Circuit_Lectures', 'Week_06', 'C16b_Two_Equations_at_Once_v1.0.5.html')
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


def eliminate(a, b, c, d, e, f):
    """Solve a x + b y = e, c x + d y = f by elimination (no inverse formula): returns (x, y), or None if no single answer."""
    a, b, c, d, e, f = map(cc, (a, b, c, d, e, f))
    # take c times the first from a times the second: (a d - c b) y = a f - c e
    k = a * d - c * b
    if k == 0:
        return None
    y = (a * f - c * e) / k
    x = (e - b * y) / a if not a == 0 else (f - d * y) / c
    ok(a * x + b * y == e and c * x + d * y == f, 'back-substitution of %r, %r' % (x, y))
    return x, y


def det(a, b, c, d):
    """The determinant a d - b c, written out as the page does."""
    return cc(a) * cc(d) - cc(b) * cc(c)


J = C(0, 1)
# ── History: the Nine Chapters problem, three equations in three unknowns (columns of the counting board)
E1, E2, E3 = (3, 2, 1, 39), (2, 3, 1, 34), (1, 2, 3, 26)
s = [3 * E2[i] - 2 * E1[i] for i in range(4)]
ok(s == [0, 5, 1, 24], '3·eq2 − 2·eq1 = 5y + z = 24, got %s' % s)
t = [3 * E3[i] - E1[i] for i in range(4)]
ok(t == [0, 4, 8, 39], '3·eq3 − eq1 = 4y + 8z = 39 (the board, second state), got %s' % t)
u = [5 * t[i] - 4 * s[i] for i in range(4)]
ok(u == [0, 0, 36, 99], '5(4y + 8z = 39) − 4(5y + z = 24) = 36z = 99, got %s' % u)
ok(3 * 2 - 2 * 3 == 0, '3(2) − 2(3) = 0')

# ── Lines and elimination: 3x + y = 9, x + 2y = 8
x, y = eliminate(3, 1, 1, 2, 9, 8)
ok((x, y) == (C(2), C(3)), 'Lines: crossing (2, 3)')
ok(3 * 0 + 9 == 9 and 3 * 3 + 0 == 9, 'Lines: (0, 9) and (3, 0) are on 3x + y = 9')
ok(6 - 1 == 5 and 18 - 8 == 10 and F(10, 5) == 2 and 8 - 2 == 6 and F(6, 2) == 3, 'Elimination: 6x − x, 18 − 8, 10/5, 8 − 2, 6/2')

# ── Example 1: the same pair by the eight steps
ok(det(3, 1, 1, 2) == 5, 'Example 1: determinant 5')
inv = [[F(2, 5), F(-1, 5)], [F(-1, 5), F(3, 5)]]
ok(inv[0][0] * 9 + inv[0][1] * 8 == 2 and inv[1][0] * 9 + inv[1][1] * 8 == 3, 'Example 1: A⁻¹K = (2, 3)')
ok(2 * 9 == 18 and -1 * 8 == -8 and -1 * 9 == -9 and 3 * 8 == 24 and F(-9 + 24, 5) == 3, 'Example 1: the products of step 8')
x, y = eliminate(3, 1, 1, 2, 4, 3)
ok((x, y) == (C(1), C(1)), 'Example 1 with K = 4, 3: x = y = 1')
ok(F(2 * 4 - 1 * 3, 5) == 1 and F(-1 * 4 + 3 * 3, 5) == 1, 'Example 1 with K = 4, 3: written step 8')
# A⁻¹A = identity (Why it works)
A = [[3, 1], [1, 2]]
I = [[sum(inv[r][k] * A[k][c] for k in range(2)) for c in range(2)] for r in range(2)]
ok(I == [[1, 0], [0, 1]], 'Why it works: A⁻¹A = identity')
ok(2 * 3 - 1 * 1 == 5 and -1 * 3 + 3 * 1 == 0 and 2 * 1 - 1 * 2 == 0 and -1 * 1 + 3 * 2 == 5, 'Why it works: the four products')

# ── Example 2: 4x − y = 10, −2x + 3y = 0
ok(det(4, -1, -2, 3) == 10 and (-1) * (-2) == 2, 'Example 2: determinant 12 − 2 = 10')
x, y = eliminate(4, -1, -2, 3, 10, 0)
ok((x, y) == (C(3), C(2)), 'Example 2: (3, 2)')
ok(F(3 * 10 + 1 * 0, 10) == 3 and F(2 * 10 + 4 * 0, 10) == 2, 'Example 2: step 8')
ok(4 * 3 - 2 == 10 and -2 * 3 + 3 * 2 == 0, 'Example 2: check')

# ── Example 3: x + 2y = 8, 2x + 4y = 10 (and 16)
ok(det(1, 2, 2, 4) == 0, 'Example 3: determinant 0')
ok(eliminate(1, 2, 2, 4, 8, 10) is None and 2 * 8 == 16, 'Example 3: no single answer; first doubled gives 16')
ok(2 * 8 != 10, 'Example 3: 16 is not 10, parallel')

# ── Example 4: (1 + j2)x − j y = 6, −j x + (1 + j) y = 0
a, b, c, d = 1 + 2 * J, C(0, -1), C(0, -1), 1 + J
ok(a * d == C(-1, 3), 'Example 4: (1 + j2)(1 + j) = −1 + j3')
ok(b * c == C(-1), 'Example 4: (−j)(−j) = −1')
ok(det(a, b, c, d) == C(0, 3), 'Example 4: determinant j3')
x, y = eliminate(a, b, c, d, 6, 0)
ok(x == C(2, -2) and y == C(2), 'Example 4: x = 2 − j2, y = 2, got %r %r' % (x, y))
ok(a * 2 + b * 1 == C(2, 3) and c * 2 + d * 1 == C(1, -1), 'Example 4: the guess x = 2, y = 1 lands at 2 + j3 and 1 − j')
ok((1 + J) * 6 == C(6, 6) and C(6, 6) / C(0, 3) == C(2, -2) and C(0, 6) / C(0, 3) == 2, 'Example 4: step 8')
ok(C(1) / J == C(0, -1), 'Example 4: 1/j = −j')
ok(a * x == C(6, 2) and b * y == C(0, -2), 'Example 4: check 1, 6 + j2 then −j2')
ok(c * x == C(-2, -2) and d * y == C(2, 2), 'Example 4: check 2, −2 − j2 and 2 + j2')

# ── Slide it presets and Aim it pairs
for m, want in [((3, 1, 1, 2, 9, 8), (2, 3)), ((4, -1, -2, 3, 10, 0), (3, 2)), ((2, 1, -1, 1, 3, 0), (1, 1)), ((1, 2, 2, 4, 8, 10), None)]:
    r = eliminate(*m)
    ok((r is None and want is None) or (r is not None and want is not None and r == (C(want[0]), C(want[1]))), 'Slide it preset %s' % (m,))
for q in [(1 + 2 * J, -J, -J, 1 + J, 6, 0), (2 + J, -1, -1, 2 - J, 4, 4), (2 + 2 * J, -2, -2, 2 - 2 * J, 2, 4)]:
    r = eliminate(*q)
    ok(r is not None, 'Aim it pair %s solvable' % (q,))
    # the drag grid is 0.5 from −4.5 to 4.5: the answer must be reachable by hand
    ok(all(abs(v.a) <= F(9, 2) and abs(v.b) <= F(9, 2) and (2 * v.a).denominator == 1 and (2 * v.b).denominator == 1 for v in r),
       'Aim it pair %s: answer %r on the drag grid' % (q, r))

# ── Your turn
ok(det(5, -2, -2, 4) == 16 and eliminate(5, -2, -2, 4, 16, 0) == (C(4), C(2)), 'Your turn 1: 16; (4, 2)')
ok(det(5, -2, -2, 4) + 2 * ((-2) * (-2)) == 24, 'Your turn 1: adding the other diagonal gives 24 (the feedback case)')
ok(det(2, -3, -4, 6) == 0 and eliminate(2, -3, -4, 6, 6, 9) is None and -2 * 6 != 9, 'Your turn 2: 0, parallel (9 is not −12)')
a, b, c, d = 2 + J, -J, -J, 2 - J
ok(a * d == 5 and b * c == -1 and det(a, b, c, d) == 6, 'Your turn 3: 5 − (−1) = 6')
ok(eliminate(a, b, c, d, 3, 9) == (C(1, 1), C(3, 2)), 'Your turn 3: (1 + j, 3 + j2)')
ok((3 * (2 - J) + 9 * J) / 6 == C(1, 1) and (3 * J + 9 * (2 + J)) / 6 == C(3, 2), 'Your turn 3: the solution lines')

# ── the strings in the built file (the spec's Key numbers and the lines above)
path = sys.argv[1] if len(sys.argv) > 1 else BUILT
text = open(path, encoding='utf-8').read()
spec = open(os.path.join(HERE, '..', 'specs', 'Week_06', 'C16b_Two_Equations_at_Once_v1.0.2_slide_spec.md'), encoding='utf-8').read()
keys = re.findall(r'^\|\s*`([^`]+)`', spec.split('## Key numbers')[1], re.M)
for k in keys:
    ok(k in text, 'key number `%s` in the built file' % k)
for k in ["data-m=\"3 1 1 2 9 8\"", "data-m=\"4 -1 -2 3 10 0\"", "data-m=\"2 1 -1 1 3 0\"", "data-m=\"1 2 2 4 8 10\"",
          "{a:[1,2],b:[0,-1],c:[0,-1],d:[1,1],e:[6,0],f:[0,0]}", "{a:[2,1],b:[-1,0],c:[-1,0],d:[2,-1],e:[4,0],f:[4,0]}",
          "{a:[2,2],b:[-2,0],c:[-2,0],d:[2,-2],e:[2,0],f:[4,0]}",
          "{a:[5,0],b:[-2,0],c:[-2,0],d:[4,0],e:[16,0],f:[0,0]", "{a:[2,0],b:[-3,0],c:[-4,0],d:[6,0],e:[6,0],f:[9,0]",
          "{a:[2,1],b:[0,-1],c:[0,-1],d:[2,-1],e:[3,0],f:[9,0]", "[[0,0,36,99],[0,5,1,24],[3,2,1,39]]", "[[0,4,8,39],[0,5,1,24],[3,2,1,39]]"]:
    ok(k in text, 'page data `%s` in the built file' % k)
print('independent_check_c16b: %d comparisons, %d disagree' % (count, bad))
sys.exit(1 if bad else 0)
