# C3b · Kirchhoff's Voltage Law (KVL): slide spec v3.4.1 (repo copy for lecture_check)

**Design standard:** Doug's approved mockup, Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3b_KVL_v3.3.0_mockups.html` (63,840 bytes, 14 Dec 2026). Its layout, staged narration, schematic, side panels, colours, numbers and text are the specification. Where this file and the mockup differ, the mockup governs.
**Change page (v3.4.0):** Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3b_KVL_v3.4.0_approved_change_mockup.html` (35,314 bytes, SHA-256 37a581fb81f3f73043c3ffdc6f8882a4e214ede8b2d306cd365cb4d9542595f0 as recovered, approved 17 Dec 2026). Its blocks A–F change the v3.3.0 page; everything it does not show stays as v3.3.0.
**Briefings:** `00 Team/Queue/2026-12-17_ClaudeCode_briefing_ECE2003-C3b_v3.4.0.md`.
**v3.4.1 (Doug's OK, 21 Dec 2026, "Yes to both"):** the test charge's "q" is drawn in the page colour on its accent disc (readable in both views); slide 1's v_d label sits at y 174 (was 180), clear of branch d's + and − marks.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3b_Kirchhoffs_Voltage_Law_v3.4.1_slide_spec.md` (written by Claude Code on 2026-12-17 from the two pages; v3.4.1 on 2026-12-21). The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as the mockup)

Header ("Kirchhoff's Voltage Law (KVL)", Freeze dots, light/dark switch; tinted band, 8 px accent edge) · section links (each in its slide's colour) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on switch (on by default) · "Before you start: predict" (one path vs three resistors in series; answer: neither) ·
1. **Opening, Kirchhoff's second law** (3 stages): Ohm 1827, one loop, V = I R; Kirchhoff 1845 at 21, Königsberg; current law at the nodes (KCL: currents where branches meet); voltage law around the loops (KVL: voltages around closed paths, orange); the current law comes from conservation of charge, the voltage law from conservation of energy. The opening's source circles and boxes are filled with the page colour. Side: The two laws (1827, Ohm · 1845, current law (the KCL lecture): charge is conserved · 1845, voltage law (this lecture): energy is conserved), rows with a coloured edge and tint.
2. **Slide 1, Why KVL holds: energy is conserved around a loop** (5 stages): a loop is a closed path, no node passed twice; v = dw/dq, green rise and orange drop; a test charge q walks clockwise, the graph tracks its potential 0 → 9 → 2 → 5 → 0 V; lumped circuit, one potential per node, so no net energy; −9 + 7 − 3 + 5 = 0, at every instant; it is conservation of energy, as KCL is conservation of charge. Board last row: energy is conserved around the loop, as charge is conserved at a node (KCL). The loop's four boxes are filled. Side: How this lecture works; Derivation. Then the eight objectives.
3. **Slide 2, The circuit** (5 stages): the KCL lecture's circuit, currents 3, 2, 1 A as grey dots; Ohm's law voltages 6, 6, 4, 2 V; loop 1, loop 2, outer loop (red).
4. **Slide 3, KVL around every loop** (5 stages; clockwise loop arrows M231.0,212.0 A24,24 0 1,1 243.0,232.8 and M471.0,186.0 A17,17 0 1,1 479.5,200.7, stroke 2.8, numbered 1 at (255, 218) and 2 at (488, 192)): sign convention (enter at + → +v, at − → −v); loop 1 −12 + 6 + 6 = 0; loop 2 v_R2 = 4 + 2 = 6 V; outer −12 + 6 + 4 + 2 = 0; loop 1 + loop 2 = outer, b − n + 1 = 5 − 4 + 1 = 2.
5. **Slide 4, Negative voltages and node voltages** (4 stages): R2 marked + at the bottom, v_R2 = −6 V; node voltages 12, 6, 2 V, v_R3 = v_A − v_B = 4 V; outer loop as node-voltage differences, with the graph.
6. **Slide 5, Summary and exit ticket** (5 stages): five summary points (the second: "Why it holds: conservation of energy."); four exit questions with Answer buttons (6 V a drop; 4; the top by 4 V; conservation of energy and the lumped assumption).
7. **Lab, The same circuit, live:** source 0–24 V, R1–R4 0.5–10 Ω, Reset; flip any polarity mark; walk loop 1, loop 2, outer, reverse; trace your own loop node by node with refusals that say why; KVL around each loop, clockwise, live.
8. **Experiments** (four cards: Set up in the lab, Show result): double the source; share the right-hand path equally (R3 = R4 = 3 Ω); flip two marks (R2, R3); trace A → reference → B → A.

Colours: green = potential rise, orange = potential drop, grey dots = current, blue = the test charge. Light-view blue #1a64bd (dark #73b2f5). Element voltages in the narration are written v_{R2} (italic v, subscript R2) and spoken "v sub R two". "C3a" and "C3b" appear nowhere a student sees or hears them ("the KCL lecture", "this lecture"). Light view by default; the light/dark choice is stored in localStorage key `ece2003-theme`, shared by the ECE 2003 lectures.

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
| `−12 + 6 + 6 = 0` | loop 1 (V) | 0 |
| `−12 + 6 + 4 + 2 = 0` | outer loop (V) | 0 |
| `5 − 4 + 1 = 2` | independent loops | 2 |
| `v_{R2} = −6 volts` | slide 4, R2 marked the other way (V) | 6 − 12 = −6 |
| `node 1 is at 12 volts, node A at 6 and node B at 2` | node voltages (V) | 12, 6, 2 V |
| `12, 12, 8 and 4 V` | Experiment 1 at 24 V (V) | doubles |
| `6 − 2 − 4 = 0` | Experiment 4 (V) | 0 |
| `6 V, a drop` | exit 1 (V) | 10 + 4 − 3 − 5 = 6 |
| `9 − 6 + 1 = 4` | exit 2 | 4 |
| `The top, by 4 V` | exit 3 | −(−4) = 4 V |
| `Reset to 12 V, 2, 3, 4, 2 Ω` | lab defaults | as the running circuit |

## History source
Kirchhoff announced his circuit laws in 1845 as a student in Franz Neumann's seminar at Königsberg (MacTutor biography, University of St Andrews). Ohm: Die galvanische Kette, mathematisch bearbeitet, 1827. Same source as C3a.
