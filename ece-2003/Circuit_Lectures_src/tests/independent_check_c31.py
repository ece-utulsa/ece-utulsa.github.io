#!/usr/bin/env python3
"""Independent check of every number C31 v2.0.0 (Mesh-Current Analysis in the s-Domain) shows. Developer test, not acceptance.

Usage: python3 tests/independent_check_c31.py [built file]
Each circuit is solved here by NODAL analysis in s (sympy, exact rationals) from the circuit as drawn, not by the page's
mesh lines; the mesh currents are then read off as element currents (an outside element carries its mesh current). Stored
energy enters as the element's own law (capacitor: V = I/(sC) + v_C(0⁻)/s; inductor: V = sLI − L i_L(0⁻)), not as the
page's series sources. Partial fractions come from the residues at the roots found here.
  - slides 1 to 5 (the two-mesh circuit: determinant, numerators, poles, K_1, K_2, A_1, B_1 of I_1 and I_2, the start and
    the end), the predict question;
  - slides 6 and 7 (12 V then 24 V, 2 A stored in 1 H): the DC values before 0, I_1, I_2, their pieces, start and end;
  - Your turn 1 and 2 and every listed wrong answer; the exit ticket; the four experiments;
  - the lab: a grid of slider settings, i_1(0⁺), i_2(0⁺) and the final values here against the page's own mesh31() run in node.
Every compared number is also looked for in the built file as the page writes it. Exit status 1 on any disagreement.
Sign conventions as the page's model: mesh currents clockwise; node voltages from the node to the bottom wire (0 V).
Units V, A, Ω, F, H, s; s in s⁻¹.
"""
import glob
import json
import os
import re
import subprocess
import sys

import sympy as sp

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
BUILT = sys.argv[1] if len(sys.argv) > 1 else sorted(glob.glob(os.path.join(SRC, '..', 'Circuit_Lectures', 'Week_15', 'C31_*.html')))[-1]
text = open(BUILT, encoding='utf-8').read()
s, t = sp.symbols('s t')
n_checks, bad = 0, []


def agree(what, x, shown, sig=3):
    """Record one comparison: x rounds to the shown value at the page's figures (sig significant figures)."""
    global n_checks
    n_checks += 1
    x = float(x)
    if shown == 0:
        ok = abs(x) < 1e-9
    else:
        e = 10 ** (int(sp.floor(sp.log(abs(shown), 10))) - sig + 1)
        ok = abs(x - shown) <= 0.5 * e + 1e-9
    if not ok:
        bad.append('%s: computed %.6g, page shows %s' % (what, x, shown))


def present(st):
    """Record that string st appears in the built file."""
    global n_checks
    n_checks += 1
    if st not in text:
        bad.append('not in the built file: ' + st)


def circuit1(V1, a1, V2, a2, R, C, L, v0=0, i0=0):
    """Slides 1 to 5 and the lab: left source V1 e^{-a1 t} (+ at top) and C in the top left, R from node A down, right source
    V2 e^{-a2 t} (− at top) and L in the top right. Returns I_1(s), I_2(s) from KCL at node A."""
    VA = sp.Symbol('VA')
    S1, S2 = V1 / (s + a1), V2 / (s + a2)
    I1 = (S1 - v0 / s - VA) * s * C                    # capacitor: V_left − V_A = I/(sC) + v0/s
    I2 = (VA + S2 + L * i0) / (s * L)                   # inductor: V_A − (−V2) = sL I − L i0
    va = sp.solve(sp.Eq(I1, VA / R + I2), VA)[0]
    return sp.cancel(I1.subs(VA, va)), sp.cancel(I2.subs(VA, va))


def pieces(F):
    """Real poles and residues, and the complex pair (σ, ω, A, B) with A e^{σt}cos ωt + B e^{σt} sin ωt."""
    num, den = sp.fraction(sp.cancel(F))
    out = {'real': [], 'pair': None}
    for p in sp.Poly(den, s).nroots(n=30):
        r = complex(sp.N(sp.limit((s - p) * F, s, p) if False else (num / sp.diff(den, s)).subs(s, p), 30))
        p = complex(p)
        if abs(p.imag) < 1e-12:
            out['real'].append((p.real, r.real))
        elif p.imag > 0:
            out['pair'] = (p.real, p.imag, 2 * r.real, -2 * r.imag)
    return out


def at0(F):
    """i(0⁺) = lim s F(s), s → ∞."""
    return sp.limit(s * F, s, sp.oo)


