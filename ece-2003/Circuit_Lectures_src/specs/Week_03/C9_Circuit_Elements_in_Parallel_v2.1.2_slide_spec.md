# C9 · Circuit Elements in Parallel: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** the page "Circuit Elements in Parallel: slide mockups", version 1797949260-ba05, approved by the principal for demo release (scratch copy parallel_art.html, 106,444 bytes, SHA-256 699e280040f58c48211c64a6a3287471a31dabfa52208941095c57ab14044710, 22 Dec 2026). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules of 22 Dec 2026 say otherwise (listed under "Departures" below). What the page does not show follows C8 Circuit Elements in Series v2.0.11 (shell v05, core v2, header, player, theme, colours). Mockup-only parts are left out: the review note, the ten "Your call" bars, the voice picker, the "Hear:" buttons, the browser speech code and the font link.
**Briefing:** the parent session's build briefing for Week 3 C9 v2.0.11 (22 Dec 2026), with the principal's lecture rules of the same day: KCL/KVL derivations staged with the KVL loops drawn; nodes a and b; an "admittances and impedances in parallel" slide with Z₁Z₂/(Z₁ + Z₂); no current-divider content; a "What we determined" closing list; ℧ and mhos, never S or siemens; voltage blue, current red, power green (bright primaries for lines, text darkened to 4.5:1); phase stated for the current; summary equations one per line; spoken "times" and "sub"; labels never on arrows, curves or dashed lines; light theme first. Source folder `C9_Parallel/`, built file `Circuit_Lectures/Week_03/C9_Circuit_Elements_in_Parallel_v2.0.11.html`.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 03/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Circuit Elements in Parallel", no "C9"; Model and assumptions, Freeze dots, Dark view) · section links · "Before you start: predict" (2 µF and 4 µF in parallel across 12 V: which holds more charge? answer: the 4 µF one, 48 µC) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed. Charge dots, in the current's red, move along the branches (Freeze dots stops them).

