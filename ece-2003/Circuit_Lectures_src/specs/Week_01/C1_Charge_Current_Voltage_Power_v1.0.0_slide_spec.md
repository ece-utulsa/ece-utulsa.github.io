# C1 · Charge, Current, Voltage and Power — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 1. Shipped file: `ece-2003/Circuit_Lectures/Week_01/C1_Charge_Current_Voltage_Power_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (briefing 2026-12-09, item 4).
Source deck: course lecture deck "Charge, Current, Voltage and Power" (content only; every value below is this lecture's own, C-2).

## Objectives (L-1)
By the end of this lecture the student will be able to:
1. find a current from the charge that passes a point in a given time;
2. explain voltage as the energy each coulomb gains or loses between two points;
3. find the power and the energy an element converts from its voltage and current.

## Misconception (L-1)
A lamp "uses up" current, so less current comes out of it than goes in. Confronted on slide 4: two ammeters, either side of the lamp, read the same.

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | State objectives and the misconception; show the source-and-lamp loop used across the series. | none | — |
| 2 | Current is charge in motion | i = Δq/Δt; reference arrow versus electron drift. | sliders I 0.5–5 A, Δt 1–10 s; animated drift (pause control) | Predict: double I at fixed Δt → the charge doubles. |
| 3 | Voltage is energy per unit charge | v = dw/dq; voltage is between two points; ground is the reference node. | sliders v 1.5–12 V (step 1.5), q | Predict: 3 V → 9 V at fixed q → the energy triples (Show me sets 9 V). |
| 4 | Power: the rate energy is converted | p = v·i; current is the same into and out of the lamp. | sliders v_s, R_lamp; ammeters A1, A2 | Predict: A2 reads the same as A1. |
| 5 | Energy is power multiplied by time | w = p·t for steady power; slope of w–t is p. | sliders v, R 10–60 Ω, t 1–30 s; w–t plot | Your turn: 9 V, 0.25 A, 2 min → 270 J. |
| 6 | Exit check | Three items, one per objective. | answer boxes, Check my answers | see below |
| 7 | Summary | Equations with the slide each was shown on; next lecture C2; see also Circuits Roadmap. | links | — |

## Your-turn values
9 V source, 0.25 A, 2 minutes. Answer 270 J. Listed errors with feedback: 2.25 (power only), 4.5 (minutes not converted), 36 (v/i).

## Exit check (L-6)
1. 0.6 C passes a point in 0.2 s → 3 A.
2. 0.5 A flows into a lamp → 0.5 A flows out (multiple choice).
3. 15 V source delivers 0.4 A → 6 W.

## Model statement (caption)
Ideal source and resistive lamp, DC, solved by the circuit core (MNA). Electron drift drawn schematically, not to scale.
e = 1.602 176 634 × 10⁻¹⁹ C (exact SI). The deck's 6.25 × 10¹⁸ electrons per coulomb is shown as ≈ 6.24 × 10¹⁸ (flagged).

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `I0: 1.5` | slide 2 start current (A) | q = 6 C, 3.745 × 10¹⁹ electrons in 4 s |
| `DT0: 4` | slide 2 start window (s) | — |
| `VS0: 6` | slide 4 source (V) | i = 0.25 A, p = 1.5 W |
| `RL0: 24` | slide 4 lamp (Ω) | — |
| `answer: 270` | Your-turn energy (J) | 9 × 0.25 × 120 = 270 J |
| `value: 2.25` | listed error: p only | 9 × 0.25 |
| `value: 4.5` | listed error: minutes not converted | 9 × 0.25 × 2 |
| `value: 36` | listed error: v/i | 9 / 0.25 |
| `answer: 3` | exit 1 (A) | 0.6 / 0.2 |
| `answer: 6` | exit 3 (W) | 15 × 0.4 |
