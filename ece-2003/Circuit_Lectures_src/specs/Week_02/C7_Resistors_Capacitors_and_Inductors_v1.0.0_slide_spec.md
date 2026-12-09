# C7 · Resistors, Capacitors and Inductors — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 2. Shipped file: `ece-2003/Circuit_Lectures/Week_02/C7_Resistors_Capacitors_and_Inductors_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (Doug's "Go on Week 2, C5–C7", 2026-12-09).
Sources: LN/Lumped Circuit Elements/ (Resistors, Capacitors, Inductors — PDF Spring 2026 copies for the equations — and the R, C, L summary); LN/Sources/ (Independent, Dependent); "Capacitor Simulation.html", "Inductor Simulation.html". Notation: lower case for time functions (v, i), upper case for phasors (V, I). Values are the lecture's own (C-2).

## Objectives (L-1)
1. use the element laws v = Ri, i = C dv/dt and v = L di/dt and the impedances Z_R = R, Z_C = 1/(jωC) and Z_L = jωL;
2. state the phase between v and i (in phase for R, i leads by 90° for C, v leads by 90° for L) and how |Z_C| and |Z_L| change with frequency, including DC (C open, L short);
3. tell independent sources from dependent sources (VCVS, VCCS, CCVS, CCCS), and know a dependent source cannot be turned off.

## Misconception (L-1)
A capacitor blocks current. True only at DC in steady state; at 10 kHz a 1 µF capacitor is 15.9 Ω. Confronted on slide 3.

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | Objectives, misconception; a sinusoidal source and R, C, L. | none | — |
| 2 | v and i in R, C and L | Element laws; d/dt → jω; phase: R 0°, C i leads 90°, L v leads 90°; energy ½Cv², ½Li² stored, not dissipated. | element R / C / L (R = 100 Ω, C = 2 µF, L = 20 mH), source 10 V peak, f 100 Hz–2 kHz; waveforms and phasors | Predict: switch to C → the current peaks a quarter period before the voltage. |
| 3 | Impedance against frequency | |Z_C| = 1/(ωC) falls, |Z_L| = ωL rises, Z_R flat; DC: C open, L short. | f 10 Hz–100 kHz (log, 0.1 decade steps); R = 100 Ω, C = 1 µF, L = 10 mH; log–log plot | Predict: f 1 kHz → 10 kHz: |Z_C| falls 10× (159 Ω → 15.9 Ω). |
| 4 | Independent and dependent sources | Independent: value set by the source. Dependent: a constant times a voltage or current elsewhere; zero only when its control is zero; never turned off. | v_s 0–2 V; type VCVS μ = 5 / VCCS g = 10 mS / CCVS r = 2 kΩ / CCCS β = 20; R₁ = R_L = 1 kΩ | Predict: v_s = 0 → the dependent source outputs zero. |
| 5 | Your turn: inductor current | |I| = |V|/(ωL). | element C / L (C = 1 µF, L = 10 mH), f 100 Hz–5 kHz | Your turn: 50 mH, 10 V peak, 200 Hz → 159.2 mA. |
| 6 | Exit check | One item per objective. | | see below |
| 7 | Summary | Equations with slides; next C8 (Week 3, coming). | | — |

## Your-turn values
50 mH inductor, 10 V peak at 200 Hz; peak current in mA. Answer 159.2 mA (ωL = 62.83 Ω). Listed errors: 1000 (f used for ω), 0.159 (amperes), 62.8 (that is |Z_L| in Ω), 628.3 (V·ωL).

## Exit check (L-6)
1. |Z_L| of 5 mH at 2 kHz in Ω → 62.8 Ω (error 10: f used for ω).
2. In a capacitor, the current … leads the voltage by 90° (multiple choice).
3. A dependent source whose controlling current is zero … outputs zero; it is never turned off (multiple choice).

## Model statement (caption)
Ideal linear R, C, L in sinusoidal steady state (peak phasors, cosine reference); no transients. Slides 2 and 5 draw the current to its own scale (peak in the readout) and the phasor diagram as directions only (lengths not to a common scale), both stated on screen. Slide 4 is solved by hand formulas (the circuit core has no dependent sources): v_x = v_s across R₁, i_x = v_s/R₁, v_o across R_L.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `R: 100, C: 2e-6, L: 20e-3, VM: 10, F0: 1000` | slide 2 | at 1 kHz: Z_C = −j79.6 Ω, |I| = 125.7 mA ∠90°; Z_L = j125.7 Ω, |I| = 79.6 mA ∠−90°; R: 100 mA ∠0° |
| `C3: 1e-6, L3: 10e-3` | slide 3 | at 1 kHz: |Z_C| = 159.2 Ω, |Z_L| = 62.8 Ω; at 10 kHz: 15.9 Ω, 628.3 Ω |
| `MU: 5, G_M: 10e-3, R_M: 2000, BETA: 20` | slide 4 (R₁ = R_L = 1 kΩ) | v_o = 5·v_s, 10·v_s, 2·v_s, 20·v_s |
| `answer: 159.15` | Your-turn (mA) | 10/(2π·200·0.05) |
| `value: 1000` | listed error | 10/(200·0.05) A in mA |
| `value: 628.3` | listed error | 10·2π·200·0.05 |
| `answer: 62.83` | exit 1 (Ω) | 2π·2000·0.005 |
