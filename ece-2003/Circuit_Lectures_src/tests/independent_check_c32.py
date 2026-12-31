#!/usr/bin/env python3
"""Independent check of every number C32 v2.0.0 (Node-Voltage Analysis in the s-Domain) shows. Developer test, not acceptance.

Usage: python3 tests/independent_check_c32.py [built file]
Each circuit is solved here from the element laws as drawn (sympy, exact rationals), not from the page's node lines:
unknowns are the node voltages and every element current; a capacitor obeys V = I/(sC) + v_C(0⁻)/s and an inductor
V = sLI − L i_L(0⁻) (series forms), not the page's parallel current sources. The values at 0⁻ come from the DC circuit
solved here (C open, L a short). Time answers are checked by transforming the page's time answer back to s and
comparing with the solution here; starts and ends by the limits of sF(s). The op-amp has a finite gain A, and A → ∞.
  - slides 1 to 6 (2 A, then a 1 C impulse; 1 Ω, 1 F, 1 Ω, 1 H): v_C(0⁻), i_L(0⁻), V_A, V_B, I_L, the determinant, the
    time answers with u(t), the starts, the jump and the ends; the predict question;
  - slide 7 (the op-amp low-pass): V_o/V_in, the partial fractions, v_o(t) and where it settles;
  - Your turn 1 and 2 and the listed wrong answers; the exit ticket; the four experiments;
  - the lab: random slider settings, v_C(0⁺), i_L(0⁺), v_B(0⁺), the poles and the formulas at several times, here (a
    matrix exponential from the state just after the impulse) against the page's own node32() and inv32() run in node.
Every compared string is also looked for in the built file as the page writes it. Exit status 1 on any disagreement.
Signs as the page's model: node voltages from the node to the ground node; i_L flows down; sources point into node A.
Units V, A, Ω, F, H, C, s; s in s⁻¹.
"""
import glob
import json
import os
import random
import subprocess
import sys

import numpy as np
import scipy.linalg
import sympy as sp

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
BUILT = sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(os.path.join(SRC, '..', 'Circuit_Lectures', 'Week_15', 'C32_*.html')))[-1]
text = open(BUILT, encoding='utf-8').read()
s, t = sp.symbols('s t', positive=True)
R = sp.Rational
n_checks, bad = 0, []


def agree(what, x, shown, sig=3):
    """Record one comparison: x rounds to the shown value at the page's figures (sig significant figures)."""
    global n_checks
    n_checks += 1
    x = float(x)
    if shown == 0:
        ok = abs(x) < 1e-9
    else:
        e = 10 ** (int(np.floor(np.log10(abs(shown)))) - sig + 1)
        ok = abs(x - shown) <= 0.5 * e + 1e-9
    if not ok:
        bad.append('%s: computed %.6g, page shows %s' % (what, x, shown))


def same(what, a, b):
    """Record that two expressions in s are equal."""
    global n_checks
    n_checks += 1
    if sp.simplify(sp.together(a - b)) != 0:
        bad.append('%s: %s here, %s on the page' % (what, sp.factor(a), sp.factor(b)))


def present(st):
    """Record that string st appears in the built file."""
    global n_checks
    n_checks += 1
    if st not in text:
        bad.append('not in the built file: ' + st)


def dc_before(R1, R2, I0):
    """The DC circuit before 0 (C open, L a short to ground at node B): v_C(0⁻) (V) and i_L(0⁻) (A, down)."""
    VA, VB, IL = sp.symbols('VA VB IL')
    sol = sp.solve([sp.Eq(I0, VA / R1 + (VA - VB) / R2), sp.Eq(VB, 0), sp.Eq(IL, (VA - VB) / R2)], [VA, VB, IL], dict=True)[0]
    return sol[VA], sol[IL]


