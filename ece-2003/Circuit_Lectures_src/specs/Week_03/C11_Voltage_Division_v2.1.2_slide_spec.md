# C11 · Voltage Division: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** the page "Voltage Division: slide mockups" (artifact 9S6pPKCFmJ5yQwDgjpKV6G), version 1797956479-4f22. The principal approved it for demo release "exactly as it is". Scratch copy vdiv_art.html: 87,473 bytes, SHA-256 00a48d0799e9539fc5ebfc000bbecfdf6aa6439868c8ce5913cd3e05d4746b70, 22 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules of 22 Dec 2026 say otherwise (listed under "Departures" below). Anything the page does not show follows C10 Wye–Delta Transformations (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker, the "Hear:" buttons and the browser speech code.

**Briefing:** the parent session's build briefing for Week 3 C11 v2.0.9 (22 Dec 2026), with the principal's lecture rules of the same day:
- KCL/KVL derivations staged, with the KVL loop drawn where a slide derives with KVL; nodes labelled.
- A visible "What we determined" closing list; summary equations one per line.
- ℧ and "mhos" for admittance (none on this page).
- Voltage blue, current red, power green (no power on this page).
- The phase of the current stated where AC appears; spoken "times" and "sub".
- Labels never on arrows, curves or dashed lines; light theme first; readable at 1366×768 and 125 %.

