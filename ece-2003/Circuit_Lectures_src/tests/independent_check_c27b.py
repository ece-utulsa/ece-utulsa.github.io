#!/usr/bin/env python3
"""Independent check of every number C27b v1.0.0 (Completing the Square) shows (standard C-4).

Usage: python3 tests/independent_check_c27b.py [built.html]
Each quadratic is completed here with exact fractions and checked by expanding back and, for the equations, by solving
with the quadratic formula (sympy for the general formula); nothing is read from the page's code. Every value is then
compared with the text the page writes, and those strings are looked up in the built file, so a value that changed
there fails here. The Sliders' sentence under the pictures is recomputed for every b and c the sliders can reach.
Exit 1 on any disagreement.
"""
import math
import os
import sys
from fractions import Fraction as F

import sympy as sp

HERE = os.path.dirname(os.path.abspath(__file__))
BUILT = os.path.join(HERE, '..', '..', 'Circuit_Lectures', 'Week_13', 'C27b_Completing_the_Square_v1.0.10.html')
bad = 0
count = 0


def ok(cond, what):
    """Record one comparison."""
    global bad, count
    count += 1
    if not cond:
        bad += 1
        print('DISAGREE:', what)


def complete(a, b, c):
    """a s² + b s + c = a (s + p)² + r, with p and r exact."""
    a, b, c = F(a), F(b), F(c)
    p = b / (2 * a)
    return p, c - a * p * p


def roots(a, b, c):
    """The two roots of a s² + b s + c = 0 as complex numbers (quadratic formula)."""
    d = b * b - 4 * a * c
    q = complex(0, math.sqrt(-d)) if d < 0 else math.sqrt(d)
    return (-b + q) / (2 * a), (-b - q) / (2 * a)


# History: x² + x = 3/4 and x² + 10x = 39
p, r = complete(1, 1, 0)
ok(p == F(1, 2) and p * p == F(1, 4) and F(3, 4) + p * p == 1, 'tablet: (x + 1/2)² = 1, corner 1/4')
p, r = complete(1, 10, 0)
ok(p == 5 and p * p == 25 and 39 + p * p == 64, 'al-Khwarizmi: half of 10 is 5, 25, (x + 5)² = 64')
ok(sorted(x.real for x in roots(1, 10, -39)) == [-13, 3], 'al-Khwarizmi: x = 3 (and −13)')

# Example 1: s² + 6s + 13 (not set equal to zero)
p, r = complete(1, 6, 13)
ok(p == 3 and p * p == 9 and r == 4 and math.isqrt(4) == 2, 'Example 1: half 3, corner 9, (s + 3)² + 4 = (s + 3)² + 2²')
ok(9 + 4 == 13, 'Example 1: check 9 + 4 = 13')
s = sp.symbols('s')
ok(sp.expand((s + 3) ** 2 + 4 - (s ** 2 + 6 * s + 13)) == 0, 'Example 1: expands back')

# Example 2: 2s² + 12s + 26
p, r = complete(2, 12, 26)
ok(p == 3 and r == 8 and 2 * 9 == 18 and -18 + 26 == 8 and r == 2 * 4, 'Example 2: 2(s + 3)² + 8 = 2[(s + 3)² + 2²]')
ok(sp.expand(2 * ((s + 3) ** 2 + 4) - (2 * s ** 2 + 12 * s + 26)) == 0, 'Example 2: expands back')
ok(26 - 9 == 17 and 2 * 9 + 17 == 35 and 35 != 26, 'Example 2: the mistake gives 17, check 35, not 26')

# Example 3: s² + 6s + 5 = 0
p, r = complete(1, 6, 5)
ok(-5 + 9 == 4 and p == 3, 'Example 3: (s + 3)² = −5 + 9 = 4')
ok(sorted(x.real for x in roots(1, 6, 5)) == [-5, -1], 'Example 3: s = −1, −5')
ok((-1) ** 2 + 6 * (-1) + 5 == 0 and 1 - 6 + 5 == 0, 'Example 3: check −1')
ok((-5) ** 2 + 6 * (-5) + 5 == 0 and 25 - 30 + 5 == 0, 'Example 3: check −5')

