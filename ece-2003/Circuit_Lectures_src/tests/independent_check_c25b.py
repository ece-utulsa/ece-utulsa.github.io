#!/usr/bin/env python3
"""Independent recomputation of the key numbers of C25b Solving the First-Order Differential Equation v1.0.0
(Week 12, C25b_FirstOrderDE/), Interactive Lecture Standard C-4.

Usage: python3 tests/independent_check_c25b.py
Every circuit is stepped through time from its own KVL or KCL (fourth-order Runge-Kutta, written here), so neither the
exponential formula nor the characteristic equation the lecture teaches is used to check it. s and T_C are found by
measuring the stepped response (the time for the distance to the final value to fall to 1/e, by bisection); x_final as
the stepped value after many time constants; K as x(0) minus that. Each value in the lecture's SHOWN constant is compared
at the decimals the page prints, the exit answers with the page's data-ans, the experiment answers with the markup, and
several drawn curves point by point with the stepped circuit (read back from the screen coordinates in body.html).
This file stands beside tests/independent_check.py (which this build does not edit) and uses the same table format.
Exit status 0 when every number agrees.
"""
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = 'C25b_FirstOrderDE'
N_STEP = 4000                       # Runge-Kutta steps per run (each run is at most a few time constants)
E_INV = 1 / 2.718281828459045       # 1/e, the fraction left after one time constant (written out, not math.exp)
LONG = 40                           # time constants: "after a long time", where the stepped value is taken as final
PX_TOL = 0.11                       # px: a drawn point is printed at 1 decimal, so it agrees within 0.05 px plus rounding
ROWS = []


def text(name):
    """Text of a file in the lecture folder."""
    return open(os.path.join(HERE, LEC, name), encoding='utf-8').read()


def at(what, got, want, dp):
    """Record got (recomputed) against want (written), agreeing to dp decimals."""
    ROWS.append((what, float(got), float(want), abs(float(got) - float(want)) <= 0.5 * 10 ** -dp + 1e-6))


def run(rate, x, time, n=N_STEP):
    """x after time, from its rate of change rate(x) (Runge-Kutta, fourth order)."""
    if time == 0:
        return x
    h = time / n
    for _ in range(n):
        k1 = rate(x); k2 = rate(x + h * k1 / 2); k3 = rate(x + h * k2 / 2); k4 = rate(x + h * k3)
        x += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6
    return x


def final(rate, x0, guess_T):
    """The value the stepped circuit settles to (after LONG of a rough time scale guess_T)."""
    return run(rate, x0, LONG * guess_T, 20000)


def tau(rate, x0, xf):
    """Time for the distance to xf to fall to 1/e of the start (bisection on the stepped circuit)."""
    lo, hi = 0.0, 5.0
    for _ in range(50):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if abs(run(rate, x0, mid, 800) - xf) > abs(x0 - xf) * E_INV else (lo, mid)
    return lo


def series_rc(va, r, c):
    """KVL of a series source, resistor and capacitor: va = R C dv/dt + v, as the rate of v."""
    return lambda v: (va - v) / (r * c)


def series_rl(va, r, ind):
    """KVL of a series source, resistor and inductor: va = R i + L di/dt, as the rate of i."""
    return lambda i: (va - r * i) / ind


def parallel_rl(i_s, r, ind):
    """KCL at the top node of a current source, resistor and inductor in parallel: i_s = v/R + i, v = L di/dt."""
    return lambda i: (i_s - i) * r / ind


def parallel_rc(i_s, r, c):
    """KCL at the top node of a current source, resistor and capacitor in parallel: i_s = v/R + C dv/dt."""
    return lambda v: (i_s - v / r) / c


def curve_points(svg_id, cls):
    """Screen points (x, y) of each path with class cls in figure svg_id of body.html, in order."""
    b = text('body.html')
    i = b.index('id="%s"' % svg_id) if 'id="%s"' % svg_id in b else -1
    j = b.index('</svg>', i)
    seg = b[b.rindex('<svg', 0, i):j]
    out = []
    for m in re.finditer(r'<path d="M([^"]+)" class="%s"' % re.escape(cls), seg):
        out.append([tuple(map(float, p.split(','))) for p in m.group(1).split(' L')])
    return out


def drawn(what, pts, x0, pxs, y0, pxv, rate, start, every=10):
    """Record whether each drawn point (every every-th) lies on the stepped circuit: t = (x − x0)/pxs, value = (y0 − y)/pxv."""
    worst = 0.0
    for k, (x, y) in enumerate(pts):
        if k % every:
            continue
        t = (x - x0) / pxs
        worst = max(worst, abs(y0 - run(rate, start, t, 400) * pxv - y))
    ROWS.append((what + ' (worst px off)', worst, 0.0, worst <= PX_TOL))


