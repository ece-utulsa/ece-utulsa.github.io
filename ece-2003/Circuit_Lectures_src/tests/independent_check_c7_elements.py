"""Independent check of C7 Resistors, Capacitors and Inductors v2.2.0 (was C6): the Your-turn problem (D1) and the signed reactances
of decision D3 (exit question 4, the worked example's capacitor), recomputed in Python. Usage:
python3 tests/independent_check_c7_elements.py. Not acceptance."""
from _yt_common import your_turn, check, report, wrong_apart

yt = your_turn('C7_Elements')[0]
f = {x['k']: x for x in yt['fields']}
C, w, I = 50e-6, 400.0, 2.0                              # F, rad/s, A peak
Zc = 1 / (1j * w * C)                                    # Ω: Z_C = 1/(jωC) = jX_C
check('Your turn X_C = Im{1/(jωC)} (Ω)', Zc.imag, f['a']['ans'], 1e-9)
check('Your turn |V| = |Z_C| |I| (V)', abs(Zc) * I, f['b']['ans'], 1e-9)
W = {w_['k'] + str(w_['val']): w_['val'] for w_ in yt['wrong']}
check('wrong X_C = +50: the size without the sign', abs(Zc.imag), W['a50'], 1e-9)
check('wrong |V| = 0.04: multiplied by ωC', I * w * C, W['b0.04'], 1e-12)
wrong_apart(yt)
check('exit 4: X_C of 100 µF at 1000 rad/s, signed (Ω)', (1 / (1j * 1000 * 100e-6)).imag, -10.0, 1e-9)
check('worked: X_C of 1/3000 F at 1000 rad/s, signed (Ω)', (1 / (1j * 1000 / 3000)).imag, -3.0, 1e-9)
check('experiment 4: X_L of 4 mH and X_C of 250 µF at 1000 rad/s cancel (Ω)', 1000 * 4e-3 + (1 / (1j * 1000 * 250e-6)).imag, 0.0, 1e-9)
report()