1. **Opening, Where parallel connection comes from** (4 stages): Kirchhoff (1845, KCL and KVL), Kelvin's mho (1883, the unit of conductance), Heaviside's admittance (1887), this lecture.
2. **Slide 1, Parallel: the same voltage by KVL, currents sum by KCL** (6 stages): the definition (elements connected to the same two nodes, a and b); KVL around R₁ and R₂ (the loop drawn), v₁ − v₂ = 0; the next loops, v₁ = v₂ = v₃ = v₄ = v; signs by the passive sign convention; KCL at node a, i − i₁ − i₂ − i₃ − i₄ = 0; i = i₁ + i₂ + i₃ + i₄.
3. **Slide 2, Resistors in parallel: conductances add** (6 stages): 12 V across 2, 3, 4 and 6 Ω; i_k = v/R_k = vG_k gives 6, 4, 3 and 2 A; KCL, 15 A into node a; G_eq = ΣG_k = 1.25 ℧; R_eq = 1/G_eq = 0.8 Ω, smaller than the smallest; two in parallel, R₁R₂/(R₁ + R₂), 3 Ω and 6 Ω give 2 Ω.
4. **Slide 3, Inductors and capacitors in parallel** (6 stages): 6 V across 6 mH and 3 mH gives 1000 and 2000 A/s; 1/L_eq = 1/6 + 1/3, L_eq = 2 mH; same v on every capacitor; q = Cv, 2 µF holds 24 µC and 4 µF 48 µC; charges sum, C_eq = C₁ + C₂ = 6 µF; G and C add, for L the reciprocals add.
5. **Slide 4, Admittances and impedances in parallel** (8 stages): Y = 1/Z = G + jB for each element; KVL in phasors (the loops drawn), one voltage V; I_k = Y_k V; KCL in phasors, Y_eq = Y₁ + Y₂ + Y₃; tip to tail on the complex plane to Y_eq = 0.6 + j0.8 = 1∠53.13° ℧; parts add (B_C plus, B_L minus), magnitudes 0.5 + 0.5 + 1.02 do not; in impedances 1/Z_eq = Σ1/Z_k, Z_eq = 1∠−53.13° Ω; two impedances, Z₁Z₂/(Z₁ + Z₂), 4 Ω and j4 Ω give 2 + j2 Ω.
6. **Slide 5, Sources in parallel** (6 stages): current sources add by KCL, 2 + 3 = 5 A; turned around, 3 − 2 = 1 A; one equivalent 1 A source; voltage sources must match (12 V and 12 V, the KVL loop drawn); 12 V and 11 V: KVL demands 12 = 11, no solution; real sources with 0.1 Ω each: 5 A circulates, terminals at 11.5 V.
7. **Slide 6, Worked example: a parallel RLC circuit** (6 stages): ω = 1000 rad/s, 5 Ω, 4 mH, 400 µF, V = 10∠0° V; Y_R = 0.2 ℧, Y_L = −j0.25 ℧, Y_C = j0.4 ℧; Y = 0.2 + j0.15 = 0.25∠36.87° ℧; I = YV = 2.5∠36.87° A; I_R = 2∠0° (in phase), I_L = 2.5∠−90° (lagging V by 90°), I_C = 4∠90° A (leading V by 90°) tip to tail; KCL 2 − j2.5 + j4 = 2 + j1.5 A, peaks 2 + 2.5 + 4 = 8.5 do not add; B_C > B_L: capacitive, the current leads V by 36.87°.
8. **Summary and exit ticket** (no player): "What we determined", thirteen points (visible, at most one equation each); key equations one per line (i = i₁ + i₂ + …, G_eq = G₁ + G₂ + …, 1/L_eq = 1/L₁ + 1/L₂, C_eq = C₁ + C₂, Y_eq = ΣY_k, 1/Z_eq = Σ1/Z_k, Z_eq = Z₁Z₂/(Z₁ + Z₂)) and the series/parallel table; "Previous: the series lecture" (C8_Circuit_Elements_in_Series_v2.1.2.html, same week folder); "Next in Week 3: wye–delta transformation." as text, no link; four questions with Check, 2 % tolerance, true minus accepted (2 Ω; 6 µF; 1 A; 0.5 ℧).
9. **Lab, Parallel branches:** a source 0–24 V (1 V steps, start 12 V) across R₁ to R₄, 1–12 Ω in 0.5 Ω steps (start 2, 3, 4, 6 Ω); the source current as one bar split into the four branch currents, to scale; "v = … V across every resistor; i = … A"; live line "G_eq = 1/R₁ + … = … ℧, i = V × G_eq = … A, i₁ + i₂ + i₃ + i₄ = … A".
9a. **Your turn** (decision D1, its own section after the worked example, nav link "Your turn"): a parallel circuit at ω = 1000 rad/s, R = 2.5 Ω, L = 2 mH, C = 200 µF across V = 10∠0° V; find |Y_eq| = 0.5 ℧ (±0.005 ℧), |I| = 5 A (±0.05 A), ∠I = −36.87° (±0.1°). Check and Hint only (two hints, no Show solution); named mistakes: 1.1 ℧ (magnitudes added), 0.806 ℧ (B_L taken positive), 11 A, +36.87° (an inductive circuit makes the current lag).
10. **Four experiments to hand in:** name, section, date; four experiments (Change one branch; Equal branches; Check KCL; Your turn) with answer boxes and "What you should see"; saved in the browser (key `ece2003-C9-worksheet`); Export writes C9_worksheet.txt.

Narration: the page's per-stage notes word for word, en-GB-LibbyNeural at −4 %, one clip per stage (42). Spoken-only forms (meta.json "respell"): mhos read "mohs", mho "moh"; R1, i2, Y3, Z1, C2 and so on read "R sub 1"; "R equivalent", "Y equivalent" and so on read "R sub e q"; "I R", "I L", "I C" read "I sub R" and so on; the nodes a and b read "ay" and "bee"; "phasor" read "fayzer".

## Departures from the page (the principal's rules of 22 Dec 2026, or a picture that would mislead)
- Charge dots in the current's red (the page: blue); on slide 2 their spacing follows each branch current (the page: equal); on slide 3 they run only in the inductor half (no dot through a capacitor); on slide 4 they run under the admittance boxes.
- Slide 4 stage 2 and slide 5 stages 4 and 5: the KVL loops drawn on the figure, as slide 1 draws them. Nodes a and b labelled on slide 3 and on slide 5's voltage sources.
- Slide 5's "11 V" in voltage blue (the page: purple); the worked example's "10∠0° V" moved off its wire, in blue.
- Worked example: the source current I in red (the page: blue); I_C in ink (the page: red) so two red arrows do not meet; I_R green and I_L orange as on the page.
- The lab's four branch-current parts all red, parted by gaps (the page: blue, red, green, orange).
- Value arrows of slide 4's complex plane and the worked example's phasors end one stroke width short so the arrowheads' tips land on the values; current labels moved clear of their arrowheads.
- The model text says slide 5 gives each voltage source 0.1 Ω (the page said slide 4, which is the admittance slide).
- The summary's "Resistors" and "Impedances" points each split in two (one equation per line): thirteen points (the page: eleven).

## Running circuit

