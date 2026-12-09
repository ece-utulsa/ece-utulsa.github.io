# C2 · The Lumped Circuit Model — slide spec v1.0.0

Lecture: ECE 2003 Circuit Analysis Lectures, Week 1. Shipped file: `ece-2003/Circuit_Lectures/Week_01/C2_Lumped_Circuit_Model_v1.0.0.html`.
Author: Claude Code. Standard: Interactive Lecture Standard v1.0. Spec written before the build (briefing 2026-12-09, item 4).

## Objectives (L-1)
1. decide whether a circuit may be treated as lumped by comparing its size with a tenth of the wavelength;
2. model an open circuit and a short circuit, and find the voltage and current at each;
3. treat a switch as an open circuit or a short circuit.

## Misconception (L-1)
An open circuit has no voltage across it, because no current flows through it. Confronted on slide 3: open terminals take the whole source voltage.

## Slides and teaching goals (L-3)
| # | Slide | Teaching goal | Interaction | Predict / Your turn |
|---|---|---|---|---|
| 1 | Opening | Objectives, misconception; is the C1 circuit small enough to be lumped? | none | — |
| 2 | Lumped or not? | λ = c/f; lumped while d < λ/10; DC is always lumped. | log frequency slider DC–10 GHz; size buttons 1 cm, 10 cm, 10 m, 100 km | Predict: 10 cm board, 1 MHz → 1 GHz → no longer lumped (Show me sets 10 cm, 1 GHz). |
| 3 | Open circuit and short circuit | Open: i = 0, any v. Short: v = 0, any i. | v_s slider; open / short / R_L between a and b; R = 300 Ω, R_L = 600 Ω | Predict: v_ab across the open equals v_s. |
| 4 | A switch is an open or a short | Ideal switch closed = short, open = open. | switch toggle, v_s slider | Your turn: 9 V, 450 Ω, shorted → 20 mA. |
| 5 | Exit check | One item per objective. | | see below |
| 6 | Summary | Equations with slides; next C3. | | — |

## Your-turn values
9 V source, 450 Ω, terminals shorted. Answer 20 mA. Listed errors: 0 (short taken as no current), 0.02 (answer in A), 50 (R/v), 4050 (v·R).

## Exit check (L-6)
1. An open circuit always has zero current through it (multiple choice).
2. A closed ideal switch behaves like a short circuit (multiple choice).
3. Free-space wavelength at 50 MHz → 5.996 m.

## Model statement (caption)
c = 299 792 458 m/s (free space); the d < λ/10 boundary is a rule of thumb. Ideal source, open, short and switch; DC solve by the circuit core.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `VS0: 6, R: 300, RL: 600` | slide 3–4 circuit (V, Ω, Ω) | open v_ab = 6 V; short i = 20 mA; load v_ab = 4 V |
| `answer: 20` | Your-turn current (mA) | 9 / 450 = 0.020 A |
| `value: 4050` | listed error v·R | 9 × 450 |
| `answer: 5.996` | exit 3 wavelength (m) | 299 792 458 / 50 × 10⁶ = 5.9958 m |
| `LUMPED_FRACTION` | d < λ/10 rule in the core | 0.1 |
