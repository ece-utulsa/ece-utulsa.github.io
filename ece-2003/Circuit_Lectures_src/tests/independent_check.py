#!/usr/bin/env python3
"""Independent recomputation of every key number in lectures C1-C4 (Interactive Lecture Standard C-4).

Usage: python3 tests/independent_check.py
Works by hand formulas (series loop, divider, KCL sum, p = +/-vi), never by the JavaScript circuit core, and
compares each result with the value written in the lecture source (answer: / value: / constants).
Exit status 0 when every number agrees within REL_TOL.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REL_TOL = 1e-3                      # relative agreement required between recomputed and written values
ELEMENTARY_CHARGE = 1.602176634e-19  # C (exact SI value)
SPEED_OF_LIGHT = 299792458.0         # m/s (exact SI value)


def src(lec):
    """Text of lecture lec's lecture.js."""
    return open(os.path.join(HERE, lec, 'lecture.js'), encoding='utf-8').read()


def const(text, name):
    """Numeric value of constant `name: x` in the lecture's constants block."""
    m = re.search(r'\b' + name + r': (-?[0-9.]+(?:e-?[0-9]+)?)', text)
    if not m:
        raise SystemExit('constant %s not found' % name)
    return float(m.group(1))


def written_answer(text, anchor):
    """The `answer:` value that follows the first occurrence of anchor in the lecture text."""
    i = text.index(anchor)
    return float(re.search(r'answer: (-?[0-9.]+(?:e-?[0-9]+)?)', text[i:]).group(1))


def written_errors(text, anchor):
    """The listed wrong values (errors: value:) of the question that starts at anchor."""
    i = text.index(anchor)
    j = text.find('right:', i)
    return [float(v) for v in re.findall(r'value: (-?[0-9.]+(?:e-?[0-9]+)?)', text[i:j])]


ROWS = []


def check(lec, what, got, want):
    """Record one comparison of a recomputed value (got) with the written one (want)."""
    ok = abs(got - want) <= REL_TOL * max(abs(want), 1e-12)
    ROWS.append((lec, what, got, want, ok))


def c1():
    """C1: charge, electrons, lamp loop, energy, Your-turn and exit numbers."""
    t = src('C1')
    I, dt = const(t, 'I0'), const(t, 'DT0')
    q = I * dt
    check('C1', 'slide 2 start: q = I·Δt (C)', q, 6.0)
    check('C1', 'slide 2 start: electrons = q/e', q / ELEMENTARY_CHARGE, 3.7449e19)
    Q, V = const(t, 'Q0'), const(t, 'V0')
    check('C1', 'slide 3 start: w = q·v (J)', Q * V, 6.0)
    Vs, R = const(t, 'VS0'), const(t, 'RL0')
    i = Vs / R
    check('C1', 'slide 4 start: i = v/R (A)', i, 0.25)
    check('C1', 'slide 4 start: p = v·i (W)', Vs * i, 1.5)
    check('C1', 'slide 5 start: w = p·t (J)', Vs * i * const(t, 'T0'), 15.0)
    yt = 9 * 0.25 * 120
    check('C1', 'Your turn: w = 9 V × 0.25 A × 120 s (J)', yt, written_answer(t, 'yourTurn'))
    errs = written_errors(t, 'yourTurn')
    check('C1', 'Your-turn listed error: forgot minutes → seconds (J)', 9 * 0.25 * 2, errs[1])
    check('C1', 'Your-turn listed error: p only (W)', 9 * 0.25, errs[0])
    check('C1', 'Your-turn listed error: v/i (Ω)', 9 / 0.25, errs[2])
    check('C1', 'Exit 1: I = 0.6 C / 0.2 s (A)', 0.6 / 0.2, written_answer(t, "0.6 C past"))
    check('C1', 'Exit 3: p = 15 V × 0.4 A (W)', 15 * 0.4, written_answer(t, "15 V source"))


def c2():
    """C2: wavelengths, open/short/load circuit, switch Your-turn and exit."""
    t = src('C2')
    check('C2', 'slide 2: λ at 1 MHz (m)', SPEED_OF_LIGHT / 1e6, 299.792458)
    check('C2', 'slide 2 Show me: λ/10 at 1 GHz (m)', SPEED_OF_LIGHT / 1e9 / 10, 0.0299792458)
    Vs, R, RL = const(t, 'VS0'), const(t, 'R'), const(t, 'RL')
    check('C2', 'slide 3 open: v_ab = v_s (V)', Vs, 6.0)
    check('C2', 'slide 3 short: i = v_s/R (A)', Vs / R, 0.02)
    check('C2', 'slide 3 load: v_ab = v_s·R_L/(R+R_L) (V)', Vs * RL / (R + RL), 4.0)
    check('C2', 'Your turn: i = 9 V / 450 Ω (mA)', 9 / 450 * 1e3, written_answer(t, 'yourTurn'))
    errs = written_errors(t, 'yourTurn')
    check('C2', 'Your-turn listed error: answer in A (number)', 9 / 450, errs[1])
    check('C2', 'Your-turn listed error: R/v (number)', 450 / 9, errs[2])
    check('C2', 'Your-turn listed error: v·R (number)', 9 * 450, errs[3])
    check('C2', 'Exit 3: λ at 50 MHz (m)', SPEED_OF_LIGHT / 50e6, written_answer(t, '50 MHz'))


