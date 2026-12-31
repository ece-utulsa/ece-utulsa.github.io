#!/usr/bin/env python3
"""Independent check of every number C32b v1.0.0 (Choosing the Easier Way) shows (standard C-4).

Usage: python3 tests/independent_check_c32b.py [built.html]
Each circuit is solved here from the element laws with sympy (full node equations with every node unknown, or the mesh
equations), not from the page's shortcuts; the time answers come from sympy's inverse Laplace transform, taken as
one-sided (the page shows them with u(t)). Every value is compared with the text the page writes, and those strings are
looked up in the built file, so a value that changed there fails here. The page's own numbers (its node and inverse
formulas and its numerical inverse Laplace transform) are run with node and compared too: the Sources section for every
R and source choice, Slide k for every k, the four lecture curves and the two Your turn curves.
Exit 1 on any disagreement.
"""
import json
import os
import re
import subprocess
import sys

import sympy as sp

HERE = os.path.dirname(os.path.abspath(__file__))
BUILT = os.path.join(HERE, '..', '..', 'Circuit_Lectures', 'Week_15', 'C32b_Choosing_the_Easier_Way_v1.0.2.html')
LESSON = os.path.join(HERE, '..', 'C32b_EasierWay', 'lesson.js')
s, t = sp.symbols('s t', positive=True)
bad = count = 0


def ok(cond, what):
    """Record one comparison."""
    global bad, count
    count += 1
    if not cond:
        bad += 1
        print('DISAGREE:', what)


def same(a, b):
    """Two rational functions of s are equal."""
    return sp.simplify(sp.together(a - b)) == 0


def nodal(nodes, branches, fixed, inj):
    """Solve node voltages: branches (n1, n2, Z) with node 0 = ground, fixed {node: V}, inj {node: current into it}."""
    V = {n: sp.Symbol('V%s' % n) for n in nodes}
    V[0] = 0
    eqs = []
    for n in nodes:
        if n in fixed:
            eqs.append(sp.Eq(V[n], fixed[n]))
            continue
        out = sum((V[n] - V[b if a == n else a]) / Z for a, b, Z in branches if n in (a, b))
        eqs.append(sp.Eq(out, inj.get(n, 0)))
    sol = sp.solve(eqs, [V[n] for n in nodes], dict=True)[0]
    return {n: sp.simplify(sol[V[n]]) for n in nodes}


def ilt(F):
    """One-sided inverse Laplace transform (t > 0; the page writes it with u(t))."""
    return sp.simplify(sp.inverse_laplace_transform(F, s, t).subs(sp.Heaviside(t), 1))


text = open(sys.argv[1] if len(sys.argv) > 1 else BUILT, encoding='utf-8').read()
src = open(LESSON, encoding='utf-8').read()


def shown(sub, what):
    """The string is in the built file."""
    ok(sub in text, 'not in the built file: %s (%s)' % (sub, what))


# ── Circuit 1: 4/(s + 2) V at A (plus on top), 3/s from A to B, 10 Ω B to ground, 4s from B to C, 2/(s + 1) V at C with its minus on top
VA1, VC1 = 4 / (s + 2), -2 / (s + 1)
n1 = nodal([1, 2, 3], [(1, 2, 3 / s), (2, 0, 10), (2, 3, 4 * s)], {1: VA1, 3: VC1}, {})
Io = sp.simplify((n1[1] - n1[2]) / (3 / s))
D1 = 20 * s**2 + 6 * s + 15
ok(same(60 * s * (s / 3 + sp.Rational(1, 10) + 1 / (4 * s)), D1), 'circuit 1: 60s times the bracket of V_B is 20s² + 6s + 15')
ok(same(60 * s * s / 3, 20 * s**2) and same(60 * s / 10, 6 * s) and same(60 * s / (4 * s), 15), 'circuit 1: 20s², 6s, 15')
ok(same(n1[2], (20 * s**2 * VA1 + 15 * VC1) / D1), 'circuit 1: V_B = (20s²V_A + 15V_C)/(20s² + 6s + 15)')
ok(same(Io, s / D1 * ((8 * s + 20) / (s + 2) + 10 / (s + 1))), 'circuit 1: I_o = s/D1 [(8s + 20)/(s + 2) + 10/(s + 1)]')
ok(same((s / 3) * ((6 * s + 15) * VA1 - 15 * VC1) / D1, s * ((2 * s + 5) * VA1 - 5 * VC1) / D1), 'circuit 1: 6, 15, 15 divided by 3')
ok(same((2 * s + 5) * VA1, (8 * s + 20) / (s + 2)) and same(-5 * VC1, 10 / (s + 1)), 'circuit 1: 8s + 20 over s + 2; 10 over s + 1')
for k in ['3 nodes − 2 known = 1', '20${z2} + 6${z} + 15', "fr('8'+z+' + 20',z+' + 2')", "fr('10',s1)", "−20${z2+VA} + (${D1})${VB} − 15${VC} = 0"]:
    shown(k, 'circuit 1')
