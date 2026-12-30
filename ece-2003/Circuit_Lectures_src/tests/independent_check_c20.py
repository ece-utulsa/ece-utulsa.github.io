#!/usr/bin/env python3
"""Independent recomputation of the numbers of C20 Op-Amp Circuits v2.0.0 (Week 8, C20_OpAmp/, the page Doug played on
30 Dec 2026, artifact version 1798635200-c428), Interactive Lecture Standard C-4.

Usage: python3 tests/independent_check_c20.py
Every circuit on the page is solved here by modified nodal analysis written in this file (exact fractions), from the circuit
as drawn: node voltages and one output current per op-amp as unknowns, KCL at every node, and for an ideal op-amp the
constraint v+ = v- (its output current free). No formula the lecture teaches (gain −Rf/Rin, 1 + Rf/Rin, the summing or
difference formula) is used to find a number. A clipped output is found from the open-loop model instead: v_o = clip(A(v_p −
v_n), ±V_CC) with A = 10^9, solved by bisection, and the node voltages then by KCL.
Each result is compared, at the decimals the page prints, with the text in the scripts the build ships, and that text is
looked for in them. Then Move it: every setting its sliders allow (inverting and non-inverting, v_s −5 to 5 V in 0.1 V,
R_in 1 to 20 kΩ, R_f 1 to 50 kΩ, supplies 5 to 18 V: 2 × 101 × 20 × 50 × 14 = 2,828,000 settings) is solved by the open-loop
model and compared with the page's own solve() (run in node from player.js): output, node N, input current and the
at-the-limit flag. Last, the four Your-turn answers the Check button accepts are read from player.js and compared.
Exit status 0 when every number agrees.
"""
import json
import os
import re
import subprocess
import sys
from fractions import Fraction as F

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = 'C20_OpAmp'
SRC = ''.join(open(os.path.join(HERE, LEC, f), encoding='utf-8').read() for f in ('kit.js', 'inverting.js', 'circuits.js', 'chapters.js', 'player.js'))
A_OPEN = 10 ** 9                    # open-loop gain of the clipping model (V/V)
ROWS = []


def mna(nodes, res, vsrc, opamps, gnd='0'):
    """Node voltages (V) of a circuit: res [(a, b, R kΩ)], vsrc [(plus, minus, V)], opamps [(plus, minus, out)] (ideal).
    Currents come out in mA (V/kΩ). Solved exactly with fractions by Gauss-Jordan elimination."""
    nn = [n for n in nodes if n != gnd]
    idx = {n: k for k, n in enumerate(nn)}
    nv, ns, no = len(nn), len(vsrc), len(opamps)
    N = nv + ns + no
    M = [[F(0)] * (N + 1) for _ in range(N)]
    def stamp(r, c, v):
        if r is not None and c is not None:
            M[r][c] += v
    I = lambda n: idx.get(n)
    for a, b, R in res:
        g = 1 / F(R)
        stamp(I(a), I(a), g); stamp(I(b), I(b), g); stamp(I(a), I(b), -g); stamp(I(b), I(a), -g)
    for k, (p, m, V) in enumerate(vsrc):
        r = nv + k
        stamp(I(p), r, F(1)); stamp(I(m), r, F(-1)); stamp(r, I(p), F(1)); stamp(r, I(m), F(-1)); M[r][N] = F(V)
    for k, (p, m, o) in enumerate(opamps):
        r = nv + ns + k
        stamp(I(o), r, F(1))                        # the op-amp's output current enters its output node
        stamp(r, I(p), F(1)); stamp(r, I(m), F(-1))  # v+ − v− = 0
    for c in range(N):
        piv = next(r for r in range(c, N) if M[r][c] != 0)
        M[c], M[piv] = M[piv], M[c]
        M[c] = [v / M[c][c] for v in M[c]]
        for r in range(N):
            if r != c and M[r][c] != 0:
                f = M[r][c]; M[r] = [x - f * y for x, y in zip(M[r], M[c])]
    v = {n: M[idx[n]][N] for n in nn}
    v[gnd] = F(0)
    return v


def clipped(vp_of, vn_of, vc):
    """Open-loop model: the output v with v = clip(A (vp(v) − vn(v)), ±vc), by bisection (vp, vn functions of the output)."""
    f = lambda v: max(-vc, min(vc, A_OPEN * (vp_of(v) - vn_of(v)))) - v
    lo, hi = -vc, vc
    for _ in range(200):
        mid = (lo + hi) / 2
        if f(mid) > 0:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


