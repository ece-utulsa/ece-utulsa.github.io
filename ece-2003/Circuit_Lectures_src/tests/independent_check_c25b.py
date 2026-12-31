#!/usr/bin/env python3
"""Independent recomputation of the numbers of C25b Solving the First-Order Differential Equation v2.0.0
(Week 12, C25b_FirstOrderDE/, the page Doug approved on 29 Dec 2026), Interactive Lecture Standard C-4.

Usage: python3 tests/independent_check_c25b.py
Every equation is stepped through time from its own right side (fourth-order Runge-Kutta, written here), so neither the
exponential solution nor the characteristic equation the lecture teaches is used to check it. T_C is measured on the
stepped curve (the time for the gap to the final value to fall to 1/e, by bisection), s as −1 over it, x_final as the
stepped value after many time constants and K as x(0) minus that; e itself is found by stepping dy/dt = y from 1 to t = 1.
Each number is compared, at the decimals the page prints, with the text in lesson.js and rest.js (the scripts the build
ships unchanged); the practice answers also with the values the page's Check button accepts. Last, Your graph: every
setting its three sliders allow (19 × 15 × 15 = 4275) is stepped, and the two identities x(T_C) − x_final =
(x(0) − x_final)/e and slope at 0 = (x_final − x(0))/T_C are checked, with the page's own readout of x(T_C).
Exit status 0 when every number agrees.
"""
import itertools
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = 'C25b_FirstOrderDE'
N_STEP = 4000                       # Runge-Kutta steps per unit of stepped time
LONG = 40                           # time constants: "after a long time", where the stepped value is taken as final
ROWS = []


def text(name):
    """Text of a file in the lecture folder."""
    return open(os.path.join(HERE, LEC, name), encoding='utf-8').read()


LESSON, REST = text('lesson.js'), text('rest.js')


def rk(f, x0, t1, n=None):
    """x(t1) for dx/dt = f(x) from x0 at t = 0 (fourth-order Runge-Kutta)."""
    n = n or max(200, int(N_STEP * t1))
    h, x = t1 / n, x0
    for _ in range(n):
        a = f(x)
        b = f(x + h * a / 2)
        c = f(x + h * b / 2)
        d = f(x + h * c)
        x += h * (a + 2 * b + 2 * c + d) / 6
    return x


E = rk(lambda y: y, 1.0, 1.0, 20000)            # e, from dy/dt = y
E_INV = 1 / E


def eqn(a, b, c):
    """The right side of a dx/dt + b x = c, solved for dx/dt."""
    return lambda x: (c - b * x) / a


def measure(f, x0, scale=1.0):
    """(x_final, T_C, K) of dx/dt = f(x) from x0, measured on the stepped curve."""
    xf = rk(f, x0, LONG * scale)
    gap0 = x0 - xf
    lo, hi = 0.0, 3 * scale
    for _ in range(50):                              # bisection: when is the gap down to 1/e of its start?
        mid = (lo + hi) / 2
        if abs(rk(f, x0, mid) - xf) > abs(gap0) * E_INV:
            lo = mid
        else:
            hi = mid
    return xf, (lo + hi) / 2, gap0


def at(what, got, want, dp):
    """Record got (recomputed) against want (written on the page), agreeing to dp decimals."""
    ROWS.append((what, float(got), float(want), abs(float(got) - float(want)) <= 0.5 * 10 ** -dp + 1e-6))


def shown(src, pattern):
    """The number captured by pattern in a script's text (true minus read as a minus)."""
    m = re.search(pattern, src)
    assert m, 'not found on the page: ' + pattern
    return float(m.group(1).replace('−', '-'))


def accepted(j):
    """The four values the page's Check accepts for practice problem j (Q[j].v), read and evaluated from rest.js."""
    v = re.findall(r"\bv:\[([^\]]+)\]", REST)[j].replace('Math.exp', 'EXP')
    return [eval_num(s) for s in v.split(',')]


def eval_num(s):
    """A number written as the page writes Q[j].v: a decimal, or a ± b*EXP(c) (EXP evaluated by stepping dy/dt = y)."""
    s = s.strip()
    m = re.fullmatch(r'(-?[0-9.]+)(?:([-+])([0-9.]+)\*EXP\((-?[0-9.]+)\))?', s)
    assert m, 'unexpected form ' + s
    if not m.group(2):
        return float(m.group(1))
    c = float(m.group(4))
    ec = rk(lambda q: q, 1.0, abs(c), 20000)
    return float(m.group(1)) + (1 if m.group(2) == '+' else -1) * float(m.group(3)) * (ec if c >= 0 else 1 / ec)


