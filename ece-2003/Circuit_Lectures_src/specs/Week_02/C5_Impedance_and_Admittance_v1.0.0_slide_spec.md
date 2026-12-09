# C5 · Impedance and Admittance — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 2. Shipped file: `ece-2003/Circuit_Lectures/Week_02/C5_Impedance_and_Admittance_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (Doug's "Go on Week 2, C5–C7", 2026-12-09).
Sources: LN/Impedance and Admittance/Impedance and Admittance.pptx (same text as LN/KCl and KVL/Impedance_and_Admittance.pptx); "Impedance vs Resistance Fall2026.html". Values are the lecture's own (C-2).
Order: the schedule puts impedance before phasors (C6). This lecture treats Z as a complex number and states the element impedances jωL and −j/(ωC) as results that C7 derives (flagged in the PR; order not changed).

## Objectives (L-1)
1. write an impedance as Z = R + jX and as |Z|∠θ, and tell from the sign of X whether it is inductive or capacitive;
2. find the admittance Y = 1/Z = G + jB, and know that G = 1/R only when X = 0;
3. combine two impedances in series (add the impedances) and in parallel (add the admittances).

## Misconception (L-1)
The conductance is G = 1/R. The source deck says conductance is "due to the resistor only"; for Z = R + jX, G = R/(R² + X²). Confronted on slides 3 and 5.

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | Objectives, misconception; an element box with phasors V and I. | none | — |
| 2 | Impedance: Z = R + jX | Z = V/I is a complex number (Ω); R resistance, X reactance; polar |Z|∠θ; X > 0 inductive (ωL), X < 0 capacitive (−1/(ωC)). | sliders R 0–100 Ω, X −100–100 Ω (5 Ω steps); impedance plane | Predict: from 40 + j30 Ω make X = −30 Ω → θ = −36.9°. |
| 3 | Admittance: Y = 1/Z = G + jB | G conductance, B susceptance (S); G = R/(R²+X²), B = −X/(R²+X²); |Y| = 1/|Z|, ∠Y = −θ. | same sliders; Z and Y planes | Predict: Z = 40 + j30 Ω → G is less than 1/R (16 mS, not 25 mS); Show me sets X = 0 so G = 1/R. |
| 4 | Series and parallel | Series: Z = Z₁ + Z₂. Parallel: Y = Y₁ + Y₂, Z = Z₁Z₂/(Z₁ + Z₂). An L and a C in parallel can give a larger |Z| than either. | sliders R₁ 0–100 Ω, X₁ −100–100 Ω, X₂ −100–100 Ω; series / parallel | Predict: Z₁ = j50 Ω, Z₂ = −j40 Ω in parallel → |Z| = 200 Ω, larger than both. |
| 5 | Your turn: conductance | Apply G = R/(R²+X²). | same as slide 3 (R, X sliders) | Your turn: Z = 12 + j16 Ω → G = 30 mS. |
| 6 | Exit check | One item per objective. | | see below |
| 7 | Summary | Equations with slides; next C6. | | — |

## Your-turn values
Z = 12 + j16 Ω; asked G in mS. Answer 30 mS. Listed errors: 83.3 (1/R), 62.5 (1/X), 50 (1/|Z|), −40 (that is B), 0.03 (siemens, not mS).

## Exit check (L-6)
1. Z = 6 − j8 Ω: its angle θ in degrees → −53.1° (errors 53.1, −36.9).
2. Z = 0 − j25 Ω is … capacitive (multiple choice).
3. 10 + j20 Ω and 10 − j20 Ω in series: |Z| → 20 Ω (error 44.7: magnitudes added).

## Model statement (caption)
Impedances are fixed complex numbers at one frequency (sinusoidal steady state). Arrow scales are stated in each caption: slide 2 at 1.5 px per Ω; slide 3 Z at 1 px per Ω and Y at 4 px per mS (an arrow past the plot edge is cut there and marked); slide 4 is scaled by the longest arrow on screen. A parallel pair with Z₁ + Z₂ = 0 has no finite impedance: shown as an open circuit in words, no arrow. Z = 0 has no finite admittance: shown as a short circuit in words.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `R0: 40, X0: 30` | slides 2–3 start | |Z| = 50 Ω, θ = 36.9°; Y = 16 − j12 mS, |Y| = 20 mS ∠−36.9° |
| `X_DEMO: -30` | slide 2 Show me | θ = −36.9° |
| `R1_0: 30, X1_0: 50, X2_0: -40` | slide 4 start | series 30 + j10 Ω (31.6∠18.4°); parallel 48 − j56 Ω (73.8∠−49.4°) |
| `R1_DEMO: 0` | slide 4 Show me (parallel) | Z = −j200 Ω |
| `answer: 30` | Your-turn G (mS) | 12/(12² + 16²) = 0.03 S |
| `value: 83.3` | listed error | 1/12 S |
| `value: 62.5` | listed error | 1/16 S |
| `value: -40` | listed error | B = −16/400 S |
| `answer: -53.13` | exit 1 (°) | atan2(−8, 6) |
| `answer: 20` | exit 3 (Ω) | (10 + j20) + (10 − j20) |
| `value: 44.72` | exit 3 listed error | 2·√(10² + 20²) |
