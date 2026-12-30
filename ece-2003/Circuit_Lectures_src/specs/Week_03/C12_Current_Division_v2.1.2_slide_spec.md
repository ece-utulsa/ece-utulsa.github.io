# C12 · Current Division: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** the page "Current Division: slide mockups" (artifact Q8ZmQKTw5zJQHXU4ri52y5), version 1797960014-7f61. The principal approved it for demo release "exactly as it is". Scratch copy cdiv_art.html: 94,033 bytes, SHA-256 38b66822d7a5b665ef9ebaf9f3b0f74535130b2ae416e1c7d9319f8d219d7a72, 22 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules of 22 Dec 2026 say otherwise (listed under "Departures" below). Anything the page does not show follows C11 Voltage Division (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker, the "Hear:" buttons and the browser speech code.

**Briefing:** the parent session's build briefing for Week 3 C12 v2.0.8 (22 Dec 2026), with the principal's lecture rules of the same day:
- KCL/KVL derivations staged, with the KVL loop drawn where a slide derives with KVL; nodes labelled.
- A visible "What we determined" closing list; summary equations one per line.
- ℧ and "mhos" for admittance and conductance, never S or siemens.
- Voltage blue, current red, power green (no power on this page).
- The phase of the current stated where AC appears; spoken "times" and "sub".
- Labels never on arrows, curves or dashed lines; light theme first; readable at 1366×768 and 125 %.

