#!/usr/bin/env python3
"""Independent recomputation of every key number in lectures C1-C7, C3a and C3b (Interactive Lecture Standard C-4).

Usage: python3 tests/independent_check.py
Works by hand formulas (series loop, divider, KCL sum, p = +/-vi; Python complex numbers for C5-C7), never by the JavaScript
circuit core or AC module, and
compares each result with the value written in the lecture source (answer: / value: / constants).
Exit status 0 when every number agrees within REL_TOL.
"""
import cmath
import math
import os
import json
import re
import subprocess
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


ABS_ZERO = 1e-9                      # absolute agreement for values that are exactly zero


def check0(lec, what, got, want):
    """Like check, but an exactly-zero written value is compared absolutely (a relative tolerance cannot)."""
    if want == 0:
        ROWS.append((lec, what, got, want, abs(got) <= ABS_ZERO))
    else:
        check(lec, what, got, want)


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


def deg(z):
    """Angle of z in degrees."""
    return math.degrees(cmath.phase(z))


def c5():
    """C5: impedance, admittance, series and parallel."""
    t = src('C5')
    z = complex(const(t, 'R0'), const(t, 'X0'))
    check('C5', 'slide 2 start |Z| (Ω)', abs(z), 50.0)
    check('C5', 'slide 2 start θ (°)', deg(z), 36.8699)
    check('C5', 'slide 2 Show me θ (°)', deg(complex(z.real, const(t, 'X_DEMO'))), -36.8699)
    y = 1 / z
    check('C5', 'slide 3 start G (S)', y.real, 0.016)
    check('C5', 'slide 3 start B (S)', y.imag, -0.012)
    check('C5', 'slide 3 start 1/R (S)', 1 / z.real, 0.025)
    z1, z2 = complex(const(t, 'R1_0'), const(t, 'X1_0')), complex(0, const(t, 'X2_0'))
    s = z1 + z2
    check('C5', 'slide 4 series |Z| (Ω)', abs(s), 31.6228)
    par = 1 / (1 / z1 + 1 / z2)                      # admittances add (independent of the Z1Z2/(Z1+Z2) form used on screen)
    check('C5', 'slide 4 parallel Re Z (Ω)', par.real, 48.0)
    check('C5', 'slide 4 parallel Im Z (Ω)', par.imag, -56.0)
    pd = 1 / (1 / complex(const(t, 'R1_DEMO'), const(t, 'X1_0')) + 1 / z2)
    check('C5', 'slide 4 Show me Im Z (Ω)', pd.imag, -200.0)
    yt = 1 / complex(12, 16)
    check('C5', 'Your turn: G (mS)', yt.real * 1e3, written_answer(t, 'yourTurn'))
    errs = written_errors(t, 'yourTurn')
    check('C5', 'Your-turn listed error: 1/R (mS)', 1e3 / 12, errs[0])
    check('C5', 'Your-turn listed error: 1/X (mS)', 1e3 / 16, errs[1])
    check('C5', 'Your-turn listed error: 1/|Z| (mS)', 1e3 / 20, errs[2])
    check('C5', 'Your-turn listed error: B (mS)', yt.imag * 1e3, errs[3])
    check('C5', 'Your-turn listed error: S (number)', yt.real, errs[4])
    check('C5', 'Exit 1: angle of 6 − j8 (°)', deg(complex(6, -8)), written_answer(t, 'Z = 6 − j8'))
    check('C5', 'Exit 3: |Z| series (Ω)', abs(complex(10, 20) + complex(10, -20)), written_answer(t, 'are in series'))
    check('C5', 'Exit 3 listed error: magnitudes added (Ω)', 2 * abs(complex(10, 20)), written_errors(t, 'are in series')[0])


