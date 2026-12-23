# C3b · Kirchhoff's Voltage Law (KVL): slide spec v3.5.12 (repo copy for lecture_check)

**v3.5.12 (22 Dec 2026, links only, with the Week 2 lectures):** the links open C3a v3.5.12 and C4 v2.0.1; nothing else changed. Everything below is v3.5.1 as built.

**Design standard:** Doug's approved mockup, Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3b_KVL_v3.3.0_mockups.html` (63,840 bytes, 14 Dec 2026). Its layout, staged narration, schematic, side panels, colours, numbers and text are the specification. Where this file and the mockup differ, the mockup governs.
**Change page (v3.4.0):** Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3b_KVL_v3.4.0_approved_change_mockup.html` (35,314 bytes, SHA-256 37a581fb81f3f73043c3ffdc6f8882a4e214ede8b2d306cd365cb4d9542595f0 as recovered, approved 17 Dec 2026). Its blocks A–F change the v3.3.0 page; everything it does not show stays as v3.3.0.
**Briefings:** `00 Team/Queue/2026-12-17_ClaudeCode_briefing_ECE2003-C3b_v3.4.0.md`.
**v3.4.1 (Doug's OK, 21 Dec 2026, "Yes to both"):** the test charge's "q" is drawn in the page colour on its accent disc (readable in both views); slide 1's v_d label sits at y 174 (was 180), clear of branch d's + and − marks.
**v3.5.0 (fix pass, briefing `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.5.0_fixpass.md`, on the gate summary `2026-12-21_Director_gate-summary_ECE2003-C3a-C3b.md`):** shell 0.5.0 and circuit core 0.2.0; loops named KVL1, KVL2, KVL3 (PPR-C3B-001, layout kept, spoken "loop 1" kept); PPR-C3B-002..009; the approved rule changes (three objectives and a misconception, a Your-turn problem with Check, a checked exit ticket naming the slide, one meaning per colour with a key); Visual and Test Minors where the briefing states the behaviour.
**v3.5.1 (21 Dec 2026, with C4 v2.0.0):** links only. Under the exit ticket a Previous and Next line links back to C3a v3.5.1 and on to C4 v2.0.0, so the Week 1 lectures link in order C1 → C2 → C3a → C3b → C4. Nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3b_Kirchhoffs_Voltage_Law_v3.5.0_slide_spec.md`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page)

