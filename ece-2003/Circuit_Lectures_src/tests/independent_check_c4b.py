#!/usr/bin/env python3
"""Independent check of every number C4b v1.0.0 (Signals) shows (standard C-4).

Usage: python3 tests/independent_check_c4b.py [built.html]
Each value is worked out here from the definitions (period, frequency, phase, the unit step, ramp and impulse, the sifting
property), with sympy where a derivative or an integral is needed, not from the page's own formulas. Every value is compared
with the text the page writes, and those strings are looked up in the built file, so a value that changed there fails here.
The six Build targets are checked against the builder's limits (size −5 to 5, not 0; time 0 to 8 s; at most 8 pieces), and
the five Your turn answers against their plots and equations. Exit 1 on any disagreement.
"""
import math
import os
import re
import sys

import sympy as sp

HERE = os.path.dirname(os.path.abspath(__file__))
BUILT = os.path.join(HERE, '..', '..', 'Circuit_Lectures', 'Week_02', 'C4b_Signals_v1.0.0.html')
t, tau, a = sp.symbols('t tau a', real=True)
bad = count = 0


def ok(cond, what):
    """Record one comparison."""
    global bad, count
    count += 1
    if not cond:
        bad += 1
        print('DISAGREE:', what)


text = open(sys.argv[1] if len(sys.argv) > 1 else BUILT, encoding='utf-8').read()


def shown(sub, what):
    """The string is in the built file."""
    ok(sub in text, 'not in the built file: %s (%s)' % (sub, what))


def u(x):
    """Unit step (1 at and after 0)."""
    return 1.0 if x >= 0 else 0.0


def r(x):
    """Unit ramp."""
    return x if x >= 0 else 0.0


def pieces(L, x):
    """Value at x of a sum of steps and ramps [(kind, size, start)]."""
    return sum(A * (u(x - t0) if k == 'u' else r(x - t0)) for k, A, t0 in L)


# ── Period, frequency, ω ──────────────────────────────────────────────────────────────────────────
ok(abs(1 / 60 * 1000 - 16.7) < 0.05, '60 Hz: T = 16.7 ms')
ok(round(2 * math.pi * 60) == 377, '60 Hz: ω = 377 rad/s')
shown("60 Hz: ${T_} = 16.7 ms", 'line b6')
shown("${w_} = 377 rad/s", 'line b7')
ok(abs(math.degrees(1) - 57.3) < 0.05, '1 radian = 57.3°')
shown("1 radian = 57.3°", 'line c7')
ok(abs(60 / 360 - 2 / 12) < 1e-12, '60° is one sixth of a period, 2 of 12 ms')

# ── Example 1: peaks at 2 ms and 14 ms, 5 V ───────────────────────────────────────────────────────
T1 = 0.014 - 0.002
w1 = 2 * math.pi / T1
ok(round(w1) == 524, 'Example 1: ω = 2π/0.012 s = 524 rad/s (%.2f)' % w1)
phi1 = -0.002 / T1 * 360
ok(abs(phi1 + 60) < 1e-9, 'Example 1: φ = −(2/12)(360°) = −60°')
ok(abs(round(w1) * 0.002 - 1.05) < 0.005 and abs(round(w1 * 0.002 * 180 / math.pi) - 60) < 1e-9, 'Example 1: 524(0.002) = 1.05 rad = 60°')
ok(abs(5 * math.cos(w1 * 0.002 + math.radians(phi1)) - 5) < 1e-9, 'Example 1: v(2 ms) = 5 V, the peak')
shown("${T_} = 14 − 2 = 12 ms", 'line d2')
shown("${w_} = ${fr(pi2,'0.012 s')} = 524 rad/s", 'line d3')
shown("${ph} = −${fr('2','12')}(360°) = −60°", 'line d5')
shown("${vt} = 5 cos(524${t_} − 60°) V", 'line d6')
shown("at 2 ms: ${W} = 1.05 rad = 60°", 'line d7')

# ── Example 2: v = 4 sin(ωt + 120°) V, i = 3 cos(ωt − 30°) A ──────────────────────────────────────
x = sp.symbols('x', real=True)
ok(sp.simplify(sp.sin(x + sp.pi * 120 / 180) - sp.cos(x + sp.pi * 30 / 180)) == 0, 'Example 2: sin(x + 120°) = cos(x + 30°)')
ok(30 - (-30) == 60, 'Example 2: 60° apart, the current lags')
shown("${vt} = 4 cos(${W} + 30°) V", 'line e5')
shown("30° − (−30°) = 60°", 'line e6')
shown("the current lags by 60°", 'line e7')
ok(sp.simplify(sp.sin(x) - sp.cos(x - sp.pi / 2)) == 0 and sp.simplify(-sp.cos(x) - sp.cos(x + sp.pi)) == 0, 'sin x = cos(x − 90°), −cos x = cos(x ± 180°)')