def c6():
    """C6: polar form, arithmetic, phasor sums."""
    t = src('C6')
    z = complex(const(t, 'A0'), const(t, 'B0'))
    check('C6', 'slide 2 start r', abs(z), 5.0)
    check('C6', 'slide 2 start θ (°)', deg(z), 53.1301)
    check('C6', 'slide 2 Show me θ (°)', deg(complex(const(t, 'A_DEMO'), z.imag)), 126.8699)
    a = cmath.rect(const(t, 'MA0'), math.radians(const(t, 'PA0')))
    b = cmath.rect(const(t, 'MB0'), math.radians(const(t, 'PB0')))
    check('C6', 'slide 3 start |A × B|', abs(a * b), 8.0)
    check('C6', 'slide 3 start ∠(A × B) (°)', deg(a * b), 75.0)
    check('C6', 'slide 3 start ∠(A ÷ B) (°)', deg(a / b), -15.0)
    check('C6', 'slide 3 start Re(A + B)', (a + b).real, 4.8783)
    pj = a * cmath.rect(const(t, 'MB_DEMO'), math.radians(const(t, 'PB_DEMO')))
    check('C6', 'slide 3 Show me ∠(A × j) (°)', deg(pj), 120.0)
    sd = const(t, 'V1_0') + cmath.rect(const(t, 'V2_DEMO'), math.radians(const(t, 'P2_DEMO')))
    check('C6', 'slide 5 Show me peak (V)', abs(sd), 6.0)
    check('C6', 'slide 5 Show me angle (°)', deg(sd), 60.0)
    yt = 8 + cmath.rect(6, math.radians(-90))       # 6 sin ωt = 6 cos(ωt − 90°)
    check('C6', 'Your turn: peak (V)', abs(yt), written_answer(t, 'yourTurn'))
    check('C6', 'Your-turn listed error: amplitudes added (V)', 8 + 6, written_errors(t, 'yourTurn')[0])
    check('C6', 'Exit 1: angle of −4 + j3 (°)', deg(complex(-4, 3)), written_answer(t, 'angle of −4 + j3'))
    check('C6', 'Exit 3: peak (V)', abs(5 + cmath.rect(5, math.radians(-60))), written_answer(t, 'peak value of 5 cos'))


def c7():
    """C7: element impedances, currents and dependent sources."""
    t = src('C7')
    vm, f0 = const(t, 'VM'), const(t, 'F0')
    w = 2 * math.pi * f0
    check('C7', 'slide 2 |Z_C| at 1 kHz (Ω)', 1 / (w * const(t, 'C')), 79.5775)
    check('C7', 'slide 2 |I_C| at 1 kHz (A)', vm * w * const(t, 'C'), 0.125664)
    check('C7', 'slide 2 |I_L| at 1 kHz (A)', vm / (w * const(t, 'L')), 0.0795775)
    check('C7', 'slide 2 |I_R| (A)', vm / const(t, 'R'), 0.1)
    ic = vm / (1 / (1j * w * const(t, 'C')))
    check('C7', 'slide 2 ∠I_C (°)', deg(ic), 90.0)
    check('C7', 'slide 3 |Z_C| at 1 kHz (Ω)', 1 / (w * const(t, 'C3')), 159.155)
    check('C7', 'slide 3 |Z_C| at 10 kHz (Ω)', 1 / (10 * w * const(t, 'C3')), 15.9155)
    check('C7', 'slide 3 |Z_L| at 1 kHz (Ω)', w * const(t, 'L3'), 62.8319)
    r1, rl = const(t, 'R1'), const(t, 'RL')
    check('C7', 'slide 4 VCVS v_o/v_s', const(t, 'MU'), 5.0)
    check('C7', 'slide 4 VCCS v_o/v_s', const(t, 'G_M') * rl, 10.0)
    check('C7', 'slide 4 CCVS v_o/v_s', const(t, 'R_M') / r1, 2.0)
    check('C7', 'slide 4 CCCS v_o/v_s', const(t, 'BETA') / r1 * rl, 20.0)
    wl = 2 * math.pi * 200 * 0.05
    check('C7', 'Your turn: peak current (mA)', 10 / wl * 1e3, written_answer(t, 'yourTurn'))
    errs = written_errors(t, 'yourTurn')
    check('C7', 'Your-turn listed error: f for ω (mA)', 10 / (200 * 0.05) * 1e3, errs[0])
    check('C7', 'Your-turn listed error: amperes (number)', 10 / wl, errs[1])
    check('C7', 'Your-turn listed error: |Z_L| (Ω)', wl, errs[2])
    check('C7', 'Your-turn listed error: V·ωL', 10 * wl, errs[3])
    check('C7', 'Exit 1: |Z_L| (Ω)', 2 * math.pi * 2000 * 0.005, written_answer(t, '5 mH inductor'))