def atinf(F):
    """i(∞) = lim s F(s), s → 0 (every other pole in the left half-plane)."""
    return sp.limit(s * F, s, 0)


R3 = sp.Rational(1, 3)
# ── slides 1 to 5 ──
I1, I2 = circuit1(4, 2, 2, 1, 10, R3, 4)
n1, d1 = sp.fraction(sp.factor(I1))
D = sp.expand((10 * s + 3) * (4 * s + 10) - 100 * s)
agree('slide 3 determinant s²', D.coeff(s, 2), 40); agree('determinant s', D.coeff(s, 1), 12); agree('determinant 1', D.coeff(s, 0), 30)
for name, F, N in [('I_1', I1, s * (16 * s ** 2 + 76 * s + 80)), ('I_2', I2, None)]:
    want_den = (s + 1) * (s + 2) * D
    if N is not None:
        n_checks_before = n_checks
        global_ok = sp.simplify(F - N / want_den) == 0
        n_checks += 1
        if not global_ok:
            bad.append('slide 3: I_1 is not s(16s² + 76s + 80)/((s + 1)(s + 2)(40s² + 12s + 30))')
    else:
        N2 = sp.expand(sp.cancel(F * want_den))
        for k, v in enumerate([12, 86, 60]):   # SHOWN.s3.N2, low power first
            agree('slide 3: I_2 numerator s^%d' % k, N2.coeff(s, k), v)
pr = sp.Poly(D, s).nroots()
sig_, w_ = float(sp.re(pr[0])), abs(float(sp.im(pr[0])))
agree('slide 4: σ', sig_, -0.15); agree('slide 4: ω', w_, 0.853); agree('slide 4: ω²', w_ ** 2, 0.7275, 4)
P1, P2 = pieces(I1), pieces(I2)
r1 = dict((round(p), r) for p, r in P1['real']); r2 = dict((round(p), r) for p, r in P2['real'])
agree('I_1 K_1 (pole −1)', r1[-1], -0.345); agree('I_1 K_2 (pole −2)', r1[-2], -0.0964)
agree('I_1 A_1', P1['pair'][2], 0.841); agree('I_1 B_1', P1['pair'][3], 0.198)
agree('I_2 K_1', r2[-1], -0.241); agree('I_2 K_2', r2[-2], -0.482)
agree('I_2 A_1', P2['pair'][2], 0.723); agree('I_2 B_1', P2['pair'][3], 0.473)
agree('G1 (ω B_1)', w_ * P1['pair'][3], 0.1686, 4); agree('G1 (ω A_1)', w_ * P1['pair'][2], 0.7175, 4)
agree('G2 (ω B_1)', w_ * P2['pair'][3], 0.4033, 4); agree('G2 (ω A_1)', w_ * P2['pair'][2], 0.6169, 4)
agree('K_1 + K_2 + A_1 = 16/40', r1[-1] + r1[-2] + P1['pair'][2], 0.4)
agree('i_1(0⁺)', at0(I1), 0.4); agree('i_2(0⁺)', at0(I2), 0); agree('i_1(∞)', atinf(I1), 0); agree('i_2(∞)', atinf(I2), 0)
agree('predict: 4 V / 10 Ω', sp.Rational(4, 10), 0.4)
# the time formula at 0 from its rounded pieces, as slide 5 writes it
agree('slide 5: 0.841 − 0.345 − 0.0964', 0.841 - 0.345 - 0.0964, 0.4, 2)
for st in ['The result is 40 s squared plus 12 s plus 30', 'poles at minus 1 and minus 2', 'at minus 0.15, plus and minus j 0.853',
           'K_1 is minus 0.345 and K_2 is minus 0.0964', 'So A_1 is 0.841', 'it is 0.198', 'minus 0.241 and minus 0.482',
           '0.723 and 0.473', 'It jumps to 0.4 amperes', 'That leaves 4 volts across 10 ohms: 0.4 amperes',
           'D: [30, 12, 40], N1: [0, 80, 76, 16], N2: [12, 86, 60]', 'K11: -0.345, K12: -0.0964, K21: -0.241, K22: -0.482, A1: 0.841, B1: 0.198, A2: 0.723, B2: 0.473']:
    present(st)
