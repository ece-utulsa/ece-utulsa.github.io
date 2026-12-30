# C3b · Kirchhoff's Voltage Law (KVL): slide spec v3.6.4 (repo copy for lecture_check)

**v3.6.4 (23 Dec 2026, fix pass):** briefing `00 Team/Queue/2026-12-23_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.6.4_fixpass.md` (Doug's 13 rulings, on the gate summary `2026-12-22_Director_gate-summary_ECE2003-C3a-C3b_v3.5.1.md`). Shell 0.6.0. Everything below is v3.6.4 as built; the v3.6.4 changes are listed in the section of that name at the end.

**Design standard:** Doug's approved mockup, Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3b_KVL_v3.3.0_mockups.html` (63,840 bytes, 14 Dec 2026). Its layout, staged narration, schematic, side panels, colours, numbers and text are the specification. Where this file and the mockup differ, the mockup governs.
**Change page (v3.4.0):** Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3b_KVL_v3.4.0_approved_change_mockup.html` (35,314 bytes, SHA-256 37a581fb81f3f73043c3ffdc6f8882a4e214ede8b2d306cd365cb4d9542595f0 as recovered, approved 17 Dec 2026). Its blocks A–F change the v3.3.0 page; everything it does not show stays as v3.3.0.
**Briefings:** `00 Team/Queue/2026-12-17_ClaudeCode_briefing_ECE2003-C3b_v3.4.0.md`.
**v3.4.1 (Doug's OK, 21 Dec 2026, "Yes to both"):** the test charge's "q" is drawn in the page colour on its accent disc (readable in both views); slide 1's v_d label sits at y 174 (was 180), clear of branch d's + and − marks.
**v3.5.0 (fix pass, briefing `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.5.0_fixpass.md`, on the gate summary `2026-12-21_Director_gate-summary_ECE2003-C3a-C3b.md`):** shell 0.5.0 and circuit core 0.2.0; loops named KVL1, KVL2, KVL3 (PPR-C3B-001, layout kept, spoken "loop 1" kept); PPR-C3B-002..009; the approved rule changes (three objectives and a misconception, a Your-turn problem with Check, a checked exit ticket naming the slide, one meaning per colour with a key); Visual and Test Minors where the briefing states the behaviour.
**v3.5.1 (21 Dec 2026, with C4 v2.0.0):** links only. Under the exit ticket a Previous and Next line links back to C3a v3.5.1 and on to C4 v2.0.0, so the Week 1 lectures link in order C1 → C2 → C3a → C3b → C4. Nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3b_Kirchhoffs_Voltage_Law_v3.5.0_slide_spec.md`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page)

