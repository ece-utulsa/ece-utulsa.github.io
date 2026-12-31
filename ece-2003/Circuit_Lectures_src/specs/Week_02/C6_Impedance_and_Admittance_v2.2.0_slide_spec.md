# C6 · Impedance and Admittance: slide spec v2.2.0 (repo copy for lecture_check; C6 until the D2 renumber of 29 Dec 2026, C7 from then until the Week 2 order of 31 Dec 2026)

**Design standard:** the page "Impedance and Admittance: slide mockups" (scratch copy imped_art.html, 89,574 bytes, SHA-256 56b003bedceaf83efc4abfa481a28e22c3b786e8eaff98a1b5c8e5893a594c18, 22 Dec 2026). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C4 v2.0.15 (shell v05, header, player, theme, colours). Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker and the browser speech code, the font link, and the leftover current dots.
**Briefing:** the parent session's build briefing for Week 2 C6 v2.0.15 (22 Dec 2026). Week 2 lecture; source folder `C6_Impedance/`, built file `Circuit_Lectures/Week_02/C6_Impedance_and_Admittance_v2.0.15.html`.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 02/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Impedance and Admittance", no "C6"; Model and assumptions, Freeze motion, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (Z₃ = 4 + j3 Ω: is G = 1/R = 250 m℧? answer: no, 160 m℧) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage (some leave again); the current row is ringed.

