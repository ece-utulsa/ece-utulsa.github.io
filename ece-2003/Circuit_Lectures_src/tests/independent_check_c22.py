#!/usr/bin/env python3
"""Independent check of every number C22 v2.0.0 (Maximum Power Transfer) shows. Developer test, not acceptance.

Usage: python3 tests/independent_check_c22.py
The checks of v1.x (tests/independent_check.py, c22_maxpower) carried over unchanged in method: every circuit is entered
element by element into a small real modified-nodal-analysis solver written here (resistors, independent current and
voltage sources and a current-controlled current source whose control current is that of a 0 V source in series with
the controlling resistor) and solved by Gaussian elimination with partial pivoting, never by the lecture's JavaScript.
Thévenin values three ways: V_oc with the terminals open, I_sc with a 0 V source across them, R_Th with the independent
sources off and a 1 A test source pushed into terminal a (the dependent source left on). The original circuits'
efficiencies: the load's v·i over the total power the sources deliver (each source's delivered power, counted when it is
positive). A dense sweep of R_L finds every best load and its power. The lab's labSolve (run only to be compared)
against this solver on every slider setting. Each value written in the lecture's SHOWN constant is compared at the three
significant figures the page prints; each hand value, printed the page's way, must appear in the page's text.
New in v2.0.0 (the page Doug played, version 1798637007-dc2a): the worked examples are solved by node voltages, node A the
source node and node B the other; node_lines() checks every node line the page prints (its coefficients against the MNA
conductance matrix and its right side against the source currents into node B) and the node voltages V_B it states, in
the figures, the side rows, the narration and the Your-turn-style text. Exit status 1 on any disagreement.
Sign conventions as the page's model: node voltages from the node to ground (0 V); a current source's value flows from
its first node to its second through the source; i_L from a through R_L to b. Units V, A, Ω, W, %.
"""
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
LEC = os.path.join(SRC, 'C22_MaxPower')
ROWS = []


def read(name):
    """Text of a file in the lecture's source folder."""
    return open(os.path.join(LEC, name), encoding='utf-8').read()


def exit_ans(markup, anchor):
    """The data-ans of the exit-ticket answer box that follows anchor in the page markup."""
    i = markup.index(anchor)
    return re.search(r'data-ans="([^"]+)"', markup[i:]).group(1)