def lecture_circuit(R1, C, R2, L, I0, Q):
    """The lecture's circuit after 0 in s from the element laws: V_A, V_B, I_L, v_C(0⁻), i_L(0⁻)."""
    v0, i0 = dc_before(R1, R2, I0)
    VA, VB, IC, IL, I1, I2 = sp.symbols('VA VB IC IL I1 I2')
    eqs = [sp.Eq(Q, I1 + IC + I2),                 # KCL at A: the impulse in; R1, C and R2 out
           sp.Eq(VA, R1 * I1),
           sp.Eq(VA, IC / (s * C) + v0 / s),       # capacitor, series form with its stored voltage
           sp.Eq(VA - VB, R2 * I2),
           sp.Eq(I2, IL),                          # KCL at B
           sp.Eq(VB, s * L * IL - L * i0)]         # inductor, series form with its stored current
    sol = sp.solve(eqs, [VA, VB, IC, IL, I1, I2], dict=True)[0]
    return sp.cancel(sol[VA]), sp.cancel(sol[VB]), sp.cancel(sol[IL]), v0, i0


def at0(F):
    """The value just after 0: lim s→∞ of sF(s)."""
    return sp.limit(s * F, s, sp.oo)


def atinf(F):
    """The final value: lim s→0 of sF(s) (all poles here in the left half plane)."""
    return sp.limit(s * F, s, 0)


def L_of(f):
    """The one-sided Laplace transform of f(t) u(t)."""
    return sp.laplace_transform(f, t, s, noconds=True)


def residue_at(F, p):
    """The partial-fraction coefficient of 1/(s − p) for a simple pole p."""
    return sp.limit((s - p) * F, s, p)


# ── slides 1 to 6 ──
VA, VB, IL, v0, i0 = lecture_circuit(1, 1, 1, 1, 2, 1)
agree('slide 1: R1 ∥ R2', R(1, 2), 0.5); agree('slide 1: v_C(0⁻)', v0, 1); agree('slide 1: i_L(0⁻)', i0, 1)
present('That makes v_A 1 volt.'); present('1 volt over 1 ohm, so 1 ampere, flowing down.')
present('C times v_C at 0 minus, which is 1.'); present('i_L at 0 minus, over s, which is 1 over s.')
DEN = s ** 2 + 2 * s + 2
M = sp.Matrix([[s + 2, -1], [-s, s + 1]])
same('slide 4: V_A', VA, (2 * s + 1) / DEN); same('slide 4: V_B', VB, (s - 2) / DEN)
same('slide 4: determinant', M.det(), DEN)
same('slide 4: the inverse times the right side, top', (M.inv() * sp.Matrix([2, -1]))[0], VA)
same('slide 4: the inverse times the right side, bottom', (M.inv() * sp.Matrix([2, -1]))[1], VB)
present('The result is s squared plus 2 s plus 2.'); present('That is 2 s plus 1. Over the determinant, it is V_A.')
present('That is s minus 2. Over the determinant, it is V_B.')
same('slide 5: I_L = (V_A − V_B)/1', IL, (VA - VB) / 1); same('slide 5: I_L', IL, (s + 3) / DEN)
same('slide 5: complete the square', DEN, (s + 1) ** 2 + 1)
same('slide 5: v_C(t) = e^{−t}(2 cos t − sin t) u(t)', L_of(sp.exp(-t) * (2 * sp.cos(t) - sp.sin(t))), VA)
same('slide 5: i_L(t) = e^{−t}(cos t + 2 sin t) u(t)', L_of(sp.exp(-t) * (sp.cos(t) + 2 * sp.sin(t))), IL)
present('e to the minus t, times the quantity 2 cos t minus sin t, times u of t, in volts.')
present('e to the minus t, times the quantity cos t plus 2 sin t, times u of t, in amperes.')
agree('slide 6: v_C(0⁺)', at0(VA), 2); agree('slide 6: jump Q/C', R(1, 1), 1); agree('slide 6: v_C(0⁻) + Q/C', v0 + 1, 2)
agree('slide 6: i_L(0⁺)', at0(IL), 1); agree('slide 6: v_B(0⁺)', at0(VB), 1); agree('slide 6: v_B(0⁺) by Ohm', 2 - 1 * 1, 1)
agree('slide 6: v_C(∞)', atinf(VA), 0); agree('slide 6: i_L(∞)', atinf(IL), 0)
agree('predict: 1 V plus 1 C on 1 F', 1 + R(1, 1), 2)
present('The answer is 2, so v_C begins at 2 volts.'); present('The limit of s times V_B is 1 as well.')
# ── slide 7: the op-amp low-pass, finite gain A → ∞ ──
A, Vin = sp.symbols('A Vin', positive=True)
VN, Vo = sp.symbols('VN Vo')
R1o, Co = 10_000, R(50, 10 ** 6)


