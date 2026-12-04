#!/usr/bin/env python3
"""Developer check of the sweep output (not acceptance).
Usage: python3 -I check.py <sweep_v1.3.0.json> <sweep_v1.2.1.json>
Reference: exact rationals (Cramer's rule on 60 = A(s²+bs+c) + (Bs+C)(s+1)); β by float sqrt of the exact c − α².
Checks: no "Infinity"/"NaN"/"undefined" in page or screen-reader text in any state or stepped beat; the model limit
in exactly the 15 states b = c + 1; tape values = the reference rounded to two decimals (ties reported); f(t) path
identical to v1.2.1 in every state where either version draws it; no panel overflow."""
import json, sys, math
from fractions import Fraction as F

new, old = (json.load(open(p)) for p in sys.argv[1:3])
fails = []
ties = 0


def disp(x):
    """two decimals as the page writes them, with a true minus sign"""
    r = math.copysign(math.floor(abs(x) * 100 + 0.5), x) / 100  # halves away from zero, as the page
    s = ('%.2f' % abs(r)).rstrip('0').rstrip('.')
    return ('−' if r < 0 else '') + s


n_complex = n_real = n_sing = same_paths = 0


def ys(d):
    """y coordinates of an SVG path 'M x y L x y ...'"""
    t = d.replace('M', ' ').replace('L', ' ').split()
    return t[1::2]

for key, st in new['states'].items():
    b, c = (F(v) for v in key.split(','))
    det = 1 - b + c
    if st['bad']:
        fails.append((key, 'non-finite text'))
    if st['over']:
        fails.append((key, 'overflow', st['over']))
    if det == 0:
        n_sing += 1
        if not st['limit'] or any(v != '–' for v in st['tape'].values()):
            fails.append((key, 'singular not flagged', st['tape']))
        continue
    if st['limit']:
        fails.append((key, 'limit shown in a regular state'))
    A = F(60) / det
    Bc, Cc = -A, A * (1 - b)
    ref = {'A': A, 'B': Bc, 'C': Cc}
    disc = b * b - 4 * c
    if disc < 0:
        n_complex += 1
        al = b / 2
        be = math.sqrt(c - al * al)
        A1 = Bc
        B1 = (float(Cc) - float(A1) * float(al)) / be
        ref.update({'α': al, 'β': be, 'A₁': A1, 'B₁': B1})
    else:
        n_real += 1
        for k in ('α', 'β', 'A₁', 'B₁'):
            if st['tape'][k] != '–':
                fails.append((key, 'real-root slot not –', k))
    for k, v in ref.items():
        x = float(v)
        want = disp(x)
        if abs(abs(x * 100) % 1 - 0.5) < 1e-9:
            ties += 1
        if st['tape'][k] != want:
            fails.append((key, k, st['tape'][k], want))
    o = old['states'][key]
    # the plot is wider in v1.3.0 (x scale changes); the y coordinates of the f(t) path must be identical
    if (o['npaths'] or st['npaths']) and (ys(o['path']) != ys(st['path']) or o['npaths'] != st['npaths']):
        fails.append((key, 'f(t) path differs from v1.2.1'))
    elif o['npaths']:
        same_paths += 1

beats = new.get('singular', {})
nb = 0
for key, seq in beats.items():
    for i, bt in enumerate(seq):
        nb += 1
        if bt['bad'] or bt['over']:
            fails.append((key, 'step %d' % (i + 1), bt))
        if bt['step'] != 'step %d of 33' % (i + 1):
            fails.append((key, 'counter', bt['step']))

print('states', len(new['states']), 'complex', n_complex, 'real', n_real, 'singular', n_sing)
print('stepped states', len(beats), 'beats read', nb)
print('page errors', len(new['errors']), 'network requests', len(new['requests']))
print('v1.2.1 states with non-finite text', sum(1 for v in old['states'].values() if v['bad']))
print('rounding ties (half away from zero, checked)', ties)
print('f(t) paths with identical y coordinates to v1.2.1', same_paths)
print('FAILS', len(fails))
for f in fails[:40]:
    print(' ', f)
