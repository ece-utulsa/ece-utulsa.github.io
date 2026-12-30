#!/usr/bin/env python3
"""Independent recomputation of the numbers of C20b Op-Amp Integrator and Differentiator v1.0.0 (Week 8, C20b_IntDiff/, the
page Doug played on 30 Dec 2026, artifact version 1798636255-a134), Interactive Lecture Standard C-4.

Usage: python3 tests/independent_check_c20b.py
Time domain: each circuit is the ideal op-amp (node N held at 0 V, no current into the terminal) with KCL at node N,
i_in = i_f, written here as the differential equation of its parts (a capacitor's current C dv/dt, a resistor's v/R) and
integrated numerically (fine forward steps), not from the formulas the lecture teaches. Phasors: KCL at node N with complex
admittances, solved with Python's complex numbers. Each result is compared, at the decimals the page prints, with the text
the build ships (lecture.js), and that text is looked for in it. Then the Frequency section's gain and phase (the page's GN,
run in node from lecture.js) are compared with this file's phasor solution at every slider position (101 settings, three
circuits), and the Draw section's work() (run in node) with this file's own integration for its five preset inputs and
every R C slider value (0.2 to 4 ms). Last, the Your-turn answers the Check button accepts are read from lecture.js.
Exit status 0 when every number agrees.
"""
import cmath
import json
import math
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEC = 'C20b_IntDiff'
SRC = open(os.path.join(HERE, LEC, 'lecture.js'), encoding='utf-8').read()
VCC = 12.0                          # supplies of the lecture's examples (V)
ROWS = []


def at(what, got, want, dec, text):
    """Record one number: got (this file) against want (the page) at dec decimals, and the page text that shows it."""
    ok = round(got, dec) == round(want, dec) and text in SRC
    ROWS.append((ok, what, got, want, text))


def integrator(vs, rc, v0, t_end, dt=1e-4, vcc=VCC):
    """Ideal integrator by KCL at N: v_s/R = −C dv_o/dt, so dv_o/dt = −v_s/(RC); t and RC in ms. Clipped at ±vcc."""
    v, t, out = v0, 0.0, {}
    n = int(round(t_end / dt))
    for k in range(n + 1):
        t = k * dt
        out[round(t, 6)] = v
        v = max(-vcc, min(vcc, v - (vs(t) + vs(t + dt)) / 2 * dt / rc))
    return out


def differentiator(vs, rfc, t, h=1e-6):
    """Ideal differentiator by KCL at N: C dv_s/dt = −v_o/R_f, so v_o = −R_f C dv_s/dt (central difference); t, R_f C in ms."""
    return -rfc * (vs(t + h) - vs(t - h)) / (2 * h)


def node_n(ya, yf, va):
    """Phasor output of an inverting stage with input admittance ya and feedback admittance yf (KCL at N, V_N = 0)."""
    return -ya * va / yf


