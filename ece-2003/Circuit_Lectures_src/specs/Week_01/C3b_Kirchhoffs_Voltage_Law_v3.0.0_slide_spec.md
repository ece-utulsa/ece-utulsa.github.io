# C3b · Kirchhoff's Voltage Law: slide spec v3.0.0 (repo copy for lecture_check)

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3b_Kirchhoffs_Voltage_Law_v3.0.0_slide_spec.md` (server copy of 2026-12-13 16:02 UTC). The master governs. This repo copy holds only what the build checks read. Claude Code added the `## Key numbers` table; the master has no such section (flagged in the PR).

## Models (from the master spec)

Car: the C3a netlist unchanged. At I_alt = 18 A: v_A = 12.6 V, v_B = 12.0 V, i_r = −6 A, i_c = 12 A, loads 8/2/2 A. Slide 1 loop: −12 − 0.6 + 0.6 + 12 = 0. Loops b − n + 1 = 7 − 4 + 1 = 4; blower off 6 − 4 + 1 = 3.

Quarter bridge: v_s = 10 V, R1 = R3 = R4 = 350 Ω, R2 = R(1 + GF·ε), GF = 2, ε 0 to 2000 µε.

| ε (µε) | R2 (Ω) | v_a (V) | v_o exact (mV) | v_s·GF·ε/4 (mV) |
|---|---|---|---|---|
| 0 | 350.000 | 5.000000 | 0 | 0 |
| 500 | 350.350 | 5.002499 | 2.499 | 2.5 |
| 1000 | 350.700 | 5.004995 | 4.995 | 5.0 |
| 2000 | 351.400 | 5.009980 | 9.980 | 10.0 |

R–L: v_R = 6 sin ωt, v_L = 8 cos ωt, v_s = 10 sin(ωt + 53.13°).

Your turn: blower off, 3 loops; 10 A into G = 2/3 and 1/6 S → 8 A and 2 A. Exit: 4 loops; 2.25 A and 0.75 A; 1.31 mV; conservation of energy.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `EMF: 12` | battery EMF (V) | netlist |
| `RB: 0.1` | internal resistance (Ω) | v_A = 12 − (0.1)(−6) = 12.6 V |
| `RCABLE: 0.05` | cable (Ω) | v_A = 12.0 + (0.05)(12) = 12.6 V |
| `IALT: 18` | operating point (A) | i_r = −6 A, i_c = 12 A |
| `VS: 10` | bridge excitation (V) | v_b = 5 V |
| `R: 350` | bridge arms (Ω) | R2 = 350.7 Ω at 1000 µε |
| `GF: 2` | gauge factor | v_o = 4.995 mV at 1000 µε |
| `EPS_SHOW: 1000` | slide-4 strain (µε) | v_o = 4.995 mV |
| `VR: 6` | v_R peak (V) | |6 + j8| = 10 |
| `VL: 8` | v_L peak (V) | phase 53.13° |
| `YT_IN: 10` | Your turn current into B (A) | 8 A and 2 A |
| `X1_N: 5, X1_B: 8` | exit 1 | 8 − 5 + 1 = 4 |
| `X2_I: 3, X2_R: [2, 6]` | exit 2 | 2.25 A and 0.75 A |
| `X3: { vs: 5, GF: 2.1, eps: 500e-6 }` | exit 3 | 5 × 2.1 × 500e-6 / 4 = 1.3125 mV |
| `E2_VO: 2e-3` | Experiment 2 target (V) | ε = 400.16 µε exact, 400 µε estimate |
