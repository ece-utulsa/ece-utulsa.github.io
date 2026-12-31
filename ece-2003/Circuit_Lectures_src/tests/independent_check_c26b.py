#!/usr/bin/env python3
"""Independent recomputation of the numbers of C26b Solving the Second-Order Differential Equation v2.0.0
(Week 12, C26b_SecondOrderDE/, the page Doug approved on 30 Dec 2026, r2), Interactive Lecture Standard C-4.

Usage: python3 tests/independent_check_c26b.py
Every equation is stepped through time from its own right side as two first-order equations (fourth-order Runge-Kutta,
written here), so neither the exponential solution nor the characteristic equation the lecture teaches is used to find a
number. Measured on the stepped curves: the lecture example's peak and its time, its swing period (giving omega d), the
fall of successive peaks (giving alpha), the final value; the critical middle number by bisection on overshoot; the slow
decay rate of the 11 case. Each is compared, at the decimals the page prints, with the text in lesson.js and rest.js (the
scripts the build ships). Every worked solution and practice answer the page writes is compared with the stepped curve at
several times, and the values the page's Check button accepts are evaluated from rest.js's own expressions.
Last, Your graph: every setting its four sliders allow (97 × 5 × 13 × 13 = 81,965) is stepped (vectorised RK4, to 40 s), and the
page's own solve() (run in node from rest.js) and its written solution say() (parsed back into a function) are compared
with the stepped curve at t = 0.5, 1, 2 and 4 s; the case name is checked against the stepped motion (a crossing of the
final value in either direction after the first, i.e. swinging, only when alpha < omega zero).
Exit status 0 when every number agrees.
"""
import json
import math
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = 'C26b_SecondOrderDE'
H = 1e-3                            # s, Runge-Kutta step for single curves
ROWS = []


def text(name):
    """Text of a file in the lecture folder."""
    return open(os.path.join(HERE, LEC, name), encoding='utf-8').read()


LESSON, REST = text('lesson.js'), text('rest.js')


def step(a2, a1, a0, f, x0, v0, t1, h=H):
    """Times and x of a2 x'' + a1 x' + a0 x = f from x(0) = x0, x'(0) = v0 to t1 (RK4 on (x, v))."""
    acc = lambda x, v: (f - a1 * v - a0 * x) / a2
    n = int(round(t1 / h)); x, v = x0, v0; xs = [x]
    for _ in range(n):
        k1x, k1v = v, acc(x, v)
        k2x, k2v = v + h / 2 * k1v, acc(x + h / 2 * k1x, v + h / 2 * k1v)
        k3x, k3v = v + h / 2 * k2v, acc(x + h / 2 * k2x, v + h / 2 * k2v)
        k4x, k4v = v + h * k3v, acc(x + h * k3x, v + h * k3v)
        x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); xs.append(x)
    return np.arange(n + 1) * h, np.array(xs)


def at(what, got, want, dp, where=None):
    """Record one comparison at dp decimals (and that the shown text is in the file, if where is given)."""
    okv = round(got, dp) == round(want, dp)
    okt = where is None or where in LESSON + REST
    ROWS.append((what, '%.*f' % (dp, got), '%.*f' % (dp, want), okv and okt, '' if okt else 'text "%s" not found' % where))


def flag(what, cond, note=''):
    """Record one yes/no check."""
    ROWS.append((what, '', '', bool(cond), note))