# mesh current on circuit 1: I1 left window (source, 3/s, 10), I2 right window (10, 4s, source); clockwise
I1, I2 = sp.symbols('I1 I2')
m = sp.solve([sp.Eq(I1 * (3 / s + 10) - I2 * 10 - VA1, 0), sp.Eq(I2 * (10 + 4 * s) - I1 * 10 - (-VC1), 0)], [I1, I2])
ok(same(m[I1], Io), 'mesh current: I1 = I_o (the same answer as one node line)')
M = sp.Matrix([[s * (3 / s + 10), s * -10], [-10, 4 * s + 10]])
ok(same(sp.expand(M[0, 0] * M[1, 1]), 40 * s**2 + 112 * s + 30) and same(M[0, 1] * M[1, 0], 100 * s), 'mesh: diagonals 40s² + 112s + 30 and 100s')
D2 = sp.expand(M.det())
ok(same(D2, 40 * s**2 + 12 * s + 30), 'mesh: determinant 40s² + 12s + 30')
ok(same(D2, 2 * D1), 'mesh: every number of the determinant divides by 2')
ok(same((M.inv() * sp.Matrix([s * VA1, -VC1]))[0], Io), 'mesh: inverse times the sources gives I_o')
ok(same((M.inv() * sp.Matrix([4, 0]))[0], 4 * (4 * s + 10) / D2), 'new sources: step of 4 V, right off: I1 = 4(4s + 10)/D2')
for k in ["p1:'40s² + 112s + 30',p2:'100s',dt:'40s² + 12s + 30'", '40${z2} + 12${z} + 30', 'fr(`4(4${z} + 10)`,D2)', '40${z2} + 100${z} + 12${z} + 30']:
    shown(k, 'mesh')

# ── Circuit 2: 2 A into A, 1 Ω A–ground, 1/s A–ground, 1 Ω A–B, s from B to C, 1 V source C–ground with its minus on top
n2 = nodal([1, 2, 3], [(1, 0, 1), (1, 0, 1 / s), (1, 2, 1), (2, 3, s)], {3: -1}, {1: 2})
Q32 = (s + 1)**2 + 1
ok(same(n2[1], (2 * s + 1) / Q32), 'circuit 2: V_A = (2s + 1)/[(s + 1)² + 1] (B kept as an unknown)')
ok(same((1 + s + 1 / (s + 1)) * (s + 1), Q32), 'circuit 2: the bracket times s + 1 is (s + 1)² + 1')
ok(same(2 * (s + 1) - 1, 2 * s + 1), 'circuit 2: 2s + 2 − 1 = 2s + 1')
vo2 = ilt(n2[1])
ok(sp.simplify(vo2 - sp.exp(-t) * (2 * sp.cos(t) - sp.sin(t))) == 0, 'circuit 2: v_o = e^{−t}(2 cos t − sin t) u(t) V')
ok(sp.limit(vo2, t, 0, '+') == 2, 'circuit 2: v_o(0+) = 2 V')
ok(any(vo2.subs(t, x / 10) < 0 for x in range(1, 60)), 'circuit 2: v_o dips below 0')
for k in ['(2 cos ${t_} − sin ${t_}) ${i(\'u\')}(${t_}) V', "fr('2'+z+' + 1',Q32)", "`${vo}(0${up('+')}) = `+p('a','','2 V')"]:
    shown(k, 'circuit 2')