def opamp(R2o):
    """V_o/V_in of the inverting stage with R2o ∥ C as feedback, gain A → ∞."""
    sol = sp.solve([sp.Eq((Vin - VN) / R1o, (VN - Vo) / R2o + (VN - Vo) * s * Co), sp.Eq(Vo, -A * VN)], [VN, Vo], dict=True)[0]
    return sp.limit(sol[Vo] / Vin, A, sp.oo)


H = opamp(20_000)
same('slide 7: V_o/V_in', H, -2 / (s + 1)); agree('slide 7: s/(sC) in kΩ', 1 / Co / 1000, 20)
Vo_s = H * 2 / s
same('slide 7: partial fractions', Vo_s, -4 / s + 4 / (s + 1))
same('slide 7: v_o(t) = −4(1 − e^{−t}) u(t)', L_of(-4 * (1 - sp.exp(-t))), Vo_s)
agree('slide 7: v_o(0⁺)', at0(Vo_s), 0); agree('slide 7: v_o(∞)', atinf(Vo_s), -4)
present('Then V_o is minus 2 over the quantity s plus 1, times V_in.'); present('minus 4 over s, plus 4 over the quantity s plus 1.')
present('v_o is minus 4 times the quantity 1 minus e to the minus t, times u of t, in volts.')
present('It starts at 0 and settles at minus 4 volts, inside the 12 volt supplies.')
# ── Your turn ──
Va, Vb, Iy, Icy = sp.symbols('Va Vb Iy Icy')
y1 = sp.solve([sp.Eq(4 / s, Va / 2 + (Va - Vb) / 2), sp.Eq((Va - Vb) / 2, Iy), sp.Eq(Vb, 2 * s * Iy)], [Va, Vb, Iy], dict=True)[0][Va]
same('Your turn 1: V_A', y1, 8 * (s + 1) / (s * (s + 2))); same('Your turn 1: pieces', y1, 4 / s + 4 / (s + 2))
same('Your turn 1: (4 + 4e^{−2t}) u(t)', L_of(4 + 4 * sp.exp(-2 * t)), y1)
agree('Your turn 1: v_A(0⁺) (wrong answers a = 8, b = 8)', at0(y1), 8); agree('Your turn 1: a', atinf(y1), 4)
y2 = sp.solve([sp.Eq((12 / s - Vb) / 2, Vb / 2 + Icy), sp.Eq(Vb, Icy / (s * R(1, 2)) + 2 / s)], [Vb, Icy], dict=True)[0][Vb]
same('Your turn 2: V_B', y2, (2 * s + 12) / (s * (s + 2))); same('Your turn 2: pieces', y2, 6 / s - 4 / (s + 2))
same('Your turn 2: (6 − 4e^{−2t}) u(t)', L_of(6 - 4 * sp.exp(-2 * t)), y2)
agree('Your turn 2: v_B(0⁺) = a + b', at0(y2), 2)
y2a = sp.solve([sp.Eq((12 / s - Vb) / 2, Vb / 2 + Icy), sp.Eq(Vb, Icy / (s * R(1, 2)))], [Vb, Icy], dict=True)[0][Vb]
agree('Your turn 2 wrong answer: without the stored 2 V, b = −6', residue_at(y2a, -2), -6)
y2b = sp.solve(sp.Eq((12 / s - Vb) / 2 - 1, Vb / 2 + Vb * s / 2), Vb)[0]
agree('Your turn 2 wrong answer: the stored source subtracted, b = −8', residue_at(y2b, -2), -8)
agree('Your turn 2: the capacitor source 0.5 × 2', R(1, 2) * 2, 1)
for st in ['V_A = 8(s + 1)/(s(s + 2))', 'V_A = 4/s + 4/(s + 2), so v_A starts at 8 V and settles at 4 V.', 'V_B = (2s + 12)/(s(s + 2))',
           'V_B = 6/s − 4/(s + 2), so v_B starts at 2 V and settles at 6 V.', 'It has the form (a + b times e to the power −ct) u(t).',
           '"ans": 4,', '"ans": 2,', '"ans": 6,', '"ans": -4,']:
    present(st)