def js_model(expr):
    """Evaluate expr (JSON-serialisable) with the shipped circuit core and C3 models loaded, in node."""
    code = ("const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);"
            "for(const f of ['core/circuit_core.js','core/c3_models.js'])vm.runInContext(fs.readFileSync(%r+'/'+f,'utf8'),c);"
            "process.stdout.write(JSON.stringify(vm.runInContext(%r,c)));") % (HERE, expr)
    return json.loads(subprocess.check_output(['node', '-e', code]))


def js_c3a(expr):
    """Evaluate expr with the circuit core, the KCL kit and the C3a lecture source loaded (constants and pure functions only)."""
    code = ("const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);"
            "for(const f of ['core/circuit_core.js','core/kcl_kit.js','C3a/lecture.js'])vm.runInContext(fs.readFileSync(%r+'/'+f,'utf8'),c);"
            "process.stdout.write(JSON.stringify(vm.runInContext(%r,c)));") % (HERE, expr)
    return json.loads(subprocess.check_output(['node', '-e', code]))


def ladder_hand(vs, r1, r2, r3, r4):
    """The C3a circuit by series and parallel reduction: source current, node voltages and branch currents."""
    r34 = r3 + r4                                   # Ω, R3 in series with R4
    rp = r2 * r34 / (r2 + r34)                      # Ω, R2 in parallel with R3 + R4
    i1 = vs / (r1 + rp)                             # A, source and R1
    va = i1 * rp                                    # V, node A
    i2, i3 = va / r2, va / r34                      # A, current divider
    return {'s': i1, '1': i1, '2': i2, '3': i3, '4': i3, 'vA': va, 'vB': i3 * r4}


def car_hand(ialt, blower=True):
    """Car node voltages and branch currents by hand nodal analysis at node A (the loads form one conductance)."""
    emf, rb, rc, rh, rf, re_ = 12.0, 0.1, 0.05, 1.5, 6.0, 6.0
    gl = 1 / rh + (1 / rf if blower else 0) + 1 / re_          # S, load group
    rbranch = rc + 1 / gl                                       # Ω, cable plus load group
    va = (emf / rb + ialt) / (1 / rb + 1 / rbranch)             # KCL at A: (emf − vA)/rb + I = vA/rbranch
    ic = va / rbranch
    vb = ic / gl
    return {'vA': va, 'vB': vb, 'ir': (emf - va) / rb, 'ic': ic, 'iH': vb / rh, 'iF': vb / rf if blower else 0.0, 'iE': vb / re_}