# ── Step, ramp, impulse ───────────────────────────────────────────────────────────────────────────
ok(sp.integrate(sp.Heaviside(tau), (tau, -sp.oo, t)).rewrite(sp.Piecewise).subs(t, 3) == 3, 'r(t) = ∫ u(τ) dτ: r(3) = 3')
ok(sp.diff(t * sp.Heaviside(t), t).subs(sp.DiracDelta(t) * t, 0).simplify().subs(t, 2) == 1, 'dr/dt = u(t)')
ok(sp.integrate(sp.DiracDelta(t), (t, -sp.oo, sp.oo)) == 1, '∫ δ(t) dt = 1')
ok(sp.integrate(t**2 * sp.DiracDelta(t - 2), (t, -sp.oo, sp.oo)) == 4, 'sifting: t² at 2 s gives 4')
ok(sp.integrate((4 * t + 1) * sp.DiracDelta(t - 2), (t, -sp.oo, sp.oo)) == 9, 'Your turn 5: (4t + 1) at 2 s gives 9')
ok(sp.simplify(sp.integrate(tau, (tau, 0, t)) - t**2 / 2) == 0, 'the ramp integrated: t²/2 times u(t)')
ok(3 * (2 - 0) == 6, '3r(t) − 3r(t − 2) stays at 6 V')
shown("3${R(t_)} − 3${R(tm(2))}: stays at 6 V", 'line h7')
ok(abs(10e-3 * 1e-3 - 10e-6) < 1e-15 and abs(100e-3 * 0.1e-3 - 10e-6) < 1e-15, '10 mA for 1 ms and 100 mA for 0.1 ms: 10 μC')
shown("(10 mA)(1 ms) = 10 μC", 'line l4')
shown("(100 mA)(0.1 ms) = 10 μC", 'line l5')
ok(abs(5 * math.cos(math.radians(120)) + 2.5) < 1e-12, 'a cosine delayed: 5 cos(120°) = −2.5 V')

# ── Example 3 and Example 4 ───────────────────────────────────────────────────────────────────────
E3 = [('r', 2, 0), ('r', -2, 2), ('u', -2, 4), ('r', -1, 4), ('r', 1, 6)]
ok(abs(pieces(E3, 5) - 1) < 1e-12, 'Example 3: 1 V at 5 s')
ok(abs(pieces(E3, 2) - 4) < 1e-12 and abs(pieces(E3, 3.999) - 4) < 1e-9 and abs(pieces(E3, 4) - 2) < 1e-12, 'Example 3: 4 V from 2 s, jumps to 2 V at 4 s')
ok(abs(pieces(E3, 7) - 0) < 1e-12 and abs(pieces(E3, 8) - 0) < 1e-12, 'Example 3: 0 V after 6 s')
ok(10 - 6 - 2 - 1 + 0 == 1, 'Example 3: 10 − 6 − 2 − 1 + 0 = 1')
shown("5 s: 10 − 6 − 2 − 1 + 0 = 1 V ✓", 'line k6')
E3s = sum(A * (sp.Heaviside(t - t0) if k == 'u' else (t - t0) * sp.Heaviside(t - t0)) for k, A, t0 in E3)
slope = sp.diff(E3s, t)
ok(sp.simplify(slope.subs(t, 1)) == 2 and sp.simplify(slope.subs(t, 3)) == 0 and sp.simplify(slope.subs(t, 5)) == -1 and sp.simplify(slope.subs(t, 7)) == 0, 'Example 4: slope 2, 0, −1, 0')
ok(abs(pieces(E3, 4) - pieces(E3, 4 - 1e-9) + 2) < 1e-6 and sp.integrate(slope, (t, 4 - sp.Rational(1, 1000), 4 + sp.Rational(1, 1000))).evalf() + 2 < 0.01, 'Example 4: an impulse of −2 at 4 s (the jump of Example 3)')
shown("const E3=[`2${R(t_)}`,`− 2${R(tm(2))}`,`− 2${U(tm(4))}`,`− ${R(tm(4))}`,`+ ${R(tm(6))}`],E4=[`2${U(t_)}`,`− 2${U(tm(2))}`,`− 2${DL(tm(4))}`,`− ${U(tm(4))}`,`+ ${U(tm(6))}`];", 'E3 and E4')