Source folder `C11_VoltageDivision/`, built file `Circuit_Lectures/Week_03/C11_Voltage_Division_v2.1.2.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 03/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Voltage Division", no "C11"; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** 1 kΩ and 3 kΩ in series across 8 V. Which takes more? The answer: the 3 kΩ one, 6 V (three quarters of 8 V).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. Red charge dots show the current on slides 1 and 2, on slide 4 (the reference direction of I) and in the lab.

1. **Opening, Where voltage division comes from** (4 stages):
   - Ohm (1827, *Die galvanische Kette*);
   - Poggendorff (1841, the potentiometer);
   - Kirchhoff (1845, KCL and KVL);
   - this lecture.
2. **Slide 1, The voltage divider from KCL and KVL** (7 stages):
   - the divider (R1 and R2 across v_s, output v2, nothing across it);
   - KCL at node b: i1 − i2 = 0;
   - signs by the passive sign convention;
   - KVL round the loop: −v_s + v1 + v2 = 0 (the loop drawn);
   - Ohm's law: i = v_s/(R1 + R2);
   - voltage division v1 = R1 v_s/(R1 + R2), v2 = R2 v_s/(R1 + R2);
   - numbers: 12 V, 4 Ω, 2 Ω give i = 2 A, v1 = 8 V, v2 = 4 V.
3. **Slide 2, Many resistors: each takes its share** (6 stages):
   - R_eq = 2 + 4 + 6 = 12 Ω;
   - one current, i = 24/12 = 2 A;
   - v_k = R_k v_s/R_eq;
   - the shares 4, 8 and 12 V (the share bar);
   - the ratio v2/v1 = R2/R1 = 2;
   - the fractions sum to 1, so the shares sum to v_s (KVL, the loop drawn).
4. **Slide 3, Designing a divider, and the potentiometer** (6 stages):
   - pick the ratio v_out/v_s = R2/(R1 + R2);
   - a half: 10 kΩ each gives 2.5 V;
   - 3.3 V from 5 V: ratio 0.66, R2 = 3.3 kΩ, R1 = 1.7 kΩ, 1 mA;
   - the potentiometer, (1 − α)R and αR;
   - v_out = α v_s, with α = 0.3 giving 1.5 V;
   - the condition: nothing across the output.
5. **Slide 4, The impedance divider** (7 stages):
   - the same derivation, V_k = Z_k V_s/Z_eq;
   - Z_eq = 4 + j3 = 5∠36.87° Ω;
   - V_R = 8∠−36.87° V;
   - V_L = 6∠53.13° V;
   - tip to tail: (6.4 − j4.8) + (3.6 + j4.8) = 10 V;
   - magnitudes 8 + 6 = 14 ≠ 10, and I = 2∠−36.87° A, which lags V_s by 36.87°;
   - more than the source: 3 Ω, j8 Ω and −j4 Ω give Z_eq = 5∠53.13° Ω and |V_L| = 16 V > 10 V.
6. **Slide 5, Worked example: a resistor and capacitor divider** (6 stages):
   - Z_eq = 6 − j8 = 10∠−53.13° Ω;
   - V_R = 12∠53.13° V;
   - V_C = 16∠−36.87° V;
   - KVL check (7.2 + j9.6) + (12.8 − j9.6) = 20 V;
   - magnitudes 12 + 16 = 28 V;
   - I = 2∠53.13° A, which leads V_s by 53.13°.
7. **Summary and exit ticket** (no player):
   - "What we determined": nine points, all visible, at most one equation each;
   - key equations, one per line (seven rows);
   - "Previous: the wye–delta lecture" (C10_Wye_Delta_Transformations_v2.1.2.html, same week folder);
   - "Next in Week 3: current division" (C12_Current_Division_v2.1.2.html);
   - four questions with Check, 2 % tolerance, true minus accepted (9 V; 10 V; 3 kΩ; 8 V).
8. **Lab, Divider explorer:**
   - source 0–24 V in 1 V steps; R1, R2 and R3 1–20 Ω in 1 Ω steps (start 24 V, 2, 4, 6 Ω);
   - the share bar, 410 px for the source voltage, each part R_k/R_eq of it;
   - the current line "i = … / … = … A through all three";
   - live line "Req = … Ω,  v1 = …,  v2 = …,  v3 = …,  sum … V".
8a. **Your turn** (decision D1, its own section after the worked example, nav link "Your turn"): V_s = 13∠0° V across R = 5 Ω and Z_L = j12 Ω in series; find |V_L| = 12 V (±0.05 V), ∠V_L = 22.62° (±0.1°), |V_R| = 5 V (±0.05 V). Check and Hint only (two hints, no Show solution); named mistakes: 9.18 V and 3.82 V (dividing by 5 + 12 = 17 Ω), 67.38° (the angle of Z_eq), 90° (the angle of Z_L alone).
9. **Four experiments to hand in:**
   - name, section and date;
   - four experiments (Equal resistors; Double one; Ratios; Find R₂), each with an answer box and "What you should see";
   - saved in the browser (key `ece2003-C11-worksheet`);
   - Export writes C11_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural at −4 %, one clip per stage (36 clips).

Spoken-only forms (meta.json "respell"):
- "kilohms" is read "kilo ohms";
- "phasor(s)" is read "fayzer(s)";
- "node b" is read "node bee";
- "R equivalent" and "Z equivalent" are read "R sub e q" and "Z sub e q";
- "alpha R over R" is read "alpha times R over R";
- "R k" and "v k" are read "R sub k" and "v sub k";
- R1 to R3, v1 to v3 and i1 to i2 are read "R sub 1" and so on;
- "j 3" is read "jay 3".

## Departures from the page (the principal's rules of 22 Dec 2026, or a picture that would mislead)

- **Charge dots.** Charge dots are red (current), not the page's blue. They follow the shell's spacing of 90 px divided by the current in A:
  - slides 1 and 2 and the lab run at their 2 A (45 px);
  - slide 4 runs at 90 px, showing the reference direction of I; its dots run under the impedance boxes.
  - The page drew every figure at I = 1 and clamped the lab at min(i, 4).
- **KVL loops.** A KVL loop (blue band and direction arrow) is drawn where the page derives with KVL but drew none: slide 4 stage 1 (phasor KVL) and slide 2 stage 6 (the shares add to the source). Slide 1's loop (the page's) stops 4 px short of the source's + and − marks.
- **Nodes labelled.**
  - Slide 2: a, b, c, d, with node dots at a and d.
  - Slide 3: a, b, c, with a node dot at a. Slide 3's b sits left of its node, clear of the wire.
- **Share bars.** Slide 2's and the lab's share bars are all blue (voltage); the page used blue, red and green. The values in the bars are drawn in the page colour.
- **Bar labels.** A lab bar part 60 px wide or narrower carries no labels. The page used 44 px, but the widest value label measures 53 px. The live line gives every share.
- **Phasor arrows.** Each phasor arrow is drawn 5 px shorter so that its marker tip lands on its value.
- **Label positions.** Each of these was moved clear of a line or arrowhead:
  - slide 1: the resistor polarity marks 3 px right, and i1 and i2 7 px left;
  - slide 2: "i = 2 A" 4 px up;
  - slide 4: "Re (V)" above the axis, and V_R's name below its arrow.
- **Previous link.** "Previous: the wye–delta lecture" is added to the summary (the page names no previous lecture).
- **Model text.** The model text adds the build's disclosures: the dot spacing; figures schematic, not to scale; the phasor scales; angles to two decimals; the lab's ranges, bar and rounding.
- **Phasor colours (decision D4, 29 Dec 2026).** Every voltage phasor is blue, told apart by line style (V_s solid, V_R dashed, V_L and V_C dotted); the current red; impedances in the ink, Z_eq (a sum) and results orange. (Was: the page's V_R green, V_L and V_C orange.)

## Running circuit

| Quantity | Value |
|---|---|
| predict | 1 kΩ and 3 kΩ across 8 V |
| slide 1 | R1 = 4 Ω, R2 = 2 Ω, v_s = 12 V |
| slide 2 | 2, 4 and 6 Ω across 24 V |
| slide 3 | 10 kΩ + 10 kΩ from 5 V; 1.7 kΩ + 3.3 kΩ from 5 V; potentiometer α = 0.3 from 5 V |
| slide 4 | Z_R = 4 Ω, Z_L = j3 Ω, V_s = 10∠0° V; 3 Ω, j8 Ω, −j4 Ω |
| worked example | Z_R = 6 Ω, Z_C = −j8 Ω, V_s = 20∠0° V |
| lab | 24 V; 2, 4, 6 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `12 / 6 = 2 A` | slide 1: i | 12/(4 + 2) |
| `= 4 × 12 / 6 = 8 V` | slide 1: v1 | 4 × 12/6 |
| `2/12 × 24 = 4 V` | slide 2: v1 | 2/12 × 24 |
| `4 + 8 + 12 = 24 V` | slide 2: KVL | Σ R_k/R_eq × 24 |
| `5 × 10 / 20 = 2.5 V` | slide 3: equal halves | 5 × 10/20 |
| `a ratio of 0.66` | slide 3: design ratio | 3.3/5 |
| `= 0.3 × 5 = 1.5 V` | slide 3: potentiometer | 0.3 × 5 |
| `= 5∠36.87°` | slide 4: Z_eq | abs and angle of 4 + j3 |
| `= 8∠−36.87° V` | slide 4: V_R | 4/(4 + j3) × 10 |
| `= 6∠53.13° V` | slide 4: V_L | j3/(4 + j3) × 10 |
| `(6.4 − j4.8) + (3.6 + j4.8) = 10 V` | slide 4: KVL tip to tail | V_R + V_L |
| `8 + 6 = 14` | slide 4: magnitudes | abs(V_R) + abs(V_L) |
| `= 2∠−36.87° A` | slide 4: I (lags) | 10/(4 + j3) |
| `= 5∠53.13°` | slide 4: RLC Z_eq | 3 + j8 − j4 |
| `8 × 10 / 5 = 16 V` | slide 4: RLC abs(V_L) | abs(j8/(3 + j4) × 10) |
| `= 10∠−53.13°` | worked: Z_eq | 6 − j8 |
| `= 12∠53.13° V` | worked: V_R | 6/(6 − j8) × 20 |
| `= 16∠−36.87° V` | worked: V_C | −j8/(6 − j8) × 20 |
| `12 + 16 = 28 V` | worked: magnitudes | abs(V_R) + abs(V_C) |
| `= 2∠53.13° A` | worked: I (leads) | 20/(6 − j8) |
| `data-ans="9"` | exit 1 (V) | 3/4 × 12 |
| `data-ans="10"` | exit 2 (V) | 10/30 × 30 |
| `data-ans="3"` | exit 3 (kΩ) | (5 − 2)/(2/2) |
| `data-ans="8"` | exit 4 (V) | abs(j8/(6 + j8) × 10) |
| `4 V each` | experiment 1 | 12/3 |
| `18 V gives 3, 6 and 9 V` | experiment 3 | 3, 6, 9/18 × 18 |
| `12∠22.62° V` | your turn: V_L (done message) | j12 × 13/(5 + j12) |
| `in the RL divider the current lags by 36.87°; in the RC divider it leads by 53.13°` | summary phase line (item 22) | slide 4 and worked I |

## v2.0.9 (22 Dec 2026)
links only (22 Dec 2026, with the new lecture C12 Current Division v2.0.0): the summary's "Next in Week 3: current division." now links to C12 v2.0.0, and its Previous link points at C10 v2.0.9. No teaching content changed.

## v2.0.9 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.11, C2 v2.0.10, C3a v3.5.10, C3b v3.5.10, C4 v2.0.9, C5 v2.0.9, C6 v2.0.9, C7 v2.0.9, C8 v2.0.9, C9 v2.0.9, C10 v2.0.9, C11 v2.0.9, C12 v2.0.1). No teaching content changed.

## v2.0.9 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.11, C3a v3.5.11, C3b v3.5.11, C4 v2.0.10, C5 v2.0.9, C6 v2.0.9, C7 v2.0.9, C8 v2.0.9, C9 v2.0.9, C10 v2.0.9, C11 v2.0.9, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.9 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.13, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.10, C6 v2.0.10, C7 v2.0.9, C8 v2.0.9, C9 v2.0.9, C10 v2.0.9, C11 v2.0.9, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.9 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.9, C9 v2.0.9, C10 v2.0.9, C11 v2.0.9, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.9 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.9, C10 v2.0.9, C11 v2.0.9, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.9 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.9, C11 v2.0.9, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.9 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.9, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.9 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. … Stop and ask me only if a finding changes what a lecture teaches."

Changes (defect IDs from CQ_report_W03-04, PPR_report_W03-04, Visual_report_W03b-04; D-numbers from the Director gate summary of 29 Dec 2026).
- **D1** Your-turn problem (above), Check and Hint only, answers recomputed in tests/independent_check.py (`your_turn`).
- **D2** links: Previous C10 v2.1.0, Next C12 v2.1.0.
- **D3** the model text gives Z_C = jX_C with the signed reactance X_C = −1/(ωC) (the slides already show −j4 Ω and −j8 Ω).
- **D4 / SH-VIS-W34-02** slide 4 and the worked example: every voltage blue, told apart by line style, with keys that say so ("voltages: V_s solid, V_R dashed, V_L dotted"); the share rows in the side panel blue; impedances in the ink, Z_eq (a sum) and results orange; current red.
- **Item 22 / PPR-C11-001** the summary's phase line reads "in the RL divider the current lags by 36.87°; in the RC divider it leads by 53.13°. In general the net reactance decides: inductive, the current lags; capacitive, it leads."
- **VIS-C11-001** node b's label moved left, clear of the stage-2 ring; **VIS-C11-002** the V_R, V_L, V_C labels above the boxes lifted 6 px, clear of the boxes at 125 % zoom.
- **CQ-C11-001** the dots' current on slides 1 and 2 (SHOWN.s1.i, SHOWN.s2.i) and the "3.3 V" chip (SHOWN.s3.out) come from SHOWN; **CQ-C11-002** the unused pxV fields removed; **CQ-W34-X04** comments on inner functions and handlers; **X05** named constants (HALF_DIGIT, FLOAT_SLACK, EXACT, ANGLE_DP), checkModel's exit and experiment inputs from SHOWN and the exit data-ans.
- **SH-PPR-002** captions carry the screen's symbols (R_1, v_k, Z_eq …); notes.json "spoken" keeps the recorded words, so no clip is re-recorded. Item 13 arrows 6 px. **SH-SEC-006** meta "released" 2026-12-29. Experiment 4 renamed "Find R₂".
No other teaching content changed. Narration unchanged.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): SH-PPR-R2-001 / SH-PPR-R2-002 narration in words (s2_4, s2_5, s2_6, s2_7, s3_3, s3_5, s4_1, s5_1 re-recorded); CQ-W34-X08 the slide players in their own section; CQ-W34-X05 slide table, lab sliders from LAB.R; Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. Links: the links name C10 v2.1.1, C12 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C11: slide players from the shell's slidesOf() (SH-CQ-003m). No other words, numbers or narration changed. Links: the links name C10 v2.1.2, C12 v2.1.2.