def c3a():
    """C3a v3.2.0: the circuit's currents, every node's KCL, the surfaces, slide 1, the Your-turn boxes, exit and Experiments."""
    t = src('C3a')
    lad = js_c3a('LADDER')
    h = ladder_hand(lad['VS'], lad['R1'], lad['R2'], lad['R3'], lad['R4'])
    for k, want in (('s', 3), ('1', 3), ('2', 2), ('3', 1), ('4', 1)):
        check('C3a', 'hand: i_%s (A), brief %g A' % (k, want), h[k], want)
    check('C3a', 'hand: v_A = 6 V', h['vA'], 6)
    check('C3a', 'hand: v_B = 2 V', h['vB'], 2)
    js = js_c3a('solveLadder(LADDER)')
    for k in ('s', '1', '2', '3', '4'):
        check('C3a', 'JS solveLadder: i_%s (A)' % k, js['i'][k], h[k])
    check('C3a', 'JS solveLadder: v_A (V)', js['V']['A'], h['vA'])
    check('C3a', 'JS solveLadder: v_B (V)', js['V']['B'], h['vB'])
    # KCL at every node by hand (entering +) and the kit's sums
    I = h
    hand_kcl = {'1': I['s'] - I['1'], 'A': I['1'] - I['2'] - I['3'], 'B': I['3'] - I['4'], '0': -I['s'] + I['2'] + I['4']}
    kit = js_c3a("LADDER_NODES.map(function (n) { const k = kclAt(n, ladderBranches(), solveLadder(LADDER).i); return [n, k.sum, kclSymbols(k)]; })")
    for n, ksum, sym in kit:
        check0('C3a', 'KCL at node %s: hand sum = 0' % n, hand_kcl[n], 0.0)
        check0('C3a', 'KCL at node %s: kit sum (%s)' % (n, sym), ksum, 0.0)
    check0('C3a', 'slide 3: sum of all four equations = 0', sum(hand_kcl.values()), 0.0)
    want_sym = {'1': 'i_{s} − i_{1} = 0', 'A': 'i_{1} − i_{2} − i_{3} = 0', 'B': 'i_{3} − i_{4} = 0', '0': '−i_{s} + i_{2} + i_{4} = 0'}
    for n, ksum, sym in kit:
        ROWS.append(('C3a', 'KCL symbols at node %s: %s' % (n, want_sym[n]), 0, 0, sym == want_sym[n]))
    # slide 4: i2 drawn up; surfaces
    check('C3a', 'slide 4: i2 drawn up = −(3 − 1) (A)', -(I['1'] - I['3']), -2)
    check('C3a', 'slide 4 JS: i2 along the up arrow (A)', js_c3a("(function () { const b = ladderBranches(); b[2].flip = true; return branchI(b[2], solveLadder(LADDER).i); })()"), -2)
    sf = js_c3a("(function () { const s = surfaceAt(['A', 'B'], ladderBranches(), solveLadder(LADDER).i); return [s.sum, s.terms.map(function (t) { return t.sign * t.i; }), s.inside.map(function (b) { return b.id; })]; })()")
    check0('C3a', 'slide 4: surface {A, B}: 3 − 2 − 1 = 0', I['1'] - I['2'] - I['4'], 0.0)
    check0('C3a', 'slide 4 JS: surface {A, B} sum', sf[0], 0.0)
    ROWS.append(('C3a', 'slide 4 JS: surface {A, B} terms +3, −2, −1 and i3 inside', 0, 0, [round(x, 9) for x in sf[1]] == [3, -2, -1] and sf[2] == ['3']))
    sf4 = js_c3a("(function () { const s = surfaceAt(['A', 'B', '0'], ladderBranches(), solveLadder(LADDER).i); return [s.sum, s.terms.map(function (t) { return t.b.id; })]; })()")
    check0('C3a', 'Experiment 4: surface {A, B, ref} sum', sf4[0], 0.0)
    ROWS.append(('C3a', 'Experiment 4: only i_s and i_1 cross', 0, 0, sorted(sf4[1]) == ['1', 's']))
    # Your-turn boxes
    yt2 = const(t, 'YT2_I2')
    check('C3a', 'slide 2 Your turn: i3 = 3 − 2.5 (A)', I['1'] - yt2, 0.5)
    check('C3a', 'slide 3 Your turn: i_s = 2 + 1 (A)', I['2'] + I['4'], 3)
    check('C3a', 'slide 3 Your turn: equals i_s at node 1', I['2'] + I['4'], I['s'])
    check('C3a', 'slide 4 Your turn: i3 drawn up = 2 − 3 (A)', I['2'] - I['1'], -1)
    # slide 1: stage sums, thought experiment
    st = js_c3a('[S1.I_STEADY, S1.I_IMBAL]')
    check('C3a', 'slide 1 stage 3: Σ in = 2 + 1.5 (A)', 2 + 1.5, st[0][0] + st[0][1])
    check('C3a', 'slide 1 stage 3: Σ out = 2.5 + 1 (A)', 2.5 + 1, st[0][2] + st[0][3])
    check0('C3a', 'slide 1 stage 5 numbers: 2 + 1.5 − 2.5 − 1', 2 + 1.5 - 2.5 - 1, 0.0)
    check('C3a', 'slide 1 stage 4: Σ in − Σ out = 3.5 − 2.5 (A)', (st[1][0] + st[1][1]) - (st[1][2] + st[1][3]), const(t, 'IMBAL_A'))
    eps0, r = 8.8541878128e-12, const(t, 'R_SPHERE')          # CODATA 2018 ε0 (F/m); junction radius (m)
    c_node = 4 * math.pi * eps0 * r
    check('C3a', 'slide 1: C = 4π ε0 (0.01 m) ≈ 1.11 pF', round(c_node * 1e12, 2), 1.11)
    q = const(t, 'IMBAL_A') * const(t, 'IMBAL_T')
    check('C3a', 'slide 1: q = 1 A × 1 µs (C)', q, 1e-6)
    check('C3a', 'slide 1: v = q/C ≈ 0.90 MV (shown to 2 dp)', round(q / c_node / 1e6, 2), 0.90)
    check('C3a', 'slide 1 JS: C_NODE (F)', js_c3a('S1.C_NODE'), c_node)
    check('C3a', 'slide 1 JS: V_EXCESS (V)', js_c3a('S1.V_EXCESS'), q / c_node)
    tv = js_c3a('[0, 0.7, 1.9, 3.3, 5.1, 8.8].map(function (x) { const I = nodeCurrents(x); return I[0] + I[1] - I[2] - I[3]; })')
    for k, v in enumerate(tv):
        check0('C3a', 'slide 1 stage 5: time-varying currents sum to 0 (sample %d)' % (k + 1), v, 0.0)
    # exit
    x1 = js_c3a('C3A.X1')
    check('C3a', 'exit 1: i_x = 3 + 2 − 4 + 6 (A)', x1[0] + x1[1] - x1[2] + x1[3], 7)
    check('C3a', 'exit 2: n − 1', const(t, 'X2_N') - 1, 5)
    # Experiment 1: R2 = 6 Ω
    e1 = ladder_hand(lad['VS'], lad['R1'], const(t, 'E1_R2'), lad['R3'], lad['R4'])
    js1 = js_c3a("solveLadder(Object.assign({}, LADDER, { R2: C3A.E1_R2 })).i")
    for k, want in (('1', 2.4), ('2', 1.2), ('3', 1.2)):
        check('C3a', 'Experiment 1: i_%s with R2 = 6 Ω (A)' % k, e1[k], want)
        check('C3a', 'Experiment 1 JS: i_%s' % k, js1[k], e1[k])
    # Experiment 2: R3 + R4 = R2 gives i2 = i3
    e2 = ladder_hand(lad['VS'], lad['R1'], lad['R2'], 1, 2)
    check('C3a', 'Experiment 2: R3 + R4 = 3 Ω gives i2 = i3', e2['2'], e2['3'])


