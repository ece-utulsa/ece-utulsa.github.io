#!/usr/bin/env python3
"""Independent recomputation of the key numbers of C26b Solving the Second-Order Differential Equation v1.0.0 (C-4).

Developer check, not acceptance. Every number is found by stepping the circuit itself through time (fourth-order
Runge-Kutta on KVL for the series loop: L di/dt = V_S - R i - v_C, C dv_C/dt = i) and reading the run: roots from the
decay of the run, ringing from the time between its peaks, constants from the run's value and slope. No closed-form
response, root formula or damping formula is used for an answer. Each result is compared with the number the page prints
(the SHOWN table of C26b_SecondOrderDE/lecture.js, read from the file) at the decimals it prints.

Usage: python3 tests/independent_check_c26b.py
"""
import json
import math
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(HERE, '..', 'C26b_SecondOrderDE', 'lecture.js')
L, C = 0.01, 25e-6                       # H, F: the lecture's circuit
fails = []
checks = 0


def run(R, V0, I0, VS=0.0, T=5e-3, n=50000, Lh=L, Cf=C):
    """Step the series loop for T seconds in n steps; returns (h, [v], [i])."""
    h = T / n
    v, i = V0, I0
    vs, iz = [v], [i]

    def f(v, i):
        return i / Cf, (VS - R * i - v) / Lh
    for _ in range(n):
        a1, b1 = f(v, i)
        a2, b2 = f(v + h / 2 * a1, i + h / 2 * b1)
        a3, b3 = f(v + h / 2 * a2, i + h / 2 * b2)
        a4, b4 = f(v + h * a3, i + h * b3)
        v += h * (a1 + 2 * a2 + 2 * a3 + a4) / 6
        i += h * (b1 + 2 * b2 + 2 * b3 + b4) / 6
        vs.append(v)
        iz.append(i)
    return h, vs, iz


def peaks(x):
    """Indices of the local maxima of x after the start."""
    return [k for k in range(1, len(x) - 1) if x[k] > x[k - 1] and x[k] >= x[k + 1]]


def refine(x, k, h):
    """Time of the peak near index k, by a parabola through three samples."""
    a, b, c = x[k - 1], x[k], x[k + 1]
    return (k + 0.5 * (a - c) / (a - 2 * b + c)) * h


def two_exp(h, x, xf=0.0):
    """Split a run that is a sum of two decaying exponentials: slow rate from its late decay, its constant by taking it
    back to t = 0, then the fast rate and constant from what is left early on. Returns (s1, A1, s2, A2)."""
    n = len(x) - 1
    k1, k2 = int(0.7 * n), int(0.9 * n)
    s1 = math.log((x[k2] - xf) / (x[k1] - xf)) / ((k2 - k1) * h)
    A1 = (x[k2] - xf) * math.exp(-s1 * k2 * h)
    rest = [x[k] - xf - A1 * math.exp(s1 * k * h) for k in range(n + 1)]
    j1, j2 = 1, max(2, int(round(1e-4 / h)))
    s2 = math.log(rest[j2] / rest[j1]) / ((j2 - j1) * h)
    return s1, A1, s2, rest[0]


def ring(h, x, xf=0.0):
    """A ringing run: (alpha, omega_d, period) from two successive peaks of x - xf."""
    y = [u - xf for u in x]
    p = peaks(y)
    t1, t2 = refine(y, p[0], h), refine(y, p[1], h)
    T = t2 - t1
    return math.log(y[p[0]] / y[p[1]]) / T, 2 * math.pi / T, T


def need(what, got, shown, dp):
    """Compare a recomputed value with the printed one at its decimals."""
    global checks
    checks += 1
    ok = abs(got - shown) <= 0.5 * 10 ** (-dp) + 1e-9
    print('%-4s %-58s recomputed %-14.6g shown %-10g' % ('ok' if ok else 'FAIL', what, got, shown))
    if not ok:
        fails.append(what)


def shown_table():
    """The numbers of lecture.js's SHOWN table as a flat dict 'group.key' or 'group.key[i]' (nested lists flattened)."""
    s = open(JS, encoding='utf-8').read()
    a = s.index('const SHOWN = ') + len('const SHOWN = ')
    obj = json.loads(re.sub(r'(\w+): ', r'"\1": ', s[a:s.index('};', a) + 1]))
    out = {}

    def flat(x):
        return [z for y in x for z in flat(y)] if isinstance(x, list) else [x]
    for g, d in obj.items():
        for k, val in d.items():
            if isinstance(val, list):
                for n, x in enumerate(flat(val)):
                    out['%s.%s[%d]' % (g, k, n)] = float(x)
            else:
                out['%s.%s' % (g, k)] = float(val)
    return out


def bend(R, Lh=L, Cf=C, V0=3.0):
    """Sign test for critical damping: u(t) = v e^{Rt/2L} of the source-free run from V0, 0 A is straight only at the
    edge; it bends down (a cosine) below it and up (a cosh) above it. Returns the bend over the first 1/alpha."""
    a = R / (2 * Lh)
    T = 2 / a
    h, v, _ = run(R, V0, 0, T=T, n=4000, Lh=Lh, Cf=Cf)
    u = [v[k] * math.exp(a * k * h) for k in range(len(v))]
    return u[4000] - 2 * u[2000] + u[0]