# ── e and the decay table (Lecture, sentences 4 and 28) ──
at('e = 2.718…', E, shown(LESSON, r"the number (2\.718),"), 3)
decay = lambda y: -y
at('e^−1 = 0.37 (37 % left after one T_C)', rk(decay, 1, 1), shown(LESSON, r"<sup>−1</sup> = (0\.37)'"), 2)
at('e^−2 = 0.14', rk(decay, 1, 2), shown(LESSON, r"<sup>−2</sup> = (0\.14)'"), 2)
at('e^−5 = 0.007 (under 1 %)', rk(decay, 1, 5), shown(LESSON, r"<sup>−5</sup> = (0\.007)'"), 3)

# ── Lecture example: T_C = 0.5 s, x_final = 3, x(0) = 1 ──
f = eqn(0.5, 1, 3)
xf, tc, k = measure(f, 1.0)
at('lecture example: T_C (s)', tc, shown(LESSON, r"\[5,'n1',`\$\{TC\} = (0\.5) s"), 3)
at('lecture example: s = −1/0.5 (per s)', -1 / tc, shown(LESSON, r"fr\('1','0\.5'\)\+' = (−2)'"), 3)
at('lecture example: K = 1 − 3', k, shown(LESSON, r"i\('K'\)\+' = 1 − 3 = (−2)'"), 3)
at('lecture example: x(0.5) = 2.26', rk(f, 1.0, 0.5), shown(LESSON, r"and is (2\.26)\."), 2)
at('lecture example: x(0.5) in the equation box', rk(f, 1.0, 0.5), shown(LESSON, r"<sup>−1</sup> = (2\.26)'"), 2)
at('lecture example: graph label x = 2.26', rk(f, 1.0, 0.5), shown(LESSON, r"'x = (2\.26)'"), 2)
at('lecture example: slope at 0, 4e^0 = 4', f(1.0), shown(LESSON, r"' = (4)'\+E2\)\],'x','n5'"), 3)
at('lecture example: 63 % covered at one T_C', 100 * (rk(f, 1.0, 0.5) - 1) / (xf - 1), shown(LESSON, r"has covered (63) percent and"), 0)
at('lecture example: 0.5 dx/dt + x − 3 at t = 0.3 (stepped)', 0.5 * f(rk(f, 1.0, 0.3)) + rk(f, 1.0, 0.3), 3, 9)

# ── Example 2: 2 dx/dt + 8x = 12, x(0) = 3.5 ──
f = eqn(2, 8, 12)
xf, tc, k = measure(f, 3.5)
at('example 2: divided, T_C = 2/8 (s)', tc, shown(REST, r"\['m2',`(0\.25) \$\{DX\}"), 3)
at('example 2: divided, x_final = 12/8', xf, shown(REST, r"\['m2',`0\.25 \$\{DX\} \+ \$\{x\} = (1\.5)`"), 3)
at('example 2: s = −1/0.25 (per s)', -1 / tc, shown(REST, r"\['m4',`\$\{i\('s'\)\} = −1/0\.25 = (−4)`"), 3)
at('example 2: K = 3.5 − 1.5', k, shown(REST, r"\['m5',`\$\{b\(K\)\} = 3\.5 − 1\.5 = (2)`"), 3)
at('example 2: dx/dt at 0 = −8', f(3.5), shown(REST, r"\['m7',`check:&ensp;\$\{DX\} = (−8)"), 3)
at('example 2: x(0.25) = 2.24', rk(f, 3.5, 0.25), shown(REST, r"so <i>x</i> is (2\.24)\."), 2)
at('example 2: graph label x = 2.24', rk(f, 3.5, 0.25), shown(REST, r"\['x = (2\.24)'"), 2)
at('example 2: 37 % of the gap left at one T_C', 100 * (rk(f, 3.5, 0.25) - xf) / k, shown(REST, r"'(37) % of the gap is left'"), 0)