def c3b():
    """C3b: loop sums, path independence, loop counts, dividers, bridge table, R–L, Your turn, exit, Experiment 2."""
    t = src('C3b')
    h = car_hand(18)
    loop = [-(12 - 0), -(h['vA'] - 12), h['vA'] - h['vB'], h['vB']]       # EMF, r_b, cable, headlamps: V(from) − V(to)
    for name, got, want in zip(('EMF', 'r_b', 'cable', 'headlamps'), loop, (-12, -0.6, 0.6, 12)):
        check('C3b', 'slide 1 loop term %s (V)' % name, got, want)
    ROWS.append(('C3b', 'slide 1 loop sum (V)', sum(loop), 0.0, abs(sum(loop)) < 1e-9))
    check('C3b', 'slide 2 battery path v_A = 12 − (0.1)(−6) (V)', 12 - 0.1 * h['ir'], 12.6)
    check('C3b', 'slide 2 load path v_A = 12.0 + (0.05)(12) (V)', h['vB'] + 0.05 * h['ic'], 12.6)
    check('C3b', 'slide 2 loops b − n + 1', 7 - 4 + 1, 4)
    check('C3b', 'slide 3 series: v1 = v_A·0.05/1.05 (V)', h['vA'] * 0.05 / 1.05, 0.6)
    check('C3b', 'slide 3 series: v2 = v_A·1/1.05 (V)', h['vA'] / 1.05, 12.0)
    for name, g, want in (('headlamps', 2 / 3, 8), ('blower', 1 / 6, 2), ('ECU', 1 / 6, 2)):
        check('C3b', 'slide 3 current divider %s (A)' % name, 12 * g / 1.0, want)
    vs, R, GF = 10.0, 350.0, 2.0
    js = js_model('[0, 500e-6, 1000e-6, 2000e-6].map(function (e) { return solveBridge(e); })')
    for (e, r2w, vaw, vow, apw), m in zip([(0, 350.000, 5.000000, 0.0, 0.0), (500, 350.350, 5.002499, 2.499, 2.5),
                                           (1000, 350.700, 5.004995, 4.995, 5.0), (2000, 351.400, 5.009980, 9.980, 10.0)], js):
        r2 = R * (1 + GF * e * 1e-6)
        va = vs * r2 / (R + r2)
        vo = (va - vs / 2) * 1e3
        for name, got, want, dec in (('R2', r2, r2w, 3), ('v_a', va, vaw, 6), ('v_o exact (mV)', vo, vow, 3), ('estimate (mV)', vs * GF * e * 1e-6 / 4 * 1e3, apw, 1)):
            ROWS.append(('C3b', 'spec bridge %d µε: %s' % (e, name), got, want, abs(round(got, dec) - want) < 0.5 * 10 ** -dec + 1e-9))
        check0('C3b', 'JS bridge %d µε: v_o (V)' % e, m['vo'], vo * 1e-3)
    z = complex(6, 8)
    check('C3b', 'slide 5 source peak |6 + j8| (V)', abs(z), 10)
    check('C3b', 'slide 5 source phase (deg)', math.degrees(cmath.phase(z)), 53.13)
    for th in (0, 37, 90, 200, 333):
        w = js_model('rlAt(%r * Math.PI / 180)' % th)
        a = math.radians(th)
        check0('C3b', 'R–L at %d°: v_s = 6 sin ωt + 8 cos ωt (V)' % th, w['vs'], 6 * math.sin(a) + 8 * math.cos(a))
    hb = car_hand(18, blower=False)
    js_off = js_model('solveCar(18, { H: true, F: false, E: true })')
    check('C3b', 'Lab: blower off, JS v_B vs hand (V)', js_off['vB'], hb['vB'])
    check('C3b', 'Your turn loops (blower off) 6 − 4 + 1', 6 - 4 + 1, 3)
    yt = const(t, 'YT_IN')
    check('C3b', 'Your turn i_H = 10·(2/3)/(5/6) (A)', yt * (2 / 3) / (5 / 6), 8)
    check('C3b', 'Your turn i_E = 10·(1/6)/(5/6) (A)', yt * (1 / 6) / (5 / 6), 2)
    check('C3b', 'exit 1: 8 − 5 + 1', const(t, 'X1_B') - const(t, 'X1_N') + 1, 4)
    check('C3b', 'exit 2: i(2 Ω) (A)', 3 * (1 / 2) / (1 / 2 + 1 / 6), 2.25)
    check('C3b', 'exit 2: i(6 Ω) (A)', 3 * (1 / 6) / (1 / 2 + 1 / 6), 0.75)
    check('C3b', 'exit 3: v_s·GF·ε/4 (mV)', 5 * 2.1 * 500e-6 / 4 * 1e3, 1.3125)
    x = const(t, 'E2_VO') / vs
    check('C3b', 'Experiment 2: exact strain for 2 mV (µε)', x / (0.5 - x) * 1e6, 400.16)
    check('C3b', 'Experiment 2: estimate 4·v_o/(v_s·GF) (µε)', 4 * 2e-3 / (vs * GF) * 1e6, 400)


def main():
    """Run every lecture's checks and print the table."""
    for f in (c1, c2, c3, c4, c5, c6, c7, c3a, c3b):
        f()
    bad = 0
    for lec, what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-4s %-52s recomputed %-14.6g written %-14.6g' % ('ok ' if ok else 'BAD', lec, what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