# ── Lecture example: x'' + 2x' + 10x = 30, x(0) = 1, x'(0) = 0 ──
t, x = step(1, 2, 10, 30, 1, 0, 12)
k = int(np.argmax(x[: int(3 / H)]))
at('Lecture: peak value', x[k], 3.70, 2, '3.70 at t = π/3')
at('Lecture: time of the peak (π/3)', t[k], math.pi / 3, 2)
at('Lecture: final value (30/10)', x[-1], 3, 2)
peaks = [i for i in range(1, len(x) - 1) if x[i] > x[i - 1] and x[i] >= x[i + 1] and x[i] > 3]
T = t[peaks[1]] - t[peaks[0]]
at('Lecture: omega d from the stepped period, 2π/T', 2 * math.pi / T, 3, 2, '−1 ± ')
at('Lecture: alpha from the fall of successive peaks', math.log((x[peaks[0]] - 3) / (x[peaks[1]] - 3)) / T, 1, 2)
x0p = (x[1] - x[0]) / H
at('Lecture: B1 = x(0) − 3 (stepped x(0) − final)', x[0] - x[-1], -2, 2, '1 − 3 = −2')
# B2 from the stepped curve: fit x − 3 = e^(−t)(B1 cos 3t + B2 sin 3t) at t = π/6 (cos 3t = 0)
tq, xq = step(1, 2, 10, 30, 1, 0, math.pi / 6, math.pi / 6 / 2000)
at('Lecture: B2 from the stepped curve at t = π/6 (where cos 3t = 0)', (xq[-1] - x[-1]) / math.exp(-tq[-1]), -2 / 3, 2, '−2/3')
# the 11 case: no swing, slow rate −1
t2, x2 = step(1, 11, 10, 30, 1, 0, 12)
flag('Lecture: with 11 in the middle x never passes 3 (stepped)', x2.max() <= 3 + 1e-9)
i1, i2 = int(6 / H), int(8 / H)
at('Lecture: slow root of the 11 case (late log slope)', (math.log(3 - x2[i2]) - math.log(3 - x2[i1])) / (t2[i2] - t2[i1]), -1, 2, '−1 and −10')
# fast root: the stepped start slope is 0, so K1 s1 + K2 s2 = 0 with K1 + K2 = −2; K1 from the late tail
K1 = (x2[i1] - 3) / math.exp(-t2[i1]); K2 = -2 - K1
at('Lecture: fast root of the 11 case from x′(0) = 0', -K1 * (-1) / K2, -10, 2)
# critical: smallest middle number with no overshoot (bisection on the stepped curve)
lo, hi = 5.0, 7.0                   # the gap z = x − 3 obeys z'' + b z' + 10 z = 0; any change of its sign is a swing
for _ in range(14):
    b = (lo + hi) / 2
    _, zb = step(1, b, 10, 0, -2, 0, 60, 5e-3)
    lo, hi = (b, hi) if np.any(zb[1:] > 0) else (lo, b)
at('Lecture: critical middle number (bisection: smallest b whose stepped gap never changes sign)', (lo + hi) / 2, 2 * math.sqrt(10), 2, '6.32')

# ── worked examples and practice: the stepped curve against the solution the page writes ──
E = math.exp
CASES = [
    ('Example 2: x = 2 + 4e^−t − e^−4t', (2, 10, 8, 16, 5, 0), lambda u: 2 + 4 * E(-u) - E(-4 * u), '${x} = [2 + 4${E1} − ${E4}] ${i(\'u\')}(${t})'),
    ('Example 3: x = 3 − (2 + 3t)e^−2t', (1, 4, 4, 12, 1, 1), lambda u: 3 - (2 + 3 * u) * E(-2 * u), '[3 − (2 + 3${t}) ${E2}] ${i(\'u\')}(${t})'),
    ('Practice 1: x = 3 − 4e^−2t + 2e^−4t', (1, 6, 8, 24, 1, 0), lambda u: 3 - 4 * E(-2 * u) + 2 * E(-4 * u), '${x} = [3 − 4${E2} + 2${E4}] ${i(\'u\')}(${t})'),
    ('Practice 2: x = 1 + (3 + 9t)e^−3t', (2, 12, 18, 18, 4, 0), lambda u: 1 + (3 + 9 * u) * E(-3 * u), '${x} = [1 + (3 + 9${t}) ${ex(\'−3\'+t)}] ${i(\'u\')}(${t})'),
    ('Practice 3: x = 2 + e^−2t(−2 cos 4t + sin 4t)', (1, 4, 20, 40, 0, 8), lambda u: 2 + E(-2 * u) * (-2 * math.cos(4 * u) + math.sin(4 * u)), '${x} = [2 + ${E2} (−2 cos 4${t} + sin 4${t})] ${i(\'u\')}(${t})'),
]
for name, (a2, a1, a0, f, x0, v0), sol, src in CASES:
    tt, xx = step(a2, a1, a0, f, x0, v0, 4)
    err = max(abs(xx[int(round(u / H))] - sol(u)) for u in (0.25, 0.5, 1, 2, 4))
    flag(name + ' (stepped, largest difference %.1e)' % err, err < 1e-6 and src in REST, '' if src in REST else 'solution text not found')
    if name.startswith('Practice'):
        want = {'1': 1.80, '2': 2.67, '3': 2.64}[name[9]]
        at(name[:10] + ': x(0.5) stepped', xx[int(0.5 / H)], want, 2, '= %.2f' % want)