# ── Dependent source: 12/s V at A, 1 Ω A–B, 2/s B–ground, 1 Ω B–ground, k·I into B, I = (V_A − V_B)/1


def dep(kk):
    """V_B of the dependent-source circuit with gain kk (I is the current in the first resistor)."""
    VB = sp.Symbol('VB')
    VA = 12 / s
    I = VA - VB
    return sp.simplify(sp.solve(sp.Eq((VB - VA) / 1 + VB / (2 / s) + VB / 1, kk * I), VB)[0])


VB3 = dep(2)
ok(same(VB3, 72 / (s * (s + 8))), 'dependent source: V_B = 72/[s(s + 8)]')
ok(same(VB3, 9 / s - 9 / (s + 8)), 'dependent source: 9/s − 9/(s + 8)')
vo3 = ilt(VB3)
ok(sp.simplify(vo3 - (9 - 9 * sp.exp(-8 * t))) == 0, 'dependent source: v_o = (9 − 9e^{−8t}) u(t) V')
ok(sorted(sp.roots(sp.Poly(sp.denom(sp.together(VB3)), s)).keys()) == [-8, 0], 'dependent source: poles 0 and −8')
ok(sp.limit(s * VB3, s, 0) == 9 and sp.limit(12 - s * VB3, s, 0) == 3 and 3 * 3 * 1 == 9, 'dependent source: end I = 3 A, 3I·1 Ω = 9 V')
VB0 = dep(0)
ok(same(VB0, 24 / (s * (s + 4))) and sp.limit(s * VB0, s, 0) == 6, 'without the dependent source: pole −4, 6 V')
for k in ['${I} = 12 − 9 = ', '3(3)(1) = ', '(9 − 9${i(\'e\')}${up(\'−8\'+t_)}) ${i(\'u\')}(${t_}) V', "${fr('72',", '`${fr(\'9\',z)} − ${fr(\'9\',z+\' + 8\')}`']:
    shown(k, 'dependent source')
kvals = [-1 + 0.25 * j for j in range(17)]
for kk in kvals:
    ok(same(dep(sp.nsimplify(kk)), 24 * (1 + sp.nsimplify(kk)) / (s * (s + 4 + 2 * sp.nsimplify(kk)))), 'Slide k: V_o at k = %g' % kk)

# ── Your turn 1 (CK 5): 12/s V at A, 2 Ω A–B, 4/s B–ground, 2 Ω B–C, s C–ground
n5 = nodal([1, 2, 3], [(1, 2, 2), (2, 0, 4 / s), (2, 3, 2), (3, 0, s)], {1: 12 / s}, {})
ok(same(n5[2], 24 * (s + 2) / (s * (s**2 + 4 * s + 8))), 'Your turn 1: V_B = 24(s + 2)/[s(s² + 4s + 8)]')
ok(sp.limit(s * n5[2], s, 0) == 6, 'Your turn 1: settles at 6 V')
ok(same(4 * (s + 2) * (sp.Rational(1, 2) + s / 4 + 1 / (s + 2)), 2 * (s + 2) + s * (s + 2) + 4), 'Your turn 1: × 4(s + 2)')
for k in ["[['a','first number',2],['b','middle coefficient',4],['c','last coefficient',8],['d','final value in volts',6]]", 'at the end: 12 · 2/(2 + 2) = 6 V', '2(${z} + 2) + ${z}(${z} + 2) + 4', '${VB} = 24(${z} + 2)/[${z}(${z2} + 4${z} + 8)]']:
    shown(k, 'Your turn 1')
