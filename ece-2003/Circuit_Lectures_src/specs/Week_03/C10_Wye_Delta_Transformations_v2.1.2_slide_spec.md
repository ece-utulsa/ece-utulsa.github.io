# C10 · Wye–Delta Transformations: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** the page "Wye–Delta Transformations: slide mockups" (artifact LDcUULm7YnD9FBL9mrpVrt), version 1797952556-13a0, approved by the principal for demo release "exactly as it is" (scratch copy wyedelta_art.html, 99,514 bytes, SHA-256 bfd1f4310520b962eca16480c0a5af545797eff98964b1447350ad8213e58def, 22 Dec 2026). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules of 22 Dec 2026 say otherwise (listed under "Departures" below). What the page does not show follows C9 Circuit Elements in Parallel (shell v05, core v2, header, player, theme). Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker, the "Hear:" buttons, the browser speech code and the font link.
**Briefing:** the parent session's build briefing for Week 3 C10 v2.0.10 (22 Dec 2026), with the principal's lecture rules of the same day: KCL/KVL derivations staged; nodes labelled; a visible "What we determined" closing list; summary equations one per line; ℧ and mhos for admittance (none on this page); voltage blue, current red, power green where V, I or P are drawn (none are on this page); spoken "times" and "sub"; labels never on arrows, curves or dashed lines; light theme first; readable at 1366×768 and 125 %. Source folder `C10_WyeDelta/`, built file `Circuit_Lectures/Week_03/C10_Wye_Delta_Transformations_v2.0.10.html`.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 03/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Wye–Delta Transformations", no "C10"; Model and assumptions, Freeze motion, Dark view) · section links · "Before you start: predict" (a Δ of three 30 Ω sides: is each Y arm larger or smaller than 30 Ω? answer: smaller, 10 Ω; a to b sees 30 Ω in parallel with 60 Ω, which is 20 Ω) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed. No charge dots (no current is drawn).

