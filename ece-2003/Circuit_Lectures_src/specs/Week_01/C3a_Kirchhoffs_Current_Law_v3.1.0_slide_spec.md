# C3a · Kirchhoff's Current Law: slide spec v3.1.0 (repo copy for lecture_check)

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.1.0_slide_spec.md` (written by Claude Code on 2026-12-14). It revises v3.0.0 at the user's request of 2026-12-14 and still needs Design's and Director's review. The master governs. This repo copy holds what the build checks read. Slides 2–6, the netlist and the key values are unchanged from v3.0.0.

## What v3.1.0 changes (request of 2026-12-14)

1. **Slide 1** shows the KCL equation, says what KCL is, and says why it holds: conservation of charge, and no charge builds up at a node. It is rebuilt as four stages, one per watch cue, with the narration tied to each stage:
   - ① Current is charge in motion: charge crosses a counting plane on one branch, and i = dQ/dt = 2 A.
   - ② Five branches meet at a node; bars for Σ i_in and Σ i_out show 4.5 A and 4.5 A.
   - ③ A labelled thought experiment, slowed down: 1 A more enters than leaves, for 1 µs, giving q = 1 µC. A 1 cm junction has C = 4π ε0 r ≈ 1.11 pF, so v = q/C ≈ 0.90 MV. "Not possible": the excess is driven off and the node stays neutral.
   - ④ The currents vary in time, and the bars stay equal. Σ i_in = Σ i_out ⇔ Σ i_k = 0 appears on the stage, and the board gives the law and why it holds.
2. **Start screen.** "How this lecture works" moves to the board (side bar), with small animated demonstrations: cue chips lighting in turn, a waiting question box, and dots at 1 A and 3 A. The main panel holds the objectives, the misconception and the pre-questions.
3. **Objectives.** There are nine, at engineering-student level, each tagged with the slide that teaches it. New coverage:
   - The q = Cv argument (slide 1).
   - Counting the equations still needed: b − n + 1 = 4 from KVL (a new board line on slide 4).
   - Two new exit questions: a closed surface (i_g = 0.8 − 0.1 = 0.7 A) and the meaning of a negative current.
4. **Shell v0.3.0 (C3a only):**
   - The Start layout above.
   - The narration box shows only the current cue's text, with an "All text" button for every cue.
   - Slide 1's caption states the model: schematic, illustrative currents, a thought experiment slowed down.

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

Your turn: alternator 25 A, loads 14 A → i_r = −11 A (charging). Exit: i_x = 7 A; 6 nodes → 5 equations; conservation of charge; closed surface i_g = 0.7 A; i_y = −3 A means 3 A enters.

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
| `I_STEADY: [2, 1.5, 2, 2.5, 1]` | slide 1 stage ② currents (A) | in 4.5 = out 4.5 |
| `I_IMBAL: [2, 1.5, 1.6, 1.9, 1]` | slide 1 stage ③ thought experiment (A) | in − out = 1 A |
| `IMBAL_T: 1e-6` | thought experiment duration (s) | q = 1 µC |
| `R_SPHERE: 0.01` | junction as a 1 cm sphere (m) | C = 4π ε0 r = 1.11 pF, v = q/C = 0.90 MV |
| `X4: [0.8, 0.1]` | exit 4 (A) | i_g = 0.7 A |
