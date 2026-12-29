#!/usr/bin/env python3
"""Independent recomputation of the numbers C4 The Passive Sign Convention and Power Balance v2.1.0 adds (Weeks 1-4 fix
pass, 29 Dec 2026), Interactive Lecture Standard C-4. The rest of C4 is checked by c4() in tests/independent_check.py.

Usage: python3 tests/independent_check_c4.py
Checks: the Your-turn answers (decision D1), recomputed from the problem text as written in C4/lecture.js: each element's
v, i and the terminal its current arrow enters are read from the words, and the power absorbed is worked out as energy
per second carried in by the current, not with the lecture's rule: a current i (A) along an arrow that enters the
terminal marked s (+1 for +, -1 for -) carries charge into that terminal and out of the other, so it moves charge from
the terminal at potential s*v/2 to the one at -s*v/2 (taking the midpoint as 0 V); the power absorbed is the charge rate
times the drop, i * (s*v/2 - (-s*v/2)) = s*v*i. Then: the three powers add to zero (a series loop conserves energy), the
answers written in the file equal them, each listed wrong value lies outside the field tolerance, and the wrong value's
named mistake gives it (p = v i on A; the sign of (-6)(-2) dropped on C).
Exit status 0 when every number agrees.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL_TOL = 1e-9
ROWS = []


def check(what, got, want, ok=None):
    """Record a recomputed value against the written one."""
    if ok is None:
        ok = abs(got - want) <= REL_TOL * max(abs(want), 1.0)
    ROWS.append((what, got, want, ok))


def absorbed(v, i, sign):
    """Power absorbed (W) from charge rate times potential drop: the arrow enters the terminal of sign `sign`."""
    v_in, v_out = sign * v / 2.0, -sign * v / 2.0
    return i * (v_in - v_out)


def main():
    """Run the checks and print the table."""
    js = open(os.path.join(HERE, 'C4', 'lecture.js'), encoding='utf-8').read()
    yt = js[js.index('const YOUR_TURN'):js.index('}];', js.index('const YOUR_TURN'))]
    words = ' '.join(re.findall(r"'([^']*)'", yt[:yt.index('fields:')])).replace('−', '-')
    elems = {}
    for m in re.finditer(r'([ABC]): v_\1 = (-?[0-9.]+) V, i_\1 = (-?[0-9.]+) A, (?:its current arrow|its arrow) enters its ([+-]) terminal', words):
        elems[m.group(1)] = (float(m.group(2)), float(m.group(3)), 1 if m.group(4) == '+' else -1)
    check('three elements read from the problem text', len(elems), 3)
    p = {k: absorbed(*elems[k]) for k in elems}
    tol = float(re.search(r'const YT_TOL = ([0-9.]+);', js).group(1))
    ans = {m.group(1): float(m.group(2)) for m in re.finditer(r"k: '(p[ABC])', name: '[^']+', ans: (-?[0-9.]+)", yt)}
    for k in 'ABC':
        check('Your turn: p_%s absorbed (W), v = %g V, i = %g A, arrow enters %s' % (k, elems[k][0], elems[k][1], '+' if elems[k][2] > 0 else '-'), p[k], ans['p' + k])
    check('Your turn: p_A + p_B + p_C = 0 (W)', p['A'] + p['B'] + p['C'], 0.0)
    delivered = -sum(x for x in p.values() if x < 0)
    absorbed_total = sum(x for x in p.values() if x > 0)
    check('Your turn: power delivered %g W = power absorbed (W)' % delivered, delivered, absorbed_total)
    wrong = {m.group(1): float(m.group(2)) for m in re.finditer(r"\{ k: '(p[ABC])', val: (-?[0-9.]+)", yt)}
    va, ia, _ = elems['A']
    check('Your turn wrong p_A: p = v i used where the arrow enters - (W)', va * ia, wrong['pA'])
    vc, ic, _ = elems['C']
    check('Your turn wrong p_C: sign of (-6)(-2) dropped (W)', -abs(vc * ic), wrong['pC'])
    for k, val in wrong.items():
        check('Your turn: wrong %s = %g lies outside ±%g W of %g' % (k, val, tol, ans[k]), abs(val - ans[k]), tol, abs(val - ans[k]) > tol)
    bad = 0
    for what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-78s recomputed %-10.6g written %-10.6g' % ('ok ' if ok else 'BAD', what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