# ── Your turn 2 (CK 6): 10/s V at A, 2/s A–B, 2 Ω B–ground (shared), s B–C, 4 Ω C–ground
m6 = sp.solve([sp.Eq(I1 * (2 / s + 2) - I2 * 2 - 10 / s, 0), sp.Eq(I2 * (2 + s + 4) - I1 * 2, 0)], [I1, I2])
ok(same(m6[I2], 10 / ((s + 2) * (s + 3))), 'Your turn 2: I2 = 10/[(s + 2)(s + 3)]')
M6 = sp.Matrix([[2 * s + 2, -2 * s], [-2, s + 6]])
ok(sp.expand(M6.det()) == 2 * s**2 + 10 * s + 12, 'Your turn 2: determinant 2s² + 10s + 12 = 2(s² + 5s + 6)')
i2 = ilt(m6[I2])
ok(sp.simplify(i2 - 10 * (sp.exp(-2 * t) - sp.exp(-3 * t))) == 0, 'Your turn 2: i2 = 10(e^{−2t} − e^{−3t}) u(t) A')
n6 = nodal([1, 2, 3], [(1, 2, 2 / s), (2, 0, 2), (2, 3, s), (3, 0, 4)], {1: 10 / s}, {})
ok(same(n6[3] / 4, m6[I2]), 'Your turn 2: node check, I2 = V_C/4')
for k in ["[['a','middle coefficient',5],['b','last coefficient',6],['c','top number',10]]", '= 2(${z2} + 5${z} + 6) = 2(${z} + 2)(${z} + 3)', '${I2} = 10/[(${z} + 2)(${z} + 3)]', "10(${i('e')}${up('−2'+t_)} − ${i('e')}${up('−3'+t_)}) ${i('u')}(${t_}) A"]:
    shown(k, 'Your turn 2')

# ── Count: which nodes are unknown, and how many mesh currents (the page's CNT table)
CNT = {1: ('kuk', 2), 2: ('usk', 2), 3: ('ku', 2), 4: ('kuus', 3)}
ok("const CNT={1:{t:'kuk',m:2" in text and "2:{t:'usk',m:2" in text and "3:{t:'ku',m:2" in text and "4:{t:'kuus',m:3" in text, 'Count table in the file')
# circuit 1: A, C at sources; B unknown; 2 windows. circuit 2: A unknown, B between R and L in series, C at the source; windows:
# 3, one fixed by the current source. dependent: A at the source, B unknown; 3 windows, one fixed by the dependent source.
# circuit 4 (CK 4): A at the 10/s source, B and C unknown, D between 2s and 3 Ω in series; 3 windows.
ok([sum(c == 'u' for c in v[0]) for v in CNT.values()] == [1, 1, 1, 2], 'Count: node voltage leaves 1, 1, 1, 2')

