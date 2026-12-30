"""Independent check of C5 Complex Algebra and Phasors v2.1.0: the Your-turn problem (D1) and the new exit question 4
(PPR-C5-006), recomputed with Python's cmath. Usage: python3 tests/independent_check_c5_phasors.py. Not acceptance."""
import cmath, math
from _yt_common import your_turn, check, report, wrong_apart

pol = lambda m, d: cmath.rect(m, math.radians(d))      # m∠d° as a complex number
deg = lambda z: math.degrees(cmath.phase(z))            # angle in degrees, −180 to 180
yt = your_turn('C5_Phasors')[0]
f = {x['k']: x for x in yt['fields']}
V = pol(10, 30) + pol(10, -90)                           # v1 + v2 as phasors (V)
check('Your turn |V| = |10∠30° + 10∠−90°| (V)', abs(V), f['a']['ans'], 1e-9)
check('Your turn θ = ∠V (°)', deg(V), f['b']['ans'], 1e-9)
check('Your turn: rectangular sum real part 8.660 (V)', round(V.real, 3), 8.660, 1e-9)
check('Your turn: rectangular sum imaginary part −5 (V)', round(V.imag, 9), -5.0, 1e-9)
W = {w['k'] + str(w['val']): w['val'] for w in yt['wrong']}
check('wrong |V| = 20: peaks added 10 + 10', 10 + 10, W['a20'])
check('wrong θ = −60: angles added 30 + (−90)', 30 + -90, W['b-60'])
check('wrong θ = 150: tan⁻¹(y/x) + 180° applied with x > 0', math.degrees(math.atan(V.imag / V.real)) + 180, W['b150'], 1e-9)
wrong_apart(yt)
check('exit 4: |6∠0° + 4∠−60°| to 2 dp', round(abs(pol(6, 0) + pol(4, -60)), 2), 8.72)
report()