Source folder `C12_CurrentDivision/`, built file `Circuit_Lectures/Week_03/C12_Current_Division_v2.0.8.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 03/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Current Division", no "C12"; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** 2 Ω, 3 Ω and 6 Ω in parallel fed by 12 A. Which takes the most current? The answer: the 2 Ω one, 6 A (its 0.5 ℧ is half of the 1 ℧ total).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. Red charge dots show the current on slides 1 and 2 (slide 2 the reference directions), slide 5 and in the lab.

1. **Opening, Where current division comes from** (4 stages):
   - Ohm (1827);
   - Kirchhoff (1845, KCL and KVL);
   - Kelvin (1883, the mho, ℧);
   - this lecture.
2. **Slide 1, Current division: a ratio of admittances** (7 stages):
   - the divider: 2, 3 and 6 Ω between node a and node b, fed by 12 A; Y = 0.5, 0.333, 0.167 ℧;
   - KVL round each loop: v1 − v2 = 0 and v2 − v3 = 0 (the loops drawn);
   - KCL at node a: is = i1 + i2 + i3;
   - Ohm's law in admittances: ik = Yk v, is = v Yeq;
   - current division ik = (Yk/Yeq) is;
   - the shares 6, 4 and 2 A (the share bar);
   - the fractions sum to 1 (KCL) and i1/i2 = Y1/Y2 = 1.5.
3. **Slide 2, The admittance divider** (6 stages):
   - the same derivation with phasors (the KVL loop drawn);
   - YR = 0.25 ℧, YL = −j0.25 ℧, Yeq = 0.354∠−45° ℧;
   - V = 28.3∠45° V, IR = 7.07∠45° A, in phase with V;
   - IL = 7.07∠−45° A, which lags V by 90°;
   - tip to tail: (5 + j5) + (5 − j5) = 10 A; magnitudes 14.1 ≠ 10;
   - more than the source: 0.1, −j0.5 and j0.4 ℧ fed by 1 A give 0.141∠−45° ℧, |V| = 7.07 V and |IL| = 3.54 A > 1 A.
4. **Slide 3, Designing with the divider: a meter shunt** (6 stages):
   - a 50 Ω meter, 1 mA full scale, to read 1 A;
   - the shunt in parallel (KVL: one voltage, the loop drawn);
   - im = Gm i/(Gm + Gsh);
   - Gsh = 0.02 × 999 = 19.98 ℧, Rsh = 0.0501 Ω;
   - check: 50 mV, 999 mA, 1 mA + 999 mA = 1 A;
   - the shunt takes 99.9 %.
5. **Worked example, a resistor and capacitor in parallel** (6 stages):
   - Yeq = 0.25 + j0.333 = 0.417∠53.13° ℧;
   - IR = 6∠−53.13° A;
   - IC = 8∠36.87° A;
   - KCL check (3.6 − j4.8) + (6.4 + j4.8) = 10 A;
   - magnitudes 6 + 8 = 14 A;
   - V = 24∠−53.13° V; the capacitor current leads V by 90°, the source current leads V by 53.13°.
6. **Slide 5, Two elements in parallel: the special case** (8 stages):
   - the divider, R1 and R2 between node a and node b;
   - KVL round the loop (drawn): v1 − v2 = 0;
   - KCL at node a;
   - Ohm's law, v = R1R2 is/(R1 + R2);
   - i1 = R2 is/(R1 + R2), i2 = R1 is/(R1 + R2);
   - slide 1's form, the same result;
   - 9 A, 6 Ω and 3 Ω: v = 18 V, i1 = 3 A, i2 = 6 A;
   - two impedances, I1 = Z2 Is/(Z1 + Z2): −j3 × 10/(4 − j3) = 6∠−53.13° A (sinusoidal steady state).
7. **Summary and exit ticket** (no player):
   - "What we determined": eight points, all visible, one equation per line;
   - key equations, one per line (eight rows);
   - "Previous: the voltage division lecture" (C11_Voltage_Division_v2.1.2.html, same week folder);
   - "Next in Week 4: linearity and superposition" (../Week_04/C13_Linearity_and_Superposition_v1.1.2.html);
   - four questions with Check, 2 % tolerance, true minus accepted (9 A; 6 A; 1 Ω; 8 A).
8. **Lab, Current divider explorer:**
   - source 0–24 A in 1 A steps; R1, R2 and R3 1–20 Ω in 1 Ω steps (start 12 A, 2, 3, 6 Ω);
   - the share bar, 440 px for the source current, each part Yk/Yeq of it, with value and percentage;
   - the voltage "v = … V";
   - live line "Yeq = … ℧,  v = … V,  i1 = (…/…) × … = … A, …,  sum … A".
8a. **Your turn** (decision D1, its own section after the worked example, nav link "Your turn"): I_s = 6∠0° A into Y_R = 0.4 ℧ and Y_C = j0.3 ℧ in parallel; find |I_R| = 4.8 A (±0.05 A), |I_C| = 3.6 A (±0.05 A), ∠I_C = 53.13° (±0.1°). Check and Hint only (two hints, no Show solution); named mistakes: 3.43 A and 2.57 A (dividing by 0.4 + 0.3 = 0.7 ℧), 90° (the angle of Y_C alone), 36.87° (the angle of Y_eq).
9. **Four experiments to hand in:**
   - name, section and date;
   - four experiments (Equal branches; Halve one; Ratios; Find R₂), each with an answer box and "What you should see";
   - saved in the browser (key `ece2003-C12-worksheet`);
   - Export writes C12_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural at −4 %, one clip per stage (37 clips).

Spoken-only forms (meta.json "respell"):
- "millimhos", "mhos" and "mho" are read "milli mohs", "mohs" and "moh";
- "phasor(s)" is read "fayzer(s)";
- "node a" and "node b" are read "node ay" and "node bee";
- "G equivalent", "R equivalent" and "Y equivalent" are read "G sub e q" and so on;
- "R1 R2" is read "R sub 1 times R sub 2";
- G, I, R, Y, Z, i and v with 1 to 3 are read "G sub 1" and so on;
- "j 4" is read "jay 4".

## Departures from the page (the principal's rules of 22 Dec 2026, or a picture that would mislead)

- **Charge dots.** Charge dots are red (current), not the page's blue. They follow the shell's spacing, 90 px divided by the dot value, never closer than 11 px:
  - slides 1 and 5 and the lab: 270 px divided by the branch current in A (45, 67.5 and 135 px on slide 1; 90 and 45 px on slide 5);
  - slide 2 at 90 px, showing the reference directions; its dots run under the admittance boxes;
  - the opening, slide 3 and the worked example have no dots (as on the page).
- **KVL loops.** A KVL loop (blue band and direction arrow) is drawn where the page derives with KVL but drew none: slide 2 stage 1 and slide 3 stage 2. The page's arrows on slides 1 and 5 are moved up, clear of the element labels.
- **Nodes labelled.** a and b on slide 2, the worked example, slide 3 and the lab; slide 5's "node b" moved off its wire.
- **Share bars.** Slide 1's and the lab's share bars are all red (current); the page used blue, red and green. The values in the bars are drawn in the page colour.
- **Bar labels.** A lab bar part 60 px wide or narrower carries no labels. The page used 44 px, but the widest value label measures 53 px. The live line gives every share.
- **Phasor arrows.** Each phasor arrow is drawn 5 px shorter so that its marker tip lands on its value.
- **Label positions.** The branch current names on slides 1, 3 and 5 are moved 6 px clear of their arrowheads; the lab's bar caption 4 px down and 6 px right, off the bottom wire.
- **Summary.** The "Current division" and "Two elements" points are broken with line breaks, one equation per line.
- **Previous link.** "Previous: the voltage division lecture" is added to the summary (the page names no previous lecture).
- **Model text.** The model text adds the build's disclosures: the dot spacing; figures schematic; the phasor scale; slide 5's last stage in sinusoidal steady state; rounding; the lab's ranges, bar and rounding.
- **Phasor colours (decision D4, 29 Dec 2026).** Every current phasor is red, told apart by line style (I_s solid, I_R dashed, I_L and I_C dotted); the voltage blue; admittances in the ink, Y_eq (a sum) and results orange; the opening cards' i = v/R and G = 1/R in the ink. (Was: the page's I_R green, I_L and I_C orange.)

## Running circuit

| Quantity | Value |
|---|---|
| predict | 2, 3 and 6 Ω fed by 12 A |
| slide 1 | 2, 3 and 6 Ω fed by 12 A |
| slide 2 | R = 4 Ω, Z_L = j4 Ω, I_s = 10∠0° A; 0.1, −j0.5 and j0.4 ℧ fed by 1 A |
| slide 3 | meter 50 Ω, 1 mA full scale, to 1 A |
| worked example | R = 4 Ω, Z_C = −j3 Ω, I_s = 10∠0° A |
| slide 5 | R1 = 6 Ω, R2 = 3 Ω, i_s = 9 A; 4 Ω and −j3 Ω fed by 10 A |
| lab | 12 A; 2, 3, 6 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `= 0.5 + 0.333 + 0.167 = 1 ℧` | slide 1: Y_eq | 1/2 + 1/3 + 1/6 |
| `0.5 × 12 = 6 A` | slide 1: i1 | (1/2)/1 × 12 |
| `0.333 × 12 = 4 A` | slide 1: i2 | (1/3)/1 × 12 |
| `0.167 × 12 = 2 A` | slide 1: i3 | (1/6)/1 × 12 |
| `6 + 4 + 2 = 12 A (KCL)` | slide 1: KCL | Σ i_k |
| `= 0.25 − j0.25 = 0.354∠−45° ℧` | slide 2: Y_eq | 1/4 + 1/(j4) |
| `= 28.3∠45° V` | slide 2: V | 10/Y_eq |
| `= 7.07∠45° A` | slide 2: I_R | 0.25 V |
| `= 7.07∠−45° A` | slide 2: I_L (lags V by 90°) | V/(j4) |
| `(5 + j5) + (5 − j5) = 10 A` | slide 2: KCL tip to tail | I_R + I_L |
| `7.07 + 7.07 = 14.1 ≠ 10` | slide 2: magnitudes | abs(I_R) + abs(I_L) |
| `= 0.141∠−45° ℧` | slide 2: RLC Y_eq | 0.1 − j0.5 + j0.4 |
| `= 3.54 A` | slide 2: RLC abs(I_L) | 0.5 × abs(1/Y_eq) |
| `0.02 × 999 = 19.98 ℧` | slide 3: G_sh | (1/50)(1 − 0.001)/0.001 |
| `= 1 / 19.98 = 0.0501 Ω` | slide 3: R_sh | 1/G_sh |
| `50 mV / 0.0501 Ω = 999 mA` | slide 3: shunt current | 0.05/R_sh |
| `1 mA + 999 mA = 1 A` | slide 3: KCL | 1 + 999 mA |
| `= 0.25 + j0.333 = 0.417∠53.13° ℧` | worked: Y_eq | 1/4 + 1/(−j3) |
| `= 6∠−53.13° A` | worked: I_R | 0.25 × 10/Y_eq |
| `= 8∠36.87° A` | worked: I_C | (j/3) × 10/Y_eq |
| `(3.6 − j4.8) + (6.4 + j4.8)` | worked: KCL | I_R + I_C |
| `6 + 8 = 14 A` | worked: magnitudes | abs(I_R) + abs(I_C) |
| `24∠−53.13° V` | worked: V | 10/Y_eq |
| `= 9 × 6 × 3 / 9 = 18 V` | slide 5: v | 9 × 6 × 3/(6 + 3) |
| `= 3 × 9 / 9 = 3 A` | slide 5: i1 | R2 i_s/(R1 + R2) |
| `= 6 × 9 / 9 = 6 A` | slide 5: i2 | R1 i_s/(R1 + R2) |
| `(4 − j3) = 6∠−53.13° A` | slide 5: two impedances | −j3 × 10/(4 − j3) |
| `data-ans="9"` | exit 1 (A) | (1/4)/(1/4 + 1/12) × 12 |
| `data-ans="6"` | exit 2 (A) | 3/10 × 20 |
| `data-ans="1"` | exit 3 (Ω) | 1/((1/100)(101 − 1)/1) |
| `data-ans="8"` | exit 4 (A) | abs(j4/(3 + j4) × 10) |
| `4 A each` | experiment 1 | 12/3 |
| `12 A gives 6, 3 and 3 A` | experiment 3 | divide(2, 4, 4 Ω; 12 A) |
| `I_C = 3.6∠53.13° A` | your turn: I_C (done message) | j0.3 × 6/(0.4 + j0.3) |
| `0.333 + 0.333 + 0.333 against 1.000 ℧` | lab rounding note (item 23) | 3 × 0.333 = 0.999 |

## v2.0.8 (22 Dec 2026)
links only (23 Dec 2026, with the new lecture C13 Linearity and Superposition v1.0.0 in Week 4): the summary's "Next: Week 4." now reads "Next in Week 4: linearity and superposition." and links to C13 v1.0.0; its Previous link points at C11 v2.0.8. No teaching content changed.

## v2.0.8 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.11, C3a v3.5.11, C3b v3.5.11, C4 v2.0.10, C5 v2.0.9, C6 v2.0.9, C7 v2.0.8, C8 v2.0.8, C9 v2.0.8, C10 v2.0.8, C11 v2.0.8, C12 v2.0.8, C13 v1.0.1). No on-screen content changed.

## v2.0.8 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.13, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.10, C6 v2.0.10, C7 v2.0.9, C8 v2.0.8, C9 v2.0.8, C10 v2.0.8, C11 v2.0.8, C12 v2.0.8, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.8 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.8, C9 v2.0.8, C10 v2.0.8, C11 v2.0.8, C12 v2.0.8, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.8 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.8, C11 v2.0.8, C12 v2.0.8, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.8 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.8, C12 v2.0.8, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.8 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.8, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.8 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. … Stop and ask me only if a finding changes what a lecture teaches."

Changes (defect IDs from CQ_report_W03-04, PPR_report_W03-04, TSR_W03b-04_b, Visual_report_W03b-04; D-numbers from the Director gate summary of 29 Dec 2026).
- **D1** Your-turn problem (above), Check and Hint only, answers recomputed in tests/independent_check.py (`your_turn`).
- **D2** links: Previous C11 v2.1.0, Next ../Week_04/C13_Linearity_and_Superposition_v1.1.2.html.
- **D3** the model text gives Y_L = jB_L with the signed susceptance B_L = −1/(ωL).
- **D4 / SH-VIS-W34-02** slide 2 and the worked example: every current red, told apart by line style, with keys that say so; the current rows in the side panel red; the opening cards' formulas in the ink.
- **Item 23 / PPR-C12-001 / C12-T02 / C12-T03** a visible note under the lab controls (and the model text) says the whole-per-cent shares need not add to 100 % (three equal branches show 33 % each) and the three-decimal admittances need not add to the Y_eq shown (0.333 + 0.333 + 0.333 against 1.000 ℧); the bar is drawn from unrounded values. **VIS-C12-001** the lab readout "v = … V" right-aligned inside the figure, so "v = 160.0 V" is not clipped.
- **VIS-C12-002** opening captions on two lines; **VIS-C12-003** slide 2 stage 6's four lines moved down (y 236, 262, 290, 316) so they clear the source label I_s 10∠0° A and each other; the lab's bar caption moved below the bar, clear of the bottom wire and its dots.
- **CQ-C12-001** the dots' currents on slides 1 and 5 from SHOWN; **CQ-C12-002** the unused pxA fields removed; **CQ-C12-003** branchPath and labPath moved to the helpers; **CQ-W34-X04** comments on inner functions and handlers; **X05** named constants, checkModel's exit and experiment inputs from SHOWN, the exit answers against data-ans.
- **SH-PPR-002** captions carry the screen's symbols (i_1, Y_eq, G_sh …); notes.json "spoken" keeps the recorded words, so no clip is re-recorded. Item 13 arrows 6 px. **SH-SEC-006** meta "released" 2026-12-29. Experiment 4 renamed "Find R₂".
No other teaching content changed. Narration unchanged.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): VIS-C12-R2-001 slide 3 KVL loop follows the wires (corner at the shunt's top); VIS-C12-R2-002 slide 1 branch arrows and labels below the node ring; CQ-C12-R2-001 lab dot path from named coordinates (LAB_WIRE); CQ-C12-R2-002 the worked Y_C real part checked; CQ-W34-X05 slide table, slide 2 and worked literals from SHOWN; CQ-W34-X08 slide players in their own section; SH-PPR-R2-001 / SH-PPR-R2-002 narration (s2_2, s4_3, s4_4, s6_2, s6_4, s6_5, s6_6, s6_8 re-recorded); Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. Links: the links name C11 v2.1.1, C13 v1.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C12: slide players from the shell's slidesOf() (SH-CQ-003m). No other words, numbers or narration changed. Links: the links name C11 v2.1.2, C13 v1.1.2.