# ── The page's own numbers, run with node: Sources for every R and choice, Slide k, the curves
js = r'''
const fs=require('fs');const L=fs.readFileSync(process.argv[1],'utf8').split('\n');
const a=L.findIndex(l=>l.startsWith('const cl=t=>')),b=L.findIndex(l=>l.startsWith('const plot='));
const c=L.findIndex(l=>l.startsWith('const num=s0=>')),d=L.findIndex(l=>l.startsWith('mk($(\'qs\')'));
const pre="const document={};const i=s=>s,up=s=>s,dn=s=>s,fr=(a,b)=>a+'/'+b,mx=()=>'',bk=h=>h,r=h=>h,b=h=>h,z='s',z2='s2',t_='t',VA='',VB='',VC='',I1='',I2='',Vn=()=>'';";
const body=L.slice(a,b).join('\n');
eval(pre+body+';var TQ=(()=>{'+L.slice(c,d).join('\n')+';return TQ})();globalThis.R={SR,byNode,byInv,depV,inv,CV,pz,cd,TQ};');
const out={src:[],dep:[],cv:{},tq:{}};const S=[[.7,.3],[1.5,-2],[3,4],[.4,9]];
for(let R0=2;R0<=30;R0++)for(const l of ['decay','step','off'])for(const rr of ['decb','stepb','off'])for(const p of S){const A=R.byInv(R0,R.SR[l],R.SR[rr])(p),B=R.byNode(R0,R.SR[l],R.SR[rr])(p);out.src.push([R0,l,rr,p,A.i1,B.i1,A.i2,B.i2])}
for(let k=-1;k<=3.0001;k+=.25)for(const p of S)out.dep.push([k,p,R.depV(k)(p)]);
for(const q of [1,2,3,4])out.cv[q]=[.25,.5,1,2,3,5,8].filter(x=>x<=R.CV[q].T).map(x=>[x,R.inv(R.CV[q].F,x)]);
R.TQ.forEach((q,j)=>out.tq[j]=[.25,.5,1,2,3].filter(x=>x<=q.p.T).map(x=>[x,R.inv(q.p.F,x)]));
console.log(JSON.stringify(out));
'''
res = json.loads(subprocess.run(['node', '-e', js, LESSON], capture_output=True, text=True).stdout or '{}')
SRC = {'decay': 4 / (s + 2), 'step': 4 / s, 'off': 0, 'decb': 2 / (s + 1), 'stepb': 2 / s}
lam = {}
for R0, l, rr, p, ai1, bi1, ai2, bi2 in res['src']:
    key = (R0, l, rr)
    if key not in lam:
        Rs = sp.Integer(R0)
        nn = nodal([1, 2, 3], [(1, 2, 3 / s), (2, 0, Rs), (2, 3, 4 * s)], {1: SRC[l], 3: -SRC[rr]}, {})
        lam[key] = (sp.lambdify(s, (nn[1] - nn[2]) * s / 3, 'numpy'), sp.lambdify(s, (nn[2] - nn[3]) / (4 * s), 'numpy'))
    z0 = complex(p[0], p[1])
    w1, w2 = complex(lam[key][0](z0)), complex(lam[key][1](z0))
    ok(abs(w1 - complex(*ai1)) < 1e-9 * max(1, abs(w1)) and abs(w1 - complex(*bi1)) < 1e-9 * max(1, abs(w1)), 'Sources: i1 at R=%d %s %s s=%s' % (R0, l, rr, z0))
    ok(abs(w2 - complex(*ai2)) < 1e-9 * max(1, abs(w2)) and abs(w2 - complex(*bi2)) < 1e-9 * max(1, abs(w2)), 'Sources: i2 at R=%d %s %s s=%s' % (R0, l, rr, z0))
for kk, p, v in res['dep']:
    z0 = complex(p[0], p[1])
    w = complex(sp.N(dep(sp.nsimplify(round(kk * 4) / 4)).subs(s, z0)))
    ok(abs(w - complex(*v)) < 1e-9 * max(1, abs(w)), 'Slide k: page V_o at k=%g' % kk)
TIME = {'1': ilt(Io), '2': vo2, '3': ilt(4 * (4 * s + 10) / D2), '4': vo3}
for q, pts in res['cv'].items():
    f = sp.lambdify(t, TIME[q], 'math')
    for x, y in pts:
        ok(abs(f(x) - y) < 2e-4 * max(1, abs(f(x))), 'lecture curve %s at t=%g: %g vs %g' % (q, x, f(x), y))
TQT = {'0': ilt(n5[2]), '1': i2}
for q, pts in res['tq'].items():
    f = sp.lambdify(t, TQT[q], 'math')
    for x, y in pts:
        ok(abs(f(x) - y) < 2e-4 * max(1, abs(f(x))), 'Your turn curve %s at t=%g' % (q, x))
# Slide k: the page's final value 12(1 + k)/(2 + k) and pole 4 + 2k, as text
ok('F9=12*(1+k0)/(2+k0)' in text and 'po=4+2*k0' in text, 'Slide k: final value and pole formulas in the file')
for kk in kvals:
    kr = sp.nsimplify(kk)
    ok(sp.limit(s * dep(kr), s, 0) == 12 * (1 + kr) / (2 + kr), 'Slide k: final value at k = %g' % kk)

print('independent_check_c32b: %d comparisons, %d disagree' % (count, bad))
sys.exit(1 if bad else 0)