_, xe2 = step(2, 10, 8, 16, 5, 0, 8)
flag('Example 2: falls to 2 and never swings (stepped: decreasing, above 2)', np.all(np.diff(xe2) <= 1e-12) and xe2.min() > 2)
_, xe3 = step(1, 4, 4, 12, 1, 1, 8)
flag('Example 3: rises to 3 and never passes it (stepped)', np.all(np.diff(xe3) >= -1e-12) and xe3.max() < 3)
at('Practice 3 question: 4 changed to 2√20 is critical', 2 * math.sqrt(20), 8.94, 2)
# the values the Check button accepts: rest.js's own expressions for alpha, omega0², final, roots, constants, x(0.5)
qs = REST[REST.index('const Q=['):REST.index("mk($('qs')")]
def fcalls(src):
    """(label, value expression) of every F(shown, label, value, hint) field in the practice list."""
    out, k = [], 0
    while True:
        k = src.find('F(', k)
        if k < 0: return out
        if k and (src[k - 1].isalnum() or src[k - 1] in '_$'): k += 2; continue
        depth, arg, args, quote, m = 0, '', [], None, k + 2
        while True:
            ch = src[m]
            if quote:
                if ch == quote and src[m - 1] != '\\': quote = None
            elif ch in '\'"`': quote = ch
            elif ch in '([{': depth += 1
            elif ch in ')]}':
                if depth == 0: args.append(arg); break
                depth -= 1
            elif ch == ',' and depth == 0: args.append(arg); arg = ''; m += 1; continue
            arg += ch; m += 1
        out.append((args[1].strip().strip("'"), args[2].strip())); k = m


vals = fcalls(qs)
base = re.findall(r'base\(([^)]*)\)', qs)
WANT = [dict(alpha=3, w2=8, f=3, case=0, s1=-2, s2=-4, K1=-4, K2=2, x=1.80),
        dict(alpha=3, w2=9, f=1, case=1, s=-3, K1=3, K2=9, x=2.67),
        dict(alpha=2, w2=20, f=2, case=2, wd=4, B1=-2, B2=1, x=2.64)]
for j, (bs, w) in enumerate(zip(base, WANT)):
    a, w2, fv, c = [float(z) for z in bs.split(',')[:4]]
    flag('Practice %d: Check accepts alpha %g, omega0² %g, final %g, case %d' % (j + 1, a, w2, fv, c), (a, w2, fv, c) == (w['alpha'], w['w2'], w['f'], w['case']))
pyexpr = lambda s: eval(s.replace('Math.exp', 'math.exp').replace('Math.cos', 'math.cos').replace('Math.sin', 'math.sin').replace('Math.sqrt', 'math.sqrt'), {'math': math})
got = [(lab, pyexpr(v)) for lab, v in vals]
wantlist = [('s1', -2), ('s2', -4), ('K1', -4), ('K2', 2), ('x(0.5)', 1.80), ('s, twice', -3), ('K1', 3), ('K2', 9), ('x(0.5)', 2.67), ('omega d', 4), ('B1', -2), ('B2', 1), ('x(0.5)', 2.64)]
flag('Practice: %d Check values read from rest.js' % len(got), len(got) == len(wantlist), str([g[0] for g in got]))
for (lab, g), (wl, wv) in zip(got, wantlist):
    at('Practice Check value ' + lab, g, wv, 2)

# ── Your graph: every slider setting, page solve() and say() against the stepped curve ──
AL = np.round(np.arange(0.2, 5.0001, 0.05), 2); W0 = np.arange(2, 4.0001, 0.5); X0 = np.arange(-1, 5.0001, 0.5); V0 = np.arange(-3, 3.0001, 0.5)
G = np.array(np.meshgrid(AL, W0, X0, V0, indexing='ij')).reshape(4, -1)
a, w0, xa, va = G
TS = [0.5, 1, 2, 4]
h = 2e-3; xs, vs = xa - 3, va.copy(); out = {}; cross = np.zeros(a.size, int); prev = xs.copy()
acc = lambda z, v: -2 * a * v - w0 * w0 * z      # the gap z = x − 3 (final value 3 for every setting)
for n in range(1, int(round(40 / h)) + 1):
    k1x, k1v = vs, acc(xs, vs)
    k2x, k2v = vs + h / 2 * k1v, acc(xs + h / 2 * k1x, vs + h / 2 * k1v)
    k3x, k3v = vs + h / 2 * k2v, acc(xs + h / 2 * k2x, vs + h / 2 * k2v)
    k4x, k4v = vs + h * k3v, acc(xs + h * k3x, vs + h * k3v)
    xs = xs + h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); vs = vs + h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
    cross += ((xs != 0) & (prev != 0) & (np.sign(xs) != np.sign(prev))).astype(int); prev = np.where(xs != 0, xs, prev)
    for T in TS:
        if n == int(round(T / h)): out[T] = xs + 3
