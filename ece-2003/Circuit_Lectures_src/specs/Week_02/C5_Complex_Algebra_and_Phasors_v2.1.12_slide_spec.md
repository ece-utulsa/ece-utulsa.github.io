# C5 · Complex Algebra and Phasors: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** the page "Complex Algebra and Phasors: slide mockups" (76,140 bytes, SHA-256 90f1ace4f730fcaf1e88f9a0c389abd73a10ae81debc74d07ec4c8d977422870, approved as the design for Week 2). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except for the worked example's angles (see "Differences from the page"). What the page does not show follows C4 v2.0.15 (shell v05, header, player, theme, worksheet, exit ticket).
**Files:** output `ece-2003/Circuit_Lectures/Week_02/C5_Complex_Algebra_and_Phasors_v2.1.2.html`, source `ece-2003/Circuit_Lectures_src/C5_Phasors/`.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 02/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Complex Algebra and Phasors", no lecture number; Model and assumptions, Freeze motion, Dark view; tinted band, accent edge) · section links in each slide's colour · "Before you start: predict" (5 A and 3 A peak join at a node: always 8 A? answer: no, 7.62 A here) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, How AC circuits became algebra** (4 stages): timeline 1748 Euler (identity card), 1799 Wessel and 1806 Argand (a number as an arrow), 1886 Heaviside, 1893 Steinmetz.
2. **Slide 1, Complex numbers: three ways to write one number** (6 stages): j; x + jy; r∠θ; re^jθ; converting (r = √(x² + y²), θ = atan2(y, x)); Try it with x and y sliders (−5 to 5, step 0.5). Stages 1–5 show 4 + j3 = 5∠36.87°. z = 0 shows "angle undefined".
3. **Slide 2, Complex algebra: add in one form, multiply in the other** (6 stages) on A = 4 + j3, B = 1 − j2: A + B = 5 + j1 (head to tail), A − B = 3 + j5, A × B = 10 − j5 = 11.18∠−26.57°, A ÷ B = −0.4 + j2.2 = 2.24∠100.3°, jA = −3 + j4 (turned 90°), A* = 4 − j3 with AA* = 25.
4. **Slide 3, Euler, the rotating arrow, and the phasor** (6 stages): e^jθ on the unit circle; θ = ωt turning (slowed to 1.2 rad/s for display); its shadow on the real axis traces cos ωt; any sinusoid Vm cos(ωt + φ); the phasor 0.8∠40° frozen at t = 0; d/dt → jω, the jωV arrow 90° ahead.
5. **Slide 4, KCL with phasors** (6 stages): I₂ = 5∠0° A, I₃ = 3∠−36.87° A leave node A; I₃ = 2.4 − j1.8; I₁ = 7.4 − j1.8 = 7.62∠−13.67° A; i₁(t) = i₂(t) + i₃(t) at a moving cursor; |I₁| = 7.62, not 8.
6. **Slide 5, Worked example: two voltages, then a division** (6 stages): V₁ = 10∠30°, V₂ = 5∠−60°; 8.660 + j5.000 and 2.500 − j4.330; V = 11.160 + j0.670; 11.18∠3.43° V; v(t) = 11.18 cos(ωt + 3.43°) V; I = V ÷ 5∠45° = 2.24∠−41.57° A.
7. **Slide 6, Summary and exit ticket** (no player): five points; key-equations table; Previous: C4 v2.0.15 (the power lecture); Next in Week 2: C6 v2.0.15 (impedance and admittance), then the circuit elements; four questions with Check (5; 45; −20; 7.62; 2 % tolerance, true minus accepted).
8. **Lab, Phasor calculator:** A and B magnitudes 0–10 (step 0.5) and angles −180° to 180° (step 5°); + − × ÷; arrows on a ±11 plane (an arrow past the plane is drawn shortened along its true angle, said on screen); the sinusoids of A, B and, for + and −, the result (a result taller than the panel is drawn at its limit, said on screen); live line in both forms; B = 0 with ÷: "B is zero: no quotient".
9. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C5-worksheet`); Export writes C5_worksheet.txt.

Narration: the page's script lines word for word except the worked example's angles (3.43°, −41.57°), en-GB-RyanNeural at −4 %, one clip per stage (34). Spoken forms in notes.json "spoken" (i2 → "i two", atan2 → "a tan 2", symbols written out) and meta.json respell.

## Differences from the page

- Worked example: V's angle is 3.43° (exact 3.4349° from 11.1603 + j0.6699), not 3.44° (from the rounded 11.160 + j0.670), and I's angle 3.43° − 45° = −41.57° (exact −41.5651°), not −41.56°. The lab, which computes from the exact sum, agrees.
- "Freeze dots" is "Freeze motion" (nothing on this page is a dot).
- Labels that sat on an arrow, arrowhead or curve on the page are moved clear of it (slide 1 "real", slide 3 "time →", slide 4 I₁, I₂, I₃ and "t", worked V₂, the opening card's "real" and "j", the timeline names 4 px up).

## Key numbers
| Value in file | Meaning | Recomputed (c5_check.py, by cmath) |
|---|---|---|
| `4 + j3 = 5∠36.87°` | slide 1: polar form | abs, atan2(3, 4) |
| `(4 + j3) + (1 − j2) = 5 + j1` | slide 2: sum | parts added |
| `(4 + j3) − (1 − j2) = 3 + j5` | slide 2: difference | parts subtracted |
| `B = 1 − j2 = 2.24∠−63.43°` | slide 2: B in polar | √5, atan2(−2, 1) |
| `5 × 2.24 = 11.18, 36.87° − 63.43° = −26.57°. That is 10 − j5` | slide 2: product | (4 + j3)(1 − j2) |
| `2.24∠100.3° = −0.4 + j2.2` | slide 2: quotient | (4 + j3)/(1 − j2) |
| `I₂ = 5∠0° A, I₃ = 3∠−36.87° A` | slide 4: given currents | given |
| `5 + (2.4 − j1.8) = 7.4 − j1.8 A` | slide 4: sum | 3∠−36.87° = 2.4 − j1.8 |
| `I₁ = 7.62∠−13.67° A` | slide 4: I₁ in polar | abs, atan2(−1.8, 7.4) |
| `8.660 + j5.000` | worked: V₁ | 10∠30° |
| `2.500 − j4.330` | worked: V₂ | 5∠−60° |
| `11.160 + j0.670` | worked: V | V₁ + V₂ |
| `11.18∠3.43°` | worked: V in polar | abs, 3.4349° |
| `2.24∠−41.57°` | worked: I | V ÷ 5∠45° |
| `7.07∠45°` | experiment 2 | 5∠0° + 5∠90° |
| `data-ans="5"` | exit 1 | abs(3 + j4) |
| `data-ans="45"` | exit 2 | 30° + 15° |
| `data-ans="-20"` | exit 3 | phase of cos(ωt − 20°) |
| `data-ans="8.72"` | exit 4 (v2.1.0, PPR-C5-006) | abs(6∠0° + 4∠−60°) |

| `Why jω, step 1` | slide 3 stage 6 (Doug 29 Dec 2026) | d/dt Re{V e^{jωt}} = Re{jωV e^{jωt}} |
| `Why jω, step 2` | slide 3 stage 7 (Doug 29 Dec 2026) | dv/dt ↔ jωV |
| `10 cos(ωt − 90°) V` | Your turn (D1): v₁ = 10 cos(ωt + 30°) V plus v₂ | tests/independent_check_c5_phasors.py: 10∠−30° V |
| `What we determined` | summary list (item 15) | |

## v2.1.0 (29 Dec 2026) — Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. In C5, also show in two short steps why d/dt becomes jω." Gate summary: Dropbox 00 Team/Queue, Director gate summary 2026-12-29 (decisions D1 to D7 approved).

Changes by ID (lecture content changes are limited to the approved decisions and gate items):
- Doug's instruction: slide 3 gains two stages (now 7). Stage 6 "Why jω, step 1": v(t) = Re{V e^{jωt}}, and d/dt Re{V e^{jωt}} = Re{jωV e^{jωt}}; the figure shows the turning arrow jωV e^{jωt} 90° ahead. Stage 7 "Why jω, step 2": so differentiating in time is multiplying the phasor by jω, a turn of 90° ahead: dv/dt ↔ jωV; the figure freezes at t = 0 with V and jωV. New clips s4_6, s4_7.
- Item 17 / PPR-C5-001: the label "polar (phasor)" becomes "polar"; the phasor row says "A phasor may be written in any of the three forms". Clip s2_3 loses its last sentence.
- PPR-C5-002: converting uses θ = tan⁻¹(y/x), add 180° when x < 0 (the textbook form), in the slide, summary and clip s2_5.
- Item 17 / VIS-C5: lab labels A, B and the result placed clear of the arrows, with a lab key; no per-frame redraw of still figures (drawn only while near the screen and moving).
- D4 in the lab (integration): A and B are any two complex numbers, no quantity of D4, so both are in the ink, A solid and B dashed (arrows and waves); the result orange. Slide 2 keeps A blue and B red, because B's head-to-tail copy there is the dashed line.
- D4: slide 4 currents red (I₃ dashed, I₁ heavy), worked example voltages blue (V₂ dashed, V heavy), with keys; axes with arrowheads (fig-axis).
- PPR-C5-006: exit question 4 is 6∠0° + 4∠−60° (8.72), not the slide-4 sum.
- CQ-C5-004 and named constants (S3 stages, superscript offsets, label radii); CQ-C5-003 (duplicate complex helpers) kept, flagged.
- D1: Your turn (10∠30° V + 10∠−90° V; |V| = 10 V, θ = −30°), two hints, named mistakes.
- Item 15: "What we determined" list in the summary. Links: Previous C4 v2.1.0; Next C6 Resistors, Capacitors and Inductors v2.1.0 (D2 order).
- Slide 4's text says i₃ lags i₂ by 36.87° "(the R, L and C lecture, next, shows why)"; clip s5_1 to match.
- Version stamp v2.1.0 in four places; meta released 2026-12-29.

## v2.0.15 (22 Dec 2026)
Links only: the summary's Next link opens Impedance and Admittance C6_Impedance_and_Admittance_v2.0.15.html (Week 2 order C5, C6 Impedance, C7 R, L and C). Narration: spoken-only respelling "V m" → "V sub m"; clips s4_4 and s4_5 re-recorded. No screen text changed.

## v2.0.15 (22 Dec 2026)
waves run with time to the right (22 Dec 2026, Doug: "Fix wording and waves"): slide 3's cosine now starts at the arrow's present angle and goes on to later times (it was drawn with earlier times further right, under its "time →" label), and the lab's waves slide left as time passes (they moved right). Links updated to C4 v2.0.15 and C6 v2.0.15. No text or narration changed.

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
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No other words, numbers or narration changed. Links: the links name C4 v2.1.1, C6 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C5: slide 2's "Multiplying by j" row in grey, not voltage blue (PPR-W14-R3-001); the animation clock from the shell, with no frames while no moving figure is on screen (SH-CQ-003, SH-CQ-008); f2() from the shell. No other words, numbers or narration changed. Links: the links name C4 v2.1.2, C6 v2.1.2.

## v2.1.12 (31 Dec 2026): Week 2 order

Doug, 31 Dec 2026: "the week 2 lecture must have impedance first after the phasors and before the resistors, capacitors and inductors". Model text and slide 4, stage 1 (side panel, caption, voice): the R, L and C lecture comes "later this week" (it said "next"; clip s5_1 re-recorded). Summary: Next in Week 2: impedance and admittance (C6 v2.2.0), then the R, L and C lecture.