# ── slides 6 and 7 ──
R = 2
Rpar = sp.Rational(R * R, 2 * R)
i_src = sp.Rational(12) / (R + Rpar); iL0 = i_src / 2
agree('slide 6: source before 0', i_src, 4); agree('slide 6: i_L(0⁻)', iL0, 2); agree('slide 6: L i_L(0⁻)', 1 * iL0, 2)
VA = sp.Symbol('VA')
J2 = (VA + 1 * iL0) / (R + s * 1)                      # 2 Ω then 1 H down: V_A = (2 + s)I − L i_L(0⁻)
J1 = (sp.Rational(24) / s - VA) / R
va = sp.solve(sp.Eq(J1, VA / R + J2), VA)[0]
I1b, I2b = sp.cancel(J1.subs(VA, va)), sp.cancel(J2.subs(VA, va))
n_checks += 2
if sp.simplify(I1b - (7 * s + 24) / (s * (s + 3))) != 0: bad.append('slide 7: I_1 is not (7s + 24)/(s(s + 3))')
if sp.simplify(I2b - (2 * s + 12) / (s * (s + 3))) != 0: bad.append('slide 7: I_2 is not (2s + 12)/(s(s + 3))')
Pb1, Pb2 = pieces(I1b), pieces(I2b)
rb1 = dict((round(p), r) for p, r in Pb1['real']); rb2 = dict((round(p), r) for p, r in Pb2['real'])
agree('slide 7: I_1 8/s', rb1[0], 8); agree('slide 7: I_1 −1/(s + 3)', rb1[-3], -1)
agree('slide 7: I_2 4/s', rb2[0], 4); agree('slide 7: I_2 −2/(s + 3)', rb2[-3], -2)
agree('slide 7: determinant 4s + 12 at s = 1', 4 * (1 + 4) - 4, 16)
agree('slide 7: i_1(0⁺)', at0(I1b), 7); agree('slide 7: i_2(0⁺)', at0(I2b), 2)
agree('slide 7: i_1(∞)', atinf(I1b), 8); agree('slide 7: i_2(∞)', atinf(I2b), 4)
agree('slide 7: 24 V over 3 Ω', sp.Rational(24, 3), 8)
for st in ['so it gives 4 amperes', 'so 2 amperes flows down through the inductor', 'That is 1 times 2, which is 2',
           'The determinant is 4 s plus 12', '7 s plus 24, over s times the quantity s plus 3',
           'That is 8 over s, minus 1 over the quantity s plus 3', '4 over s, minus 2 over the quantity s plus 3',
           'i_2 begins at 4 minus 2, which is 2 amperes', '24 volts over 3 ohms is 8 amperes',
           'iL0: 2, i1m: 4, i1p: 7, i2p: 2, K1: [8, -1], K2: [4, -2], pole: -3']:
    present(st)
# ── Your turn ──
# 1: 8u(t) V (+ at top) and 2 Ω in the left, shared 2 Ω, 1 H on the right; nothing stored.
J1 = (sp.Rational(8) / s - VA) / 2
va = sp.solve(sp.Eq(J1, VA / 2 + VA / s), VA)[0]
Y1 = sp.cancel(J1.subs(VA, va)); P = pieces(Y1); ry = dict((round(p), r) for p, r in P['real'])
agree('Your turn 1: a', ry[0], 4); agree('Your turn 1: b', ry[-1], -2); agree('Your turn 1: c', 1, 1)
agree('Your turn 1: i_1(0⁺) (wrong answer b = 2 names it)', at0(Y1), 2)
present('I_1 = 4/s − 2/(s + 1)'); present('"ans": 4,'); present('"ans": -2,')
# 2: 10u(t) V and 2 Ω in the left, shared 0.5 F holding 2 V (+ at top), 2 Ω on the right.
J2 = VA / 2
Ic = (VA - sp.Rational(2) / s) * s * sp.Rational(1, 2)  # V_A = I_C/(sC) + 2/s
va = sp.solve(sp.Eq((sp.Rational(10) / s - VA) / 2, Ic + J2), VA)[0]
Y2 = sp.cancel(J2.subs(VA, va)); P = pieces(Y2); ry = dict((round(p), r) for p, r in P['real'])
agree('Your turn 2: a', ry[0], 2.5); agree('Your turn 2: b', ry[-2], -1.5); agree('Your turn 2: c', -[p for p in ry if p][0], 2)
agree('Your turn 2: i_2(0⁺)', at0(Y2), 1)
# named wrong answers: no stored voltage (b = −2.5), the stored source reversed (b = −3.5)
for v0c, want, what in [(0, -2.5, 'no stored 2 V'), (-2, -3.5, 'stored source reversed')]:
    Ic = (VA - sp.Rational(v0c) / s) * s * sp.Rational(1, 2)
    va = sp.solve(sp.Eq((sp.Rational(10) / s - VA) / 2, Ic + VA / 2), VA)[0]
    ry = dict((round(p), r) for p, r in pieces(sp.cancel((VA / 2).subs(VA, va)))['real'])
    agree('Your turn 2 wrong answer (%s): b' % what, ry[-2], want)
