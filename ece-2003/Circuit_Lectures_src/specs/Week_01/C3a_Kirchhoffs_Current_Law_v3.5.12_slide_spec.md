# C3a · Kirchhoff's Current Law (KCL): slide spec v3.5.12 (repo copy for lecture_check)

**v3.5.12 (22 Dec 2026, links only, with the Week 2 lectures):** the links open C2 v2.0.2 and C3b v3.5.12; nothing else changed. Everything below is v3.5.1 as built.

**Design standard:** Doug's approved page, Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3a_KCL_v3.3.0_approved_mockups.html` (52,170 bytes, SHA-256 f7d191248d52453746f01392d489c2d1c60dad075ba0e12668ecfb022b6523b1, approved 15 Dec 2026). Its layout, staged narration, schematic, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs.
**Change page (v3.4.0):** Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3a_KCL_v3.4.0_approved_change_mockup.html` (30,070 bytes, SHA-256 52ab9e9ca958cf3ac51a9be84597442a6897f76a6ede4a31b4d68a0619c64a92 as recovered, approved 17 Dec 2026). Its blocks A–F change the v3.3.0 page; everything it does not show stays as v3.3.0.
**Briefings:** `00 Team/Queue/2026-12-15_ClaudeCode_briefing_ECE2003-C3a-KCL_v3.3.0.md`; `00 Team/Queue/2026-12-17_ClaudeCode_briefing_ECE2003-C3a_v3.4.0.md`.
**v3.5.0 (fix pass, briefing `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.5.0_fixpass.md`, on the gate summary `2026-12-21_Director_gate-summary_ECE2003-C3a-C3b.md`):** shell 0.5.0 and circuit core 0.2.0 (one player at a time; Play at the last stage plays it; Voice off stops the clip; a failed clip says so; the what-if follows its own player's clip); PPR-C3A-001..005 and VIS-C3A-001 with re-recorded clips s2_1, s2_4, s3_4, s4_4, s4_7, s5_3, s5_4, s6_1, s6_3; the approved rule changes (three objectives and the misconception "current is used up by each resistor", a KCL-only Your-turn problem with Check, a checked exit ticket naming the slide with a closed-surface question, lab currents rounded once so rows balance (i2 and i3 rounded, i_s = i1 shown as i2 + i3, within 0.01 A, disclosed under the rows; Experiment 2 shows 1.71 + 1.71 = 3.42 A and says so), order-of-magnitude values at one significant figure with ≈, one meaning per colour with a key). What-if cue fractions of the new s2_4 (46.3 s): ramp 0.27–0.34, "no" 0.65, collapse 0.76–0.95.
**v3.5.1 (21 Dec 2026, with C4 v2.0.0):** links only. Under the exit ticket a Previous and Next line links back to C2 v2.0.1 and on to C3b v3.5.1, so the Week 1 lectures link in order C1 → C2 → C3a → C3b → C4. Nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.5.0_slide_spec.md`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as the approved page)