Header · section links (Opening, 1–4, Your turn, 5 Summary, Lab, Experiments) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on switch. One player plays at a time; Play at the last stage plays that stage; Voice off stops the clip; a clip that fails to play says so on the page. · "Before you start: predict" · Colour key ·
1. **Opening, Kirchhoff's second law** (3 stages): Ohm 1827, v = i R; Kirchhoff 1845 at 21, Königsberg; KCL at the nodes; KVL around the loops (the lit loop is blue). Rows neutral grey, the voltage-law row blue.
2. **Slide 1, Why KVL holds** (5 stages): a closed path; v = dw/dq, green rise, orange drop; a positive test charge +q, a probe, walks clockwise, graph 0 → 9 → 2 → 5 → 0 V; one potential per node; −9 + 7 − 3 + 5 = 0. Σ in display style, with "M voltages around the loop; v_m is the m-th." Then three objectives and the misconception "the voltage between two nodes depends on the path taken".
3. **Slide 2, The circuit** (5 stages): currents 3, 2, 1 A as grey dots; voltages 6, 6, 4, 2 V; loop 1 (KVL1), loop 2 (KVL2), outer loop (KVL3), each lit blue.
4. **Slide 3, KVL around every loop** (5 stages; loop arrows labelled KVL1 at (255, 182) and KVL2 at (488, 169), 15 px, blue): enter at + write +v, at − write −v; a positive term is a drop, a negative one a rise; KVL1 −12 + 6 + 6 = 0; KVL2 −6 + 4 + 2 = 0; KVL3 −12 + 6 + 4 + 2 = 0; KVL1 + KVL2 = KVL3 (blue and purple), b − n + 1 = 2; with Ohm's law, every branch current.
5. **Slide 4** (4 stages): R2 marked + at the bottom at every stage; v_R2 "?" in neutral ink until solved; v_R2 = −6 V, and in KVL1 −v_R2 = +6 V is still a drop; node voltages 12, 6, 2 V (node B's on a second line); KVL3 as node-voltage differences, with the graph.
6. **Your turn:** 18 V; R1 2, R2 5, R3 3.5, R4 1.5 Ω; v_R1 = 8 V and v_R4 = 3 V given; find v_R2 = 10 V and v_R3 = 7 V, ±0.05 V. Check refuses non-numbers; 26 for v_R2 names "added v_R1 to the source"; 13 for v_R3 names "added instead of subtracting v_R4"; sign errors named; Show solution; Set it up in the lab.
7. **Slide 5, Summary and exit ticket** (5 stages): five points, each naming its slide; four one-tap questions checked on the page, each explanation naming the slide.
8. **Lab:** sliders with units in their accessible values; node voltages rounded once to 0.01 V so every shown loop row balances; a zero term is written + 0; a slider move keeps the test charge walking and the graph drawn; KVL1/KVL2/KVL3 rows.
9. **Experiments:** four cards; Experiment 2 gives the full chain (Ohm, KVL1, KCL, KVL2, Ohm).

Colours (key on the page): green = potential rise, orange = drop, blue = the loop walked and the test charge, purple = a second loop, grey = current dots and elements off the walk, red = an error only. Checks and answers in ink.

## Running circuit (the KCL lecture's circuit)


| Branch | Ends | Element | Value | Current | Voltage (+ mark as drawn) |
|---|---|---|---|---|---|
| s | reference → 1 | source v_s | 12 V | 3 A | 12 V |
| 1 | 1 → A | R1 | 2 Ω | 3 A | 6 V |
| 2 | A → reference | R2 | 3 Ω | 2 A | 6 V |
| 3 | A → B | R3 | 4 Ω | 1 A | 4 V |
| 4 | B → reference | R4 | 2 Ω | 1 A | 2 V |

Node voltages: v_1 = 12 V, v_A = 6 V, v_B = 2 V, reference 0 V.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `R1 = 2 Ω, R2 = 3 Ω, and R3 = 4 Ω above R4 = 2 Ω` | circuit, slide 2 narration | currents 3, 2, 1, 1 A |
| `3 amps through R1, 2 through R2, and 1 through R3 and R4` | currents from the KCL lecture (A) | 12 / (2 + 3 ∥ 6) = 3 A; divider 2 A, 1 A |
| `R1 has 3 times 2, which is 6 volts` | Ohm's law voltages (V) | 6, 6, 4, 2 V |
| `climbs 9 volts through a, falls 7 through b, climbs 3 through c and falls 5 through d` | slide 1 loop (V) | levels 0, 9, 2, 5, 0 V |
| `So minus 12 plus 6 plus 6 equals 0` | KVL1 (V) | 0 |
| `minus 12 plus 6 plus 4 plus 2 equals 0` | KVL3 (V) | 0 |
| `5 − 4 + 1 = 2` | independent loops | 2 |
| `v_{R2} = −6 volts` | slide 4, R2 marked the other way (V) | 6 − 12 = −6 |
| `node 1 is at 12 volts, node A at 6 and node B at 2` | node voltages (V) | 12, 6, 2 V |
| `12, 12, 8 and 4 V` | Experiment 1 at 24 V (V) | doubles |
| `6 − 2 − 4 = 0` | Experiment 4 (V) | 0 |
| `a drop of 6 V` | exit 1 (V) | 10 + 4 − 3 − 5 = 6 |
| `9 − 6 + 1 = 4` | exit 2 | 4 |
| `the top is 4 V higher` | exit 3 | −(−4) = 4 V |
| `= 18 − 8 = 10 V.` | Your turn, KVL1 (V) | 18 − 8 = 10 |
| `= 10 − 3 = 7 V.` | Your turn, KVL2 (V) | 10 − 3 = 7 |
| `YT_TOL = 0.05` | Your-turn tolerance (V) | 0.05 |
| `3 Ω each, 3 V each` | Experiment 2 (Ω, V) | R3 + R4 = 6, equal |
| `Reset to 12 V, 2, 3, 4, 2 Ω` | lab defaults | as the running circuit |

## History source
Kirchhoff announced his circuit laws in 1845 as a student in Franz Neumann's seminar at Königsberg (MacTutor biography, University of St Andrews). Ohm: Die galvanische Kette, mathematisch bearbeitet, 1827. Same source as C3a.

## v3.5.12 (22 Dec 2026)
Links only, with the Week 2 order C5 Phasors, C6 Impedance and Admittance, C7 Resistors, Capacitors and Inductors: Previous/Next links point at the current files. No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (22 Dec 2026, with C5 Phasors v2.0.2, C6 Impedance v2.0.2 and C7 R, L and C v2.0.1): the summary's Previous/Next links point at the current files (C1 v2.0.5, C2 v2.0.4, C3a v3.5.12, C3b v3.5.12, C4 v2.0.3). No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (22 Dec 2026, with C7 R, L and C v2.0.2 linking on to the new Week 3 lecture C8 Circuit Elements in Series v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.6, C2 v2.0.5, C3a v3.5.12, C3b v3.5.12, C4 v2.0.4, C5 v2.0.3, C6 v2.0.3, C7 v2.0.2). No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (22 Dec 2026, with C8 Circuit Elements in Series v2.0.1 linking on to the new lecture C9 Circuit Elements in Parallel v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.7, C2 v2.0.6, C3a v3.5.12, C3b v3.5.12, C4 v2.0.5, C5 v2.0.4, C6 v2.0.4, C7 v2.0.3, C8 v2.0.1). No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.8, C2 v2.0.7, C3a v3.5.12, C3b v3.5.12, C4 v2.0.6, C5 v2.0.5, C6 v2.0.5, C7 v2.0.4, C8 v2.0.2, C9 v2.0.1). No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.9, C2 v2.0.8, C3a v3.5.12, C3b v3.5.12, C4 v2.0.7, C5 v2.0.6, C6 v2.0.6, C7 v2.0.5, C8 v2.0.3, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.10, C2 v2.0.9, C3a v3.5.12, C3b v3.5.12, C4 v2.0.8, C5 v2.0.7, C6 v2.0.7, C7 v2.0.6, C8 v2.0.4, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v3.5.12 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.11, C2 v2.0.10, C3a v3.5.12, C3b v3.5.12, C4 v2.0.9, C5 v2.0.8, C6 v2.0.8, C7 v2.0.7, C8 v2.0.5, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v3.5.12 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.11, C3a v3.5.12, C3b v3.5.12, C4 v2.0.10, C5 v2.0.9, C6 v2.0.9, C7 v2.0.8, C8 v2.0.6, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v3.5.12 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.13, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.10, C6 v2.0.10, C7 v2.0.9, C8 v2.0.7, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.