def edge(lo, hi, Lh=L, Cf=C):
    """Bisection on the bend of u(t): the resistance of critical damping."""
    for _ in range(50):
        mid = (lo + hi) / 2
        if bend(mid, Lh, Cf) < 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def main():
    S = shown_table()
    # slide 2 and 3: 100 Ω from 3 V and 0.15 A
    h, v, i = run(100, 3, 0.15, T=10e-3, n=100000)
    s1, A1, s2, A2 = two_exp(h, v)
    need('slide 2: slow root, 100 Ω (1/s)', s1, S['s2.s1'], 0)
    need('slide 2: fast root, 100 Ω (1/s)', s2, S['s2.s2'], 0)
    need('slide 2: each root from -alpha (1/s)', (s1 - s2) / 2, S['s2.half'], 0)
    need('slide 2: alpha = -(s1 + s2)/2 (Np/s)', -(s1 + s2) / 2, S['s2.a'], 0)
    need('slide 2: omega0 = sqrt(s1 s2) (rad/s)', math.sqrt(s1 * s2), S['s2.w0'], 0)
    need('slide 1: R/L = -(s1 + s2) (1/s)', -(s1 + s2), S['s1.RL'], 0)
    need('slide 1: 1/LC = s1 s2 (1/s^2)', s1 * s2, S['s1.LC'], -3)
    need('slide 3: A1 of the 100 Ω curve (V)', A1, S['s3.A1'], 3)
    need('slide 3: A2 of the 100 Ω curve (V)', A2, S['s3.A2'], 3)
    need('slide 3: starting slope I0/C (V/s), from the run', (v[1] - v[0]) / h, S['s3.slope'], -1)
    # slide 3 and 5: 8 Ω
    h, v, i = run(8, 3, 0.15, T=10e-3, n=100000)
    a8, wd8, T8 = ring(h, v)
    need('slide 3: alpha at 8 Ω, from the peaks (Np/s)', a8, S['s3.a8'], 0)
    need('slide 3: omega_d at 8 Ω, from the peaks (rad/s)', wd8, S['s3.w8'], -1)
    need('slide 5: T = time between peaks (ms)', T8 * 1e3, S['s5.T'], 2)
    need('slide 5: 1/alpha (ms)', 1e3 / a8, S['s5.invA'], 2)
    kq = int(round(T8 / 4 / h))
    A2u = (v[kq] * math.exp(a8 * kq * h) - 3 * math.cos(wd8 * kq * h)) / math.sin(wd8 * kq * h)
    need('slide 5 and 6: A2 at 8 Ω (V)', A2u, S['s5.A2'], 3)
    need('slide 5: A1 at 8 Ω = the starting value (V)', v[0], S['s5.A1'], 6)
    need('slide 5: envelope height sqrt(A1^2 + A2^2) (V)', math.hypot(v[0], A2u), S['s5.env'], 2)
    need('slide 5: envelope left after 1/alpha (%)', 100 * math.exp(-1), S['s5.pct'], 1)
    # critical damping: the R at which u(t) = v e^{alpha t} of the run is straight, by bisection on its bend
    hi = edge(30.0, 50.0)
    need('slide 3: R for critical damping (Ω), by bisection on the run', hi, S['s3.Rc'], 6)
    # slide 4: 40 Ω
    h, v, i = run(40, 3, 0.15, T=5e-3, n=50000)
    p = max(range(len(v)), key=lambda k: v[k])
    need('slide 4: peak of v_C (V)', v[p], S['s4.peak'], 2)
    need('slide 4: time of the peak (ms)', refine(v, p, h) * 1e3, S['s4.tp'], 2)
    a40 = 40 / (2 * L)
    u = [v[k] * math.exp(a40 * k * h) for k in range(len(v))]      # the straight line u(t)
    slope = (u[20000] - u[10000]) / (10000 * h)
    need('slide 4 and 6: A2 = slope of u(t) (V/s)', slope, S['s4.A2'], 0)
    need('slide 4: u(t) is straight: its bend over 2 ms (V)', u[20000] - 2 * u[10000] + u[0], 0, 6)
    need('slide 4: 1/alpha (ms)', 1e3 / a40, S['s4.invA'], 2)
    part = max(slope * k * h * math.exp(-a40 * k * h) for k in range(len(v)))
    need('slide 4: peak of the part with t (V)', part, S['s4.part'], 2)
    need('slide 4: slope of one exponential, -alpha x 3 V (V/s)', -3 * a40, -S['s4.slope'], 0)
    # slide 6: 50 Ω, and 40 Ω with the 12 V source
    h, v, i = run(50, 3, 0.15, T=10e-3, n=100000)
    s1, A1, s2, A2 = two_exp(h, v)
    need('slide 6: A1 at 50 Ω (V)', A1, S['s6.o[0]'], 3)
    need('slide 6: A2 at 50 Ω (V)', A2, S['s6.o[1]'], 3)
    h, v, i = run(40, 3, 0.15, VS=12, T=5e-3, n=50000)
    need('slide 6: final value of the run with 12 V (V)', v[-1], 12, 2)
    need('slide 6: x0 - x_final at 40 Ω with 12 V (V)', v[0] - v[-1], S['s6.dc'], 2)
    u = [(v[k] - 12) * math.exp(a40 * k * h) for k in range(len(v))]
    need('slide 6: A2 with the source (V/s)', (u[20000] - u[10000]) / (10000 * h), S['s6.dcA2'], 0)
    # slide 7: 12 V, 40 Ω, 3 V and 0.1 A
    h, v, i = run(40, 3, 0.1, VS=12, T=6e-3, n=60000)
    u = [(v[k] - 12) * math.exp(a40 * k * h) for k in range(len(v))]
    need('slide 7: A1 (V)', u[0], S['s7.A1'], 6)
    need('slide 7: A2 (V/s)', (u[20000] - u[10000]) / (10000 * h), S['s7.A2'], 0)
    need('slide 7: starting slope (V/s)', (v[1] - v[0]) / h, S['s7.slope'], -1)
    p = max(range(len(i)), key=lambda k: i[k])
    need('slide 7: current peak (A)', i[p], S['s7.ipk'], 3)
    need('slide 7: time of the current peak (ms)', refine(i, p, h) * 1e3, S['s7.tpk'], 3)
    need('slide 7: v_R at t = 0 (V)', 40 * i[0], S['s7.vR'], 6)
    need('slide 7: v_L = L di/dt at t = 0 (V)', L * (-3 * i[0] + 4 * i[1] - i[2]) / (2 * h), S['s7.vL'], 3)
    need('slide 7: i(0) of the run (A)', i[0], S['s7.i0'], 6)
    need('slide 7: di/dt(0) of the run (A/s)', (-3 * i[0] + 4 * i[1] - i[2]) / (2 * h), S['s7.di0'], 0)
    ui = [i[k] * math.exp(a40 * k * h) for k in range(len(i))]      # i e^{2000t} = 0.1 + 700t: a straight line
    need('slide 7: slope of i e^(2000t), the 700 (A/s)', (ui[20000] - ui[10000]) / (10000 * h), S['s7.k700'], 0)
    need('slide 7: never passes 12 V (highest v, V)', max(v), 12, 2)
    # exit ticket: L = 50 mH, C = 20 µF
    Lx, Cx = 0.05, 20e-6
    need('exit 1: alpha = R/2L at 28 Ω (Np/s)', 28 / (2 * Lx), S['exit.q1'], 0)
    hi = edge(50.0, 150.0, Lx, Cx)
    need('exit 2: R for critical damping (Ω), by bisection on the run', hi, S['exit.q2'], 6)
    h, v, i = run(100, 5, 0, T=5e-3, n=50000, Lh=Lx, Cf=Cx)
    u = [v[k] * math.exp(1000 * k * h) for k in range(len(v))]
    need('exit 3: A2 = slope of u(t) (V/s)', (u[20000] - u[10000]) / (10000 * h), S['exit.q3'], 0)
    h, v, i = run(28, 1, 0, T=30e-3, n=60000, Lh=Lx, Cf=Cx)
    need('exit 4: omega_d at 28 Ω, from the peaks (rad/s)', ring(h, v)[1], S['exit.q4'], 0)
    # experiment 4 (experiments 1 to 3 print no numbers: their answers are found in the lab)
    h, v, i = run(50, 1, 0.075, VS=10, T=10e-3, n=100000)
    s1, A1, s2, A2 = two_exp(h, v, 10)
    need('experiment 4: s1 (1/s)', s1, S['exp.e4[0]'], 0)
    need('experiment 4: s2 (1/s)', s2, S['exp.e4[1]'], 0)
    need('experiment 4: A1 (V)', A1, S['exp.e4[2]'], 3)
    need('experiment 4: A2 (V)', A2, S['exp.e4[3]'], 3)
    need('experiment 4: v_C(1 ms) (V)', v[10000], S['exp.e4[4]'], 3)
    # lab: the largest root and the largest imaginary part the sliders reach (axes sized to them)
    h, v, i = run(100, 3, 0.15, T=10e-3, n=200000, Cf=50e-6)
    big = two_exp(h, v)[2]
    need('lab: largest root, R = 100 Ω, C = 50 µF (1/s), inside -10,000', big, -9796, 0)
    h, v, i = run(4, 3, 0.15, T=10e-3, n=200000, Cf=5e-6)
    need('lab: largest imaginary part, R = 4 Ω, C = 5 µF (rad/s), inside 5000', ring(h, v)[1], 4468, 0)
    print('%s: %d of %d checks agree' % ('PASSED' if not fails else 'FAILED', checks - len(fails), checks))
    sys.exit(1 if fails else 0)


main()
