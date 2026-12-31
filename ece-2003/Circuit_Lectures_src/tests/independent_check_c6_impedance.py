"""Independent check of C6 Impedance and Admittance v2.2.0 (was C7): the Your-turn problem (D1), the new exit questions 3 and 4
(PPR-C6-008) and the susceptance sign the lab prints (DEFECT-C6-001: every slider setting, by hand). Usage:
python3 tests/independent_check_c6_impedance.py. Not acceptance."""
from _yt_common import your_turn, check, report, wrong_apart, ROWS

yt = your_turn('C6_Impedance')[0]
f = {x['k']: x for x in yt['fields']}
Y = 1 / 30 + 1 / 40j                                     # ℧: 30 Ω ∥ j40 Ω
check('Your turn |Z| = 1/|1/30 + 1/(j40)| (Ω)', 1 / abs(Y), f['a']['ans'], 1e-9)
check('Your turn |I| = 120 |Y| (A)', 120 * abs(Y), f['b']['ans'], 1e-9)
W = {w['k'] + str(w['val']): w['val'] for w in yt['wrong']}
check('wrong |Z| = 70: added as in series', 30 + 40, W['a70'])
check('wrong |Z| = 50: |30 + j40|', abs(30 + 40j), W['a50'], 1e-9)
check('wrong |Z| = 17.1: product over sum of sizes', round(30 * 40 / 70, 1), W['a17.1'], 1e-9)
check('wrong |I| = 7: branch peaks 120/30 + 120/40', 120 / 30 + 120 / 40, W['b7'], 1e-9)
wrong_apart(yt)
check('exit 3: G of 3 + j4 Ω (m℧)', (1 / (3 + 4j)).real * 1e3, 120.0, 1e-9)
check('exit 4: |(5 + j12) + (7 − j12)| (Ω)', abs((5 + 12j) + (7 - 12j)), 12.0, 1e-9)


def f2(x):
    """The page's two decimals: a size below 0.005 is 0.00; true minus."""
    return ('%.2f' % (0 if abs(x) < 0.005 else x)).replace('-', '−')


# DEFECT-C6-001: for every lab setting (R 0–50, X −50–50, in 1 Ω steps; series with Z2 = 0 gives every single branch,
# parallel pairs a sample), the printed sign must agree with the printed size of B in m℧: "−" exactly when f2(B) < 0.
small = 0
bad = 0
for R in range(0, 51):
    for X in range(-50, 51):
        if R == 0 and X == 0:
            continue
        B = (1 / complex(R, X)).imag * 1e3
        sign = '−' if f2(B).startswith('−') else '+'
        size = f2(abs(B))
        small += -5 < B < 0
        bad += (sign == '−') != (size != '0.00' and B < 0)
ROWS.append(('DEFECT-C6-001: single-branch settings with a sign that disagrees with the size', bad, 0, bad == 0))
ROWS.append(('DEFECT-C6-001: settings with −5 m℧ < B < 0 covered (count)', small, 1, small > 0))
report()
