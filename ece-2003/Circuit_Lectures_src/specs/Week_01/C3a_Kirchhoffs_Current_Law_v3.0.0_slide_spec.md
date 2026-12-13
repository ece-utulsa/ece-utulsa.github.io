# C3a · Kirchhoff's Current Law: slide spec v3.0.0 (repo copy for lecture_check)

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.0.0_slide_spec.md` (server copy of 2026-12-13 14:57 UTC). The master governs. This repo copy holds only what the build checks read: the netlist, the key values and the `## Key numbers` table that `scripts/lecture_check.py --spec` needs. Claude Code added the Key numbers table; the master has no such section (flagged in the PR).

## Running circuit (from the master spec)

| Branch | From → to | Element | Value |
|---|---|---|---|
| EMF | 0 → n1 | battery EMF | 12 V |
| r_b | n1 → A | internal resistance | 0.1 Ω |
| alt | 0 → A | current source (alternator) | I_alt = 18 A default, 0 to 30 A |
| cable | A → B | resistance | 0.05 Ω |
| H | B → 0 | headlamps | 1.5 Ω |
| F | B → 0 | blower | 6 Ω |
| E | B → 0 | ECU | 6 Ω |

## Key values (master spec; recomputed in tests/independent_check.py and tests/c3_models_test.js)

| I_alt (A) | v_A (V) | v_B (V) | i_r (A) | i_c (A) | i_H / i_F / i_E (A) | Battery |
|---|---|---|---|---|---|---|
| 0 | 10.957 | 10.435 | +10.43 | 10.43 | 6.96 / 1.74 / 1.74 | discharging |
| 6 | 11.504 | 10.957 | +4.96 | 10.96 | 7.30 / 1.83 / 1.83 | discharging |
| 80/7 ≈ 11.43 | 12.000 | 11.429 | 0 | 11.43 | 7.62 / 1.90 / 1.90 | neither |
| 18 | 12.600 | 12.000 | −6.00 | 12.00 | 8 / 2 / 2 | charging |
| 30 | 13.696 | 13.043 | −16.96 | 13.04 | 8.70 / 2.17 / 2.17 | charging |

Your turn: alternator 25 A, loads 14 A → i_r = −11 A (charging). Exit: i_x = 7 A; 6 nodes → 5 equations; conservation of charge.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `EMF: 12` | battery EMF (V) | netlist |
| `RB: 0.1` | internal resistance (Ω) | netlist |
| `RCABLE: 0.05` | cable (Ω) | netlist |
| `RH: 1.5` | headlamps (Ω) | netlist |
| `RF: 6` | blower (Ω) | netlist |
| `RE: 6` | ECU (Ω) | netlist |
| `IALT_DEFAULT: 18` | engine running (A) | v_A = 12.6 V, i_r = −6 A, i_c = 12 A, 8/2/2 A |
| `IALT_MAX: 30` | slider maximum (A) | i_r = −16.96 A |
| `GOAL_TOL: 0.05` | goal mode window on i_r (A) | zero crossing 80/7 A |
| `YT_ALT: 25, YT_LOAD: 14` | Your turn (A) | i_r = 14 − 25 = −11 A |
| `X1: [3, 2, 4, 6]` | exit 1 (A) | i_x = 3 + 2 − 4 + 6 = 7 A |
| `X2_N: 6, X2_B: 9` | exit 2 | n − 1 = 5 |
| `SURF: { x: 364, y: 30, w: 306, h: 256 }` | slide 6 surface (px) | master: from x 364, width 306 |