def main():
    """Run the checks and print the table."""
    t, b = text('lecture.js'), re.sub(r'</?(?:tspan|sub|sup)[^>]*>|\u200b', '', text('body.html'))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def onpage(s):
        """Record whether the hand value s (printed the page's way) appears in the page markup."""
        ROWS.append(('on the page: ' + s, 1.0, 1.0 if s in b else 0.0, s in b))

    # ── slide 1: the series RC and RL with the 12 V source ──
    a = S['s1']
    rc, rl = series_rc(12, a['R'], a['C']), series_rl(12, a['RL'], a['L'])
    at('slide 1 RC, stepped T_C (s)', tau(rc, 0, final(rc, 0, 1)), a['Tc'], 4)
    at('slide 1 RL, stepped T_C (s)', tau(rl, 0, final(rl, 0, 1)), a['Tc'], 4)
    at('slide 1 RL, x_final (A)', final(rl, 0, 1), a['If'], 6)
    # ── slide 3: source-free RC from 8 V, RL from 3 A ──
    e = S['s3']; g = series_rc(0, a['R'], a['C'])
    T3 = tau(g, 8, 0)
    at('slide 3 s = -1/T_C (per second)', -1 / T3, e['s'], 3); at('slide 3 T_C (s)', T3, e['Tc'], 4)
    at('slide 3 i at 8 V, KVL Ri = -v (A)', -8 / a['R'], e['i0'], 9)
    at('slide 3 slope at 8 V (V/s)', g(8), e['slope8'], 9); at('slide 3 slope at 4 V (V/s)', g(4), e['slope4'], 9)
    at('slide 3 i_L before t = 0, 12 V through 4 ohm (A)', final(rl, 0, 1), 3, 6); onpage('12 V / 4 Ω = 3 A')
    at('slide 7 of the plan: RL source-free T_C (s)', tau(series_rl(0, 4, 0.8), 3, 0), e['Tc'], 4)
    # the three guesses 8e^(st): the left side RC v' + v at t = 0, with v' measured by a small step of the guess itself
    for s, want in zip(e['guesses'], [4, 0, -8]):
        h = 1e-6; v0 = 8.0; v1 = 8 * (1 + s * h + (s * h) ** 2 / 2)   # the guess a step later (series to second order)
        at('slide 3 left side at t = 0 for s = %g (V)' % s, a['R'] * a['C'] * (v1 - v0) / h + v0, want, 3)
    # ── slide 5: K from the total; the inductor ──
    e = S['s5']; xf = final(rc, 4, 1)
    at('slide 5 K = V_0 - x_final (V)', 4 - xf, e['K'], 5); at('slide 5 v_C(0.2 s) (V)', run(rc, 4, 0.2), e['v1'], 2)
    for K, st in zip(e['Ks'], e['starts']):
        at('slide 5 curve K = %g starts at (V)' % K, K + xf, st, 5)
    at('slide 5 trap: K = 4 starts at (V)', 4 + xf, e['trap'], 5)
    at('slide 5 inductor K (A)', 1 - final(rl, 1, 1), e['KL'], 5)
    rl12 = series_rl(12, a['RL'] + e['R8'], a['L'])              # before t = 0: the extra 8 ohm in the loop
    at('slide 5 i_L before t = 0, 12 V with 4 + 8 ohm (A)', final(rl12, 0, 1), e['I0'], 6); onpage('12 V / 12 Ω = 1 A')
    # ── slide 6: zero-input + zero-state equals the total ──
    zi, zs, tot = run(series_rc(0, a['R'], a['C']), 4, 0.2), run(rc, 0, 0.2), run(rc, 4, 0.2)
    at('slide 6 zero-input + zero-state at 0.2 s (V)', zi + zs, tot, 6)
    # ── slide 7: 3 A, 20 ohm, 0.5 H in parallel, i_L(0) = -1 A ──
    e = S['s7']; g = parallel_rl(e['I'], e['R'], e['L']); xf7 = final(g, -1, 0.1)
    T7 = tau(g, -1, xf7)
    at('slide 7 T_C (s)', T7, e['Tc'], 5); at('slide 7 s (per second)', -1 / T7, e['s'], 2); at('slide 7 i_p (A)', xf7, e['I'], 6)
    at('slide 7 K (A)', -1 - xf7, e['K'], 5)
    lo, hi = 0.0, 0.05
    for _ in range(50):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if run(g, -1, mid, 400) < 0 else (lo, mid)
    at('slide 7 zero crossing (s)', lo, e['tz'], 4); onpage('0 at 7.2 ms')
    at('slide 7 di/dt at 0 (A/s)', g(-1), e['slope0'], 6); at('slide 7 v(0) = L di/dt (V)', e['L'] * g(-1), e['v0'], 6)
    at('slide 7 i_R(0) = v/R (A)', e['L'] * g(-1) / e['R'], e['iR0'], 6)
    at('slide 7 KCL at 0: i_R + i_L (A)', e['L'] * g(-1) / e['R'] - 1, e['I'], 6)
    at('slide 7 switch current before t = 0, KCL with v = 0 (A)', e['I'] - 0 / e['R'] - (-1), e['sw'], 9); onpage('3 − (−1) = 4 A')
    # ── exit ticket ──
    x = S['exit']; anchors = ['0.05 dv/dt + v = 0', 'An 18 V source', '0.1 dx/dt + x = 10', 'The same equation']
    g1 = lambda v: -v / 0.05                                     # 0.05 dv/dt + v = 0
    vals = [-1 / tau(g1, 1, 0), final(series_rl(18, 6, 0.3), 0, 1), 25 - final(lambda v: (10 - v) / 0.1, 25, 1),
            run(lambda v: -v / 0.1, 25, 0.1)]
    for k, (v, anc, dp) in enumerate(zip(vals, anchors, [2, 6, 5, 3])):
        i = b.index(anc); want = float(re.search(r'data-ans="([^"]+)"', b[i:]).group(1))
        at('exit %d (data-ans)' % (k + 1), v, want, dp); at('exit %d (SHOWN)' % (k + 1), v, x['q%d' % (k + 1)], dp)
    # ── lab circuits A to D: the answer s, B, K from the stepped circuits ──
    labs = [('A', series_rc(12, 2000, 1e-4), 4), ('B', series_rc(10, 5000, 50e-6), -5), ('C', series_rl(12, 4, 0.8), 1), ('D', parallel_rl(2, 5, 0.5), 0)]
    circ = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_CIRC = (\[.*?\]);', t, re.S).group(1) + '))']))
    for (name, g, x0), c in zip(labs, circ):
        xf = final(g, x0, 1); T = tau(g, x0, xf)
        at('lab %s T_C (s)' % name, T, c['T'], 4); at('lab %s s (per second)' % name, -1 / T, c['s'], 3)
        at('lab %s B = x_final' % name, xf, c['B'], 5); at('lab %s K' % name, x0 - xf, c['K'], 5); at('lab %s x(0)' % name, x0, c['x0'], 9)
    # ── experiments ──
    X = S['exp']
    for s, want in zip([-2.5, -5, -10], X['e1']):            # circuit A, B = 12, K = 8: left minus right at t = 0
        h = 1e-6; v0 = 20.0; v1 = 12 + 8 * (1 + s * h + (s * h) ** 2 / 2)
        at('experiment 1, s = %g (V)' % s, 0.2 * (v1 - v0) / h + v0 - 12, want, 3)
    gB = series_rc(10, 5000, 50e-6); xfB = final(gB, -5, 1); TB = tau(gB, -5, xfB)
    at('experiment 2 s', -1 / TB, X['e2']['s'], 3); at('experiment 2 B', xfB, X['e2']['B'], 5); at('experiment 2 K', -5 - xfB, X['e2']['K'], 5)
    at('experiment 2 v at 0.25 s (V)', run(gB, -5, 0.25), X['e2']['v'], 2); onpage('4.48 V')
    gC = series_rl(12, 4, 0.8)
    for what, g, x0, want in [('zero-input', series_rl(0, 4, 0.8), 1, X['e3'][0]), ('zero-state', gC, 0, X['e3'][1]), ('total', gC, 1, X['e3'][2])]:
        at('experiment 3 %s at 0.2 s (A)' % what, run(g, x0, 0.2), want, 3)
    onpage('0.368 A, 1.896 A and 2.264 A')
    g4 = parallel_rc(2e-3, 5000, 40e-6); xf4 = final(g4, 4, 1); T4 = tau(g4, 4, xf4)
    y = X['e4']
    at('experiment 4 s', -1 / T4, y['s'], 3); at('experiment 4 v_p (V)', xf4, y['vp'], 5); at('experiment 4 K (V)', 4 - xf4, y['K'], 5)
    at('experiment 4 v(0.2 s) (V)', run(g4, 4, 0.2), y['v'], 3)
    for k, key in enumerate(['s', 'vp', 'K', 'v']):
        m = re.search(r'id="y%d"[^>]*data-y="([^"]+)"' % (k + 1), b)
        at('experiment 4 data-y %d' % (k + 1), float(m.group(1)), y[key], 6)
    # ── drawn curves against the stepped circuits ──
    rc0 = series_rc(0, 2000, 1e-4)
    pts = curve_points('fa', 's-blue w4')
    drawn('slide 3 curve s = -5, K = 8 V', pts[0], 372, 288, 172, 16, rc0, 8)
    pts = curve_points('f5', 's-blue w7')
    drawn('slide 5 our curve, 4 V to 12 V', pts[0], 372, 288, 316, 17, rc, 4)
    pts = curve_points('f5', 's-pur w4')
    drawn('slide 5 inductor curve, 1 A to 3 A', pts[0], 372, 288, 316, 60, rl, 1)
    pts = curve_points('f7', 's-pur w4')
    drawn('slide 7 i_L, -1 A to 3 A', pts[0], 372, 1920, 244, 48, parallel_rl(3, 20, 0.5), -1)
    pts = curve_points('f6', 's-blue w4 dash3-6')
    drawn('slide 6 zero-input curve', pts[0], 372, 288, 207.2, 13.6, rc0, 4)
    pts = curve_points('f6', 's-blue w4 dash12-7')
    drawn('slide 6 zero-state curve', pts[0], 372, 288, 207.2, 13.6, rc, 0)
    bad = 0
    for what, got, want, ok in ROWS:
        bad += not ok
        print('%s  C25b %-52s recomputed %-14.6g written %-14.6g' % ('ok ' if ok else 'BAD', what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