| Quantity | Value |
|---|---|
| slide 2 | 12 V across 2, 3, 4 and 6 Ω |
| slide 3 | L₁ = 6 mH, L₂ = 3 mH with 6 V across; C₁ = 2 µF, C₂ = 4 µF across 12 V |
| slide 4 | Y₁ = 0.4 + j0.3 ℧, Y₂ = −j0.5 ℧, Y₃ = 0.2 + j1.0 ℧; 4 Ω ∥ j4 Ω |
| slide 5 | 2 A and 3 A; 12 V and 12 V (or 11 V), 0.1 Ω each |
| worked example | R = 5 Ω, L = 4 mH, C = 400 µF, ω = 1000 rad/s, V = 10∠0° V |
| lab | 12 V across 2, 3, 4 and 6 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `6 + 4 + 3 + 2 = 15 A` | slide 2: KCL | 12/2 + 12/3 + 12/4 + 12/6 |
| `= 1.25 ℧` | slide 2: G_eq | 1/2 + 1/3 + 1/4 + 1/6 |
| `= 0.8 Ω` | slide 2: R_eq | 1/1.25 |
| `18 / 9 = 2 Ω` | slide 2: 3 Ω ∥ 6 Ω | 3 × 6/(3 + 6) |
| `= 3000 A/s` | slide 3: di/dt | 6/6 mH + 6/3 mH |
| `= 2 mH` | slide 3: L_eq | 1/(1/6 + 1/3) |
| `= 72 µC` | slide 3: q₁ + q₂ | 2 µF × 12 + 4 µF × 12 |
| `= C₁ + C₂ = 6 µF` | slide 3: C_eq | 2 + 4 |
| `= 0.6 + j0.8 = 1∠53.13° ℧` | slide 4: Y_eq | (0.4 + j0.3) + (−j0.5) + (0.2 + j1.0) |
| `0.5 + 0.5 + 1.02 ≠ 1` | slide 4: magnitudes | abs(0.4 + j0.3), abs(−j0.5), abs(0.2 + j1.0) |
| `1∠−53.13° Ω` | slide 4: Z_eq | 1/Y_eq |
| `j16 / (4 + j4) = 2 + j2 Ω` | slide 4: 4 Ω ∥ j4 Ω | 4 × j4/(4 + j4) |
| `3 − 2 = 1 A out` | slide 5: opposing current sources | 3 − 2 |
| `(12 − 11)/(0.1 + 0.1) = 5 A` | slide 5: circulating current | 1/0.2 |
| `terminal voltage 11.5 V` | slide 5: terminals | 12 − 0.1 × 5 |
| `0.25∠36.87° ℧` | worked: Y | 0.2 − j0.25 + j0.4 |
| `2.5∠36.87° A` | worked: I | Y × 10 |
| `<b>4∠90° A</b>` | worked: I_C | j0.4 × 10 |
| `2 − j2.5 + j4 = <b>2 + j1.5 A</b>` | worked: KCL | rectangular I_R, I_L, I_C |
| `2 + 2.5 + 4 = 8.5` | worked: peaks | abs(I_R) + abs(I_L) + abs(I_C) |
| `data-ans="2"` | exit 1 (Ω) | 3 × 6/(3 + 6) |
| `data-ans="6"` | exit 2 (µF) | 2 + 4 |
| `data-ans="1"` | exit 3 (A) | 3 − 2 |
| `data-ans="0.5"` | exit 4 (℧) | abs(0.3 + j(0.6 − 0.2)) |
| `0.5∠−36.87° ℧` | your turn: Y_eq (model text) | 0.4 − j0.5 + j0.2 |
| `5∠−36.87° A` | your turn: I (model text) | Y_eq × 10 |
| `B<sub>L</sub> = −0.2 ℧` | exit 4, signed susceptance (D3) | −0.2 |
| `B = 0.15 ℧ &gt; 0` | worked: net susceptance (D3) | 0.4 − 0.25 |

## v2.0.11 (22 Dec 2026)
links only (22 Dec 2026, with the new lecture C10 Wye–Delta Transformations v2.0.0; Doug: "wye delta is good for demo release"): the summary's "Next in Week 3: wye–delta transformation." now links to C10 v2.0.0, and its Previous link points at C8 v2.0.11. No teaching content changed.

## v2.0.11 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.11, C2 v2.0.11, C3a v3.5.8, C3b v3.5.8, C4 v2.0.11, C5 v2.0.11, C6 v2.0.11, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.1). No teaching content changed.

## v2.0.11 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.11, C2 v2.0.11, C3a v3.5.9, C3b v3.5.9, C4 v2.0.11, C5 v2.0.11, C6 v2.0.11, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.11 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.11, C2 v2.0.11, C3a v3.5.10, C3b v3.5.10, C4 v2.0.11, C5 v2.0.11, C6 v2.0.11, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.11 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.11, C3a v3.5.11, C3b v3.5.11, C4 v2.0.11, C5 v2.0.11, C6 v2.0.11, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.11 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.13, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.11, C6 v2.0.11, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.11 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.11 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.11, C9 v2.0.11, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.11 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.11, C9 v2.0.11, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.11 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.11, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.11 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.

