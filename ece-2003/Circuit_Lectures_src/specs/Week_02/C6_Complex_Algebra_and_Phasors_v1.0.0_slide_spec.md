# C6 · Complex Algebra and Phasors — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 2. Shipped file: `ece-2003/Circuit_Lectures/Week_02/C6_Complex_Algebra_and_Phasors_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (Doug's "Go on Week 2, C5–C7", 2026-12-09).
Sources: LN/Complex Algebra/Complex Algebra and Phasors.pptx; LN/Impedance and Admittance/The Phasor.pptx; "Phasors and Impedance Fall2026.html". House notation from the decks and the Fall 2026 Quiz 1 solution: j, angles in degrees, one decimal, cosine reference, peak phasors. None of the quiz values are used (C-2).

## Objectives (L-1)
1. convert a complex number between rectangular form a + jb and polar form r∠θ, putting θ in the right quadrant, and add, multiply and divide complex numbers;
2. write a sinusoid v(t) = Vm cos(ωt + θ) as the phasor V = Vm∠θ and back, using sin x = cos(x − 90°);
3. add sinusoids of the same frequency by adding their phasors.

## Misconception (L-1)
Two sinusoids add by adding their amplitudes. Confronted on slides 5 and 6: 6∠0° + 6∠120° = 6∠60° (peak 6 V, not 12 V).

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | Objectives, misconception; a rotating phasor. | none | — |
| 2 | Rectangular and polar form | r = √(a² + b²), θ from the quadrant (not the calculator's atan(b/a) alone); a = r cos θ, b = r sin θ. | sliders a, b −10–10 (0.5 steps); complex plane | Predict: 3 + j4 → −3 + j4: θ = 126.9° (not −53.1°). |
| 3 | Add, multiply, divide | Add in rectangular form; multiply and divide in polar form (magnitudes multiply or divide, angles add or subtract); ×j rotates by 90°. | sliders |A| 0–5, ∠A, |B| 0–5, ∠B (15° steps); operation A + B / A × B / A ÷ B | Predict: A × (1∠90°) → same magnitude, rotated 90°. |
| 4 | The phasor | v(t) = Re{V e^{jωt}}: the arrow V e^{jωt} turns at ω; its projection on the real axis is v(t). The phasor keeps Vm and θ and drops ω. | sliders Vm 1–10 V, θ −180–180° (15° steps); rotating arrow with motion pause | Predict: θ = −90° → v(t) = Vm sin ωt. |
| 5 | Adding sinusoids | Same ω: add the phasors (tip to tail); the peak of the sum is |V₁ + V₂|, not V₁ + V₂ in general. | sliders V₁ 0–10 V, V₂ 0–10 V, θ₂ −180–180°; phasor sum and waveforms | Predict: 6 cos ωt + 6 cos(ωt + 120°) → peak 6 V. |
| 6 | Your turn: add two sinusoids | Convert sin to cos, then add phasors. | same as slide 5 | Your turn: 8 cos ωt + 6 sin ωt → peak 10 V. |
| 7 | Exit check | One item per objective. | | see below |
| 8 | Summary | Equations with slides; next C7. | | — |

## Your-turn values
v₁ = 8 cos ωt V, v₂ = 6 sin ωt V; peak of v₁ + v₂ in V. Answer 10 V (8∠0° + 6∠−90° = 10∠−36.9° V). Listed errors: 14 (amplitudes added), 2 (amplitudes subtracted).

## Exit check (L-6)
1. The angle of −4 + j3 in degrees → 143.1° (errors −36.9: calculator atan without the quadrant; 36.9).
2. v(t) = 5 sin(ωt + 30°) V as a cosine-reference phasor → 5∠−60° V (multiple choice).
3. Peak of 5 cos ωt + 5 cos(ωt − 60°) V → 8.66 V (error 10: amplitudes added).

## Model statement (caption)
Sinusoidal steady state at one frequency; peak-value phasors on the cosine reference. Slide 4 turns the arrow at a slowed display rate (one turn in 4 s) — the real ω is far faster; marked on screen. Scales are stated on screen: slide 2 at 15 px per unit, slide 4 at 9 px per volt, slide 5 at 7 px per volt (phasors and waveforms alike); slide 3 is scaled by the longest arrow, with the scale shown at the bottom right.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `A0: 3, B0: 4` | slide 2 start | 5∠53.1° |
| `A_DEMO: -3` | slide 2 Show me | 5∠126.9° |
| `MA0: 4, PA0: 30, MB0: 2, PB0: 45` | slide 3 start | A = 3.5 + j2.0; A + B = 4.9 + j3.4; A × B = 8∠75°; A ÷ B = 2∠−15° |
| `V2_DEMO: 6, P2_DEMO: 120` | slide 5 Show me (V₁ = 6 V) | 6∠0° + 6∠120° = 6∠60° |
| `answer: 10` | Your-turn peak (V) | |8 − j6| |
| `value: 14` | listed error | 8 + 6 |
| `answer: 143.13` | exit 1 (°) | atan2(3, −4) |
| `answer: 8.66` | exit 3 (V) | |5 + 5∠−60°| = 5√3 |
