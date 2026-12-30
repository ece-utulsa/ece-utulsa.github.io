"""Shared helper for the Week 2 Your-turn independent checks (v2.1.0, decision D1): read a lecture's YOUR_TURN with node
(the same object the page uses) and compare it with values recomputed here in Python. Not acceptance."""
import json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROWS = []


def your_turn(lec):
    """The lecture's YOUR_TURN list, evaluated by node from its lecture.js."""
    t = open(os.path.join(HERE, '..', lec, 'lecture.js'), encoding='utf-8').read()
    m = re.search(r'const YOUR_TURN = (\[.*?\n\}\]);', t, re.S)
    pre = ''.join(c + '\n' for c in re.findall(r'^const YT_\w+ = [^;\n]*;', t, re.M))   # the problem's own values (C7: YT_Z, CQ-C6-001)
    return json.loads(subprocess.check_output(['node', '-e', pre + 'process.stdout.write(JSON.stringify(' + m.group(1) + '))']))


def check(what, got, want, tol=1e-9):
    """Record whether got agrees with want within tol."""
    ROWS.append((what, got, want, abs(got - want) <= tol))


def report():
    """Print the table; exit 1 on any disagreement."""
    bad = 0
    for what, got, want, ok in ROWS:
        bad += not ok
        print('%s  %-66s recomputed %-12.6g page %-12.6g' % ('ok ' if ok else 'BAD', what, got, want))
    print('%d numbers, %d disagree' % (len(ROWS), bad))
    sys.exit(1 if bad else 0)


def wrong_apart(spec):
    """Each listed wrong answer lies outside the tolerance of the right one (so it can be named, never accepted)."""
    for w in spec.get('wrong', []):
        f = [x for x in spec['fields'] if x['k'] == w['k']][0]
        tol = f.get('tol', spec['tol'])
        ROWS.append(('wrong %s = %g is outside ±%g of %g' % (f['name'], w['val'], tol, f['ans']), abs(w['val'] - f['ans']), tol, abs(w['val'] - f['ans']) > tol))