def at(what, got, want, dp, where=None):
    """Record one comparison at dp decimals (got: computed here; want: the page's number), and that the shown text is in the
    shipped scripts (if where is given)."""
    okv = round(float(got), dp) == round(float(want), dp)
    okt = where is None or all(w in SRC for w in ([where] if isinstance(where, str) else where))
    ROWS.append((what, '%.*f' % (dp, float(got)), '%.*f' % (dp, float(want)), okv and okt, '' if okt else 'text %r not found' % (where,)))


# ── Chapter 1: the op-amp and the inverting amplifier ──
at('open loop: 12 V / 200 000 (μV)', F(12, 200000) * 10 ** 6, 60, 0, '200 000 × 60 μV = 12 V')
at('feedback: 4 V / 200 000 (μV)', F(4, 200000) * 10 ** 6, 20, 0, 'that is 20 microvolts')
v = mna(['0', 's', 'n', 'o'], [('s', 'n', 4), ('n', 'o', 20)], [('s', '0', F(8, 10))], [('0', 'n', 'o')])
at('inverting example: i (mA)', (v['s'] - v['n']) / 4, F(2, 10), 1, 'so the current is 0.2 milliamps')
at('inverting example: v_o (V)', v['o'], -4, 0, 'Minus 4 volts.')
at('inverting example: gain', v['o'] / F(8, 10), -5, 0, 'The gain is minus 20 over 4, which is minus 5.')
vo = clipped(lambda o: 0.0, lambda o: (3 * 20 + o * 4) / 24, 12)
at('inverting at 3 V: ideal output (V)', mna(['0', 's', 'n', 'o'], [('s', 'n', 4), ('n', 'o', 20)], [('s', '0', 3)], [('0', 'n', 'o')])['o'], -15, 0, 'The gain asks for minus 15 volts')
at('inverting at 3 V: output at the limit (V)', vo, -12, 0, 'the output stops at the supply, minus 12.')
vn = (3 * 20 + vo * 4) / 24
at('inverting at 3 V: v_n by KCL (V)', vn, 0.5, 1, 'So node N is at 0.5 volts.')
at('inverting at 3 V: i (mA)', (3 - vn) / 4, 0.625, 3, "'0.625 mA'")
at('inverting at 3 V: 6 v_n = 15 − 12', 15 - 12, 3, 0, '6${VN} = 15 − 12 = 3')

# ── Chapter 2: summing amplifier ──
v = mna(['0', 'a', 'b', 'c', 'n', 'o'], [('a', 'n', 50), ('b', 'n', 20), ('c', 'n', 10), ('n', 'o', 100)],
        [('a', '0', 1), ('b', '0', F(1, 2)), ('c', '0', F(-2, 10))], [('0', 'n', 'o')])
at('summing: i_a (μA)', (v['a'] - v['n']) / 50 * 1000, 20, 0, '1 volt across 50 kilohms is 20 microamps.')
at('summing: i_b (μA)', (v['b'] - v['n']) / 20 * 1000, 25, 0, '0.5 volts across 20 kilohms is 25 microamps.')
at('summing: i_c (μA)', (v['c'] - v['n']) / 10 * 1000, -20, 0, 'Minus 0.2 volts over 10 kilohms is minus 20 microamps.')
at('summing: i_f (μA)', (v['n'] - v['o']) / 100 * 1000, 25, 0, 'Add the three: 25 microamps')
at('summing: v_o (V)', v['o'], -2.5, 1, 'So the output is minus 2.5 volts.')
for name, src, R, want, txt in (('a', 1, 50, -2, '1 volt in gives minus 2 volts out.'), ('b', F(1, 2), 20, -2.5, 'so it gives minus 2.5 volts.'),
                                 ('c', F(-2, 10), 10, 2, 'so it gives plus 2 volts.')):
    w = mna(['0', 'x', 'n', 'o'], [('x', 'n', R), ('n', 'o', 100)], [('x', '0', src)], [('0', 'n', 'o')])   # one source on, the others at zero
    at('summing: source %s alone (V)' % name, w['o'], want, 1, txt)

# ── Chapter 3: non-inverting amplifier (3 V through 10 kΩ, 20 kΩ to ground, R_in 5 kΩ, R_f 10 kΩ) ──
v = mna(['0', 's', 'p', 'n', 'o'], [('s', 'p', 10), ('p', '0', 20), ('n', '0', 5), ('n', 'o', 10)], [('s', '0', 3)], [('p', 'n', 'o')])
at('non-inverting: v_p (V)', v['p'], 2, 0, '20 over 30, times 3 volts, is 2 volts.')
at('non-inverting: i in R_in (mA)', v['n'] / 5, 0.4, 1, '2 volts across 5 kilohms is 0.4 milliamps, down to ground.')
at('non-inverting: drop in R_f (V)', v['o'] - v['n'], 4, 0, '0.4 milliamps in 10 kilohms is 4 volts.')
at('non-inverting: v_o (V)', v['o'], 6, 0, '2 plus 4 is 6 volts.')
at('non-inverting: gain from the terminal', v['o'] / v['p'], 3, 0, '1 plus 10 over 5 is 3, and 3 times 2 volts is 6 volts.')

