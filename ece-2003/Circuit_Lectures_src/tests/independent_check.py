#!/usr/bin/env python3
"""Independent recomputation of every key number in lectures C1-C18, C20, C21, C22, C23, C24, C25, C26, C27, C28, C29, C30, C31, C32, C3a and C3b (Interactive Lecture Standard C-4).

Usage: python3 tests/independent_check.py
Works by hand formulas (series loop, divider, KCL sum, p = +/-vi; Python complex numbers for C5-C7; a complex nodal
solver written here for C16, a real one for C17, a real one with ideal, finite-gain and clipped op-amps for C20;
numerical rms and average integrals and Python complex phasors for C21; a real modified-nodal one for C22), never by the JavaScript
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


def your_turn(lec, text, hand, hand_wrong=None):
    """Decision D1: compare the lecture's YOUR_TURN answers (read from lecture.js) with hand values {k: value}, and each
    listed wrong value with the hand-computed mistake it names ({k: [values]}); a wrong value must not count as right."""
    m = re.search(r'const YOUR_TURN = (\[.*?\n\}\]);', text, re.S)
    Y = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + m.group(1) + '))']))[0]
    for f in Y['fields']:
        tol = f.get('tol', Y.get('tol'))
        ROWS.append((lec, 'your turn %s (within ±%g %s)' % (f['name'], tol, f['unit']), hand[f['k']], f['ans'], abs(hand[f['k']] - f['ans']) <= tol / 2))
    for k, vals in (hand_wrong or {}).items():
        tol = next(f.get('tol', Y.get('tol')) for f in Y['fields'] if f['k'] == k)
        written = [w['val'] for w in Y.get('wrong', []) if w['k'] == k]
        for v in vals:
            hit = [w for w in written if abs(w - v) <= tol]
            ROWS.append((lec, 'your turn wrong %s = %.4g listed, outside the tolerance' % (k, v), v, hit[0] if hit else float('nan'), bool(hit) and abs(v - hand[k]) > tol))
    ROWS.append((lec, 'your turn: 2 hints, no Show solution', len(Y.get('hints', [])), 2, len(Y.get('hints', [])) == 2 and 'solution' not in Y))


ABS_ZERO = 1e-9                      # absolute agreement for values that are exactly zero


def check0(lec, what, got, want):
    """Like check, but an exactly-zero written value is compared absolutely (a relative tolerance cannot)."""
    if want == 0:
        ROWS.append((lec, what, got, want, abs(got) <= ABS_ZERO))
    else:
        check(lec, what, got, want)


def body(lec):
    """Text of lecture lec's page markup (body.html)."""
    return open(os.path.join(HERE, lec, 'body.html'), encoding='utf-8').read()


def exit_ans(markup, anchor):
    """The data-ans of the exit-ticket answer box that follows anchor in the page markup."""
    i = markup.index(anchor)
    return re.search(r'data-ans="([^"]+)"', markup[i:]).group(1)


def c1():
    """C1 v2.0.0: e and 1/e, drift speed, the circuit at 12 V and 18 V, energy and kWh, exit ticket and Experiments."""
    t, b = src('C1'), body('C1')
    check('C1', 'e as drawn (C)', jsconst(t, 'E_CHARGE'), ELEMENTARY_CHARGE)
    check('C1', 'slide 1: 1/e electrons per coulomb, page 6.2415e18', 1 / ELEMENTARY_CHARGE, 6.2415e18)
    check('C1', 'slide 1: 1/e as drawn', 1 / ELEMENTARY_CHARGE, jsconst(t, 'PER_COULOMB_SHOWN'))
    vd = 3 / (8.5e28 * 1e-6 * ELEMENTARY_CHARGE) * 1000      # mm/s: i / (n A e), 3 A, 1 mm², copper
    ROWS.append(('C1', 'slide 1: drift speed 3 A, 1 mm², n = 8.5e28 (mm/s) shown as 0.22', vd, 0.22, round(vd, 2) == 0.22))
    check('C1', 'slide 1: drift speed as drawn (mm/s, to 2 places)', round(vd, 2), jsconst(t, 'DRIFT_SHOWN'))
    check('C1', 'slide 1: readout 3 A for 8 s (C)', 3 * 8, 24)
    lab = jsobj(t, 'LAB_DEF')
    h = ladder_hand(lab['V'], lab['R1'], lab['R2'], lab['R3'], lab['R4'])
    v = {'s': lab['V'], '1': h['1'] * lab['R1'], '2': h['vA'], '3': h['vA'] - h['vB'], '4': h['vB']}
    p = {k: v[k] * h[k] for k in v}
    for k, want in (('s', 3), ('1', 3), ('2', 2), ('3', 1), ('4', 1)):
        check('C1', 'hand at 12 V: i_%s (A), page %g A' % (k, want), h[k], want)
    i0, p0 = jsobj(t, 'I0'), jsobj(t, 'P0')
    for k in i0:
        check('C1', 'hand vs the drawn I0: i_%s (A)' % k, h[k], i0[k])
    for k, want in (('1', 6), ('2', 6), ('3', 4), ('4', 2)):
        check('C1', 'hand at 12 V: v_R%s (V), page %g V' % (k, want), v[k], want)
    check('C1', 'hand at 12 V: node 1 (V)', lab['V'], 12)
    check('C1', 'hand at 12 V: node A (V)', h['vA'], 6)
    check('C1', 'hand at 12 V: node B (V)', h['vB'], 2)
    for k, want in (('s', 36), ('1', 18), ('2', 12), ('3', 4), ('4', 2)):
        check('C1', 'hand at 12 V: p_%s (W), page %g W' % (k, want), p[k], want)
        check('C1', 'hand vs the drawn P0: p_%s (W)' % k, p[k], p0[k])
    check('C1', 'slide 3: balance 18 + 12 + 4 + 2 = 36 (W)', p['1'] + p['2'] + p['3'] + p['4'], p['s'])
    check('C1', 'slide 2: energy walk, 12 J/C gained = 6 + 6 given up in R1 and R2', v['1'] + v['2'], v['s'])
    check('C1', 'slide 4: R1 18 W for 10 min (kJ), page 10.8', p['1'] * 600 / 1000, 10.8)
    check('C1', 'slide 4: R1 energy as drawn (kJ)', p['1'] * 600 / 1000, jsconst(t, 'R1_KJ'))
    check('C1', 'slide 4: 1 kWh (MJ), page 3.6', 1000 * 3600 / 1e6, 3.6)
    check('C1', 'slide 4: 36 W for 8 h (kWh), page 0.288', p['s'] * 8 / 1000, 0.288)
    check('C1', 'slide 4: plot end 18 W × 10 min (kJ)', 18 * 60 * 10 / 1000, 10.8)
    w = ladder_hand(18, lab['R1'], lab['R2'], lab['R3'], lab['R4'])
    wv = {'s': 18, '1': w['1'] * lab['R1'], '2': w['vA'], '3': w['vA'] - w['vB'], '4': w['vB']}
    for k, want in (('s', 4.5), ('1', 4.5), ('2', 3), ('3', 1.5), ('4', 1.5)):
        check('C1', 'worked 18 V: i_%s (A), page %g A' % (k, want), w[k], want)
    for k, want in (('1', 9), ('2', 9), ('3', 6), ('4', 3)):
        check('C1', 'worked 18 V: v_R%s (V), page %g V' % (k, want), wv[k], want)
    for k, want in (('s', 81), ('1', 40.5), ('2', 27), ('3', 9), ('4', 4.5)):
        check('C1', 'worked 18 V: p_%s (W), page %g W' % (k, want), wv[k] * w[k], want)
    check('C1', 'worked: balance 40.5 + 27 + 9 + 4.5 = 81 (W)', sum(wv[k] * w[k] for k in '1234'), 81)
    check('C1', 'worked: power ratio 81 / 36 = 1.5²', 81 / 36, 1.5 ** 2)
    check('C1', 'worked: 1 h (kWh), page 0.081', 81 * 1 / 1000, 0.081)
    check('C1', 'worked: 1 h (kJ), page 291.6', 81 * 3600 / 1000, 291.6)
    check('C1', 'exit 1: 0.6 C / 0.2 s (A)', 0.6 / 0.2, float(exit_ans(b, '0.6 C passes')))
    ROWS.append(('C1', 'exit 2: electrons drift right, arrow left', 0, 0, exit_ans(b, 'drift to the right') == 'left'))
    check('C1', 'exit 3 (v2.1.0, PPR-C1-005): 30 W × 300 s (kJ)', 30 * 300 / 1000, float(exit_ans(b, 'heater absorbs 30 W')))
    check('C1', 'exit 4 (v2.1.0, PPR-C1-005): 50 − 20 − 15 − 10 (W)', 50 - 20 - 15 - 10, float(exit_ans(b, 'delivers 50 W')))
    e1 = ladder_hand(24, lab['R1'], lab['R2'], lab['R3'], lab['R4'])
    check('C1', 'experiment 1: 24 V delivers (W), page 144', 24 * e1['s'], 144)
    e2 = ladder_hand(12, 10, lab['R2'], lab['R3'], lab['R4'])
    check('C1', 'experiment 2: R1 = 10 Ω, R1 absorbs (W), page 10', e2['1'] ** 2 * 10, 10)
    check('C1', 'experiment 2: R1 = 10 Ω, source delivers (W), page 12', 12 * e2['s'], 12)
    e4 = ladder_hand(9, 1, 4, 2, 2)
    check('C1', 'experiment 4: v_R2 (V), page 6', e4['vA'], 6)
    check('C1', 'experiment 4: i_2 (A), page 1.5', e4['2'], 1.5)
    check('C1', 'experiment 4: p_R2 (W), page 9', e4['vA'] * e4['2'], 9)
    check('C1', 'experiment 4: 2 min (J), page 1080', e4['vA'] * e4['2'] * 120, 1080)
    ROWS.append(('C1', 'experiment 3: current into R1 = current out (one series path)', e2['1'], e2['s'], e2['1'] == e2['s']))
    js = js_kit('solveLadder({V:18,R1:2,R2:3,R3:4,R4:2})')
    for k in ('s', '1', '2', '3', '4'):
        check('C1', 'circuit core vs hand at 18 V: i_%s (A)' % k, js['i'][k], w[k])


def c2():
    """C2 v2.0.0: wavelengths and the λ/10 rule, the lecture circuit with R4 open, R2 shorted and the switch open, exit
    ticket and Experiments, by hand (series and parallel reduction) and against the circuit core's SW, SHORT and OPEN."""
    t, b = src('C2'), body('C2')
    check('C2', 'c as drawn (m/s)', jsconst(t, 'C_LIGHT'), SPEED_OF_LIGHT)
    lam = lambda f: SPEED_OF_LIGHT / f
    sig3 = lambda x: float('%.3g' % x)
    for f, want in ((60, 5000e3), (1e6, 300), (1e9, 0.3), (50e6, 6)):
        ROWS.append(('C2', 'slide 2: λ at %g Hz to 3 figures = %g m (exact %.6g m)' % (f, want, lam(f)), sig3(lam(f)), want, sig3(lam(f)) == want))
    ROWS.append(('C2', 'slide 2: λ/10 at 1 GHz to 3 figures (m), page 3 cm', sig3(lam(1e9) / 10), 0.03, sig3(lam(1e9) / 10) == 0.03))
    check('C2', 'slide 2: 10 cm board lumped below c / (10 · 0.1 m) (Hz), page about 300 MHz', SPEED_OF_LIGHT / (10 * 0.1), 299792458)
    ROWS.append(('C2', 'slide 2: 10 cm board at 60 Hz is lumped', 0.1, lam(60) / 10, 0.1 < lam(60) / 10))
    ROWS.append(('C2', 'slide 2: 10 cm board at 1 GHz is not lumped', 0.1, lam(1e9) / 10, not 0.1 < lam(1e9) / 10))
    vs, r1, r2, r3, r4 = 12, 2, 3, 4, 2
    h = ladder_hand(vs, r1, r2, r3, r4)
    for k, want in (('s', 3), ('2', 2), ('3', 1)):
        check('C2', 'normal: i_%s (A), page %g' % (k, want), h[k], want)
    io = vs / (r1 + r2)                               # A: R4 open, or S open: R1 and R2 in series
    check('C2', 'R4 open: 12 / (2 + 3) (A), page 2.4', io, 2.4)
    check('C2', 'R4 open: node A = 2.4 · 3 (V), page 7.2', io * r2, 7.2)
    check('C2', 'R4 open: voltage across the open = node A (no drop in R3) (V)', io * r2 - 0 * r3, 7.2)
    ish = vs / r1                                     # A: R2 shorted, node A at 0 V
    check('C2', 'R2 short: 12 / 2 (A), page 6', ish, 6)
    check('C2', 'R2 short: R1 absorbs 6² · 2 (W), page 72', ish ** 2 * r1, 72)
    check('C2', 'R2 short: 72 W is 4 × the normal 18 W', ish ** 2 * r1 / (h['1'] ** 2 * r1), 4)
    check('C2', 'worked: R1 + R2 (Ω), page 5', r1 + r2, 5)
    check('C2', 'worked: v_R1 (V), page 4.8', io * r1, 4.8)
    check('C2', 'worked: v_R2 (V), page 7.2', io * r2, 7.2)
    check('C2', 'worked: across S = 7.2 − 0 (V)', io * r2, 7.2)
    check('C2', 'worked: p_R1 (W), page 11.52', io ** 2 * r1, 11.52)
    check('C2', 'worked: p_R2 (W), page 17.28', io ** 2 * r2, 17.28)
    check('C2', 'worked: source 12 · 2.4 (W), page 28.8', vs * io, 28.8)
    check('C2', 'worked: balance 11.52 + 17.28 = 28.8 (W)', io ** 2 * (r1 + r2), vs * io)
    i18 = 18 / (r1 + r2)
    check('C2', 'experiment 4 (18 V, S open): source current (A), page 3.6', i18, 3.6)
    check('C2', 'experiment 4: across S (V), page 10.8', i18 * r2, 10.8)
    check('C2', 'experiment 4: source power (W), page 64.8', 18 * i18, 64.8)
    check('C2', 'exit 1: λ at 50 MHz (m), page answer 6 (2 %)', lam(50e6), float(exit_ans(b, '50 MHz')))
    ROWS.append(('C2', 'exit 2: an open always has zero current: true', 0, 0, exit_ans(b, 'zero current through it') == 'true'))
    check('C2', 'exit 3: R2 shorted, source current (A)', ish, float(exit_ans(b, 'short is put across R2')))
    ROWS.append(('C2', 'exit 4: 10 cm board at 1 GHz: no', 0, 0, exit_ans(b, '10 cm board lumped at 1 GHz') == 'no'))
    net = lambda sw, sh, op: ("(function(){const e=[{id:'s',type:'V',a:'1',b:GROUND,value:%s},{id:'1',type:'R',a:'1',b:'A',value:2},"
        "{id:'2',type:'R',a:'A',b:GROUND,value:3},{id:'S',type:'SW',a:'A',b:'C',closed:%s},{id:'3',type:'R',a:'C',b:'B',value:4}];"
        "%s%s const r=solveDC({elements:e});return {is:-r.i('s'),vA:r.V('A'),vS:r.v('S'),v4:r.v('4'),p1:r.p('1')};})()")
    def core(v, sw, sh, op):
        return js_kit(net(sw, sh, op) % (v, 'true' if sw else 'false',
            "e.push({id:'4',type:'OPEN',a:'B',b:GROUND});" if op else "e.push({id:'4',type:'R',a:'B',b:GROUND,value:2});",
            "e.push({id:'sh',type:'SHORT',a:'A',b:GROUND});" if sh else ''))
    c = core(12, True, False, True)
    check('C2', 'core: R4 open, source current (A)', c['is'], io)
    check('C2', 'core: R4 open, voltage across the open (V)', c['v4'], 7.2)
    c = core(12, True, True, False)
    check('C2', 'core: R2 shorted, source current (A)', c['is'], ish)
    check('C2', 'core: R2 shorted, p_R1 (W)', c['p1'], 72)
    c = core(12, False, False, False)
    check('C2', 'core: S open, source current (A)', c['is'], io)
    check('C2', 'core: S open, across S (V)', c['vS'], 7.2)
    c = core(18, False, False, False)
    check('C2', 'core: S open at 18 V, across S (V)', c['vS'], 10.8)




def c4():
    """C4 v2.0.0: the passive sign convention, the power balance on the lecture circuit, the battery in R4's place (2 V, 8 V,
    the 7.2 V changeover, the worked 15 V), Your turn, the exit ticket and the Experiments, by hand (series and parallel
    reduction; node A by one KCL equation) and against the circuit core with the battery as a V element.
    Source power is stated as delivered (Doug, 25 Dec 2026): a delivering source's power is recomputed in the generator
    view, v times the current leaving its + terminal, and the balance as power delivered = power absorbed."""
    t, b = src('C4'), body('C4')
    shown = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    vs, r1, r2, r3, r4 = 12, 2, 3, 4, 2
    h = ladder_hand(vs, r1, r2, r3, r4)
    pw = {'s': -vs * h['s'], '1': h['1'] ** 2 * r1, '2': h['2'] ** 2 * r2, '3': h['3'] ** 2 * r3, '4': h['4'] ** 2 * r4}
    for k in ('s', '1', '2', '3', '4'):
        check('C4', 'normal: p_%s absorbed (W), page %g' % (k, shown['normal']['p'][k]), pw[k], shown['normal']['p'][k])
    p_del = vs * h['s']                              # W: 3 A leaves the source's + terminal (generator view)
    p_abs = sum(h[k] ** 2 * r for k, r in (('1', r1), ('2', r2), ('3', r3), ('4', r4)))
    check('C4', 'normal: source delivers v·i = 12 · 3 (W), page %g' % shown['normal']['del'], p_del, shown['normal']['del'])
    check('C4', 'normal: resistors absorb Σ i²R (W), page %g' % shown['normal']['abs'], p_abs, shown['normal']['abs'])
    check0('C4', 'normal: delivered − absorbed (W)', p_del - p_abs, 0)
    m = re.search(r'delivered ([0-9.]+) W = absorbed ([0-9.]+) \+ ([0-9.]+) \+ ([0-9.]+) \+ ([0-9.]+) = ([0-9.]+) W', b)
    check('C4', 'slide 2 bars: delivered as written (W)', p_del, float(m.group(1)))
    for k, g in (('1', 2), ('2', 3), ('3', 4), ('4', 5)):
        check('C4', 'slide 2 bars: R%s absorbed as written (W)' % k, pw[k], float(m.group(g)))
    check('C4', 'slide 2 bars: absorbed total as written (W)', p_abs, float(m.group(6)))
    check('C4', 'slide 2 pill: source delivers (W)', p_del, float(re.search(r'>([0-9.]+) W delivered</text>', b).group(1)))
    check('C4', 'normal: source as if absorbing, +12·3 counted twice in error (W), page 72', 36 + 18 + 12 + 4 + 2, shown['normal']['wrong'])
    for k, key in (('s', 'is'), ('2', 'i2'), ('3', 'i3')):
        check('C4', 'normal: %s (A)' % key, h[k], shown['normal'][key])
    check('C4', 'normal: v_R1 (V)', h['1'] * r1, shown['normal']['v1'])
    check('C4', 'slide 2 reversed R2 arrow: p = −v·i = −(6)(−2) (W)', -shown['rev2']['v2'] * shown['rev2']['i2'], shown['rev2']['p'])
    check('C4', 'slide 2 reversed R2 arrow: same as i2²R2 (W)', h['2'] ** 2 * r2, shown['rev2']['p'])

    def bat(v, vb):
        """Hand solution with a battery vb (V, + at the top) in R4's place: KCL at node A, (v − vA)/R1 = vA/R2 + (vA − vb)/R3."""
        va = (v / r1 + vb / r3) / (1 / r1 + 1 / r2 + 1 / r3)
        i_s, i2, i3 = (v - va) / r1, va / r2, (va - vb) / r3
        return {'vA': va, 'is': i_s, 'i2': i2, 'i3': i3, 'pB': vb * i3,
                'p': {'s': -v * i_s, '1': i_s ** 2 * r1, '2': va * i2, '3': (va - vb) * i3, '4': vb * i3}}
    va_coef = {k: float(x) for k, x in re.findall(r'(\w+): (-?[0-9.]+)', re.search(r'const VA_BAT = \{([^}]*)\}', t).group(1))}
    for v, vb in ((12, 2), (12, 8), (11, 4), (12, 15), (20, 0), (0, 20)):
        check('C4', 'node A formula (6Vs + 3VB)/13 at %g V, %g V (V)' % (v, vb), (va_coef['s'] * v + va_coef['b'] * vb) / va_coef['d'], bat(v, vb)['vA'])
    b2 = bat(12, 2)
    for key in ('is', 'i2', 'i3', 'pB'):
        check('C4', 'slide 4 2 V battery: %s, page %g' % (key, shown['bat2'][key]), b2[key], shown['bat2'][key])
    b8 = bat(12, 8)
    check('C4', 'slide 4 8 V battery: vA = 96/13 (V)', b8['vA'], shown['bat8']['vA'])
    for key, dp in (('is', 2), ('i2', 2), ('i3', 3)):
        check('C4', 'slide 4 8 V battery: %s to %d dp, page %g' % (key, dp, shown['bat8'][key]), round(b8[key], dp), shown['bat8'][key])
    check('C4', 'slide 4 8 V battery: (8)(0.154) as written multiplies out to 2 dp (W)', round(8 * float(re.search(r'It delivers \(8\)\(([0-9.]+)\)', b).group(1)), 2), float(re.search(r'It delivers \(8\)\([0-9.]+\) = <b>([0-9.]+) W', b).group(1)))
    check('C4', 'slide 4 8 V battery delivers 8 · (−i3) to 2 dp (W), page %g' % shown['bat8']['delB'], round(8 * -b8['i3'], 2), shown['bat8']['delB'])
    check('C4', 'slide 4 8 V battery pill: delivered (W)', round(8 * -b8['i3'], 2), float(re.search(r'>([0-9.]+) W delivered</text>', b[b.index('id="slide-4"'):]).group(1)))
    check0('C4', 'slide 4 8 V battery: delivered − absorbed, source and battery against R1 to R3 (W)', 12 * b8['is'] + 8 * -b8['i3'] - (b8['p']['1'] + b8['p']['2'] + b8['p']['3']), 0)
    vc = vs * r2 / (r1 + r2)                         # V: with no branch current node A is the R1–R2 divider
    check('C4', 'changeover battery = 12 · 3 / (2 + 3) (V), page %g' % shown['change']['VB'], vc, shown['change']['VB'])
    check0('C4', 'changeover: i3 at 7.2 V (A)', bat(12, vc)['i3'], 0)
    w, W = bat(12, 15), shown['worked']
    for key in ('is', 'i2', 'i3'):
        check('C4', 'worked 15 V: %s (A), page %g' % (key, W[key]), w[key], W[key])
    check('C4', 'worked 15 V: v_R1 (V)', w['is'] * r1, W['v1'])
    check('C4', 'worked 15 V: v_R2 (V)', w['vA'], W['v2'])
    check('C4', 'worked 15 V: v_R3 (V)', w['vA'] - 15, W['v3'])
    for k in ('1', '2', '3'):
        check('C4', 'worked 15 V: p_%s absorbed (W), page %g' % (k, W['p'][k]), w['p'][k], W['p'][k])
    wd = {'s': 12 * w['is'], '4': 15 * -w['i3']}    # W: current leaving each source's + terminal times its voltage
    for k, name in (('s', 'source'), ('4', 'battery')):
        check('C4', 'worked 15 V: %s delivers (W), page %g' % (name, W['del'][k]), wd[k], W['del'][k])
    wabs = w['p']['1'] + w['p']['2'] + w['p']['3']
    check('C4', 'worked 15 V: delivered 18 + 22.5 (W), page %g' % W['total'], wd['s'] + wd['4'], W['total'])
    check('C4', 'worked 15 V: absorbed 4.5 + 27 + 9 (W), page %g' % W['total'], wabs, W['total'])
    check0('C4', 'worked 15 V: delivered − absorbed (W)', wd['s'] + wd['4'] - wabs, 0)
    m = re.search(r'it delivers \(12\)\(1\.5\) = <b>([0-9.]+) W</b>.*?it delivers \(15\)\(1\.5\) = <b>([0-9.]+) W</b>.*?Delivered ([0-9.]+) \+ ([0-9.]+) = <b>([0-9.]+) W</b> = absorbed ([0-9.]+) \+ ([0-9.]+) \+ ([0-9.]+)', b, re.S)
    for g, want, what in ((1, wd['s'], 'source'), (2, wd['4'], 'battery'), (3, wd['s'], 'sum: source'), (4, wd['4'], 'sum: battery'), (5, wd['s'] + wd['4'], 'total'),
                          (6, w['p']['1'], 'R1'), (7, w['p']['2'], 'R2'), (8, w['p']['3'], 'R3')):
        check('C4', 'worked 15 V as written: %s (W)' % what, want, float(m.group(g)))
    m = re.search(r'The 12 V source delivers ([0-9.]+) W and the battery ([0-9.]+) W: ([0-9.]+) W delivered\. R1, R2 and R3 absorb ([0-9.]+) \+ ([0-9.]+) \+ ([0-9.]+) = ([0-9.]+) W', b)
    for g, want, what in ((1, wd['s'], 'source'), (2, wd['4'], 'battery'), (3, wd['s'] + wd['4'], 'delivered'), (4, w['p']['1'], 'R1'), (5, w['p']['2'], 'R2'), (6, w['p']['3'], 'R3'), (7, wabs, 'absorbed')):
        check('C4', 'Experiment 3 as written: %s (W)' % what, want, float(m.group(g)))
    y, Y = bat(11, 4), shown['exp4']
    check('C4', 'Your turn 11 V, 4 V: vA (V)', y['vA'], Y['vA'])
    check('C4', 'Your turn: i3 (A)', y['i3'], Y['i3'])
    check('C4', 'Your turn: battery absorbs (W)', y['pB'], Y['pB'])
    check('C4', 'exit 1: arrow leaves +, p = −(4)(2) (W)', -shown['exit']['v'] * shown['exit']['i'], float(exit_ans(b, 'leaving the + terminal')))
    ROWS.append(('C4', 'exit 2: power delivered = power absorbed: true', p_del, p_abs, abs(p_del - p_abs) < 1e-9 and exit_ans(b, 'In any circuit, the total power delivered equals the total power absorbed. <select') == 'true'))
    ROWS.append(('C4', 'exit 3: a source can absorb (8 V battery, 2 V source): yes', b8['pB'], 0, exit_ans(b, 'Can a source absorb power? <select') == 'yes' and bat(2, 20)['p']['s'] > 0))
    check('C4', 'exit 4: 2 V battery absorbs (W)', b2['pB'], float(exit_ans(b, 'replaced by a 2 V battery')))
    for v, vb, key, want in ((12, 2, 'pB', 2), (12, 7.2, 'i3', 0), (12, 15, 'is', 1.5), (11, 4, 'pB', 2)):
        check0('C4', 'Experiments: %g V, %g V battery: %s, page %g' % (v, vb, key, want), bat(v, vb)[key], want)
    net = ("(function(){const r=solveDC({elements:[{id:'s',type:'V',a:'1',b:GROUND,value:%s},{id:'1',type:'R',a:'1',b:'A',value:2},"
           "{id:'2',type:'R',a:'A',b:GROUND,value:3},{id:'3',type:'R',a:'A',b:'B',value:4},{id:'4',type:'V',a:'B',b:GROUND,value:%s}]});"
           "return {is:-r.i('s'),vA:r.V('A'),i3:r.i('4'),p4:r.p('4'),ps:r.p('s')};})()")
    for v, vb in ((12, 2), (12, 8), (12, 7.2), (12, 15), (11, 4)):
        c, hb = js_kit(net % (v, vb)), bat(v, vb)
        check('C4', 'core %g V, %g V: source current (A)' % (v, vb), c['is'], hb['is'])
        check('C4', 'core %g V, %g V: node A (V)' % (v, vb), c['vA'], hb['vA'])
        check0('C4', 'core %g V, %g V: battery current i3 (A)' % (v, vb), round(c['i3'], 9), round(hb['i3'], 9))


def deg(z):
    """Angle of z in degrees."""
    return math.degrees(cmath.phase(z))








def c6_impedance():
    """C7 Impedance and Admittance v2.1.0 (Week 2, C7_Impedance/; C6 until the D2 renumber of 29 Dec 2026): the lecture circuit's Z3, Y3, the G ≠ 1/R trap, the
    series and parallel reduction to Z_in, I1 and V_s, the DC check, slide 4's coil and capacitor currents, the worked
    example, the exit ticket and the experiments, by hand with Python complex numbers. Each value written in the lecture's
    SHOWN constant is compared at the decimals the page prints (half a unit of its last digit)."""
    lec = 'C7_Impedance'
    t, b = src(lec), body(lec)
    node = lambda name, pat: json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(pat, t, re.S).group(1) + '))']))
    S = node('SHOWN', r'const SHOWN = (\{.*?\n\});')
    K = node('CIRCUIT', r'const CIRCUIT = (\{[^}]*\});')
    cap = jsconst(t, 'C_S4')

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))
    r1, r2, r3, w, l, va = 2.0, 3.0, 4.0, 1000.0, 3e-3, 15.0         # Ω, Ω, Ω, rad/s, H, V: the briefing's circuit
    for k, v in (('R1', r1), ('R2', r2), ('R3', r3), ('W', w), ('L', l), ('VA', va)):
        at('circuit constant %s' % k, v, K[k], 9)
    z3 = r3 + 1j * w * l
    at('Z3 real (Ω)', z3.real, S['z3']['re'], 9); at('Z3 imaginary (Ω)', z3.imag, S['z3']['im'], 9)
    at('|Z3| (Ω)', abs(z3), S['z3']['mag'], 9); at('∠Z3 (°)', deg(z3), S['z3']['deg'], 2)
    i3 = va / z3
    at('|I3| at 15∠0° V (A)', abs(i3), S['i3']['mag'], 9); at('∠I3 (°)', deg(i3), S['i3']['deg'], 2)
    y3 = (z3.real - 1j * z3.imag) / abs(z3) ** 2                    # conjugate over |Z|², not 1/z3
    at('Y3 real (S)', y3.real, S['y3']['re'], 9); at('Y3 imaginary (S)', y3.imag, S['y3']['im'], 9)
    at('|Y3| (S)', abs(y3), S['y3']['mag'], 9); at('∠Y3 (°)', deg(y3), S['y3']['deg'], 2)
    at('G3 = R/(R² + X²) (mS)', r3 / (r3 ** 2 + z3.imag ** 2) * 1e3, S['mS']['g3'], 9)
    at('the trap 1/R3 (mS)', 1e3 / r3, S['mS']['invR3'], 9)
    at('Y2 = 1/R2 (mS)', 1e3 / r2, S['mS']['y2'], 0)
    ya = 1 / r2 + y3
    at('Y_A real (S)', ya.real, S['yA']['re'], 3); at('Y_A imaginary (S)', ya.imag, S['yA']['im'], 3)
    za = r2 * z3 / (r2 + z3)                                         # product over sum, a second route to 1/Y_A
    at('Z_A real, Z2 Z3/(Z2 + Z3) (Ω)', za.real, S['zA']['re'], 3); at('Z_A imaginary (Ω)', za.imag, S['zA']['im'], 3)
    at('Z_A against 1/Y_A (Ω)', abs(za - 1 / ya), 0, 9)
    zin = r1 + za
    at('Z_in real (Ω)', zin.real, S['zin']['re'], 3); at('Z_in imaginary (Ω)', zin.imag, S['zin']['im'], 3)
    at('|Z_in| (Ω)', abs(zin), S['zin']['mag'], 2); at('∠Z_in (°)', deg(zin), S['zin']['deg'], 2)
    i1 = va * ya
    at('I1 = V_A Y_A real (A)', i1.real, S['i1']['re'], 2); at('I1 imaginary (A)', i1.imag, S['i1']['im'], 2)
    at('|I1| (A)', abs(i1), S['i1']['mag'], 2); at('∠I1 (°)', deg(i1), S['i1']['deg'], 2)
    at('KCL at A: I1 = V_A/R2 + V_A/Z3 (A)', abs(i1 - (va / r2 + va / z3)), 0, 9)
    vs = zin * i1
    at('|V_s| = |Z_in I1| (V)', abs(vs), S['vs']['mag'], 1); at('∠V_s (°)', deg(vs), S['vs']['deg'], 2)
    at('KVL: V_s = R1 I1 + V_A (V)', abs(vs - (r1 * i1 + va)), 0, 9)
    at('DC: 2 + 3 ∥ 4 (Ω)', r1 + r2 * r3 / (r2 + r3), S['zdc'], 2)
    at('capacitor constant (F), page 333.3 µF', cap, 333.3e-6, 12)
    at('slide 4: |I3| at DC, coil a short (A)', va / r3, S['s4']['idc'], 9)
    zc = r3 - 1j / (w * cap)
    at('slide 4: |I3| with C at 1000 rad/s (A)', abs(va / zc), S['s4']['i1000'], 2)
    at('slide 4: |I3| with the coil at 1000 rad/s (A)', abs(va / z3), S['s4']['i1000'], 2)
    at('slide 4: angle between the two currents (°)', deg(va / zc) - deg(va / z3), S['s4']['apart'], 1)
    at('slide 4: |I3| with C as ω → ∞, ω = 1e9 (A)', abs(va / (r3 - 1j / (1e9 * cap))), S['s4']['ihigh'], 6)
    W = S['worked']
    z1, z2, v = 12 + 16j, -25j, 100.0                               # Ω, Ω, V: the worked example as narrated
    at('worked Z1 real (Ω)', z1.real, W['z1']['re'], 9); at('worked Z1 imaginary (Ω)', z1.imag, W['z1']['im'], 9)
    at('worked |Z1| (Ω)', abs(z1), W['z1']['mag'], 9); at('worked ∠Z1 (°)', deg(z1), W['z1']['deg'], 2)
    at('worked Z2 imaginary (Ω)', z2.imag, W['z2']['im'], 9)
    y1, y2 = z1.conjugate() / abs(z1) ** 2, z2.conjugate() / abs(z2) ** 2
    at('worked Y1 real (mS)', y1.real * 1e3, W['y1']['re'], 9); at('worked Y1 imaginary (mS)', y1.imag * 1e3, W['y1']['im'], 9)
    at('worked Y2 imaginary (mS)', y2.imag * 1e3, W['y2']['im'], 9)
    y = y1 + y2
    at('worked Y (mS)', y.real * 1e3, W['y'], 9); at('worked B cancels (mS)', y.imag * 1e3, 0, 9)
    at('worked Z = 1/Y (Ω)', 1 / y.real, W['z'], 1); at('worked wrong 1/R (mS)', 1e3 / 12, W['g1wrong'], 1)
    for key, cur in (('i1', v / z1), ('i2', v / z2), ('i', v * y)):
        at('worked |%s| (A)' % key, abs(cur), W[key]['mag'], 9); at('worked ∠%s (°)' % key, deg(cur), W[key]['deg'], 2)
    at('worked peaks 5 + 4 (A)', abs(v / z1) + abs(v / z2), W['peaks'], 9)
    at('worked KCL I1 + I2 = I (A)', abs(v / z1 + v / z2 - v * y), 0, 9)
    E = S['exit']
    for q, got, anchor in (('q1', deg(6 - 8j), 'What is θ'), ('q2', 1e3 / abs(6 - 8j), 'what is |Y|'),
                           ('q3', (1 / (3 + 4j)).real * 1e3, 'What is G'), ('q4', abs((5 + 12j) + (7 - 12j)), 'in series: what is |Z|')):   # v2.1.0 PPR-C6-008
        at('exit %s, SHOWN' % q, got, E[q], 2)
        at('exit %s, markup data-ans' % q, got, float(exit_ans(b, anchor)), 2)
    X = S['exp']
    at('experiment 1: G of 40 + j30 (mS)', (1 / (40 + 30j)).real * 1e3, X['g1'], 9)
    at('experiment 1: with X1 = 0, 1/40 (mS)', 1e3 / 40, X['g1x0'], 9)
    at('experiment 2: |j50 ∥ −j40| (Ω)', abs(1 / (1 / 50j + 1 / -40j)), X['par'], 9)
    at('experiment 3: |(12 + j16) ∥ −j25| (Ω)', abs(1 / (1 / (12 + 16j) + 1 / -25j)), X['pair'], 1)
    at('experiment 4: |(10 + j20) + (10 − j20)| (Ω)', abs((10 + 20j) + (10 - 20j)), X['ser'], 9)
    at('experiment 4: |10 + j20| (Ω)', abs(10 + 20j), X['ser1'], 1)


def ladder_hand(vs, r1, r2, r3, r4):
    """The C3a circuit by series and parallel reduction: source current, node voltages and branch currents."""
    r34 = r3 + r4                                   # Ω, R3 in series with R4
    rp = r2 * r34 / (r2 + r34)                      # Ω, R2 in parallel with R3 + R4
    i1 = vs / (r1 + rp)                             # A, source and R1
    va = i1 * rp                                    # V, node A
    i2, i3 = va / r2, va / r34                      # A, current divider
    return {'s': i1, '1': i1, '2': i2, '3': i3, '4': i3, 'vA': va, 'vB': i3 * r4}


def jsconst(text, name):
    """Numeric value of `const NAME = x;` in a lecture script."""
    m = re.search(r'const ' + name + r' = (-?[0-9.]+(?:e-?[0-9]+)?);', text)
    if not m:
        raise SystemExit('constant %s not found' % name)
    return float(m.group(1))


def jsobj(text, name):
    """Numbers of `const NAME = { k: x, ... }` in a lecture script."""
    return {k: float(x) for k, x in re.findall(r"(\w+): (-?[0-9.]+)", re.search(r'const ' + name + r' = \{([^}]*)\}', text).group(1))}


def c3a():
    """C3a v3.3.0: currents, every node's KCL, n − 1, slide 4 sign and surface, slide 1 and its what-if, exit and Experiments."""
    t = src('C3a')
    lab = jsobj(t, 'LAB_DEF')
    h = ladder_hand(lab['V'], lab['R1'], lab['R2'], lab['R3'], lab['R4'])
    i0 = jsobj(t, 'I0')
    for k, want in (('s', 3), ('1', 3), ('2', 2), ('3', 1), ('4', 1)):
        check('C3a', 'hand: i_%s (A), page %g A' % (k, want), h[k], want)
        check('C3a', 'hand vs the drawn I0: i_%s (A)' % k, h[k], i0[k])
    v0 = jsobj(t, 'V0')
    check('C3a', 'hand: node A = 6 V (drawn V0)', h['vA'], v0['A'])
    check('C3a', 'hand: node B = 2 V (drawn V0)', h['vB'], v0['B'])
    js = js_kit('solveLadder({V:12,R1:2,R2:3,R3:4,R4:2})')
    for k in ('s', '1', '2', '3', '4'):
        check('C3a', 'circuit core vs hand: i_%s (A)' % k, js['i'][k], h[k])
    check('C3a', 'circuit core vs hand: v_A (V)', js['V']['A'], h['vA'])
    check('C3a', 'circuit core vs hand: v_B (V)', js['V']['B'], h['vB'])
    I = h
    check('C3a', 'slide 2: i1 = i2 + i3, 3 = 2 + 1 (A)', I['2'] + I['3'], I['1'])
    hand_kcl = {'1': I['s'] - I['1'], 'A': I['1'] - I['2'] - I['3'], 'B': I['3'] - I['4'], 'R': I['2'] + I['4'] - I['s']}
    for n, v in hand_kcl.items():
        check0('C3a', 'slide 3 KCL at node %s (entering +) = 0' % n, v, 0.0)
    check('C3a', 'slide 3 node A: i3 = 3 − 2 (A)', I['1'] - I['2'], 1)
    check('C3a', 'slide 3 node B: i4 = i3 (A)', I['3'], 1)
    check0('C3a', 'slide 3: the four equations add to 0 = 0', sum(hand_kcl.values()), 0.0)
    check('C3a', 'slide 3: n − 1 = 4 − 1 independent equations', 4 - 1, 3)
    check('C3a', 'slide 4: i2 drawn up = 1 − 3 (A)', I['3'] - I['1'], -2)
    check0('C3a', 'slide 4: surface {A, B}: i1 − i2 − i4 = 3 − 2 − 1', I['1'] - I['2'] - I['4'], 0.0)
    check0('C3a', 'slide 4: (i1 − i2 − i3) + (i3 − i4) = i1 − i2 − i4', (I['1'] - I['2'] - I['3']) + (I['3'] - I['4']) - (I['1'] - I['2'] - I['4']), 0.0)
    check0('C3a', 'Experiment 4: surface {A, B, ref}: i1 − i_s', I['1'] - I['s'], 0.0)
    s1 = [float(x) for x in re.search(r'const S1_I = \[([^\]]*)\]', t).group(1).split(',')]
    check0('C3a', 'slide 1: 3 + 2 − 4 − 1 = 0 (A)', s1[0] + s1[1] - s1[2] - s1[3], 0.0)
    # slide 1 what-if: 1 A extra for 1 µs on a 1 cm sphere
    i3w = jsconst(t, 'WI_I3')
    check('C3a', 'what-if: 3 + 2 − 3 − 1 = 1 A extra', s1[0] + s1[1] - i3w - s1[3], jsconst(t, 'WI_I'))
    eps0 = 8.8541878128e-12                                    # F/m, CODATA 2018
    r = jsconst(t, 'WI_R_SPHERE')
    c_node = 4 * math.pi * eps0 * r
    check('C3a', 'what-if: C = 4π ε0 (1 cm) ≈ 1.11 pF (2 dp)', round(c_node * 1e12, 2), 1.11)
    q = jsconst(t, 'WI_I') * jsconst(t, 'WI_T')
    check('C3a', 'what-if: q = 1 A × 1 µs (C)', q, 1e-6)
    check('C3a', 'what-if: v = q/C ≈ 0.90 MV (2 dp)', round(q / c_node / 1e6, 2), 0.90)
    check('C3a', 'what-if: the page\'s ε0 8.854e-12 gives the same 0.90 MV', round(q / (4 * math.pi * jsconst(t, 'EPS0') * r) / 1e6, 2), 0.90)
    check('C3a', 'what-if shown at 1 sig. fig.: C ≈ 1 pF', float('%.0e' % c_node) * 1e12, 1)
    check('C3a', 'what-if shown at 1 sig. fig.: v = 1 µC / 1 pF ≈ 1 MV', q / 1e-12 / 1e6, 1)
    # Your turn (v3.5.0): KCL alone from the meter readings, checked against the hand solution of the stated circuit
    yt = jsobj(t, 'YT')
    hy = ladder_hand(yt['V'], yt['R1'], yt['R2'], yt['R3'], yt['R4'])
    check('C3a', 'Your turn: given i2 (A)', hy['2'], 1.5)
    check('C3a', 'Your turn: given i3 (A)', hy['3'], 0.5)
    for k, want in (('s', 2), ('1', 2), ('4', 0.5)):
        check('C3a', 'Your turn: i_%s by KCL vs hand (A)' % k, {'s': 1.5 + 0.5, '1': 1.5 + 0.5, '4': 0.5}[k], hy[k])
        check('C3a', 'Your turn: i_%s written answer (A)' % k, hy[k], want)
    check0('C3a', 'Your turn: surface {A, B}, entering +: i1 − i2 − i4', hy['1'] - hy['2'] - hy['4'], 0.0)
    check('C3a', 'Your turn: tolerance (A)', jsconst(t, 'YT_TOL'), 0.01)
    # exit ticket
    check('C3a', 'exit 1: 3 + 2 + 6 − 4 = 7 A leaving', 3 + 2 + 6 - 4, 7)
    check('C3a', 'exit 2: 6 nodes give 5', 6 - 1, 5)
    # Experiments
    e1 = ladder_hand(lab['V'], lab['R1'], 6, lab['R3'], lab['R4'])
    for k, want in (('1', 2.4), ('2', 1.2), ('3', 1.2), ('4', 1.2)):
        check('C3a', 'Experiment 1: i_%s with R2 = 6 Ω (A)' % k, e1[k], want)
    e2 = ladder_hand(lab['V'], lab['R1'], lab['R2'], 2, 1)
    check('C3a', 'Experiment 2: R3 + R4 = 3 Ω gives i2 = i3', e2['2'], e2['3'])
    check('C3a', 'Experiment 2: i2 = 1.71 A (2 dp)', round(e2['2'], 2), 1.71)
    check('C3a', 'Experiment 3: i2 flipped = −2 A', -I['2'], -2)
    check('C3a', 'Experiment 3: i4 flipped = −1 A', -I['4'], -1)


def js_kit(expr):
    """Evaluate expr with circuit core 0.2.0 and the ladder module loaded (the solver C3a and C3b v3.5.0 use), in node."""
    code = ("const fs=require('fs'),vm=require('vm');const c={};vm.createContext(c);"
            "for(const f of ['core/v2/circuit_core.js','core/v2/ladder.js'])vm.runInContext(fs.readFileSync(%r+'/'+f,'utf8'),c);"
            "process.stdout.write(JSON.stringify(vm.runInContext(%r,c)));") % (HERE, expr)
    return json.loads(subprocess.check_output(['node', '-e', code]))


def c3b():
    """C3b v3.3.0: element and node voltages, every loop sum, b − n + 1, slide 1 loop, exit ticket and Experiments."""
    t = src('C3b')
    v0 = {k: float(x) for k, x in re.findall(r"(\w+): (-?[0-9.]+)", re.search(r'const V0 = \{([^}]*)\}', t).group(1))}
    lab = {k: float(x) for k, x in re.findall(r"(\w+): (-?[0-9.]+)", re.search(r'const LAB_DEF = \{([^}]*)\}', t).group(1))}
    h = ladder_hand(lab['V'], lab['R1'], lab['R2'], lab['R3'], lab['R4'])
    for name, got, want in (('i1', h['1'], 3), ('i2', h['2'], 2), ('i3', h['3'], 1)):
        check('C3b', 'slide 2 current %s (A)' % name, got, want)
    vr = {1: h['1'] * lab['R1'], 2: h['2'] * lab['R2'], 3: h['3'] * lab['R3'], 4: h['4'] * lab['R4']}
    for k, want in zip((1, 2, 3, 4), (6, 6, 4, 2)):
        check('C3b', 'slide 2 v_R%d = i R (V)' % k, vr[k], want)
    for k, got in (('1', lab['V']), ('A', h['vA']), ('B', h['vB'])):
        check('C3b', 'node voltage v_%s: hand vs the drawn V0 (V)' % k, got, v0[k])
    js = js_kit('solveLadder({V:12,R1:2,R2:3,R3:4,R4:2}).V')
    for k in ('1', 'A', 'B'):
        check('C3b', 'node voltage v_%s: circuit core vs hand (V)' % k, js[k], {'1': 12, 'A': h['vA'], 'B': h['vB']}[k])
    for name, terms in (('loop 1: −12 + 6 + 6', (-lab['V'], vr[1], vr[2])), ('loop 2: −6 + 4 + 2', (-vr[2], vr[3], vr[4])),
                        ('outer: −12 + 6 + 4 + 2', (-lab['V'], vr[1], vr[3], vr[4]))):
        check0('C3b', 'slide 3 KVL %s (V)' % name, sum(terms), 0)
    check('C3b', 'slide 3 independent loops b − n + 1 = 5 − 4 + 1', 5 - 4 + 1, 2)
    check('C3b', 'slide 4 flipped R2: v_R2 = 6 − 12 (V)', vr[1] - lab['V'], -6)
    check('C3b', 'slide 4 v_R3 = v_A − v_B (V)', h['vA'] - h['vB'], 4)
    w1 = [9, -7, 3, -5]
    check0('C3b', 'slide 1 loop −9 + 7 − 3 + 5 (V)', -w1[0] - w1[1] - w1[2] - w1[3], 0)
    lv = [0]
    for dv in w1:
        lv.append(lv[-1] + dv)
    for k, want in enumerate((0, 9, 2, 5, 0)):
        check0('C3b', 'slide 1 potential level %d (V)' % k, lv[k], want)
    e1 = ladder_hand(24, lab['R1'], lab['R2'], lab['R3'], lab['R4'])
    for name, got, want in (('v_R1', e1['1'] * 2, 12), ('v_R2', e1['2'] * 3, 12), ('v_R3', e1['3'] * 4, 8), ('v_R4', e1['4'] * 2, 4),
                            ('v_A', e1['vA'], 12), ('v_B', e1['vB'], 4)):
        check('C3b', 'Experiment 1 at 24 V: %s (V)' % name, got, want)
    e2 = ladder_hand(12, 2, 3, 3, 3)
    for name, got, want in (('v_R3', e2['3'] * 3, 3), ('v_R4', e2['4'] * 3, 3), ('v_R2', e2['2'] * 3, 6)):
        check('C3b', 'Experiment 2 R3 = R4 = 3 Ω: %s (V)' % name, got, want)
    check('C3b', 'Experiment 3 flipped v_R2 (V)', -vr[2], -6)
    check('C3b', 'Experiment 3 flipped v_R3 (V)', -vr[3], -4)
    check0('C3b', 'Experiment 4: +v_R2 − v_R4 − v_R3 (V)', vr[2] - vr[4] - vr[3], 0)
    check('C3b', 'exit 1: 10 + 4 − 3 − 5 (V, a drop)', 10 + 4 - 3 - 5, 6)
    check('C3b', 'exit 2: 9 − 6 + 1', 9 - 6 + 1, 4)
    check('C3b', 'exit 3: top above bottom by (V)', -(-4), 4)
    # Your turn (v3.5.0): KVL from v_R1 and v_R4, against the hand solution of the stated circuit
    yt = jsobj(t, 'YT')
    hy = ladder_hand(yt['V'], yt['R1'], yt['R2'], yt['R3'], yt['R4'])
    vy = {k: hy[str(k)] * yt['R%d' % k] for k in (1, 2, 3, 4)}
    check('C3b', 'Your turn: given v_R1 (V)', vy[1], 8)
    check('C3b', 'Your turn: given v_R4 (V)', vy[4], 3)
    check('C3b', 'Your turn: v_R2 = 18 − 8 vs hand (V)', yt['V'] - 8, vy[2])
    check('C3b', 'Your turn: v_R3 = 10 − 3 vs hand (V)', 10 - 3, vy[3])
    check('C3b', 'Your turn: written answer v_R2 (V)', vy[2], jsobj(t, 'YT_ANS')['2'])
    check('C3b', 'Your turn: written answer v_R3 (V)', vy[3], jsobj(t, 'YT_ANS')['3'])
    check('C3b', 'Your turn: error "added v_R1 to the source" = 18 + 8 (V)', yt['V'] + 8, 26)
    check('C3b', 'Your turn: error "added v_R4 instead of subtracting" = 10 + 3 (V)', vy[2] + vy[4], 13)
    check('C3b', 'Your turn: tolerance (V)', jsconst(t, 'YT_TOL'), 0.05)


def c5_phasors():
    """C5 Complex Algebra and Phasors v2.0.0 (Week 2): every key number by hand with Python complex numbers (cmath)."""
    LEC = 'C5_Phasors'
    ANCHORS = ('magnitude of 3 + j4', '(2∠30°)(3∠15°)', 'phasor of 10 cos(ωt − 20°)', 'magnitude of 6∠0° + 4∠−60°')   # exit questions (v2.1.0 PPR-C5-006: q4)
    pol = lambda m, d: cmath.rect(m, math.radians(d))   # m∠d° as a complex number
    deg = lambda z: math.degrees(cmath.phase(z))         # angle of z in degrees
    chk = lambda what, got, want, d=2: check0(LEC, what, round(got, d), want)   # compare got, rounded as written, with want
    t, b = src(LEC), body(LEC)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    # slide 1: z = 4 + j3
    z = complex(4, 3)
    chk('slide 1: r = |4 + j3|', abs(z), S['z']['r'])
    chk('slide 1: θ = atan2(3, 4) (°)', deg(z), S['z']['deg'])
    chk('slide 1: θ (rad)', cmath.phase(z), S['z']['rad'])

    # slide 2: A = 4 + j3, B = 1 − j2
    A, B, G = complex(*S['alg']['A']), complex(*S['alg']['B']), S['alg']
    chk('slide 2: |A|', abs(A), G['polA'][0]); chk('slide 2: ∠A (°)', deg(A), G['polA'][1])
    chk('slide 2: |B|', abs(B), G['polB'][0]); chk('slide 2: ∠B (°)', deg(B), G['polB'][1])
    for key, val in (('add', A + B), ('sub', A - B), ('mul', A * B), ('div', A / B), ('jA', 1j * A), ('conj', A.conjugate())):
        chk('slide 2: %s real part' % key, val.real, G[key][0]); chk('slide 2: %s imaginary part' % key, val.imag, G[key][1])
    chk('slide 2: |A B|', abs(A * B), G['polMul'][0]); chk('slide 2: ∠A B (°)', deg(A * B), G['polMul'][1])
    chk('slide 2: |A ÷ B|', abs(A / B), G['polDiv'][0]); chk('slide 2: ∠A ÷ B (°)', deg(A / B), G['polDiv'][1], 1)
    chk('slide 2: A A* = |A|²', (A * A.conjugate()).real, G['AconjA'])

    # slide 4: I₁ = I₂ + I₃
    K = S['kcl']
    I2, I3 = pol(*K['I2']), pol(*K['I3'])
    I1 = I2 + I3
    chk('slide 4: I₃ real part (A)', I3.real, K['I3r'][0]); chk('slide 4: I₃ imaginary part (A)', I3.imag, K['I3r'][1])
    chk('slide 4: I₁ real part (A)', I1.real, K['I1r'][0]); chk('slide 4: I₁ imaginary part (A)', I1.imag, K['I1r'][1])
    chk('slide 4: |I₁| (A)', abs(I1), K['I1'][0]); chk('slide 4: ∠I₁ (°)', deg(I1), K['I1'][1])
    chk('slide 4: peaks 5 + 3 (A)', abs(I2) + abs(I3), K['peaks'])
    check(LEC, 'slide 4: i₁(t) = i₂(t) + i₃(t) at 1000 instants (max error, A)', 1 + max(abs(abs(I1) * math.cos(w + cmath.phase(I1)) - 5 * math.cos(w) - 3 * math.cos(w + math.radians(K['I3'][1]))) for w in [k * 2 * math.pi / 1000 for k in range(1000)]), 1)

    # worked example: V = 10∠30° + 5∠−60°, I = V ÷ 5∠45°
    W = S['worked']
    V1, V2 = pol(*W['V1']), pol(*W['V2'])
    V = V1 + V2
    I = V / pol(*W['Z'])
    chk('worked: V₁ real part (V)', V1.real, W['V1r'][0], 3); chk('worked: V₁ imaginary part (V)', V1.imag, W['V1r'][1], 3)
    chk('worked: V₂ real part (V)', V2.real, W['V2r'][0], 3); chk('worked: V₂ imaginary part (V)', V2.imag, W['V2r'][1], 3)
    chk('worked: V real part (V)', V.real, W['Vr'][0], 3); chk('worked: V imaginary part (V)', V.imag, W['Vr'][1], 3)
    chk('worked: |V| (V)', abs(V), W['V'][0]); chk('worked: ∠V (°), exact %.4f' % deg(V), deg(V), W['V'][1])
    chk('worked: |I| (A)', abs(I), W['I'][0]); chk('worked: ∠I (°), exact %.4f' % deg(I), deg(I), W['I'][1])

    # exit ticket: |3 + j4|, ∠(2∠30° × 3∠15°), cos(ωt − 20°) phase, |6∠0° + 4∠−60°| (v2.1.0)
    q = (abs(3 + 4j), deg(pol(2, 30) * pol(3, 15)), -20.0, abs(pol(6, 0) + pol(4, -60)))
    for k, val in enumerate(q):
        name = 'q%d' % (k + 1)
        chk('exit %s (SHOWN)' % name, val, S['exit'][name])
        chk('exit %s (body data-ans)' % name, val, float(exit_ans(b, ANCHORS[k])))

    # experiments: 5∠0° + 5∠180°, 5∠0° + 5∠90°, ∠(5∠0° × 1∠90°), 10∠30° + 5∠−60°
    E = S['exp']
    check0(LEC, 'experiment 1: |5∠0° + 5∠180°|', round(abs(pol(5, 0) + pol(5, 180)), 2), E['e1'])
    e2 = pol(5, 0) + pol(5, 90)
    chk('experiment 2: |sum|', abs(e2), E['e2'][0]); chk('experiment 2: ∠sum (°)', deg(e2), E['e2'][1])
    chk('experiment 3: ∠(A × j) (°)', deg(pol(5, 0) * 1j), E['e3'])
    chk('experiment 4: |V|', abs(V), E['e4'][0]); chk('experiment 4: ∠V (°)', deg(V), E['e4'][1])

    # the page shows these strings
    for s in ('5∠36.87°', '11.18∠3.43°', '2.24∠−41.57°', '7.62', '11.160 + j0.670', '8.660 + j5.000', '2.500 − j4.330'):
        check(LEC, 'page text holds ' + s, 1 if s in b else 0, 1)


def c7_elements():
    """C6 Resistors, Capacitors and Inductors v2.1.0 (Week 2, C6_Elements/; C7 until the D2 renumber of 29 Dec 2026): slide 1's resistor, slide 2's capacitor ramp,
    slide 3's inductor ramp, the worked example (R4 as a 3 mH coil, then a 333.3 µF capacitor), the exit ticket and the
    experiments, by hand (Python complex numbers), never by the lecture's JavaScript. Each value written in the lecture's
    SHOWN constant is compared at the decimals the page prints; the exit answers with the page's data-ans; and each
    hand value, printed the page's way, must appear in the page's text."""
    lec = 'C6_Elements'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(what, text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + what, 1.0, 1.0 if text in b else 0.0, text in b))
    # slide 1: R = 3 Ω (R2 of the lecture circuit) carrying 2 A
    r, i = 3.0, 2.0
    at('slide 1 v = Ri (V)', r * i, S['s1']['V'], 9); at('slide 1 G = 1/R (S)', 1 / r, S['s1']['G'], 3)
    at('slide 1 p = i²R (W)', i * i * r, S['s1']['P'], 9)
    at('slide 1 AC: average of 12 cos² (W)', sum(12 * math.cos(2 * math.pi * k / 1000) ** 2 for k in range(1000)) / 1000, S['s1']['pMean'], 9)
    onpage('6 V', 'so 6 V'); onpage('0.333 ℧', '0.333 ℧'); onpage('12 W', '12 W')
    # slide 2: 1 µF, 0 → 10 V in 1 ms
    c, v, tr = 1e-6, 10.0, 1e-3
    at('slide 2 q = Cv (µC)', c * v * 1e6, S['s2']['q_uC'], 9); at('slide 2 i = C dv/dt (mA)', c * v / tr * 1e3, S['s2']['i_mA'], 9)
    at('slide 2 w = ½Cv² (µJ)', 0.5 * c * v * v * 1e6, S['s2']['w_uJ'], 9)
    onpage('10 µC', '10 µC'); onpage('i = 10 mA', '<i>i</i> = 10 mA'); onpage('50 µJ', '50 µJ')
    # slide 3: 10 mH, 0 → 2 A in 1 ms
    l, i = 10e-3, 2.0
    at('slide 3 ψ = Li (mWb-turns)', l * i * 1e3, S['s3']['psi_mWb'], 9); at('slide 3 v = L di/dt (V)', l * i / tr, S['s3']['v'], 9)
    at('slide 3 w = ½Li² (mJ)', 0.5 * l * i * i * 1e3, S['s3']['w_mJ'], 9)
    onpage('20 mWb-turns', '20 mWb-'); onpage('v = 20 V', '<i>v</i> = 20 V'); onpage('20 mJ', '20 mJ')
    # worked example: R3 = 4 Ω in series with 3 mH at 1000 rad/s, node A at 15∠0° V; R2 = 3 Ω
    W, va, r2, r3, lw = S['worked']['W'], 15.0, 3.0, 4.0, 3e-3
    x = 1000.0 * lw
    at('worked X_L = ωL (Ω)', x, S['worked']['X'], 9)
    z3 = r3 + 1j * x; i3 = va / z3; vr = r3 * i3; vl = 1j * x * i3
    for nm, z, k in (('Z3', z3, 'z3'), ('I3', i3, 'i3'), ('V_R3', vr, 'vr3'), ('V_L', vl, 'vl')):
        at('worked |%s|' % nm, abs(z), S['worked'][k]['mag'], 9); at('worked ∠%s (°)' % nm, deg(z), S['worked'][k]['deg'], 2)
    at('worked I2 = 15/3 (A)', va / r2, S['worked']['i2']['mag'], 9)
    at('worked V_R3 real', vr.real, S['worked']['vr3']['re'], 9); at('worked V_R3 imaginary', vr.imag, S['worked']['vr3']['im'], 9)
    at('worked V_L real', vl.real, S['worked']['vl']['re'], 9); at('worked V_L imaginary', vl.imag, S['worked']['vl']['im'], 9)
    at('worked KVL |V_R3 + V_L − V_A|', abs(vr + vl - va), 0.0, 9); at('worked peaks 12 + 9', abs(vr) + abs(vl), S['worked']['peaks'], 9)
    cw = 1 / (1000.0 * 3.0)                                           # F: the capacitor with X_C = 3 Ω at 1000 rad/s
    at('worked C for X_C = 3 Ω (µF, shown to 0 dp)', cw * 1e6, S['worked']['C_uF'], 0)
    at('worked X_C = −1/(ωC), signed (Ω, D3)', -1 / (1000.0 * cw), S['worked']['XC'], 9)
    i3c = va / (r3 - 1j / (1000.0 * cw))
    at('worked |I3| with C', abs(i3c), S['worked']['i3c']['mag'], 9); at('worked ∠I3 with C (°)', deg(i3c), S['worked']['i3c']['deg'], 2)
    for txt in ('5∠36.87° Ω', '3∠−36.87° A', '5∠0° A', '12∠−36.87° V', '9∠53.13° V', '(9.6 − j7.2) + (5.4 + j7.2)', '3∠+36.87° A', '333 µF'):
        onpage(txt, txt)
    # exit ticket
    hand = (2e-6 * 1000 * 1e3, 0.5 * 5e-3 * 4 ** 2 * 1e3, 500 * 10e-3, -1 / (1000 * 100e-6))   # q4: X_C signed (D3, v2.1.0)
    for k, (anchor, h) in enumerate(zip(('A 2 µF capacitor', 'a 5 mH inductor', 'of 10 mH at', 'of 100 µF at'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)], 9)
    # experiments: 10∠0° V across one element
    at('exp 1 |I| for 3 mH at 1000 rad/s (A)', 10 / (1000 * 3e-3), S['exp']['e1'][0], 2)
    at('exp 1 |I| at 2000 rad/s (A)', 10 / (2000 * 3e-3), S['exp']['e1'][1], 2)
    at('exp 2 |I| for 500 µF at 5000 rad/s (A)', 10 * 5000 * 500e-6, S['exp']['e2'][0], 9)
    at('exp 2 |I| at 100 rad/s (A)', 10 * 100 * 500e-6, S['exp']['e2'][1], 9)
    at('exp 3 average p for 10 Ω, 10 V peak (W)', 10 ** 2 / (2 * 10), S['exp']['e3'], 9)
    at('exp 4 C with X_C = X_L = 4 Ω (µF)', 1 / (1000 * 4.0) * 1e6, S['exp']['e4']['C_uF'], 9)
    at('exp 4 X (Ω)', 1000 * 4e-3, S['exp']['e4']['X'], 9); at('exp 4 |I| (A)', 10 / (1000 * 4e-3), S['exp']['e4']['I'], 9)


def c8_series():
    """C8 Circuit Elements in Series v2.1.0 (Week 3, C8_Series/): slide 2's inductors and capacitors, slide 3's impedances,
    slide 4's sources, the worked series RLC loop, the predict question, the exit ticket and the experiments, by hand
    (Python complex numbers), never by the lecture's JavaScript. Each value written in the lecture's SHOWN constant is
    compared at the decimals the page prints; the exit answers with the page's data-ans; and each hand value, printed the
    page's way, must appear in the page's text."""
    lec = 'C8_Series'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(what, text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + what, 1.0, 1.0 if text in b else 0.0, text in b))

    def ang(z):
        """Angle of z in degrees, printed the page's way (two decimals, true minus)."""
        return ('%.2f' % deg(z)).replace('-', '−')
    # slide 2: 2 mH and 4 mH at di/dt = 1000 A/s; 6 µF and 3 µF across 12 V
    l1, l2, didt = 2e-3, 4e-3, 1000.0
    at('slide 2 v_L1 = L1 di/dt (V)', l1 * didt, S['s2']['vL1'], 9); at('slide 2 v_L2 = L2 di/dt (V)', l2 * didt, S['s2']['vL2'], 9)
    at('slide 2 L_eq = L1 + L2 (mH)', (l1 + l2) * 1e3, S['s2']['Leq'], 9)
    at('slide 2 L_eq di/dt = v_L1 + v_L2 (V)', (l1 + l2) * didt, l1 * didt + l2 * didt, 9)
    c1, c2, v = 6e-6, 3e-6, 12.0
    ceq = 1 / (1 / c1 + 1 / c2); q = ceq * v
    at('slide 2 C_eq = 1/(1/C1 + 1/C2) (µF)', ceq * 1e6, S['s2']['Ceq'], 9); at('slide 2 q = C_eq v (µC)', q * 1e6, S['s2']['q'], 9)
    at('slide 2 v_C1 = q/C1 (V)', q / c1, S['s2']['vC1'], 9); at('slide 2 v_C2 = q/C2 (V)', q / c2, S['s2']['vC2'], 9)
    at('slide 2 KVL v_C1 + v_C2 (V)', q / c1 + q / c2, v, 9)
    for txt in ('L₁ = 2 mH', 'L₂ = 4 mH', '>2 V<', '>4 V<', '= 6 V', '6 mH', 'C₁ = 6 µF', 'C₂ = 3 µF', '24 µC', '>8 V<', '= 12 V', '1/6 + 1/3', '= 2 µF'):
        onpage(txt, txt)
    # slide 3: Z1 = 4 + j3, Z2 = −j5, Z3 = 2 + j10 Ω
    zs = (4 + 3j, -5j, 2 + 10j)
    zeq = sum(zs)
    for k, z in enumerate(zs):
        at('slide 3 |Z%d| (Ω, shown to 1 dp)' % (k + 1), abs(z), S['s3']['mags'][k], 1)
    at('slide 3 R_eq = ΣR_k (Ω)', zeq.real, S['s3']['zeq']['re'], 9); at('slide 3 X_eq = ΣX_k (Ω)', zeq.imag, S['s3']['zeq']['im'], 9)
    at('slide 3 |Z_eq| (Ω)', abs(zeq), S['s3']['zeq']['mag'], 9); at('slide 3 ∠Z_eq (°)', deg(zeq), S['s3']['zeq']['deg'], 2)
    ROWS.append((lec, 'slide 3 magnitudes do not add: Σ|Z_k| vs |Z_eq| (Ω)', sum(abs(z) for z in zs), abs(zeq), abs(sum(abs(z) for z in zs) - abs(zeq)) > 1))
    for txt in ('4 + j3 Ω', '−j5 Ω', '2 + j10 Ω', '4 + 0 + 2 = 6 Ω', '3 − 5 + 10 = 8 Ω', '6 + j8 = 10∠%s° Ω' % ang(zeq), '5 + 5 + 10.2 ≠ 10'):
        onpage(txt, txt)
    # complex plane: 24 px per Ω from (400, 256), tip to tail (the arrow tips land on the values)
    o, px = 400 + 256j, 24.0
    at('slide 3 Z_eq tip x (px)', (o + px * zeq.conjugate()).real, 544, 9); at('slide 3 Z_eq tip y (px)', (o + px * zeq.conjugate()).imag, 64, 9)
    # slide 4: sources
    at('slide 4 aiding 9 + 3 (V)', 9 + 3, S['s4']['aid'], 9); at('slide 4 opposing 9 − 3 (V)', 9 - 3, S['s4']['opp'], 9)
    for txt in ('9 + 3 = 12 V', '9 − 3 = 6 V', 'one 6 V source', 'KCL at m: 2 = 3?'):
        onpage(txt, txt)
    # worked example: 6 Ω, 16 mH, 125 µF at 1000 rad/s, V_s = 10∠0° V
    w, r, l, c, vs = 1000.0, 6.0, 16e-3, 125e-6, 10.0
    zr, zl, zc = r, 1j * w * l, 1 / (1j * w * c)
    at('worked X_L = ωL (Ω)', w * l, S['worked']['XL'], 9); at('worked X_C = −1/(ωC) (Ω, signed: D3)', -1 / (w * c), S['worked']['XC'], 9)
    z = zr + zl + zc; i = vs / z
    vr, vl, vc = zr * i, zl * i, zc * i
    for nm, x, k in (('Z', z, 'z'), ('I', i, 'i'), ('V_R', vr, 'vr'), ('V_L', vl, 'vl'), ('V_C', vc, 'vc')):
        at('worked |%s|' % nm, abs(x), S['worked'][k]['mag'], 9); at('worked ∠%s (°)' % nm, deg(x), S['worked'][k]['deg'], 2)
    for nm, x, k in (('V_R', vr, 'vr'), ('V_L', vl, 'vl'), ('V_C', vc, 'vc')):
        at('worked %s real (V)' % nm, x.real, S['worked'][k]['re'], 9); at('worked %s imaginary (V)' % nm, x.imag, S['worked'][k]['im'], 9)
    at('worked KVL |V_R + V_L + V_C − V_s| (V)', abs(vr + vl + vc - vs), 0.0, 9)
    at('worked peaks 6 + 16 + 8 (V)', abs(vr) + abs(vl) + abs(vc), S['worked']['peaks'], 9)
    at('worked the current lags V_s by (°)', -deg(i), S['worked']['lag'], 2)
    for txt in ('<b>6 Ω</b>', '<b>j16 Ω</b>', '<b>−j8 Ω</b>', '<b>10∠%s° Ω</b>' % ang(z), '<b>1∠%s° A</b>' % ang(i), '<b>6∠%s°</b>' % ang(vr),
                '<b>16∠%s°</b>' % ang(vl), '<b>8∠%s° V</b>' % ang(vc), '(3.6 − j4.8) + (12.8 + j9.6) + (−6.4 − j4.8)', '10 + j0 V', 'by 53.13°'):
        onpage(txt, txt)
    # predict: 6 µF and 3 µF across 12 V: the 3 µF one takes q/C2
    at('predict v on 3 µF (V)', q / c2, S['pre']['vBig'], 9); onpage('The 3 µF one, 8 V.', 'The 3 µF one, 8 V.')
    # exit ticket
    hand = (2 + 3 + 5, 1 / (1 / 6 + 1 / 3), 9 - 3, abs(3 + 1j * (10 - 6)))
    for k, (anchor, h) in enumerate(zip(('2 Ω, 3 Ω and 5 Ω', '6 µF and 3 µF in series:', 'A 9 V and a 3 V', 'R = 3 Ω, X<sub>L</sub>'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    onpage('exit 4 X_C written signed (D3)', 'X<sub>C</sub> = −6 Ω')
    # Your turn (D1): series R = 8 Ω, L = 10 mH, C = 250 µF at 1000 rad/s, V_s = 20∠0° V
    yz = 8 + 1j * 1000 * 10e-3 + 1 / (1j * 1000 * 250e-6); yi = 20 / yz
    your_turn(lec, t, {'z': abs(yz), 'i': abs(yi), 'a': deg(yi)},
              {'z': [8 + 10 + 4, abs(8 + 1j * (10 + 4))], 'i': [20 / (8 + 10 + 4)], 'a': [-deg(yi)]})
    # experiments: a source across four resistors in series

    def chain(vv, rr):
        """R_eq, i and the voltages of the lab's series chain."""
        req = sum(rr); ii = vv / req
        return req, ii, [ii * x for x in rr]
    e = S['exp']
    a1, a2 = chain(12, [3, 3, 3, 3]), chain(12, [3, 6, 3, 3])
    at('exp 1 R_eq before (Ω)', a1[0], e['e1']['Req'][0], 9); at('exp 1 R_eq after (Ω)', a2[0], e['e1']['Req'][1], 9)
    at('exp 1 i before (A)', a1[1], e['e1']['i'][0], 9); at('exp 1 i after (A)', a2[1], e['e1']['i'][1], 9)
    at('exp 1 v2 after (V)', a2[2][1], e['e1']['v2'], 9); at('exp 1 v1 after (V)', a2[2][0], e['e1']['v'], 9)
    b2 = chain(12, [3, 3, 3, 0])
    at('exp 2 i (A, shown to 2 dp)', b2[1], e['e2']['i'], 2); at('exp 2 v1 (V)', b2[2][0], e['e2']['v'], 9)
    b3 = chain(18, [1, 2, 3, 3])
    at('exp 3 R_eq (Ω)', b3[0], e['e3']['Req'], 9); at('exp 3 i (A)', b3[1], e['e3']['i'], 9)
    for k in range(4):
        at('exp 3 v%d (V)' % (k + 1), b3[2][k], e['e3']['v'][k], 9)
    at('exp 3 KVL Σv (V)', sum(b3[2]), 18, 9)
    r4 = 24 / 1.5 - (2 + 4 + 6)
    at('exp 4 R_eq (Ω)', 24 / 1.5, e['e4']['Req'], 9); at('exp 4 R4 (Ω)', r4, e['e4']['R4'], 9); at('exp 4 v4 (V)', 1.5 * r4, e['e4']['v4'], 9)
    for txt in ('12 to 15 Ω', '1 A to 0.8 A', '4.8 V', '2.4 V', '12/9 = 1.33 A', '4 V each', 'R<sub>eq</sub> = 9 Ω and i = 2 A', '2, 4, 6 and 6 V', '24/1.5 = 16 Ω', 'R₄ = 4 Ω', '1.5 × 4 = 6 V'):
        onpage(txt, txt)


def c9_parallel():
    """C9 Circuit Elements in Parallel v2.1.0 (Week 3, C9_Parallel/): slide 2's resistors, slide 3's inductors and
    capacitors, slide 4's admittances and impedances, slide 5's sources, the worked parallel RLC circuit, the predict
    question, the exit ticket, the lab's opening values and the experiments, by hand (Python complex numbers), never by
    the lecture's JavaScript. Each value written in the lecture's SHOWN constant is compared at the decimals the page
    prints; the exit answers with the page's data-ans; and each hand value, printed the page's way, must appear in the
    page's markup."""
    lec = 'C9_Parallel'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def ang(z):
        """Angle of z in degrees, printed the page's way (two decimals, true minus)."""
        return ('%.2f' % deg(z)).replace('-', '−')

    def par(*rs):
        """Equivalent of resistances (or impedances) in parallel: 1 / Σ(1/R_k)."""
        return 1 / sum(1 / r for r in rs)
    # slide 2: 2, 3, 4 and 6 Ω across 12 V
    v, rs = 12.0, (2.0, 3.0, 4.0, 6.0)
    ik = [v / r for r in rs]
    for k, x in enumerate(ik):
        at('slide 2 i%d = v/R%d (A)' % (k + 1, k + 1), x, S['s2']['i'][k], 9)
    geq = sum(1 / r for r in rs)
    at('slide 2 KCL i = Σi_k (A)', sum(ik), S['s2']['I'], 9); at('slide 2 G_eq = Σ1/R_k (℧)', geq, S['s2']['Geq'], 9)
    at('slide 2 R_eq = 1/G_eq (Ω)', 1 / geq, S['s2']['Req'], 9); at('slide 2 i = v G_eq (A)', v * geq, S['s2']['I'], 9)
    at('slide 2 3 Ω ∥ 6 Ω = R1R2/(R1 + R2) (Ω)', 3 * 6 / (3 + 6), S['s2']['two'][2], 9); at('slide 2 3 Ω ∥ 6 Ω by 1/Σ(1/R) (Ω)', par(3, 6), 2, 9)
    for txt in ('>6 A<', '>4 A<', '>3 A<', '>2 A<', '6 + 4 + 3 + 2 = 15 A', '= 1/2 + 1/3 + 1/4 + 1/6 = 1.25 ℧', '= 0.8 Ω', '18 / 9 = 2 Ω'):
        onpage(txt)
    # slide 3: 6 mH and 3 mH with 6 V across them; 2 µF and 4 µF at 12 V
    vl, l1, l2 = 6.0, 6e-3, 3e-3
    leq = par(l1, l2)
    at('slide 3 di1/dt = v/L1 (A/s)', vl / l1, S['s3']['didt'][0], 9); at('slide 3 di2/dt = v/L2 (A/s)', vl / l2, S['s3']['didt'][1], 9)
    at('slide 3 di/dt = Σ (A/s)', vl / l1 + vl / l2, S['s3']['sum'], 9); at('slide 3 L_eq = 1/(1/L1 + 1/L2) (mH)', leq * 1e3, S['s3']['Leq'], 9)
    at('slide 3 v/L_eq = di/dt (A/s)', vl / leq, vl / l1 + vl / l2, 9)
    vc, c1, c2 = 12.0, 2e-6, 4e-6
    at('slide 3 q1 = C1 v (µC)', c1 * vc * 1e6, S['s3']['q'][0], 9); at('slide 3 q2 = C2 v (µC)', c2 * vc * 1e6, S['s3']['q'][1], 9)
    at('slide 3 q = q1 + q2 (µC)', (c1 + c2) * vc * 1e6, S['s3']['qsum'], 9); at('slide 3 C_eq = C1 + C2 (µF)', (c1 + c2) * 1e6, S['s3']['Ceq'], 9)
    for txt in ('L₁ = 6 mH', 'L₂ = 3 mH', '>1000<', '>2000<', '= 3000 A/s', '1/6 + 1/3: L', '= 2 mH', 'C₁ = 2 µF', 'C₂ = 4 µF', '24 µC', '48 µC', '= 72 µC', '= C₁ + C₂ = 6 µF'):
        onpage(txt)
    # slide 4: Y1 = 0.4 + j0.3, Y2 = −j0.5, Y3 = 0.2 + j1.0 ℧; 4 Ω ∥ j4 Ω
    ys = (0.4 + 0.3j, -0.5j, 0.2 + 1.0j)
    yeq = sum(ys)
    for k, y in enumerate(ys):
        at('slide 4 |Y%d| (℧, shown to 2 dp)' % (k + 1), abs(y), S['s4']['mags'][k], 2)
    at('slide 4 G_eq = ΣG_k (℧)', yeq.real, S['s4']['yeq']['re'], 9); at('slide 4 B_eq = ΣB_k (℧)', yeq.imag, S['s4']['yeq']['im'], 9)
    at('slide 4 |Y_eq| (℧)', abs(yeq), S['s4']['yeq']['mag'], 9); at('slide 4 ∠Y_eq (°)', deg(yeq), S['s4']['yeq']['deg'], 2)
    ROWS.append((lec, 'slide 4 magnitudes do not add: Σ|Y_k| vs |Y_eq| (℧)', sum(abs(y) for y in ys), abs(yeq), abs(sum(abs(y) for y in ys) - abs(yeq)) > 0.5))
    zeq = 1 / yeq
    at('slide 4 |Z_eq| = 1/|Y_eq| (Ω)', abs(zeq), S['s4']['zeq']['mag'], 9); at('slide 4 ∠Z_eq (°)', deg(zeq), S['s4']['zeq']['deg'], 2)
    at('slide 4 1/Z_eq = Σ1/Z_k (℧)', abs(sum(1 / (1 / y) for y in ys) - 1 / zeq), 0.0, 9)
    z2 = 4 * 4j / (4 + 4j)
    at('slide 4 4 ∥ j4: Z1Z2/(Z1 + Z2) real (Ω)', z2.real, S['s4']['two']['zeq']['re'], 9); at('slide 4 4 ∥ j4 imaginary (Ω)', z2.imag, S['s4']['two']['zeq']['im'], 9)
    at('slide 4 4 ∥ j4 by 1/Σ(1/Z) (Ω)', abs(par(4, 4j) - z2), 0.0, 9)
    o, px = 400 + 256j, 240.0
    at('slide 4 Y_eq tip x (px)', (o + px * yeq.conjugate()).real, 544, 9); at('slide 4 Y_eq tip y (px)', (o + px * yeq.conjugate()).imag, 64, 9)
    for txt in ('0.4 + j0.3 ℧', '−j0.5 ℧', '0.2 + j1.0 ℧', '0.4 + 0 + 0.2 = 0.6 ℧', '0.3 − 0.5 + 1.0 = 0.8 ℧', '= 0.6 + j0.8 = 1∠%s° ℧' % ang(yeq),
                '0.5 + 0.5 + 1.02 ≠ 1', '1∠%s° Ω' % ang(zeq), 'j16 / (4 + j4) = 2 + j2 Ω'):
        onpage(txt)
    # slide 5: 2 A and 3 A current sources; 12 V and 11 V with 0.1 Ω each
    circ = (12 - 11) / (0.1 + 0.1)
    at('slide 5 aiding 2 + 3 (A)', 2 + 3, S['s5']['aid'], 9); at('slide 5 opposing 3 − 2 (A)', 3 - 2, S['s5']['opp'], 9)
    at('slide 5 circulating current (A)', circ, S['s5']['circ'], 9); at('slide 5 terminal voltage 12 − 0.1 i (V)', 12 - 0.1 * circ, S['s5']['term'], 9)
    at('slide 5 terminal voltage 11 + 0.1 i (V)', 11 + 0.1 * circ, S['s5']['term'], 9)
    for txt in ('2 + 3 = 5 A out', '3 − 2 = 1 A out', '(12 − 11)/(0.1 + 0.1) = 5 A', 'terminal voltage 11.5 V'):
        onpage(txt)
    # worked example: 5 Ω, 4 mH, 400 µF at 1000 rad/s, V = 10∠0° V
    w, r, l, c, vs = 1000.0, 5.0, 4e-3, 400e-6, 10.0
    yr, yl, yc = 1 / r, 1 / (1j * w * l), 1j * w * c
    at('worked Y_R = 1/R (℧)', yr, S['worked']['yr'], 9); at('worked Y_L = 1/(jωL), imaginary (℧)', yl.imag, S['worked']['yl'], 9)
    at('worked Y_C = jωC, imaginary (℧)', yc.imag, S['worked']['yc'], 9)
    y = yr + yl + yc; i = y * vs
    ir, il, ic = yr * vs, yl * vs, yc * vs
    at('worked G (℧)', y.real, S['worked']['y']['re'], 9); at('worked B (℧)', y.imag, S['worked']['y']['im'], 9)
    for nm, x, k in (('Y', y, 'y'), ('I', i, 'i'), ('I_R', ir, 'ir'), ('I_L', il, 'il'), ('I_C', ic, 'ic')):
        at('worked |%s|' % nm, abs(x), S['worked'][k]['mag'], 9); at('worked ∠%s (°)' % nm, deg(x), S['worked'][k]['deg'], 2)
    tot = ir + il + ic
    at('worked KCL real (A)', tot.real, S['worked']['sum']['re'], 9); at('worked KCL imaginary (A)', tot.imag, S['worked']['sum']['im'], 9)
    at('worked KCL |I_R + I_L + I_C − I| (A)', abs(tot - i), 0.0, 9)
    at('worked peaks 2 + 2.5 + 4 (A)', abs(ir) + abs(il) + abs(ic), S['worked']['peaks'], 9)
    at('worked the current leads V by (°)', deg(i), S['worked']['lead'], 2)
    at('worked I_L lags V by (°)', -deg(il), 90, 9); at('worked I_C leads V by (°)', deg(ic), 90, 9)
    at('worked I tip x (px)', 400 + 50 * i.real, 500, 9); at('worked I tip y (px)', 190 - 50 * i.imag, 115, 9)
    for txt in ('<b>0.2 ℧</b>', '<b>−j0.25 ℧</b>', '<b>j0.4 ℧</b>', '<b>0.25∠%s° ℧</b>' % ang(y), '<b>2.5∠%s° A</b>' % ang(i), '<b>2∠0°</b>', '<b>2.5∠−90°</b>',
                '<b>4∠90° A</b>', '2 − j2.5 + j4 = <b>2 + j1.5 A</b>', '2 + 2.5 + 4 = 8.5', 'leads V by %s°' % ang(i)):
        onpage(txt)
    # predict: 2 µF and 4 µF across 12 V: the 4 µF one holds C2 v
    at('predict q on 4 µF (µC)', c2 * vc * 1e6, S['pre']['qBig'], 9); onpage('The 4 µF one, 48 µC.')
    # exit ticket
    hand = (par(3, 6), 2 + 4, 3 - 2, abs(0.3 + 1j * (0.6 - 0.2)))
    for k, (anchor, h) in enumerate(zip(('3 Ω and 6 Ω in parallel', '2 µF and 4 µF in parallel', 'A 2 A and a 3 A', 'G = 0.3 ℧'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    onpage('B<sub>L</sub> = −0.2 ℧')                                     # exit 4 susceptance written signed (D3)
    at('worked net susceptance B = ωC − 1/(ωL) (℧, D3)', y.imag, S['worked']['bnet'], 9); onpage('B = 0.15 ℧ &gt; 0')
    # Your turn (D1): parallel R = 2.5 Ω, L = 2 mH, C = 200 µF at 1000 rad/s, V = 10∠0° V
    yy = 1 / 2.5 + 1 / (1j * 1000 * 2e-3) + 1j * 1000 * 200e-6; yi = yy * 10
    your_turn(lec, t, {'y': abs(yy), 'i': abs(yi), 'a': deg(yi)},
              {'y': [0.4 + 0.5 + 0.2, abs(0.4 + 1j * (0.5 + 0.2))], 'i': [10 * (0.4 + 0.5 + 0.2)], 'a': [-deg(yi)]})
    # lab and experiments: a source across four resistors in parallel

    def bank(vv, rr):
        """G_eq, the branch currents and i of the lab's four parallel resistors."""
        g = sum(1 / x for x in rr)
        return g, [vv / x for x in rr], vv * g
    e = S['exp']
    a1, a2 = bank(12, [12] * 4), bank(12, [12, 12, 12, 4])
    at('exp 1 i4 before (A)', a1[1][3], e['e1']['i4'][0], 9); at('exp 1 i4 after (A)', a2[1][3], e['e1']['i4'][1], 9)
    at('exp 1 i1 after (A)', a2[1][0], 1, 9); at('exp 1 i before (A)', a1[2], e['e1']['i'][0], 9); at('exp 1 i after (A)', a2[2], e['e1']['i'][1], 9)
    b2 = bank(12, [8] * 4)
    at('exp 2 G_eq (℧)', b2[0], e['e2']['Geq'], 9); at('exp 2 R_eq (Ω)', 1 / b2[0], e['e2']['Req'], 9); at('exp 2 i (A)', b2[2], e['e2']['i'], 9)
    at('exp 2 each branch (A)', b2[1][0], e['e2']['ik'], 9)
    b3 = bank(12, [2, 3, 4, 6])
    for k in range(4):
        at('exp 3 i%d (A)' % (k + 1), b3[1][k], e['e3']['ik'][k], 9)
    at('exp 3 KCL Σi_k (A)', sum(b3[1]), e['e3']['i'], 9); at('exp 3 G_eq (℧)', b3[0], e['e3']['Geq'], 9); at('exp 3 i = V G_eq (A)', b3[2], 15, 9)
    r4 = 24 / (12 - (24 / 6 + 24 / 8 + 24 / 12))
    at('exp 4 R4 for i = 12 A (Ω)', r4, e['e4']['R4'], 9); at('exp 4 G_eq = i/V (℧)', 12 / 24, e['e4']['Geq'], 9)
    at('exp 4 G_eq by Σ1/R_k (℧)', bank(24, [6, 8, 12, r4])[0], e['e4']['Geq'], 9)
    lab = const(t, 'V'), [float(x) for x in re.search(r'LAB_DEF = \{ V: \d+, R: \[([^\]]+)\]', t).group(1).split(',')]
    at('lab opens at i = V G_eq (A)', bank(lab[0], lab[1])[2], 15, 9)
    for txt in ('1 A to 3 A', '4 A to 6 A', 'G<sub>eq</sub> = 0.5 ℧ and R<sub>eq</sub> = 2 Ω', 'i = 12 × 0.5 = 6 A, 1.5 A', '6 + 4 + 3 + 2 = 15 A. G<sub>eq</sub> = 1.25 ℧ and 12 × 1.25 = 15 A',
                '4 + 3 + 2 = 9 A', 'R₄ = 8 Ω', '12/24 = 0.5 ℧'):
        onpage(txt)


def c10_wyedelta():
    """C10 Wye–Delta Transformations v2.1.0 (Week 3, C10_WyeDelta/): the predict question, slide 2's and slide 3's
    balanced cases, slide 4's impedance example and balanced impedances, the worked conversion, its pair check and its
    return to Δ, the exit ticket, the lab's opening values and the experiments, by hand (Python complex numbers), never
    by the lecture's JavaScript. Each value written in the lecture's SHOWN constant is compared at the decimals the page
    prints; the exit answers with the page's data-ans; and each hand value, printed the page's way, must appear in the
    page's markup."""
    lec = 'C10_WyeDelta'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def d2y(ab, bc, ca):
        """Δ to Y: each arm is the product of the two sides touching its terminal over the sum of the three."""
        s = ab + bc + ca
        return ab * ca / s, ab * bc / s, bc * ca / s

    def y2d(a, bb, c):
        """Y to Δ: each side is the sum of the arms' pairwise products over the arm opposite it."""
        p = a * bb + bb * c + c * a
        return p / c, p / a, p / bb

    def pair(x, y, z):
        """Resistance across Δ side x with the other two sides y + z in series across it (the third terminal open)."""
        return x * (y + z) / (x + y + z)
    # predict and slides 2 and 3: balanced 30 Ω sides and 10 Ω arms
    at('predict balanced Δ 30 Ω: each arm (Ω)', d2y(30, 30, 30)[0], S['pre']['arm'], 9)
    at('predict 30 ∥ 60 (Ω)', 30 * 60 / 90, S['pre']['par'], 9); at('predict pair a–b = R_a + R_b (Ω)', 2 * d2y(30, 30, 30)[0], S['pre']['par'], 9)
    at('slide 2 R_Y = R_Δ/3 (Ω)', d2y(30, 30, 30)[1], S['s2']['arm'], 9); at('slide 3 R_Δ = 3R_Y (Ω)', y2d(10, 10, 10)[0], S['s3']['side'], 9)
    for txt in ('Smaller: 10 Ω', 'three 10 Ω arms become three 30 Ω sides'):
        onpage(txt)
    # slide 4: Z_ab = j10, Z_bc = 10, Z_ca = −j10 Ω
    zab, zbc, zca = 10j, 10 + 0j, -10j
    zs = zab + zbc + zca
    za, zb, zc = zab * zca / zs, zab * zbc / zs, zbc * zca / zs
    s4 = S['s4']
    at('slide 4 Σ Z, real (Ω)', zs.real, s4['sum']['re'], 9); at('slide 4 Σ Z, imaginary (Ω)', zs.imag, s4['sum']['im'], 9)
    for nm, z in (('za', za), ('zb', zb), ('zc', zc)):
        at('slide 4 Z_%s real (Ω)' % nm[1], z.real, s4[nm]['re'], 9); at('slide 4 Z_%s imaginary (Ω)' % nm[1], z.imag, s4[nm]['im'], 9)
    p = za * zb + zb * zc + zc * za
    at('slide 4 back to Δ: |Z_ab − P/Z_c| (Ω)', abs(p / zc - zab), 0.0, 9); at('slide 4 back to Δ: |Z_bc − P/Z_a| (Ω)', abs(p / za - zbc), 0.0, 9)
    at('slide 4 back to Δ: |Z_ca − P/Z_b| (Ω)', abs(p / zb - zca), 0.0, 9)
    bal = complex(s4['balD']['re'], s4['balD']['im']) / 3
    at('slide 4 balanced (6 + j9)/3 real (Ω)', bal.real, s4['balY']['re'], 9); at('slide 4 balanced (6 + j9)/3 imaginary (Ω)', bal.imag, s4['balY']['im'], 9)
    for txt in ('j10 + 10 − j10 = 10 Ω', '(j10)(−j10) / 10 = 10 Ω', '(j10)(10) / 10 = j10 Ω', '(10)(−j10) / 10 = −j10 Ω', '6 + j9 Ω sides is a Y of 2 + j3 Ω arms'):
        onpage(txt)
    # worked example: R_ab = 12, R_bc = 24, R_ca = 36 Ω
    w = S['worked']
    ra, rb, rc = d2y(12, 24, 36)
    at('worked Σ (Ω)', 12 + 24 + 36, w['sum'], 9)
    at('worked R_a (Ω)', ra, w['a'], 9); at('worked R_b (Ω)', rb, w['b'], 9); at('worked R_c (Ω)', rc, w['c'], 9)
    at('worked R_bc + R_ca (Ω)', 24 + 36, w['rest'], 9); at('worked a–b in Δ: 12 ∥ 60 (Ω)', pair(12, 24, 36), w['pairD'], 9)
    at('worked a–b in Y: R_a + R_b (Ω)', ra + rb, w['pairY'], 9)
    at('worked b–c: Δ against Y (Ω)', pair(24, 36, 12), rb + rc, 9); at('worked c–a: Δ against Y (Ω)', pair(36, 12, 24), rc + ra, 9)
    for k, x in enumerate((ra * rb, rb * rc, rc * ra)):
        at('worked product %d (Ω²)' % (k + 1), x, w['prods'][k], 9)
    at('worked P (Ω²)', ra * rb + rb * rc + rc * ra, w['P'], 9)
    back = y2d(ra, rb, rc)
    at('worked back R_ab (Ω)', back[0], w['ab'], 9); at('worked back R_bc (Ω)', back[1], w['bc'], 9); at('worked back R_ca (Ω)', back[2], w['ca'], 9)
    for txt in ('= 12 × 36 / 72 = 6 Ω', '= 12 × 24 / 72 = 4 Ω', '= 24 × 36 / 72 = 12 Ω', '6 × 4 + 4 × 12 + 12 × 6 = 144', '= 144/12 = 12 Ω', '= 144/6 = 24 Ω', '= 144/4 = 36 Ω'):
        onpage(txt)
    # exit ticket
    hand = (30 / 3, 3 * 4, d2y(20, 30, 50)[0], y2d(2, 2, 4)[0])
    for k, (anchor, h) in enumerate(zip(('has 30 Ω sides', 'has 4 Ω arms', 'R<sub>ca</sub> = 50 Ω', 'R<sub>c</sub> = 4 Ω'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    # lab and experiments
    e = S['exp']
    lab = [const(t, n) for n in ('ab', 'bc', 'ca')]
    la = d2y(*lab)
    at('lab opens: R_a (Ω, 1 dp)', la[0], 15, 1); at('lab opens: R_b (Ω, 1 dp)', la[1], 10, 1); at('lab opens: R_c (Ω, 1 dp)', la[2], 30, 1)
    at('exp 1 arm (Ω)', d2y(30, 30, 30)[0], e['e1']['arm'], 9)
    e2 = d2y(100, 10, 10)
    at('exp 2 R_a (Ω, 2 dp)', e2[0], e['e2']['a'], 2); at('exp 2 R_b (Ω, 2 dp)', e2[1], e['e2']['b'], 2); at('exp 2 R_c (Ω, 2 dp)', e2[2], e['e2']['c'], 2)
    at('exp 3 R_bc + R_ca (Ω)', 60 + 90, e['e3']['rest'], 9); at('exp 3 a–b in Δ (Ω)', pair(30, 60, 90), e['e3']['pair'], 9)
    at('exp 3 R_a (Ω)', la[0], e['e3']['a'], 9); at('exp 3 R_b (Ω)', la[1], e['e3']['b'], 9); at('exp 3 a–b in Y (Ω)', la[0] + la[1], e['e3']['pair'], 9)
    at('exp 4 side for 5 Ω arms (Ω)', y2d(5, 5, 5)[0], e['e4']['side'], 9); at('exp 4 back to arms (Ω)', d2y(15, 15, 15)[0], e['e4']['arm'], 9)
    for txt in ('10 Ω each', '= 8.33 Ω and R<sub>c</sub> = 0.83 Ω', '30 in parallel with 150 = 25 Ω', '15 + 10 = 25 Ω', '3 × 5 = 15 Ω'):
        onpage(txt)
    # Your turn (decision D1): a Δ of 10, 20, 30 Ω; the named mistakes take the wrong pair of sides or skip the division
    ya = d2y(10, 20, 30)
    your_turn(lec, t, {'a': ya[0], 'b': ya[1], 'c': ya[2]}, {'a': [10 * 20 / 60, 10 * 30], 'c': [10 * 30 / 60, 20 * 30]})
    at('your turn check a–b: 10 ∥ 50 = R_a + R_b (Ω, 2 dp)', pair(10, 20, 30), ya[0] + ya[1], 2)


def c11_voltagedivision():
    """C11 Voltage Division v2.1.0 (Week 3, C11_VoltageDivision/): the predict question, slide 1's two-resistor divider,
    slide 2's three-resistor shares and ratio, slide 3's design values and potentiometer, slide 4's impedance divider
    (its shares, their tip-to-tail sum, the magnitudes, the current and the RLC case), the worked RC example, the exit
    ticket, the lab's opening values and the experiments, by hand (Python complex numbers), never by the lecture's
    JavaScript. Each value written in the lecture's SHOWN constant is compared at the decimals the page prints; the exit
    answers with the page's data-ans; and each hand value, printed the page's way, must appear in the page's markup."""
    lec = 'C11_VoltageDivision'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def shares(rs, v):
        """Voltage division: each element's share Z_k / ΣZ of source v (resistances or impedances in series)."""
        tot = sum(rs)
        return [r / tot * v for r in rs]

    def deg(z):
        """Angle of complex z in degrees."""
        return math.degrees(cmath.phase(z))
    # predict: 1 kΩ and 3 kΩ across 8 V
    p = S['pre']
    at('predict: the 3 kΩ share (V)', shares([1, 3], 8)[1], p['vBig'], 9)
    # slide 1: 12 V across 4 Ω and 2 Ω
    s1 = S['s1']
    v1, v2 = shares([4, 2], 12)
    at('slide 1 i = v_s/(R1 + R2) (A)', 12 / (4 + 2), s1['i'], 9); at('slide 1 v1 (V)', v1, s1['v1'], 9); at('slide 1 v2 (V)', v2, s1['v2'], 9)
    at('slide 1 KVL v1 + v2 (V)', v1 + v2, s1['V'], 9); at('slide 1 v1 = R1 i (V)', 4 * 12 / 6, v1, 9)
    for txt in ('12 / 6 = 2 A', '= 4 × 12 / 6 = 8 V'):
        onpage(txt)
    # slide 2: 24 V across 2, 4, 6 Ω
    s2 = S['s2']
    v = shares([2, 4, 6], 24)
    at('slide 2 R_eq (Ω)', 2 + 4 + 6, s2['Req'], 9); at('slide 2 i (A)', 24 / 12, s2['i'], 9)
    for k in range(3):
        at('slide 2 v%d (V)' % (k + 1), v[k], s2['v'][k], 9); at('slide 2 v%d = R%d i (V)' % (k + 1, k + 1), s2['R'][k] * 2, v[k], 9)
    at('slide 2 v2/v1 = R2/R1', v[1] / v[0], s2['ratio'], 9); at('slide 2 KVL Σv_k (V)', sum(v), s2['V'], 9)
    at('slide 2 Σ R_k/R_eq', sum(r / 12 for r in (2, 4, 6)), 1.0, 9)
    for txt in ('2/12 × 24 = 4 V', '4 + 8 + 12 = 24 V'):
        onpage(txt)
    # slide 3: design from 5 V and the potentiometer
    s3 = S['s3']
    at('slide 3 equal halves of 5 V (V)', shares([10, 10], 5)[1], s3['half']['out'], 9)
    at('slide 3 ratio 3.3/5', 3.3 / 5, s3['ratio'], 9); at('slide 3 R1 = 5 − 3.3 (kΩ, 1 dp)', 5 * (1 - 3.3 / 5), s3['R1'], 1)
    at('slide 3 output of 1.7 kΩ / 3.3 kΩ (V)', shares([1.7, 3.3], 5)[1], s3['out'], 9); at('slide 3 current 5 V / 5 kΩ (mA)', 5 / (1.7 + 3.3), s3['mA'], 9)
    at('slide 3 potentiometer αv_s (V)', s3['alpha'] * 5, s3['pot'], 9)
    for txt in ('5 × 10 / 20 = 2.5 V', 'a ratio of 0.66', '= 0.3 × 5 = 1.5 V'):
        onpage(txt)
    # slide 4: 4 Ω and j3 Ω across 10∠0° V
    s4 = S['s4']
    zr, zl = 4 + 0j, 3j
    vr, vl = shares([zr, zl], 10)
    i4 = 10 / (zr + zl)
    at('slide 4 |Z_eq| (Ω)', abs(zr + zl), s4['zeq']['mag'], 9); at('slide 4 ∠Z_eq (°, 2 dp)', deg(zr + zl), s4['zeq']['deg'], 2)
    at('slide 4 |V_R| (V)', abs(vr), s4['vr']['mag'], 9); at('slide 4 ∠V_R (°, 2 dp)', deg(vr), s4['vr']['deg'], 2)
    at('slide 4 V_R real (V)', vr.real, s4['vr']['re'], 9); at('slide 4 V_R imaginary (V)', vr.imag, s4['vr']['im'], 9)
    at('slide 4 |V_L| (V)', abs(vl), s4['vl']['mag'], 9); at('slide 4 ∠V_L (°, 2 dp)', deg(vl), s4['vl']['deg'], 2)
    at('slide 4 V_L real (V)', vl.real, s4['vl']['re'], 9); at('slide 4 V_L imaginary (V)', vl.imag, s4['vl']['im'], 9)
    at('slide 4 KVL |V_R + V_L − V_s| (V)', abs(vr + vl - 10), 0.0, 9); at('slide 4 |V_R| + |V_L| (V)', abs(vr) + abs(vl), s4['mags'], 9)
    at('slide 4 |I| (A)', abs(i4), s4['i']['mag'], 9); at('slide 4 ∠I (°, 2 dp)', deg(i4), s4['i']['deg'], 2); at('slide 4 lag (°, 2 dp)', -deg(i4), s4['lag'], 2)
    r = s4['rlc']
    zq = r['R'] + 1j * r['XL'] + 1j * r['XC']
    at('slide 4 RLC Z_eq real (Ω)', zq.real, r['zeq']['re'], 9); at('slide 4 RLC Z_eq imaginary (Ω)', zq.imag, r['zeq']['im'], 9)
    at('slide 4 RLC |Z_eq| (Ω)', abs(zq), r['zeq']['mag'], 9); at('slide 4 RLC ∠Z_eq (°, 2 dp)', deg(zq), r['zeq']['deg'], 2)
    at('slide 4 RLC |V_L| (V)', abs(1j * r['XL'] / zq * 10), r['vl'], 9)
    for txt in ('= 5∠36.87°', '= 8∠−36.87° V', '= 6∠53.13° V', '(6.4 − j4.8) + (3.6 + j4.8) = 10 V', '8 + 6 = 14', '= 2∠−36.87° A', '= 5∠53.13°', '8 × 10 / 5 = 16 V'):
        onpage(txt)
    # worked: 6 Ω and −j8 Ω across 20∠0° V
    w = S['worked']
    zr, zc = 6 + 0j, -8j
    vr, vc = shares([zr, zc], 20)
    iw = 20 / (zr + zc)
    at('worked |Z_eq| (Ω)', abs(zr + zc), w['zeq']['mag'], 9); at('worked ∠Z_eq (°, 2 dp)', deg(zr + zc), w['zeq']['deg'], 2)
    at('worked |V_R| (V)', abs(vr), w['vr']['mag'], 9); at('worked ∠V_R (°, 2 dp)', deg(vr), w['vr']['deg'], 2)
    at('worked V_R real (V)', vr.real, w['vr']['re'], 9); at('worked V_R imaginary (V)', vr.imag, w['vr']['im'], 9)
    at('worked |V_C| (V)', abs(vc), w['vc']['mag'], 9); at('worked ∠V_C (°, 2 dp)', deg(vc), w['vc']['deg'], 2)
    at('worked V_C real (V)', vc.real, w['vc']['re'], 9); at('worked V_C imaginary (V)', vc.imag, w['vc']['im'], 9)
    at('worked KVL |V_R + V_C − V_s| (V)', abs(vr + vc - 20), 0.0, 9); at('worked |V_R| + |V_C| (V)', abs(vr) + abs(vc), w['mags'], 9)
    at('worked |I| (A)', abs(iw), w['i']['mag'], 9); at('worked ∠I (°, 2 dp)', deg(iw), w['i']['deg'], 2); at('worked lead (°, 2 dp)', deg(iw), w['lead'], 2)
    for txt in ('= 10∠−53.13°', '= 12∠53.13° V', '= 16∠−36.87° V', '12 + 16 = 28 V', '= 2∠53.13° A'):
        onpage(txt)
    # exit ticket
    hand = (shares([1, 3], 12)[1], shares([5, 10, 15], 30)[1], 2 * (5 - 2) / 2, abs(8j / (6 + 8j) * 10))
    for k, (anchor, h) in enumerate(zip(('across the 3 Ω, in V?', 'across the 10 Ω, in V?', 'What is R₁, in kΩ?', '|, in V?'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    # lab and experiments
    lab = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_DEF = (\{[^}]*\});', t).group(1) + '))']))
    lv = shares(lab['R'], lab['V'])
    at('lab opens: v1 (V)', lv[0], 4, 9); at('lab opens: v2 (V)', lv[1], 8, 9); at('lab opens: v3 (V)', lv[2], 12, 9)
    at('lab opens: i (A)', lab['V'] / sum(lab['R']), 2, 9)
    e = S['exp']
    at('exp 1 equal shares of 12 V (V)', shares([10, 10, 10], 12)[0], e['e1']['v'], 9)
    e2 = shares([10, 20, 10], 12)
    at('exp 2 R_eq (Ω)', 40, e['e2']['Req'], 9)
    for k in range(3):
        at('exp 2 v%d (V)' % (k + 1), e2[k], e['e2']['v'][k], 9)
    e3, e3b = shares([3, 6, 9], 18), shares([3, 6, 9], 9)
    for k in range(3):
        at('exp 3 v%d at 18 V (V)' % (k + 1), e3[k], e['e3']['v'][k], 9); at('exp 3 v%d at 9 V (V)' % (k + 1), e3b[k], e['e3']['half'][k], 9)
    at('exp 3 ratio at 18 V', e3[1] / e3[0], e['e3']['ratio'], 9); at('exp 3 ratio at 9 V', e3b[1] / e3b[0], e['e3']['ratio'], 9)
    at('exp 4 R2 for half of 12 V with R1 = R3 = 5 Ω (Ω)', 5 + 5, e['e4']['R2'], 9); at('exp 4 check: v2 (V)', shares([5, 10, 5], 12)[1], 6, 9)
    for txt in ('4 V each', '18 V gives 3, 6 and 9 V'):
        onpage(txt)
    # Your turn (decision D1): 13∠0° V across 5 Ω and j12 Ω; the named mistakes add the magnitudes or misplace the angle
    zy = 5 + 12j
    yl, yr = 12j / zy * 13, 5 / zy * 13
    your_turn(lec, t, {'m': abs(yl), 'a': deg(yl), 'r': abs(yr)}, {'m': [12 * 13 / 17], 'a': [deg(zy), 90.0], 'r': [5 * 13 / 17]})


def c12_currentdivision():
    """C12 Current Division v2.1.0 (Week 3, C12_CurrentDivision/): the predict question, slide 1's three-branch divider
    (admittances, Y_eq, v, the shares, KCL and the ratio), slide 2's admittance divider with phasors (Y_eq, V, I_R, I_L,
    their tip-to-tail sum, the magnitudes, the lag and the RLC case where a branch carries more than the source), slide 3's
    meter shunt, the worked RC example, slide 5's two-element form and its impedance check, the exit ticket, the lab's
    opening values and the experiments, by hand (Python complex numbers), never by the lecture's JavaScript. Each value
    written in the lecture's SHOWN constant is compared at the decimals the page prints (magnitudes at three significant
    figures); the exit answers with the page's data-ans; and each hand value, printed the page's way, must appear in the
    page's markup."""
    lec = 'C12_CurrentDivision'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def sig3(what, got, want):
        """Record got against want, written to three significant figures."""
        dp = 2 - math.floor(math.log10(abs(want)))
        at(what + ' (3 s.f.)', got, want, dp)

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def shares(ys, i):
        """Current division: each branch's share Y_k / ΣY of source current i (admittances in parallel)."""
        tot = sum(ys)
        return [y / tot * i for y in ys]

    def deg(z):
        """Angle of complex z in degrees."""
        return math.degrees(cmath.phase(z))
    # predict: 12 A into 2, 3 and 6 Ω
    p = S['pre']
    at('predict: the 2 Ω current (A)', shares([1 / 2, 1 / 3, 1 / 6], 12)[0], p['i'], 9); at('predict: Y_eq (℧)', 1 / 2 + 1 / 3 + 1 / 6, p['Yeq'], 9)
    # slide 1: 12 A into 2, 3 and 6 Ω
    s1 = S['s1']
    y = [1 / 2, 1 / 3, 1 / 6]
    i1 = shares(y, 12)
    for k in range(3):
        at('slide 1 Y%d (℧, 3 dp)' % (k + 1), y[k], s1['Y'][k], 3); at('slide 1 i%d (A)' % (k + 1), i1[k], s1['i'][k], 9)
        at('slide 1 i%d = Y%d v (A)' % (k + 1, k + 1), y[k] * 12 / sum(y), i1[k], 9)
    at('slide 1 Y_eq (℧)', sum(y), s1['Yeq'], 9); at('slide 1 v = i_s/Y_eq (V)', 12 / sum(y), s1['v'], 9)
    at('slide 1 KCL Σi_k (A)', sum(i1), s1['I'], 9); at('slide 1 i1/i2 = Y1/Y2', i1[0] / i1[1], s1['ratio'], 9); at('slide 1 Σ Y_k/Y_eq', sum(x / sum(y) for x in y), 1.0, 9)
    for txt in ('= 0.5 + 0.333 + 0.167 = 1 ℧', '0.5 × 12 = 6 A', '0.333 × 12 = 4 A', '0.167 × 12 = 2 A', '6 + 4 + 2 = 12 A (KCL)', 'i₁ / i₂ = Y₁ / Y₂ = 1.5'):
        onpage(txt)
    # slide 2: 4 Ω and j4 Ω fed by 10∠0° A; then 0.1, −j0.5 and j0.4 ℧ fed by 1 A
    s2 = S['s2']
    yr, yl = 1 / 4 + 0j, 1 / 4j
    yq = yr + yl
    v = 10 / yq
    ir, il = yr * v, yl * v
    at('slide 2 Y_R (℧)', yr.real, s2['yr']['re'], 9); at('slide 2 Y_L imaginary (℧)', yl.imag, s2['yl']['im'], 9)
    sig3('slide 2 |Y_eq| (℧)', abs(yq), s2['yeq']['mag']); at('slide 2 ∠Y_eq (°, 2 dp)', deg(yq), s2['yeq']['deg'], 2)
    sig3('slide 2 |V| (V)', abs(v), s2['v']['mag']); at('slide 2 ∠V (°, 2 dp)', deg(v), s2['v']['deg'], 2)
    sig3('slide 2 |I_R| (A)', abs(ir), s2['ir']['mag']); at('slide 2 ∠I_R (°, 2 dp)', deg(ir), s2['ir']['deg'], 2)
    at('slide 2 I_R real (A)', ir.real, s2['ir']['re'], 9); at('slide 2 I_R imaginary (A)', ir.imag, s2['ir']['im'], 9)
    sig3('slide 2 |I_L| (A)', abs(il), s2['il']['mag']); at('slide 2 ∠I_L (°, 2 dp)', deg(il), s2['il']['deg'], 2)
    at('slide 2 I_L real (A)', il.real, s2['il']['re'], 9); at('slide 2 I_L imaginary (A)', il.imag, s2['il']['im'], 9)
    at('slide 2 I_R by division Y_R I_s/Y_eq (A)', abs(yr * 10 / yq - ir), 0.0, 9)
    at('slide 2 KCL |I_R + I_L − I_s| (A)', abs(ir + il - 10), 0.0, 9); sig3('slide 2 |I_R| + |I_L| (A)', abs(ir) + abs(il), s2['mags'])
    at('slide 2 I_L lags V (°)', deg(v) - deg(il), s2['lag'], 9)
    r = s2['rlc']
    yq3 = 0.1 - 0.5j + 0.4j
    v3 = 1 / yq3
    at('slide 2 RLC Y_eq real (℧)', yq3.real, r['yeq']['re'], 9); at('slide 2 RLC Y_eq imaginary (℧)', yq3.imag, r['yeq']['im'], 9)
    sig3('slide 2 RLC |Y_eq| (℧)', abs(yq3), r['yeq']['mag']); at('slide 2 RLC ∠Y_eq (°, 2 dp)', deg(yq3), r['yeq']['deg'], 2)
    sig3('slide 2 RLC |V| (V)', abs(v3), r['v']); sig3('slide 2 RLC |I_L| (A)', abs(-0.5j * v3), r['il'])
    for txt in ('= 0.25 − j0.25 = 0.354∠−45° ℧', '28.3∠45° V', '= 7.07∠45° A', '= 7.07∠−45° A', '(5 + j5) + (5 − j5) = 10 A', '7.07 + 7.07 = 14.1 ≠ 10', '= 0.1 − j0.1 = 0.141∠−45° ℧, |V| = 7.07 V', '= 0.5 × 7.07 = 3.54 A'):
        onpage(txt)
    # slide 3: a 50 Ω, 1 mA meter extended to 1 A
    s3 = S['s3']
    gm = 1 / 50
    gsh = gm * (1 - 0.001) / 0.001
    rsh = 1 / gsh
    at('slide 3 G_m (℧)', gm, s3['Gm'], 9); at('slide 3 G_sh (℧)', gsh, s3['Gsh'], 9); at('slide 3 R_sh (Ω, 4 dp)', rsh, s3['Rsh'], 4)
    at('slide 3 meter voltage (mV)', 50 * 1, s3['vmV'], 9); at('slide 3 shunt current (mA)', 0.05 / rsh * 1000, s3['ishmA'], 9)
    at('slide 3 KCL 1 mA + i_sh (mA)', 1 + 0.05 / rsh * 1000, 1000, 9); at('slide 3 meter share G_m/(G_m + G_sh) × 1 A (A)', gm / (gm + gsh), s3['im'], 9)
    at('slide 3 shunt share (%)', 100 * gsh / (gm + gsh), s3['pct'], 9)
    for txt in ('0.02 × 999 = 19.98 ℧', '= 1 / 19.98 = 0.0501 Ω', '50 Ω × 1 mA = 50 mV', '50 mV / 0.0501 Ω = 999 mA', '1 mA + 999 mA = 1 A', '99.9%'):
        onpage(txt)
    # worked: 4 Ω and −j3 Ω fed by 10∠0° A
    w = S['worked']
    yr, yc = 1 / 4 + 0j, 1 / -3j
    yq = yr + yc
    ir, ic, vw = yr * 10 / yq, yc * 10 / yq, 10 / yq
    at('worked Y_C imaginary (℧, 3 dp)', yc.imag, w['yc']['im'], 3)
    sig3('worked |Y_eq| (℧)', abs(yq), w['yeq']['mag']); at('worked ∠Y_eq (°, 2 dp)', deg(yq), w['yeq']['deg'], 2)
    at('worked |I_R| (A)', abs(ir), w['ir']['mag'], 9); at('worked ∠I_R (°, 2 dp)', deg(ir), w['ir']['deg'], 2)
    at('worked I_R real (A)', ir.real, w['ir']['re'], 9); at('worked I_R imaginary (A)', ir.imag, w['ir']['im'], 9)
    at('worked |I_C| (A)', abs(ic), w['ic']['mag'], 9); at('worked ∠I_C (°, 2 dp)', deg(ic), w['ic']['deg'], 2)
    at('worked I_C real (A)', ic.real, w['ic']['re'], 9); at('worked I_C imaginary (A)', ic.imag, w['ic']['im'], 9)
    at('worked KCL |I_R + I_C − I_s| (A)', abs(ir + ic - 10), 0.0, 9); at('worked |I_R| + |I_C| (A)', abs(ir) + abs(ic), w['mags'], 9)
    at('worked |V| (V)', abs(vw), w['v']['mag'], 9); at('worked ∠V (°, 2 dp)', deg(vw), w['v']['deg'], 2)
    at('worked I_C leads V (°)', deg(ic) - deg(vw), w['leadC'], 9); at('worked I_s leads V (°, 2 dp)', -deg(vw), w['leadS'], 2)
    for txt in ('= 0.25 + j0.333 = 0.417∠53.13° ℧', '= 6∠−53.13° A', '= 8∠36.87° A', '(3.6 − j4.8) + (6.4 + j4.8)', '6 + 8 = 14 A', '24∠−53.13° V'):
        onpage(txt)
    # slide 5: 9 A into 6 Ω and 3 Ω; two impedances
    s5 = S['s5']
    at('slide 5 v = i_s R1R2/(R1 + R2) (V)', 9 * 6 * 3 / (6 + 3), s5['v'], 9)
    at('slide 5 i1 = R2 i_s/(R1 + R2) (A)', 3 * 9 / 9, s5['i1'], 9); at('slide 5 i2 = R1 i_s/(R1 + R2) (A)', 6 * 9 / 9, s5['i2'], 9)
    at('slide 5 i1 by conductances (A)', shares([1 / 6, 1 / 3], 9)[0], s5['i1'], 9); at('slide 5 KCL i1 + i2 (A)', s5['i1'] + s5['i2'], 9, 9)
    z1 = -3j * 10 / (4 - 3j)
    at('slide 5 |Z2 I_s/(Z1 + Z2)| (A)', abs(z1), s5['z']['i1']['mag'], 9); at('slide 5 ∠Z2 I_s/(Z1 + Z2) (°, 2 dp)', deg(z1), s5['z']['i1']['deg'], 2)
    at('slide 5 two-impedance form = worked I_R (A)', abs(z1 - ir), 0.0, 9)
    for txt in ('v = 9 × 6 × 3 / 9 = 18 V', 'i₁ = 3 × 9 / 9 = 3 A', 'i₂ = 6 × 9 / 9 = 6 A', '3 + 6 = 9 A', '(4 − j3) = 6∠−53.13° A'):
        onpage(txt)
    # exit ticket
    hand = (shares([1 / 4, 1 / 12], 12)[0], shares([2, 3, 5], 20)[1], 1 / ((1 / 100) * (101 - 1) / 1), abs(4j / (3 + 4j) * 10))
    for k, (anchor, h) in enumerate(zip(('What is the current in the 4 Ω, in A?', 'in the 3 ℧ branch, in A?', 'makes it read 101 mA full scale?', '|, in A?'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    # lab and experiments
    lab = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_DEF = (\{[^}]*\});', t).group(1) + '))']))
    li = shares([1 / r for r in lab['R']], lab['I'])
    at('lab opens: i1 (A)', li[0], 6, 9); at('lab opens: i2 (A)', li[1], 4, 9); at('lab opens: i3 (A)', li[2], 2, 9)
    at('lab opens: v (V)', lab['I'] / sum(1 / r for r in lab['R']), 12, 9)
    e = S['exp']
    at('exp 1 equal shares of 12 A (A)', shares([0.1, 0.1, 0.1], 12)[0], e['e1']['i'], 9)
    e2 = shares([1 / 10, 1 / 5, 1 / 10], 12)
    at('exp 2 Y_eq (℧)', 1 / 10 + 1 / 5 + 1 / 10, e['e2']['Yeq'], 9)
    for k in range(3):
        at('exp 2 i%d (A)' % (k + 1), e2[k], e['e2']['i'][k], 9)
    e3, e3b = shares([1 / 2, 1 / 4, 1 / 4], 12), shares([1 / 2, 1 / 4, 1 / 4], 6)
    for k in range(3):
        at('exp 3 i%d at 12 A (A)' % (k + 1), e3[k], e['e3']['i'][k], 9); at('exp 3 i%d at 6 A (A)' % (k + 1), e3b[k], e['e3']['half'][k], 9)
    at('exp 3 i1/i2 at 12 A', e3[0] / e3[1], e['e3']['ratio'], 9); at('exp 3 i1/i2 at 6 A', e3b[0] / e3b[1], e['e3']['ratio'], 9)
    at('exp 4 R2 = 1/(Y1 + Y3) for half of 12 A (Ω)', 1 / (1 / 6 + 1 / 6), e['e4']['R2'], 9); at('exp 4 check: i2 (A)', shares([1 / 6, 1 / 3, 1 / 6], 12)[1], 6, 9)
    for txt in ('4 A each', 'i₂ = 0.2/0.4 × 12 = 6 A', '12 A gives 6, 3 and 3 A', 'R₂ = 3 Ω'):
        onpage(txt)
    # Your turn (decision D1): 6∠0° A into 0.4 ℧ and j0.3 ℧; the named mistakes add the magnitudes or misplace the angle
    yq = 0.4 + 0.3j
    ytr, ytc = 0.4 / yq * 6, 0.3j / yq * 6
    your_turn(lec, t, {'r': abs(ytr), 'c': abs(ytc), 'a': deg(ytc)}, {'r': [0.4 * 6 / 0.7], 'c': [0.3 * 6 / 0.7], 'a': [90.0, deg(yq)]})


def c13_superposition():
    """C13 Linearity and Superposition v1.1.0 (Week 4, C13_Superposition/): the predict question, slide 1's 4 Ω v-i line
    (homogeneity, additivity, the graph's scale, the source line), slide 2's nodal solution and linearity constants, slide
    3's one-source parts (an open, then a short, Y_eq), slide 4's signed currents, the powers and the cross term, the worked
    example with two voltage sources and its KCL check, the exit ticket, the lab's opening values and the experiments, by
    hand (a nodal equation solved here, parallel resistances, the divider), never by the lecture's JavaScript. Each value
    written in the lecture's SHOWN constant is compared at the decimals the page prints; the exit answers with the page's
    data-ans; and each hand value, printed the page's way, must appear in the page's markup."""
    lec = 'C13_Superposition'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def node(v, i, ra, rb):
        """Node a's voltage (V): v (V) through ra (Ω) to node a, i (A) into node a, rb (Ω) to the bottom; KCL at a solved,
        (va - v)/ra + va/rb - i = 0."""
        return (v / ra + i) / (1 / ra + 1 / rb)

    def par(a, c):
        """Two resistances in parallel (Ω)."""
        return 1 / (1 / a + 1 / c)
    # predict: 12 V alone gives 9 V, 2 A alone gives 6 V (the slide 2 circuit)
    p = S['pre']
    at('predict: 12 V alone (V)', node(12, 0, 4, 12), p['vs'], 9); at('predict: 2 A alone (V)', node(0, 2, 4, 12), p['is'], 9)
    at('predict: both (V)', node(12, 2, 4, 12), p['va'], 9)
    # slide 1: a 4 Ω resistor drawn at 100 px per A and 18 px per V from (110, 280)
    s1 = S['s1']
    for k, (i, v) in enumerate(s1['homog']):
        at('slide 1 v = 4i at %g A (V)' % i, 4 * i, v, 9)
        at('slide 1 dot x at %g A (px)' % i, 110 + 100 * i, s1['dots'][k][0], 9); at('slide 1 dot y at %g V (px)' % v, 280 - 18 * 4 * i, s1['dots'][k][1], 9)
    at('slide 1 additivity 4 × (1 + 2) (V)', 4 * (1 + 2), s1['add'][2], 9); at('slide 1 additivity 4 + 8 (V)', 4 * 1 + 4 * 2, s1['add'][2], 9)
    at('slide 1 line slope (Ω)', (280 - s1['end'][1]) / 18 / ((s1['end'][0] - 110) / 100), 4, 9); at('slide 1 12 V source line y (px)', 280 - 18 * 12, s1['srcY'], 9)
    for txt in ('resistor, 4 Ω', '1 A gives 4 V,', 'so 2 A gives 8 V', '1 + 2 A gives 12 V', 'v = 12 V for any i,'):
        onpage(txt)
    # slide 2: 12 V through 4 Ω to node a, 2 A into node a, 12 Ω to the bottom
    s2 = S['s2']
    va = node(12, 2, 4, 12)
    at('slide 2 v_a (V)', va, s2['va'], 9); at('slide 2 KCL i1 + 2 - i2 (A)', (12 - va) / 4 + 2 - va / 12, 0.0, 9)
    at('slide 2 v_a/3 (V)', va / 3, s2['third'], 9); at('slide 2 12/4 + 2 (A)', 12 / 4 + 2, s2['third'], 9)
    at('slide 2 k1 = R2/(R1 + R2)', 12 / (4 + 12), s2['k1'], 9); at('slide 2 k2 = R1 R2/(R1 + R2) (Ω)', par(4, 12), s2['k2'], 9)
    at('slide 2 part from 12 V (V)', node(12, 0, 4, 12), s2['parts'][0], 9); at('slide 2 part from 2 A (V)', node(0, 2, 4, 12), s2['parts'][1], 9)
    for txt in ('i₁ + 2 = i₂', '0.75 = 12/(4 + 12) and 3 Ω = 4 × 12/(4 + 12)', '12 V gives 0.75 × 12 = 9 V;  2 A gives 3 × 2 = 6 V;  9 + 6 = 15 V'):
        onpage(txt)
    # slide 3: one source at a time
    s3 = S['s3']
    yeq = 1 / 4 + 1 / 12
    at('slide 3 v_a′, I_s open (V)', 12 * 12 / (4 + 12), s3['va1'], 9); at('slide 3 Y_eq (℧, 3 dp)', yeq, s3['Yeq'], 3)
    at('slide 3 v_a″ = I_s/Y_eq, V_s shorted (V)', 2 / yeq, s3['va2'], 9); at('slide 3 v_a′ + v_a″ = v_a (V)', 12 * 12 / 16 + 2 / yeq, node(12, 2, 4, 12), 9)
    at('slide 3 v_a (V)', 12 * 12 / 16 + 2 / yeq, s3['va'], 9)
    at('slide 3 bar of v_a′ (px)', 16 * 9, s3['bars'][0], 9); at('slide 3 bar of v_a″ (px)', 16 * 6, s3['bars'][1], 9)
    at('slide 3 dots: V_s alone (A)', 12 / 16, s3['dot']['vs'], 9); at('slide 3 dots: R1 with I_s alone (A)', 2 * 12 / 16, s3['dot']['r1'], 9)
    at('slide 3 dots: R2 with I_s alone (A)', 2 * 4 / 16, s3['dot']['r2'], 9)
    for txt in ('= 1/4 + 1/12 = 0.333 ℧', '= 2 / 0.333', '= 15 V, as slide 2 found'):
        onpage(txt)
    # slide 4: signs and power
    s4 = S['s4']
    i1a, i1b = (12 - node(12, 0, 4, 12)) / 4, (0 - node(0, 2, 4, 12)) / 4
    at('slide 4 i1′ (A)', i1a, s4['i1a'], 9); at('slide 4 i1″ (A)', i1b, s4['i1b'], 9); at('slide 4 the 1.5 A through R1 (A)', 2 * 12 / 16, s4['split'], 9)
    at('slide 4 i1 = i1′ + i1″ (A)', i1a + i1b, s4['i1'], 9); at('slide 4 i1 = (12 - v_a)/4 (A)', (12 - va) / 4, s4['i1'], 9)
    at('slide 4 P = v_a²/R2 (W)', va ** 2 / 12, s4['P'], 9); at('slide 4 P1 (W)', 9 ** 2 / 12, s4['P1'], 9); at('slide 4 P2 (W)', 6 ** 2 / 12, s4['P2'], 9)
    at('slide 4 P1 + P2 (W)', 9 ** 2 / 12 + 6 ** 2 / 12, s4['Psum'], 9); at('slide 4 cross term 2 × 9 × 6/12 (W)', 2 * 9 * 6 / 12, s4['cross'], 9)
    at('slide 4 P - (P1 + P2) (W)', va ** 2 / 12 - 9 ** 2 / 12 - 6 ** 2 / 12, s4['cross'], 9)
    for k, w in enumerate((va ** 2 / 12, 9 ** 2 / 12, 6 ** 2 / 12)):
        at('slide 4 power bar %d (px, 6 px per W)' % (k + 1), 6 * w, s4['bars'][k], 9)
    for txt in ('= 0.75 − 1.5 = −0.75 A', '= 15²/12 = 18.75 W', '= 6.75 + 3 = 9.75 W', '2 × 9 × 6/12 = 9 W', 'check: (12 − 15)/4 = −0.75 A'):
        onpage(txt)
    # worked: 10 V through 2 Ω, 6 V through 4 Ω, 4 Ω from node a to the bottom
    w = S['worked']
    wn = lambda v1, v2: (v1 / 2 + v2 / 4) / (1 / 2 + 1 / 4 + 1 / 4)
    at('worked R2 ∥ R3 (Ω)', par(4, 4), w['par23'], 9); at('worked R1 ∥ R3 (Ω, 2 dp)', par(2, 4), w['par13'], 2)
    at('worked v_a′ = 10 × 2/(2 + 2) (V)', 10 * par(4, 4) / (2 + par(4, 4)), w['va1'], 9); at('worked v_a″ (V)', 6 * par(2, 4) / (4 + par(2, 4)), w['va2'], 9)
    at('worked v_a′ by the nodal equation (V)', wn(10, 0), w['va1'], 9); at('worked v_a″ by the nodal equation (V)', wn(0, 6), w['va2'], 9)
    at('worked v_a (V)', wn(10, 6), w['va'], 9)
    vw = wn(10, 6)
    for k, (what, x) in enumerate((('(v_a - 10)/2', (vw - 10) / 2), ('v_a/4', vw / 4), ('(v_a - 6)/4', (vw - 6) / 4))):
        at('worked KCL term %s (A)' % what, x, w['kcl'][k], 9)
    at('worked KCL sum (A)', (vw - 10) / 2 + vw / 4 + (vw - 6) / 4, 0.0, 9)
    at('worked 6 V doubled: its part (V)', wn(0, 12), w['doubled'], 9); at('worked 6 V doubled: v_a (V)', wn(10, 12), w['vaDoubled'], 9)
    for txt in ('= 10 × 2/(2 + 2) = 5 V', '= 6 × 1.33/(4 + 1.33) = 1.5 V', '= −1.75 + 1.625 + 0.125 = 0 A', '= 5 + 3 = 8 V'):
        onpage(txt)
    # exit ticket
    hand = (0.75 * 8 + 3 * 1, 4 + (-1), (3 + 1) ** 2 * 2, node(24, 2, 4, 12))
    for k, (anchor, h) in enumerate(zip(('With V<sub>s</sub> = 8 V and I<sub>s</sub> = 1 A', 'Two sources give parts of 4 V and −1 V', 'A 2 Ω resistor gets 3 A', 'V<sub>s</sub> is doubled to 24 V'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    # lab and experiments
    lab = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_DEF = (\{[^}]*\});', t).group(1) + '))']))
    at('lab opens: part from V_s (V)', node(lab['V'], 0, lab['R1'], lab['R2']), 9, 9); at('lab opens: part from I_s (V)', node(0, lab['I'], lab['R1'], lab['R2']), 6, 9)
    at('lab opens: v_a (V)', node(lab['V'], lab['I'], lab['R1'], lab['R2']), 15, 9); at('lab opens: P in R2 (W)', 15 ** 2 / lab['R2'], 18.75, 9)
    e = S['exp']
    at('exp 1 V_s alone (V)', node(12, 0, 4, 12), e['e1']['va1'], 9); at('exp 1 I_s alone (V)', node(0, 2, 4, 12), e['e1']['va2'], 9); at('exp 1 both (V)', node(12, 2, 4, 12), e['e1']['va'], 9)
    at('exp 2 V_s 24 V: its part (V)', node(24, 0, 4, 12), e['e2']['va1'], 9); at('exp 2 v_a (V)', node(24, 2, 4, 12), e['e2']['va'], 9)
    at('exp 3 P (W)', node(12, 2, 4, 12) ** 2 / 12, e['e3']['P'], 9); at('exp 3 P1 (W)', node(12, 0, 4, 12) ** 2 / 12, e['e3']['P1'], 9)
    at('exp 3 P2 (W)', node(0, 2, 4, 12) ** 2 / 12, e['e3']['P2'], 9); at('exp 3 P1 + P2 (W)', node(12, 0, 4, 12) ** 2 / 12 + node(0, 2, 4, 12) ** 2 / 12, e['e3']['sum'], 9)
    at('exp 4 v_a′ (V)', node(12, 0, 6, 3), e['e4']['va1'], 9); at('exp 4 6 ∥ 3 (Ω)', par(6, 3), e['e4']['par'], 9)
    at('exp 4 v_a″ (V)', node(0, 3, 6, 3), e['e4']['va2'], 9); at('exp 4 v_a (V)', node(12, 3, 6, 3), e['e4']['va'], 9)
    for txt in ('= 12 × 3/9 = 4 V', '6 ∥ 3 = 2 Ω) = 6 V', 'v<sub>a</sub> goes from 15 V to 24 V', '18.75 W with both on, 6.75 W and 3 W separately'):
        onpage(txt)
    # Your turn (decision D1): slide 2's circuit with 20 V, 5 Ω, 3 A, 20 Ω; the named mistakes: R1 on top of the divider,
    # R1 left out (the voltage source opened), R1 and R2 in series, and the sum of those wrong parts
    your_turn(lec, t, {'p1': node(20, 0, 5, 20), 'p2': node(0, 3, 5, 20), 'va': node(20, 3, 5, 20)},
              {'p1': [20 * 5 / 25], 'p2': [3 * 20, 3 * 25], 'va': [20 * 5 / 25 + 3 * 20]})


def c14_sourcetransformation():
    """C14 Source Transformation v1.1.0 (Week 4, C14_SourceTransformation/): the predict question, slide 1's voltage form
    (KVL terminal line, open and short end points, the 4 Ω load point and the graph's scale), slide 2's current form (KCL,
    the same line when V_s = R I_s, the check with 4 Ω), slide 3's power inside R open and shorted, the worked example (a
    nodal solve of the first circuit, then each transform), slide 5's phasor transform and admittance (complex arithmetic
    here), the exit ticket, the lab's opening values and the experiments, by hand, never by the lecture's JavaScript. Each
    value written in the lecture's SHOWN constant is compared at the decimals the page prints; the exit answers with the
    page's data-ans; the Your-turn problem (30 V with 6 Ω, then 3 Ω and R_L = 3 Ω across the terminals) by a direct solve
    of the untransformed circuit; and each hand value, printed the page's way, must appear in the page's markup."""
    lec = 'C14_SourceTransformation'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def vform(v, r, rl):
        """Voltage form: v (V) in series with r (Ω) feeding rl (Ω); KVL v - r i - vl = 0. Returns (i, vl, power in r)."""
        i = v / (r + rl)
        return i, i * rl, i * i * r

    def iform(i_s, r, rl):
        """Current form: i_s (A) in parallel with r (Ω) feeding rl (Ω); KCL i_s = vl/r + vl/rl. Returns (i, vl, power in r)."""
        vl = i_s / (1 / r + 1 / rl)
        return vl / rl, vl, (vl / r) ** 2 * r

    def par(a, c):
        """Two resistances in parallel (Ω)."""
        return 1 / (1 / a + 1 / c)

    def worked(rl):
        """The worked example's first circuit: 18 V through 3 Ω to node a, 6 Ω from a down, 2 Ω from a to node b, 3 A into
        node b, rl from b down. Nodal equations solved by Cramer's rule; returns (va, vb) in V."""
        g11, g12, g22 = 1 / 3 + 1 / 6 + 1 / 2, -1 / 2, 1 / 2 + 1 / rl
        r1, r2 = 18 / 3, 3.0
        det = g11 * g22 - g12 * g12
        return (r1 * g22 - g12 * r2) / det, (g11 * r2 - g12 * r1) / det
    # predict: 12 V with 4 Ω, or 3 A with 4 Ω, feeding 4 Ω
    p = S['pre']
    at('predict: I_s = 12/4 (A)', 12 / 4, p['Is'], 9); at('predict: load current, voltage form (A)', vform(12, 4, 4)[0], p['i'], 9)
    at('predict: load current, current form (A)', iform(3, 4, 4)[0], p['i'], 9)
    # slide 1: the voltage form's terminal line on 66 px per A and 15 px per V from (380, 262)
    s1 = S['s1']
    i1, v1, _ = vform(12, 4, 4)
    at('slide 1 open-circuit v = V_s (V)', 12 - 4 * 0, s1['open'], 9); at('slide 1 short-circuit i = V_s/R (A)', 12 / 4, s1['short'], 9)
    at('slide 1 4 Ω load i (A)', i1, s1['i'], 9); at('slide 1 4 Ω load v (V)', v1, s1['v'], 9); at('slide 1 KVL 12 - 4i - v (V)', 12 - 4 * i1 - v1, 0.0, 9)
    gx = lambda i: 380 + 66 * i
    gy = lambda v: 262 - 15 * v
    at('slide 1 open point y (px)', gy(12), s1['ends'][0][1], 9); at('slide 1 short point x (px)', gx(3), s1['ends'][1][0], 9)
    at('slide 1 load point x (px)', gx(i1), s1['load'][0], 9); at('slide 1 load point y (px)', gy(v1), s1['load'][1], 9)
    for txt in ('v = 12 − 4i', 'open: 12 V', 'short: 3 A', 'a 4 Ω load: i = 12/(4 + 4) = 1.5 A', 'and v = 6 V, a point on the same line'):
        onpage(txt)
    # slide 2: the current form
    s2 = S['s2']
    i2, v2, _ = iform(3, 4, 4)
    at('slide 2 R I_s = 4 × 3 (V)', 4 * 3, s2['Vs'], 9); at('slide 2 4 ∥ 4 (Ω)', par(4, 4), s2['par'], 9)
    at('slide 2 load v (V)', v2, s2['v'], 9); at('slide 2 load i (A)', i2, s2['i'], 9); at('slide 2 KCL 3 - v/4 - i (A)', 3 - v2 / 4 - i2, 0.0, 9)
    for k, i in enumerate((0, 0.5, 1.5, 3)):
        at('slide 2 same line at %g A: R I_s - R i vs V_s - R i (V)' % i, 4 * 3 - 4 * i, 12 - 4 * i, 9)
    for txt in ('12 V = 4 Ω × 3 A', '4 Ω load: v = 3 × (4 ∥ 4) = 3 × 2 = 6 V,', 'i = 1.5 A'):
        onpage(txt)
    # slide 3: inside R, open and shorted
    s3 = S['s3']
    at('slide 3 open: voltage form R power (W)', vform(12, 4, 1e15)[2], s3['pOpenV'], 9); at('slide 3 open: current form R power (W)', iform(3, 4, 1e15)[2], s3['pOpenI'], 9)
    at('slide 3 short: i (A)', vform(12, 4, 0)[0], s3['short'], 9); at('slide 3 short: voltage form R power (W)', vform(12, 4, 0)[2], s3['pShortV'], 9)
    at('slide 3 short: current form R power (W)', iform(3, 4, 1e-15)[2], s3['pShortI'], 9); at('slide 3 open: both read v (V)', vform(12, 4, 1e15)[1], s3['openV'], 6)
    for txt in ('current form R carries 3 A: 3² × 4 = 36 W', 'Inside, voltage form R: 36 W;'):
        onpage(txt)
    # worked example
    w = S['worked']
    va, vb = worked(4)
    at('worked nodal v_b (V)', vb, w['vb'], 9); at('worked nodal i_L = v_b/4 (A)', vb / 4, w['iL'], 9)
    at('worked KCL at b: (va - vb)/2 + 3 - vb/4 (A)', (va - vb) / 2 + 3 - vb / 4, 0.0, 9)
    at('worked 18/3 (A)', 18 / 3, w['I1'], 9); at('worked 3 ∥ 6 (Ω)', par(3, 6), w['par'], 9); at('worked 6 × 2 (V)', 6 * par(3, 6), w['V2'], 9)
    at('worked 2 + 2 (Ω)', par(3, 6) + 2, w['Rs'], 9); at('worked 12/4 (A)', 6 * par(3, 6) / (par(3, 6) + 2), w['I2'], 9)
    at('worked 3 + 3 (A)', 6 * par(3, 6) / (par(3, 6) + 2) + 3, w['Isum'], 9); at('worked 6 × 4/(4 + 4) (A)', 6 * 4 / (4 + 4), w['iL'], 9)
    at('worked nodal v_a (V)', va, w['va'], 9); at('worked KCL at a, 6 × (1/3 + 1/6 + 1/2) (coefficient of v_a)', 6 * (1 / 3 + 1 / 6 + 1 / 2), w['six'], 9)
    at('worked KCL at a, 6 × (18/3 + 12/2) (V)', 6 * (18 / 3 + vb / 2), w['sixVa'], 9)
    at('worked KCL at a: (va - 18)/3 + va/6 + (va - vb)/2 (A)', (va - 18) / 3 + va / 6 + (va - vb) / 2, 0.0, 9)
    for txt in ('18/3 = 6 A', '3 Ω ∥ 6 Ω = 18/9 = 2 Ω', '6 × 2 = 12 V', '2 Ω + 2 Ω in series = 4 Ω', '3 A + 3 A = 6 A', '(12 − 12)/2 + 3 = 12/4', '= 72, v', ' = 12 V; then KCL at b'):
        onpage(txt)
    # slide 5: phasors
    f = S['s5']
    z = complex(3, 4)
    i_s, y = 10 / z, 1 / z
    at('slide 5 |Z| (Ω)', abs(z), f['Zmag'], 9); at('slide 5 angle of Z (°, 2 dp)', math.degrees(cmath.phase(z)), f['Zang'], 2)
    at('slide 5 |I_s| (A)', abs(i_s), f['Imag'], 9); at('slide 5 angle of I_s (°, 2 dp)', math.degrees(cmath.phase(i_s)), f['Iang'], 2)
    at('slide 5 Re I_s (A)', i_s.real, f['Ire'], 9); at('slide 5 Im I_s (A)', i_s.imag, f['Iim'], 9)
    at('slide 5 Re Y (℧)', y.real, f['Yre'], 9); at('slide 5 Im Y (℧)', y.imag, f['Yim'], 9); at('slide 5 |Y| (℧)', abs(y), f['Ymag'], 9)
    at('slide 5 dependent: 2/5', 2 / 5, f['dep'][2], 9)
    for txt in ('5∠53.13° Ω', '2∠−53.13° A', '1.2 − j1.6 A', '0.12 − j0.16 ℧', '0.2∠−53.13° ℧'):
        onpage(txt)
    # exit ticket
    hand = (20 / 5, 3 * 6, worked(12)[1] / 12, iform(3, 6, 1e15)[2])
    for k, (anchor, h) in enumerate(zip(('20 V in series with 5 Ω', '3 A in parallel with 6 Ω is transformed', 'is changed to 12 Ω', 'terminals open'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 6); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 6)
    # lab and experiments
    lab = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_DEF = (\{[^}]*\});', t).group(1) + '))']))
    li, lv, lp = vform(lab['V'], lab['R'], lab['RL'])
    at('lab opens: I_s (A)', lab['V'] / lab['R'], 3, 9); at('lab opens: load i (A)', li, 1.5, 9); at('lab opens: load v (V)', lv, 6, 9); at('lab opens: power in R (W)', lp, 9, 9)
    e = S['exp']
    at('exp 1 v (V)', vform(12, 4, 4)[1], e['e1']['v'], 9); at('exp 1 i (A)', iform(3, 4, 4)[0], e['e1']['i'], 9)
    at('exp 2 40 Ω: voltage form R (W, 1 dp)', vform(12, 4, 40)[2], e['e2']['hi']['PV'], 1); at('exp 2 40 Ω: current form R (W, 0 dp)', iform(3, 4, 40)[2], e['e2']['hi']['PI'], 0)
    at('exp 2 0.5 Ω: voltage form R (W, 0 dp)', vform(12, 4, 0.5)[2], e['e2']['lo']['PV'], 0); at('exp 2 0.5 Ω: current form R (W, 1 dp)', iform(3, 4, 0.5)[2], e['e2']['lo']['PI'], 1)
    at('exp 3 I_s at 4 Ω (A)', 12 / 4, e['e3']['from'], 9); at('exp 3 I_s at 6 Ω (A)', 12 / 6, e['e3']['to'], 9)
    at('exp 4 I_s (A)', 20 / 5, e['e4']['Is'], 9); at('exp 4 i (A)', iform(4, 5, 20)[0], e['e4']['i'], 9); at('exp 4 v (V)', vform(20, 5, 20)[1], e['e4']['v'], 9)
    for txt in ('Both forms give 6 V and 1.5 A at the load.', 'drops from 3 A to 2 A', '= 4 A; i = 20/25 = 0.8 A; v = 0.8 × 20 = 16 V'):
        onpage(txt)
    # Your turn: solved without the transform: 3 ∥ 3 at the terminals, then the series loop
    load = par(3, 3)
    i_src = 30 / (6 + load)
    v_ab = i_src * load
    your_turn(lec, t, {'is': 30 / 6, 'rp': par(6, 3), 'il': v_ab / 3}, {'is': [30 * 6], 'rp': [6 + 3], 'il': [5 * 3 / (2 + 3), 30 / 3]})
    at('your turn: transformed i_L = 5 × 2/(2 + 3) equals the direct v_ab/3 (A)', 5 * par(6, 3) / (par(6, 3) + 3), v_ab / 3, 9)


def c15_theveninnorton():
    """C15 Thévenin and Norton v1.0.0 (Week 5, C15_TheveninNorton/): the predict question, slide 3's Type 1 circuit (V_oc and
    I_sc by a nodal solve of the whole circuit, R_Th with the sources off), slide 4's Type 2 circuit (KCL at node 1 with the
    dependent source 0.5i_x, open and shorted, solved as a linear system), slide 5's Type 3 circuit (a 1 A test source, KCL
    at node 1 and KVL, solved as a linear system), slide 6's load table and power peak, the exit ticket, the lab's opening values
    and the experiments, by hand, never by the lecture's JavaScript. Each value written in the lecture's SHOWN constant is
    compared at the decimals the page prints; the exit answers with the page's data-ans; and each hand value, printed the
    page's way, must appear in the page's markup."""
    lec = 'C15_TheveninNorton'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def solve2(a11, a12, a21, a22, r1, r2):
        """Two linear equations a11 x + a12 y = r1, a21 x + a22 y = r2 by Cramer's rule; returns (x, y)."""
        det = a11 * a22 - a12 * a21
        return (r1 * a22 - a12 * r2) / det, (a11 * r2 - r1 * a21) / det

    def type1(v, i_s, rl):
        """Slide 3's circuit: v (V) through 6 Ω to node 1, 3 Ω from node 1 down, i_s (A) into node 1, 6 Ω from node 1 to a, rl (Ω) across a-b
        (None for open). Nodes 1 and a, KCL by conductances; returns (v_1, v_a) in V."""
        g_l = 0.0 if rl is None else 1 / rl
        return solve2(1 / 6 + 1 / 3 + 1 / 6, -1 / 6, -1 / 6, 1 / 6 + g_l, v / 6 + i_s, 0.0)

    def par(a, c):
        """Two resistances in parallel (Ω)."""
        return 1 / (1 / a + 1 / c)
    # predict: 16 V open, 2 A shorted, 8 Ω load
    p = S['pre']
    at('predict R_Th = 16/2 (Ω)', 16 / 2, p['RTh'], 9); at('predict i into 8 Ω (A)', 16 / (16 / 2 + 8), p['i'], 9)
    # slide 3, Type 1: nodal solve, open and with a near-short at a-b
    a = S['t1']
    vx_o, va_o = type1(36, 2, None)
    vx_s, va_s = type1(36, 2, 1e-12)
    isc = va_s / 1e-12
    r_off = par(6, 3) + 6
    at('slide 3 open: v_1 (V)', vx_o, a['v1'], 9); at('slide 3 V_oc = v_a open (V)', va_o, a['Voc'], 9)
    at('slide 3 I_sc (A)', isc, a['Isc'], 6); at('slide 3 R_Th, sources off (Ω)', r_off, a['RTh'], 9)
    at('slide 3 V_oc/I_sc (Ω)', va_o / isc, a['RTh'], 6); at('slide 3 36/6 (A)', 36 / 6, a['I1'], 9); at('slide 3 6 + 2 (A)', 36 / 6 + 2, a['Isum'], 9)
    at('slide 3 6 ∥ 3 (Ω)', par(6, 3), a['par'], 9)
    for txt in ('6 A + 2 A = 8 A', 'into 6 ∥ 3 = 2 Ω', '16/(2 + 6) = 2 A', '6 ∥ 3 + 6 = 8 Ω', '16/2 = 8 Ω'):
        onpage(txt)
    # slide 4, Type 2: unknowns v_1 and i_x. i_x = (24 - v_1)/6 -> v_1 + 6 i_x = 24; KCL at node 1: 1.5 i_x - v_1/4 (- v_1/2 shorted) = 0
    c = S['t2']
    vx2, ix2 = solve2(1.0, 6.0, -1 / 4, 1.5, 24.0, 0.0)
    vx2s, ix2s = solve2(1.0, 6.0, -1 / 4 - 1 / 2, 1.5, 24.0, 0.0)
    at('slide 4 open: v_1 = V_oc (V)', vx2, c['Voc'], 9); at('slide 4 shorted: v_1 (V)', vx2s, c['v1s'], 9)
    at('slide 4 I_sc = v_1/2 (A)', vx2s / 2, c['Isc'], 9); at('slide 4 R_Th = V_oc/I_sc (Ω)', vx2 / (vx2s / 2), c['RTh'], 9)
    at('slide 4 wrong R_Th, dependent source off (Ω)', par(6, 4) + 2, c['wrong'], 9)
    at('slide 4 KCL check open: i_x + 0.5 i_x - v_1/4 (A)', 1.5 * ix2 - vx2 / 4, 0.0, 9)
    for txt in ('not 6 ∥ 4 + 2 = 4.4 Ω', '= 12/3 = 4 Ω', '= 6/2 = 3 A'):
        onpage(txt)
    # slide 5, Type 3: unknowns v_1 and v_ab. KCL at node 1: v_1/4 + 0.25 v_ab = 1; KVL: v_ab - v_1 = 2 × 1
    d = S['t3']
    vx3, vab3 = solve2(1 / 4, 0.25, -1.0, 1.0, 1.0, 2.0)
    at('slide 5 v_1 (V)', vx3, d['v1'], 9); at('slide 5 v_ab (V)', vab3, d['vab'], 9); at('slide 5 R_Th = v_ab/1 A (Ω)', vab3 / 1, d['RTh'], 9)
    at('slide 5 wrong R_Th, dependent source ignored (Ω)', 2 + 4, d['wrong'], 9)
    for txt in ('= 3 V/1 A = 3 Ω', 'not 2 + 4 = 6 Ω', 'gain 0.25 ℧'):
        onpage(txt)
    # slide 6: the load table, the bars (7 px per W) and the peak
    f = S['s6']
    best = max(range(1, 4001), key=lambda k: (16 / (8 + k / 100)) ** 2 * k / 100) / 100
    for row in f['rows']:
        rl = row[0]
        il = 16 / (8 + rl)
        at('slide 6 i_L at %g Ω (A, 2 dp)' % rl, il, row[1], 2); at('slide 6 v_L at %g Ω (V, 2 dp)' % rl, il * rl, row[2], 2)
        at('slide 6 P_L at %g Ω (W, 2 dp)' % rl, il * il * rl, row[3], 2); at('slide 6 bar height at %g Ω (px, 1 dp)' % rl, il * il * rl * 7, row[4], 1)
        onpage('%.2f' % il); onpage('%.2f' % (il * il * rl))
    at('slide 6 peak load by search (Ω)', best, f['peak']['RL'], 9); at('slide 6 peak power 16²/(4 × 8) (W)', 16 ** 2 / (4 * 8), f['peak']['P'], 9)
    # exit ticket
    hand = (10 / 2, 16 / (8 + 24), 12 / 4, par(6, 4) + 2)
    for k, (anchor, h) in enumerate(zip(('V<sub>oc</sub> = 10 V', 'drives a 24 Ω load', 'Norton current of 12 V', 'turns the dependent source off'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 6); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 6)
    # lab and experiments: the original circuit by the nodal solve, the equivalent by hand
    lab = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_DEF = (\{[^}]*\});', t).group(1) + '))']))

    def both(v, i_s, rl):
        """Load current (A) in the original circuit (nodal solve) and in its Thévenin equivalent."""
        vth = type1(v, i_s, None)[1]
        return type1(v, i_s, rl)[1] / rl, vth / (r_off + rl), vth
    i1, i2, vth = both(lab['V'], lab['I'], lab['RL'])
    at('lab opens: load i, original (A)', i1, 1, 9); at('lab opens: load i, equivalent (A)', i2, 1, 9); at('lab opens: V_Th (V)', vth, 16, 9)
    e = S['exp']
    at('exp 1 i (A)', both(36, 2, 8)[0], e['e1']['i'], 9); at('exp 1 v (V)', both(36, 2, 8)[0] * 8, e['e1']['v'], 9)
    at('exp 2 peak power at 8 Ω (W)', both(36, 2, 8)[1] ** 2 * 8, e['e2']['P'], 9)
    at('exp 3 V_Th at 72 V (V)', both(72, 2, 8)[2], e['e3']['VTh'], 9); at('exp 3 R_Th (Ω)', r_off, e['e3']['RTh'], 9)
    at('exp 4 V_Th (V)', both(24, 1, 4)[2], e['e4']['VTh'], 9); at('exp 4 i_L, original (A, 2 dp)', both(24, 1, 4)[0], e['e4']['i'], 2)
    for txt in ('(72/6 + 2) × 2 = 28 V', '10/(8 + 4) = 0.83 A', 'Both give 1 A and 8 V.'):
        onpage(txt)
    # your turn (decision D1): 20 V through 4 Ω to node 1, 4 Ω down, 1 A in, 3 Ω to a, 7 Ω load
    v_open = solve2(1 / 4 + 1 / 4 + 1 / 3, -1 / 3, -1 / 3, 1 / 3, 20 / 4 + 1, 0.0)[1]
    r_yt = par(4, 4) + 3
    your_turn(lec, t, {'vth': v_open, 'rth': r_yt, 'il': v_open / (r_yt + 7)},
              {'vth': [20 * 4 / (4 + 4), 1 * par(4, 4)], 'rth': [4 + 4 + 3, par(4, 4), 4 + 3], 'il': [v_open / r_yt, v_open / 7]})


def c16_theveninnortonharder():
    """C16 Thévenin and Norton: Harder Cases v1.0.0 (Week 5, C16_TheveninNortonHarder/): every circuit is entered element by
    element into a small complex modified-nodal-analysis solver written here (resistors and impedances, independent
    sources, the four dependent sources, a 0 V ammeter for each controlling current) and solved by Gaussian elimination,
    never by the lecture's JavaScript or the page's formulas: V_oc with a-b open, I_sc through a 0 V short, Z_Th by a 1 A
    test current with the independent sources off (and by V_oc/I_sc); phasors compared in magnitude and angle as well as in
    rectangular form. Then the predict question, the exit ticket against the page's data-ans, the lab's R_Th formula
    against a test-source solve over its whole gain range, and the experiments. Each value written in the lecture's SHOWN
    constant is compared at the decimals the page prints; each hand value, printed the page's way, must appear in the
    page's markup."""
    lec = 'C16_TheveninNortonHarder'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def mna(elems, probe):
        """Solve a circuit by modified nodal analysis. Nodes are names, '0' is the bottom wire. Elements:
        ('Z', n1, n2, z) impedance; ('V', p, m, v, name) source with V(p) - V(m) = v (its current, from p through the source to
        m, is an unknown 'name'; a 0 V source is an ammeter); ('I', p, m, i) current i from p through the source to m;
        ('E', p, m, cp, cm, mu) VCVS V(p) - V(m) = mu (V(cp) - V(cm)); ('H', p, m, ctrl, r) CCVS V(p) - V(m) = r I(ctrl);
        ('G', p, m, cp, cm, g) VCCS g (V(cp) - V(cm)) from p through the source to m; ('F', p, m, ctrl, beta) CCCS beta I(ctrl)
        from p through the source to m. Returns the value of each probe: a node voltage or a source current."""
        nodes = sorted({n for e in elems for n in e[1:3] if isinstance(n, str)} - {'0'})
        vs = [e[4] if e[0] == 'V' else 'E%d' % k for k, e in enumerate(elems) if e[0] in 'VEH']
        idx = {n: k for k, n in enumerate(nodes)}
        jdx = {n: len(nodes) + k for k, n in enumerate(vs)}
        size = len(nodes) + len(vs)
        A = [[0j] * size for _ in range(size)]
        rhs = [0j] * size

        def add(r, c, v):
            """Add v at (row node/branch r, column c), skipping the bottom wire."""
            if r != '0' and c != '0':
                A[r][c] += v

        def node(n):
            """Row/column of node n ('0' for the bottom wire)."""
            return '0' if n == '0' else idx[n]
        k_e = 0
        for k, e in enumerate(elems):
            kind = e[0]
            if kind == 'Z':
                y = 1 / e[3]; p, m = node(e[1]), node(e[2])
                add(p, p, y); add(m, m, y); add(p, m, -y); add(m, p, -y)
            elif kind == 'I':
                p, m = node(e[1]), node(e[2])
                if p != '0':
                    rhs[p] -= e[3]
                if m != '0':
                    rhs[m] += e[3]
            elif kind == 'G':
                p, m, cp, cm = node(e[1]), node(e[2]), node(e[3]), node(e[4])
                add(p, cp, e[5]); add(p, cm, -e[5]); add(m, cp, -e[5]); add(m, cm, e[5])
            elif kind in 'VEH':
                j = jdx[e[4] if kind == 'V' else 'E%d' % k]
                p, m = node(e[1]), node(e[2])
                add(p, j, 1); add(m, j, -1); add(j, p, 1); add(j, m, -1)
                if kind == 'V':
                    rhs[j] = e[3]
                elif kind == 'E':
                    add(j, node(e[3]), -e[5]); add(j, node(e[4]), e[5])
                else:
                    A[j][jdx[e[3]]] -= e[4]
        for e in elems:
            if e[0] == 'F':
                p, m, jc = node(e[1]), node(e[2]), jdx[e[3]]
                if p != '0':
                    A[p][jc] += e[4]
                if m != '0':
                    A[m][jc] -= e[4]
        # Gaussian elimination with partial pivoting
        for c in range(size):
            piv = max(range(c, size), key=lambda r: abs(A[r][c]))
            A[c], A[piv] = A[piv], A[c]; rhs[c], rhs[piv] = rhs[piv], rhs[c]
            for r in range(c + 1, size):
                f = A[r][c] / A[c][c]
                if f:
                    for cc in range(c, size):
                        A[r][cc] -= f * A[c][cc]
                    rhs[r] -= f * rhs[c]
        x = [0j] * size
        for r in range(size - 1, -1, -1):
            x[r] = (rhs[r] - sum(A[r][cc] * x[cc] for cc in range(r + 1, size))) / A[r][r]
        return [x[idx[p]] if p in idx else x[jdx[p]] for p in probe]

    def thevenin(elems, off):
        """V_oc (a open), I_sc (a 0 V short from a to the bottom wire; current from a to b) and Z_Th (the independent voltage
        sources named in `off` set to zero, 1 A driven into a: Z_Th = V(a))."""
        voc = mna(elems, ['a'])[0]
        isc = mna(elems + [('V', 'a', '0', 0, 'short')], ['short'])[0]
        dead = [e[:3] + (0,) + e[4:] if e[0] == 'V' and e[4] in off else e for e in elems]
        z = mna(dead + [('I', '0', 'a', 1.0)], ['a'])[0]
        return voc, isc, z

    def deg(z):
        """Angle of z in degrees."""
        return math.degrees(cmath.phase(z))
    # predict: 10∠0° V open and 2∠−30° A shorted
    p = S['pre']
    zp = 10 / cmath.rect(2, math.radians(-30))
    at('predict |Z| = 10/2 (Ω)', abs(zp), p['Zmag'], 9); at('predict ∠Z (°)', deg(zp), p['Zang'], 9)
    at('predict R (Ω, 2 dp)', zp.real, p['R'], 2); at('predict X (Ω)', zp.imag, p['X'], 9)
    onpage('5∠30° Ω = 4.33 + j2.5 Ω')
    # slide 2: 18 V, 3 Ω to node 1, 6 Ω node 1 down (ammeter ix), CCVS 6 i_x (+ toward a), 4 Ω to a
    c2 = S['s2']
    s2 = [('V', 's', '0', 18.0, 'vs'), ('Z', 's', '1', 3.0), ('V', '1', 'm', 0.0, 'ix'), ('Z', 'm', '0', 6.0),
          ('H', 'n', '1', 'ix', 6.0), ('Z', 'n', 'a', 4.0)]
    voc, isc, z = thevenin(s2, {'vs'})
    v1_o, ix_o = mna(s2, ['1', 'ix']); v1_s, ix_s = mna(s2 + [('V', 'a', '0', 0, 'short')], ['1', 'ix'])
    at('slide 2 open: v_1 (V)', v1_o.real, c2['v1'], 9); at('slide 2 open: i_x (A)', ix_o.real, c2['ix'], 9); at('slide 2 V_oc (V)', voc.real, c2['Voc'], 9)
    at('slide 2 shorted: v_1 (V)', v1_s.real, c2['v1s'], 9); at('slide 2 shorted: i_x (A)', ix_s.real, c2['ixs'], 9); at('slide 2 I_sc (A)', isc.real, c2['Isc'], 9)
    at('slide 2 R_Th by a test current (Ω)', z.real, c2['RTh'], 9); at('slide 2 R_Th = V_oc/I_sc (Ω)', (voc / isc).real, c2['RTh'], 9)
    zw = mna([('Z', 's', '0', 1e-12), ('Z', 's', '1', 3.0), ('Z', '1', '0', 6.0), ('Z', '1', 'a', 4.0), ('I', '0', 'a', 1.0)], ['a'])[0]
    at('slide 2 wrong R_Th, dependent source off (Ω)', zw.real, c2['wrong'], 6)
    for txt in ('= 24/3 = 8 Ω', 'not 3 ∥ 6 + 4 = 6 Ω'):
        onpage(txt)
    # slide 3: 30 V, 5 Ω to node 1, 20 Ω node 1 down, 2 Ω node 1 to node 2, VCCS 0.25 v_1 from node 2 down, 3 Ω node 2 to a
    c3 = S['s3']

    def s3(g, v=30.0):
        """Slide 3's circuit (the lab) with gain g (℧) and source v (V)."""
        return [('V', 's', '0', v, 'vs'), ('Z', 's', '1', 5.0), ('Z', '1', '0', 20.0), ('Z', '1', '2', 2.0), ('G', '2', '0', '1', '0', g), ('Z', '2', 'a', 3.0)]
    voc, isc, z = thevenin(s3(0.25), {'vs'})
    v1_o, v2_o = mna(s3(0.25), ['1', '2']); v1_s, v2_s = mna(s3(0.25) + [('V', 'a', '0', 0, 'short')], ['1', '2'])
    at('slide 3 open: v_1 (V)', v1_o.real, c3['v1'], 9); at('slide 3 open: v_2 = V_oc (V)', v2_o.real, c3['v2'], 9); at('slide 3 V_oc (V)', voc.real, c3['v2'], 9)
    at('slide 3 shorted: v_1 (V)', v1_s.real, c3['v1s'], 9); at('slide 3 shorted: v_2 (V)', v2_s.real, c3['v2s'], 9); at('slide 3 I_sc (A)', isc.real, c3['Isc'], 9)
    at('slide 3 R_Th by a test current (Ω)', z.real, c3['RTh'], 9); at('slide 3 R_Th = V_oc/I_sc (Ω)', (voc / isc).real, c3['RTh'], 9)
    zw = thevenin(s3(0.0), {'vs'})[2]
    at('slide 3 wrong R_Th, dependent source off (Ω)', zw.real, c3['wrong'], 9)
    at('slide 3 dependent current, open (A)', 0.25 * v1_o.real, c3['Gopen'], 9); at('slide 3 dependent current, shorted (A)', 0.25 * v1_s.real, c3['Gshort'], 9)
    for txt in ('= 6/1 = 6 Ω', 'not 5 ∥ 20 + 2 + 3 = 9 Ω'):
        onpage(txt)
    # slide 4: 2 Ω a to node 1, 8 Ω node 1 down (ammeter ix), CCCS 3 i_x up into node 1, 4 Ω a down; a 1 V test source at a-b
    c4 = S['s4']
    s4 = [('Z', 'a', '1', 2.0), ('V', '1', 'm', 0.0, 'ix'), ('Z', 'm', '0', 8.0), ('F', '0', '1', 'ix', 3.0), ('Z', 'a', '0', 4.0)]
    voc4 = mna(s4 + [('Z', 'a', '0', 1e15)], ['a'])[0]
    v14, it_b, ix4 = mna(s4 + [('V', 'a', '0', 1.0, 'vt')], ['1', 'vt', 'ix'])
    it4 = -it_b                                  # MNA's source current runs from + through the source; i_test leaves + into a
    i1 = (1.0 - v14) / 2; i3 = 1.0 / 4
    z4 = mna(s4 + [('I', '0', 'a', 1.0)], ['a'])[0]
    ROWS.append((lec, 'slide 4 V_oc with no independent source (V)', abs(voc4), 0.0, abs(voc4) <= ABS_ZERO))
    at('slide 4 i_3 (A)', i3, c4['i3'], 9); at('slide 4 v_1 (V)', v14.real, c4['v1'], 9); at('slide 4 i_1, a to node 1 (A)', i1.real, c4['i1'], 9)
    at('slide 4 i_test (A)', it4.real, c4['it'], 9); at('slide 4 R_Th = 1/i_test (Ω)', (1 / it4).real, c4['RTh'], 9); at('slide 4 R_Th by a 1 A test current (Ω)', z4.real, c4['RTh'], 9)
    zw = mna([('Z', 'a', '1', 2.0), ('Z', '1', '0', 8.0), ('Z', 'a', '0', 4.0), ('I', '0', 'a', 1.0)], ['a'])[0]
    at('slide 4 wrong R_Th, dependent source ignored (Ω, 2 dp)', zw.real, c4['wrong'], 2)
    p_dep = 3 * ix4.real * v14.real              # 3 i_x pushes up into node 1: it delivers 3 i_x v_1
    p_res = abs(i1) ** 2 * 2 + abs(v14) ** 2 / 8 + 1.0 / 4
    at('slide 4 dependent source delivers (W)', p_dep, c4['Pdep'], 9); at('slide 4 resistors absorb (W)', p_res, c4['Pres'], 9)
    at('slide 4 circuit delivers to the test source (W)', -it4.real * 1.0, c4['Pout'], 9); at('slide 4 power balance: delivered − absorbed − out (W)', p_dep - p_res + it4.real, 0.0, 9)
    for txt in ('= 1/(−0.25) = −4 Ω', '(2 + 8) = 2.86 Ω', '= −0.25 A', '= 1.25 W', '0.75 A × 2 V = 1.5 W'):
        onpage(txt)
    # slide 5: 20∠0° V, 4 Ω to node 1, 250 µF node 1 down, 3 mH node 1 to a, ω = 1000 rad/s
    c5 = S['s5']
    w = 1000.0
    zc, zl = 1 / (1j * w * 250e-6), 1j * w * 3e-3
    at('slide 5 Z_C imaginary part (Ω)', zc.imag, c5['ZC'], 9); at('slide 5 Z_L imaginary part (Ω)', zl.imag, c5['ZL'], 9)
    s5 = [('V', 's', '0', 20.0, 'vs'), ('Z', 's', '1', 4.0), ('Z', '1', '0', zc), ('Z', '1', 'a', zl)]
    voc, isc, z = thevenin(s5, {'vs'})
    for nm, got, key in (('V_oc', voc, 'Voc'), ('I_sc', isc, 'Isc'), ('Z_Th', z, 'Z')):
        at('slide 5 %s real part' % nm, got.real, c5[key][0], 9); at('slide 5 %s imaginary part' % nm, got.imag, c5[key][1], 9)
    at('slide 5 |V_oc| (V, 2 dp)', abs(voc), c5['VocM'], 2); at('slide 5 ∠V_oc (°)', deg(voc), c5['VocA'], 9)
    at('slide 5 |I_sc| (A, 3 dp)', abs(isc), c5['IscM'], 3); at('slide 5 ∠I_sc (°, 2 dp)', deg(isc), c5['IscA'], 2)
    at('slide 5 |Z_Th| (Ω, 3 dp)', abs(z), c5['ZM'], 3); at('slide 5 ∠Z_Th (°, 2 dp)', deg(z), c5['ZA'], 2)
    at('slide 5 Z_Th = V_oc/I_sc, real (Ω)', (voc / isc).real, c5['Z'][0], 9); at('slide 5 Z_Th = V_oc/I_sc, imaginary (Ω)', (voc / isc).imag, c5['Z'][1], 9)
    at('slide 5 Y_N = 1/Z_Th, real (℧)', (1 / z).real, c5['Y'][0], 9); at('slide 5 Y_N = 1/Z_Th, imaginary (℧)', (1 / z).imag, c5['Y'][1], 9)
    at('slide 5 equivalent inductance X/ω (H)', z.imag / w, c5['Lth'], 12)
    at('slide 5 |I_N| |Z_Th| = |V_Th| (V)', abs(isc) * abs(z), abs(voc), 9); at('slide 5 ∠I_N + ∠Z_Th = ∠V_Th (°)', deg(isc) + deg(z), deg(voc), 9)
    at('slide 5 I_N lags V_Th by ∠Z_Th (°)', deg(voc) - deg(isc), deg(z), 9)
    for txt in ('= 10 − j10 V', '14.14∠−45° V', '6.325∠−71.57° A', '= 2 − j6 A', '= 2.236∠26.57° Ω', '0.4 − j0.2 ℧', 'j3 Ω'):
        onpage(txt)
    # slide 6: same source, 4 Ω and capacitor; VCVS 0.5 V_1 (+ toward the coil), 4 mH (j4 Ω) to a
    c6 = S['s6']
    s6 = [('V', 's', '0', 20.0, 'vs'), ('Z', 's', '1', 4.0), ('Z', '1', '0', zc), ('E', 'n', '1', '1', '0', 0.5), ('Z', 'n', 'a', 1j * w * 4e-3)]
    voc, isc, z = thevenin(s6, {'vs'})
    v1s = mna(s6 + [('V', 'a', '0', 0, 'short')], ['1'])[0]
    for nm, got, key in (('V_oc', voc, 'Voc'), ('I_sc', isc, 'Isc'), ('Z_Th', z, 'Z'), ('V_1 shorted', v1s, 'V1s')):
        at('slide 6 %s real part' % nm, got.real, c6[key][0], 9); at('slide 6 %s imaginary part' % nm, got.imag, c6[key][1], 9)
    at('slide 6 |V_oc| (V, 2 dp)', abs(voc), c6['VocM'], 2); at('slide 6 ∠V_oc (°)', deg(voc), c6['VocA'], 9)
    at('slide 6 |I_sc| (A, 3 dp)', abs(isc), c6['IscM'], 3); at('slide 6 ∠I_sc (°, 2 dp)', deg(isc), c6['IscA'], 2)
    at('slide 6 |Z_Th| (Ω, 3 dp)', abs(z), c6['ZM'], 3); at('slide 6 ∠Z_Th (°, 2 dp)', deg(z), c6['ZA'], 2)
    at('slide 6 Z_Th = V_oc/I_sc, real (Ω)', (voc / isc).real, c6['Z'][0], 9); at('slide 6 Z_Th = V_oc/I_sc, imaginary (Ω)', (voc / isc).imag, c6['Z'][1], 9)
    at('slide 6 Y_N real (℧)', (1 / z).real, c6['Y'][0], 9); at('slide 6 Y_N imaginary (℧)', (1 / z).imag, c6['Y'][1], 9)
    zw = thevenin([e if e[0] != 'E' else ('Z', 'n', '1', 1e-12) for e in s6], {'vs'})[2]
    at('slide 6 wrong Z_Th, dependent source off, real (Ω)', zw.real, c6['wrong'][0], 6); at('slide 6 wrong Z_Th, imaginary (Ω)', zw.imag, c6['wrong'][1], 6)
    at('slide 6 |I_N| |Z_Th| = |V_Th| (V)', abs(isc) * abs(z), abs(voc), 9); at('slide 6 ∠I_N + ∠Z_Th = ∠V_Th (°)', deg(isc) + deg(z), deg(voc), 9)
    for txt in ('21.21∠−45° V', '16 + j8 V', '= 3 − j6 = 6.708∠−63.43° A', '= 3 + j1 Ω = 3.162∠18.43° Ω', '0.3 − j0.1 ℧', 'not 2 + j2 Ω'):
        onpage(txt)
    # exit ticket
    zq = 3 + 4j
    hand = (2 / -0.4, thevenin(s3(0.0), {'vs'})[2].real, abs(10 / zq), deg(10 / zq))
    for k, (anchor, h) in enumerate(zip(('from a 2 V test source', 'turns the dependent source off', '10∠0° V and', 'what is the angle of'), hand)):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 2); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 2)
    # the lab: R_Th by the page's written formula against a test-current solve, every gain on the slider; the load both ways
    lab = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const LAB_DEF = (\{[^}]*\});', t).group(1) + '))']))
    rp = 1 / (1 / 5 + 1 / 20)
    worst = 0.0
    for k in range(21):
        g = k / 20
        z_solve = thevenin(s3(g), {'vs'})[2].real
        z_page = 3 + ((rp + 2) / rp) / (1 / rp + g)
        worst = max(worst, abs(z_solve - z_page))
    ROWS.append((lec, 'lab R_Th = 3 + ((Rp + 2)/Rp)/(1/Rp + g) vs a test-current solve, g = 0 to 1 ℧ (largest gap, Ω)', worst, 0.0, worst <= 1e-9))
    re_formula = re.search(r'RTh = R\.R4 \+ \(\(Rp \+ R\.R3\) / Rp\) / \(1 / Rp \+ o\.g\)', t)
    ROWS.append((lec, 'lab formula as written in lecture.js', 1.0, 1.0 if re_formula else 0.0, bool(re_formula)))

    def load(v, g, rl):
        """Load current (A) in the original circuit (MNA) and in its Thévenin equivalent (V_oc, R_Th from MNA)."""
        voc, _, z = thevenin(s3(g, v), {'vs'})
        il = mna(s3(g, v) + [('Z', 'a', '0', rl)], ['a'])[0] / rl
        return il.real, (voc / (z + rl)).real, voc.real, z.real
    o = load(lab['V'], lab['g'], lab['RL'])
    at('lab opens: load i, original (A)', o[0], 0.5, 9); at('lab opens: load i, equivalent (A)', o[1], 0.5, 9)
    e = S['exp']
    at('exp 1 i (A)', o[0], e['e1']['i'], 9); at('exp 1 v (V)', o[0] * 6, e['e1']['v'], 9); at('exp 1 P (W)', o[0] ** 2 * 6, e['e1']['P'], 9)
    e2 = load(0.0, 0.25, 6.0)
    at('exp 2 V_oc at V_s = 0 (V)', e2[2], 0.0, 9); at('exp 2 R_Th by a test current (Ω)', e2[3], e['e2']['RTh'], 9)
    e3 = load(30.0, 0.0, 6.0)
    at('exp 3 V_oc at g = 0 (V)', e3[2], e['e3']['Voc'], 9); at('exp 3 R_Th (Ω)', e3[3], e['e3']['RTh'], 9)
    e4 = load(60.0, 0.25, 4.0)
    at('exp 4 V_oc at 60 V (V)', e4[2], e['e4']['Voc'], 9); at('exp 4 R_Th (Ω)', e4[3], e['e4']['RTh'], 9); at('exp 4 i_L, original (A)', e4[0], e['e4']['i'], 9)
    for txt in ('Both give 0.5 A, 3 V and 1.5 W', '= 9 Ω = 5 ∥ 20 + 2 + 3', '= 12/(6 + 4) = 1.2 A'):
        onpage(txt)
    # your turn (decision D1): 16 V, 4 Ω to node 1, 4 Ω down (ammeter ix), CCVS 2 i_x (+ toward a), 1 Ω to a
    y = [('V', 's', '0', 16.0, 'vs'), ('Z', 's', '1', 4.0), ('V', '1', 'm', 0.0, 'ix'), ('Z', 'm', '0', 4.0), ('H', 'n', '1', 'ix', 2.0), ('Z', 'n', 'a', 1.0)]
    voc, isc, z = thevenin(y, {'vs'})
    v1_y, ix_y = mna(y, ['1', 'ix'])
    at('your turn: R_Th by a test current equals V_oc/I_sc (Ω)', z.real, (voc / isc).real, 9)
    your_turn(lec, t, {'voc': voc.real, 'isc': isc.real, 'rth': z.real},
              {'voc': [v1_y.real, (v1_y - 2 * ix_y).real], 'isc': [voc.real / 1.0], 'rth': [4 * 4 / (4 + 4) + 1]})


def c17_nodevoltage():
    """C17 Node-Voltage Analysis v1.0.0 (Week 6, C17_NodeVoltage/): every circuit is entered element by element into a
    small real modified-nodal-analysis solver written here (resistors, independent current and voltage sources, a VCCS and
    a VCVS) and solved by Gaussian elimination with partial pivoting, never by the lecture's JavaScript: slides 3 to 7,
    slide 7's power balance (each resistor's v²/R and each source's delivered power), the G matrices by inspection, the
    predict question, the exit ticket against the page's data-ans, the lab's solution against this solver on every slider
    setting (the page's labSolve is run only to be compared), and the experiments. Each value written in the lecture's
    SHOWN constant is compared at the decimals the page prints; each hand value, printed the page's way, must appear in
    the page's markup."""
    lec = 'C17_NodeVoltage'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    plain = re.sub(r'<[^>]+>', '', b)

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page's text (markup tags dropped)."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in plain else 0.0, text in plain))

    def gauss(A, z):
        """Solve A x = z (real, square) by Gaussian elimination with partial pivoting; A and z are copied."""
        n = len(z)
        M = [row[:] + [z[k]] for k, row in enumerate(A)]
        for c in range(n):
            p = max(range(c, n), key=lambda r: abs(M[r][c]))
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
        """Solve a DC circuit by modified nodal analysis. Nodes are names, '0' is the reference. Elements: ('R', n1, n2, ohms);
        ('I', p, m, amps) current from p through the source to m; ('V', p, m, volts, name) V(p) - V(m) = volts, its current
        from p through the source to m an unknown 'name'; ('G', p, m, cp, cm, g) VCCS g (V(cp) - V(cm)) from p through the
        source to m; ('E', p, m, cp, cm, mu, name) VCVS V(p) - V(m) = mu (V(cp) - V(cm)). Returns a dict of node voltages
        (V) and source currents (A), with '0' at 0 V."""
        nodes = sorted({n for e in elems for n in e[1:3]} - {'0'})
        br = [e[4] if e[0] == 'V' else e[6] for e in elems if e[0] in 'VE']
        idx = dict((n, k) for k, n in enumerate(nodes))
        idx.update((n, len(nodes) + k) for k, n in enumerate(br))
        size = len(idx)
        A = [[0.0] * size for _ in range(size)]
        z = [0.0] * size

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
            elif e[0] == 'G':
                add(e[1], e[3], e[5]); add(e[1], e[4], -e[5]); add(e[2], e[3], -e[5]); add(e[2], e[4], e[5])
            else:
                j = e[4] if e[0] == 'V' else e[6]
                add(e[1], j, 1); add(e[2], j, -1); add(j, e[1], 1); add(j, e[2], -1)
                if e[0] == 'V':
                    z[idx[j]] = e[3]
                else:
                    add(j, e[3], -e[5]); add(j, e[4], e[5])
        x = gauss(A, z)
        out = dict((n, x[k]) for n, k in idx.items())
        out['0'] = 0.0
        return out

    def ginspect(elems, names):
        """G by inspection (℧): the sum of conductances at each node on the diagonal, minus the shared ones off it."""
        G = [[0.0] * len(names) for _ in names]
        for e in elems:
            if e[0] == 'R':
                for a in (e[1], e[2]):
                    if a in names:
                        G[names.index(a)][names.index(a)] += 1 / e[3]
                if e[1] in names and e[2] in names:
                    G[names.index(e[1])][names.index(e[2])] -= 1 / e[3]; G[names.index(e[2])][names.index(e[1])] -= 1 / e[3]
        return G

    # Slide 3 (Type 1) and the predict question.
    s = S['s3']
    c3 = [('I', '0', '1', s['I1']), ('R', '1', '0', s['R1']), ('R', '1', '2', s['R2']), ('R', '2', '0', s['R3']), ('I', '2', '0', s['I2'])]
    x = mna(c3)
    at('slide 3 v1 (V)', x['1'], s['v'][0], 2); at('slide 3 v2 (V)', x['2'], s['v'][1], 2)
    for k, i in enumerate([x['1'] / s['R1'], (x['1'] - x['2']) / s['R2'], x['2'] / s['R3']]):
        at('slide 3 i%d (A)' % (k + 1), i, s['i'][k], 2)
    G = ginspect(c3, ['1', '2'])
    for r in range(2):
        for c in range(2):
            at('slide 3 G%d%d by inspection (℧)' % (r + 1, c + 1), G[r][c], s['G'][r][c], 3)
    at('slide 3 KCL at node 1: I1 - i1 - i2 (A)', s['I1'] - x['1'] / 2 - (x['1'] - x['2']) / 4, 0.0, 9)
    p = S['pre']
    at('predict: (v1 - v2)/4 (A)', (x['1'] - x['2']) / p['R'], p['i'], 9)
    for txt in ('0.75v1\u200b − 0.25v2\u200b = 10', 'v1\u200b = 16 V', 'i2\u200b = 2 A'):
        onpage(txt)

    # Slide 4 (Type 2).
    s = S['s4']
    c4 = [('V', '1', '0', s['V'], 'iV'), ('R', '1', '2', s['R12']), ('R', '2', '0', s['R2']), ('R', '2', '3', s['R23']), ('R', '3', '0', s['R3']), ('I', '0', '3', s['I3'])]
    x = mna(c4)
    for k in range(3):
        at('slide 4 v%d (V)' % (k + 1), x[str(k + 1)], s['v'][k], 2)
    for k, i in enumerate([(x['1'] - x['2']) / s['R12'], x['2'] / s['R2'], (x['2'] - x['3']) / s['R23'], x['3'] / s['R3']]):
        at('slide 4 i%d (A)' % (k + 1), i, s['i'][k], 2)
    G = ginspect(c4, ['2', '3'])
    at('slide 4 G22 (℧)', G[0][0], 0.825, 3); at('slide 4 G33 (℧)', G[1][1], 0.375, 3); at('slide 4 G23 (℧)', G[0][1], -0.125, 3)

    # Slide 5 (Type 3, supernode).
    s = S['s5']
    c5 = [('I', '0', '1', s['I1']), ('R', '1', '0', s['R1']), ('V', '2', '1', s['V'], 'iV'), ('R', '2', '0', s['R2']), ('R', '2', '3', s['R23']), ('R', '3', '0', s['R3'])]
    x = mna(c5)
    for k in range(3):
        at('slide 5 v%d (V)' % (k + 1), x[str(k + 1)], s['v'][k], 2)
    for k, i in enumerate([x['1'] / s['R1'], x['2'] / s['R2'], (x['2'] - x['3']) / s['R23'], x['3'] / s['R3']]):
        at('slide 5 i%d (A)' % (k + 1), i, s['i'][k], 2)
    at('slide 5 source current, node 1 to node 2 (A)', -x['iV'], s['iV'], 2)
    sol = gauss(s['G'], s['rhs'])
    at('slide 5 page matrix solved here: v1 (V)', sol[0], x['1'], 9); at('slide 5 page matrix solved here: v3 (V)', sol[2], x['3'], 9)

    # Slide 6 (Type 4, VCCS 0.25 v_x into node 2, v_x = v1 - v2).
    s = S['s6']
    c6 = [('I', '0', '1', s['I1']), ('R', '1', '0', s['R1']), ('R', '1', '2', s['R12']), ('R', '2', '0', s['R2']), ('G', '0', '2', '1', '2', s['g'])]
    x = mna(c6)
    at('slide 6 v1 (V)', x['1'], s['v'][0], 2); at('slide 6 v2 (V)', x['2'], s['v'][1], 2)
    at('slide 6 v_x (V)', x['1'] - x['2'], s['vx'], 2); at('slide 6 dependent source (A)', s['g'] * (x['1'] - x['2']), s['idep'], 2)
    sol = gauss(s['G'], s['rhs'])
    at('slide 6 page matrix solved here: v1 (V)', sol[0], x['1'], 9); at('slide 6 page matrix solved here: v2 (V)', sol[1], x['2'], 9)

    # Slide 7 (all types): VCVS v1 - v2 = 2 v0 with v0 = v2, 13 V at node 3, and the power balance.
    s = S['s7']
    c7 = [('I', '0', '1', s['I1']), ('R', '1', '0', s['R1']), ('E', '1', '2', '2', '0', s['mu'], 'iE'), ('R', '2', '0', s['R2']),
          ('R', '1', '3', s['R13']), ('R', '2', '3', s['R23']), ('V', '3', '0', s['V3'], 'iV')]
    x = mna(c7)
    for k in range(3):
        at('slide 7 v%d (V)' % (k + 1), x[str(k + 1)], s['v'][k], 2)
    at('slide 7 supernode: (1 + 1/2)·3 + 1/4 + 1/8 (℧)', (1 / s['R1'] + 1 / s['R13']) * (1 + s['mu']) + 1 / s['R2'] + 1 / s['R23'], s['a'], 9)
    at('slide 7 v2 · 4.875 (A)', x['2'] * s['a'], s['b'], 9)
    pr = [x['1'] ** 2 / s['R1'], x['2'] ** 2 / s['R2'], (x['1'] - x['3']) ** 2 / s['R13'], (x['2'] - x['3']) ** 2 / s['R23']]
    ps = [s['I1'] * x['1'], -x['3'] * x['iV'], -(x['1'] - x['2']) * x['iE']]
    for k in range(4):
        at('slide 7 resistor %d absorbs (W)' % (k + 1), pr[k], s['Pr'][k], 2)
    for k, n in enumerate(('current source', '13 V source', 'dependent source')):
        at('slide 7 %s delivers (W)' % n, ps[k], s['Ps'][k], 2)
    at('slide 7 total absorbed (W)', sum(pr), s['P'], 2)
    at('slide 7 absorbed − delivered (W)', sum(pr) - sum(ps), 0.0, 9)
    for txt in ('v1\u200b = 6.23 V', 'v2\u200b = 2.08 V', 'total 77.73 W'):
        onpage(txt)

    # Exit ticket.
    e = S['exit']
    q1 = ginspect([('R', 'k', '0', 2.0), ('R', 'k', '0', 4.0), ('R', 'k', '0', 4.0)], ['k'])[0][0]
    q2 = mna([('V', '0', '1', 12.0, 'i'), ('R', '1', '0', 1.0)])['1']
    q3 = mna([('V', '1', '2', 5.0, 'i'), ('V', '2', '0', 3.0, 'j')])['1']
    q4 = (5 - 1) - 1
    for k, (v, anchor) in enumerate(((q1, '2 Ω, 4 Ω and 4 Ω'), (q2, 'A 12 V source'), (q3, 'A 5 V source'), (q4, 'has 5 nodes'))):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), v, S['exit']['q%d' % (k + 1)]['ans'], 9)

    # Lab: every slider setting against the page's labSolve (run only for the comparison), and the experiments.
    lab = re.search(r'const LAB_R = (\{[^}]*\});', t).group(1)
    fn = re.search(r'(function labSolve\(o\) \{.*?\n\})', t, re.S).group(1)
    grid = [(i1, i2 / 2, r2) for i1 in range(0, 21) for i2 in range(0, 9) for r2 in range(1, 21)]
    js = ('const LAB_R = ' + lab + ';' + fn + 'const out = ' + json.dumps(grid) + '.map(function (g) { const s = labSolve({ I1: g[0], I2: g[1], R2: g[2] }); return [s.v1, s.v2, s.i1, s.i2, s.i3]; });'
          'process.stdout.write(JSON.stringify(out));')
    page = json.loads(subprocess.check_output(['node', '-'], input=js.encode('utf-8')))   # by stdin: too long for a Windows command line
    worst = 0.0

    def labx(i1, i2, r2):
        """The lab circuit (slide 3's, R1 = 2 Ω and R3 = 8 Ω) by MNA: v1, v2, i1, i2, i3."""
        y = mna([('I', '0', '1', i1), ('R', '1', '0', 2.0), ('R', '1', '2', r2), ('R', '2', '0', 8.0), ('I', '2', '0', i2)])
        return [y['1'], y['2'], y['1'] / 2, (y['1'] - y['2']) / r2, y['2'] / 8]
    for g, pg in zip(grid, page):
        worst = max(worst, max(abs(a - c) for a, c in zip(labx(*g), pg)))
    ROWS.append((lec, 'lab: labSolve vs MNA on all %d slider settings (largest gap, V or A)' % len(grid), worst, 0.0, worst <= 1e-9))
    x = S['exp']
    y = labx(10, 1, 4); at('exp 1 v1 (V)', y[0], x['e1']['v'][0], 2); at('exp 1 v2 (V)', y[1], x['e1']['v'][1], 2); at('exp 1 i1 (A)', y[2], x['e1']['i'][0], 2); at('exp 1 i2 (A)', y[3], x['e1']['i'][1], 2)
    y = labx(10, 0, 4); at('exp 2 v1 (V)', y[0], x['e2']['v'][0], 2); at('exp 2 v2 (V)', y[1], x['e2']['v'][1], 2)
    y = labx(10, 1, 8); at('exp 3 v1 (V)', y[0], x['e3']['v'][0], 2); at('exp 3 v2 (V)', y[1], x['e3']['v'][1], 2)
    G = ginspect([('R', '1', '0', 2.0), ('R', '1', '2', 8.0), ('R', '2', '0', 8.0)], ['1', '2'])
    at('exp 3 G11 (℧)', G[0][0], x['e3']['G'][0], 3); at('exp 3 G22 (℧)', G[1][1], x['e3']['G'][1], 3); at('exp 3 G12 (℧)', G[0][1], x['e3']['G'][2], 3)
    y = labx(7, 0, 4); at('exp 4 v1 (V)', y[0], x['e4']['v'][0], 2); at('exp 4 v2 (V)', y[1], x['e4']['v'][1], 2)
    for txt in ('v1 = 17.14 V and', 'v1 = 16.89 V,', 'G11 = 0.625 ℧,'):
        onpage(txt)
    # your turn (decision D1): 9 A into node 1, 2 Ω and 4 Ω down, 6 V between the nodes with + at node 2
    def yt(v):
        """The Your-turn circuit with source v (V, + at node 2); 'sv' runs from node 2 through the source to node 1."""
        return mna([('I', '0', '1', 9.0), ('R', '1', '0', 2.0), ('R', '2', '0', 4.0), ('V', '2', '1', v, 'sv')])
    y, y_rev, y_short = yt(6.0), yt(-6.0), yt(0.0)
    your_turn(lec, t, {'v1': y['1'], 'v2': y['2'], 'iv': -y['sv']},
              {'v1': [y_rev['1'], y_short['1'], 9 * 2], 'v2': [y_rev['2']], 'iv': [y['sv'], y['1'] / 2]})


def c18_meshcurrent():
    """C18 Mesh-Current Analysis v1.0.1 (Week 7, C18_MeshCurrent/): slides 2 and 4 to 7, the exit ticket, the lab's opening
    values and the experiments, by exact fractions (Cramer's rule on equations written here from each circuit), never by
    the lecture's JavaScript. Each value in the lecture's SHOWN constant is compared at the decimals the page prints, the
    exit answers with the page's data-ans, and each hand value, printed the page's way, must appear in the markup."""
    from fractions import Fraction as Fr
    lec = 'C18_MeshCurrent'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def det(m):
        """Determinant by expansion along the first row."""
        return m[0][0] if len(m) == 1 else sum((-1) ** c * m[0][c] * det([r[:c] + r[c + 1:] for r in m[1:]]) for c in range(len(m)))

    def solve(a, z):
        """Cramer's rule in exact fractions."""
        a = [[Fr(x) for x in r] for r in a]
        return [det([r[:c] + [Fr(z[k])] + r[c + 1:] for k, r in enumerate(a)]) / det(a) for c in range(len(a))]

    def lab(v, k, r):
        """The lab's circuit: KVL in mesh 1 (4, 10, 2 ohm), i_3 - i_2 = k i_1, KVL round the supermesh (10, 2, r ohm)."""
        return solve([[4 + 10 + 2, -10, -2], [-Fr(k), -1, 1], [-(10 + 2), 10, 2 + r]], [0, 0, v])
    # slide 2: 32 V, 2 ohm, shared 6 ohm, 4 ohm, 2 V
    a2 = [[2 + 6, -6], [-6, 6 + 4]]
    ia, ib = solve(a2, [32, -2])
    at('slide 2 i_1 (A)', ia, S['s2']['i'][0], 9); at('slide 2 i_2 (A)', ib, S['s2']['i'][1], 9); at('slide 2 I_2 (A)', ia - ib, S['s2']['i2'], 9)
    at('slide 2 KVL mesh 1 (V)', -32 + 2 * ia + 6 * (ia - ib), 0, 9); at('slide 2 KVL mesh 2 (V)', -6 * (ia - ib) + 4 * ib + 2, 0, 9)
    wa, wb = Fr(32, 8), Fr(-2, 10)
    at('slide 2 mistake i_1 (A)', wa, S['s2']['wrong'][0], 9); at('slide 2 mistake i_2 (A)', wb, S['s2']['wrong'][1], 9); at('slide 2 mistake drops (V)', 2 * wa + 6 * (wa - wb), S['s2']['wrong'][2], 9)
    for k in range(2):
        for j in range(2):
            at('slide 2 matrix %d%d' % (k + 1, j + 1), a2[k][j], S['s2']['A'][k][j], 9)
    onpage('i_1 = 7 A, i_2 = 4 A, and I_2 = 3 A'.replace('_', ''))
    # slide 4: meshes 1 (2 V, 1, 3 V, 5), 2 (1, 6, 9), 3 (5, 3 V, 9, 7)
    a4, z4 = [[1 + 5, -1, -5], [-1, 1 + 9 + 6, -9], [-5, -9, 5 + 9 + 7]], [2 + 3, 0, -3]
    m4 = solve(a4, z4)
    for k in range(3):
        at('slide 4 mesh current i_%d (A)' % (k + 1), m4[k], S['s4']['i'][k], 3); at('slide 4 right side %d (V)' % (k + 1), z4[k], S['s4']['b'][k], 9)
        for j in range(3):
            at('slide 4 matrix %d%d' % (k + 1, j + 1), a4[k][j], S['s4']['A'][k][j], 9)
    for n, g in enumerate((m4[0] - m4[1], m4[0] - m4[2], m4[2] - m4[1])):
        at('slide 4 i_%d (A)' % (n + 1), g, S['s4']['el'][n], 3)
    at('slide 4 outer loop 6 i_2 + 7 i_3 (V)', 6 * m4[1] + 7 * m4[2], S['s4']['loop'], 9)
    onpage('i1 = %.3f A, i2 = %.3f A, i3 = %.3f A' % tuple(map(float, m4))); onpage('6(0.150) + 7(0.157) = 2.00 V')
    # slide 5: the sources set the mesh currents
    at('slide 5 I_2 = 5 - (-2) (A)', 5 + 2, S['s5']['i2'], 9); at('slide 5 4 ohm (V)', 4 * 7, S['s5']['v2'], 9); at('slide 5 v_x (V)', 2 * 5 + 4 * 7, S['s5']['vx'], 9)
    onpage('vx = 10 + 28 = 38 V')
    # slides 6 and 7
    m6 = lab(35, 3, 8)
    for k in range(3):
        at('slide 6 mesh current i_%d (A)' % (k + 1), m6[k], S['s6']['i'][k], 3)
    at('slide 6 I_1 (A)', m6[1] - m6[0], S['s6']['el'][0], 3); at('slide 6 I_2 (A)', m6[2] - m6[0], S['s6']['el'][1], 3)
    at('slide 6 outer loop -35 + 10 I_1 + 2 I_2 + 8 I_3 (V)', -35 + 10 * (m6[1] - m6[0]) + 2 * (m6[2] - m6[0]) + 8 * m6[2], 0, 9)
    onpage('i1 = %.3f A, i2 = %.3f A, i3 = %.3f A' % tuple(map(float, m6)))
    vm = 35 - 10 * (m6[1] - m6[0])
    pw = {'V': 35 * m6[1], 'D': vm * 3 * m6[0], 'r4': 4 * m6[0] ** 2, 'r10': 10 * (m6[1] - m6[0]) ** 2, 'r2': 2 * (m6[2] - m6[0]) ** 2, 'r8': 8 * m6[2] ** 2}
    for k, g in pw.items():
        at('slide 7 power %s (W)' % k, g, S['s7'][k], 2); onpage('>%.2f<' % float(g))
    at('slide 7 dependent source voltage (V)', vm, S['s7']['vm'], 2); at('slide 7 delivered (W)', pw['V'] + pw['D'], S['s7']['tot'], 2)
    at('slide 7 delivered - absorbed (W)', pw['V'] + pw['D'] - pw['r4'] - pw['r10'] - pw['r2'] - pw['r8'], 0, 9)
    # exit ticket
    for k, (anchor, h) in enumerate((('share a resistor', 3 - 5), ('points against clockwise', -4), ('is lowered to 10 V', solve(a2, [10, -2])[0]), ('has four meshes', 4 - 1))):
        at('exit %d (data-ans)' % (k + 1), h, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), h, S['exit']['q%d' % (k + 1)]['ans'], 9)
    # experiments
    e2, e3, e4 = lab(35, 0, 8), lab(35, 2, 8), lab(50, 1, 2)
    at('exp 2 i_2 at k = 0 (A)', e2[1], S['exp']['e2'], 3); at('exp 2 i_3 at k = 0 (A)', e2[2], S['exp']['e2'], 3); at('exp 3 I_1 at k = 2 (A)', e3[1] - e3[0], 0, 9); at('exp 3 I_1 at k = 2, 17 V, 5 ohm (A)', lab(17, 2, 5)[1] - lab(17, 2, 5)[0], 0, 9)
    for k in range(3):
        at('exp 4 mesh current i_%d (A)' % (k + 1), e4[k], S['exp']['e4']['i'][k], 9)
    onpage('= 3.182 A')


def c20_opamp():
    """C20 Op-Amp Circuits v1.0.0 (Week 8, C20_OpAmp/): every circuit is entered element by element into a small real
    nodal solver written here (resistors, voltage sources and op-amps, solved by Gaussian elimination with partial
    pivoting), never by the lecture's JavaScript. An op-amp is solved three ways: ideal (a nullor: v_p - v_n = 0, its output
    current an unknown), finite gain (its output a VCVS v_o = A (v_p - v_n)), and clipped (when the ideal output would pass
    a rail, the output is re-solved as a source fixed at that rail, so v_n is whatever the resistors make it). Covered: the
    predict question and slide 1's band, slides 2 to 6 (with slide 2's finite-gain values and its 3 V case at the rail,
    slide 3's rail limits on v_c, slide 4's loading, slide 5's common mode, slide 6's two op-amps and op-amp 1's output
    current), the exit ticket against the page's data-ans, the lab's labSolve against this solver on a sweep of slider
    settings, linear and clipped (the page's function is run only to be compared), and the experiments. Each value in the
    lecture's SHOWN constant is compared at the decimals the page prints; each hand value, printed the page's way, must
    appear in the page's markup."""
    lec = 'C20_OpAmp'
    t = src(lec)
    b = re.sub(r'<[^>]+>', '', re.sub(r'\u200b', '', body(lec)))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    A_741 = 2e5                     # V/V: the open-loop gain the page uses (slide 1)

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page's text (markup tags dropped)."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def gauss(M0, z):
        """Solve M x = z (real, square) by Gaussian elimination with partial pivoting; M and z are copied."""
        n = len(z)
        M = [row[:] + [z[k]] for k, row in enumerate(M0)]
        for c in range(n):
            p = max(range(c, n), key=lambda r: abs(M[r][c]))
            M[c], M[p] = M[p], M[c]
            for r in range(c + 1, n):
                f = M[r][c] / M[c][c]
                for k in range(c, n + 1):
                    M[r][k] -= f * M[c][k]
        x = [0.0] * n
        for r in range(n - 1, -1, -1):
            x[r] = (M[r][n] - sum(M[r][k] * x[k] for k in range(r + 1, n))) / M[r][r]
        return x

    def nodal(elems, gain=None, fixed=None):
        """Solve a DC op-amp circuit. Nodes are names, '0' is the reference; resistances in kilohms, so currents in mA.
        Elements: ('R', a, b, kohm); ('V', p, m, volts, name) V(p) - V(m) = volts; ('OA', p, n, o, name, vcc) an op-amp
        with inputs p and n, output o and rails +/-vcc. gain None: ideal nullor (V(p) = V(n)); a number: finite gain,
        V(o) = gain (V(p) - V(n)). fixed {name: volts}: that op-amp's output held at a rail. Returns (node volts,
        branch currents): a source's current from p through it to m; an op-amp's output current out of o into the
        circuit; no current ever enters p or n."""
        fixed = fixed or {}
        nodes = sorted({x for e in elems for x in (e[1:3] if e[0] != 'OA' else e[1:4])} - {'0'})
        br = [e[4] for e in elems if e[0] in ('V', 'OA')]
        ix = {v: k for k, v in enumerate(nodes)}
        n = len(nodes) + len(br)
        M = [[0.0] * n for _ in range(n)]
        z = [0.0] * n

        def put(r, c, v):
            if r in ix and c in ix:
                M[ix[r]][ix[c]] += v
        for e in elems:
            if e[0] == 'R':
                g = 1 / e[3]
                put(e[1], e[1], g); put(e[2], e[2], g); put(e[1], e[2], -g); put(e[2], e[1], -g)
            elif e[0] == 'V':
                k = len(nodes) + br.index(e[4])
                if e[1] in ix: M[ix[e[1]]][k] += 1; M[k][ix[e[1]]] += 1
                if e[2] in ix: M[ix[e[2]]][k] -= 1; M[k][ix[e[2]]] -= 1
                z[k] = e[3]
            else:
                _, pp, nn, oo, name, _vcc = e
                k = len(nodes) + br.index(name)
                if oo in ix: M[ix[oo]][k] -= 1          # its output current leaves the op-amp into node o
                if name in fixed:
                    M[k][ix[oo]] = 1.0; z[k] = fixed[name]
                elif gain is None:
                    if pp in ix: M[k][ix[pp]] += 1
                    if nn in ix: M[k][ix[nn]] -= 1
                else:
                    M[k][ix[oo]] += 1
                    if pp in ix: M[k][ix[pp]] -= gain
                    if nn in ix: M[k][ix[nn]] += gain
        x = gauss(M, z)
        v = {'0': 0.0}
        v.update({nd: x[ix[nd]] for nd in nodes})
        return v, {name: x[len(nodes) + k] for k, name in enumerate(br)}

    def solve(elems, gain=None):
        """Solve with the rails: re-solve, holding at its rail every op-amp whose output would pass it, until none does.
        Returns (volts, currents, the clipped op-amps)."""
        fixed = {}
        while True:
            v, i = nodal(elems, gain, fixed)
            over = [e for e in elems if e[0] == 'OA' and e[4] not in fixed and abs(v[e[3]]) > e[5] + 1e-9]
            if not over:
                return v, i, fixed
            e = over[0]
            fixed[e[4]] = math.copysign(e[5], v[e[3]])

    def inv(vs, rin, rf, vcc, gain=None):
        """Slide 2's inverting amplifier (the lab): source s, R_in to n, R_f from n to o, + input grounded."""
        return solve([('V', 's', '0', vs, 'Vs'), ('R', 's', 'n', rin), ('R', 'n', 'o', rf), ('OA', '0', 'n', 'o', 'U', vcc)], gain)

    # predict and slide 1: the input difference for 5 V out, and the linear band at +/-15 V (in uV)
    at('predict: v_p - v_n at 5 V out (uV)', S['pre']['vo'] / A_741 * 1e6, S['pre']['dv_uV'], 9)
    at('slide 1: linear band at 15 V (uV)', S['s1']['Vcc'] / A_741 * 1e6, S['s1']['band_uV'], 9)
    onpage('= 25 µV'); onpage('= 75 µV')
    # slide 2: inverting amplifier, ideal, finite gain, and past the rail
    B = S['s2']
    v, i, cl = inv(B['vs'], B['Rin'], B['Rf'], B['Vcc'])
    at('slide 2: v_n (V)', v['n'], B['vn'], 9); at('slide 2: i (mA)', (v['s'] - v['n']) / B['Rin'], B['i'], 9)
    at('slide 2: v_o (V)', v['o'], B['vo'], 9); at('slide 2: gain', v['o'] / B['vs'], B['G'], 9)
    ROWS.append((lec, 'slide 2: inside the rails', 1.0, 1.0, not cl))
    edge = B['Vcc'] / (B['Rf'] / B['Rin'])
    at('slide 2: edge of linear v_s (V)', edge, B['lin'], 9)
    ROWS.append((lec, 'slide 2: 2.4 V linear, 2.41 V clips', 1.0, 1.0, not inv(edge, B['Rin'], B['Rf'], B['Vcc'])[2] and bool(inv(edge + 0.01, B['Rin'], B['Rf'], B['Vcc'])[2])))
    vA, _, _ = inv(B['vs'], B['Rin'], B['Rf'], 1e9, A_741)
    at('slide 2: v_o at A = 2e5 (V)', vA['o'], B['voA'], 5); at('slide 2: v_n at A = 2e5 (uV)', vA['n'] * 1e6, B['vnA_uV'], 1)
    for a, g, dp in B['GA']:
        at('slide 2: gain at A = %g' % a, inv(1.0, B['Rin'], B['Rf'], 1e9, a)[0]['o'], g, dp)
    onpage('−3.99988 V'); onpage('20.0 µV'); onpage('−4.9997'); onpage('−4.99997'); onpage('≤ 2.4 V')
    C = B['clip']
    v, i, cl = inv(C['vs'], B['Rin'], B['Rf'], B['Vcc'])
    at('slide 2 at 3 V: ideal v_o (V)', inv(C['vs'], B['Rin'], B['Rf'], 1e9)[0]['o'], C['ideal'], 9)
    ROWS.append((lec, 'slide 2 at 3 V: clipped', 1.0, 1.0, cl == {'U': -B['Vcc']}))
    at('slide 2 at 3 V: v_o (V)', v['o'], C['vo'], 9); at('slide 2 at 3 V: v_n (V)', v['n'], C['vn'], 9)
    at('slide 2 at 3 V: i (mA)', (v['s'] - v['n']) / B['Rin'], C['i'], 9)
    at('slide 2 at 3 V: i if n stayed at 0 (mA)', C['vs'] / B['Rin'], C['i0'], 9)
    onpage('0.5 V: not a virtual ground'); onpage('= 0.625 mA'); onpage('= 0.75 mA')
    # slide 3: summing amplifier (currents in uA)
    D = S['s3']

    def summ(vs):
        el = [('R', 'n', 'o', D['Rf']), ('OA', '0', 'n', 'o', 'U', D['Vcc'])]
        for k, (vk, rk) in enumerate(zip(vs, D['R'])):
            el += [('V', 'a%d' % k, '0', vk, 'V%d' % k), ('R', 'a%d' % k, 'n', rk)]
        return solve(el)
    v, i, cl = summ(D['v'])
    for k, rk in enumerate(D['R']):
        at('slide 3: i_%s (uA)' % 'abc'[k], (v['a%d' % k] - v['n']) / rk * 1e3, D['i_uA'][k], 2)
        at('slide 3: weight %s' % 'abc'[k], -D['Rf'] / rk, D['w'][k], 9)
    at('slide 3: i_f (uA)', (v['n'] - v['o']) / D['Rf'] * 1e3, D['if_uA'], 2); at('slide 3: v_o (V)', v['o'], D['vo'], 9)
    ROWS.append((lec, 'slide 3: inside the rails', 1.0, 1.0, not cl))

    def unc(vc):
        """Slide 3's ideal output with v_c = vc and no rails (linear in vc)."""
        el = [('R', 'n', 'o', D['Rf']), ('OA', '0', 'n', 'o', 'U', 1e9)]
        for k, (vk, rk) in enumerate(zip(D['v'][:2] + [vc], D['R'])):
            el += [('V', 'a%d' % k, '0', vk, 'V%d' % k), ('R', 'a%d' % k, 'n', rk)]
        return nodal(el)[0]['o']
    slope = unc(1.0) - unc(0.0)
    at('slide 3: v_c at the -15 V rail (V)', (-D['Vcc'] - unc(0.0)) / slope, D['vcNeg'], 9)
    at('slide 3: v_c at the +15 V rail (V)', (D['Vcc'] - unc(0.0)) / slope, D['vcPos'], 9)
    ROWS.append((lec, 'slide 3: v_c = 2.31 V clips at -15 V', 1.0, 1.0, abs(summ(D['v'][:2] + [2.31])[0]['o'] + D['Vcc']) < 1e-9))
    for txt in ('= 33.33 µA', '= 25.00 µA', '= −16.67 µA', '= 41.67 µA', '= −2.5 V', '= 2.3 V', '= −3.7 V'):
        onpage(txt)
    # slide 4: non-inverting amplifier through a divider; the follower; loading
    E = S['s4']
    v, i, cl = solve([('V', 's', '0', E['vs'], 'Vs'), ('R', 's', 'p', E['R1']), ('R', 'p', '0', E['R2']), ('R', 'n', '0', E['Rin']), ('R', 'n', 'o', E['Rf']), ('OA', 'p', 'n', 'o', 'U', E['Vcc'])])
    at('slide 4: divider current (mA)', -i['Vs'], E['idiv'], 9); at('slide 4: v_p (V)', v['p'], E['vp'], 9)
    at('slide 4: Thevenin R seen from + (kohm)', 1 / (1 / E['R1'] + 1 / E['R2']), E['Rth'], 2)
    at('slide 4: i in R_in (mA)', v['n'] / E['Rin'], E['i'], 9); at('slide 4: v_o (V)', v['o'], E['vo'], 9)
    at('slide 4: gain v_o/v_p', v['o'] / v['p'], E['Gp'], 9); at('slide 4: gain v_o/v_s', v['o'] / E['vs'], E['Gs'], 9)
    ROWS.append((lec, 'slide 4: inside the rails', 1.0, 1.0, not cl))
    L = E['load']
    v, i, _ = solve([('V', 's', '0', L['Vs'], 'Vs'), ('R', 's', 'l', L['Rs']), ('R', 'l', '0', L['RL'])])
    at('slide 4: load voltage, direct (V)', v['l'], L['vLd'], 9); at('slide 4: load current, direct (mA)', v['l'] / L['RL'], L['iLd'], 9)
    v, i, _ = solve([('V', 's', '0', L['Vs'], 'Vs'), ('R', 's', 'p', L['Rs']), ('OA', 'p', 'o', 'o', 'U', 15.0), ('R', 'o', '0', L['RL'])])
    at('slide 4: load voltage, follower (V)', v['o'], L['vLf'], 9); at('slide 4: load current, follower (mA)', i['U'], L['iLf'], 9)
    at('slide 4: source current with the follower (mA)', -i['Vs'], 0.0, 9)
    for txt in ('= 0.1 mA', '2 V behind 6.67 kΩ', '= 0.4 mA', '= 6 V', '= 0.25 mA', '= 0.5 mA'):
        onpage(txt)
    # slide 5: difference amplifier (currents in uA)
    F = S['s5']

    def diff(va, vb, r3, r4):
        return solve([('V', 'a', '0', va, 'Va'), ('V', 'b', '0', vb, 'Vb'), ('R', 'a', 'n', F['R1']), ('R', 'n', 'o', F['R2']), ('R', 'b', 'p', r3), ('R', 'p', '0', r4), ('OA', 'p', 'n', 'o', 'U', F['Vcc'])])
    v, i, _ = diff(F['va'], F['vb'], F['R3'], F['R4'])
    at('slide 5: i_3 (uA)', -i['Vb'] * 1e3, F['i3_uA'], 9); at('slide 5: v_p (V)', v['p'], F['vp'], 9)
    at('slide 5: i_1 (uA)', (v['a'] - v['n']) / F['R1'] * 1e3, F['i1_uA'], 9); at('slide 5: i_2 = i_1 (uA)', (v['n'] - v['o']) / F['R2'] * 1e3, F['i1_uA'], 9)
    at('slide 5: v_o (V)', v['o'], F['vo'], 9)
    v, i, _ = diff(F['cm']['v'], F['cm']['v'], F['R3'], F['R4'])
    at('slide 5 common mode: v_p (V)', v['p'], F['cm']['vp'], 9); at('slide 5 common mode: i_1 (uA)', (v['n'] - v['o']) / F['R2'] * 1e3, F['cm']['i1_uA'], 9)
    at('slide 5 common mode: v_o (V)', v['o'], F['cm']['vo'], 9)
    U = F['unb']
    v, i, _ = diff(F['va'], F['vb'], U['R3'], U['R4'])
    at('slide 5 unbalanced: v_p (V)', v['p'], U['vp'], 9); at('slide 5 unbalanced: v_o (V)', v['o'], U['vo'], 9)
    v, i, _ = diff(F['cm']['v'], F['cm']['v'], U['R3'], U['R4'])
    at('slide 5 unbalanced common mode: v_p (V)', v['p'], U['cmvp'], 9); at('slide 5 unbalanced common mode: v_o (V)', v['o'], U['cmvo'], 9)
    for txt in ('= 1.2 V', '= 30 µA', '= −20 µA', '= 0.8 V', '= 0.9 V', '= 0.6 V', '= −1 V'):
        onpage(txt)
    # slide 6: two op-amps (currents in uA)
    G = S['s6']
    two = [('V', 's', '0', G['vs'], 'Vs'), ('R', 's', 'n1', G['R1']), ('R', 'n1', 'o1', G['Rf1']), ('OA', '0', 'n1', 'o1', 'U1', G['Vcc']),
           ('R', 'o1', 'n2', G['R2']), ('R', 's', 'n2', G['R3']), ('R', 'n2', 'o2', G['Rf2']), ('OA', '0', 'n2', 'o2', 'U2', G['Vcc'])]
    v, i, cl = solve(two)
    at('slide 6: i_1 (uA)', (v['s'] - v['n1']) / G['R1'] * 1e3, G['i1_uA'], 9); at('slide 6: v_o1 (V)', v['o1'], G['vo1'], 9)
    at('slide 6: i_2 (uA)', (v['o1'] - v['n2']) / G['R2'] * 1e3, G['i2_uA'], 9); at('slide 6: i_3 (uA)', (v['s'] - v['n2']) / G['R3'] * 1e3, G['i3_uA'], 9)
    at('slide 6: i_f2 (uA)', (v['n2'] - v['o2']) / G['Rf2'] * 1e3, G['if2_uA'], 9); at('slide 6: v_o2 (V)', v['o2'], G['vo2'], 9)
    at('slide 6: op-amp 1 sinks (uA)', -i['U1'] * 1e3, G['sink_uA'], 9)
    ROWS.append((lec, 'slide 6: both inside the rails', 1.0, 1.0, not cl))
    vA, _, _ = solve(two, A_741)
    at('slide 6: v_n1 at A = 2e5 (uV)', vA['n1'] * 1e6, G['vn1_uV'], 1); at('slide 6: v_n2 at A = 2e5 (uV)', vA['n2'] * 1e6, G['vn2_uV'], 1)
    for txt in ('= 50 µA', '= −1.5 V', '= −100 µA', '= −50 µA', '= +1.5 V', '= 7.5 µV', '= −7.5 µV', 'sinks 150 µA'):
        onpage(txt)
    # exit ticket, against the page's data-ans
    X = S['exit']
    q1 = inv(-1.5, 2, 18, 9)[0]['n']
    q2 = solve([('V', 's', '0', 3.0, 'Vs'), ('R', 'n', '0', 4), ('R', 'n', 'o', 12), ('OA', 's', 'n', 'o', 'U', 10)])[0]['o']
    q3 = solve([('V', 'a', '0', 0.3, 'Va'), ('R', 'a', 'n', 10), ('V', 'b', '0', -0.2, 'Vb'), ('R', 'b', 'n', 5), ('R', 'n', 'o', 20), ('OA', '0', 'n', 'o', 'U', 15)])[0]['o']
    q4 = solve([('V', 'a', '0', 2.0, 'Va'), ('V', 'b', '0', 2.5, 'Vb'), ('R', 'a', 'n', 1), ('R', 'n', 'o', 3), ('R', 'b', 'p', 1), ('R', 'p', '0', 3), ('OA', 'p', 'n', 'o', 'U', 15)])[0]['o']
    for k, q in enumerate((q1, q2, q3, q4)):
        key = 'q%d' % (k + 1)
        at('exit %d (V), SHOWN' % (k + 1), q, X[key], 9)
        at('exit %d (V), data-ans' % (k + 1), q, float(re.findall(r'data-ans="([^"]+)"', body(lec))[k]), 9)
    # the lab: the page's labSolve against this solver on a sweep (linear and clipped settings)
    lab = t[t.index('function labSolve'):t.index('/** The live lines under the figure')]
    pts = [(vs / 10, rin, rf, vcc) for vs in range(-50, 51, 7) for rin in (1, 4, 13, 20) for rf in (1, 20, 37, 60) for vcc in (5, 12, 15)]
    js = 'const LIN_EPS = 1e-9, A_OL = %r;\n%s\nprocess.stdout.write(JSON.stringify(%s.map(function (q) { return labSolve({ vs: q[0], Rin: q[1], Rf: q[2], Vcc: q[3] }); })));' % (A_741, lab, json.dumps(pts))
    got = json.loads(subprocess.check_output(['node', '-e', js]))
    worst, nclip, agree = 0.0, 0, True
    for q, g in zip(pts, got):
        v, i, cl = inv(*q)
        vA = inv(q[0], q[1], q[2], 1e9, A_741)[0]
        agree &= bool(cl) == g['clip']
        nclip += bool(cl)
        for a, w in ((v['o'], g['vo']), (v['n'], g['vn']), ((v['s'] - v['n']) / q[1], g['i'])):
            worst = max(worst, abs(a - w))
        if not cl:
            worst = max(worst, abs(vA['n'] - g['vnA']))
    ROWS.append((lec, 'lab: %d settings (%d clipped) agree on clipping' % (len(pts), nclip), 1.0, 1.0, agree and 0 < nclip < len(pts)))
    at('lab: worst difference over the sweep (V or mA)', worst, 0.0, 9)
    # experiments, in the lab
    P = S['exp']
    at('exp 1: edge of linear (V)', 10 / 6, P['e1']['edge'], 2); at('exp 1: v_o at 1.6 V (V)', inv(1.6, 5, 30, 10)[0]['o'], P['e1']['vo16'], 9)
    at('exp 1: v_n at 1.7 V (V)', inv(1.7, 5, 30, 10)[0]['n'], P['e1']['vn'], 4)
    v = inv(-3, 2, 6, 6)[0]
    at('exp 2: edge (V)', 6 / 3, P['e2']['edge'], 9); at('exp 2: v_o (V)', v['o'], P['e2']['vo'], 9); at('exp 2: v_n (V)', v['n'], P['e2']['vn'], 9)
    at('exp 2: i (mA)', (v['s'] - v['n']) / 2, P['e2']['i'], 2)
    v = inv(-2, 4, 20, 12)[0]
    at('exp 3: v_o (V)', v['o'], P['e3']['vo'], 9); at('exp 3: i (mA)', (v['s'] - v['n']) / 4, P['e3']['i'], 9)
    at('exp 4: v_o at 2 V (V)', inv(2, 5, 15, 9)[0]['o'], P['e4']['vo2'], 9)
    v = inv(3.5, 5, 15, 9)[0]
    at('exp 4: v_o at 3.5 V (V)', v['o'], P['e4']['vo35'], 9); at('exp 4: v_n at 3.5 V (V)', v['n'], P['e4']['vn'], 9)
    for txt in ('≤ 1.67 V', '= 0.0286 V', '= −0.75 V', '= −1.13 mA', '= −0.5 mA', '= 0.375 V'):
        onpage(txt)


def c21_complexpower():
    """C21 Effective Values and Complex Power v1.0.0 (Week 10, C21_ComplexPower/): every rms value and average power is
    recomputed here by numerical integration over one period (the composite Simpson rule on N_SIMPSON intervals, or the
    sampled waveform for the extremes of p), and every phasor by Python complex numbers: slide 1's p(t) (its mean, swing,
    extremes and the share of the cycle with p < 0), slide 2's rms values (sinusoid, sawtooth, square wave, pulse) and the
    power they give a resistor, slide 3's average powers for R, L and C, slide 4's S = V I* and its sign, slide 5's circuit
    by a complex nodal solve at its one middle node (each element's S, the source's V I*, the balance and the magnitudes;
    the source's power stated as delivered, Doug's rule of 25 Dec 2026: S delivered = V_s times the conjugate of the
    current leaving its + terminal, its passive-sign value the negative of that, and delivered = absorbed as written),
    the exit ticket against the page's data-ans, the lab against a series RLC solve written here on a grid of slider
    settings (the page's labSolve is run only to be compared), and the experiments. Each value written in the lecture's
    SHOWN constant is compared at the decimals the page prints; each hand value, printed the page's way, must appear in
    the page's markup."""
    lec = 'C21_ComplexPower'
    t, b = src(lec), body(lec)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    N_SIMPSON = 20000                    # Simpson intervals per period (even)
    N_SAMPLE = 200000                    # samples per period for the extremes of p and the share with p < 0

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, got, want, abs(got - want) <= 0.5 * 10 ** -dp + 1e-9))

    plain = re.sub(r'<[^>]+>', '', b)

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page's text (markup tags dropped)."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in plain else 0.0, text in plain))

    def mean(f, T):
        """(1/T) times the integral of f over one period [0, T], by the composite Simpson rule."""
        h = T / N_SIMPSON
        acc = f(0.0) + f(T) + sum((4 if k % 2 else 2) * f(k * h) for k in range(1, N_SIMPSON))
        return acc * h / 3 / T

    def rms(f, T):
        """Root of the mean of f squared over one period."""
        return math.sqrt(mean(lambda x: f(x) ** 2, T))

    def ang(z):
        """Angle of z in degrees."""
        return math.degrees(cmath.phase(z))

    # Opening and predict: 120 V rms at 60 Hz into 14.4 Ω.
    o = S['open']
    w60 = 2 * math.pi * o['f']
    T60 = 1 / o['f']
    at('opening: ω of 60 Hz (rad/s)', w60, o['w'], 0)
    at('opening: outlet peak (V)', 120 * math.sqrt(2), o['Vm'], 1)
    at('opening: rms of 169.7 cos 377t by integral (V)', rms(lambda x: o['Vr'] * math.sqrt(2) * math.cos(w60 * x), T60), o['Vr'], 1)
    at('opening: heater mean of v²/R on 120 V rms AC (W)', mean(lambda x: (o['Vr'] * math.sqrt(2) * math.cos(w60 * x)) ** 2 / o['R'], T60), o['P'], 6)
    at('opening: heater on 120 V DC (W)', o['Vr'] ** 2 / o['R'], o['P'], 9)

    # Slide 1: 16 + j12 Ω at 1000 rad/s on 100 V rms; v and i in peak values, p = v i by sampling and by integral.
    a = S['s1']
    Z1 = complex(a['R'], a['X'])
    Vm, Im, th = a['Vr'] * math.sqrt(2), a['Vr'] * math.sqrt(2) / abs(Z1), cmath.phase(Z1)
    T1 = 2 * math.pi / a['w']
    v1 = lambda x: Vm * math.cos(a['w'] * x)
    i1 = lambda x: Im * math.cos(a['w'] * x - th)
    p1 = lambda x: v1(x) * i1(x)
    at('slide 1: |Z| (Ω)', abs(Z1), a['Z'], 9); at('slide 1: ∠Z (°)', math.degrees(th), a['th'], 2)
    at('slide 1: V_m (V)', Vm, a['Vm'], 1); at('slide 1: I_m (A)', Im, a['Im'], 3)
    at('slide 1: constant part, mean of v·i by integral (W)', mean(p1, T1), a['P'], 6)
    ps = [p1(k * T1 / N_SAMPLE) for k in range(N_SAMPLE)]
    at('slide 1: p max, sampled (W)', max(ps), a['pmax'], 3); at('slide 1: p min, sampled (W)', min(ps), a['pmin'], 3)
    at('slide 1: swing amplitude (max − min)/2 (W)', (max(ps) - min(ps)) / 2, a['A'], 3)
    at('slide 1: share of the cycle with p < 0, sampled (%)', 100 * sum(1 for q in ps if q < 0) / N_SAMPLE, a['negPct'], 1)
    at('slide 1: arccos(0.8) (rad)', math.acos(0.8), a['acos'], 4)
    at('slide 1: swing phase −θ checked: p(0) = 400 + 500 cos(−36.87°) (W)', p1(0.0), a['P'] + a['A'] * math.cos(-th), 9)

    # Slide 2: rms by integral.
    c = S['s2']
    at('slide 2: rms/peak of a sinusoid, by integral', rms(lambda x: math.cos(2 * math.pi * x), 1.0), c['k'], 4)
    saw = lambda x: c['saw'] * x          # T = 1: 0 to 12 V
    at('slide 2: sawtooth mean square by integral (V²)', mean(lambda x: saw(x) ** 2, 1.0), c['ms'], 6)
    at('slide 2: sawtooth rms by integral (V)', rms(saw, 1.0), c['rms'], 3)
    at('slide 2: sawtooth average by integral (V)', mean(saw, 1.0), c['avg'], 6)
    at('slide 2: the wrong answer 12/√2 (V)', c['saw'] / math.sqrt(2), c['wrong'], 3)
    at('slide 2: sawtooth in 4 Ω, mean of v²/R (W)', mean(lambda x: saw(x) ** 2 / c['R'], 1.0), c['P'], 6)
    at('slide 2: sawtooth in 4 Ω, peak power (W)', c['saw'] ** 2 / c['R'], c['ppk'], 9)
    at('slide 2: ±12 V square wave rms by integral (V)', rms(lambda x: c['sq'] if x < 0.5 else -c['sq'], 1.0), c['sq'], 3)
    pulse = lambda x: c['pulse'] if x < 0.25 else 0.0
    at('slide 2: 6 V pulse on T/4, mean square by integral (V²)', mean(lambda x: pulse(x) ** 2, 1.0), c['pms'], 2)
    at('slide 2: 6 V pulse on T/4, rms by integral (V)', rms(pulse, 1.0), c['prms'], 2)

    # Slide 3: average power P = mean of v·i, and the special cases at |Z| = 20 Ω.
    d = S['s3']
    at('slide 3: P, mean of v·i (W)', mean(p1, T1), d['P'], 6)
    I1r = a['Vr'] / abs(Z1)
    at('slide 3: I_rms² R (W)', I1r ** 2 * a['R'], d['I2R'], 9)
    for nm, z in (('R 20 Ω', complex(d['Rz'], 0)), ('L 20 mH', complex(0, a['w'] * d['L'])), ('C 50 µF', 1 / complex(0, a['w'] * d['C']))):
        im, ph = a['Vr'] * math.sqrt(2) / abs(z), cmath.phase(z)
        at('slide 3: |Z| of %s (Ω)' % nm, abs(z), d['Rz'], 9)
        P = mean(lambda x: Vm * math.cos(a['w'] * x) * im * math.cos(a['w'] * x - ph), T1)
        at('slide 3: %s average power by integral (W)' % nm, P, d['PR'] if nm[0] == 'R' else 0.0, 6)
    at('slide 3: resistor p peak, sampled (W)', max(Vm * math.cos(a['w'] * k * T1 / N_SAMPLE) ** 2 * Vm / d['Rz'] for k in range(N_SAMPLE)), d['pRmax'], 6)
    at('slide 3: |I| at 20 Ω (A rms)', a['Vr'] / d['Rz'], d['I'], 9)

    # Slide 4: S = V I* with rms phasors.
    e = S['s4']
    V = complex(e['V'], 0)
    I4 = V / Z1
    S4 = V * I4.conjugate()
    at('slide 4: |I| (A rms)', abs(I4), e['I'], 9); at('slide 4: ∠I (°)', ang(I4), e['thI'], 2)
    at('slide 4: |S| (VA)', abs(S4), e['S'], 9); at('slide 4: ∠S (°)', ang(S4), e['th'], 2)
    at('slide 4: P = Re S (W)', S4.real, e['P'], 9); at('slide 4: Q = Im S (VAR)', S4.imag, e['Q'], 9)
    at('slide 4: P equals slide 3 mean of v·i (W)', S4.real, mean(p1, T1), 6)
    Sc = V * (V / complex(a['R'], -a['X'])).conjugate()
    at('slide 4: Q of 16 − j12 Ω (VAR)', Sc.imag, e['Qc'], 9)
    at('slide 4: V²/Z* = I²Z (VA, real part)', (abs(V) ** 2 / Z1.conjugate()).real, abs(I4) ** 2 * Z1.real, 9)
    q_wave = mean(lambda x: p1(x) * math.sin(2 * a['w'] * x), T1) * 2
    at('slide 4: Q as the sin 2ωt amplitude of p(t), by integral (VAR)', q_wave, e['Q'], 6)

    # Slide 5: nodal solve at node 2 (top of C ∥ R2): (V2 − Vs)/(R1 + jωL) + V2/R2 + V2 jωC = 0.
    f = S['s5']
    Vs, wv = complex(f['Vs'], 0), f['w']
    ZL, ZC = complex(0, wv * f['L']), 1 / complex(0, wv * f['C'])
    Zs = f['R1'] + ZL
    V2 = (Vs / Zs) / (1 / Zs + 1 / f['R2'] + 1 / ZC)
    I1 = (Vs - V2) / Zs
    I2, I3 = V2 / f['R2'], V2 / ZC
    Y2 = 1 / f['R2'] + 1 / ZC
    at('slide 5: X_L (Ω)', ZL.imag, f['XL'], 9); at('slide 5: X_C (Ω)', ZC.imag, f['XC'], 9)
    at('slide 5: Y2 real (℧)', Y2.real, f['Y2'][0], 9); at('slide 5: Y2 imag (℧)', Y2.imag, f['Y2'][1], 9)
    at('slide 5: Z2 real (Ω)', (1 / Y2).real, f['Z2'][0], 9); at('slide 5: Z2 imag (Ω)', (1 / Y2).imag, f['Z2'][1], 9)
    at('slide 5: Z real (Ω)', (Vs / I1).real, f['Z'][0], 6); at('slide 5: Z imag (Ω)', (Vs / I1).imag, f['Z'][1], 6)
    for nm, z, w, dm in (('I1', I1, f['I1'], 9), ('V2', V2, f['V2'], 2), ('I2', I2, f['I2'], 3), ('I3', I3, f['I3'], 3)):
        at('slide 5: |%s|' % nm, abs(z), w[0], dm); at('slide 5: ∠%s (°)' % nm, ang(z), w[1], 2)
    at('slide 5: KCL I1 = I2 + I3 (A, largest gap)', abs(I1 - I2 - I3), 0.0, 9)
    at('slide 5: |V2|² (V²)', abs(V2) ** 2, f['V2sq'], 6)
    Sk = {'R1': (Vs - V2 - I1 * ZL) * I1.conjugate(), 'L': (I1 * ZL) * I1.conjugate(), 'R2': V2 * I2.conjugate(), 'C': V2 * I3.conjugate()}
    at('slide 5: S of R1, V I* (W)', Sk['R1'].real, f['SR1'], 6); at('slide 5: S of R1 imag', Sk['R1'].imag, 0.0, 6)
    at('slide 5: S of L, V I* (VAR)', Sk['L'].imag, f['QL'], 6); at('slide 5: S of L real', Sk['L'].real, 0.0, 6)
    at('slide 5: S of R2, V I* (W)', Sk['R2'].real, f['SR2'], 6); at('slide 5: S of C, V I* (VAR)', Sk['C'].imag, f['QC'], 6)
    Ssrc = Vs * I1.conjugate()
    tot = sum(Sk.values())
    at('slide 5: source V_s I1* real (W)', Ssrc.real, f['S'][0], 6); at('slide 5: source V_s I1* imag (VAR)', Ssrc.imag, f['S'][1], 6)
    at('slide 5: Σ S absorbed − V_s I1* (VA, gap)', abs(tot - Ssrc), 0.0, 9)
    at('slide 5: Σ|S_k| (VA)', sum(abs(z) for z in Sk.values()), f['sumAbs'], 6); at('slide 5: |S| of the source (VA)', abs(Ssrc), f['srcAbs'], 6)
    # Source power stated as delivered (Doug, 25 Dec 2026). The current entering the source's + terminal is −I1 (KCL at the
    # source's top node), so its passive-sign S is V_s (−I1)*; the power delivered is the negative of that.
    s_psc = Vs * (-I1).conjugate()                    # VA: the source's S on the passive sign convention (absorbed)
    s_del = -s_psc                                    # VA: stated as delivered
    s_abs = sum(Sk.values())                          # VA: R1, L, R2 and C on the passive sign convention
    at('slide 5: source S absorbed (passive sign) real (W)', s_psc.real, -f['S'][0], 6); at('slide 5: source S absorbed (passive sign) imag (VAR)', s_psc.imag, -f['S'][1], 6)
    at('slide 5: source S delivered real (W)', s_del.real, f['S'][0], 6); at('slide 5: source S delivered imag (VAR)', s_del.imag, f['S'][1], 6)
    at('slide 5: complex power delivered − absorbed (VA, gap)', abs(s_del - s_abs), 0.0, 9)
    m = re.search(r'the source delivers S = ([0-9.]+) \+ j([0-9.]+) VA', plain)
    at('slide 5 figure as written: source delivers P (W)', s_del.real, float(m.group(1)), 6); at('slide 5 figure as written: source delivers Q (VAR)', s_del.imag, float(m.group(2)), 6)
    m = re.search(r'complex power absorbed:\s*([0-9.]+) \+ j([0-9.]+) = ΣS of R', plain)
    at('slide 5 figure as written: delivered = absorbed, P (W)', s_abs.real, float(m.group(1)), 6); at('slide 5 figure as written: delivered = absorbed, Q (VAR)', s_abs.imag, float(m.group(2)), 6)
    m = re.search(r'the source’s S = −\(([0-9.]+) \+ j([0-9.]+)\) VA absorbed: that is ([0-9.]+) \+ j([0-9.]+) VA delivered', plain)
    at('slide 5 side row as written: passive-sign P absorbed (W)', s_psc.real, -float(m.group(1)), 6); at('slide 5 side row as written: passive-sign Q absorbed (VAR)', s_psc.imag, -float(m.group(2)), 6)
    at('slide 5 side row as written: P delivered (W)', s_del.real, float(m.group(3)), 6); at('slide 5 side row as written: Q delivered (VAR)', s_del.imag, float(m.group(4)), 6)
    ROWS.append((lec, 'slide 5: no "source absorbs" on the page; the capacitor keeps its −100 VAR', 0.0, 0.0,
                 'source absorbs' not in plain and 'The capacitor absorbs −100 VAR' in plain and abs(Sk['C'].imag - f['QC']) < 1e-6))

    # Exit ticket.
    q = S['exit']
    q1 = rms(lambda x: 10.0 if x < 0.5 else 0.0, 1.0)
    q2 = mean(lambda x: 100 * math.cos(2 * math.pi * x) * 2 * math.sin(2 * math.pi * x + math.radians(30)), 1.0)
    q3 = (complex(120, 0) * (complex(120, 0) / complex(6, -8)).conjugate()).imag
    q4 = 200 - 450                        # Q delivered = Σ Q absorbed: 200 = 450 + Q_C
    for k, (v, anchor, dp) in enumerate(((q1, 'for the first half', 3), (q2, '100 cos ωt', 6), (q3, '6 − j8', 6), (q4, '500 + j200', 9))):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor)), dp); at('exit %d (SHOWN)' % (k + 1), v, q['q%d' % (k + 1)], dp)

    # Lab: a series RLC solve here on a slider grid, against the page's labSolve (run only to be compared).
    def labx(R, Lm, Cu, w, Vr):
        """Series RLC on V_rms∠0°: [|Z|, ∠Z (rad), |I| (A rms), P (W), Q (VAR), |S| (VA), Re V I*, Im V I*]."""
        Z = complex(R, w * Lm * 1e-3) + 1 / complex(0, w * Cu * 1e-6)
        I = complex(Vr, 0) / Z
        Sx = complex(Vr, 0) * I.conjugate()
        return [abs(Z), cmath.phase(Z), abs(I), abs(I) ** 2 * R, abs(I) ** 2 * Z.imag, abs(Sx), Sx.real, Sx.imag]
    fn_js = re.search(r'(function labSolve\(o\) \{.*?\n\})', t, re.S).group(1)
    core = os.path.join(HERE, 'core', 'v2', 'circuit_core.js')
    grid = [(R, Lm, Cu, w, Vr) for R in (1, 7, 25, 50) for Lm in (0, 13, 50, 100) for Cu in (10, 100, 250, 500)
            for w in (100, 700, 1000, 3000) for Vr in (0, 5, 100, 150)]
    js = (open(core, encoding='utf-8').read() + '\nconst MILLI = 1e-3, MICRO = 1e-6;' + fn_js + 'const out = ' + json.dumps(grid) +
          '.map(function (g) { const s = labSolve({ R: g[0], L: g[1], C: g[2], w: g[3], Vr: g[4] }); return [s.Z, s.thZ, s.I, s.P, s.Q, s.S, s.VIr, s.VIi]; });'
          'process.stdout.write(JSON.stringify(out));')
    page = json.loads(subprocess.check_output(['node', '-'], input=js.encode('utf-8')))
    worst = 0.0
    for g, pg in zip(grid, page):
        mine = labx(*g)
        worst = max(worst, max(abs(x - y) / max(1.0, abs(x)) for x, y in zip(mine, pg)))
    ROWS.append((lec, 'lab: labSolve vs this solver on %d settings (largest relative gap)' % len(grid), worst, 0.0, worst <= 1e-9))
    L0 = labx(25, 50, 100, 1000, 100)
    g = S['lab']
    at('lab start: P (W)', L0[3], g['P'], 1); at('lab start: Q (VAR)', L0[4], g['Q'], 1); at('lab start: |S| (VA)', L0[5], g['S'], 1)
    at('lab start: |Z| (Ω)', L0[0], g['Z'], 2); at('lab start: ∠Z (°)', math.degrees(L0[1]), g['th'], 2)
    x = S['exp']
    lo, hi = 10.0, 500.0                  # µF: experiment 1, net Q = 0 found by bisection on Q(C), not by the formula
    for _ in range(200):
        mid = (lo + hi) / 2
        if labx(25, 50, mid, 1000, 100)[4] < 0:
            lo = mid
        else:
            hi = mid
    e1 = labx(25, 50, lo, 1000, 100)
    at('exp 1: C for net Q = 0, by bisection (µF)', lo, x['e1']['C'], 6); at('exp 1: |I| (A rms)', e1[2], x['e1']['I'], 6)
    at('exp 1: P (W)', e1[3], x['e1']['P'], 4); at('exp 1: Q_L = |I|² ωL (VAR)', e1[2] ** 2 * 1000 * 50e-3, x['e1']['QL'], 4)
    i2 = L0[2] ** 2
    at('exp 2: |S_R| (VA)', i2 * 25, x['e2']['SR'], 1); at('exp 2: |S_L| (VA)', i2 * 50, x['e2']['SL'], 1)
    at('exp 2: |S_C| (VA)', i2 * 10, x['e2']['SC'], 2); at('exp 2: Σ|S_k| (VA)', i2 * 85, x['e2']['sum'], 1); at('exp 2: |S| source (VA)', L0[5], x['e2']['S'], 1)
    e3 = labx(25, 50, 100, 2000, 100)
    at('exp 3: X (Ω)', e3[0] * math.sin(e3[1]), x['e3']['X'], 6); at('exp 3: |Z| (Ω)', e3[0], x['e3']['Z'], 2)
    at('exp 3: |I| (A rms)', e3[2], x['e3']['I'], 3); at('exp 3: P (W)', e3[3], x['e3']['P'], 2); at('exp 3: Q (VAR)', e3[4], x['e3']['Q'], 2)
    e4 = labx(30, 40, 50, 1000, 150)
    at('exp 4: |Z| (Ω)', e4[0], x['e4']['Z'], 2); at('exp 4: |I| (A rms)', e4[2], x['e4']['I'], 3); at('exp 4: ∠I (°)', -math.degrees(e4[1]), x['e4']['th'], 2)
    at('exp 4: P (W)', e4[3], x['e4']['P'], 1); at('exp 4: Q (VAR)', e4[4], x['e4']['Q'], 1); at('exp 4: |S| (VA)', e4[5], x['e4']['S'], 1)
    for txt in ('= 6.928 V', '= 0.6435/π = 20.5 %', '5∠−36.87° A', '44.72∠−63.43° V', '4.472∠−63.43° A', '2.236∠26.57° A',
                '200 + 400 + 200 + 100 = 900 VA', 'C = 1/(1000 × 50) = 20 µF.', '|S| = 624.0 VA.', '4.160∠−33.69° A rms', 'P = 25.91 W'):
        onpage(txt)


def c22_maxpower():
    """C22 Maximum Power Transfer v1.0.0 (Week 10, C22_MaxPower/): every circuit is entered element by element into a small
    real modified-nodal-analysis solver written here (resistors, independent current and voltage sources and a
    current-controlled current source whose control current is that of a 0 V source in series with the controlling
    resistor) and solved by Gaussian elimination with partial pivoting, never by the lecture's JavaScript. Thévenin values
    three ways: V_oc with the terminals open, I_sc with a 0 V source across them, R_Th with the independent sources off
    and a 1 A test source pushed into terminal a (the dependent source left on). The original circuits' efficiencies:
    the load's v·i over the total power the sources deliver (each source's delivered power, counted when it is positive):
    slide 4's 23.1 % and 100 %, experiment 4's 96.2 % and the exit ticket's 17.1 %. A dense sweep of R_L (0 to 60 Ω in
    5 mΩ steps, then refined) finds every best load and its power. The lab's labSolve (run only to be compared) against
    this solver on every slider setting. Each value written in the lecture's SHOWN constant is compared at the three
    significant figures the page prints; each hand value, printed the page's way, must appear in the page's markup."""
    lec = 'C22_MaxPower'
    t, b = src(lec), body(lec)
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
    for k, (v, anchor) in enumerate(((q1, 'V<sub>Th</sub> = 18 V'), (q2, 'I<sub>N</sub> = 2 A in parallel'), (q3, 'A 20 V source feeds node x'), (q4, "Slide 5's circuit has its best load"))):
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
    for txt in ('pmax = 24²/(4 × 8) = 18 W', 'η = 18/78 = 23.1 %, not 50 %', 'RTh = vT/1 A = 4 Ω', 'i1 = −0.167 A: against its arrow', 'pmax = 12²/(4 × 4) = 9 W', 'η = 3.125/3.25 = 96.2 %, far above 50 %.', 'Rs = 5 Ω: 17.8 W', '8/9 = 89 %'):
        onpage(txt)


def c23_powerfactor():
    """C23 Power Factor and Its Correction v1.0.0 (Week 11, C23_PowerFactor/): slides 1, 4 to 6, 8 and 9, the exit ticket and
    the experiments, by complex power written here (S = V I*, a capacitor's S = |V|^2 / Z*), never by the lecture's
    JavaScript. Each value in the lecture's SHOWN constant is compared at the decimals the page prints, the exit answers
    with the page's data-ans, and each hand value, printed the page's way, must appear in the markup."""
    import cmath
    import math
    lec = 'C23_PowerFactor'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    V, W = 240.0, 2 * math.pi * 60

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def load(p, pf):
        """Complex power (VA) of a load of p watts at pf lagging."""
        return cmath.rect(p / pf, math.acos(pf))

    def cap(uf):
        """Complex power (VA) of a capacitor of uf microfarads at 240 V, 60 Hz: |V|^2 / Z*."""
        return V ** 2 / (1 / (1j * W * uf * 1e-6)).conjugate()

    def amps(s):
        """Rms current (A) of complex power s at 240 V."""
        return abs((s / V).conjugate())
    at('slide 1 angle at pf 0.8 (deg)', math.degrees(cmath.phase(load(1, 0.8))), S['s1']['th'], 1)
    a, sa, sb = S['s4'], load(4800, 1), load(4800, 0.8)
    for k, s in enumerate((sa, sb)):
        at('slide 4 current %s (A)' % 'AB'[k], amps(s), a['I'][k], 9); at('slide 4 line loss %s (W)' % 'AB'[k], amps(s) ** 2 * a['R'], a['loss'][k], 9); at('slide 4 |S| %s (kVA)' % 'AB'[k], abs(s) / 1e3, a['S'][k], 9)
        onpage('line loss %.0f W' % (amps(s) ** 2 * 0.4)); onpage('needs %.1f kVA' % (abs(s) / 1e3))
    at('slide 4 extra loss (%)', 100 * (amps(sb) ** 2 / amps(sa) ** 2 - 1), a['more'], 0)
    m, h, e = load(6000, 0.6), load(9000, 1), S['s5']
    at('slide 5 motor |S| (kVA)', abs(m) / 1e3, e['S1'], 9); at('slide 5 motor Q (kvar)', m.imag / 1e3, e['Q'], 9); at('slide 5 total |S| (kVA)', abs(m + h) / 1e3, e['S'], 9)
    at('slide 5 total pf', (m + h).real / abs(m + h), e['pf'], 2); at('slide 5 motor angle (deg)', math.degrees(cmath.phase(m)), e['th1'], 2); onpage('pf = 15/17 = 0.88 lagging')
    e = S['s6']; s0, s1 = 80 + 60j, 80 + 60j - 45j
    at('slide 6 |S| before (VA)', abs(s0), e['S'], 9); at('slide 6 Q after (VAR)', s1.imag, e['Q2'], 9); at('slide 6 |S| after (VA)', abs(s1), e['S2'], 1); at('slide 6 pf after', s1.real / abs(s1), e['pf2'], 2); at('slide 6 less current (%)', 100 * (1 - abs(s1) / abs(s0)), e['less'], 0)
    e = S['s8']; s2 = load(4800, 0.96); dq = (sb - s2).imag; xc = V ** 2 / dq; uf = 1e6 / (W * xc)
    for k, s in enumerate((sb, s2)):
        at('slide 8 |S| %d (kVA)' % (k + 1), abs(s) / 1e3, e['S'][k], 9); at('slide 8 Q %d (kvar)' % (k + 1), s.imag / 1e3, e['Q'][k], 9); at('slide 8 I %d (A)' % (k + 1), amps(s), e['I'][k], 1)
    at('slide 8 dQ (kvar)', dq / 1e3, e['dQ'], 9); at('slide 8 X_C (ohm)', xc, e['XC'], 1); at('slide 8 C (uF)', uf, e['C'], 0); at('slide 8 capacitor current (A)', V / xc, e['IC'], 1); at('slide 8 less loss (%)', 100 * (1 - (amps(s2) / amps(sb)) ** 2), e['loss'], 0)
    w = sb - 1000j
    at('slide 8 mistake Q (kvar)', w.imag / 1e3, e['wrong']['Q'], 9); at('slide 8 mistake |S| (kVA)', abs(w) / 1e3, e['wrong']['S'], 2); at('slide 8 mistake pf', w.real / abs(w), e['wrong']['pf'], 2)
    onpage('X_C = 26.2 Ω and C = 101 µF'.replace('_', '')); onpage('25 A down to 20.8 A')
    # slide 9 and the experiments: the source sees the load plus the capacitor
    e, light, L = S['s9'], load(1000, 0.8), S['s9']['light']
    at('slide 9 C for unity (uF)', 1e6 * sb.imag / (W * V ** 2), e['C1'], 0); over = sb + cap(250); lt = light + cap(101)
    at('slide 9 250 uF: I (A)', amps(over), e['I2'], 1); at('slide 9 250 uF: pf', over.real / abs(over), e['pfC2'], 2)
    at('slide 9 1 kW alone: I (A)', amps(light), L['I0'], 1); at('slide 9 1 kW, 101 uF: I (A)', amps(lt), L['I'], 1); at('slide 9 1 kW: Q (kvar)', light.imag / 1e3, L['Q'], 2); at('slide 9 101 uF: Q (kvar)', -cap(101).imag / 1e3, L['QC'], 2); at('slide 9 1 kW, 101 uF: Q (kvar)', lt.imag / 1e3, L['Q2'], 2); at('slide 9 1 kW, 101 uF: pf', lt.real / abs(lt), L['pf'], 2)
    onpage('21.4 A, 0.93 leading'); onpage('7.3 A, 0.57 leading')
    # exit ticket
    for k, (anchor, v) in enumerate((('takes 3 kW and 5 kVA', 3 / 5), ('2.4 kW load at pf 0.50', amps(load(2400, 0.5))), ('load 2 takes 1 kW', abs(3 + 2j + 1 + 1j)), ('to reach unity', load(4, 0.8).imag))):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), v, S['exit']['q%d' % (k + 1)], 9)
    e, s = S['exp'], sb + cap(101)
    at('exp 1 pf', s.real / abs(s), e['e1'][0], 3); at('exp 1 I (A)', amps(s), e['e1'][1], 2); at('exp 2 I (A)', amps(over), e['e2'][0], 2); at('exp 2 pf', over.real / abs(over), e['e2'][1], 3)
    at('exp 3 I with (A)', amps(lt), e['e3'][0], 2); at('exp 3 I without (A)', amps(light), e['e3'][1], 2); at('exp 3 pf', lt.real / abs(lt), e['e3'][2], 3)
    y = load(3000, 0.6); q = e['e4']
    at('exp 4 dQ (kvar)', y.imag / 1e3, q['dQ'], 9); at('exp 4 X_C (ohm)', V ** 2 / y.imag, q['XC'], 9); at('exp 4 C (uF)', 1e6 * y.imag / (W * V ** 2), q['C'], 1); at('exp 4 I (A)', 3000 / V, q['I'], 9); at('exp 4 I before (A)', amps(y), q['I0'], 1)


def c24_maxpowerac():
    """C24 Maximum Power Transfer in AC Circuits v1.0.0 (Week 11, C24_MaxPowerAC/): slides 2 to 7 and 9, the exit ticket and
    the experiments, by complex phasors written here (P = Re(V I*); slide 9 by its node voltage and by an open and a short
    circuit), never by the lecture's JavaScript. Each value in the lecture's SHOWN constant is compared at the decimals the
    page prints, the exit answers with the page's data-ans, and hand values must appear in the markup."""
    import cmath
    import math
    lec = 'C24_MaxPowerAC'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    Z = 6 + 8j

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-9))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def load(zl, v=60, zs=Z):
        """Load on v (V rms) behind zs: current phasor, complex power in the load, efficiency (%)."""
        i = v / (zs + zl); s = i * zl * i.conjugate()
        return i, s, 100 * s.real / (v * i.conjugate()).real
    e = S['s2']
    for x, p in zip(e['X'], e['P']):
        at('slide 2 P at X_L = %d (W)' % x, load(e['R'] + 1j * x)[1].real, p, 0)
    i, s, eta = load(6 - 8j); e = S['s4']
    at('slide 2 I at the match (A)', abs(i), S['s2']['I'], 9); at('slide 2 I in phase (deg)', math.degrees(cmath.phase(i)), 0, 9)
    at('slide 4 I (A)', abs(i), e['I'], 9); at('slide 4 V_L (V)', abs(i * (6 - 8j)), e['VL'], 9); at('slide 4 P (W)', s.real, e['P'], 9); at('slide 4 Q_L (VAR)', s.imag, e['QL'], 9)
    i, s, _ = load(Z); at('slide 4 Z_L = Z_Th: I (A)', abs(i), e['wrong']['I'], 9); at('slide 4 Z_L = Z_Th: P (W)', s.real, e['wrong']['P'], 9)
    e = S['s5']; vm = 60 * 2 ** 0.5; pk = [(5 * 2 ** 0.5 * math.cos(math.radians(k))) ** 2 * 6 for k in range(360)]
    at('slide 5 peak (V)', vm, e['Vm'], 1); at('slide 5 average of p (W)', sum(pk) / 360, e['P'], 9); at('slide 5 peak of p (W)', max(pk), e['pMax'], 9); onpage('84.9 V peak')
    e = S['s6']; best = max((load(r / 100)[1].real, r / 100) for r in range(0, 4001))
    at('slide 6 P at 6 ohms (W)', load(6)[1].real, e['P6'], 0); at('slide 6 best resistor by search (ohm)', best[1], e['R'], 9); at('slide 6 its power (W)', best[0], e['P'], 9); at('slide 6 share (%)', 100 * best[0] / 150, e['part'], 9)
    top = max((load(complex(r / 4, x / 4))[1].real, r / 4, x / 4) for r in range(0, 161) for x in range(-120, 81))
    at('best load by search: R_L (ohm)', top[1], 6, 9); at('best load by search: X_L (ohm)', top[2], -8, 9); at('best load by search: P (W)', top[0], 150, 9)
    e = S['s7']; i, s, y = load(24 - 8j)
    at('slide 7 I (A)', abs(i), e['I'], 9); at('slide 7 P (W)', s.real, e['P'], 9); at('slide 7 heat inside (W)', abs(i) ** 2 * 6, e['H'], 9); at('slide 7 efficiency (%)', y, e['eta'], 9); at('slide 7 efficiency at the match (%)', eta, 50, 9)
    # slide 9: open-circuit voltage over short-circuit current, then the whole circuit by its node voltage
    e = S['s9']; vs, r1, xs, z2 = e['V'], e['R1'], 1j * e['Xs'], complex(*e['Z2'])

    def node(y):
        """Voltage at the shunt inductor with admittance y to the right of it."""
        return (vs / r1) / (1 / r1 + 1 / xs + y)
    voc = node(0); zth = voc / (node(1 / z2) / z2); zl = zth.conjugate(); i, s, _ = load(zl, voc, zth)
    v = node(1 / (z2 + zl)); il = v / (z2 + zl); i1 = (vs - v) / r1
    at('slide 9 |V_Th| (V)', abs(voc), e['Vth'], 1); at('slide 9 angle (deg)', math.degrees(cmath.phase(voc)), e['ang'], 9); at('slide 9 R_Th (ohm)', zth.real, e['Zth'][0], 9); at('slide 9 X_Th (ohm)', zth.imag, e['Zth'][1], 9)
    at('slide 9 C (uF)', 1e6 / (e['w'] * -zl.imag), e['C'], 1); at('slide 9 I (A)', abs(i), e['I'], 2); at('slide 9 P (W)', s.real, e['P'], 9); at('slide 9 P in the real circuit (W)', abs(il) ** 2 * zl.real, e['P'], 9)
    at('slide 9 source (W)', (vs * i1.conjugate()).real, e['src'], 9); at('slide 9 in 8 ohms (W)', abs(i1) ** 2 * r1, e['R1P'], 9); at('slide 9 in 1 ohm (W)', abs(il) ** 2 * z2.real, e['R2P'], 9); at('slide 9 efficiency (%)', 100 * abs(il) ** 2 * zl.real / (vs * i1.conjugate()).real, e['eta'], 9)
    i, s, _ = load(zth, voc, zth); at('slide 9 mistake |Z| (ohm)', abs(2 * zth), e['wrong']['Z'], 9); at('slide 9 mistake I (A)', abs(i), e['wrong']['I'], 2); at('slide 9 mistake P (W)', s.real, e['wrong']['P'], 0)
    onpage('Only 37 W of a possible 250 W'); onpage('625 W from the source = 325 + 50 + 250 W'); onpage('83.3 µF')
    # exit ticket
    for k, (anchor, v) in enumerate((('What load reactance takes the most power', -(3 - 4j).imag), ('20 V rms and', load(5 - 2j, 20, 5 + 2j)[1].real), ('What is its best value', abs(3 - 4j)), ('40 cos', load(5, 40 / 2 ** 0.5, 5)[1].real))):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor)), 9); at('exit %d (SHOWN)' % (k + 1), v, S['exit']['q%d' % (k + 1)], 9)
    e = S['exp']
    for k, z in enumerate((24, 24 - 8j, 6 - 8j)):
        at('exp 1 step %d (W)' % (k + 1), load(z)[1].real, e['e1'][k], 1)
    for k, z in enumerate((6, 10, 20)):
        at('exp 2 P at %d ohms (W)' % z, load(z)[1].real, e['e2'][k], 1)
    for k, z in enumerate((6 - 8j, 24 - 8j)):
        at('exp 3 P (W)', load(z)[1].real, e['e3'][2 * k], 1); at('exp 3 efficiency (%)', load(z)[2], e['e3'][2 * k + 1], 1)
    y = e['e4']; z = complex(*y['Z'])
    at('exp 4 P (W)', load(z.conjugate(), y['V'], z)[1].real, y['P'], 9); at('exp 4 resistor alone (ohm)', abs(z), y['R'], 9); at('exp 4 resistor alone (W)', load(abs(z), y['V'], z)[1].real, y['PR'], 1)


def c25_firstorder():
    """C25 First-Order RC and RL Circuits v1.0.0 (Week 12, C25_FirstOrder/): slides 2 to 6, 9 and 10, the exit ticket and the
    experiments, by stepping each circuit's KCL or KVL through time (midpoint rule, written here), so the exponential formula
    the lecture uses is never used to check it. DC values come from node voltages. Each value in the lecture's SHOWN constant
    is compared at the decimals the page prints, the exit answers with the page's data-ans, and hand values must appear in
    the markup."""
    lec = 'C25_FirstOrder'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def run(rate, x, time, n=20000):
        """x after time, from its rate of change."""
        h = time / n
        for _ in range(n):
            x += h * rate(x + h * rate(x) / 2)
        return x

    def tau(rate, x0, xf):
        """Time for the distance to xf to fall to 1/e of the start (bisection on the stepped circuit)."""
        lo, hi = 0.0, 5.0
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if abs(run(rate, x0, mid, 2000) - xf) > abs(x0 - xf) / 2.718281828459045 else (lo, mid)
        return lo

    def rc(a, r, c):
        """Rate of a capacitor's voltage behind source a and resistance r."""
        return lambda v: (a - v) / r / c

    def rl(a, r, ind):
        """Rate of an inductor's current in a loop with source a and resistance r."""
        return lambda i: (a - r * i) / ind
    e = S['s2']; g = rc(0, 2000, 1e-4)
    at('slides 2-4 T_C (s)', tau(g, 12, 0), e['Tc'], 4); at('slide 4 v at T_C (V)', run(g, 12, 0.2), e['v1'], 2); at('slide 4 starting slope (V/s)', -g(12), e['slope'], 9)
    for k, x in enumerate(e['left']):
        at('slide 4 left after %d T_C' % (k + 1), run(g, 12, 0.2 * (k + 1)) / 12, x, 3)
    onpage('4.41 V, 36.8 % left')
    e = S['s5']; g = rl(0, 4, 0.8)
    at('slide 5 T_C (s)', tau(g, 3, 0), e['Tc'], 4); at('slide 5 i at T_C (A)', run(g, 3, 0.2), e['i1'], 2); at('slide 5 v_L at 0+ (V)', 0.8 * g(3), e['v0'], 9); at('slide 5 v_L with 8 ohms (V)', 0.8 * rl(0, 8, 0.8)(3), e['v2'], 9); onpage('1.10 A at T_C'.replace('_', ''))
    e = S['s6']; g = rc(12, 2000, 1e-4); v = run(g, 4, 0.2)
    at('slide 6 v at T_C (V)', v, e['v1'], 2); at('slide 6 gap at T_C (V)', 12 - v, e['gap'], 2); at('slide 6 K (V)', 4 - run(g, 4, 5), e['K'], 6)
    at('slide 7 zero-input + zero-state (V)', run(rc(0, 2000, 1e-4), 4, 0.2) + run(g, 0, 0.2), e['v1'], 2)

    def node9(closed):
        """Slide 9's capacitor voltage in DC steady state (kilohms)."""
        return (24 / 4) / (1 / 4 + 1 / 12 + (1 / 6 if closed else 0))

    def rate9(v):
        """Slide 9 after the switch: KCL at the capacitor."""
        return ((24 - v) / 4e3 - v / 12e3 - v / 6e3) / 50e-6
    e = S['s9']
    at('slide 9 V_0 (V)', node9(False), e['V0'], 9); at('slide 9 V_final (V)', node9(True), e['Vf'], 9); at('slide 9 T_C (s)', tau(rate9, 18, 12), e['Tc'], 4); at('slide 9 R_Th (kohm)', tau(rate9, 18, 12) / 50e-6 / 1e3, e['Rth'], 3)
    at('slide 9 v at T_C (V)', run(rate9, 18, 0.1), e['v1'], 1); at('slide 9 i_C at 0+ (mA)', 50e-6 * rate9(18) * 1e3, e['iC'], 9); at('slide 9 in (mA)', (24 - 18) / 4, e['iIn'], 9); at('slide 9 out (mA)', 18 / 12 + 18 / 6, e['iOut'], 9)
    at('slide 9 mistake T_C (s)', tau(lambda v: ((24 - v) / 4e3 - v / 12e3) / 50e-6, 0, 18), e['wrong']['Tc'], 4); onpage('1.5 mA in, 4.5 mA out')

    def node10(closed):
        """Slide 10's node voltage with the inductor a short."""
        return (24 / 6) / (1 / 6 + 1 / 2 + (1 / 3 if closed else 0))
    e = S['s10']; g = rl(24, 8, 0.4)
    at('slide 10 I_0 (A)', node10(True) / 2, e['I0'], 9); at('slide 10 I_final (A)', node10(False) / 2, e['If'], 9); at('slide 10 source (A)', (24 - node10(True)) / 6, e['Is'], 2); at('slide 10 seen (ohm)', 24 / ((24 - node10(True)) / 6), e['seen'], 9)
    at('slide 10 T_C (s)', tau(g, 2, 3), e['Tc'], 4); at('slide 10 i at T_C (A)', run(g, 2, 0.05), e['i1'], 2); at('slide 10 v_L at 0+ (V)', 0.4 * g(2), e['vL'], 9); onpage('= 8 V across L')
    for k, (anchor, v, dp) in enumerate((('20 µF capacitor has', tau(lambda v: (-v / 6e3 - v / 3e3) / 20e-6, 10, 0), 4), ('0.6 H inductor is', tau(rl(0, 3, 0.6), 2, 0), 4), ('How many volts are across it', abs(0.6 * rl(0, 3, 0.6)(2)), 6), ('starts at 10 V and ends at 2 V', run(rc(2, 1000, 1e-3), 10, 1), 3))):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor)), dp); at('exit %d (SHOWN)' % (k + 1), v, S['exit']['q%d' % (k + 1)], dp)
    e = S['exp']; g = rc(6, 2500, 120e-6)
    for k, n in enumerate((1, 2, 5)):
        at('exp 1 after %d T_C (V)' % n, run(g, -12, 0.3 * n), e['e1'][k], 2)
    for n in range(3):
        at('exp 1 gap after %d T_C (V)' % n, 6 - run(g, -12, 0.3 * n), e['gap'][n], 2)
    for r, cap in ((4000, 180e-6), (3000, 240e-6)):
        at('exp 2 v at 0.5 s (V)', run(rc(12, r, cap), 0, 0.5), e['e2']['v'], 2)
    lo, hi = 0.1, 2.0
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if run(rc(12, 1, mid), 0, 0.5, 2000) > 6 else (lo, mid)
    at('exp 2 T_C that reaches 6 V at 0.5 s (s)', lo, e['e2']['Tc'], 3)
    v = run(rc(-12, 3000, 1e-4), 12, 0.3)
    at('exp 3 i at 0+ (mA)', (-12 - 12) / 3, e['e3'][0], 9); at('exp 3 v (V)', v, e['e3'][1], 2); at('exp 3 i (mA)', (-12 - v) / 3, e['e3'][2], 2)
    e = e['e4']; g = rl(10, 2, 1)
    at('exp 4 T_C (s)', tau(g, 3, 5), e['Tc'], 4); at('exp 4 I_final (A)', run(g, 3, 20), e['If'], 6); at('exp 4 i at T_C (A)', run(g, 3, 0.5), e['i1'], 3)


def c26_secondorder():
    """C26 Second-Order RLC Circuits v1.0.0 (Week 12, C26_SecondOrder/): slides 4 to 9, 11 and 12, the exit ticket and the
    experiments, by stepping each circuit's KVL or KCL through time (midpoint rule, written here), so the three formulas and
    the roots the lecture teaches are never used to check it. Peaks, periods and settling times are read off the stepped
    curves. Each value in the lecture's SHOWN constant is compared at the decimals the page prints, the exit answers with the
    page's data-ans, and hand values must appear in the markup."""
    lec = 'C26_SecondOrder'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def walk(rate, x, y, end, n=30000):
        """The states (time, x, y) from 0 to end, from their rates of change."""
        h = end / n
        out = [(0.0, x, y)]
        for k in range(n):
            p, q = rate(x, y)
            p, q = rate(x + h * p / 2, y + h * q / 2)
            x, y = x + h * p, y + h * q
            out.append(((k + 1) * h, x, y))
        return out

    def series(r, ind, cap, a, v0, i0, end):
        """Capacitor voltage and loop current: C v' = i, L i' = a - R i - v."""
        return walk(lambda v, i: (i / cap, (a - r * i - v) / ind), v0, i0, end)

    def parallel(r, ind, cap, v0, i0, end):
        """Node voltage and inductor current, no source: C v' = -v/R - i, L i' = v."""
        return walk(lambda v, i: ((-v / r - i) / cap, v / ind), v0, i0, end)

    def high(run, j=1, sign=1):
        """The row where state j is highest (sign 1) or lowest (-1)."""
        return max(run, key=lambda q: sign * q[j])

    def value(run, time):
        """State 1 at the step nearest time."""
        return run[round(time / run[1][0])][1]

    def peaks(run, final):
        """Rows of the local maxima above final."""
        return [run[k] for k in range(1, len(run) - 1) if run[k - 1][1] < run[k][1] >= run[k + 1][1] and run[k][1] > final]

    def edge(rings, lo, hi):
        """The R where the circuit stops (or starts) to swing past its final value, by bisection on stepped runs."""
        up = rings(lo)
        for _ in range(14):
            mid = (lo * hi) ** 0.5
            lo, hi = (mid, hi) if rings(mid) == up else (lo, mid)
        return (lo * hi) ** 0.5
    k = S['c']; ind, cap = k['L'], k['C']
    free = series(1e-9, ind, cap, 0, 10, 0, 2.5e-4)
    at('omega_0: 2 pi over the period with no resistance (rad/s, 3 figures)', 2 * 3.141592653589793 / peaks(free, 0)[0][0] / 1e3, k['w0'] / 1e3, 1)
    rs = edge(lambda r: min(q[1] for q in series(r, ind, cap, 0, 10, 0, 1.5e-3)[::30]) < -1e-9, 40, 90)
    ROWS.append((lec, 'series R where the swing stops (ohm, within 2 %)', rs, k['Rs'], abs(rs - k['Rs']) < 0.02 * k['Rs']))
    at('series edge: R^2 = 4L/C', (4 * ind / cap) ** 0.5, k['Rs'], 1); at('parallel edge: 1/R^2 = 4C/L', (4 * cap / ind) ** -0.5, k['Rp'], 1)
    e = S['s4']; w = series(e['R'], ind, cap, 0, 10, 0, 6e-4); at('slide 4 slower rate at 300 ohms, late (1/s)', math.log(value(w, 6e-4) / value(w, 4e-4)) / 2e-4, e['s1'], 0); at('slide 4 1/3371 (us)', -1e6 / e['s1'], e['tau'], 0)
    e = S['s5']; w = series(e['R'], ind, cap, 0, 10, 0, 2.5e-4); q = peaks(w, 0)[0]
    at('slide 5 period (us)', q[0] * 1e6, e['T'], 0); at('slide 5 second peak (V)', q[1], e['p2'], 2); at('slide 5 alpha from the peaks (Np/s)', math.log(10 / q[1]) / q[0] / 1e3, e['a'] / 1e3, 2); at('slide 5 omega_d (1000 rad/s)', 2 * math.pi / q[0] / 1e3, e['wd'] / 1e3, 1)
    e = S['s6']; q = high(w, 2, -1); at('slide 6 starting slope (A/s)', -(0 * 10 + 10) / ind, e['slope'], 6); at('slide 6 first peak (A)', q[2], e['peak'], 2); at('slide 6 at (us)', q[0] * 1e6, e['tp'], 0); at('slide 6 A_2 (A)', e['slope'] / S['s5']['wd'], e['A2'], 3)
    e = S['s8']; w = series(e['R'], ind, cap, e['VS'], e['V0'], 0, 3e-4); q = high(w)
    at('slide 8 peak (V)', q[1], e['peak'], 2); at('slide 8 at (us)', q[0] * 1e6, e['tp'], 0); at('slide 8 A_1 (V)', e['V0'] - w[-1][1], e['A1'], 0); at('slide 8 A_2 (V)', e['a'] * e['A1'] / e['wd'], e['A2'], 2)
    quarter = math.pi / 2 / e['wd']; at('slide 8 v a quarter swing in (V)', value(w, quarter), 10 + math.exp(-e['a'] * quarter) * e['A2'], 2)
    e = S['s9']; q = high(series(10, ind, cap, 10, 0, 0, 2e-4)); at('slide 9 peak at 10 ohms (V)', q[1], e['peak'], 2); at('slide 9 at (us)', q[0] * 1e6, e['tp'], 0); at('slide 9 overshoot', q[1] / 10 - 1, e['over'], 3)
    at('slide 9 left at 300 ohms (V)', 10 - series(300, ind, cap, 10, 0, 0, 6e-4)[-1][1], e['left'], 1)
    for r, want in ((e['R'], e['t50']), ((4 * ind / cap) ** 0.5, e['t63'])):
        at('slide 9 settling at %.1f ohms (us)' % r, max(q[0] for q in series(r, ind, cap, 10, 0, 0, 3e-4) if abs(q[1] - 10) > 0.2) * 1e6, want, 0)
    e = S['s11']; i0 = e['V'] / e['R']; w = series(e['R'], e['L'], e['C'], e['V'], 0, i0, 3e-3); q = high(w)
    at('slide 11 I_0 (A)', i0, e['I0'], 9); at('slide 11 starting slope (V/s)', i0 / e['C'], e['slope'], 6); at('slide 11 peak (V)', q[1], e['peak'], 1); at('slide 11 at (ms)', q[0] * 1e3, e['tp'], 2)
    x = math.pi / 2 / e['wd']; at('slide 11 the written answer at 4000t = pi/2 (V)', value(w, x), 12 + math.exp(-e['a'] * x) * e['A2'], 2); at('slide 11 the written answer at 4000t = pi (V)', value(w, 2 * x), 12 - math.exp(-2 * e['a'] * x) * e['A1'], 2)
    at('slide 11 mistake: peak from zero slope (V)', high(series(e['R'], e['L'], e['C'], e['V'], 0, 0, 3e-3))[1], e['wrong']['peak'], 1)
    e = S['s12']; i0 = e['V'] / e['Rs']; w = parallel(e['R'], e['L'], e['C'], 0, i0, 5e-3); q = high(w, 1, -1)
    at('slide 12 I_0 (A)', i0, e['I0'], 9); at('slide 12 starting slope (V/s)', -i0 / e['C'], e['slope'], 6); at('slide 12 dip (V)', q[1], e['dip'], 2); at('slide 12 at (ms)', q[0] * 1e3, e['tp'], 2)
    for x in (2e-4, 1e-3, 3e-3):
        at('slide 12 the written answer at %g ms (V)' % (x * 1e3), value(w, x), e['A1'] * math.exp(e['s1'] * x) + e['A2'] * math.exp(e['s2'] * x), 3)
    onpage('it opens at t = 0: find v_C'.replace('_', '')); onpage('slope: 36,000 + 14,000 = 50,000 V/s'); onpage('all of 30 V/1 kΩ = 30 mA goes through L')
    ring = peaks(series(0, 0.025, 1.6e-6, 0, 1, 0, 1.5e-3), 0)[0][0]
    damped = peaks(series(2 * 600, 1.0, 1e-6, 0, 0, 1e-3, 1.2e-2), 0)
    w0q, slope = 2 * math.pi / ring, walk(lambda v, i: (i / 1.6e-6, (-30 * i - v) / 0.025), 2, 0.1, 1e-10, 100)
    answers = (('500 Ω, 2 µF and an inductor', 1 / 500 / 2e-6 / 2, 6), ('L = 25 mH and C = 1.6 µF', round(w0q), 0), ('That circuit has R = 30 Ω', (slope[-1][2] - 0.1) / 1e-10, 1), ('α = 600 Np/s', 2 * math.pi / (damped[1][0] - damped[0][0]), 0))
    for j, (anchor, v, dp) in enumerate(answers):
        at('exit %d (data-ans)' % (j + 1), v, float(exit_ans(b, anchor)), dp); at('exit %d (SHOWN)' % (j + 1), v, S['exit']['q%d' % (j + 1)], dp)
    e = S['exp']
    for c_uf, r in e['e1']:
        at('exp 1 critical R at %g uF (ohm)' % c_uf, (4 * 1e-3 / (c_uf * 1e-6)) ** 0.5, r, 6)
    y = e['e2']; q = peaks(series(y['R'], 1e-3, y['C'] * 1e-6, 10, 0, 0, 2.5e-4), 10)
    at('exp 2 first peak (V)', q[0][1], y['v1'], 2); at('exp 2 at (us)', q[0][0] * 1e6, y['t1'], 0); at('exp 2 second peak (V)', q[1][1], y['v2'], 2); at('exp 2 at (us)', q[1][0] * 1e6, y['t2'], 0)
    for r, v in zip(e['e3']['R'], e['e3']['v']):
        at('exp 3 highest voltage at %d ohms (V)' % r, high(series(r, 1e-3, 1.6e-6, 10, 0, 0, 3e-4))[1], v, 2)
    y = e['e4']; at('exp 4 omega_0 (rad/s)', (y['L'] * y['C']) ** -0.5, y['w0'], 6); at('exp 4 R (ohm)', (4 * y['L'] / y['C']) ** 0.5, y['R'], 6); at('exp 4 v at 1 ms (V)', series(y['R'], y['L'], y['C'], 10, 0, 0, 1e-3)[-1][1], y['v'], 3)


def c27_laplace():
    """C27 The Laplace Transform and Its Table v1.0.0 (Week 13, C27_Laplace/): every transform the page shows is checked by
    integrating f(t)e^(-st) numerically (Simpson's rule, written here) at several real s, never by the table; C25's RC and
    C26's RLC are stepped through time (midpoint rule) from their KVL, so the responses the page transforms come from the
    circuits; limits of sF(s) are taken at large and small s numerically. Each value in the lecture's SHOWN constant is
    compared at the decimals the page prints, the exit answers with the page's data-ans, and hand values must appear in
    the markup."""
    lec = 'C27_Laplace'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub|sup|mi|mo|mn|mrow|msup|msub|mfrac|math)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def same(what, got, want, rel=1e-4):
        """Record got against want to a relative rel (for transforms compared at a point)."""
        ROWS.append((lec, what, float(got), float(want), abs(got - want) <= rel * max(1.0, abs(want))))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def lap(f, s, end=60.0, n=120000, impulse=0.0):
        """The one-sided transform of f at real s: Simpson's rule on f(t)e^(-st) from 0 to end, plus an impulse's area at 0."""
        h = end / n
        tot = f(0.0) + f(end) * math.exp(-s * end)
        for k in range(1, n):
            x = k * h
            tot += (4 if k % 2 else 2) * f(x) * math.exp(-s * x)
        return tot * h / 3 + impulse

    def walk(rate, x, y, end, n):
        """States (time, x, y) from 0 to end from their rates of change (midpoint rule)."""
        h = end / n
        out = [(0.0, x, y)]
        for k in range(n):
            p, q = rate(x, y)
            p, q = rate(x + h * p / 2, y + h * q / 2)
            x, y = x + h * p, y + h * q
            out.append(((k + 1) * h, x, y))
        return out

    def interp(run, j):
        """State j of a stepped run as a function of time (straight lines between steps; the last value after the end)."""
        h = run[1][0]
        def f(x):
            k = x / h
            i = int(k)
            if i >= len(run) - 1:
                return run[-1][j]
            return run[i][j] + (run[i + 1][j] - run[i][j]) * (k - i)
        return f

    def limit(F, s):
        """s F(s) at one value of s (the theorems' limits are read at very large and very small s)."""
        return s * F(s)

    # ── C25's RC circuit, stepped from KVL: RC v' = V − v, v(0) = V0 ──
    k = S['rc']
    tau = k['R'] * k['C']
    at('opening tau = RC (s)', tau, k['tau'], 3)
    rc = walk(lambda v, _y: ((k['V'] - v) / tau, 0.0), k['V0'], 0.0, 6.0, 60000)
    vc = interp(rc, 1)
    at('opening decay rate 1/tau from the stepped curve (1/s)', math.log((k['V'] - vc(0.2)) / (k['V'] - vc(0.4))) / 0.2, k['a'], 2)
    at('opening K1 = v(inf) from the stepped curve (V)', rc[-1][1], k['K1'], 3)
    at('opening K2 = v(0) - v(inf) (V)', k['V0'] - rc[-1][1], k['K2'], 3)
    for s in (1.0, 2.0, 7.5):
        same('opening V(s) = (4s + 60)/(s(s + 5)) at s = %g, stepped curve integrated' % s, lap(vc, s, 6.0, 60000) + k['V'] * math.exp(-6 * s) / s, (k['top'][0] * s + k['top'][1]) / (s * (s + k['a'])), 1e-5)
    # KVL transformed: (RC s + 1)V(s) = V/s + RC V0, so the top is RC V0 s + V over RC: 0.8 and 12, times 5
    at('opening RC V0 (V s), the 0.8', tau * k['V0'], 0.8, 3)
    at('opening top s-coefficient after x5 (V)', tau * k['V0'] / tau, k['top'][0], 6)
    at('opening top constant after x5 (V/s)', k['V'] / tau, k['top'][1], 6)
    onpage('RC = 2 kΩ × 100 µF = 0.2 s')
    # ── slide 1: the area at s = 2 ──
    at('slide 1 V(2) = area under v e^(-2t) (V s)', lap(vc, S['s1']['s'], 6.0, 60000) + k['V'] * math.exp(-12) / 2, S['s1']['area'], 2)
    onpage('= 4.86 V·s')
    # ── slide 2: three transforms from the definition, at several s ──
    for s in (0.5, 1.0, 3.0):
        same('slide 2 u(t) at s = %g: 1/s' % s, lap(lambda x: 1.0, s), 1 / s)
        same('slide 2 e^(-2t) at s = %g: 1/(s + 2)' % s, lap(lambda x: math.exp(-2 * x), s), 1 / (s + 2))
        same('slide 3 t at s = %g: 1/s^2' % s, lap(lambda x: x, s, 120.0, 240000), 1 / s ** 2)
        same('slide 3 t e^(-2t) at s = %g: 1/(s + 2)^2' % s, lap(lambda x: x * math.exp(-2 * x), s), 1 / (s + 2) ** 2)
        same('slide 3 sin 4t at s = %g: 4/(s^2 + 16)' % s, lap(lambda x: math.sin(4 * x), s, 80.0, 400000), 4 / (s * s + 16))
        same('slide 3 cos 4t at s = %g: s/(s^2 + 16)' % s, lap(lambda x: math.cos(4 * x), s, 80.0, 400000), s / (s * s + 16))
        same('slide 3 e^(-t) sin 4t at s = %g' % s, lap(lambda x: math.exp(-x) * math.sin(4 * x), s), 4 / ((s + 1) ** 2 + 16))
        same('slide 3 e^(-t) cos 4t at s = %g' % s, lap(lambda x: math.exp(-x) * math.cos(4 * x), s), (s + 1) / ((s + 1) ** 2 + 16))
    # δ(t): area 1 at 0, so the transform is its area times e^0
    same('slide 2 delta(t): the area times e^(-s 0)', lap(lambda x: 0.0, 2.0, impulse=1.0), 1.0)
    # ── slide 4: linearity, frequency shift, time shift ──
    e = S['s4']
    for s in (0.5, 2.0):
        same('slide 4 (2t + 4) at s = %g: (4s + 2)/s^2' % s, lap(lambda x: e['ramp'][0] * x + e['ramp'][1], s, 120.0, 240000), (e['top'][0] * s + e['top'][1]) / s ** 2)
        same('slide 4 e^(-2t) sin 4t at s = %g: 4/((s + 2)^2 + 16)' % s, lap(lambda x: math.exp(-e['shiftA'] * x) * math.sin(e['shiftW'] * x), s), e['shiftW'] / ((s + e['shiftA']) ** 2 + e['shiftB']))
        src_v = lambda x: 3.0 if x < 1 else (-2.0 if x < 2 else 0.0)
        steps = sum(a * math.exp(-d * s) for a, d in e['steps']) / s
        same('slide 4 the switched source at s = %g: steps 3, -5 at 1, +2 at 2' % s, lap(src_v, s, 20.0, 400000), steps, 1e-3)
        same('slide 4 (t - 1)u(t - 1) at s = %g: e^(-s)/s^2' % s, lap(lambda x: max(0.0, x - 1), s, 120.0, 240000), math.exp(-s) / s ** 2)
        same('slide 4 t u(t - 1) at s = %g: e^(-s)(1/s^2 + 1/s)' % s, lap(lambda x: x if x >= 1 else 0.0, s, 120.0, 240000), math.exp(-s) * (1 / s ** 2 + 1 / s), 1e-3)
    at('slide 4 shift: omega^2', e['shiftW'] ** 2, e['shiftB'], 6)
    # ── slide 5: derivative rule and the theorems on C25's V(s) ──
    dv = lambda x: (k['V'] - vc(x)) / tau
    F = lambda s: (k['top'][0] * s + k['top'][1]) / (s * (s + k['a']))
    cum = [0.0]
    for j in range(1, len(rc)):
        cum.append(cum[-1] + (rc[j][1] + rc[j - 1][1]) / 2 * rc[1][0])
    area = interp([(p[0], c, 0.0) for p, c in zip(rc, cum)], 1)
    for s in (1.0, 3.0):
        same('slide 5 dv/dt transform = sV(s) - v(0-) at s = %g' % s, lap(dv, s, 6.0, 60000), s * (k['top'][0] * s + k['top'][1]) / (s * (s + k['a'])) - k['V0'], 1e-4)
        same('slide 5 integral of v transforms to V(s)/s at s = %g' % s, lap(area, s, 6.0, 60000) + area(6.0) * math.exp(-6 * s) / s + k['V'] * (math.exp(-6 * s) * (6 / s + 1 / s ** 2)) - k['V'] * 6 * math.exp(-6 * s) / s, F(s) / s, 1e-4)
    at('slide 5 initial value: sV(s) at s = 1e9 (V)', limit(F, 1e9), k['ivt'], 3)
    at('slide 5 initial value is the stepped v(0+) (V)', rc[0][1], k['ivt'], 6)
    at('slide 5 final value: sV(s) at s = 1e-9 (V)', limit(F, 1e-9), k['fvt'], 3)
    at('slide 5 final value is the stepped v at 6 s (V)', rc[-1][1], k['fvt'], 3)
    sw = S['s5']['trapW']
    swing = max(abs(math.sin(sw * (100 + 0.01 * j))) for j in range(300))
    ROWS.append((lec, 'slide 5 trap: s F(s) -> 0 at s = 1e-9 but sin 3t still swings to 1 after 100 s', swing, 1.0, limit(lambda s: sw / (s * s + sw * sw), 1e-9) < 1e-8 and swing > 0.99))
    # ── slide 6: C26's series RLC stepped from KVL, then transformed ──
    r = S['rlc']
    rl = walk(lambda v, i: (i / r['C'], (-r['R'] * i - v) / r['L']), r['V0'], r['I0'], 1.2e-3, 240000)
    cur = interp(rl, 2)
    al = r['R'] / (2 * r['L'])
    at('slide 6 alpha = R/2L (Np/s)', al, r['alpha'], 0)
    zero = [rl[j][0] for j in range(1, len(rl)) if rl[j - 1][2] < 0 <= rl[j][2] or rl[j - 1][2] > 0 >= rl[j][2]]
    wd = math.pi / (zero[1] - zero[0])
    at('slide 6 omega_d from the stepped current zeros (rad/s)', wd, r['wd'], -1)
    at('slide 6 omega_d^2 = 1/LC - alpha^2 ((rad/s)^2, 3 figures)', (1 / (r['L'] * r['C']) - al ** 2) / 1e6, r['wd2'] / 1e6, 0)
    slope = (rl[1][2] - rl[0][2]) / rl[1][0]
    at('slide 6 starting slope of the stepped current (A/s, 3 figures)', slope / 1e3, r['slope'] / 1e3, 0)
    peak_env = cur(math.pi / 2 / wd) / (math.exp(-al * math.pi / 2 / wd))
    at('slide 6 amplitude from the stepped current a quarter swing in (A)', peak_env, r['amp'], 3)
    at('slide 6 I(s) top: -V0/L (A/s)', -r['V0'] / r['L'], -r['b1'], 6)
    at('slide 6 R/L (1/s)', r['R'] / r['L'], r['b1'], 6)
    at('slide 6 1/LC (1/s^2)', 1 / (r['L'] * r['C']), r['b0'], 6)
    for s in (2e3, 1e4, 5e4):
        same('slide 6 I(s) = -1e4/(s^2 + 1e4 s + 1e9) at s = %g, stepped current integrated' % s, lap(cur, s, 1.2e-3, 240000), -r['b1'] / (s * s + r['b1'] * s + r['b0']), 2e-3)
    Fi = lambda s: -r['b1'] / (s * s + r['b1'] * s + r['b0'])
    ROWS.append((lec, 'slide 6 sI(s) -> 0 at both ends (i(0+) = 0, i(inf) = 0)', abs(limit(Fi, 1e12)) + abs(limit(Fi, 1e-9)), 0.0, abs(limit(Fi, 1e12)) < 1e-6 and abs(limit(Fi, 1e-9)) < 1e-6))
    at('slide 6 s^2 I(s) at s = 1e9: the starting slope (A/s, 3 figures)', 1e9 * limit(Fi, 1e9) / 1e3, r['slope'] / 1e3, 0)
    onpage('= 31,225 rad/s'); onpage('≈ −0.320 A'); onpage('α = 5000 Np/s, ω')
    # ── exit ticket ──
    q = S['exit']
    answers = (
        ('to find the transform of cos 4t', lap(lambda x: math.cos(4 * x), 3.0, 80.0, 400000), q['q1'], 2),
        ('An RL circuit', lap(lambda x: 2 - 2 * math.exp(-10 * x), 1.0) * 1.0 * (1.0 + 10), q['q2'], 3),
        ('A source is 5 V for 0', lap(lambda x: 5.0 if x < 2 else 0.0, 0.5, 4.0, 400000), q['q3'], 2),
        ('Use the final value theorem', limit(lambda s: 50 / (s * (s * s + 6 * s + 25)), 1e-9), q['q4'], 3))
    for j, (anchor, v, want, dp) in enumerate(answers):
        at('exit %d (data-ans)' % (j + 1), v, float(exit_ans(body(lec), anchor)), dp)
        at('exit %d (SHOWN)' % (j + 1), v, want, dp)
    roots = [complex(-3, 4), complex(-3, -4)]
    ROWS.append((lec, 'exit 4 poles -3 +/- j4 are roots of s^2 + 6s + 25', max(abs(z * z + 6 * z + 25) for z in roots), 0.0, max(abs(z * z + 6 * z + 25) for z in roots) < 1e-12))
    # ── experiments, from stepped first- and second-order circuits ──
    x = S['exp']
    for a, tt in ((x['e1']['a1'], x['e1']['t1']), (x['e1']['a4'], x['e1']['t4'])):
        run = walk(lambda v, _y: (-a * v, 0.0), x['e1']['A'], 0.0, 3.0, 30000)
        cross = next(p[0] for p in run if p[1] <= x['e1']['A'] * math.exp(-1))
        at('exp 1 time to 36.8 %% at a = %g (s)' % a, cross, tt, 2)
    at('exp 1 v at 36.8 % (V)', x['e1']['A'] * math.exp(-1), x['e1']['v1'], 2)
    at('exp 2 one swing 2 pi/omega (s)', 2 * math.pi / x['e2']['w'], x['e2']['T'], 2)
    # exp 4: t e^(-at) is the critically damped response: v' = y, y' = -2a y - a^2 v, v(0) = 0, v'(0) = A
    a4 = x['e4']['a']
    run = walk(lambda v, y: (y, -2 * a4 * y - a4 * a4 * v), 0.0, x['e4']['A'], 3.0, 60000)
    pk = max(run, key=lambda p: p[1])
    at('exp 4 peak time from the stepped curve (s)', pk[0], x['e4']['tp'], 2)
    at('exp 4 peak from the stepped curve (V)', pk[1], x['e4']['peak'], 2)
    onpage('= 1.57 s.'); onpage('= 1.84 V.')


def c28_inverselaplace():
    """C28 Inverse Laplace by Partial Fractions v1.0.0 (Week 13, C28_InverseLaplace/): every set of coefficients is found
    by matching F(s) at as many sample points as there are unknowns (a linear solve by Gaussian elimination, written here),
    never by cover-up or the page's formulas; each f(t) the page writes is transformed back numerically (Simpson's rule on
    f(t)e^(-st)) and compared with F(s) at real s; C26's series RLC is stepped through time from KVL (midpoint rule) so its
    current comes from the circuit; theorem limits are read from sF(s) at very large and very small s. Each value in the
    lecture's SHOWN constant is compared at the decimals the page prints, the exit answers with the page's data-ans, and
    hand values must appear in the markup."""
    lec = 'C28_InverseLaplace'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub|sup|mi|mo|mn|mrow|msup|msub|mfrac|math)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def same(what, got, want, rel=1e-4):
        """Record got against want to a relative rel."""
        ROWS.append((lec, what, float(got), float(want), abs(got - want) <= rel * max(1.0, abs(want))))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def solve(a, y):
        """x with a x = y, by Gaussian elimination with partial pivoting."""
        n = len(y)
        m = [row[:] + [y[i]] for i, row in enumerate(a)]
        for c in range(n):
            p = max(range(c, n), key=lambda r: abs(m[r][c]))
            m[c], m[p] = m[p], m[c]
            for r in range(n):
                if r != c:
                    f = m[r][c] / m[c][c]
                    m[r] = [u - f * v for u, v in zip(m[r], m[c])]
        return [m[i][n] / m[i][i] for i in range(n)]

    def fit(F, terms, pts):
        """Coefficients x with sum x_k terms_k(s) = F(s) at the sample points pts."""
        return solve([[g(s) for g in terms] for s in pts], [F(s) for s in pts])

    def poly(c, s):
        """Polynomial with coefficients c (highest power first) at s."""
        v = 0
        for x in c:
            v = v * s + x
        return v

    def lap(f, s, end=60.0, n=120000):
        """The one-sided transform of f at real s: Simpson's rule on f(t)e^(-st) from 0 to end."""
        h = end / n
        tot = f(0.0) + f(end) * math.exp(-s * end)
        for k in range(1, n):
            x = k * h
            tot += (4 if k % 2 else 2) * f(x) * math.exp(-s * x)
        return tot * h / 3

    def big(F):
        """s F(s) at s = 1e9: the initial value theorem."""
        return 1e9 * F(1e9)

    def small(F):
        """s F(s) at s = 1e-9: the final value theorem."""
        return 1e-9 * F(1e-9)
    pts = (0.37, 1.7, 2.9, 4.3, 6.1)
    # ── opening: C25's V(s) = (4s + 60)/(s(s + 5)) ──
    k = S['rc']
    V = lambda s: (k['top'][0] * s + k['top'][1]) / (s * (s + k['a']))
    K = fit(V, [lambda s: 1 / s, lambda s: 1 / (s + k['a'])], pts[:2])
    at('opening K1 (V)', K[0], k['K1'], 6); at('opening K2 (V)', K[1], k['K2'], 6)
    same('opening 12 - 8e^(-5t) transforms back to V(s) at s = 2', lap(lambda x: k['K1'] + k['K2'] * math.exp(-k['a'] * x), 2.0), V(2.0))
    o = S['open']
    D = [1.0]
    for p in (1, 2, 3):
        D = [x + p * y for x, y in zip(D + [0.0], [0.0] + D)]
    ROWS.append((lec, 'opening D(s) = (s + 1)(s + 2)(s + 3) coefficients', sum(abs(x - y) for x, y in zip(D, o['D'])), 0.0, D == [float(v) for v in o['D']]))
    rem = fit(lambda s: s ** 3 / poly(D, s) - 1, [lambda s: s * s / poly(D, s), lambda s: s / poly(D, s), lambda s: 1 / poly(D, s)], pts[:3])
    for j in range(3):
        at('opening s^3/D(s) - 1 remainder coefficient %d' % j, rem[j], o['rem'][j], 6)
    # ── slide 1: three quadratics ──
    e = S['s1']
    for name, (bq, cq) in (('simple', e['simple'][:2]), ('rep', e['rep'][:2]), ('cplx', e['cplx'][:2])):
        dd = bq * bq - 4 * cq
        if name == 'simple':
            at('slide 1 simple: discriminant', dd, 1, 6)
            r1, r2 = (-bq + dd ** 0.5) / 2, (-bq - dd ** 0.5) / 2
            at('slide 1 simple: pole -2', -r1, e['simple'][2], 6); at('slide 1 simple: pole -3', -r2, e['simple'][3], 6)
        elif name == 'rep':
            at('slide 1 repeated: discriminant', dd, e['rep'][3], 6); at('slide 1 repeated: pole -2 twice', bq / 2, e['rep'][2], 6)
        else:
            at('slide 1 complex: discriminant', dd, e['cplx'][4], 6)
            z = complex(-bq / 2, (-dd) ** 0.5 / 2)
            ROWS.append((lec, 'slide 1 complex: -2 + j3 is a root', abs(z * z + bq * z + cq), 0.0, abs(z * z + bq * z + cq) < 1e-12))
            at('slide 1 complex: alpha', -z.real, e['cplx'][2], 6); at('slide 1 complex: beta', z.imag, e['cplx'][3], 6)
    # ── slide 2: 10s/((s + 1)(s + 2)(s + 3)) ──
    e = S['s2']
    F2 = lambda s, e=e: e['n1'] * s / ((s + 1) * (s + 2) * (s + 3))
    K = fit(F2, [lambda s, p=p: 1 / (s + p) for p in e['p']], pts[:3])
    for j, lab in enumerate('ABC'):
        at('slide 2 %s' % lab, K[j], e['K'][j], 6)
    at('slide 2 A + B + C = 0 (no s^2 on top)', sum(K), 0, 6)
    f2 = lambda x, e=e: sum(c * math.exp(-p * x) for c, p in zip(e['K'], e['p']))
    for s in (0.5, 2.0):
        same('slide 2 f(t) transforms back to F(s) at s = %g' % s, lap(f2, s), F2(s))
    # ── slide 3: (s^3 + 2s + 6)/(s(s + 1)^2(s + 3)) ──
    e = S['s3']
    F3 = lambda s, e=e: poly(e['N'], s) / (s * (s + 1) ** 2 * (s + 3))
    K = fit(F3, [lambda s: 1 / s, lambda s: 1 / (s + 1) ** 2, lambda s: 1 / (s + 1), lambda s: 1 / (s + 3)], pts[:4])
    for j, lab in enumerate('ABCD'):
        at('slide 3 %s' % lab, K[j], e[lab], 6)
    G = lambda s, e=e: poly(e['N'], s) / (s * (s + 3))
    h = 1e-5
    at('slide 3 C = d/ds of (s + 1)^2 F(s) at -1, numerically', (G(-1 + h) - G(-1 - h)) / (2 * h), e['C'], 6)
    Nd = lambda s, e=e: (poly(e['N'], s + h) - poly(e['N'], s - h)) / (2 * h)
    Dd = lambda s: ((s + h) * (s + h + 3) - (s - h) * (s - h + 3)) / (2 * h)
    for j, (got, lab) in enumerate(((poly(e['N'], -1), 'N'), (Nd(-1), "N'"), ((-1) * (2), 'D'), (Dd(-1), "D'"))):
        at('slide 3 %s at s = -1' % lab, got, e['at'][j], 6)
    f3 = lambda x, e=e: e['A'] + e['B'] * x * math.exp(-x) + e['C'] * math.exp(-x) + e['D'] * math.exp(-3 * x)
    for s in (0.5, 2.0):
        same('slide 3 f(t) transforms back to F(s) at s = %g' % s, lap(f3, s, 120.0, 240000), F3(s))
    # ── slide 4: 60/((s + 1)(s^2 + 4s + 13)) ──
    e = S['s4']
    F4 = lambda s, e=e: e['n0'] / ((s + e['p']) * (s * s + e['q'][0] * s + e['q'][1]))
    qd = lambda s, e=e: s * s + e['q'][0] * s + e['q'][1]
    K = fit(F4, [lambda s: 1 / (s + 1), lambda s: s / qd(s), lambda s: 1 / qd(s)], pts[:3])
    for j, lab in enumerate('ABC'):
        at('slide 4 %s' % lab, K[j], e[lab], 6)
    al, be = e['q'][0] / 2, (e['q'][1] - e['q'][0] ** 2 / 4) ** 0.5
    at('slide 4 alpha (Np/s)', al, e['alpha'], 6); at('slide 4 beta (rad/s)', be, e['beta'], 6)
    at('slide 4 sin part (C - B alpha)/beta', (K[2] - K[1] * al) / be, e['Ks'], 6)
    at('slide 4 one swing 2 pi/beta (s)', 2 * math.pi / be, e['T'], 2)
    f4 = lambda x, e=e: e['A'] * math.exp(-x) + e['B'] * math.exp(-al * x) * math.cos(be * x) + e['Ks'] * math.exp(-al * x) * math.sin(be * x)
    for s in (0.5, 2.0):
        same('slide 4 f(t) transforms back to F(s) at s = %g' % s, lap(f4, s, 60.0, 240000), F4(s))
    # ── slide 5: the checks, and C26's current ──
    e = S['s5']
    for j, F in enumerate((F2, F3, F4)):
        at('slide 5 f(0+) = lim sF(s), slide %d' % (j + 2), big(F), e['f0'][j], 6)
        at('slide 5 f(inf) = lim sF(s) at 0, slide %d' % (j + 2), small(F), e['finf'][j], 6)
    at('slide 5 the slip C = +15: f(0+)', S['s2']['K'][0] + S['s2']['K'][1] - S['s2']['K'][2], e['slip'], 6)
    r = S['rlc']
    h = 1.2e-3 / 240000
    v, i, run = r['V0'], r['I0'], [(0.0, r['I0'])]
    for j in range(240000):
        dv, di = i / r['C'], (-r['R'] * i - v) / r['L']
        vm, im = v + h * dv / 2, i + h * di / 2
        v, i = v + h * im / r['C'], i + h * (-r['R'] * im - vm) / r['L']
        run.append(((j + 1) * h, i))
    al = r['R'] / (2 * r['L'])
    at('slide 5 alpha = R/2L (Np/s)', al, e['alpha'], 0)
    zs = [run[j][0] for j in range(1, len(run)) if (run[j - 1][1] < 0) != (run[j][1] < 0)]
    at('slide 5 omega_d from the stepped current zeros (rad/s)', math.pi / (zs[1] - zs[0]), e['wd'], -1)
    at('slide 5 omega_d^2 ((rad/s)^2 / 1e6)', (1 / (r['L'] * r['C']) - al * al) / 1e6, e['wd2'] / 1e6, 0)
    q = math.pi / 2 / e['wd']
    at('slide 5 amplitude from the stepped current a quarter swing in (A)', run[round(q / h)][1] / math.exp(-al * q), e['amp'], 3)
    at('slide 5 starting slope (A/s / 1000)', (run[1][1] - run[0][1]) / h / 1e3, e['slope'] / 1e3, 0)
    onpage('sin 31,225t A ✓'); onpage('= 975 × 10'); onpage('−5 + 20 − 15 = 0 ✓')
    # ── exit ticket ──
    qx = S['exit']
    Fa = lambda s: (2 * s + 12) / ((s + 2) * (s + 4))
    Ka = fit(Fa, [lambda s: 1 / (s + 2), lambda s: 1 / (s + 4)], pts[:2])
    Fb = lambda s: (s + 3) / (s + 1) ** 2
    Kb = fit(Fb, [lambda s: 1 / (s + 1) ** 2, lambda s: 1 / (s + 1)], pts[:2])
    fb1 = Kb[0] * 1 * math.exp(-1) + Kb[1] * math.exp(-1)
    Fc = lambda s: (s + 7) / (s * s + 2 * s + 10)
    ac, bc = 1.0, (10 - 1) ** 0.5
    Kc = fit(Fc, [lambda s: (s + ac) / ((s + ac) ** 2 + bc * bc), lambda s: bc / ((s + ac) ** 2 + bc * bc)], pts[:2])
    Fd = lambda s: (5 * s * s + 3 * s + 20) / (s * (s * s + 4 * s + 10))
    answers = (('A current has', Ka[0], qx['q1'], 6), ('Write it as', fb1, qx['q2'], 2), ('A voltage has', Kc[1], qx['q3'], 6), ('Its poles are 0 and −2', small(Fd), qx['q4'], 6))
    for j, (anchor, val, want, dp) in enumerate(answers):
        at('exit %d (data-ans)' % (j + 1), val, float(exit_ans(body(lec), anchor)), dp)
        at('exit %d (SHOWN)' % (j + 1), val, want, dp)
    same('exit 2 f(t) = (2t + 1)e^(-t) transforms back at s = 1.5', lap(lambda x: (Kb[0] * x + Kb[1]) * math.exp(-x), 1.5), Fb(1.5))
    # ── experiments ──
    x = S['exp']
    for key, ps in (('e1', (1, 2, 4)), ('e2a', (1, 1.5, 3)), ('e2b', (1, 1.1, 3))):
        Fx = lambda s, ps=ps: 10 * s / ((s + ps[0]) * (s + ps[1]) * (s + ps[2]))
        Kx = fit(Fx, [lambda s, p=p: 1 / (s + p) for p in ps], pts[:3])
        for j in range(3):
            at('%s coefficient for the pole -%g' % (key, ps[j]), Kx[j], x[key][j], 2 if key != 'e2b' else (1 if abs(x[key][j]) > 10 else 2))
    Fe = lambda s: s ** 3 / poly(D, s) - 1
    Ke = fit(Fe, [lambda s, p=p: 1 / (s + p) for p in (1, 2, 3)], pts[:3])
    for j in range(3):
        at('exp 3 proper part coefficient %d' % (j + 1), Ke[j], x['e3'][j], 6)
    Ke4 = [S['s4']['A'], S['s4']['B'], S['s4']['Ks']]
    K4 = fit(F4, [lambda s: 1 / (s + 1), lambda s: (s + 2) / qd(s), lambda s: 3 / qd(s)], pts[:3])
    for j in range(3):
        at('exp 4 at alpha = 2: A, cos part, sin part (%d)' % (j + 1), K4[j], x['e4'][j], 6)
    ROWS.append((lec, 'exp 4 agrees with slide 4', 0.0, 0.0, Ke4 == x['e4']))
    onpage('= −3.33,'); onpage('At α = 2: A = 6, cos part −6, sin part −2, as slide 4.')


def c29_selements():
    """C29 Circuit Elements in the s-Domain v1.0.0 (Week 14, C29_SElements/): the predict question, the opening, slides 1,
    4, 5 and 6, the exit ticket and the experiments. Every circuit is stepped through time from its KVL (midpoint rule,
    written here), and every transform is a numeric Laplace integral of the stepped waveform (trapezoid rule, written
    here), so neither the exponential formula nor the s-domain algebra the lecture teaches is used to check it. Each value
    in the lecture's SHOWN constant is compared at the decimals the page prints, the exit answers with the page's
    data-ans, and hand values must appear in the markup."""
    lec = 'C29_SElements'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub|sup)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    H = 1e-3                                       # s: time step
    T_END = 60.0                                   # s: integration span (e^{-sT} negligible for the s used)

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def rc(a, r, c):
        """Rate of a capacitor's voltage behind source a and resistance r (KVL: a = r C dv/dt + v)."""
        return lambda v: (a - v) / r / c

    def wave(rate, x, time=T_END, h=H):
        """Samples of x from 0 to time, stepped from its rate of change."""
        out = [x]
        for _ in range(int(round(time / h))):
            x += h * rate(x + h * rate(x) / 2)
            out.append(x)
        return out

    def run(rate, x, time):
        """x after time."""
        return wave(rate, x, time, time / 20000)[-1] if time > 0 else x

    def tau(rate, x0, xf):
        """Time for the distance to xf to fall to 1/e of the start (bisection on the stepped circuit)."""
        lo, hi = 0.0, 20.0
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if abs(run(rate, x0, mid) - xf) > abs(x0 - xf) / math.e else (lo, mid)
        return lo

    def lap(xs, s, h=H):
        """Numeric Laplace integral of samples xs (step h) at real s: trapezoid sum of x e^{-st}."""
        tot = sum(x * math.exp(-s * k * h) for k, x in enumerate(xs))
        return h * (tot - (xs[0] + xs[-1] * math.exp(-s * h * (len(xs) - 1))) / 2)

    def line(f, s1, s2):
        """Coefficients (a, b) of a s + b through f(s1) and f(s2)."""
        a = (f(s2) - f(s1)) / (s2 - s1)
        return a, f(s1) - a * s1

    # predict and opening: 2 V through 5 ohm onto 0.5 F holding 1.8 V
    e = S['pre']; g = rc(e['V'], e['R'], e['C']); vc = wave(g, e['v0'])
    at('predict i(0+) (A)', (e['V'] - vc[0]) / e['R'], e['i0'], 2); at('predict tau (s)', tau(g, e['v0'], run(g, e['v0'], T_END)), e['tau'], 2)
    o = S['op']; num = line(lambda s: lap(vc, s) * s * (2.5 * s + 1), 1.0, 2.0)
    at('opening RC (s)', tau(g, e['v0'], 2), o['RC'], 1); at('opening numerator s', num[0], o['num'][0], 1); at('opening numerator 1', num[1], o['num'][1], 1)
    den = line(lambda s: (num[0] * s + num[1]) / (lap(vc, s) * s), 1.0, 2.0)
    at('opening denominator s', den[0], o['den'][0], 1); at('opening denominator 1', den[1], o['den'][1], 1)
    onpage('2.5[sV'); onpage('4.5s + 2')
    # slide 1: f = 3e^{-2t} for t > 0 (stepped from df/dt = -2f); the transform of df/dt from 0- holds the jump
    a = S['s1']; f = wave(lambda x: -a['a'] * x, a['K'], 30.0)
    df = [(f[k + 1] - f[k - 1]) / (2 * H) for k in range(1, len(f) - 1)]
    df = [(f[1] - f[0]) / H] + df + [df[-1]]
    at('slide 1 jump f(0+) - f(0-)', f[0] - 0, a['k0'], 9)
    at('slide 1 smooth part (s + 2) x integral of df/dt e^-st, s = 1', lap(df, 1.0) * 3.0, a['k1'], 2)
    at('slide 1 sF(s) - f(0-) at s = 1, against k0 + k1/(s + 2)', 1.0 * lap(f, 1.0) - 0, a['k0'] + a['k1'] / 3.0, 2)
    onpage('3δ(t)')
    # slide 4: jwL, 1/(jwC), and 5 ohm + 0.5 F in series
    d = S['s4']
    at('slide 4 X_L (ohm)', (1j * d['w'] * d['L']).imag, d['XL'], 9); at('slide 4 X_C (ohm)', (1 / (1j * d['w'] * d['Cw'])).imag, d['XC'], 9)
    at('slide 4 s(Z - 5) at s = 3', 3 * (d['R'] + 1 / (3 * d['C']) - d['R']), d['Zc'], 9); onpage('2 H at 5 rad/s: j10 Ω'); onpage('0.01 F at 5 rad/s: −j20 Ω')
    # slide 5: the theorems' answers against the stepped circuit
    q = S['s5']
    at('slide 5 v(0+) (V)', vc[0], q['v0p'], 1); at('slide 5 v(inf) (V)', vc[-1], q['vinf'], 1); at('slide 5 pole (1/s)', -1 / tau(g, e['v0'], 2), q['pole'], 1)
    at('slide 5 cos 2t poles (imag)', cmath.sqrt(-q['w'] ** 2).imag, 2, 9)
    ex = wave(lambda x: x, 1.0, 10.0); at('slide 5 e^t grows (pole +1, e^10)', ex[-1] / math.exp(10), 1, 3)
    # slide 6: the transforms of the stepped current and voltage
    w = S['s6']; ii = [(e['V'] - v) / e['R'] for v in vc]
    at('slide 6 tau (s)', tau(g, e['v0'], 2), w['tau'], 1); at('slide 6 KVL source 2/s - 1.8/s, x s', 2 - e['v0'], w['Is'], 1)
    at('slide 6 I(s)(s + 0.4) at s = 1', lap(ii, 1.0) * 1.4, w['I'][0], 2); at('slide 6 pole of I(s) (1/s)', 1 / tau(g, e['v0'], 2), w['I'][1], 1)
    at('slide 6 (V_C - 1.8/s) s(s + 0.4) at s = 1', (lap(vc, 1.0) - e['v0']) * 1.4, w['VCa'], 2)
    at('slide 6 K1 = v_C(inf) (V)', vc[-1], w['K1'], 0); at('slide 6 K2 = v_C(0+) - v_C(inf) (V)', vc[0] - vc[-1], w['K2'], 1)
    at('slide 6 i(0+) (A)', ii[0], w['i0'], 2); at('slide 6 dv_C/dt at 0+ (V/s)', (vc[1] - vc[0]) / H, w['dvdt'], 2); at('slide 6 C dv/dt = i (A)', e['C'] * (vc[1] - vc[0]) / H, w['i0'], 2)
    onpage('(t) = 2 − 0.2e'); onpage('i(t) = 0.04e'); onpage('= 0.5 × 0.08e')
    # exit ticket
    big, small = 1e7, 1e-7
    ans = ((('0.2 F capacitor', 0.2 * 5, 9), ('4 H inductor', 4 * 2, 9), ('Use the final-value theorem', small * (4 * small + 18) / (small * (small + 3)), 3),
            ('at t = 2 s', run(rc(6, 2, 1), 2, 2), 2)))
    for k, (anchor, v, dp) in enumerate(ans):
        at('exit %d (data-ans)' % (k + 1), v, float(exit_ans(b, anchor)), dp); at('exit %d (SHOWN)' % (k + 1), v, S['exit']['q%d' % (k + 1)], dp)
    at('exit 3 initial value', big * (4 * big + 18) / (big * (big + 3)), S['exit']['q3init'], 3)
    # experiments
    x = S['exp']
    at('exp 1 series source (V s)', e['v0'], x['e1']['ser'], 1); at('exp 1 Z s (ohm s)', 2.0 * (1 / (2.0 * e['C'])), x['e1']['Z'], 9); at('exp 1 parallel source C v(0-)', e['C'] * e['v0'], x['e1']['par'], 1)
    at('exp 1 series / impedance', e['v0'] / (1 / e['C']), x['e1']['par'], 1)
    at('exp 2 transient coefficient', run(g, 2, 0) - run(g, 2, T_END), 0, 9)
    g3 = rc(2, 5, 0.5)
    at('exp 3 i(0+) (A)', (2 - 5) / 5, x['e3']['i0'], 1); at('exp 3 K2 (V)', run(g3, 5, 0) - run(g3, 5, T_END), x['e3']['K2'], 6)
    at('exp 4 v_C at tau (V)', run(g, e['v0'], 2.5), x['e4']['vtau'], 2); at('exp 4 tau with 10 ohm (s)', tau(rc(2, 10, 0.5), 1.8, 2), x['e4']['tau2'], 1)
    onpage('= −0.6 A'); onpage('= 1.93 V')


def c30_sanalysis():
    """C30 s-Domain Circuit Analysis v1.0.0 (Week 14, C30_SAnalysis/): the predict question, slides 1 to 6, the exit ticket
    and the experiments. Every circuit is stepped through time from its KVL or KCL (midpoint rule, written here); every
    transform is a numeric Laplace integral of the stepped waveform (trapezoid rule) and every partial-fraction
    coefficient a residue found by summing round a small circle (written here), so neither the exponential formula, the
    phasor formula nor the cover-up rule the lecture teaches is used to check it. Each value in the lecture's SHOWN
    constant is compared at the decimals the page prints, the exit answers with the page's data-ans, and hand values must
    appear in the markup."""
    lec = 'C30_SAnalysis'
    t, b = src(lec), re.sub(r'</?(?:tspan|sub|sup)[^>]*>|\u200b', '', body(lec))
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    H = 1e-3                                       # s: time step
    T_END = 40.0                                   # s: integration span (e^{-sT} negligible for the s used)
    N_RING = 256                                   # points on a residue circle
    R_RING = 0.25                                  # radius of a residue circle (no other pole within it)

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def rl(a, r, ind):
        """Rate of an inductor's current in a loop with source a(t) and resistance r (KVL: a = r i + L di/dt)."""
        return lambda tt, i: (a(tt) - r * i) / ind

    def dc(v):
        """A constant source of v."""
        return lambda tt: v

    def wave(rate, x, time=T_END, h=H):
        """Samples of x from 0 to time, stepped from its rate of change (rate(t, x))."""
        out = [x]
        for k in range(int(round(time / h))):
            tt = k * h
            x += h * rate(tt + h / 2, x + h * rate(tt, x) / 2)
            out.append(x)
        return out

    def run(rate, x, time):
        """x after time."""
        return wave(rate, x, time, time / 20000)[-1] if time > 0 else x

    def tau(rate, x0, xf):
        """Time for the distance to xf to fall to 1/e of the start (bisection on the stepped circuit)."""
        lo, hi = 0.0, 10.0
        for _ in range(40):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if abs(run(rate, x0, mid) - xf) > abs(x0 - xf) / math.e else (lo, mid)
        return lo

    def lap(xs, s, h=H):
        """Numeric Laplace integral of samples xs (step h) at real s: trapezoid sum of x e^{-st}."""
        tot = sum(x * math.exp(-s * k * h) for k, x in enumerate(xs))
        return h * (tot - (xs[0] + xs[-1] * math.exp(-s * h * (len(xs) - 1))) / 2)

    def residue(f, p):
        """Residue of f at pole p: (1/2πj) times the sum of f ds round a circle of radius R_RING."""
        tot = 0
        for k in range(N_RING):
            z = cmath.exp(2j * math.pi * k / N_RING)
            tot += f(p + R_RING * z) * R_RING * z * 2j * math.pi / N_RING
        return tot / (2j * math.pi)

    def solve(rows, rhs):
        """Solve the small linear system rows x = rhs (Gaussian elimination)."""
        n = len(rhs); m = [list(r) + [v] for r, v in zip(rows, rhs)]
        for c in range(n):
            piv = max(range(c, n), key=lambda r: abs(m[r][c])); m[c], m[piv] = m[piv], m[c]
            for r in range(n):
                if r != c:
                    q = m[r][c] / m[c][c]; m[r] = [a - q * bb for a, bb in zip(m[r], m[c])]
        return [m[r][n] / m[r][r] for r in range(n)]

    def ac_fit(rate, x0, w, time):
        """Amplitude and angle (degrees) of the steady state A cos(wt + φ), from the stepped waveform's last period."""
        h = 2e-4; xs = wave(rate, x0, time, h); n = int(round(2 * math.pi / w / h))
        tail = xs[-n - 1:-1]; t0 = (len(xs) - n - 1) * h
        c = 2 / n * sum(x * math.cos(w * (t0 + k * h)) for k, x in enumerate(tail))
        s = 2 / n * sum(x * math.sin(w * (t0 + k * h)) for k, x in enumerate(tail))
        return math.hypot(c, s), math.degrees(math.atan2(-s, c))

    # predict, slides 1 to 4: 6 V before (the inductor a short), 10 V after, 2 ohm, 1 H
    e = S['pre']; g = rl(dc(e['V']), e['R'], e['L']); I0 = run(rl(dc(e['Vold']), e['R'], e['L']), 0, 20)
    ii = wave(g, I0)
    at('predict I0 (A)', I0, e['I0'], 6); at('predict i(inf) (A)', ii[-1], e['iEnd'], 6); at('predict tau (s)', tau(g, I0, ii[-1]), e['tau'], 2)
    at('slide 1 L I0', e['L'] * I0, S['s1']['LI0'], 6)
    c3 = S['s3']; N = lambda s: lap(ii, s) * s * (s + 2)
    a1 = (N(2.0) - N(1.0)); b1 = N(1.0) - a1
    at('slide 2 numerator s', a1, c3['num'][0], 2); at('slide 2 numerator 1', b1, c3['num'][1], 2)
    F = lambda s: (a1 * s + b1) / (s * (s + 2))
    at('slide 3 K1 (residue at 0)', residue(F, 0).real, c3['K1'], 2); at('slide 3 K2 (residue at -2)', residue(F, -2).real, c3['K2'], 2)
    at('slide 3 K2 numerator at s = -2', a1 * -2 + b1, c3['K2num'], 2)
    at('slide 3 K1 = i(inf), K2 = i(0+) - i(inf)', ii[0] - ii[-1], c3['K2'], 6)
    d = S['s4']
    at('slide 4 i(0+) (A)', ii[0], d['i0p'], 6); at('slide 4 i(inf) (A)', ii[-1], d['iinf'], 6); at('slide 4 pole (1/s)', -1 / tau(g, I0, ii[-1]), d['pole'], 2)
    at('slide 4 tau (s)', tau(g, I0, ii[-1]), d['tau'], 2); at('slide 4 v_L(0+) = L di/dt (V)', e['L'] * (ii[1] - ii[0]) / H, d['vL0'], 2)
    at('slide 4 v_L(0-) (V)', e['Vold'] - e['R'] * I0, d['vLm'], 6)
    k = int(0.3 / H); at('slide 4 KVL 2i + v_L at 0.3 s (V)', e['R'] * ii[k] + e['L'] * (ii[k + 1] - ii[k - 1]) / (2 * H), e['V'], 3)
    onpage('i(t) = 5 − 2e'); onpage('(6 − 2 × 3)')
    # slide 5: 16 V before, 10 V after, 2 ohm to node a, 2 ohm and 1 F from a down
    q = S['s5']
    kcl = lambda vs: (lambda tt, v: ((vs - v) / q['R1'] - v / q['R2']) / q['C'])
    v0 = run(kcl(q['Vold']), 0, 40); vv = wave(kcl(q['V']), v0)
    at('slide 5 v_C(0-) (V)', v0, q['v0'], 6); at('slide 5 C v_C(0-)', q['C'] * v0, q['Cv0'], 6)
    Nv = lambda s: lap(vv, s) * s * (s + 1)
    a5 = Nv(2.0) - Nv(1.0); b5 = Nv(1.0) - a5
    at('slide 5 numerator s', a5, q['num'][0], 2); at('slide 5 numerator 1', b5, q['num'][1], 2)
    Fv = lambda s: (a5 * s + b5) / (s * (s + 1))
    at('slide 5 K1 (residue at 0)', residue(Fv, 0).real, q['K1'], 2); at('slide 5 K2 (residue at -1)', residue(Fv, -1).real, q['K2'], 2)
    at('slide 5 v(inf) (V)', vv[-1], q['K1'], 6); at('slide 5 tau (s)', tau(kcl(q['V']), v0, vv[-1]), q['tau'], 2)
    at('slide 5 i_C(0+) = C dv/dt (A)', q['C'] * (vv[1] - vv[0]) / H, q['iC'], 2)
    onpage('v(t) = 5 + 3e')
    # slide 6: 10 cos 10t V into 2 ohm and 1 H, I0 = 3 A
    w = S['s6']; src10 = lambda tt: 10 * math.cos(w['w'] * tt); ga = rl(src10, e['R'], e['L'])
    amp, ang = ac_fit(ga, I0, w['w'], 20.0)
    at('slide 6 X (ohm)', (e['R'] + 1j * w['w'] * e['L']).imag, w['X'], 9); at('slide 6 |I| (A)', amp, w['mag'], 3); at('slide 6 angle (deg)', ang, w['ang'], 1)
    full = wave(ga, I0, 30.0, 2e-4)
    Nf = lambda s: lap(full, s, 2e-4) * (s * s + 100) * (s + 2)
    cf = solve([[s * s, s, 1] for s in (1.0, 2.0, 3.0)], [Nf(s) for s in (1.0, 2.0, 3.0)])
    for j, nm in enumerate(('s^2', 's', '1')):
        at('slide 6 numerator ' + nm, cf[j], w['num'][j], 1)
    at('slide 6 transient 2.81 (i(0) minus the steady state at 0)', I0 - amp * math.cos(math.radians(ang)), w['Ktr'], 2)
    Ff = lambda s: (cf[0] * s * s + cf[1] * s + cf[2]) / ((s * s + 100) * (s + 2))
    K = residue(Ff, 10j)
    at('slide 6 |K| (residue at j10)', abs(K), w['K'], 3); at('slide 6 angle of K (deg)', math.degrees(cmath.phase(K)), w['ang'], 1)
    at('slide 6 transient (residue at -2)', residue(Ff, -2).real, w['Ktr'], 2)
    onpage('0.981 cos(10t − 78.7°) A')
    # exit ticket
    x = S['exit']
    q2 = lambda s: (2 * s + 12) / (s * (s + 4))
    v2 = run(kcl(4), 0, 40); vend = run(kcl(q['V']), v2, 40)
    ans = (('A step source of 12 V', run(rl(dc(12), 4, 2), 1, 0.5), 2), ('in its partial fractions', residue(q2, -4).real, 3), ('suppose instead that', v2 - vend, 3),
           ('driven by 10 cos 10t V', ac_fit(rl(lambda tt: 10 * math.cos(10 * tt), 6, 0.8), 0, 10, 6.0)[0], 3))
    for kk, (anchor, v, dp) in enumerate(ans):
        at('exit %d (data-ans)' % (kk + 1), v, float(exit_ans(b, anchor)), dp); at('exit %d (SHOWN)' % (kk + 1), v, x['q%d' % (kk + 1)], dp)
    at('exit 2 K1 (residue at 0)', residue(q2, 0).real, x['q2K1'], 3)
    # experiments
    p = S['exp']; g1 = rl(dc(10), 2, 1)
    at('exp 1 K2 (A)', run(g1, 5, 0) - run(g1, 5, 40), p['e1']['K2'], 6)
    at('exp 2 K2 (A)', run(g1, -2, 0) - run(g1, -2, 40), p['e2']['K2'], 6)
    lo, hi = 0.0, 1.0
    for _ in range(40):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if run(g1, -2, mid) < 0 else (lo, mid)
    at('exp 2 zero crossing (s)', lo, p['e2']['tz'], 3)
    g3 = rl(dc(10), 2, 0.5); at('exp 3 pole (1/s)', -1 / tau(g3, 3, 5), p['e3']['pole'], 2); at('exp 3 tau (s)', tau(g3, 3, 5), p['e3']['tau'], 3)
    g4 = rl(dc(10), 4, 1); i4 = run(g4, 3, 40)
    at('exp 4 K1 (A)', i4, p['e4']['K1'], 6); at('exp 4 K2 (A)', 3 - i4, p['e4']['K2'], 6); at('exp 4 pole (1/s)', -1 / tau(g4, 3, i4), p['e4']['pole'], 2)
    onpage('= 0.168 s, then clockwise'); onpage('= 3 − 2.5 = 0.5 A')


def c31_smesh():
    """C31 Mesh Analysis in the s-Domain v1.0.0 (Week 15, C31_SMesh/): the predict question, slides 1 to 6, the exit
    ticket and the experiments. The two-mesh circuit is stepped through time from its node equations (states v_C and
    i_L, midpoint rule, written here); the mesh currents in s are solved at numeric complex s by Gaussian elimination
    (written here), the polynomials the page prints are fitted through those values, and every partial-fraction
    coefficient is a residue found by summing round a small circle, so neither the page's script, its Cramer's-rule
    algebra nor the cover-up rule it teaches is used to check it. Each value in the lecture's SHOWN constant is compared at
    the decimals the page prints, the exit answers with the page's data-ans, and hand values must appear in the markup."""
    lec = 'C31_SMesh'
    t, raw = src(lec), body(lec)
    b = re.sub(r'</?(?:tspan|sub|sup)[^>]*>|\u200b', '', raw)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    H = 2e-4                                       # s: time step
    N_RING = 512                                   # points on a residue circle
    R_RING = 0.05                                  # radius of a residue circle (no other pole within it)
    BIG = 1e7                                      # 1/s: "s → ∞" for the initial value theorem

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def csolve(rows, rhs):
        """Solve the small (complex) linear system rows x = rhs (Gaussian elimination with pivoting)."""
        n = len(rhs); m = [list(r) + [v] for r, v in zip(rows, rhs)]
        for c in range(n):
            piv = max(range(c, n), key=lambda r: abs(m[r][c])); m[c], m[piv] = m[piv], m[c]
            for r in range(n):
                if r != c:
                    q = m[r][c] / m[c][c]; m[r] = [a - q * bb for a, bb in zip(m[r], m[c])]
        return [m[r][n] / m[r][r] for r in range(n)]

    def residue(f, p):
        """Residue of f at pole p: (1/2πj) times the sum of f ds round a circle of radius R_RING."""
        tot = 0
        for k in range(N_RING):
            z = cmath.exp(2j * math.pi * k / N_RING)
            tot += f(p + R_RING * z) * R_RING * z * 2j * math.pi / N_RING
        return tot / (2j * math.pi)

    def fit(f, deg):
        """Coefficients (lowest power first) of the polynomial of degree deg through f at deg + 1 real points."""
        xs = [1.0 + k for k in range(deg + 1)]
        return [c.real for c in csolve([[x ** j for j in range(deg + 1)] for x in xs], [f(x) for x in xs])]

    # the circuit: v1 = V1 e^{-a1 t} (+ at the top, left), C from a to b, R from b down, L from b to c, v2 = V2 e^{-a2 t}
    # with its − at the top, so node c sits at −v2. Node b: v_b = v1 − v_C; i_1 = C dv_C/dt = i_L + v_b/R; L di_L/dt = v_b + v2.
    def mesh_s(s, V1, a1, V2, a2, R, C, L, v0=0.0, i0=0.0):
        """I1, I2 (clockwise) at complex s: KVL round each mesh with the series models, solved here."""
        Z = [[1 / (s * C) + R, -R], [-R, s * L + R]]
        rhs = [V1 / (s + a1) - v0 / s, V2 / (s + a2) + L * i0]
        return csolve(Z, rhs)

    def step(V1, a1, V2, a2, R, C, L, v0, i0, time, h=H):
        """Samples [t, i1, i2] of the circuit stepped from its node equations (midpoint rule)."""
        def rate(tt, x):
            v1, v2 = V1 * math.exp(-a1 * tt), V2 * math.exp(-a2 * tt)
            vb = v1 - x[0]
            return [(x[1] + vb / R) / C, (vb + v2) / L]
        x, out = [v0, i0], []
        n = int(round(time / h))
        for k in range(n + 1):
            tt = k * h
            out.append((tt, x[1] + (V1 * math.exp(-a1 * tt) - x[0]) / R, x[1]))
            r1 = rate(tt, x); xm = [x[0] + h / 2 * r1[0], x[1] + h / 2 * r1[1]]; r2 = rate(tt + h / 2, xm)
            x = [x[0] + h * r2[0], x[1] + h * r2[1]]
        return out

    P = dict(V1=4.0, a1=2.0, V2=2.0, a2=1.0, R=10.0, C=1 / 3, L=4.0)
    # predict and slide 5: i1(0+) from the stepped circuit (empty C a short, L with no current an open)
    w0 = step(**P, v0=0.0, i0=0.0, time=0.01)
    at('predict i1(0+) (A)', w0[0][1], S['pre']['i10'], 6)
    # slide 3: s·Δ fitted through the determinant of the impedance matrix; the numerators through I·(s + 1)(s + 2)·sΔ
    det = lambda s: ((1 / (s * P['C']) + P['R']) * (s * P['L'] + P['R']) - P['R'] ** 2) * s
    sD = fit(det, 2)
    for j, want in enumerate(S['s3']['D']):
        at('slide 3 s·Δ, coefficient of s^%d' % j, sD[j], want, 6)
    full = lambda s: (s + 1) * (s + 2) * det(s)
    N1 = fit(lambda s: mesh_s(s, **P)[0] * full(s), 3); N2 = fit(lambda s: mesh_s(s, **P)[1] * full(s), 2)
    for j, want in enumerate(S['s3']['N1']):
        at('slide 3 numerator of I1, s^%d' % j, N1[j], want, 4)
    for j, want in enumerate(S['s3']['N2']):
        at('slide 3 numerator of I2, s^%d' % j, N2[j], want, 4)
    # slide 4: completed square, poles and residues (contour sums round the poles of the numeric I1, I2)
    c = S['s4']; sig = -sD[1] / (2 * sD[2]); w2 = sD[0] / sD[2] - sig ** 2; w = math.sqrt(w2); pc = complex(sig, w)
    at('slide 4 real part of the pair (1/s)', sig, c['sig'], 6); at('slide 4 ω² (0.7275)', w2, c['w2'], 6); at('slide 4 ω (rad/s)', w, c['w'], 3)
    I1 = lambda s: mesh_s(s, **P)[0]; I2 = lambda s: mesh_s(s, **P)[1]
    at('slide 4 K at −1 in I1', residue(I1, -1).real, c['K11'], 3); at('slide 4 K at −2 in I1', residue(I1, -2).real, c['K12'], 4)
    at('slide 4 K at −1 in I2', residue(I2, -1).real, c['K21'], 3); at('slide 4 K at −2 in I2', residue(I2, -2).real, c['K22'], 3)
    for nm, f, A, B, G in (('1', I1, c['A1'], c['B1'], c['G1']), ('2', I2, c['A2'], c['B2'], c['G2'])):
        K = residue(f, pc)
        at('slide 4 A%s = 2 Re K' % nm, 2 * K.real, A, 3); at('slide 4 B%s = −2 Im K' % nm, -2 * K.imag, B, 3)
        at('slide 4 complex cover-up of I%s, real part (2jωK)' % nm, (2j * w * K).real, G[0], 4); at('slide 4 complex cover-up of I%s, imaginary part' % nm, (2j * w * K).imag, G[1], 4)
    onpage('+ 76s + 80)'); onpage('+ 86s + 12'); onpage('+ 12s + 30)'); onpage('+ 0.7275]'); onpage('ω = √0.7275 ≈ 0.853'); onpage('poles −0.15 ± j0.853')
    onpage('= 0.1686 + j0.7175'); onpage('= 0.4033 + j0.6169')
    # slide 5: the stepped waveforms against the printed time functions, the checks at 0+ and as t → ∞
    ww = step(**P, v0=0.0, i0=0.0, time=150.0, h=5e-4)
    f1 = lambda tt: math.exp(sig * tt) * (c['A1'] * math.cos(w * tt) + c['B1'] * math.sin(w * tt)) + c['K11'] * math.exp(-tt) + c['K12'] * math.exp(-2 * tt)
    f2 = lambda tt: math.exp(sig * tt) * (c['A2'] * math.cos(w * tt) + c['B2'] * math.sin(w * tt)) + c['K21'] * math.exp(-tt) + c['K22'] * math.exp(-2 * tt)
    worst = max(max(abs(q[1] - f1(q[0])), abs(q[2] - f2(q[0]))) for q in ww[:120001:20])
    at('slide 5 printed i1(t), i2(t) against the stepped circuit, worst (A)', worst, 0.0, 2)
    e = S['s5']
    at('slide 5 i1(0+) by s·I1 at large s (A)', (BIG * I1(BIG)).real, e['i10'], 6); at('slide 5 i2(0+) (A)', (BIG * I2(BIG)).real, e['i20'], 6)
    at('slide 5 i1(0+) stepped (A)', ww[0][1], e['i10'], 6); at('slide 5 i1(∞) stepped (A)', ww[-1][1], e['i1inf'], 6); at('slide 5 i2(∞) stepped (A)', ww[-1][2], e['i2inf'], 6)
    onpage('formula: 0.841 − 0.345 − 0.0964 = 0.400 ✓'); onpage('0.723 − 0.241 − 0.482 = 0 ✓'); onpage('(0.841 cos 0.853t + 0.198 sin 0.853t)'); onpage('(0.723 cos 0.853t + 0.473 sin 0.853t)')
    # slide 6: 12 V then 24 V through R1 = 2 to node b; R2 = 2 from b down; R3 = 2 and L = 1 H from b down (node equations, stepped)
    g = S['s6']; R = g['R']; L6 = g['L']
    vb_dc = csolve([[1 / R + 1 / R + 1 / R]], [g['Vold'] / R])[0].real          # L a short: R2 ∥ R3 at node b
    iL0 = vb_dc / R; i1m = (g['Vold'] - vb_dc) / R
    at('slide 6 i_L(0−) (A)', iL0, g['iL0'], 6); at('slide 6 i1(0−) (A)', i1m, g['i1m'], 6)
    def rate6(tt, iL):
        vb = (g['V'] / R - iL) / (2 / R)                                        # KCL at b: (24 − vb)/R = vb/R + iL
        return (vb - R * iL) / L6
    x, h6, samples = iL0, 1e-4, []
    for k in range(int(round(3.0 / h6)) + 1):
        vb = (g['V'] / R - x) / (2 / R); samples.append((k * h6, (g['V'] - vb) / R, x))
        x += h6 * rate6(0, x + h6 / 2 * rate6(0, x))
    at('slide 6 i1(0+) stepped (A)', samples[0][1], g['i1p'], 6); at('slide 6 i2(0+) = i_L(0+) (A)', samples[0][2], g['i2p'], 6)
    at('slide 6 i1(∞) (A)', samples[-1][1], g['K1'][0], 3); at('slide 6 i2(∞) (A)', samples[-1][2], g['K2'][0], 3)
    k1 = int(round(1.0 / h6)); pole = math.log((samples[k1][2] - samples[-1][2]) / (samples[0][2] - samples[-1][2])) / 1.0
    at('slide 6 pole from the stepped decay (1/s)', pole, g['pole'], 2)
    m6 = lambda s: csolve([[2 * R, -R], [-R, s * L6 + 2 * R]], [g['V'] / s, L6 * iL0])
    at('slide 6 residue of I1 at 0', residue(lambda s: m6(s)[0], 0).real, g['K1'][0], 6); at('slide 6 residue of I1 at −3', residue(lambda s: m6(s)[0], -3).real, g['K1'][1], 6)
    at('slide 6 residue of I2 at 0', residue(lambda s: m6(s)[1], 0).real, g['K2'][0], 6); at('slide 6 residue of I2 at −3', residue(lambda s: m6(s)[1], -3).real, g['K2'][1], 6)
    onpage('2 ∥ (2 + 0) = 1 Ω'); onpage('1 Ω + 2 Ω = 3 Ω'); onpage('Δ = 4(s + 4) − 4 = 4(s + 3)'); onpage('(0⁺) = 7 A'); onpage('(t) = 8 − e'); onpage('(t) = 4 − 2e')
    onpage('cover-up at s = 0 and s = −3: 8 and −1')
    # exit ticket
    X = S['exit']
    Kq = residue(lambda s: (2 * s + 5) / ((s + 1) ** 2 + 4), complex(-1, 2))
    x, h = iL0, 1e-5
    for k in range(int(round(0.5 / h))):
        f = lambda iL: ((0 / R - iL) / (2 / R) - R * iL) / L6
        x += h * f(x + h / 2 * f(x))
    q2 = (0 - (0 / R - x) / (2 / R)) / R
    q3 = BIG * (6 * BIG ** 2 + 5 * BIG) / ((BIG + 1) * (2 * BIG ** 2 + 3 * BIG + 4))
    q4 = step(**dict(P, R=5.0), v0=0.0, i0=0.0, time=0.001)[0][1]
    for kk, (anchor, v, dp) in enumerate((('What is B, in A?', -2 * Kq.imag, 3), ('at t = 0.5 s, in A?', q2, 3), ('What is i(0⁺), in A?', q3, 3), ('change the shared resistor from 10 Ω to 5 Ω', q4, 3))):
        want = float(exit_ans(raw, anchor))
        at('exit %d (data-ans)' % (kk + 1), v, want, dp); at('exit %d (SHOWN)' % (kk + 1), v, X['q%d' % (kk + 1)], dp)
    # experiments
    Q = S['exp']
    e1 = step(**P, v0=0.0, i0=0.5, time=0.001)[0]; at('exp 1 i2(0+) (A)', e1[2], Q['e1']['i20'], 6); at('exp 1 i1(0+) (A)', e1[1], Q['e1']['i10'], 6)
    e2 = step(**P, v0=4.0, i0=0.0, time=0.001)[0]; at('exp 2 i1(0+) (A)', e2[1], Q['e2']['i10'], 6)
    lo, hi = 0.5, 5.0                                                          # the pair meets the real axis: s·Δ's discriminant changes sign
    for _ in range(60):
        mid = (lo + hi) / 2
        d = fit(lambda s, r=mid: ((1 / (s * P['C']) + r) * (s * P['L'] + r) - r * r) * s, 2)
        lo, hi = (mid, hi) if d[1] ** 2 - 4 * d[2] * d[0] >= 0 else (lo, mid)
    at('exp 3 critical R (ohm)', lo, Q['e3']['Rc'], 2)
    e4 = step(**dict(P, a2=0.0), v0=0.0, i0=0.0, time=200.0, h=2e-3)[-1]
    at('exp 4 i2(∞) (A)', e4[2], Q['e4']['i2inf'], 4); at('exp 4 i1(∞) (A)', e4[1], Q['e4']['i1inf'], 4)
    onpage('i1(0⁺) = 0.4 + 0.5 = 0.9 A'); onpage('here R ≤ √3 ≈ 1.73 Ω'); onpage('= 0.2 A.')


def c32_snode():
    """C32 Node-Voltage Analysis in the s-Domain v1.0.0 (Week 15, C32_SNode/): slides 1 to 6, the exit ticket and the
    experiments. The slides solve by node analysis with the parallel models; here the circuit is solved instead by MESH
    analysis in s with the SERIES models at numeric complex s (Gaussian elimination, written here), the impulse is a
    narrow pulse of the same charge stepped through time (midpoint rule), the op-amp has a finite gain of 10⁹, and every
    partial-fraction coefficient is a residue found by summing round a small circle. Neither the page's script, its
    Cramer's-rule algebra nor the jump rule Q/C it teaches is used to check it. Each value in the lecture's SHOWN
    constant is compared at the decimals the page prints, the exit answers with the page's data-ans, and hand values must
    appear in the markup."""
    lec = 'C32_SNode'
    t, raw = src(lec), body(lec)
    b = re.sub(r'</?(?:tspan|sub|sup)[^>]*>|\u200b', '', raw)
    S = json.loads(subprocess.check_output(['node', '-e', 'process.stdout.write(JSON.stringify(' + re.search(r'const SHOWN = (\{.*?\n\});', t, re.S).group(1) + '))']))
    N_RING = 512                                   # points on a residue circle
    R_RING = 0.05                                  # radius of a residue circle (no other pole within it)
    BIG = 1e7                                      # 1/s: "s → ∞" for the initial value theorem
    PULSE = 1e-5                                   # s: width of the pulse that stands in for the impulse
    GAIN = 1e9                                     # open-loop gain of the op-amp (ideal as it grows)

    def at(what, got, want, dp):
        """Record got (recomputed) against want (written), agreeing to dp decimals."""
        ROWS.append((lec, what, float(got), want, abs(float(got) - want) <= 0.5 * 10 ** -dp + 1e-6))

    def onpage(text):
        """Record whether text (a hand value printed the page's way) appears in the page markup."""
        ROWS.append((lec, 'on the page: ' + text, 1.0, 1.0 if text in b else 0.0, text in b))

    def csolve(rows, rhs):
        """Solve the small (complex) linear system rows x = rhs (Gaussian elimination with pivoting)."""
        n = len(rhs); m = [list(r) + [v] for r, v in zip(rows, rhs)]
        for c in range(n):
            piv = max(range(c, n), key=lambda r: abs(m[r][c])); m[c], m[piv] = m[piv], m[c]
            for r in range(n):
                if r != c:
                    q = m[r][c] / m[c][c]; m[r] = [a - q * bb for a, bb in zip(m[r], m[c])]
        return [m[r][n] / m[r][r] for r in range(n)]

    def residue(f, p):
        """Residue of f at pole p: (1/2πj) times the sum of f ds round a circle of radius R_RING."""
        tot = 0
        for k in range(N_RING):
            z = cmath.exp(2j * math.pi * k / N_RING)
            tot += f(p + R_RING * z) * R_RING * z * 2j * math.pi / N_RING
        return tot / (2j * math.pi)

    def fit(f, deg):
        """Coefficients (lowest power first) of the polynomial of degree deg through f at deg + 1 real points."""
        xs = [1.0 + k for k in range(deg + 1)]
        return [c.real for c in csolve([[x ** j for j in range(deg + 1)] for x in xs], [f(x) for x in xs])]

    def dc(I0, R1, R2):
        """v_C(0−), i_L(0−) by a resistive node solve (C open, L a short to the reference): node V_C only."""
        v = csolve([[1 / R1 + 1 / R2]], [I0])[0].real
        return v, v / R2

    def mesh(s, R1, C, R2, L, Q, v0, i0):
        """V_C, I_L (down through L), V_L at complex s by mesh analysis with the series models: mesh a is the source
        (I_a = Q, the impulse), mesh b runs through R1 and C, mesh c through C, R2 and L, all clockwise."""
        zc = 1 / (s * C)
        Ib, Ic = csolve([[R1 + zc, -zc], [-zc, zc + R2 + s * L]], [R1 * Q - v0 / s, v0 / s + L * i0])
        return zc * (Ib - Ic) + v0 / s, Ic, s * L * Ic - L * i0

    def pulse_step(R1, C, R2, L, I0, Q, time, h):
        """[t, v_C, i_L] from 0− (the DC state): a pulse of charge Q over PULSE seconds, then nothing; midpoint rule."""
        v0, i0 = dc(I0, R1, R2)
        def rate(tt, x):
            src_ = Q / PULSE if tt < PULSE else 0.0
            return [(src_ - x[0] / R1 - x[1]) / C, (x[0] - R2 * x[1]) / L]
        x, out, hp = [v0, i0], [], PULSE / 200
        tt = 0.0
        while tt < PULSE - 1e-15:                   # fine steps through the pulse
            r1 = rate(tt, x); r2 = rate(tt + hp / 2, [x[0] + hp / 2 * r1[0], x[1] + hp / 2 * r1[1]])
            x = [x[0] + hp * r2[0], x[1] + hp * r2[1]]; tt += hp
        out.append((0.0, x[0], x[1]))
        for k in range(int(round(time / h))):
            r1 = rate(PULSE, x); r2 = rate(PULSE, [x[0] + h / 2 * r1[0], x[1] + h / 2 * r1[1]])
            x = [x[0] + h * r2[0], x[1] + h * r2[1]]; out.append(((k + 1) * h, x[0], x[1]))
        return out

    # slide 1: the DC values before t = 0
    a = S['s1']; v0, i0 = dc(a['I0'], a['R1'], a['R2'])
    at('slide 1 R1 ∥ R2 (ohm)', 1 / (1 / a['R1'] + 1 / a['R2']), a['Rp'], 6); at('slide 1 v_C(0−) (V)', v0, a['v0'], 6); at('slide 1 i_L(0−) (A)', i0, a['i0'], 6)
    P = dict(R1=a['R1'], C=1.0, R2=a['R2'], L=1.0, Q=1.0, v0=v0, i0=i0)
    # slides 4 and 5: the denominator from the mesh determinant, the numerators, the residues at −1 + j
    det = lambda s: ((P['R1'] + 1 / (s * P['C'])) * (1 / (s * P['C']) + P['R2'] + s * P['L']) - 1 / (s * P['C']) ** 2) * s
    dq = fit(det, 2); p_, q_ = dq[1] / dq[2], dq[0] / dq[2]
    d = S['s4']; at('slide 4 denominator s² + ps + q: p', p_, d['den'][0], 6); at('slide 4 denominator: q', q_, d['den'][1], 6)
    D2 = lambda s: s * s + p_ * s + q_
    VC = fit(lambda s: mesh(s, **P)[0] * D2(s), 1); IL = fit(lambda s: mesh(s, **P)[1] * D2(s), 1); VL = fit(lambda s: mesh(s, **P)[2] * D2(s), 1)
    at('slide 4 V_C numerator, s', VC[1], d['VC'][0], 6); at('slide 4 V_C numerator, 1', VC[0], d['VC'][1], 6)
    pc = complex(-p_ / 2, math.sqrt(q_ - p_ ** 2 / 4))
    K = residue(lambda s: mesh(s, **P)[0], pc); at('slide 4 v_C: A = 2 Re K', 2 * K.real, d['A'], 6); at('slide 4 v_C: B = −2 Im K', -2 * K.imag, d['B'], 6)
    e = S['s5']
    at('slide 5 I_L numerator, s', IL[1], e['IL'][0], 6); at('slide 5 I_L numerator, 1', IL[0], e['IL'][1], 6)
    at('slide 5 V_L numerator, s', VL[1], e['VL'][0], 6); at('slide 5 V_L numerator, 1', VL[0], e['VL'][1], 6)
    K = residue(lambda s: mesh(s, **P)[1], pc); at('slide 5 i_L: A', 2 * K.real, e['Ail'], 6); at('slide 5 i_L: B', -2 * K.imag, e['Bil'], 6)
    K = residue(lambda s: mesh(s, **P)[2], pc); at('slide 5 v_L: A', 2 * K.real, e['Avl'], 6); at('slide 5 v_L: B', -2 * K.imag, e['Bvl'], 6)
    at('slide 5 v_C(0+) by s·V_C at large s (V)', (BIG * mesh(BIG, **P)[0]).real, e['vc0'], 5)
    at('slide 5 i_L(0+) (A)', (BIG * mesh(BIG, **P)[1]).real, e['il0'], 5); at('slide 5 v_L(0+) (V)', (BIG * mesh(BIG, **P)[2]).real, e['vl0'], 5)
    w = pulse_step(P['R1'], P['C'], P['R2'], P['L'], a['I0'], P['Q'], 8.0, 1e-4)
    at('slide 5 v_C after the pulse (V)', w[0][1], e['vc0'], 3); at('slide 5 the jump, pulse (V)', w[0][1] - v0, e['jump'], 3); at('slide 5 i_L after the pulse (A)', w[0][2], e['il0'], 3)
    worst = max(max(abs(q[1] - math.exp(-q[0]) * (2 * math.cos(q[0]) - math.sin(q[0]))), abs(q[2] - math.exp(-q[0]) * (math.cos(q[0]) + 2 * math.sin(q[0])))) for q in w[::20])
    at('slide 4, 5 printed v_C(t), i_L(t) against the stepped circuit, worst', worst, 0.0, 3)
    onpage('(t) = e−t(2 cos t − sin t) V'); onpage('(cos t + 2 sin t) A, t &gt; 0'); onpage('(cos t − 3 sin t) V, t &gt; 0')
    onpage('(0⁺) = 1 A = i'); onpage('(0⁺) = 2 V − (1 Ω)(1 A) = 1 V'); onpage('formula: 2 cos 0 − sin 0 = 2 ✓')
    # slide 6: the op-amp, finite gain; nodal at the inverting input n and the output o
    f = S['s6']
    def opamp(s, R2):
        """V_o/V_in at s: KCL at n with gain GAIN, V_o = −GAIN·V_n."""
        Yf = 1 / R2 + s * f['C']
        vn = csolve([[1 / f['R1'] + Yf * (1 + GAIN)]], [1 / f['R1']])[0]
        return -GAIN * vn
    Hs = lambda s: opamp(s, f['R2'])
    at('slide 6 Y1 (m℧)', 1e3 / f['R1'], f['Y1'], 6); at('slide 6 Y2 (m℧)', 1e3 / f['R2'], f['Y2'], 6); at('slide 6 C (m℧·s)', 1e3 * f['C'], f['Cm'], 6)
    at('slide 6 DC gain H(0)', Hs(1e-9).real, f['gain'], 4)
    inv = fit(lambda s: 1 / Hs(s), 1); at('slide 6 pole (1/s)', -inv[0] / inv[1], f['pole'], 4)
    x, h = 0.0, 1e-4
    for k in range(int(round(40.0 / h))):
        g = lambda vo: (-f['Vin'] / f['R1'] - vo / f['R2']) / f['C']
        x += h * g(x + h / 2 * g(x))
    at('slide 6 v_o(∞) stepped (V)', x, f['vinf'], 4)
    x, k1 = 0.0, int(round(f['tau'] / h))
    for k in range(k1):
        x += h * g(x + h / 2 * g(x))
    at('slide 6 τ: v_o(τ)/v_o(∞) = 1 − 1/e', x / f['vinf'], 1 - math.exp(-1), 4)
    onpage('(t) = −4(1 − e'); onpage('τ = R'); onpage('sC = 0.05s (C = 50 µF)')
    # exit ticket
    X = S['exit']
    cq, rq = 0.5, 1.0                              # exit 1: 0.5 F at 3 V with any resistor; a pulse of 2 C
    x, hp = 3.0, PULSE / 200
    for k in range(200):
        g = lambda v: (2.0 / PULSE - v / rq) / cq
        x += hp * g(x + hp / 2 * g(x))
    q2 = (BIG * (3 * BIG + 5) / (BIG ** 2 + 4 * BIG + 8))
    nodes, branches = 2, 4; q3 = min(nodes - 1, branches - nodes + 1)
    q4 = opamp(1e-9, 40e3).real * f['Vin']
    for kk, (anchor, v, dp) in enumerate((('2δ(t) A enters the node', x, 2), ('A node voltage has', q2, 4), ('how many equations do you need?', q3, 6), ('change R', q4, 4))):
        at('exit %d (data-ans)' % (kk + 1), v, float(exit_ans(raw, anchor)), dp); at('exit %d (SHOWN)' % (kk + 1), v, X['q%d' % (kk + 1)], dp)
    # experiments
    Q = S['exp']
    w1 = pulse_step(1.0, 1.0, 1.0, 1.0, 0.0, 1.0, 0.0, 1e-4)[0]; at('exp 1 v_C(0+) (V)', w1[1], Q['e1']['vc0'], 3); at('exp 1 i_L(0+) (A)', w1[2], Q['e1']['il0'], 4)
    w3 = pulse_step(1.0, 2.0, 1.0, 1.0, 2.0, 1.0, 0.0, 1e-4)[0]; at('exp 3 v_C(0+) (V)', w3[1], Q['e3']['vc0'], 3)
    d3 = fit(lambda s: ((1 + 1 / (2 * s)) * (1 / (2 * s) + 1 + s) - 1 / (2 * s) ** 2) * s, 2); p3, q3_ = d3[1] / d3[2], d3[0] / d3[2]
    at('exp 3 pole, real part', -p3 / 2, Q['e3']['sig'], 4); at('exp 3 pole, ω', math.sqrt(q3_ - p3 ** 2 / 4), Q['e3']['w'], 3)
    v4, i4 = dc(2.0, 1.0, Q['e4']['R2']); at('exp 4 v_C(0−) (V)', v4, Q['e4']['v0'], 6); at('exp 4 i_L(0−) (A)', i4, Q['e4']['i0'], 6)
    d4 = fit(lambda s: ((1 + 1 / s) * (1 / s + Q['e4']['R2'] + s) - 1 / s ** 2) * s, 2); p4, q4_ = d4[1] / d4[2], d4[0] / d4[2]
    at('exp 4 discriminant p² − 4q (0: repeated)', p4 ** 2 - 4 * q4_, 0.0, 6); at('exp 4 repeated pole', -p4 / 2, Q['e4']['pole'], 6)
    onpage('The jump is'); onpage('−0.75 ± j0.661 s'); onpage('at R2 = 3 Ω: a repeated pole at −2 s')


def main():
    """Run every lecture's checks and print the table."""
    for f in (c1, c2, c4, c3a, c3b, c5_phasors, c6_impedance, c7_elements, c8_series, c9_parallel, c10_wyedelta, c11_voltagedivision, c12_currentdivision, c13_superposition, c14_sourcetransformation, c15_theveninnorton, c16_theveninnortonharder, c17_nodevoltage, c18_meshcurrent, c20_opamp, c21_complexpower, c22_maxpower, c23_powerfactor, c24_maxpowerac, c25_firstorder, c26_secondorder, c27_laplace, c28_inverselaplace, c29_selements, c30_sanalysis, c31_smesh, c32_snode):
        f()
    bad = 0
    for lec, what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-4s %-52s recomputed %-14.6g written %-14.6g' % ('ok ' if ok else 'BAD', lec, what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