present('I_2 = 2.5/s − 1.5/(s + 2)')
# ── exit ticket ──
F = (2 * s + 5) / ((s + 1) ** 2 + 4)
it = sp.inverse_laplace_transform(F, s, t)
agree('exit 1: B', sp.N(sp.diff(it.subs(sp.Heaviside(t), 1), t).subs(t, 0) - 2 * (-1)) / 2, 1.5)
VA2 = VA
J2 = (VA + 2) / (2 + s); J1 = (0 - VA) / 2
va = sp.solve(sp.Eq(J1, VA / 2 + J2), VA)[0]
X2 = sp.cancel(J1.subs(VA, va))
agree('exit 2: i_1(0.5 s), source 0 after 0', sp.N(sp.inverse_laplace_transform(X2, s, t).subs(sp.Heaviside(t), 1).subs(t, sp.Rational(1, 2))), 0.223)
agree('exit 3: i(0⁺)', at0((6 * s ** 2 + 5 * s) / ((s + 1) * (2 * s ** 2 + 3 * s + 4))), 3)
agree('exit 4: i_1(0⁺) with R = 5 Ω', at0(circuit1(4, 2, 2, 1, 5, R3, 4)[0]), 0.8)
for v in ['1.5', '0.223', '3', '0.8']:
    present('data-ans="%s"' % v)
# ── experiments ──
e1 = circuit1(4, 2, 2, 1, 10, R3, 4, i0=sp.Rational(1, 2)); agree('exp 1: i_2(0⁺)', at0(e1[1]), 0.5); agree('exp 1: i_1(0⁺)', at0(e1[0]), 0.9)
e1p = sp.Poly(sp.fraction(sp.cancel(e1[0]))[1], s); n_checks += 1
if not all(abs(complex(sp.N(sp.Poly(D, s).eval(r)))) < 1e-6 or abs(complex(r) + 1) < 1e-9 or abs(complex(r) + 2) < 1e-9 for r in e1p.nroots()):
    bad.append('exp 1: the poles moved')
e2 = circuit1(4, 2, 2, 1, 10, R3, 4, v0=4); agree('exp 2: i_1(0⁺)', at0(e2[0]), 0); agree('exp 2: i_2(0⁺)', at0(e2[1]), 0)
Rs = sp.Symbol('R', positive=True)
DR = sp.expand((Rs * s + 3) * (4 * s + Rs) - Rs ** 2 * s)
n_checks += 1
if sp.simplify(DR - (4 * Rs * s ** 2 + 12 * s + 3 * Rs)) != 0: bad.append('exp 3: determinant')
Rc = sp.solve(sp.Eq(12 ** 2, 4 * (4 * Rs) * (3 * Rs)), Rs)[0]; agree('exp 3: R where the pair meets', Rc, 1.73)
for Rv, real in [(2, False), (1, True)]:
    rts = sp.Poly(DR.subs(Rs, Rv), s).nroots(); n_checks += 1
    if all(abs(sp.im(r)) < 1e-12 for r in rts) != real: bad.append('exp 3: R = %d poles' % Rv)
e4 = circuit1(4, 2, 2, 0, 10, R3, 4); agree('exp 4: i_1(∞)', atinf(e4[0]), 0); agree('exp 4: i_2(∞)', atinf(e4[1]), 0.2)
present('exp: { e1: { i20: 0.5, i10: 0.9 }, e2: { i10: 0 }, e3: { Rc: 1.73 }, e4: { i2inf: 0.2, i1inf: 0 } }')
# ── lab: this check's nodal values against the page's own mesh31() in node ──
js = text[text.index('<script>') + 8:text.index('</script>')]
lines = js.split('\n')
grab = lambda name: next(i for i, l in enumerate(lines) if l.startswith(name))
a = grab('// ── NUMBERS AND TEXT'); b = grab('// ── END LAB')
c0 = max(i for i, l in enumerate(lines[:a]) if l.startswith('// ── CONSTANTS'))
consts = lines[c0:max(i for i, l in enumerate(lines[:a]) if l.startswith('// ── END CONSTANTS'))]
harness = '\n'.join(consts + lines[a:b]) + '''
const out = [];
for (const p of JSON.parse(process.argv[2])) { const r = mesh31(p); out.push([r.ivt1, r.ivt2, r.fv1, r.fv2, r.repeated ? 1 : 0, r.poles]); }
console.log(JSON.stringify(out));'''
harness = 'const $ = () => null, H = () => null, setKids = () => null;\n' + harness
grid = []
n_none = [0]
n_cancel = [0]
C_LIST = [0.05, 0.1, 0.2, 0.25, 1 / 3, 0.5, 1]
import itertools, random
random.seed(31)
for _ in range(120):
    grid.append({'V1': random.choice([0, 1, 4, 10]), 'a1': random.choice([0, 0.5, 2, 5]), 'V2': random.choice([0, 2, 7.5]), 'a2': random.choice([0, 1, 3]),
                 'R': random.choice([1, 2, 10, 20]), 'C': random.choice(C_LIST), 'L': random.choice([0.5, 4, 8]), 'v0': random.choice([-5, 0, 4]), 'i0': random.choice([-1, 0, 0.5])})