def node_lines(mna, t1, t2, load, onpage, at):
    """The node-voltage lines of slides 3 to 5. Node A is the source node ('s' here, V_A = V_s); node B is 'x'. A node
    line reads V_B(sum of 1/R on B) − V_A(1/R shared) = source current into B; its numbers are taken from the circuit
    here, not from the page, and printed the page's way."""
    from fractions import Fraction as F
    def coef(rs):
        return ' + '.join('1/%d' % r for r in rs)
    # Slide 3, Type 1: R1 = 6 (A–B), R2 = 12 (B–ground), 1 A into B, R3 = 4 (B–a).
    xo = mna(t1(True) + [('R', 'a', '0', 1e12)]); xs = mna(t1(True) + load(0)); x8 = mna(t1(True) + load(8.0))
    at('slide 3 node B open (V)', xo['x'], 24.0); at('slide 3 node B shorted (V)', xs['x'], 12.0); at('slide 3 node B with 8 Ω (V)', x8['x'], 18.0)
    g_open, g_short, g_8 = F(1, 6) + F(1, 12), F(1, 6) + F(1, 12) + F(1, 4), F(1, 6) + F(1, 12) + F(1, 12)
    for g, v, what in ((g_open, 24, 'open'), (g_short, 12, 'shorted'), (g_8, 18, 'with 8 Ω')):
        ROWS.append(('C22', 'slide 3 node line %s: V_B·G − 30/6 = 1 at V_B = %d' % (what, v), float(g * v - F(30, 6)), 1.0, g * v - F(30, 6) == 1))
    at('slide 3 open: 0.25 V_B coefficient', float(g_open), 0.25); at('slide 3 shorted: 0.5 V_B coefficient', float(g_short), 0.5)
    for s in ('V_B(1/6 + 1/12) − V_A(1/6) = 1', 'V_B(1/6 + 1/12 + 1/4) − V_A(1/6) = 1', 'V_B(1/6 + 1/12 + 1/12) − V_A(1/6) = 1',
              'V_A = 30 V', 'V_B = 24 V', 'V_B = 12 V', 'V_B = 18 V', '0.25V_B = 1 + 5', '0.5V_B = 1 + 5', 'I_sc = 12/4 = 3 A', 'i_1 = 1 A, i_2 = 2 A'):
        onpage(s.replace('_', ''))
    # Slide 5, Type 2: R1 = 12 (A–B, i1 toward B), R2 = 4, 2 i1 into B, R3 = 2 (B–a).
    o = mna(t2(True) + [('R', 'a', '0', 1e12)]); s_ = mna(t2(True) + load(0)); te = mna(t2(False) + [('I', '0', 'a', 1.0)])
    at('slide 5 node B open (V)', o['x'], 12.0); at('slide 5 node B shorted (V)', s_['x'], 6.0); at('slide 5 node B test (V)', te['x'], 2.0)
    # with i1 = (V_A − V_B)/12 put in: V_B(1/12 + 1/4 + 2/12) − V_A(1/12 + 2/12) = 0
    gB, gA = F(1, 12) + F(1, 4) + F(2, 12), F(1, 12) + F(2, 12)
    at('slide 5 open: V_B coefficient 0.5', float(gB), 0.5); at('slide 5 open: V_A coefficient 0.25', float(gA), 0.25)
    ROWS.append(('C22', 'slide 5 open: 0.5·12 − 0.25·24 = 0', float(gB * 12 - gA * 24), 0.0, gB * 12 - gA * 24 == 0))
    gBs = F(1, 12) + F(1, 4) + F(1, 2) + F(2, 12)
    at('slide 5 shorted: V_B coefficient 1', float(gBs), 1.0)
    ROWS.append(('C22', 'slide 5 shorted: 1·6 − 0.25·24 = 0', float(gBs * 6 - gA * 24), 0.0, gBs * 6 - gA * 24 == 0))
    # test source: V_A = 0, i1 = −V_B/12, V_B(1/12 + 1/4) = 1 + 2 i1 → (1/12 + 1/4 + 2/12) V_B = 1
    ROWS.append(('C22', 'slide 5 test: 0.5 V_B = 1 at V_B = 2', float(gB * 2), 1.0, gB * 2 == 1))
    at('slide 5 test: i1 = −V_B/12 (A)', te['i1'], -2 / 12)
    for s in ('i_1 = (V_A − V_B)/12', 'V_B(1/12 + 1/4) − V_A(1/12) = 2i_1', 'V_B(1/12 + 1/4 + 2/12) − V_A(1/12 + 2/12) = 0',
              '0.5V_B − 0.25V_A = 0', 'V_B(1/12 + 1/4 + 1/2) − V_A(1/12) = 2i_1', 'V_B − 0.25V_A = 0, so V_B = 6 V', 'i_1 = 1.5 A now',
              'I_sc = V_B/2 = 3 A', 'i_1 = −V_B/12', 'V_B(1/12 + 1/4) = 1 + 2i_1, so V_B = 2 V', 'v_T = V_B + 1 × 2 = 4 V', 'V_Th = V_B = 12 V; i_1 = 1 A'):
        onpage(s.replace('_', ''))
    # narration (notes.json): the node voltages said aloud
    said = ' '.join(' '.join(st) for st in json.loads(read('notes.json'))['slides'])
    for s in ('So node B is at 24 volts.', 'Now node B is at 12 volts', 'and node B is at 18 volts.', 'So node B is at 12 volts, and eye one is 1 ampere.',
              "node B's voltage is one quarter of node A's, 6 volts.", 'So node B is at 2 volts, and the test voltage is 2 plus 1 times 2, 4 volts.'):
        ROWS.append(('C22', 'narration says: ' + s, 1.0, 1.0 if s in said else 0.0, s in said))


