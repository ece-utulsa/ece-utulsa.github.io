#!/usr/bin/env python3
"""Independent recomputation of the numbers C2 The Lumped Circuit Model v2.1.0 adds or changes (Weeks 1-4 fix pass,
29 Dec 2026), Interactive Lecture Standard C-4. The rest of C2 is checked by c2() in tests/independent_check.py.

Usage: python3 tests/independent_check_c2.py
Checks: the Your-turn answers (decision D1), recomputed from the problem text as written in C2/lecture.js (source
voltage, the two resistances and the frequency read from the words): the series loop solved with the open switch as
1e12 Ω and the short as 1e-12 Ω (the limits R → ∞ and R → 0), so the lecture's "no current, no drop" shortcut is not
assumed; λ = c/f with the exact c; each listed wrong value and that it lies outside its field's tolerance; the
λ marker of slide 2 (PPR-C2-002) at the size-scale position of λ for each stage preset, from the scale constants.
Exit status 0 when every number agrees.
"""
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPEED_OF_LIGHT = 299792458.0         # m/s (exact SI value)
REL_TOL = 1e-9
ROWS = []


def text(name):
    """Text of a file in the C2 folder."""
    return open(os.path.join(HERE, 'C2', name), encoding='utf-8').read()


def check(what, got, want, tol=None):
    """Record a recomputed value against the written one (relative REL_TOL unless an absolute tol is given)."""
    ok = abs(got - want) <= (tol if tol is not None else REL_TOL * max(abs(want), 1e-12))
    ROWS.append((what, got, want, ok))


R_OPEN = 1e12                        # Ω: an open switch as a very large resistance (limit R → ∞)
R_SHORT = 1e-12                      # Ω: a short as a very small resistance (limit R → 0)


def loop(vs, ra, rb, switch_closed, short_b):
    """Series loop source → ra → rb (or rb in parallel with a short) → switch → source, solved as one series circuit
    with the ideal parts as limiting resistances (not the lecture's shortcuts). Returns (loop current A, v across switch V)."""
    rsw = R_SHORT if switch_closed else R_OPEN
    rbe = rb * R_SHORT / (rb + R_SHORT) if short_b else rb
    i = vs / (ra + rbe + rsw)
    return i, i * rsw


def main():
    """Run the checks and print the table."""
    js = text('lecture.js')
    yt = js[js.index('const YOUR_TURN'):js.index('}];', js.index('const YOUR_TURN'))]
    words = ' '.join(re.findall(r"'([^']*)'", yt[:yt.index('fields:')]))
    vs = float(re.search(r'A ([0-9.]+) V source', words).group(1))
    ra, rb = [float(x) for x in re.findall(r'a ([0-9.]+) Ω resistor', words)[:2]]
    short_r = float(re.search(r'short across the ([0-9.]+) Ω resistor', words).group(1))
    f = float(re.search(r'driven at ([0-9.]+) MHz', words).group(1)) * 1e6
    assert short_r == rb
    _, v_s = loop(vs, ra, rb, False, False)
    i_sh, _ = loop(vs, ra, rb, True, True)
    lam = SPEED_OF_LIGHT / f
    ans = {m.group(1): float(m.group(2)) for m in re.finditer(r"k: '(\w+)', name: '[^']+', ans: ([0-9.]+)", yt)}
    tols = {k: float(t) for k, t in re.findall(r'(\w+): ([0-9.]+)', re.search(r'const YT_TOL = \{([^}]*)\}', js).group(1))}
    check('Your turn: v_S with S open (V), to 1e-6 V', v_s, ans['vS'], 1e-6)
    check('Your turn: i with S closed and %g Ω shorted (A), to 1e-6 A' % rb, i_sh, ans['i'], 1e-6)
    check('Your turn: λ = c / %g MHz (m), written to 3 figures, within ±%g m' % (f / 1e6, tols['lam']), lam, ans['lam'], tols['lam'])
    ROWS.append(('Your turn: λ exact %.5f m within the stated tolerance of the answer' % lam, abs(lam - ans['lam']), tols['lam'], abs(lam - ans['lam']) <= tols['lam']))
    wrong = {m.group(1): float(m.group(2)) for m in re.finditer(r"\{ k: '(\w+)', val: ([0-9.]+)", yt)}
    check('Your turn wrong v_S: "no current, so no voltage" (V)', 0.0, wrong['vS'])
    i_noshort, _ = loop(vs, ra, rb, True, False)
    check('Your turn wrong i: short ignored, %g / (%g + %g) (A), to 1e-6 A' % (vs, ra, rb), i_noshort, wrong['i'], 1e-6)
    for k in wrong:
        ROWS.append(('Your turn: wrong %s lies outside the ±%g tolerance' % (k, tols[k]), abs(wrong[k] - ans[k]), tols[k], abs(wrong[k] - ans[k]) > tols[k]))
    # PPR-C2-002: λ's place on the size scale, x0 + perDecade (log10 λ − logMin), for each stage preset with f > 0.
    sc = re.search(r'const SCALE = \{ x0: ([0-9.]+), perDecade: ([0-9.]+), logMin: (-?[0-9.]+), xMax: ([0-9.]+) \}', js)
    x0, per, lmin, xmax = [float(sc.group(k)) for k in range(1, 5)]
    for hz in (60, 1e9):
        x = x0 + per * (math.log10(SPEED_OF_LIGHT / hz) - lmin)
        ROWS.append(('slide 2: λ at %g Hz on the scale at x = %.1f px (inside %g to %g)' % (hz, x, x0, xmax), x, xmax, x0 <= x <= xmax))
    ROWS.append(('slide 2: the page computes λ\'s place with scaleX(lam)', 1, 1, 'scaleX(lam)' in js))
    bad = 0
    for what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-80s recomputed %-12.6g written %-12.6g' % ('ok ' if ok else 'BAD', what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