# ── Chapter 4: follower (5 V source with 10 kΩ inside, 10 kΩ load) ──
v = mna(['0', 's', 'e'], [('s', 'e', 10), ('e', '0', 10)], [('s', '0', 5)], [])
at('loading: current (mA)', v['e'] / 10, 0.25, 2, 'It is 5 volts over 20 kilohms, 0.25 milliamps.')
at('loading: drop in the 10 kΩ (V)', v['s'] - v['e'], 2.5, 1, 'That current drops 2.5 volts in the series resistor.')
at('loading: load voltage (V)', v['e'], 2.5, 1, 'So the load gets only 2.5 volts.')
v = mna(['0', 's', 'p', 'o'], [('s', 'p', 10), ('o', '0', 10)], [('s', '0', 5)], [('p', 'o', 'o')])
at('follower: load voltage (V)', v['o'], 5, 0, 'Now the load gets all 5 volts')
at('follower: load current (mA)', v['o'] / 10, 0.5, 1, 'and it draws 0.5 milliamps.')
at('follower: source current (mA)', (v['s'] - v['p']) / 10, 0, 1)

# ── Chapter 5: difference amplifier ──
def diff(va, vb, r1, r2, r3, r4):
    return mna(['0', 'a', 'b', 'p', 'n', 'o'], [('a', 'n', r1), ('n', 'o', r2), ('b', 'p', r3), ('p', '0', r4)],
               [('a', '0', va), ('b', '0', vb)], [('p', 'n', 'o')])
v = diff(1, F(3, 2), 10, 40, 10, 40)
at('difference: v_p (V)', v['p'], 1.2, 1, 'The divider: 40 over 50, times 1.5 volts, is 1.2 volts.')
at('difference: i_1 (μA)', (v['a'] - v['n']) / 10 * 1000, -20, 0, 'over 10 kilohms: minus 20 microamps.')
at('difference: drop in R_2 (V)', (v['n'] - v['o']), -0.8, 1, 'Minus 20 microamps in 40 kilohms is minus 0.8 volts.')
at('difference: v_o (V)', v['o'], 2, 0, '1.2 plus 0.8, 2 volts.')
v = diff(1, 1, 10, 40, 20, 30)
at('difference not matched: v_p (V)', v['p'], 0.6, 1, '30 over 50, times 1 volt, is 0.6 volts.')
at('difference not matched: v_o (V)', v['o'], -1, 0, '5 times 0.6, minus 4 times 1, is minus 1 volt.')

# ── Chapter 6: two op-amps (0.5 V; op-amp 1: 10 kΩ in, 30 kΩ feedback; op-amp 2: 15 kΩ from v_o1, 10 kΩ from the source, 30 kΩ) ──
v = mna(['0', 's', 'n1', 'o1', 'n2', 'o2'], [('s', 'n1', 10), ('n1', 'o1', 30), ('o1', 'n2', 15), ('s', 'n2', 10), ('n2', 'o2', 30)],
        [('s', '0', F(1, 2))], [('0', 'n1', 'o1'), ('0', 'n2', 'o2')])
at('two op-amps: i_1 (μA)', (v['s'] - v['n1']) / 10 * 1000, 50, 0, '0.5 volts across 10 kilohms is 50 microamps.')
at('two op-amps: v_o1 (V)', v['o1'], -1.5, 1, 'So the output of op-amp 1 is minus 1.5 volts.')
at('two op-amps: i_2 (μA)', (v['o1'] - v['n2']) / 15 * 1000, -100, 0, 'so its current is minus 100 microamps.')
at('two op-amps: i_3 (μA)', (v['s'] - v['n2']) / 10 * 1000, 50, 0, 'is 50 microamps into node N2.')
at('two op-amps: i_f2 (μA)', ((v['o1'] - v['n2']) / 15 + (v['s'] - v['n2']) / 10) * 1000, -50, 0, 'minus 100 plus 50 is minus 50 microamps in the feedback resistor.')
at('two op-amps: v_o2 (V)', v['o2'], 1.5, 1, 'plus 1.5 volts.')