# ---------- the integrator, RC = (10 kΩ)(0.1 μF) ----------
R, C = 10e3, 0.1e-6
rc_ms = R * C * 1e3
at('RC (ms)', rc_ms, 1, 6, '= `+p(\'a\',\'\',\'1 ms\')')
at('Example 1: input current (mA)', 2 / R * 1e3, 0.2, 3, "p('a','r','0.2 mA')")
o = integrator(lambda t: 2.0, rc_ms, 0.0, 9)
slope = (o[1.0] - o[0.0]) / 1.0
at('Example 1: slope (V per ms)', slope, -2, 6, "'−2 V per ms'")
at('Example 1: output at 3 ms (V)', o[3.0], -6, 6, "p('b','b','−6 V')")
at('Example 1: area at 3 ms (V·ms)', 2 * 3, 6, 6, "'6 V·ms'")
t12 = min(t for t, v in o.items() if v <= -12 + 1e-9)
at('Example 1: time at the −12 V supply (ms)', t12, 6, 3, "'stops at −12 V, at 6 ms'")
sq = lambda t: 2.0 if (t % 4) < 2 else -2.0
o = integrator(sq, rc_ms, 2.0, 8, dt=1e-4)
at('Example 2: output at 2 ms (V)', o[2.0], -2, 3, "p('a','b','−2 V')")
at('Example 2: output at 4 ms (V)', o[4.0], 2, 3, "'−2 V + (2 V per ms)(2 ms) = '+p('a','b','2 V')")
at('Example 2: largest |v_o| (V)', max(abs(v) for v in o.values()), 2, 3, "'−12 V &lt; ±2 V &lt; 12 V'")
cosw = lambda t: 2 * math.cos(t)            # t in ms: 1000 rad/s = 1 rad per ms
o = integrator(cosw, rc_ms, 0.0, 12.566, dt=1e-4)
err = max(abs(v - (-2 * math.sin(t))) for t, v in o.items())
at('Example 3: v_o = −2 sin(1000t), worst difference (V)', err, 0, 3, "p('a','b',`−2 sin(1000${t_}) V`)")
# phasors, kilohms
zc = 1 / (1j * 1000 * C) / 1e3
at('Example 3: Z_C at 1000 rad/s, imaginary part (kΩ)', zc.imag, -10, 6, "`−${j}10 kΩ`")
vo = node_n(1 / 10, 1 / zc, 2)
at('Example 3: |V_o| (V)', abs(vo), 2, 6, "p('a','b','2∠90° V')")
at('Example 3: angle of V_o (°)', math.degrees(cmath.phase(vo)), 90, 3, "p('a','b','2∠90° V')")
vo2 = node_n(1 / 10, 1j * 2000 * C * 1e3, 2)
at('ω = 2000: |V_o| (V)', abs(vo2), 1, 6, "p('a','b','1∠90° V')")
at('ω = 2000: angle (°)', math.degrees(cmath.phase(vo2)), 90, 3, "p('a','b','1∠90° V')")
at('ω = 2000: Z_C imaginary part (kΩ)', (1 / (1j * 2000 * C) / 1e3).imag, -5, 6, "'−j5 kΩ'")
# the real integrator
at('1 mV offset: output rate (V per s)', -(1e-3 / (R * C)), -1, 6, "'−1 V per second'")
o = integrator(lambda t: 1e-3, rc_ms, 0.0, 12100, dt=1.0)
t12 = min(t for t, v in o.items() if v <= -12 + 1e-9)
at('1 mV offset: time to the −12 V supply (s)', t12 / 1000, 12, 1, 'After 12 seconds it is at the minus 12 volt supply.')
RF = 50e3
at('with R_f = 50 kΩ: DC gain', -RF / R, -5, 6, "p('a','','−5')")
at('with R_f = 50 kΩ: 1 mV gives (mV)', -RF / R * 1, -5, 6, "p('a','b','−5 mV')")
vo3 = node_n(1 / 10, 1 / 50 + 1 / zc, 2)
at('with R_f: |V_o| (V)', abs(vo3), 1.96, 2, "p('a','b','1.96∠101.3° V')")
at('with R_f: angle (°)', math.degrees(cmath.phase(vo3)), 101.3, 1, "p('a','b','1.96∠101.3° V')")
line50 = [50 * (1 / 10), 50 * (1 / 50 + 1 / zc)]
at('with R_f: ×50 line, V_A term', line50[0], 5, 6, '`−5${VA} − (1 + ${j}5)${VO} = 0`')
at('with R_f: ×50 line, V_o bracket, real', line50[1].real, 1, 6, '`−5${VA} − (1 + ${j}5)${VO} = 0`')
at('with R_f: ×50 line, V_o bracket, imaginary', line50[1].imag, 5, 6, '`−5${VA} − (1 + ${j}5)${VO} = 0`')
# ---------- the differentiator, R_f C = (10 kΩ)(0.1 μF) ----------
tri = lambda t: (2 - 4 * 2 * ((t % 4) / 4)) if (t % 4) < 2 else (-2 + 4 * 2 * ((t % 4) / 4 - .5))
at('Example 4: input slope, falling (V per ms)', (tri(1.5) - tri(0.5)) / 1.0, -2, 6, "p('a','','−2 V per ms')")
at('Example 4: output while falling (V)', differentiator(tri, rc_ms, 1.0), 2, 4, "p('a','b','2 V')")
at('Example 4: output while rising (V)', differentiator(tri, rc_ms, 3.0), -2, 4, "p('a','b','−2 V')")
rip = lambda t: 0.05 * math.sin(40 * t)
at('Example 4: ripple output amplitude (V)', max(abs(differentiator(rip, rc_ms, k * 0.001)) for k in range(200)), 2, 2, "'(1 ms)(40 000)(0.05 V) = '+p('a','b','2 V')")
# ---------- Your turn ----------
rc1 = 20e3 * 0.1e-6 * 1e3
o = integrator(lambda t: 3.0, rc1, 0.0, 12, dt=1e-3, vcc=15)
at('Your turn 1: slope (V per ms)', (o[1.0] - o[0.0]), -1.5, 4, "['a','slope in volts per millisecond',-1.5]")
at('Your turn 1: output at 4 ms (V)', o[4.0], -6, 4, "['b','output at 4 milliseconds',-6]")
at('Your turn 1: time at the supply (ms)', min(t for t, v in o.items() if v <= -15 + 1e-9), 10, 2, "['c','time to reach the supply in milliseconds',10]")
rfc2 = 50e3 * 0.1e-6 * 1e3
ramp = lambda t: t / 2 if t < 2 else 1 - (t - 2) / 4
at('Your turn 2: R_f C (ms)', rfc2, 5, 6, "['a','R f times C in milliseconds',5]")
at('Your turn 2: output while rising (V)', differentiator(ramp, rfc2, 1.0), -2.5, 4, "['b','output while the input rises',-2.5]")
at('Your turn 2: output while falling (V)', differentiator(ramp, rfc2, 4.0), 1.25, 4, "['c','output while the input falls',1.25]")
zc3 = -3j
br = 12 * (1 / 4 + 1 / zc3)
vo4 = node_n(1 / 2, 1 / 4 + 1 / zc3, 5)
at('Your turn 3: ×12 bracket of V_o, real', br.real, 3, 6, "['a','bracket of V o, a complex number',[3,4]]")
at('Your turn 3: ×12 bracket of V_o, imaginary', br.imag, 4, 6, "['a','bracket of V o, a complex number',[3,4]]")
at('Your turn 3: |V_o| (V)', abs(vo4), 6, 6, "['b','magnitude of V o',6]")
at('Your turn 3: angle (°)', math.degrees(cmath.phase(vo4)), 126.87, 2, "['c','phase of V o in degrees',126.87]")
at('Your turn 3: angle shown in the solution (°)', math.degrees(cmath.phase(vo4)), 126.9, 1, '`calculator: ${VO} = 6∠126.9° V`')