# ── Practice (rest.js Q): problem, recomputed T_C, x_final, K, x(at) against the printed solution and the Check values ──
PRACTICE = [
    ('practice 1: 0.2 dx/dt + x = 4, x(0) = 1', eqn(0.2, 1, 4), 1.0, 0.4, r"\(0\.4\) = 4 − 3\$\{ex\('−2'\)\} = (3\.59)`"),
    ('practice 2: 3 dx/dt + 6x = 6, x(0) = 4', eqn(3, 6, 6), 4.0, 0.25, r"\(0\.25\) = 1 \+ 3\$\{ex\('−0\.5'\)\} = (2\.82)`"),
    ('practice 3: from the graph, T_C 0.4, x_final 3, x(0) = −1', eqn(0.4, 1, 3), -1.0, 0.8, r"\(0\.8\) = 3 − 4\$\{ex\('−2'\)\} = (2\.46)`"),
]
for j, (name, f, x0, t_at, pat) in enumerate(PRACTICE):
    xf, tc, k = measure(f, x0)
    v = accepted(j)
    at(name + ': T_C (Check value)', tc, v[0], 3)
    at(name + ': x_final (Check value)', xf, v[1], 3)
    at(name + ': K (Check value)', k, v[2], 3)
    at(name + ': x(%g) (Check value)' % t_at, rk(f, x0, t_at), v[3], 3)
    at(name + ': x(%g) printed in Show solution' % t_at, rk(f, x0, t_at), shown(REST, pat), 2)
    at(name + ': s = −1/T_C in the printed x(t)', -1 / tc, float(re.findall(r"\$\{x\} = \[[0-9] [−+] [0-9]\$\{ex\('(−[0-9.]+)'\+t\)\}\] \$\{i\('u'\)\}\(\$\{t\}\)`", REST)[j].replace('−', '-')), 3)
f = eqn(0.4, 1, 3)
at('practice 3: the graph passes 1.53 at 0.4 s', rk(f, -1.0, 0.4), shown(REST, r"passes (1\.53) at 0\.4 s"), 2)
at('practice 3: 63.2 % of the way up, −1 + 0.632(4)', -1 + (1 - E_INV) * 4, shown(REST, r"−1 \+ 0\.632\(4\) = (1\.53)`"), 2)
at('practice 2 question: 3 dx/dt + 6x with problem 2 x(t) leaves 6 (stepped, t = 0.37)', 3 * eqn(3, 6, 6)(rk(eqn(3, 6, 6), 4.0, 0.37)) + 6 * rk(eqn(3, 6, 6), 4.0, 0.37), 6, 9)

# ── Your graph: every slider setting ──
T_SET = [round(0.1 + 0.05 * i, 2) for i in range(19)]           # rT: 0.1 to 1, step 0.05 (s)
X_SET = [round(-2 + 0.5 * i, 1) for i in range(15)]            # rF and rA: −2 to 5, step 0.5
worst_id, worst_slope, worst_readout, n = 0.0, 0.0, 0.0, 0
for T, F, A in itertools.product(T_SET, X_SET, X_SET):
    f = eqn(T, 1, F)
    xT = rk(f, A, T, 400)
    worst_id = max(worst_id, abs((xT - F) - (A - F) * E_INV))
    h = 1e-6 * T
    worst_slope = max(worst_slope, abs((rk(f, A, h, 4) - A) / h - (F - A) / T))
    page_readout = round(F + (A - F) * E_INV, 2)                   # drive(): x1 = F + k·e^−1, shown at 2 decimals
    worst_readout = max(worst_readout, abs(round(xT, 2) - page_readout))
    n += 1
ROWS.append(('Your graph: %d settings, max |x(T_C) − x_final − (x(0) − x_final)/e|' % n, worst_id, 0, worst_id < 1e-9))
ROWS.append(('Your graph: %d settings, max |slope at 0 − (x_final − x(0))/T_C|' % n, worst_slope, 0, worst_slope < 1e-4 * 15))
ROWS.append(('Your graph: %d settings, max |stepped x(T_C) − page readout| at 2 decimals' % n, worst_readout, 0, worst_readout <= 0.0100001))

w = max(len(r[0]) for r in ROWS)
for what, got, want, ok in ROWS:
    print('%s  %-*s  recomputed %12.6g  page %10.6g' % ('ok  ' if ok else 'FAIL', w, what, got, want))
bad = sum(not r[3] for r in ROWS)
print('%d numbers, %d disagree' % (len(ROWS), bad))
sys.exit(1 if bad else 0)