Header · section links (Opening, 1–4, Your turn, 5 Summary, Lab, Experiments) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on switch. One player plays at a time; Play at the last stage plays that stage; Voice off stops the clip; a clip that fails to play says so on the page. · "Before you start: predict" (three one-tap choices: along the single resistor / along the three in series / the same along both; the answer appears after any tap, names the misconception and points to slides 3 and 4) · Colour key, with the line "In the KCL lecture green and orange meant something else: a current term counted + or counted − at a node." ·
1. **Opening, Kirchhoff's second law** (3 stages): Ohm 1827, v = i R; Kirchhoff 1845 at 21, Königsberg; KCL at the nodes; KVL around the loops (the lit loop is blue). Rows neutral grey, the voltage-law row with a heavy ink edge (blue is kept for the walked loop).
2. **Slide 1, Why KVL holds** (5 stages): a closed path; v = dw/dq, green rise, orange drop; a positive test charge +q, a probe, walks clockwise, graph 0 → 9 → 2 → 5 → 0 V; one potential per node; −9 + 7 − 3 + 5 = 0. Σ in display style, with "M voltages around the loop; v_m is the m-th."; at stage 5 the law is picked out by an ink ring. Then three objectives (objective 2: write KVL around every loop with one sign convention, show on this circuit that one loop equation is the sum of the other two, and count the b − n + 1 independent loop equations) and the misconception "the voltage between two nodes depends on the path taken" (slides 3 and 4 answer it).
3. **Slide 2, The circuit** (5 stages): currents 3, 2, 1 A as grey dots; voltages 6, 6, 4, 2 V; loop 1 (KVL1), loop 2 (KVL2), outer loop (KVL3), each lit blue.
4. **Slide 3, KVL around every loop** (5 stages; loop arrows labelled KVL1 at (255, 182) above its arc, and KVL2 at (500, 194) to the right of its arc (centre (456, 188), r 16), clear of "R2 = 3 Ω"; both 17 px, the element labels' size; blue): enter at + write +v, at − write −v; a positive term is a drop, a negative one a rise; KVL1 −12 + 6 + 6 = 0; KVL2 −6 + 4 + 2 = 0, so v_R2 = 4 + 2 = 6 V (MathML); KVL3 −12 + 6 + 4 + 2 = 0; KVL1 + KVL2 = KVL3 (blue and purple), b − n + 1 = 5 − 4 + 1 = 2 (MathML); with Ohm's law, every branch current.
5. **Slide 4** (4 stages): R2 marked + at the bottom at every stage; v_R2 "?" in neutral ink until solved; v_R2 = −6 V, and in KVL1 −v_R2 = +6 V is still a drop; node voltages 12, 6, 2 V (node B's on a second line); KVL3 as node-voltage differences, with the graph.
6. **Your turn:** 18 V; R1 2, R2 5, R3 3.5, R4 1.5 Ω; v_R1 = 8 V and v_R4 = 3 V given; find v_R2 = 10 V and v_R3 = 7 V, ±0.05 V (the edge included). A figure beside the inputs shows the circuit with the new values and slide 3's marks, v_R1 and v_R4 given and v_R2, v_R3 "?". Check refuses non-numbers and clears every mark; 26 for v_R2 names "added v_R1 to the source"; 13 for v_R3 names "added instead of subtracting v_R4"; −10 and −7 point to the sign of each KVL term ("Check the sign of each term. Walking KVL1 clockwise you enter the source at its − mark (−v_s) and R1 and R2 at their + marks, so −18 + 8 + v_R2 = 0 and v_R2 = +10 V (slide 3)", likewise KVL2); every number in the feedback and solution is computed from the problem's values; Show solution; "Set it up in the lab afterwards" comes after the answer step.
7. **Slide 5, Summary and exit ticket** (5 stages): five points, each naming its slide (point 3: "with each element's own law (Ohm's law for every resistor; the source fixes its own voltage)"); four one-tap questions checked on the page, each explanation naming the slide (ruling 12 keeps the count); Q4 options "conservation of charge" / "conservation of energy" / "Ohm's law at each resistor".
8. **Lab:** sliders with units in their accessible values; node voltages rounded once to 0.01 V so every shown loop row balances; whole numbers without decimals ("6 V"), others to 2 decimals, with the line "Values are rounded to 0.01 V; each row adds exactly as shown." under the rows; a zero term is written + 0; each ✓ is written only when the row's shown terms add to zero; a slider move keeps the test charge walking and the graph drawn; KVL1/KVL2/KVL3 rows.
9. **Experiments:** four cards; Experiment 2 gives the full chain (Ohm, KVL1, KCL, KVL2, Ohm).

Colours (key on the page): green = potential rise, orange = drop, blue = the loop walked and the test charge, purple = a second loop, grey = current dots and elements off the walk, red = an error only. Checks and answers in ink. Loop bands: stroke-opacity .75 light, .55 dark (≥ 3:1 against the page in both views). The source's + and − sit 14 px left of the wire inside the source circle, clear of the dots and the test charge.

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
| `YT = { V: 18, R1: 2, R2: 5, R3: 3.5, R4: 1.5 }` | Your-turn circuit (V, Ω) | v_R1 = 8 V, v_R4 = 3 V |
| `YT_GIVEN = { 1: 8, 4: 3 }` | Your-turn givens v_R1, v_R4 (V) | 18 V → i1 = 4 A, 8 V; i3 = 2 A, 3 V |
| `YT_ANS = { 2: 10, 3: 7 }` | Your turn, KVL1 and KVL2 (V) | 18 − 8 = 10; 10 − 3 = 7 |
| `YT_TOL = 0.05` | Your-turn tolerance (V) | 0.05 |
| `3 Ω each, 3 V each` | Experiment 2 (Ω, V) | R3 + R4 = 6, equal |
| `Reset to 12 V, 2, 3, 4, 2 Ω` | lab defaults | as the running circuit |

## History source
Kirchhoff announced his circuit laws in 1845 as a student in Franz Neumann's seminar at Königsberg (MacTutor biography, University of St Andrews). Ohm: Die galvanische Kette, mathematisch bearbeitet, 1827. Same source as C3a.

## v3.6.4 (23 Dec 2026)
Fix pass, Doug's rulings 2, 6, 7, 8, 9, 12 and the Minors listed in the briefing: the key's line on the KCL lecture's colours (ruling 2); the one-tap prediction with its answer pointing to slides 3 and 4 (ruling 6); lab whole numbers bare with the rounding line (ruling 7, DEFECT-C3B-017); loop labels 17 px in code and spec, KVL2 moved clear of "R2 = 3 Ω" (ruling 8, DEFECT-C3B-016, VIS-C3B-010); DEFECT-C3B-009 passes on ink (ruling 9, no change); four exit questions kept (ruling 12); DEFECT-C3B-002, 015; PPR-C3B-010 to 015; VIS-C3B-002, 004, 013; CQ-C3B-004 (lecture parts), 009, 016. Narration: summary clip s6_3 says "each element's own law, Ohm's law for every resistor and the source's fixed voltage" (re-rendered). Shell 0.6.0 carries the shared fixes (caption sizing, tab row, failed-clip line, Your-turn edge, stale marks, symbol names, entry length, toggles in words). Links: C3a v3.6.4, C4 v2.0.11.

## v3.6.4 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.4, C3b v3.6.4, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v3.6.4 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.4, C3b v3.6.4, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v3.6.4 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.4, C3b v3.6.4, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v3.6.4 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v3.6.5
v3.6.5 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C3a v3.6.5, C4 v2.1.0. No teaching content changed; narration unchanged.


## v3.6.6
v3.6.6 — links only (round-2 fix round, part B, 30 Dec 2026): the links name C3a v3.6.6, C4 v2.1.1. No teaching content changed; narration unchanged.


## v3.6.7
v3.6.7 — links only (round-3 fix round, 30 Dec 2026): the links name C3a v3.6.7, C4 v2.1.2. No teaching content changed; narration unchanged.