# ---------- the page's own functions, run in node ----------
gn = re.search(r'const GN=(\{i:w=>.*?\}),rnd=', SRC).group(1)
work = re.search(r'(const work=\(u,rc,c0,free\)=>\{.*?return g\.map\(x=>clip\(-rc\*x,-12,12\)\)\};)', SRC, re.S).group(1)
WAVES = re.search(r'(const WAVE=\{.*?\};)', SRC).group(1)
sqtr = re.search(r'(const sq=.*?;)\nconst RP', SRC, re.S).group(1)
js = ('const clip=(v0,a,b0)=>Math.max(a,Math.min(b0,v0)),DN=320,DT=8;' + sqtr + WAVES + work + 'const GN=' + gn + ';'
      'const out={gn:[],work:{}};for(let s=0;s<=100;s++){const w=Math.round(100*10**(s/50));out.gn.push([w,GN.i(w),GN.d(w),GN.r(w)])}'
      'for(const w in WAVE)for(const c of ["i","d"])for(let k=2;k<=40;k++){const rc=k/10,u=[...Array(DN+1).keys()].map(j=>WAVE[w](DT*j/DN));out.work[w+c+rc]=work(u,rc,c,0)}'
      'console.log(JSON.stringify(out))')
page = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
worst = 0.0
for w, gi, gd, gr in page['gn']:
    for (g, ph), h in ((gi, -1 / (1j * w * C * R)), (gd, -1j * w * R * C), (gr, node_n(1 / R, 1 / RF + 1j * w * C, 1))):
        worst = max(worst, abs(g - abs(h)), abs(((ph - math.degrees(cmath.phase(h))) + 180) % 360 - 180) / 100)
ROWS.append((worst < 1e-9, 'Frequency: page GN against KCL at N, 101 settings × 3 circuits (worst |gain| or phase/100 difference)', worst, 0, ''))
# Draw: this file's own integration of the same 320-step input (trapezoid sum, as KCL at N gives) and its slope
WV = {'const': lambda t: 2, 'square': lambda t: 2 if (t % 4) < 2 else -2,
      'tri': lambda t: (2 - 8 * ((t % 4) / 4)) if (t % 4) < 2 else (-2 + 8 * ((t % 4) / 4 - .5)),
      'sine': lambda t: 2 * math.sin(math.pi * t / 2), 'zero': lambda t: 0}
DN, DT = 320, 8
worst = 0.0
for w, f in WV.items():
    u = [f(DT * j / DN) for j in range(DN + 1)]
    for k in range(2, 41):
        rc = k / 10
        v = [0.0]
        for j in range(1, DN + 1):
            v.append(max(-12, min(12, v[-1] - (u[j - 1] + u[j]) / 2 * (DT / DN) / rc)))
        worst = max(worst, max(abs(a - b) for a, b in zip(v, page['work'][w + 'i' + ('%g' % rc)])))
        d = [max(-12, min(12, -rc * (u[min(DN, j + 1)] - u[min(DN, j + 1) - 1]) / (DT / DN))) for j in range(DN + 1)]
        worst = max(worst, max(abs(a - b) for a, b in zip(d, page['work'][w + 'd' + ('%g' % rc)])))
ROWS.append((worst < 1e-9, 'Draw: page work() against this file, 5 inputs × 39 R C values × 2 circuits (worst difference, V)', worst, 0, ''))
# and the Draw integrator's square-wave triangle against the differential equation
# the trapezoid step that holds a jump averages +2 and −2 V, so the drawn triangle can fall short of −4 V by one step, 2 V × 0.025 ms / 1 ms
ROWS.append((abs(min(page['work']['squarei1']) + 4) <= 2 * (DT / DN) / 1 + 1e-9, 'Draw: square in, RC = 1 ms: triangle reaches −4 V from a start of 0, within one 0.025 ms step (V)', min(page['work']['squarei1']), -4, ''))

bad = 0
for ok, what, got, want, text in ROWS:
    bad += not ok
    print('%s  %-95s this file %-12.6g page %-10g' % ('ok  ' if ok else 'DIFF', what, got, want) + ('' if ok or text in SRC else '  (text not found: %s)' % text))
print('%d numbers, %d disagree' % (len(ROWS), bad))
sys.exit(1 if bad else 0)
