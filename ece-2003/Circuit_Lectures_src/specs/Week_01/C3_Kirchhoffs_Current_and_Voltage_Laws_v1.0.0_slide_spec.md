# C3 · Kirchhoff's Current and Voltage Laws — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 1. Shipped file: `ece-2003/Circuit_Lectures/Week_01/C3_Kirchhoffs_Current_and_Voltage_Laws_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (briefing 2026-12-09, item 4).
Sign rules follow the course decks: KCL entering +, leaving −; KVL moving with the loop arrow, + met first → +.

## Objectives (L-1)
1. identify the nodes of a circuit;
2. write Kirchhoff's current law at a node and Kirchhoff's voltage law around a loop, with consistent signs;
3. solve for one unknown current or voltage, and say what a negative answer means.

## Misconception (L-1)
A negative current or voltage means the analysis has gone wrong. Confronted on slides 3–4: a negative answer only says the quantity points against its reference.

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | Objectives, misconception, the ladder circuit. | none | — |
| 2 | Nodes | A node is all the wire joining elements; one voltage per node. | click any wire or node button; v_s slider | Predict: 4 nodes (counting the reference). |
| 3 | KCL at a node | Σ i = 0 with arrows entering +, leaving −; flipping an arrow flips the sign. | sliders i₁, i₂, i₃; i₄ arrow leaving/entering | Predict: flipping i₄'s arrow changes its sign. |
| 4 | Your turn: KCL with a negative answer | Apply KCL and read a negative answer. | static problem figure | Your turn: 35 and 12 mA in, 50 mA out, i₄ leaving → −3 mA. |
| 5 | KVL around a loop | Σ v = 0 with the sign rule; reversing the loop arrow flips every term together. | v_s, R₂ sliders; loop arrow cw/ccw | Predict: v₁ stays the same. |
| 6 | Exit check | One item per objective. | | see below |
| 7 | Summary | KCL and KVL with slides; see also KCL and KVL animations; next C4. | | — |

## Your-turn values
Node with 35 mA and 12 mA entering, 50 mA leaving, i₄ arrow leaving. Answer −3 mA. Listed errors: 3 (sign dropped), 97 (all added), −97.

## Exit check (L-6)
1. A source and three resistors between the same two wires → 2 nodes (multiple choice).
2. −10 + 4.5 + v_x = 0 → v_x = 5.5 V.
3. i_x = −2 A means 2 A flows opposite to the i_x arrow (multiple choice).

## Model statement (caption)
Lumped DC circuits solved by the circuit core (MNA). Slide 2 ladder v_s = 9 V, R₁ 150 Ω, R₂ 300 Ω, R₃ 100 Ω, R₄ 200 Ω.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `VS0: 9, R1: 150, R2: 300, R3: 100, R4: 200` | slide 2 ladder | V(n2) = 4.5 V, V(n3) = 3.0 V |
| `I1: 4, I2: 1, I3: 2` | slide 3 start (A) | i₄ leaving = 3 A |
| `answer: -3` | Your-turn i₄ (mA) | 35 + 12 − 50 |
| `value: 97` | listed error | 35 + 12 + 50 |
| `KVL_R1: 150, KVL_R2: 300` | slide 5 loop (Ω) | i = 20 mA, v₁ = 3 V, v₂ = 6 V |
| `answer: 5.5` | exit 2 (V) | 10 − 4.5 |