# ── exit ticket ──
agree('exit 1: 3 V plus 2 C on 0.5 F', 3 + 2 / R(1, 2), 7)
agree('exit 2: v_A(0⁺) of (3s + 5)/(s² + 4s + 8)', at0((3 * s + 5) / (s ** 2 + 4 * s + 8)), 3)
Ix = sp.Symbol('Ix')
agree('exit 3: 2 H holding 6 A down: the current it draws from node B at V_B = 0, times s (a source out of B: −6)', -sp.solve(sp.Eq(0, 2 * s * Ix - 2 * 6), Ix)[0] * s, -6)
agree('exit 4: v_o(∞) with 40 kΩ', atinf(opamp(40_000) * 2 / s), -8)
for v in ['7', '3', '-6', '-8']:
    present('data-ans="%s"' % v)
# ── experiments ──
e1 = lecture_circuit(1, 1, 1, 1, 0, 1)
agree('exp 1: v_C(0⁺)', at0(e1[0]), 1); agree('exp 1: i_L(0⁺)', at0(e1[2]), 0)
same('exp 1: V_A', e1[0], (s + 1) / DEN); same('exp 1: v_C = e^{−t} cos t u(t)', L_of(sp.exp(-t) * sp.cos(t)), e1[0])
e2 = lecture_circuit(1, 1, 1, 1, 2, 0)
agree('exp 2: v_C(0⁺), no jump', at0(e2[0]), 1); same('exp 2: V_A', e2[0], s / DEN)
same('exp 2: v_C = e^{−t}(cos t − sin t) u(t)', L_of(sp.exp(-t) * (sp.cos(t) - sp.sin(t))), e2[0])
same('exp 1 + exp 2 = slide 5', e1[0] + e2[0], VA)
e3 = lecture_circuit(1, 2, 1, 1, 2, 1)
agree('exp 3: jump Q/C', R(1, 2), 0.5); agree('exp 3: v_C(0⁺)', at0(e3[0]), 1.5)
p3 = [complex(z) for z in sp.Poly(sp.fraction(sp.cancel(e3[0]))[1], s).nroots()]
agree('exp 3: σ', min(z.real for z in p3), -0.75); agree('exp 3: ω', max(z.imag for z in p3), 0.661)
R2s = sp.Symbol('R2s', positive=True)
den4 = sp.Poly(sp.fraction(sp.cancel(lecture_circuit(1, 1, R2s, 1, 2, 1)[0]))[1], s)
same('exp 4: pole polynomial', den4.as_expr() / den4.LC(), s ** 2 + (1 + R2s) * s + (1 + R2s))
agree('exp 4: R_2 where the poles meet', sp.solve(sp.Eq((1 + R2s) ** 2, 4 * (1 + R2s)), R2s)[0], 3); agree('exp 4: the double pole', -(1 + 3) / 2, -2)
e4v = lecture_circuit(1, 1, 3, 1, 2, 1); agree('exp 4: v_C(0⁻)', e4v[3], 1.5); agree('exp 4: i_L(0⁻)', e4v[4], 0.5)
present('exp: { e1: { vc0: 1, il0: 0 }, e3: { vc0: 1.5, sig: -0.75, w: 0.661 }, e4: { v0: 1.5, i0: 0.5, R2: 3, pole: -2 } }')
for st in ['so <i>v</i><sub>C</sub> = e<sup>−<i>t</i></sup> cos <i>t</i> <i>u</i>(<i>t</i>) V.', 'The poles move to −0.75 ± j0.661',
           'At <i>R</i><sub>2</sub> = 3 Ω, where both poles are at −2']:
    present(st)