# ── Your turn: the four problems ──
v = mna(['0', 's', 'n', 'o'], [('s', 'n', 5), ('n', 'o', 30)], [('s', '0', F(-1, 2))], [('0', 'n', 'o')])
at('problem 1: i (mA)', (v['s'] - v['n']) / 5, -0.1, 1, "'mA',-.1]"); at('problem 1: v_o (V)', v['o'], 3, 0, "'V',3]")
vo = clipped(lambda o: 2.5, lambda o: o * 3 / 18, 12)
at('problem 2: v_o at the limit (V)', vo, 12, 0, "'V',12]"); at('problem 2: v_n by KCL (V)', vo * 3 / 18, 2, 0, "'V',2]")
at('problem 2: the gain asks for (V)', mna(['0', 'p', 'n', 'o'], [('n', '0', 3), ('n', 'o', 15)], [('p', '0', F(5, 2))], [('p', 'n', 'o')])['o'], 15, 0, '15 V is what the gain asks for.')
v = mna(['0', 'a', 'b', 'n', 'o'], [('a', 'n', 10), ('b', 'n', 20), ('n', 'o', 50)], [('a', '0', F(4, 10)), ('b', '0', F(-6, 10))], [('0', 'n', 'o')])
at('problem 3: i_a (μA)', (v['a'] - v['n']) / 10 * 1000, 40, 0, "'μA',40]"); at('problem 3: i_b (μA)', (v['b'] - v['n']) / 20 * 1000, -30, 0, "'μA',-30]")
at('problem 3: v_o (V)', v['o'], -0.5, 1, "'V',-.5]")
v = diff(2, F(12, 5), 5, 15, 5, 15)
at('problem 4: v_p (V)', v['p'], 1.8, 1, "'V',1.8]"); at('problem 4: v_o (V)', v['o'], 1.2, 1, "'V',1.2]")
at('problem 4: i_1 (μA)', (v['a'] - v['n']) / 5 * 1000, 40, 0, '(2 − 1.8) V/5 kΩ = 40 μA')

# ── Move it: every slider setting, the page's own solve() against the open-loop model ──
m = re.search(r'function solve\(q0\)\{.*?\}\n', SRC)
assert m, 'solve() not found in player.js'
js = ('const clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));\n' + m.group(0) +
      "let out=[];for(const kind of['inv','non'])for(let a=-50;a<=50;a++)for(let ri=1;ri<=20;ri++)for(let rf=1;rf<=50;rf++)for(let vc=5;vc<=18;vc++){"
      "const vs=a/10,z=solve({kind,vs,ri,rf,vc});out.push([z.vo,z.vn,z.i,z.cut?1:0].map(x=>+x.toFixed(9)).join(','))}"
      "process.stdout.write(out.join('\\n'))")
page = subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout.split('\n')
bad = 0; k = 0; worst = 0.0
for kind in ('inv', 'non'):
    for a in range(-50, 51):
        vs = a / 10
        for ri in range(1, 21):
            for rf in range(1, 51):
                for vc in range(5, 19):
                    if kind == 'inv':
                        vn_of = lambda o: (vs * rf + o * ri) / (ri + rf); vp_of = lambda o: 0.0
                    else:
                        vn_of = lambda o: o * ri / (ri + rf); vp_of = lambda o: vs
                    o = clipped(vp_of, vn_of, vc)
                    n = vn_of(o)
                    i = (vs - n) / ri if kind == 'inv' else n / ri
                    cut = abs(o) >= vc - 1e-9 and abs(A_OPEN * (vp_of(o) - n)) > vc * (1 + 1e-9) + 1e-6
                    pv = [float(x) for x in page[k].split(',')]; k += 1
                    d = max(abs(pv[0] - o), abs(pv[1] - n), abs(pv[2] - i))
                    worst = max(worst, d)
                    if d > 1e-6 or (pv[3] == 1) != cut:
                        bad += 1
                        if bad <= 5:
                            print('lab differs', kind, vs, ri, rf, vc, pv, (o, n, i, cut))
ROWS.append(('Move it: settings that agree, solve() against the open-loop model (worst %.1e V or mA)' % worst, str(k - bad), str(k), bad == 0, ''))

w = max(len(r[0]) for r in ROWS)
for what, got, want, ok, note in ROWS:
    print('%s  %-*s  here %s  page %s %s' % ('ok  ' if ok else 'DIFF', w, what, got, want, note))
nbad = sum(not r[3] for r in ROWS)
print('%d numbers, %d disagree' % (len(ROWS), nbad))
sys.exit(1 if nbad else 0)