# Example 4: s² + 6s + 13 = 0
ok(-13 + 9 == -4, 'Example 4: (s + 3)² = −4')
r1, r2 = roots(1, 6, 13)
ok({r1, r2} == {complex(-3, 2), complex(-3, -2)}, 'Example 4: s = −3 ± j2')
ok(complex(-3, 2) ** 2 + 6 * complex(-3, 2) + 13 == 0, 'Example 4: −3 + j2 is a root')
ok(sorted(x.real for x in roots(2, 12, 26)) == [-3, -3], 'Example 4: with 2 in front, the same roots')

# The formula, with letters
a, b, c = sp.symbols('a b c', nonzero=True)
for sign in (1, -1):
    root = (-b + sign * sp.sqrt(b ** 2 - 4 * a * c)) / (2 * a)
    ok(sp.simplify(a * root ** 2 + b * root + c) == 0, 'formula root %+d' % sign)
ok(sp.simplify((b / (2 * a)) ** 2 - c / a - (b ** 2 - 4 * a * c) / (4 * a ** 2)) == 0, 'b²/4a² − c/a = (b² − 4ac)/4a²')
ok(sp.simplify(c / a - 4 * a * c / (4 * a ** 2)) == 0, 'c/a = 4ac/4a²')

# Your turn
p, r = complete(1, 6, 9)
ok(p == 3 and r == 0, 'Your turn 1: (s + 3)² + 0')
r1, r2 = roots(1, -4, 1)
ok(abs(r1 - (2 + math.sqrt(3))) < 1e-12 and abs(r2 - (2 - math.sqrt(3))) < 1e-12, 'Your turn 2: s = 2 ± √3')
ok('%.2f' % r1.real == '3.73' and '%.2f' % r2.real == '0.27', 'Your turn 2: 3.73 or 0.27')
ok(complete(1, -4, 1) == (-2, -3), 'Your turn 2: (s − 2)² = 3')
p, r = complete(1, 5, 8)
ok(p == F(5, 2) and p * p == F(25, 4) and r == F(7, 4), 'Your turn 3: 2.5, 6.25, (s + 2.5)² + 1.75')

# Sliders: every b and c the sliders reach (b −8…8, c 0…20, steps of 0.5)
n_s = 0
for bi in range(-16, 17):
    for ci in range(0, 41):
        B0, C0 = F(bi, 2), F(ci, 2)
        p, lo = complete(1, B0, C0)
        r1, r2 = roots(1, float(B0), float(C0))
        if lo > 0:
            good = abs(r1.real + float(p)) < 1e-9 and abs(abs(r1.imag) - math.sqrt(lo)) < 1e-9
        elif lo == 0:
            good = abs(r1 - r2) < 1e-6 and abs(r1.real + float(p)) < 1e-9
        else:
            good = abs(r1.imag) < 1e-12 and abs(sorted([r1.real, r2.real])[0] - (-float(p) - math.sqrt(-lo))) < 1e-9
        ok(good and abs(float(lo) - (float(C0) - float(B0) ** 2 / 4)) < 1e-12, 'Sliders b=%s c=%s' % (B0, C0))
        n_s += 1

# The strings the page writes, in the built file
built = sys.argv[1] if len(sys.argv) > 1 else BUILT
text = open(built, encoding='utf-8').read()
for k in ["`(${x} + ${fr('1','2')})${up('2')} = 1`", "`(${x} + 5)${up('2')} = 64`", "`${S3} + 4`", "`check:&ensp;9 + 4 = 13`",
          "`2[${S3} + ${g('2')}${up('2')}]`", "`check:&ensp;2(9) + 8 = 26`", "'2(9) + 17 = 35, not 26'",
          "`${s} + 3 = 2,&ensp;${s} = −1`", "`${s} + 3 = −2,&ensp;${s} = −5`", "'1 − 6 + 5 = 0'", "'25 − 30 + 5 = 0'",
          "`${s} = −3 ± ${j}2`", "`${S3} = −4`", "`${s} = ${fr(`−${B_} ± √(${DS})`,'2'+aa)}`",
          "`${s} = 2 ± √3 = 3.73 or 0.27`", "`(${s} + 2.5)${up('2')} + 1.75`", "`(${s} + 3)${up('2')} + 0`",
          "`5/2 = 2.5,&ensp;2.5${up('2')} = 6.25`", "`(${s} − 2)${up('2')} = 3`"]:
    ok(k in text, 'string in the built file: ' + k)

print('independent_check_c27b: %d comparisons (%d slider settings), %d disagree' % (count, n_s, bad))
sys.exit(1 if bad else 0)