# ── the lab: the page's node32()/inv32() against a matrix exponential here ──
js = text[text.index('<script>') + 8:text.index('</script>')]
lines = js.split('\n')
grab = lambda name: max(i for i, l in enumerate(lines) if l.startswith(name))   # the lecture's own sections (the last of each name)
harness = ('const $ = () => null, H = () => null, setKids = () => null;\n'
           + '\n'.join(lines[grab('// ── CONSTANTS'):grab('// ── END CONSTANTS')] + lines[grab('// ── NUMBERS AND TEXT'):grab('// ── END NUMBERS AND TEXT')]
                       + lines[grab('// ── LAB SOLVER'):grab('// ── END LAB SOLVER')]) + '''
const TS = [0, 0.3, 1, 2.5], out = [];
for (const p of JSON.parse(process.argv[2])) {
  const r = node32(p), zv = inv32(r.VC, r), zi = inv32(r.IL, r), zl = inv32(r.VL, r);
  out.push({ vc0: r.VC[0], il0: r.IL[0], vl0: r.VL[0], v0: r.v0, i0: r.i0, poles: r.poles, kind: r.kind, fv: TS.map(zv.f), fi: TS.map(zi.f), fl: TS.map(zl.f) });
}
console.log(JSON.stringify(out));''')
hp = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'c32_lab_harness.js')
open(hp, 'w', encoding='utf-8').write(harness)
random.seed(32)
C_LIST = [0.1, 0.2, 0.25, 0.5, 1, 2]
grid = [{'R1': 1, 'C': 1, 'R2': 1, 'L': 1, 'I0': 2, 'Q': 1}, {'R1': 1, 'C': 1, 'R2': 3, 'L': 1, 'I0': 2, 'Q': 1}]
for _ in range(150):
    grid.append({'R1': random.choice([0.5 * k for k in range(1, 11)]), 'C': random.choice(C_LIST), 'R2': random.choice([0.5 * k for k in range(1, 11)]),
                 'L': random.choice([0.25 * k for k in range(1, 17)]), 'I0': random.choice([0.5 * k for k in range(-8, 9)]), 'Q': random.choice([0.5 * k for k in range(-4, 5)])})
res = subprocess.run(['node', hp, json.dumps(grid)], capture_output=True, text=True)
TS = [0, 0.3, 1, 2.5]
n_rep = 0
if res.returncode:
    bad.append('lab harness: ' + res.stderr[-400:])
else:
    for p, r in zip(grid, json.loads(res.stdout)):
        R1v, Cv, R2v, Lv, I0v, Qv = p['R1'], p['C'], p['R2'], p['L'], p['I0'], p['Q']
        v0n, i0n = I0v * R1v * R2v / (R1v + R2v), I0v * R1v / (R1v + R2v)       # DC before 0: I0 into R1 ∥ R2, L a short
        x0 = np.array([v0n + Qv / Cv, i0n])                                     # just after the impulse: all of Q on C
        Am = np.array([[-1 / (R1v * Cv), -1 / Cv], [1 / Lv, -R2v / Lv]])        # C dv/dt = −v/R1 − i_L; L di/dt = v − R2 i_L
        for k, tt in enumerate(TS):
            x = scipy.linalg.expm(Am * tt) @ x0
            for what, mine, page in [('v_C', x[0], r['fv'][k]), ('i_L', x[1], r['fi'][k]), ('v_B', x[0] - R2v * x[1], r['fl'][k])]:
                n_checks += 1
                if abs(mine - page) > 1e-6 * (1 + abs(mine)):
                    bad.append('lab %s %s(%g): here %.6g, page %.6g' % (p, what, tt, mine, page))
        for what, mine, page in [('v_C(0⁻)', v0n, r['v0']), ('i_L(0⁻)', i0n, r['i0']), ('v_C(0⁺)', x0[0], r['vc0']), ('i_L(0⁺)', x0[1], r['il0']),
                                 ('v_B(0⁺)', x0[0] - R2v * x0[1], r['vl0'])]:
            n_checks += 1
            if abs(mine - page) > 1e-9 * (1 + abs(mine)):
                bad.append('lab %s %s: here %.6g, page %.6g' % (p, what, mine, page))
        ev = sorted(np.linalg.eigvals(Am), key=lambda z: (z.real, z.imag))
        pg = sorted([complex(z[0], z[1]) for z in r['poles']], key=lambda z: (z.real, z.imag))
        n_checks += 1
        if not all(abs(e - q) < 1e-5 * (1 + abs(e)) for e, q in zip(ev, pg)):
            bad.append('lab %s: poles here %s, page %s' % (p, ev, pg))
        n_rep += r['kind'] == 'repeated'

print('%d checks, %d disagree (lab: %d settings, %d with a repeated pole)' % (n_checks, len(bad), len(grid), n_rep))
for x in bad:
    print('  DISAGREE ' + x)
sys.exit(1 if bad else 0)