Header ("Kirchhoff's Current Law (KCL)", Freeze dots, light/dark switch; tinted band, 8 px accent edge) · section links (each in its slide's colour) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on switch (on by default) · "Before you start: predict" (5 A in, 2 A out; answer: 3 A, flowing out) ·
1. **Opening, Where KCL came from** (4 stages): Ohm 1827, one loop, V = I R; networks, how does current split?; Kirchhoff 1845, a 21-year-old student of Franz Neumann at Königsberg, two network laws (current law this lecture, voltage law the next); 1847, the two laws with Ohm's law give exactly enough equations, the basis of nodal and mesh analysis. Side: How KCL arrived (1827, Ohm · The gap · 1845, Kirchhoff, age 21 · 1847). Portrait beside the schematic: Library of Congress cph.3c33715 (LCCN 2004666463), caption "Gustav Kirchhoff (1824–1887). Library of Congress photograph, public domain. No picture of him at 21 is known; this is a later portrait." 
2. **Slide 1, Why KCL holds** (6 stages): branch and node defined; green charge in on branches 1 and 2, orange out on 3 and 4, i = dq/dt; charge balance dq/dt = i1 + i2 − i3 − i4; **added stage, not on the page: the slowed "what if"** (branch 3 at 3 A, 1 A extra for 1 µs = 1 µC; junction as a sphere of radius 1 cm, an order-of-magnitude model, C = 4π ε0 (1 cm) ≈ 1.11 pF; v = q/C ≈ 0.90 MV; not possible, the charge cloud collapses); dq/dt = 0; 3 + 2 − 4 − 1 = 0, at every instant, the lumped-circuit model (no statement that KCL fails). Side: How this lecture works; Derivation (with the what-if row, dimmed after its stage). Then the eight objectives.
3. **Slide 2, The circuit** (5 stages): the circuit; four nodes; five branches (numbered); currents 3, 2, 1 A with coloured dots; KCL at node A, 3 A = 2 A + 1 A.
4. **Slide 3, KCL at every node** (7 stages): entering +, leaving −; node 1 i_s − i1 = 0; node A i1 − i2 − i3 = 0, i3 = 1 A; node B i3 − i4 = 0; reference i2 + i4 − i_s = 0; do we need all four?; add all four, 0 = 0, n − 1.
5. **Slide 4, Negative currents and closed surfaces** (4 stages): i2 drawn up, i1 + i2 − i3 = 0; i2 = −2 A; closed surface around A and B (path M330,30 H664 V178 H500 V86 H330 Z; node markers A at (420, 60), B at (560, 162)); i1 − i2 − i4 = 0, i3 cancels.
6. **Slide 5, Summary and exit ticket** (5 stages): five summary points; four exit questions with Answer buttons (7 A leaving; 5; down 1 A; conservation of charge and the lumped assumption).
7. **Lab, The same circuit, live:** source 0–24 V, R1–R4 0.5–10 Ω, Reset; flip any arrow; pick nodes inside a closed surface; KCL at every node, live (entering +).
8. **Experiments** (four cards: Set up in the lab, Show result): raise R2 to 6 Ω; make i2 equal i3 (R3 = 2 Ω, R4 = 1 Ω); flip i2 and i4; surface around A, B and the reference.

Colours: green = charge entering, orange = leaving, purple = the right-hand path (i4 purple on slide 3); node colours on slides 2–4 as the page; light-view blue #1a64bd (dark #73b2f5). Dot spacing shows current. Light view by default; the light/dark choice is stored in localStorage key `ece2003-theme`, shared with C3b.

## Running circuit

| Branch | Arrow (tail → head) | Element | Value | Current |
|---|---|---|---|---|
| s | reference → 1 | source | 12 V | 3 A |
| 1 | 1 → A | R1 | 2 Ω | 3 A |
| 2 | A → reference | R2 | 3 Ω | 2 A |
| 3 | A → B | R3 | 4 Ω | 1 A |
| 4 | B → reference | R4 | 2 Ω | 1 A |

Node voltages: node A 6 V, node B 2 V against the reference.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `R1 = 2 Ω, then R2 = 3 Ω on one side and R3 = 4 Ω above R4 = 2 Ω` | circuit, slide 2 narration (spoken: R one, 2 ohms …) | currents 3, 2, 1, 1 A |
| `3 amps through R1, 2 amps through R2 and 1 amp through R3` | currents (A) | 12 / (2 + 3 ∥ 6) = 3 A; divider 2 A, 1 A |
| `3 + 2 − 4 − 1 = 0` | slide 1 node (A) | 0 |
| `So i_{s} − i1 = 0, and i_{s} is 3 amps` | node 1 (A) | 3 |
| `With i2 at 2 amps, i3 is 1 amp` | node A (A) | 1 |
| `2 + 1 − 3 = 0` | reference node (A) | 0 |
| `4 nodes give only 3 independent equations` | n − 1 | 3 |
| `i2 = 1 − 3 = −2 amps` | slide 4, i2 drawn up (A) | −2 |
| `3 + (−2) − 1 = 0` | closed surface around A and B, i2 drawn up (A) | 0 |
| `its capacitance is about 1 picofarad` | what-if: C = 4π ε0 (1 cm), one significant figure | 1.113 pF ≈ 1 pF |
| `So v = q/C is about 1 megavolt` | what-if: v = q/C, 1 µC, one significant figure | 0.899 MV ≈ 1 MV |
| `= 2.4 − 1.2 = 1.2 A` | Experiment 1, R2 = 6 Ω (A) | i1 = 12 / (2 + 3) = 2.4; i2 = 1.2 |
| `YT_TOL = 0.01` | Your-turn tolerance (A) | 0.01 |
| `= 1.71 A` | Experiment 2, R3 + R4 = 3 Ω (A) | 1.714 |
| `7 A, leaving` | exit 1 (A) | 3 + 2 + 6 − 4 = 7 |
| `Reset to 12 V, 2, 3, 4, 2 Ω` | lab defaults | as the running circuit |

## History source
Kirchhoff announced his circuit laws in 1845 as a student in Franz Neumann's seminar at Königsberg (MacTutor biography, University of St Andrews). Ohm: Die galvanische Kette, mathematisch bearbeitet, 1827. As cited on the approved page. The 1847 result and the plate-current study are as written on the approved change page (17 Dec 2026). Portrait: Library of Congress Prints and Photographs, "Gustav Robert Kirchhoff / originalaufnahme der photographischen gesellschaft", from Das neunzehnte Jahrhundert in Bildnissen (K. Werckmeister, ed., Berlin 1899, vol. III, no. 314); LoC rights advisory: "No known restrictions on publication in the U.S.".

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