1. **Opening, From resistance to impedance** (4 stages): from resistance to impedance; Z = V/I as a complex number; Y = 1/Z; Z = R + jX on the plane.
2. **Slide 1, Impedance: Z = V/I = R + jX** (6 stages): Z₃ = 4 + j3 Ω on the R–X plane; R, X, |Z|∠θ; sliders R 0–6 Ω and X −6 to 6 Ω (free at stage 6, reset to 4 and 3 before); readouts Z, polar, kind (inductive, capacitive, resistive) and I at 15∠0° V. The θ arc is hidden at X = 0.
3. **Slide 2, Admittance: Y = 1/Z = G + jB** (6 stages): Y = G + jB; conjugate over |Z|²; Y₃ = 0.16 − j0.12 ℧ = 0.2∠−36.87° S; G = 160 m℧, not 1/R = 250 m℧; Y₂ = 1/R₂ = 333 m℧.
4. **Slide 3, Series and parallel: reduce the lecture circuit** (6 stages): series impedances add; parallel admittances add; Y_A = 0.493 − j0.12 ℧, Z_A = 1.914 + j0.466 Ω; add R₁: Z_in = 3.914 + j0.466 = 3.94∠6.78° Ω; I₁ = 7.40 − j1.80 = 7.62∠−13.67° A; V_s = 30.0∠−6.89° V; the DC input is 3.71 Ω.
5. **Slide 4, Impedance changes with frequency** (6 stages): coil branch Z₃(ω) = 4 + jωL with node A held at 15 V; ω = 1000 rad/s (stage 1), DC (stage 2, 3.75 A), 1000 again (stage 3); ω swept 100 to 3000 rad/s (stage 4) with the capacitor branch 4 − j/(ωC) added (stage 5, C = 333.3 µF shown as 333 µF); at 1000 rad/s both carry 3 A, 73.7° apart; as ω → ∞ the capacitor's current rises to 3.75 A; stage 6 swings ω between 400 and 1600 rad/s. Arrows longer than 7 Ω stop at the plot edge with a note. Freeze dots stops the sweep.
6. **Slide 5, Worked example: a coil and a capacitor cancel** (6 stages): Z₁ = 12 + j16 = 20∠53.13° Ω; Y₁ = 30 − j40 m℧; Y₂ = +j40 m℧; Y = 30 m℧, Z = 33.3 Ω; at 100∠0° V: I₁ = 5∠−53.13° A, I₂ = 4∠90° A, I = 3∠0° A (KCL, peaks do not add).
7. **Summary and exit ticket** (no player): five points (visible), key-equations table, previous link to the R, L and C lecture v1.0.0; "End of Week 2. Week 3 uses these tools on whole circuits." (no next link); four questions with Check, 2 % tolerance, true minus accepted (−53.13°; 100 m℧; 30 m℧; 20 Ω).
8. **Lab, Impedance builder:** Series or Parallel; R₁ 0–50, X₁ −50 to 50, R₂ 0–50, X₂ −50 to 50 Ω (start Parallel, 12, 16, 0, −25); Z plane (Z₁, Z₂, Z) and Y plane (Y₁, Y₂, Y), each plane rescales to fit, labelled arrows; live line; shorts and opens said in words.
9. **Four experiments to hand in:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C6-worksheet`); Export writes C6_worksheet.txt.

Narration: the page's script lines word for word, en-GB-RyanNeural, one clip per stage (34). Spoken forms: R₁, R₂, R₃, Z₁, Z₂, Z₃, I₁ read "R one" and so on; "−" read "minus".

## Running circuit

| Quantity | Value |
|---|---|
| R₁, R₂, R₃ | 2, 3, 4 Ω |
| coil | 3 mH, ω = 1000 rad/s, jωL = j3 Ω |
| node A | 15∠0° V |
| Z₃, I₃ | 4 + j3 = 5∠36.87° Ω; 3∠−36.87° A |
| Y₃ | 0.16 − j0.12 ℧ = 0.2∠−36.87° ℧ |
| Y_A, Z_A | 0.493 − j0.12 ℧; 1.914 + j0.466 Ω |
| Z_in | 3.914 + j0.466 = 3.94∠6.78° Ω (DC: 3.71 Ω) |
| I₁, V_s | 7.40 − j1.80 = 7.62∠−13.67° A; 30.0∠−6.89° V |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `5∠36.87° Ω` | slide 1: Z₃ | abs(4 + j3), atan(3/4) |
| `3∠−36.87° A` | slide 1: I₃ at 15 V | 15/Z₃ |
| `0.16 − j0.12 ℧` | slide 2: Y₃ | conj(Z₃)/25 |
| `0.2∠−36.87°` | slide 2: Y₃ polar | 1/5, −θ |
| `160 m℧` | slide 2: G₃ | 4/25 |
| `1/(4 Ω) = 250 m℧` | slide 2: the 1/R trap (item 18) | 1/4 |
| `333 m℧` | slide 2: Y₂ | 1/3 |
| `0.493 − j0.12` | slide 3: Y_A | 1/3 + Y₃ |
| `1.914 + j0.466` | slide 3: Z_A | Z₂Z₃/(Z₂ + Z₃) |
| `3.914 + j0.466` | slide 3: Z_in | 2 + Z_A |
| `3.94∠6.78°` | slide 3: Z_in polar | abs(Z_in), ∠Z_in |
| `7.40 − j1.80` | slide 3: I₁ | 15 Y_A |
| `7.62∠−13.67°` | slide 3: I₁ polar | abs(I₁), ∠I₁ |
| `30.0∠−6.89°` | slide 3: V_s | Z_in I₁ |
| `3.71 Ω` | slide 3: DC input | 2 + 3∥4 |
| `3.75 A` | slide 4: DC and ω → ∞ | 15/4 |
| `73.7°` | slide 4: angle between the currents at 1000 rad/s | ∠(15/Z_C) − ∠(15/Z₃) |
| `333 µF` | slide 4: C shown (333.3 µF) | constant C_S4 |
| `20∠53.13° Ω` | worked: Z₁ | abs(12 + j16) |
| `30 − j40 m℧` | worked: Y₁ | conj(Z₁)/400 |
| `+j40 m℧` | worked: Y₂ | 1/(−j25) |
| `33.3 Ω` | worked: Z | 1/0.03 |
| `5∠−53.13° A` | worked: I₁ | 100/Z₁ |
| `4∠90° A` | worked: I₂ | 100/(−j25) |
| `3∠0° A` | worked: I | 100 Y |
| `data-ans="-53.13"` | exit 1 | ∠(6 − j8) |
| `data-ans="100"` | exit 2 | 1/10 ℧ |
| `data-ans="120"` | exit 3 (v2.1.0, PPR-C6-008) | Re 1/(3 + j4), m℧ |
| `data-ans="12"` | exit 4 (v2.1.0, PPR-C6-008) | (5 + j12) + (7 − j12) |
| `G = 16 m℧, not 25 m℧` | experiment 1 | Re 1/(40 + j30); 1/40 |
| `200 Ω, larger than either branch` | experiment 2 | abs(j50 ∥ −j40) |
| `ece2003-C6-worksheet` | worksheet key (Week 2 order, 31 Dec 2026; as v2.0.x) | |

| `angle undefined` | Z = 0 (item 18) | |
| `const YT_Z = { R: 30, X: 40, V: 120 }` | Your turn (D1): "A 30 Ω resistor and a coil of reactance X = 40 Ω are in parallel across a source of 120∠0° V", its text, hints and messages written from YT_Z (CQ-C6-001) | tests/independent_check_c7_impedance.py: size of Z = 24 Ω, peak I = 5 A |
| `What we determined` | summary list (item 15) | |

## v2.1.0 (29 Dec 2026) — Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. In C5, also show in two short steps why d/dt becomes jω." Gate summary: Dropbox 00 Team/Queue, Director gate summary 2026-12-29 (decisions D1 to D7 approved).

Changes by ID:
- D2 renumber: this lecture becomes C7 (folder C7_Impedance, file Week_02/C7_Impedance_and_Admittance_v2.1.2.html), after the R, L and C lecture; worksheet key ece2003-C7-worksheet with the one-time move of v2.0.x records (see C6). Links: Previous C6 v2.1.0; Next Week 3 C8 Circuit Elements in Series v2.1.0. Voice kept en-GB-RyanNeural (lecture standard rev 36).
- DEFECT-C6-001 (Critical): the lab's susceptance sign is taken from the printed value, so −5 m℧ < B < 0 no longer prints "+ −"; swept in the page test (about 700 settings) and in tests/independent_check_c7_impedance.py (every 1 Ω setting).
- DEFECT-C6-004: this spec copy brought up to date (Structure 3 and 7 as built).
- D3: X = −1/(ωC) in the summary. D4: slide 3 I₁ red, V_s blue; worked example admittance arrows Y₁ green, Y₂ orange, Y ink, currents red; keys.
- D4 on slides 1, 2, 4 and the lab (integration): Z and Y in the ink, Z solid and Y dashed; R and X projections, the L, C and R points and a second element grey; θ, the polar form and the lab's combination orange; slide 4's |I₃| red (solid with the coil, dashed with the capacitor); the capacitor not red; keys and the lab note updated.
- Item 18: key equations one per line (Y = 1/Z added); Z = 0 shows "angle undefined" on slide 1 and in the lab; "1/(4 Ω) = 250 m℧"; slide 3 Z_A = Z₂Z₃/(Z₂ + Z₃) with Z₂ = R₂ = 3 Ω (clip s4_3).
- PPR-C6-005: slide 4's last stage holds ω at 1000 rad/s (no swing). PPR-C6-008: exit 3 is G of 3 + j4 Ω (120 m℧), exit 4 is |(5 + j12) + (7 − j12)| (12 Ω). CQ-C6-001: exit and experiment values as named constants checked by checkModel.
- Lab planes name their axes (R, Ω / jX; G / jB). "Freeze dots" renamed "Freeze motion".
- D1: Your turn (30 Ω ∥ j40 Ω at 120∠0° V; |Z| = 24 Ω, |I| = 5 A). Item 15: "What we determined".
- Version stamp v2.1.0 in four places; meta released 2026-12-29.

## v2.0.15 (22 Dec 2026)
Renumbered and relinked only, to Doug's Week 2 order (C5 Phasors, C6 Impedance and Admittance, C7 Resistors, Capacitors and Inductors): file C6_Impedance_and_Admittance_v2.0.15.html (was C7_Impedance_and_Admittance_v2.1.2.html); summary Previous: C5_Complex_Algebra_and_Phasors_v2.1.2.html, Next: C7_Resistors_Capacitors_and_Inductors_v2.0.14.html; worksheet key ece2003-C6-worksheet, export C6_worksheet.txt. Narration: spoken-only respellings "V A" → "V sub A", "Y A" → "Y sub A"; clip s4_5 re-recorded. Phase stated for the current: slide 1 panel and summary "θ is how far I lags V"; slide 1 readout "inductive: I lags V"; slide 1 narration "theta is how far the current lags the voltage" (clip s2_4 re-recorded).

## v2.0.15 (22 Dec 2026)
wording to the Week 2 order (22 Dec 2026, Doug: "Fix wording and waves"): the model text says the coil itself is the subject of the R, L and C lecture, next (it read "(the R, L and C lecture)" as if already given), and slide 1's narration says "Take R3 in series with a 3 millihenry coil" (it said "the coil from the last lecture"; clip s2_3 re-recorded). Links updated to C5 v2.0.15 and C7 v2.0.1. Units: admittance, conductance and susceptance in mhos, ℧ (22 Dec 2026, Doug: "Switch them to mhos"): S → ℧ and mS → m℧ on screen, in the lab and in the worksheet, and "siemens" → "mhos" in the narration (clips s3_1, s3_4, s3_5, s3_6, s4_2, s6_2 and s6_3 re-recorded; spoken respelling mhos → "mohs").

## v2.0.15 (22 Dec 2026)
links only (22 Dec 2026, with C7 R, L and C v2.0.2 linking on to the new Week 3 lecture C8 Circuit Elements in Series v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.5, C3b v3.5.5, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.2). No teaching content changed.

## v2.0.15 (22 Dec 2026)
links only (22 Dec 2026, with C8 Circuit Elements in Series v2.0.1 linking on to the new lecture C9 Circuit Elements in Parallel v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.6, C3b v3.5.6, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.3, C8 v2.0.1). No teaching content changed.

## v2.0.15 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.7, C3b v3.5.7, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.4, C8 v2.0.2, C9 v2.0.1). No teaching content changed.

## v2.0.15 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.8, C3b v3.5.8, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.5, C8 v2.0.3, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v2.0.15 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.9, C3b v3.5.9, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.6, C8 v2.0.4, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.15 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.10, C3b v3.5.10, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.7, C8 v2.0.5, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.15 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.11, C3b v3.5.11, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.8, C8 v2.0.6, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.15 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.5.12, C3b v3.5.12, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.9, C8 v2.0.7, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.15 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.6.0, C3b v3.6.0, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.10, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.15 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.15, C3a v3.6.1, C3b v3.6.1, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.15 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.15 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.15, C6 v2.0.15, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.15 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): VIS-C7-R2-005 grids under the slide 3 Z plane (1 Ω) and the worked example's plane (10 m℧, then 1 A; stated on the figure), the plane labels haloed; SH-VIS-R2-002 small text and subscripts of the 760-wide slide 3 figure at 16 units; Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No other words, numbers or narration changed. Links: the links name C6 v2.1.1, C8 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C7: the Your-turn problem, hints and messages take 30 Ω, 40 Ω and 120 V from YT_Z (CQ-C6-001); checkModel decimals named and f2() from the shell (CQ3-NUM); sgn() from the shell (SH-CQ-003). No other words, numbers or narration changed. Links: the links name C6 v2.1.2, C8 v2.1.2.

## v2.2.0 (31 Dec 2026): Week 2 order, impedance first

Doug, 31 Dec 2026: "the week 2 lecture must have impedance first after the phasors and before the resistors, capacitors and inductors"; and "Yes, both" for one sentence on the coil and the capacitor. The lecture is C6 again (folder `C6_Impedance/`, file `Week_02/C6_Impedance_and_Admittance_v2.2.0.html`), after C5 Phasors and before C7 Resistors, Capacitors and Inductors. Structure 7 as built: summary Previous: the phasors lecture (C5); Next in Week 2: the R, L and C lecture (C7).

- Model text: "(the coil itself is the subject of the R, L and C lecture, next)" (it said "the one before this").
- Slide 1, stage 5 (the impedance plane), side panel and caption: "A coil's impedance is jωL, and a capacitor's is −j/(ωC). The next lecture shows why." Spoken (clip s2_5, re-recorded): "A coil's impedance is j omega L, and a capacitor's is minus j over omega C. The next lecture shows why."
- Worksheet key `ece2003-C6-worksheet` (the key of v2.0.x); a record a v2.1.x page saved holds its lecture's Your-turn key (yt-yt7-a here, yt-yt6-a for R, L and C) and is moved to that lecture's key (WS_MOVE byMark, shell wsLegacy); records with no mark stay. Set-aside key `ece2003-C7-worksheet-v2.0` as before.