def c22():
    """Slides, exit ticket, experiments and lab of C22 v2.0.0."""
    lec = 'C22_MaxPower'
    t, b = read('lecture.js'), read('page.html')
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    plain = re.sub(r'<[^>]+>', '', b).replace('\u200b', '')

    def at(what, got, want):
        """Record got (recomputed) against want (written), agreeing to the three significant figures the page prints."""
        tol = 0.5 * 10 ** (math.floor(math.log10(abs(want))) - 2) if want else 1e-12
        ROWS.append((lec, what, got, want, abs(got - want) <= tol + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page's text (markup tags dropped)."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in plain else 0.0, text in plain))

    def gauss(A, z):
        """Solve A x = z (real, square) by Gaussian elimination with partial pivoting; A and z are copied."""
        n = len(z)
        M = [row[:] + [z[k]] for k, row in enumerate(A)]
        for c in range(n):
            p = max(range(c, n), key=lambda r: abs(M[r][c]))
            if abs(M[p][c]) < 1e-14:
                raise ZeroDivisionError('singular circuit')
            M[c], M[p] = M[p], M[c]
            for r in range(c + 1, n):
                f = M[r][c] / M[c][c]
                for k in range(c, n + 1):
                    M[r][k] -= f * M[c][k]
        x = [0.0] * n
        for r in range(n - 1, -1, -1):
            x[r] = (M[r][n] - sum(M[r][k] * x[k] for k in range(r + 1, n))) / M[r][r]
        return x

    def mna(elems):
        """Solve a DC circuit by modified nodal analysis. Nodes are names, '0' is the reference. Elements: ('R', n1, n2,
        ohms); ('I', p, m, amps) current from p through the source to m; ('V', p, m, volts, name) V(p) - V(m) = volts,
        its current from p through the source to m an unknown 'name'; ('F', p, m, ctrl, gain) a CCCS: gain times the
        current of voltage source ctrl, from p through the source to m. Returns a dict of node voltages (V) and
        source currents (A), with '0' at 0 V."""
        nodes = sorted({n for e in elems for n in e[1:3]} - {'0'})
        br = [e[4] for e in elems if e[0] == 'V']
        idx = dict((n, k) for k, n in enumerate(nodes))
        idx.update((n, len(nodes) + k) for k, n in enumerate(br))
        A = [[0.0] * len(idx) for _ in idx]
        z = [0.0] * len(idx)

        def add(r, c, v):
            """Add v at (r, c), skipping the reference."""
            if r != '0' and c != '0':
                A[idx[r]][idx[c]] += v
        for e in elems:
            if e[0] == 'R':
                y = 1 / e[3]
                add(e[1], e[1], y); add(e[2], e[2], y); add(e[1], e[2], -y); add(e[2], e[1], -y)
            elif e[0] == 'I':
                if e[1] != '0':
                    z[idx[e[1]]] -= e[3]
                if e[2] != '0':
                    z[idx[e[2]]] += e[3]
            elif e[0] == 'F':
                add(e[1], e[3], e[4]); add(e[2], e[3], -e[4])
            else:
                add(e[1], e[4], 1); add(e[2], e[4], -1); add(e[4], e[1], 1); add(e[4], e[2], -1)
                z[idx[e[4]]] = e[3]
        x = gauss(A, z)
        out = dict((n, x[k]) for n, k in idx.items())
        out['0'] = 0.0
        return out

    def load(RL):
        """A load across a and b: a resistor, or a 0 V source (a short) at R_L = 0, its current named 'iL' (a to b)."""
        return [('V', 'a', 'b0', 0.0, 'iL'), ('R', 'b0', '0', RL)] if RL > 0 else [('V', 'a', '0', 0.0, 'iL')]

    def thevenin(build):
        """V_oc, I_sc (from a to b through the short) and R_Th by a 1 A test source of circuit build(on, extra)."""
        voc = mna(build(True) + [('R', 'a', '0', 1e12)])['a']
        isc = mna(build(True) + load(0))['iL']
        rth = mna(build(False) + [('I', '0', 'a', 1.0)])['a']
        return voc, isc, rth

    def p_load(build, RL):
        """Power the load R_L takes (W) and the circuit's own efficiency at that load."""
        x = mna(build(True) + load(RL))
        pl = x['a'] * x['iL']
        return pl, x

    def best(build, rmax=60.0):
        """The best load (Ω) and its power (W) by a dense sweep of R_L (5 mΩ steps), refined by golden-section search."""
        n = int(rmax / 0.005)
        k = max(range(1, n + 1), key=lambda j: p_load(build, j * 0.005)[0])
        lo, hi = max(1e-6, (k - 1) * 0.005), (k + 1) * 0.005
        g = (math.sqrt(5) - 1) / 2
        for _ in range(60):
            m1, m2 = hi - g * (hi - lo), lo + g * (hi - lo)
            if p_load(build, m1)[0] < p_load(build, m2)[0]:
                lo = m1
            else:
                hi = m2
        r = (lo + hi) / 2
        return r, p_load(build, r)[0]

    def eq(V, R):
        """A Thévenin equivalent: V volts behind R ohms (R = 0: the source straight onto a)."""
        return lambda on: [('V', 's', '0', V if on else 0.0, 'is'), ('R', 's', 'a', R) if R > 0 else ('V', 's', 'a', 0.0, 'ir')]

    # Slides 1 and 2 (12 V behind 6 Ω) and the predict question: best load, the pairs, the broad peak.
    s1, s2, pre = S['s1'], S['s2'], S['pre']
    e12 = eq(12.0, 6.0)
    r, p = best(e12)
    at('slides 1-2 best R_L by sweep (Ω)', r, s1['R']); at('slides 1-2 p_max by sweep (W)', p, s1['pmax']); at('predict p_max (W)', p, pre['pmax'])
    at('slide 1 Norton I_N (A)', thevenin(e12)[1], s1['IN'])
    for RL, key in ((3.0, 'p3'), (12.0, 'p12')):
        at('predict p_L at %g Ω (W)' % RL, p_load(e12, RL)[0], pre[key])
    at('predict i_L at 3 Ω (A)', p_load(e12, 3.0)[1]['iL'], pre['i3']); at('predict i_L at 12 Ω (A)', p_load(e12, 12.0)[1]['iL'], pre['i12'])
    at('slide 2 p_L at 30 Ω (W)', p_load(e12, 30.0)[0], s2['p30'])
    for a, c, w in s2['pair']:
        at('slide 2 pair %g Ω (W)' % a, p_load(e12, a)[0], w); at('slide 2 pair %g Ω (W)' % c, p_load(e12, c)[0], w)
    at('slide 2 k = 2 fraction', p_load(e12, 12.0)[0] / p, s2['k2'])
    # Slide 3 (Type 1): 30 V + at s; R1 s-x 6 Ω; R2 x-0 12 Ω; 1 A from 0 into x; R3 x-a 4 Ω.
    s3 = S['s3']
    t1 = lambda on: [('V', 's', '0', 30.0 if on else 0.0, 'is'), ('R', 's', 'x', 6.0), ('R', 'x', '0', 12.0), ('I', '0', 'x', 1.0 if on else 0.0), ('R', 'x', 'a', 4.0)]
    voc, isc, rth = thevenin(t1)
    at('slide 3 V_oc (V)', voc, s3['Voc']); at('slide 3 I_sc, a to b (A)', isc, s3['Isc']); at('slide 3 R_Th by test source (Ω)', rth, s3['Rth']); at('slide 3 R_Th = V_oc/I_sc (Ω)', voc / isc, s3['Rth'])
    x = mna(t1(True) + [('R', 'a', '0', 1e12)])
    at('slide 3 open: v_x (V)', x['x'], s3['vxoc']); at('slide 3 open: i1 (A)', (30 - x['x']) / 6, s3['i1']); at('slide 3 open: i2 (A)', x['x'] / 12, s3['i2'])
    at('slide 3 short: v_x (V)', mna(t1(True) + load(0))['x'], s3['vxsc'])
    r, p = best(t1)
    at('slide 3 best R_L by sweep (Ω)', r, s3['Rth']); at('slide 3 p_max by sweep (W)', p, s3['pmax']); at('slide 3 i_L at the match (A)', p_load(t1, rth)[1]['iL'], s3['iL'])

    def efficiency(build, RL, srcs):
        """The original circuit's efficiency at load RL: p_L over the total power its sources deliver (positive ones).
        srcs: ('V', name, node+, node-) voltage sources by branch name, ('I', amps, from, to) current sources."""
        pl, x = p_load(build, RL)
        given = []
        for s_ in srcs:
            if s_[0] == 'V':
                given.append(-(x[s_[2]] - x[s_[3]]) * x[s_[1]])        # its current runs from + through the source to −
            else:
                given.append(s_[1] * (x[s_[3]] - x[s_[2]]))             # amps pushed from node s_[2] to s_[3] through it
        return pl / sum(g for g in given if g > 0), given, x
    # Slide 4: the equivalent's efficiency, then slide 3's own with 8 Ω, and the 100 % circuit.
    s4 = S['s4']
    at('slide 4 η at the match', 6 / 12, s4['eta6']); at('slide 4 p_L at 18 Ω (W)', p_load(e12, 18.0)[0], s4['p18']); at('slide 4 η at 18 Ω', 18 / 24, s4['eta18'])
    at('slide 4 p_L at 54 Ω (W)', p_load(e12, 54.0)[0], s4['p54']); at('slide 4 η at 54 Ω', 54 / 60, s4['eta54'])
    eta3, given3, x3 = efficiency(t1, 8.0, [('V', 'is', 's', '0'), ('I', 1.0, '0', 'x')])
    o = s4['orig']
    at('slide 4 slide 3 with 8 Ω: v_x (V)', x3['x'], o['vx']); at('slide 4 30 V source gives (W)', given3[0], o['P30']); at('slide 4 1 A source gives (W)', given3[1], o['PIs'])
    at('slide 4 total delivered (W)', sum(given3), o['total']); at('slide 4 original efficiency 23.1 %', 100 * eta3, 100 * o['eta'])
    hi_ = lambda on: [('V', 's', '0', 1.0 if on else 0.0, 'is'), ('R', 's', 'a', 1.0), ('I', '0', 'a', 1.0 if on else 0.0)]
    voc, isc, rth = thevenin(hi_)
    etah, _, xh = efficiency(hi_, rth, [('V', 'is', 's', '0'), ('I', 1.0, '0', 'a')])
    at('slide 4 100 % circuit V_Th (V)', voc, s4['hi']['V']); at('slide 4 100 % circuit R_Th (Ω)', rth, s4['hi']['R']); at('slide 4 100 % circuit v_a (V)', xh['a'], s4['hi']['va'])
    at('slide 4 100 % circuit efficiency', etah, s4['hi']['eta'])
    # Slide 5 (Type 2): 24 V + at s; 0 V ammeter s-m names i1; R1 m-x 12 Ω; R2 x-0 4 Ω; CCCS 2 i1 from 0 into x; R3 x-a 2 Ω.
    s5 = S['s5']
    t2 = lambda on: [('V', 's', '0', 24.0 if on else 0.0, 'is'), ('V', 's', 'm', 0.0, 'i1'), ('R', 'm', 'x', 12.0), ('R', 'x', '0', 4.0), ('F', '0', 'x', 'i1', 2.0), ('R', 'x', 'a', 2.0)]
    voc, isc, rth = thevenin(t2)
    at('slide 5 V_oc (V)', voc, s5['Voc']); at('slide 5 I_sc, a to b (A)', isc, s5['Isc']); at('slide 5 R_Th by test source (Ω)', rth, s5['Rth']); at('slide 5 R_Th = V_oc/I_sc (Ω)', voc / isc, s5['Rth'])
    xo = mna(t2(True) + [('R', 'a', '0', 1e12)]); xs = mna(t2(True) + load(0)); xt = mna(t2(False) + [('I', '0', 'a', 1.0)])
    at('slide 5 open: v_x (V)', xo['x'], s5['vxoc']); at('slide 5 open: i1 (A)', xo['i1'], s5['i1'])
    at('slide 5 short: v_x (V)', xs['x'], s5['vxsc']); at('slide 5 short: i1 (A)', xs['i1'], s5['i1sc'])
    at('slide 5 test: v_x (V)', xt['x'], s5['vxt']); at('slide 5 test: v_T (V)', xt['a'], s5['vT']); at('slide 5 test: i1 (A)', xt['i1'], s5['i1t']); at('slide 5 test: 2 i1 (A)', 2 * xt['i1'], s5['dept'])
    at('slide 5 the wrong R_Th, dependent source off (Ω)', mna([('V', 's', '0', 0.0, 'is'), ('R', 's', 'x', 12.0), ('R', 'x', '0', 4.0), ('R', 'x', 'a', 2.0), ('I', '0', 'a', 1.0)])['a'], s5['Roff'])
    r, p = best(t2)
    at('slide 5 best R_L by sweep (Ω)', r, s5['Rth']); at('slide 5 p_max by sweep (W)', p, s5['pmax']); at('slide 5 i_L at the match (A)', p_load(t2, rth)[1]['iL'], s5['iL'])
    # Slide 6: a fixed 10 Ω load, 20 V, R_s from 0 to 20 Ω.
    s6 = S['s6']
    for Rs, w in s6['p']:
        at('slide 6 p_L at R_s = %g Ω (W)' % Rs, p_load(eq(20.0, Rs), 10.0)[0], w)
    pp = [p_load(eq(20.0, k * 0.01), 10.0)[0] for k in range(0, 2001)]
    ROWS.append((lec, 'slide 6: p_L falls for every R_s from 0 to 20 Ω (2001 points)', 1.0, 1.0 if all(a > c for a, c in zip(pp, pp[1:])) else 0.0, all(a > c for a, c in zip(pp, pp[1:]))))
    at('slide 6 current at R_s = 0 (A)', p_load(eq(20.0, 0.0), 10.0)[1]['iL'], s6['iMax'])
    # Exit ticket, against the page's data-ans and SHOWN.
    e = S['exit']
    q1 = best(eq(18.0, 9.0))[1]
    q2 = best(lambda on: [('I', '0', 'a', 2.0 if on else 0.0), ('R', 'a', '0', 10.0)])[1]
    q3c = lambda on: [('V', 's', '0', 20.0 if on else 0.0, 'is'), ('R', 's', 'x', 4.0), ('R', 'x', '0', 4.0), ('R', 'x', 'a', 3.0)]
    rq3, q3 = best(q3c)
    _, x4 = p_load(t2, 4.0)
    given4 = [24.0 * x4['i1'], 2 * x4['i1'] * x4['x']]          # the 24 V source; the CCCS pushes 2 i1 up into x, at v_x
    q4 = 100 * x4['a'] * x4['iL'] / sum(g for g in given4 if g > 0)
    for k, (v, anchor) in enumerate(((q1, 'V<sub>Th</sub> = 18 V'), (q2, 'I<sub>N</sub> = 2 A in parallel'), (q3, 'A 20 V source is at node A'), (q4, "Slide 5's circuit has its best load"))):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor))); at('exit %d (SHOWN)' % (k + 1), v, e['q%d' % (k + 1)])
    at('exit 3 best R_L by sweep (Ω)', rq3, 5.0)
    # Experiments.
    x_ = S['exp']
    e1 = eq(12.0, 3.0)
    at('exp 1 p_max (W)', best(e1)[1], x_['e1']['pmax']); at('exp 1 p_L at 9 Ω (W)', p_load(e1, 9.0)[0], x_['e1']['p9'])
    partner = 3.0 * 3.0 / 9.0
    at('exp 1 partner load (Ω)', partner, x_['e1']['partner']); at('exp 1 p_L at the partner (W)', p_load(e1, partner)[0], x_['e1']['p9'])
    r, p = best(eq(24.0, 6.0))
    at('exp 2 best R_L by sweep (Ω)', r, x_['e2']['RL']); at('exp 2 p_max (W)', p, x_['e2']['pmax'])
    lo, hi = 0.0, 60.0
    for _ in range(80):                                     # the R_L where the equivalent's η is 80 %, by bisection
        mid = (lo + hi) / 2
        pl, xm = p_load(e12, mid)
        lo, hi = (mid, hi) if pl / (12.0 * xm['iL']) < 0.8 else (lo, mid)
    at('exp 3 R_L for η = 80 % (Ω)', lo, x_['e3']['RL']); at('exp 3 i_L (A)', p_load(e12, lo)[1]['iL'], x_['e3']['i']); at('exp 3 p_L (W)', p_load(e12, lo)[0], x_['e3']['p'])
    at('exp 3 p_L/p_max', p_load(e12, lo)[0] / 6.0, x_['e3']['frac'])
    c4 = lambda on: [('V', 's', '0', 3.0 if on else 0.0, 'is'), ('R', 's', 'a', 2.0), ('I', '0', 'a', 1.0 if on else 0.0)]
    voc, isc, rth = thevenin(c4)
    eta4, given4e, xe = efficiency(c4, rth, [('V', 'is', 's', '0'), ('I', 1.0, '0', 'a')])
    at('exp 4 V_Th (V)', voc, x_['e4']['V']); at('exp 4 R_Th (Ω)', rth, x_['e4']['R']); at('exp 4 p_L at the match (W)', p_load(c4, rth)[0], x_['e4']['pL'])
    at('exp 4 v_a (V)', xe['a'], x_['e4']['va']); at('exp 4 current from the 3 V source (A)', -xe['is'], x_['e4']['i3V']); at('exp 4 delivered (W)', sum(given4e), x_['e4']['given'])
    at('exp 4 original efficiency 96.2 %', 100 * eta4, 100 * x_['e4']['eta'])
    # Lab: every slider setting against the page's labSolve (run only for the comparison).
    fn = re.search(r'(function labSolve\(V, R, RL\) \{.*?\n\})', t, re.S).group(1)
    grid = [(v, r2 / 2, l2 / 2) for v in range(1, 25) for r2 in range(0, 41) for l2 in range(0, 121)]
    js = (fn + 'const out = ' + json.dumps(grid) + '.map(function (g) { const s = labSolve(g[0], g[1], g[2]); return s ? [s.i, s.vL, s.pL, s.pR, s.ps, s.eta, isFinite(s.pmax) ? s.pmax : -1] : null; });'
          'process.stdout.write(JSON.stringify(out));')
    page = json.loads(subprocess.check_output(['node', '-'], input=js.encode('utf-8')))
    worst, nulls_ok = 0.0, True
    for (v, r_, l_), pg in zip(grid, page):
        if r_ == 0 and l_ == 0:
            try:
                mna(eq(v, 0.0)(True) + load(0.0))
                nulls_ok = False                             # an ideal source shorted must be singular here
            except ZeroDivisionError:
                pass
            nulls_ok = nulls_ok and pg is None
            continue
        pl, xl = p_load(eq(v, r_), l_)
        i = xl['iL']
        mine = [i, xl['a'], pl, i * i * r_, v * i, pl / (v * i), v * v / (4 * r_) if r_ > 0 else -1]
        worst = max(worst, max(abs(a - c) / max(1.0, abs(c)) for a, c in zip(mine, pg)))
    ROWS.append((lec, 'lab: labSolve vs MNA on all %d slider settings (largest relative gap)' % len(grid), worst, 0.0, worst <= 1e-9))
    ROWS.append((lec, 'lab: R_Th = 0 with R_L = 0 is singular here and null on the page', 1.0, 1.0 if nulls_ok else 0.0, nulls_ok))
    node_lines(mna, t1, t2, load, onpage, at)
    for txt in ('pmax = 24²/(4 × 8) = 18 W', 'η = 18/78 = 23.1 %, not 50 %', 'RTh = vT/1 A = 4 Ω', 'i1 = −0.167 A: against its arrow', 'pmax = 12²/(4 × 4) = 9 W', 'η = 3.125/3.25 = 96.2 %, far above 50 %.', 'Rs = 5 Ω: 17.8 W', '8/9 = 89 %'):
        onpage(txt)


def main():
    """Run the checks and print the table."""
    c22()
    bad = 0
    for lec, what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-4s %-60s recomputed %-14.6g written %-14.6g' % ('ok ' if ok else 'BAD', lec, what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