L = REST.split('\n')
line = lambda start: next(l for l in L if l.startswith(start))
js = REST[REST.index('const solve='):REST.index('/* ---------- the same graph paper')]
js += '\n' + REST[REST.index("const term="):REST.index('function plane(')]
num = REST[REST.index('const num='):]; num = num[:num.index('};') + 2]
prelude = line('const i=s=>') + "\nconst x=i('x'),t=i('t');\nconst ex=h=>i('e')+`<sup>${h}</sup>`;\n" + num + '\n'
assert REST.count("const ex=h=>i('e')+`<sup>${h}</sup>`") == 1
node = prelude + js + """
const GRID=JSON.parse(require('fs').readFileSync(0,'utf8'));const TS=%s;const out=[];
for(let n=0;n<GRID[0].length;n++){const a=GRID[0][n],w0=GRID[1][n],A=GRID[2][n],V=GRID[3][n],z=solve(a,w0*w0,A-3,V);out.push([z.c,TS.map(u=>3+z.h(u)),say(a,w0,A,V),z.s,z.w||0])}
process.stdout.write(JSON.stringify(out));""" % json.dumps(TS)
r = subprocess.run(['node', '-e', node], input=json.dumps(G.tolist()), capture_output=True, text=True)
assert r.returncode == 0, r.stderr[-800:]
P = json.loads(r.stdout)


def say_fn(h):
    """The page's written solution x = ... turned back into a Python function of t."""
    s = re.sub(r'</?i>', '', h).replace('−', '-').split('=', 1)[1]
    s = re.sub(r'\s*u\(t\)\s*$', '', s).replace('[', '(').replace(']', ')')   # v2.1.0: one-sided, [ … ] u(t)
    s = re.sub(r'e<sup>([^<]*)</sup>', lambda m: ' E(' + m.group(1) + ')', s)
    s = re.sub(r'(cos|sin) ([0-9.]*)t', lambda m: ' %s(%st)' % (m.group(1)[0].upper(), m.group(2)), s)
    s = re.sub(r'([0-9.t)])\s*(?=[(tECS])', r'\1*', s)
    return (lambda u: eval(s, {'E': math.exp, 'C': math.cos, 'S': math.sin, 't': u})), s


bad_solve = bad_say = bad_case = bad_root = 0; worst_say = 0; ex_bad = []
for n, (c, hv, sv, roots, wd) in enumerate(P):
    av, wv = a[n], w0[n]
    want = 'kc' if abs(av - wv) < 1e-9 else ('ko' if av > wv else 'ku')
    if c != want: bad_case += 1
    if (cross[n] > 1) != (c == 'ku') and not (abs(xa[n] - 3) < 1e-9 and abs(va[n]) < 1e-9):
        bad_case += 1
    if max(abs(hv[k] - out[T][n]) for k, T in enumerate(TS)) > 1e-6: bad_solve += 1
    rr = np.roots([1, 2 * av, wv * wv])
    pr = sorted([complex(-av, wd), complex(-av, -wd)] if c == 'ku' else [complex(roots[0]), complex(roots[1])], key=lambda z: (z.real, z.imag))
    if max(abs(p - q) for p, q in zip(pr, sorted(rr, key=lambda z: (z.real, z.imag)))) > 1e-4 * max(1, abs(rr).max()): bad_root += 1
    try:
        fn, expr = say_fn(sv)
        d = max(abs(fn(T) - out[T][n]) for T in TS)
    except Exception as e:
        d, expr = 99, str(e)
    worst_say = max(worst_say, d)
    if d > 0.05:
        bad_say += 1
        if len(ex_bad) < 3: ex_bad.append((av, wv, xa[n], va[n], sv, expr, d))
N = len(P)
flag('Your graph: %d settings, page solve() equals the stepped curve at t = 0.5, 1, 2, 4 s (1e-6)' % N, bad_solve == 0, '%d differ' % bad_solve)
flag('Your graph: %d settings, case name matches alpha vs omega zero, and the stepped gap to 3 changes sign more than once in 40 s only when underdamped' % N, bad_case == 0, '%d differ' % bad_case)
flag('Your graph: %d settings, the drawn roots equal the roots of s² + 2αs + ω0²' % N, bad_root == 0, '%d differ' % bad_root)
flag('Your graph: %d settings, the written solution (two-decimal coefficients) within 0.05 of the stepped curve; worst %.3f' % (N, worst_say), bad_say == 0, '%d differ, e.g. %s' % (bad_say, ex_bad))
flag('Your graph: alpha = omega zero is reached exactly by the slider (2, 2.5, 3, 3.5, 4 all on the 0.05 grid)', all(np.any(np.isclose(AL, w)) for w in W0))

fails = 0
for what, got, want, okk, note in ROWS:
    fails += not okk
    print('%-4s %-100s %10s %10s %s' % ('ok' if okk else 'FAIL', what, got, want, note))
print('%d numbers, %d disagree' % (len(ROWS), fails))
sys.exit(1 if fails else 0)