def c3():
    """C3: ladder node voltages, KCL slide, Your-turn, KVL loop and exit."""
    t = src('C3')
    vs, r1, r2, r3, r4 = (const(t, k) for k in ('VS0', 'R1', 'R2', 'R3', 'R4'))
    r_right = r2 * (r3 + r4) / (r2 + r3 + r4)            # R2 ∥ (R3 + R4)
    v2 = vs * r_right / (r1 + r_right)
    v3 = v2 * r4 / (r3 + r4)
    check('C3', 'slide 2: V(n2) (V)', v2, 4.5)
    check('C3', 'slide 2: V(n3) (V)', v3, 3.0)
    i1, i2, i3 = const(t, 'I1'), const(t, 'I2'), const(t, 'I3')
    check('C3', 'slide 3 start: i4 along a leaving arrow (A)', i1 + i2 - i3, 3.0)
    check('C3', 'Your turn: i4 = 35 + 12 − 50 (mA)', 35 + 12 - 50, written_answer(t, 'yourTurn'))
    errs = written_errors(t, 'yourTurn')
    check('C3', 'Your-turn listed error: sign dropped (mA)', -(35 + 12 - 50), errs[0])
    check('C3', 'Your-turn listed error: all added (mA)', 35 + 12 + 50, errs[1])
    i = vs / (const(t, 'KVL_R1') + const(t, 'KVL_R2'))
    check('C3', 'slide 5 start: v1 = R1·i (V)', const(t, 'KVL_R1') * i, 3.0)
    check('C3', 'slide 5 start: v2 = R2·i (V)', const(t, 'KVL_R2') * i, 6.0)
    check('C3', 'Exit 2: −10 + 4.5 + v_x = 0 (V)', 10 - 4.5, written_answer(t, '10 V source'))


def c4():
    """C4: passive sign convention, power balance, charger, Your-turn and exit."""
    t = src('C4')
    check('C4', 'slide 2 start: p = v·i, arrow into + (W)', const(t, 'V0') * const(t, 'I0'), 12.0)
    v1, v2, r = const(t, 'V1_0'), const(t, 'V2_0'), const(t, 'R0')
    i = (v1 - v2) / r                                    # loop current, clockwise (left to right through R)
    check('C4', 'slide 3 start: i (A)', i, -0.005)
    check('C4', 'slide 3 start: p1 = −v1·i (W)', -v1 * i, 0.05)
    check('C4', 'slide 3 start: p2 = +v2·i (W)', v2 * i, -0.06)
    s = -v1 * i + i * i * r + v2 * i
    ROWS.append(('C4', 'slide 3 start: Σp = 0 (W)', s, 0.0, abs(s) < 1e-12))
    v2d = const(t, 'V2_DEMO')
    i_d = (v1 - v2d) / r
    check('C4', 'slide 3 Show me: i (A)', i_d, 0.01)
    check('C4', 'slide 3 Show me: p2 absorbed (W)', v2d * i_d, 0.06)
    check('C4', 'slide 3 Show me: p1 (W)', -v1 * i_d, -0.1)
    check('C4', 'slide 3 Show me: pR (W)', i_d ** 2 * r, 0.04)
    vc, rint, vb = const(t, 'VC0'), const(t, 'R_INT'), const(t, 'V_BAT')
    ic = (vc - vb) / rint
    check('C4', 'slide 4 start: i (A)', ic, 2.0)
    check('C4', 'slide 4 start: battery absorbs (W)', vb * ic, 24.0)
    check('C4', 'slide 4 start: charger absorbs (W)', -vc * ic, -26.0)
    check('C4', 'slide 4 at 14 V: charger delivers (W)', 14 * (14 - vb) / rint, 56.0)
    iy = (9 - 6) / 50
    check('C4', 'Your turn: 6 V source absorbs (W)', 6 * iy, written_answer(t, 'yourTurn'))
    errs = written_errors(t, 'yourTurn')
    check('C4', 'Your-turn listed error: sign (W)', -6 * iy, errs[0])
    check('C4', 'Your-turn listed error: 9 V source power (W)', 9 * iy, errs[1])
    check('C4', 'Your-turn listed error: resistor i²R (W)', iy ** 2 * 50, errs[2])
    check('C4', 'Your-turn listed error: current (A)', iy, errs[3])
    check('C4', 'Your-turn listed error: mW (number)', 6 * iy * 1e3, errs[4])
    bal = -9 * iy + iy ** 2 * 50 + 6 * iy
    ROWS.append(('C4', 'Your turn: Σp = 0 (W)', bal, 0.0, abs(bal) < 1e-12))
    check('C4', 'Exit 1: p = −v·i, arrow leaves + (W)', -4 * 2, written_answer(t, 'v = 4 V'))


def main():
    """Run every lecture's checks and print the table."""
    for f in (c1, c2, c3, c4):
        f()
    bad = 0
    for lec, what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-4s %-52s recomputed %-14.6g written %-14.6g' % ('ok ' if ok else 'BAD', lec, what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