# ── Build: six targets within the builder's limits ────────────────────────────────────────────────
m = re.search(r"const TG=(\[\['Pulse'.*?\]\]\]\]);", text)
ok(m is not None, 'Build targets found')
TG = eval(m.group(1).replace("'", '"')) if m else []
ok([g[0] for g in TG] == ['Pulse', 'Stairs', 'Triangle', 'Sawtooth', 'Trapezoid', 'Down and up'], 'six targets')
for name, L in TG:
    ok(len(L) <= 8 and all(k in 'ur' and A != 0 and -5 <= A <= 5 and 0 <= t0 <= 8 and t0 == int(t0) for k, A, t0 in L), 'target %s within the limits' % name)
    ok(max(pieces(L, k / 100) for k in range(-100, 900)) <= 6 and min(pieces(L, k / 100) for k in range(-100, 900)) >= -2, 'target %s stays on the plot (−2 to 6 V)' % name)

# ── Your turn ────────────────────────────────────────────────────────────────────────────────────
T_q1 = 0.009 - 0.001
ok(abs(2 * math.pi / T_q1 - 785.4) < 0.05 and abs(-1 / 8 * 360 + 45) < 1e-12, 'Your turn 1: ω = 785.4 rad/s, φ = −45°')
ok(abs(3 * math.cos(785 * 0.001 - math.radians(45))) - 3 < 1e-3 and abs(785 * 0.001 - 0.785) < 1e-12, 'Your turn 1: the peak at 1 ms')
shown("[['a','amplitude in volts',3,.05],['b','omega in radians per second',785.4,4],['c','phase in degrees',-45,.6]]", 'Your turn 1 answers')
ok(sp.simplify(6 * sp.sin(x + sp.pi * 50 / 180) - 6 * sp.cos(x - sp.pi * 40 / 180)) == 0 and 10 - (-40) == 50, 'Your turn 2: −40°, the current leads by 50°')
shown("[['a','phase of the voltage as a cosine, in degrees',-40,.3],['b','angle between them in degrees',50,.3],['c','lead or lag','leads']]", 'Your turn 2 answers')
Q3 = [('r', 3, 1), ('r', -3, 3), ('u', -4, 3), ('u', -2, 5)]
ok(abs(pieces(Q3, 4) - 2) < 1e-12 and abs(pieces(Q3, 6)) < 1e-12 and abs(pieces(Q3, 3 - 1e-9) - 6) < 1e-6, 'Your turn 3: 6 V before 3 s, 2 V at 4 s, 0 V at 6 s')
shown("const Q3L=[['r',3,1],['r',-3,3],['u',-4,3],['u',-2,5]];", 'Your turn 3 plot')
shown("[['a','size of the ramp at 1 second',3,.01],['b','size of the ramp at 3 seconds',-3,.01],['c','size of the step at 3 seconds',-4,.01],['d','size of the step at 5 seconds',-2,.01]]", 'Your turn 3 answers')
v4 = 5 * t * sp.Heaviside(t) - 5 * (t - 2) * sp.Heaviside(t - 2) - 10 * sp.Heaviside(t - 6)
d4 = sp.diff(v4, t)
ok(sp.simplify(d4.subs(t, 4)) == 0 and abs(sp.integrate(d4, (t, 6 - sp.Rational(1, 1000), 6 + sp.Rational(1, 1000))).evalf() + 10) < 0.01, 'Your turn 4: slope 0 at 4 s, impulse −10 at 6 s')
shown("[['a','first piece, step or impulse','u',['u','δ']],['b','second piece, step or impulse','u',['u','δ']],['c','third piece, step or impulse','δ',['u','δ']],['d','slope at 4 seconds, in volts per second',0,.01]]", 'Your turn 4 answers')
ok(sp.solve(t + 4, t) == [-4], 'Your turn 5: −3u(t + 4) switches on at −4 s, then −3 V')
shown("[['a','time when it switches on, in seconds',-4,.01],['b','voltage after that, in volts',-3,.01],['c','value of the integral',9,.01]]", 'Your turn 5 answers')

print('%d comparisons, %d disagree' % (count, bad))
sys.exit(1 if bad else 0)