1. **Opening, Where the wye–delta transformation comes from** (4 stages): Kirchhoff (1845, KCL and KVL), Kennelly (1899, Δ and Y equivalent), Rosen (1924, star and mesh), this lecture.
2. **Slide 1, Wye and tee, delta and pi** (6 stages): wye (three resistors from one centre node to a, b and c); tee (the same Y, terminals 2 and 4 one node, c); delta (one resistor between each pair of terminals); pi (the same Δ); three terminals a, b and c; Y = T and Δ = Π.
3. **Slide 2, Transforming a delta into a wye** (7 stages): equivalent means the same resistance between every pair of terminals, the third open; a to b, c open: R_a + R_b = R_ab(R_bc + R_ca)/Σ; b to c; c to a; add the first and third, subtract the second; R_a = R_abR_ca/Σ, R_b = R_abR_bc/Σ, R_c = R_bcR_ca/Σ; the rule, balanced R_Y = R_Δ/3.
4. **Slide 3, Transforming a wye into a delta** (6 stages): start from the Δ to Y results; R_aR_b + R_bR_c + R_cR_a = R_abR_bcR_ca/Σ; divide by R_c: R_ab = (R_aR_b + R_bR_c + R_cR_a)/R_c; R_bc and R_ca likewise; the rule (over the arm opposite the side); balanced R_Δ = 3R_Y, three 10 Ω arms become three 30 Ω sides.
5. **Slide 4, Wye–delta for impedances** (6 stages): phasor KCL and KVL hold, so the same argument works; Z_a = Z_abZ_ca/(Z_ab + Z_bc + Z_ca); Z_ab = (Z_aZ_b + Z_bZ_c + Z_cZ_a)/Z_c; example Δ j10, 10 and −j10 Ω, sum 10 Ω; its Y Z_a = 10 Ω, Z_b = j10 Ω, Z_c = −j10 Ω; balanced Z_Y = Z_Δ/3, 6 + j9 Ω sides give 2 + j3 Ω arms.
6. **Slide 5, Worked example: Δ to Y and back** (6 stages): R_ab = 12, R_bc = 24, R_ca = 36 Ω, sum 72 Ω; R_a = 6 Ω; R_b = 4 Ω; R_c = 12 Ω; check a to b, c open: 12 ∥ 60 = 10 Ω = 6 + 4; back to Δ: 6 × 4 + 4 × 12 + 12 × 6 = 144, 144/12, 144/6, 144/4 = 12, 24, 36 Ω.
7. **Summary and exit ticket** (no player): "What we determined", ten points (visible, at most one equation each; the tenth names the course book's opposite labels); key equations one per line (R_a, R_b, R_c; R_ab, R_bc, R_ca; Z_Y = Z_Δ/3); "Previous: the parallel lecture" (C9_Circuit_Elements_in_Parallel_v2.1.2.html, same week folder); "Next in Week 3: voltage division" (C11_Voltage_Division_v2.1.2.html); four questions with Check, 2 % tolerance, true minus accepted (10 Ω; 12 Ω; 10 Ω; 5 Ω).
8. **Lab, Δ to Y converter:** R_ab, R_bc and R_ca, 1–100 Ω in 1 Ω steps (start 30, 60, 90 Ω); the Y arms shown on the figure; the pair check "a–b: … = … Ω  b–c: … = … Ω  c–a: … = … Ω" (Δ = Y for each pair of terminals, the third open); live line "Σ = … Ω, R_a = … , R_b = … , R_c = …".
8a. **Your turn** (decision D1, its own section after the worked example, nav link "Your turn"): a Δ of R_ab = 10 Ω, R_bc = 20 Ω, R_ca = 30 Ω; find the Y arms R_a = 5 Ω, R_b = 3.33 Ω, R_c = 10 Ω (each ±0.02 Ω). Check and Hint only (two hints, no Show solution); named mistakes: R_a = 3.33 Ω or R_c = 5 Ω (the wrong pair of sides), 300 Ω or 600 Ω (no division by the sum).
9. **Four experiments to hand in:** name, section, date; four experiments (Balanced; One large side; Check a pair; Find the Δ) with answer boxes and "What you should see"; saved in the browser (key `ece2003-C10-worksheet`); Export writes C10_worksheet.txt.

Narration: the page's per-stage notes word for word, en-GB-RyanNeural at −4 %, one clip per stage (35). Spoken-only forms (meta.json "respell"): Δ read "delta"; "wye–delta" read "wye delta"; terminal letters a, b and c read "ay", "bee" and "see"; "R a b", "Z c a" and so on read "R sub ay bee"; adjacent products read "R sub ay bee times R sub see ay"; "Z wye" and "Z delta" read "Z sub wye", "Z sub delta"; "j 10" read "jay 10"; "phasor" read "fayzer". The letter Y on this page is always the wye network, never admittance.

## Departures from the page (the principal's rules of 22 Dec 2026, or a picture that would mislead)
- The centre node of every wye labelled n (nodes labelled); the model text says so.
- The summary's "Balanced" point split in two (Δ to Y and Y to Δ, one equation per line): nine points (the page: eight).
- "Previous: the parallel lecture" added to the summary (the page names no previous lecture).
- Slide 1's dashed divider ends at y = 300 so it no longer runs through the closing caption; the lab's R_b value moved 8 px right and 4 px down, clear of its arm's zigzag.
- The model text adds the build's disclosures: figures schematic, not to scale; no charge dots, so Freeze motion stops fades and slide-ins (and the shell runs no frame loop); the lab's 1 Ω steps and its rounding (computed before rounding, two decimals below 10 Ω, one from 10 Ω up; the pair check rounds both sides the same way).
- The page's colours are kept as the page uses them; none of them stands for a voltage, a current or a power on this page (terminals and results orange, the matched pair blue; slide 4: resistive green, inductive orange, capacitive red).

## Running circuit

| Quantity | Value |
|---|---|
| predict | balanced Δ of 30 Ω sides |
| slide 3 | balanced Y of 10 Ω arms |
| slide 4 | Z_ab = j10 Ω, Z_bc = 10 Ω, Z_ca = −j10 Ω; balanced 6 + j9 Ω |
| worked example | R_ab = 12 Ω, R_bc = 24 Ω, R_ca = 36 Ω |
| lab | R_ab = 30 Ω, R_bc = 60 Ω, R_ca = 90 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `Smaller: 10 Ω` | predict: balanced arm | 30 × 30/90 |
| `three 10 Ω arms become three 30 Ω sides` | slide 3: balanced | 3 × 10 |
| `j10 + 10 − j10 = 10 Ω` | slide 4: sum | j10 + 10 − j10 |
| `(j10)(−j10) / 10 = 10 Ω` | slide 4: Z_a | j10 × (−j10)/10 |
| `(j10)(10) / 10 = j10 Ω` | slide 4: Z_b | j10 × 10/10 |
| `(10)(−j10) / 10 = −j10 Ω` | slide 4: Z_c | 10 × (−j10)/10 |
| `6 + j9 Ω sides is a Y of 2 + j3 Ω arms` | slide 4: balanced | (6 + j9)/3 |
| `= 12 × 36 / 72 = 6 Ω` | worked: R_a | 12 × 36/(12 + 24 + 36) |
| `= 12 × 24 / 72 = 4 Ω` | worked: R_b | 12 × 24/72 |
| `= 24 × 36 / 72 = 12 Ω` | worked: R_c | 24 × 36/72 |
| `6 × 4 + 4 × 12 + 12 × 6 = 144` | worked: sum of products | 24 + 48 + 72 |
| `= 144/12 = 12 Ω` | worked: back to R_ab | 144/R_c |
| `= 144/6 = 24 Ω` | worked: back to R_bc | 144/R_a |
| `= 144/4 = 36 Ω` | worked: back to R_ca | 144/R_b |
| `data-ans="10"` | exit 1 and 3 (Ω) | 30/3; 20 × 50/100 |
| `data-ans="12"` | exit 2 (Ω) | 3 × 4 |
| `data-ans="5"` | exit 4 (Ω) | (4 + 8 + 8)/4 |
| `30 in parallel with 150 = 25 Ω` | experiment 3: a to b in Δ | 30 × 150/180 |
| `15 + 10 = 25 Ω` | experiment 3: a to b in Y | 30 × 90/180 + 30 × 60/180 |
| `3 × 5 = 15 Ω` | experiment 4 | 3 × 5 |
| `R_a = 300/60 = 5 Ω` | your turn: R_a (its done message) | 10 × 30/60 |
| `R_c = 600/60 = 10 Ω` | your turn: R_c (its done message) | 20 × 30/60 |

## v2.0.10 (22 Dec 2026)
links only (22 Dec 2026, with the new lecture C11 Voltage Division v2.0.0): the summary's "Next in Week 3: voltage division." now links to C11 v2.0.0, and its Previous link points at C9 v2.0.10. No teaching content changed.

## v2.0.10 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.10, C2 v2.0.10, C3a v3.5.9, C3b v3.5.9, C4 v2.0.10, C5 v2.0.10, C6 v2.0.10, C7 v2.0.10, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.1). No teaching content changed.

## v2.0.10 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.11, C2 v2.0.10, C3a v3.5.10, C3b v3.5.10, C4 v2.0.10, C5 v2.0.10, C6 v2.0.10, C7 v2.0.10, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.10 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.11, C3a v3.5.11, C3b v3.5.11, C4 v2.0.10, C5 v2.0.10, C6 v2.0.10, C7 v2.0.10, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.10 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.13, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.10, C6 v2.0.10, C7 v2.0.10, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.10 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.10 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.10 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.10, C10 v2.0.10, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.10 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.10, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.10 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. … Stop and ask me only if a finding changes what a lecture teaches."

Changes (defect IDs from CQ_report_W03-04, PPR_report_W03-04, TSR_W03a, Visual_report_W03a; D-numbers from the Director gate summary of 29 Dec 2026).
- **D1** Your-turn problem (above), Check and Hint only, answers recomputed in tests/independent_check.py (`your_turn`).
- **D2** links: Previous C9 v2.1.0, Next C11 v2.1.0.
- **Item 21 / PPR-C10-001** the model text no longer says "and an ideal source" (the page has none); it names the networks (resistors; impedances on slide 4) and slide 4's sinusoidal steady state.
- **PPR-C10-002** equivalence holds at a, b and c only: model text, slide 1 stage 5 row ("equivalence will hold at those terminals only"), slide 2 stage 1 row ("equivalent at a, b and c only, not inside"), summary ("It holds at a, b and c only: the Y's centre node has no match in the Δ").
- **PPR-W34-J2** (Director: keep our labels, add one line): model text and summary name the course book's opposite labels (Δ sides R_a, R_b, R_c; Y arms R_1, R_2, R_3) and say this lecture keeps its own.
- **C10-T-001** "Freeze dots" renamed "Freeze motion" (button, model text, CSS comment). **Item 12** slide 5 chips R_a, R_b, R_c with real subscripts.
- **VIS-C10-001** the opening card's caption on two lines ("KCL at a node," / "KVL round a loop"); **VIS-C10-002** slide 3's R_c label moved right, clear of the stage-3 ring.
- **CQ-C10-001** the page has no charge dots, so no frame loop runs (checked: no requestAnimationFrame call in 2 s after load); **CQ-W34-X04** comments on inner functions and handlers; **X05** named constants (HALF_DIGIT, FLOAT_SLACK, EXACT), checkModel's exit and experiment inputs from SHOWN, the exit answers against data-ans.
- **SH-PPR-002** captions carry the screen's symbols (R_ab, Z_a, Z_Y …); notes.json "spoken" keeps the recorded words, so no clip is re-recorded. Item 13 arrows 6 px. **SH-SEC-006** meta "released" 2026-12-29. Experiment 4 renamed "Find the Δ".
No other teaching content changed. Narration unchanged.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): PPR-C10-R2-001 / VIS-C10-R2-001 slide 4 impedances in ink with the results (Y arms) orange; slides 2 and 3 working steps in ink, the lit bands grey (VIS-C10-R2-003, 3:1 in both views); VIS-C10-R2-004 / C10-102 Δ label c moved clear of the text; PPR-C10-R2-002 / VIS-C10-R2-002 / C10-101 Z_Δ caption subscript (shell); CQ-W34-X05 slide table and named decimals; SH-PPR-R2-001 narration in words (s3_2 to s3_6, s4_3 re-recorded); PPR-W34R2-J3 (Doug: keep the letters, add a line) the summary names the course book's letters; Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. Links: the links name C11 v2.1.1, C9 v2.1.1.

Labels (PPR-W34R2-J3; Doug's ruling of 30 Dec 2026, "Keep, add a line"): this lecture keeps its letters (Y arms R_a, R_b, R_c; Δ sides R_ab, R_bc, R_ca). The summary's Labels line names the course book's letters (Δ sides R_a, R_b, R_c; Y arms R_1, R_2, R_3). No letters changed.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C10: slide players from the shell's slidesOf() (SH-CQ-003m). No other words, numbers or narration changed. Links: the links name C11 v2.1.2, C9 v2.1.2.
