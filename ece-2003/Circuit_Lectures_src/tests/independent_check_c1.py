#!/usr/bin/env python3
"""Independent recomputation of the numbers C1 Charge, Current, Voltage and Power v2.1.0 adds or changes (Weeks 1-4 fix
pass, 29 Dec 2026), Interactive Lecture Standard C-4. The rest of C1 is checked by c1() in tests/independent_check.py.

Usage: python3 tests/independent_check_c1.py
Checks: the Your-turn answers (decision D1) from the problem text as written in C1/lecture.js (charge, time, voltage and
minutes read from the words, not from the answer fields), its listed wrong values, and that each wrong value lies
outside its field's tolerance; the new exit answers 3 and 4 (PPR-C1-005); the slide 1 and slide 4 readouts at 81 instants
each (C1-TEST-001: the result shown must follow from the factors shown, using the page's own rounding rule restated here).
Exit status 0 when every number agrees.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL_TOL = 1e-9
J_PER_KJ = 1000.0
S_PER_MIN = 60.0
ROWS = []


def text(name):
    """Text of a file in the C1 folder."""
    return open(os.path.join(HERE, 'C1', name), encoding='utf-8').read()


def check(what, got, want, tol=None):
    """Record a recomputed value against the written one (relative REL_TOL unless an absolute tol is given)."""
    ok = abs(got - want) <= (tol if tol is not None else REL_TOL * max(abs(want), 1e-12))
    ROWS.append((what, got, want, ok))


def main():
    """Run the checks and print the table."""
    js, html = text('lecture.js'), text('body.html')
    yt = js[js.index('const YOUR_TURN'):js.index('}];', js.index('const YOUR_TURN'))]
    words = ' '.join(re.findall(r"'([^']*)'", yt[:yt.index('fields:')]))
    q = float(re.search(r'passes ([0-9.]+) C', words).group(1))
    dt = float(re.search(r'in ([0-9.]+) s', words).group(1))
    v = float(re.search(r'has ([0-9.]+) V across', words).group(1))
    mins = float(re.search(r'in ([0-9.]+) minutes', words).group(1))
    i = q / dt                                   # A, i = Δq/Δt
    p = v * i                                    # W, current enters +: absorbed p = v i
    w = p * mins * S_PER_MIN / J_PER_KJ          # kJ, w = p t with t in s
    ans = {m.group(1): float(m.group(2)) for m in re.finditer(r"k: '(\w)', name: '\w', ans: ([0-9.]+)", yt)}
    tols = {k: float(t) for k, t in re.findall(r'(\w): ([0-9.]+)', re.search(r'const YT_TOL = \{([^}]*)\}', js).group(1))}
    check('Your turn: i = %g C / %g s (A)' % (q, dt), i, ans['i'])
    check('Your turn: p = %g V × i (W)' % v, p, ans['p'])
    check('Your turn: w = p × %g min × 60 s/min (kJ)' % mins, w, ans['w'])
    wrong = {m.group(1): float(m.group(2)) for m in re.finditer(r"\{ k: '(\w)', val: ([0-9.]+)", yt)}
    check('Your turn wrong i: Δt/Δq (1/A)', dt / q, wrong['i'])
    check('Your turn wrong p: v/i (V/A)', v / i, wrong['p'])
    check('Your turn wrong w: p × minutes (kJ)', p * mins / J_PER_KJ, wrong['w'])
    for k in 'ipw':
        ROWS.append(('Your turn: wrong %s lies outside the ±%g tolerance of the answer' % (k, tols[k]), abs(wrong[k] - ans[k]), tols[k], abs(wrong[k] - ans[k]) > tols[k]))
    ex3 = re.search(r'heater absorbs ([0-9.]+) W\. How much energy does it convert in ([0-9.]+) minutes\? <input data-ans="([0-9.]+)"', html)
    check('exit 3: %s W × %s min (kJ)' % (ex3.group(1), ex3.group(2)), float(ex3.group(1)) * float(ex3.group(2)) * S_PER_MIN / J_PER_KJ, float(ex3.group(3)))
    ex4 = re.search(r'source delivers ([0-9.]+) W\. Three resistors absorb ([0-9.]+), ([0-9.]+) and ([0-9.]+) W\. What does the fourth absorb\? <input data-ans="([0-9.]+)"', html)
    check('exit 4: power balance, delivered − three absorbed (W)', float(ex4.group(1)) - sum(float(ex4.group(k)) for k in (2, 3, 4)), float(ex4.group(5)))
    # C1-TEST-001: the readouts as the page writes them (time rounded to 0.1, then the product), at 81 instants each.
    s1_i = float(re.search(r'const S1_I = ([0-9.]+)', js).group(1))
    s4_p = float(re.search(r'const S4_P = ([0-9.]+)', js).group(1))
    bad1 = bad4 = 0
    for n in range(81):
        T = n * 0.1 + 0.037                      # s or min, off the 0.1 grid on purpose
        Ts = round(T / 0.1) * 0.1
        dq, shown_t = '%.1f' % (s1_i * Ts), '%.1f' % Ts
        bad1 += float(shown_t) > 0 and abs(float(dq) / float(shown_t) - s1_i) > 0.05
        wk, shown_m = '%.2f' % (s4_p * S_PER_MIN / J_PER_KJ * Ts), '%.1f' % Ts
        bad4 += abs(s4_p * S_PER_MIN * float(shown_m) / J_PER_KJ - float(wk)) > 0.005 + 1e-12
    ROWS.append(('C1-TEST-001 slide 1: instants where Δq/Δt as shown is not 3.0 A', bad1, 0, bad1 == 0))
    ROWS.append(('C1-TEST-001 slide 4: instants where 18 W × t as shown is not w within its last digit', bad4, 0, bad4 == 0))
    ok_rule = js.count('const Ts = roundTo(T);') == 2
    ROWS.append(('C1-TEST-001: both readouts round T before the product (as restated above)', int(ok_rule), 1, ok_rule))
    bad = 0
    for what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-80s recomputed %-12.6g written %-12.6g' % ('ok ' if ok else 'BAD', what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
