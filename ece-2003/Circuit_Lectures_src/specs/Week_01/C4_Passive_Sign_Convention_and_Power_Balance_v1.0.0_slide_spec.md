# C4 · The Passive Sign Convention and Power Balance — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 1. Shipped file: `ece-2003/Circuit_Lectures/Week_01/C4_Passive_Sign_Convention_and_Power_Balance_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (briefing 2026-12-09, item 4).
p is the power absorbed: p = v·i when the current arrow enters +, p = −v·i when it enters −.

## Objectives (L-1)
1. apply the passive sign convention to any element and write its power as p = v·i or p = −v·i;
2. read the sign of p: positive means the element absorbs power, negative means it delivers power;
3. check a solved circuit with the power balance: the powers absorbed by all the elements add to zero.

## Misconception (L-1)
A source always delivers power. Confronted on slides 3–4: a source whose current enters its + terminal absorbs power (a charging battery).

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | Objectives, misconception; charger and battery, both sources. | none | — |
| 2 | The passive sign convention | References first; p = ±v·i; sign of p = absorbed/delivered. | sliders v −10..10 V, i −3..3 A; arrow enters + / enters −; signed bar | Predict: reverse the arrow and the sign of i → p stays the same. |
| 3 | Power balance | Every element, sources included, on the same rule; Σp = 0. | sliders v₁ 1–12 V, v₂ 0–12 V, R 100–1000 Ω; signed bars | Predict: v₂ 12 V → 6 V (v₁ = 10 V, R = 400 Ω) → v₂ absorbs. |
| 4 | Your turn: can a source absorb power? | A charger above 12 V charges the battery (battery absorbs). | charger 10–14 V, R_int 0.5 Ω, battery 12 V | Your turn: 9 V and 6 V + to + through 50 Ω → 6 V source absorbs 0.36 W. |
| 5 | Exit check | One item per objective. | | see below |
| 6 | Summary | Equations with slides; next C5 (Week 2, coming). | | — |

## Your-turn values
9 V and 6 V sources joined + to + through 50 Ω. Answer 0.36 W absorbed by the 6 V source. Listed errors: −0.36 (sign), 0.54 (the 9 V source's power), 0.18 (resistor i²R), 0.06 (the current), 360 (milliwatts).

## Exit check (L-6)
1. v = 4 V, i = 2 A with the arrow leaving + → p = −8 W.
2. With every element on the passive sign convention, the powers add to zero (multiple choice).
3. A source can absorb power, as a charging battery does (multiple choice).

## Model statement (caption)
Ideal sources and resistors, DC, solved by the circuit core. Slide 3 bar scale set by the largest |p| on screen (disclosed in the caption). Slide 4 battery is an ideal 12 V source (no internal resistance or state of charge).

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `V0: 6, I0: 2` | slide 2 start | p = 12 W absorbed |
| `V1_0: 10, V2_0: 12, R0: 400` | slide 3 start | i = −5 mA; p₁ = +50 mW, p_R = 10 mW, p₂ = −60 mW; Σp = 0 |
| `V2_DEMO: 6` | slide 3 Show me | i = 10 mA; p₁ = −100 mW, p_R = 40 mW, p₂ = +60 mW |
| `R_INT: 0.5, V_BAT: 12` | slide 4 | at 13 V: i = 2 A, battery +24 W, charger −26 W |
| `answer: 0.36` | Your-turn (W) | i = 3/50 = 60 mA; 6 × 0.06 |
| `value: 0.54` | listed error | 9 × 0.06 |
| `value: 0.18` | listed error | 0.06² × 50 |
| `answer: -8` | exit 1 (W) | −4 × 2 |