**Contrast fix (26 Dec 2026):** replaces "No teaching content changed" above: colour contrast of the polarity marks fixed. Slide 3's charge marks "+ + +" / "− − −" sat on the capacitor leads (2.65:1, 2.37:1 against the wire); each is now two pairs "+ +" / "− −" either side of the lead (x = 394 and 426, 544 and 576), same colours.

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. … Stop and ask me only if a finding changes what a lecture teaches."

Changes (defect IDs from CQ_report_W03-04, PPR_report_W03-04, TSR_W03a, Visual_report_W03a, Security_report_W01-04; D-numbers from the Director gate summary of 29 Dec 2026). C9 was marked KEEP; its gate findings are fixed here.
- **D1** Your-turn problem (above), Check and Hint only, answers recomputed in tests/independent_check.py (`your_turn`).
- **D2** links: Previous C8 v2.1.0, Next C10 v2.1.0.
- **D3** carried to susceptance: B_C = ωC positive, B_L = −1/(ωL) negative (model text, slide 4 row 6, summary); the worked example's stage 6 reads "B_C = ωC = 0.4 ℧ and B_L = −1/(ωL) = −0.25 ℧: the net susceptance B = 0.4 − 0.25 = 0.15 ℧ is positive", the figure "B = 0.15 ℧ > 0: I leads V by 36.87°"; exit question 4 gives B_L = −0.2 ℧ (answer unchanged, 0.5 ℧). Clip s7_6 re-recorded (Libby) for the new words.
- **D4** quantity colours (SH-VIS-W3A-002): slide 4's admittances in the ink and Y_eq orange (Y_eq and Z_eq lines orange, not voltage blue); the worked example's currents I, I_R, I_L, I_C all red, told apart by line style (solid, dashed, dotted, dash-dot); admittance pills neutral, Y pill orange; the 4 mH label in the ink; the lab readout "v = … across every resistor; i = …" in the ink, not current red; keys say so.
- **PPR note under PPR-C8-003**: ideal voltage sources in parallel must match in value and polarity (slide 5 panel row 4, summary). The spoken line s6_4 ("must all have the same voltage") is unchanged.
- **VIS-C9-001** the model text (panel and meta) now says the 11 px rule holds along each branch's own path, and where branches share a wire their dots run along it together and may sit close together or overlap there (the dots were not moved).
- **SH-VIS-W3A-005** slide 3's plate signs moved clear of the plates (+ at y = 100, − at y = 153; plates at 112 and 128).
- **SH-PPR-002** captions carry the screen's symbols (R_1, v_1, G_eq, Y_k, I_R …) with real subscripts; notes.json "spoken" keeps the recorded words. **SH-VIS-W3A-004 / SH-T-007** keys with real subscripts. **SH-VIS-W3A-003** grid kept off labels; **SH-VIS-W3A-006** summary fractions at display size; item 13 arrows 6 px.
- **CQ-W34-X04** comments on inner functions and handlers; **X05** named constants (MH, HALF_DIGIT, FLOAT_SLACK, EXACT), checkModel's exit and experiment inputs from SHOWN and the exit data-ans, the sliders looped over LAB.R, one SLIDES table; **X07** f-cur; **X08** slides() in STAGED SLIDES; **CQ-C9-001** slide 2's dot densities from SHOWN.s2.i; **CQ-C9-002** unused px fields removed; **CQ-C9-003** branchPath and labPath moved to the helpers.
- **SH-SEC-006** meta "released" 2026-12-29. Experiment 4 renamed "Find the resistor".
No other teaching content changed.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): VIS-C9-R2-004 slide 5's equivalent 1 A source drawn upright with terminals a and b; VIS-C9-R2-003 the slide 4 line split in two, clear of the grid; VIS-C9-R2-001 / C9-101 lab bar labels only where they fit (60 px); CQ-C9-R2-001 lab dot path from named coordinates (LAB_WIRE); CQ-C9-R2-002 the worked Y checked in rectangular form; PPR-C9-R2-001 / SH-PPR-R2-001 / SH-PPR-R2-002 narration (s2_2, s2_3, s5_8 re-recorded); Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. Links: the links name C10 v2.1.1, C8 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C9: slide players from the shell's slidesOf() (SH-CQ-003m). No other words, numbers or narration changed. Links: the links name C10 v2.1.2, C8 v2.1.2.