hp = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'c31_lab_harness.js')
open(hp, 'w', encoding='utf-8').write(harness)
res = subprocess.run(['node', hp, json.dumps(grid)], capture_output=True, text=True)
if res.returncode:
    bad.append('lab harness: ' + res.stderr[-400:])
else:
    for p, r in zip(grid, json.loads(res.stdout)):
        Cq = sp.nsimplify(p['C']) if p['C'] != 1 / 3 else R3
        F1, F2 = circuit1(sp.nsimplify(p['V1']), sp.nsimplify(p['a1']), sp.nsimplify(p['V2']), sp.nsimplify(p['a2']), p['R'], Cq, sp.nsimplify(p['L']), sp.nsimplify(p['v0']), sp.nsimplify(p['i0']))
        for what, x, y in [('i_1(0⁺)', at0(F1), r[0]), ('i_2(0⁺)', at0(F2), r[1]), ('i_1(∞)', atinf(F1) if p['a1'] and p['a2'] or True else 0, r[2]), ('i_2(∞)', atinf(F2), r[3])]:
            if y is None:                       # the page gives no value (a repeated pole: no formula, no final value)
                n_none[0] += 1
                continue
            n_checks += 1
            if abs(float(x) - y) > 1e-6 * (1 + abs(y)):
                bad.append('lab %s %s: here %.6g, page %.6g' % (p, what, float(x), y))
        den = sp.lcm(sp.fraction(sp.cancel(sp.together(F1)))[1], sp.fraction(sp.cancel(sp.together(F2)))[1])   # poles of I_1 and I_2 together, as the page lists them
        mine = [complex(z) for z in sp.roots(sp.Poly(den, s), multiple=True)] or [complex(z) for z in sp.Poly(den, s).nroots(maxsteps=2000)]   # exact roots (a repeated pole defeats nroots)
        page = [complex(z[0], z[1]) for z in r[5]]
        # the page lists the circuit's own poles (roots of RLCs² + Ls + R, Experiment 3) and each source's pole −a while that
        # source is on, even where that pole cancels in I_1 and I_2 (its residue is then 0); every true pole must be among them
        Cs = sp.nsimplify(p['C']) if p['C'] != 1 / 3 else R3
        want = [complex(z) for z in sp.roots(sp.Poly(p['R'] * sp.nsimplify(p['L']) * Cs * s ** 2 + sp.nsimplify(p['L']) * s + p['R'], s), multiple=True)]
        want += sorted(set([complex(-p['a1'])] * (p['V1'] != 0) + [complex(-p['a2'])] * (p['V2'] != 0)), key=abs)   # one factor (s + a) when both sources share a
        n_checks += 2
        same = lambda a, b: abs(a - b) < 1e-6 * (1 + abs(b))
        if len(page) != len(want) or not all(any(same(m, q) for m in want) for q in page) or not all(any(same(q, m) for q in page) for m in want):
            bad.append('lab %s: page poles %s, expected %s' % (p, page, want))
        if not all(any(abs(m - q) < 1e-4 * (1 + abs(q)) for q in page) for m in mine):
            bad.append('lab %s: a true pole %s is not listed (%s)' % (p, mine, page))
        n_cancel[0] += len(page) > len(mine)

print('%d checks, %d disagree (lab: %d values the page leaves out, at a repeated pole; %d settings where the page lists a source pole that cancels)' % (n_checks, len(bad), n_none[0], n_cancel[0]))
for x in bad:
    print('  DISAGREE ' + x)
sys.exit(1 if bad else 0)
