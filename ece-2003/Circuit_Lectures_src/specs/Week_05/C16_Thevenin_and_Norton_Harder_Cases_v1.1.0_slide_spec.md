# C16 · Thévenin and Norton: Harder Cases: slide spec v1.1.0 (repo copy for lecture_check)

**Design standard:** the page "C16 Thévenin and Norton: Harder Cases" slide mockups (artifact c6c92125-040b-4273-b5f9-30155675145f), version 1798056424-4944. Doug approved it for demo release in Week 5 ("c16 good send for demo release and move it to week 5"). Scratch copy C16_Thevenin_and_Norton_Harder_Cases_v1.0.0_mockups.html: 144,886 bytes, SHA-256 12393d221d5930e15d7086827909b7e091005bfc3d557eac15ddd71ffade832f, 23 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C15 Thévenin and Norton v1.0.2 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Version:** v1.1.0, the Weeks 5 to 7 fix pass (section at the end).

**Lecture standard:** "ECE 2003 lecture standard: staged derivation", revision 31 (the Claude Doc master), including "method by circuit type" (rev 27: slide 1 lists the three types, each with its numbered process, and slides 2 to 6 each name their type and number their steps to match) and the Weeks 5 to 7 order with C16's scope (rev 28: harder dependent-source circuits; V_Th with Z_Th and I_N with Z_N in phasor form; the phase of every current stated). The Interactive Lecture Standard v1.0 (Dropbox) applies throughout.

**Briefing:** the parent session's build briefing for Week 5 C16 v1.0.0 (23 Dec 2026), with the principal's lecture rules:
- the phase always stated for a current (slides 5 and 6: I_sc and I_N with their angles, and "I_N lags V_Th by …");
- one equation per line; time left to right;
- narration says "times" and "sub", and never voices a subscripted symbol: the notes say "the open-circuit voltage", "the voltage at node 1", "the controlling current", "the Thévenin impedance";
- ℧ for admittance, conductance and a voltage-controlled source's gain, spoken "mhos", never S or siemens;
- Z_Th and R_Th notation as the page writes it; Y_N in rectangular form only;
- voltage blue, current red, power green, with legends;
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C16_TheveninNortonHarder/`, built file `Circuit_Lectures/Week_05/C16_Thevenin_and_Norton_Harder_Cases_v1.1.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 05/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Thévenin and Norton: Harder Cases", "ECE 2003 Circuit Analysis · Week 5 · C16" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** a circuit reads V_oc = 10∠0° V open and I_sc = 2∠−30° A into a short; what is its Thévenin impedance? The answer: 5∠30° Ω = 4.33 + j2.5 Ω (divide the magnitudes, subtract the angles).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. No charge dots (none on the page).

1. **Opening, Where dependent sources and phasor equivalents come from** (4 stages): Steinmetz 1893 (AC by algebra, impedance in place of R); Mayer 1926 (the tube as a current source set by its grid voltage); the transistor 1947 (transistor models, Type 2 and Type 3 circuits); this lecture. Timeline left to right.
2. **Slide 1, Three circuit types, four dependent sources** (5 stages): Type 1 (1 V_oc, 2 I_sc, 3 R_Th with the sources off, checked by V_oc/I_sc); Type 2 (1 V_oc, 2 I_sc, 3 R_Th = V_oc/I_sc, solve the control again); Type 3 (V_oc = 0 and I_sc = 0; 1 test source, 2 the response, 3 R_Th = v_test/i_test); the four dependent sources by what sets them, with gain units (none, Ω, ℧, none) and the slide that uses each; phasors: the same steps with Z_Th = V_oc/I_sc complex.
3. **Slide 2, Type 2: a source set by a current elsewhere** (5 stages): 18 V, 3 Ω to node 1, 6 Ω down carrying i_x, 6i_x (gain 6 Ω) in series with 4 Ω to a; step 1 v_1 = 12 V, i_x = 2 A, V_oc = 24 V; step 2 KCL at node 1, v_1 = 6 V, i_x = 1 A, I_sc = 3 A; step 3 R_Th = 24/3 = 8 Ω, not 6 Ω; equivalents 24 V with 8 Ω, 3 A with 8 Ω.
4. **Slide 3, Type 2: when the short leaves two unknown nodes** (5 stages): 30 V, 5 Ω to node 1, 20 Ω down, 2 Ω to node 2, 0.25v_1 from node 2 down (gain 0.25 ℧), 3 Ω to a; step 1 v_2 = 0.5v_1, v_1 = 12 V, V_oc = 6 V; step 2 KCL at nodes 1 and 2, v_1 = 10 V, v_2 = 3 V, I_sc = 1 A; step 3 R_Th = 6 Ω, not 9 Ω; equivalents 6 V with 6 Ω, 1 A with 6 Ω; the dependent current 3 A open, 2.5 A shorted.
5. **Slide 4, Type 3: a negative Thévenin resistance** (5 stages): 2 Ω from a to node 1, 8 Ω down carrying i_x, 3i_x up into node 1, 4 Ω from a down; step 1 a 1 V test source, i₃ = 0.25 A; step 2 KCL at node 1, v_1 = 2 V, i₁ = −0.5 A, i_test = −0.25 A; step 3 R_Th = −4 Ω, not 2.86 Ω; what it means: the circuit delivers 0.25 W, 3i_x supplies 1.5 W, the resistors absorb 1.25 W.
6. **Slide 5, Phasor Thévenin and Norton equivalents** (6 stages): 20 cos 1000t V, 4 Ω to node 1, 250 µF down (−j4 Ω), 3 mH to a (j3 Ω); Type 1 in phasors; step 1 V_oc = 10 − j10 = 14.14∠−45° V; step 2 I_sc = 2 − j6 = 6.325∠−71.57° A, lagging the source by 71.57°; step 3 Z_Th = 2 + j1 = 2.236∠26.57° Ω, checked by V_oc/I_sc; both equivalents (Y_N = 0.4 − j0.2 ℧); V_Th = I_N Z_Th on a voltage plane and a current plane drawn to scale, I_N lagging V_Th by 26.57°, with v_Th(t) and i_N(t).
7. **Slide 6, Type 2 in phasor form: a dependent source at ω** (5 stages): the same source, 4 Ω and capacitor, 0.5V_1 (gain none) in series with 4 mH (j4 Ω) to a; step 1 V_oc = 1.5V_1 = 15 − j15 = 21.21∠−45° V; step 2 KCL at node 1, V_1 = 16 + j8 V, I_sc = 3 − j6 = 6.708∠−63.43° A; step 3 Z_Th = 3 + j1 = 3.162∠18.43° Ω, not 2 + j2 Ω; both equivalents (Y_N = 0.3 − j0.1 ℧), the check |V_Th| = |I_N||Z_Th| and ∠V_Th = ∠I_N + ∠Z_Th.
8. **Summary and exit ticket** (no player): "What we determined", eleven points, one equation per line; key equations one per row (seven rows); "Previous: C15 Thévenin and Norton" (../Week_05/C15_Thevenin_and_Norton_v1.1.0.html); "Next: C17 Node-Voltage Analysis." with "C17 Node-Voltage Analysis" linked to ../Week_06/C17_Node_Voltage_Analysis_v1.1.0.html; four questions with Check, 2 % tolerance (−5 Ω; 9 Ω; 2 A; −53.13°), each wrong answer naming its slide.
9. **Lab, Dependent-source lab: one circuit, three types:** slide 3's circuit with a load, and its Thévenin equivalent with the same load; V_s 0–60 V in 1 V steps, g 0–1 ℧ in 0.05 ℧ steps, R_L 1–40 Ω in 1 Ω steps (start 30 V, 0.25 ℧, 6 Ω); the type named (V_s = 0 makes it Type 3, g = 0 Type 1); R_Th by V_oc/I_sc when both are nonzero, from a test source otherwise, with a warning that says which; readouts of the load's i, v and power in both; the live line, one equation per line.
10. **Four experiments to hand in:** name, section and date; Both ways; Make it Type 3; Make it Type 1; Predict, then check; saved in the browser (key `ece2003-C16-worksheet`); Export writes C16_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural, one clip per stage (35 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "mhos" is read "mohs"; "phasor(s)" "fayzer(s)"; "cosine" "cosign";
- "terminal a", "from a to" and "from a through" are read with "ay" (the letter, not the article);
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, or a picture that would mislead)

- **One equation per line.** Slide 1's Type 3 card "V_oc = 0 and I_sc = 0" takes two lines (the card's lower lines move down to fit); slide 4's first side row "V_oc = 0 and I_sc = 0" two lines; the summary points "Phasor form" and "Norton impedance" break at each equation; experiments 2, 3 and 4's answers break at each equation.
- **Labels off arrows and lines.** Slide 2's i_x moved 5 px right and I_sc above its arrow; slide 3's I_sc 7 px left, its V_oc label 6 px left and the circuit 4 px left, clear of the separator; slide 4's i_x 5 px right, i₃ 7 px right, i_test 6 px down and i₁ 8 px down; slide 5's I_sc 7 px right (each label on the page touched its arrow head, the short or the separator).
- **Slide 5's phasor planes.** Grid lines start at the axes (on the page they ran through the tick labels), the real axes reach past the last tick so their heads clear "15" and "4", "real (V)" and "real (A)" sit beyond the last grid line, and "j (V)" and "j (A)" clear the axis heads. The scale is unchanged (11 px per V, 27 px per A).
- **Model text.** The page's claim that readouts show three significant figures is corrected (they show up to four), and a second paragraph adds the build's disclosures: schematic figures, slide 5's phasor planes to scale, the lab's ranges and rounding.
- **Lab rounding.** A readout is cut to 12 significant figures before its rounding, so a value that lands on a half (for example 0.2375 A at 38 V, 0.25 ℧, 26 Ω) prints the same in the original circuit and in its equivalent.
- **Lab readouts** are output elements with spoken values ("30 volts", "0.25 mhos", "6 ohms").
- **Font sizes** the page set with style attributes on figure text are classes (the build allows no inline styles).
- **Links.** "Previous" points to C15 v1.0.2, published with this lecture; "Next" links to C17 v1.0.0 in the Week 6 folder (v1.0.2).
- **Node names (Doug, 26 Dec 2026: v_x becomes v₁ everywhere, v_y becomes v₂, to match his other lectures).** Nodes x and y are nodes 1 and 2 on slides 2 to 6 and in the lab, in every figure, side panel, narration clip and the model text, including the dependent-source labels (0.25v₁, 0.5V₁, g·v₁); slide 4's v₁ shares the slide with i₁, which Doug accepts. Slide 1's generic dependent-source labels μv_x, ri_x, gv_x and βi_x stay, as the textbook writes them, and i_x stays wherever it is a controlling current.
- **Kept as the page has them (flagged):** the lab's readout table keeps its three columns; the side rows that define several quantities in a sentence stay as sentences.

## Running circuit

| Quantity | Value |
|---|---|
| predict | 10∠0° V open, 2∠−30° A shorted |
| slide 2 (Type 2) | 18 V through 3 Ω to node 1, 6 Ω down (i_x), 6i_x and 4 Ω to a |
| slide 3 (Type 2), lab | 30 V through 5 Ω to node 1, 20 Ω down, 2 Ω to node 2, 0.25v_1 from node 2 down, 3 Ω to a |
| slide 4 (Type 3) | 2 Ω from a to node 1, 8 Ω down (i_x), 3i_x up into node 1, 4 Ω from a down; 1 V test source |
| slide 5 (Type 1, phasors) | 20∠0° V, 4 Ω to node 1, −j4 Ω down, j3 Ω to a; ω = 1000 rad/s |
| slide 6 (Type 2, phasors) | 20∠0° V, 4 Ω to node 1, −j4 Ω down, 0.5V_1 and j4 Ω to a |
| lab | 30 V, 0.25 ℧, 6 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `5∠30° Ω = 4.33 + j2.5 Ω` | predict: Z_Th | 10∠0° / 2∠−30° |
| `= 24/3 = 8 Ω` | slide 2: R_Th by ratio | MNA with 6i_x, open and shorted; test current |
| `not 3 ∥ 6 + 4 = 6 Ω` | slide 2: the wrong R_Th | MNA, dependent source off |
| `= 6/1 = 6 Ω` | slide 3: R_Th by ratio | MNA with 0.25v_1; test current |
| `not 5 ∥ 20 + 2 + 3 = 9 Ω` | slide 3: the wrong R_Th | MNA, g = 0 |
| `= −0.25 A` | slide 4: i_test | MNA with 3i_x and a 1 V source |
| `= 1/(−0.25) = −4 Ω` | slide 4: R_Th | 1/i_test; 1 A test current |
| `(2 + 8) = 2.86 Ω` | slide 4: the wrong R_Th | 4 ∥ 10 |
| `= 1.25 W` | slide 4: resistors absorb | Σ i²R |
| `0.75 A × 2 V = 1.5 W` | slide 4: 3i_x delivers | 3i_x v_1 |
| `= 10 − j10 V` | slide 5: V_oc | complex MNA |
| `14.14∠−45° V` | slide 5: V_oc, polar | |V_oc|, ∠V_oc |
| `6.325∠−71.57° A` | slide 5: I_sc = I_N | complex MNA, shorted |
| `= 2.236∠26.57° Ω` | slide 5: Z_Th | test current; V_oc/I_sc |
| `0.4 − j0.2 ℧` | slide 5: Y_N | 1/Z_Th |
| `21.21∠−45° V` | slide 6: V_oc | complex MNA with 0.5V_1 |
| `16 + j8 V` | slide 6: V_1 shorted | complex MNA, shorted |
| `= 3 − j6 = 6.708∠−63.43° A` | slide 6: I_sc | complex MNA, shorted |
| `= 3 + j1 Ω = 3.162∠18.43° Ω` | slide 6: Z_Th | V_oc/I_sc; test current |
| `0.3 − j0.1 ℧` | slide 6: Y_N | 1/Z_Th |
| `not 2 + j2 Ω` | slide 6: the wrong Z_Th | MNA, dependent source off |
| `data-ans="-5"` | exit 1 (Ω) | 2/(−0.4) |
| `data-ans="9"` | exit 2 (Ω) | slide 3 MNA, g = 0 |
| `data-ans="2"` | exit 3 (A) | |10/(3 + j4)| |
| `data-ans="-53.13"` | exit 4 (°) | ∠(10/(3 + j4)) |
| `Both give 0.5 A, 3 V and 1.5 W` | experiment 1 | MNA with the load; equivalent |
| `= 9 Ω = 5 ∥ 20 + 2 + 3` | experiment 3 | MNA, g = 0 |
| `= 12/(6 + 4) = 1.2 A` | experiment 4 | MNA at 60 V, 4 Ω |

## v1.0.0 (23 Dec 2026)
First release, to match the page "C16 Thévenin and Norton: Harder Cases" slide mockups (version 1798056424-4944).

## v1.0.2 (25 Dec 2026)
Links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's "Next: C17 Node-Voltage Analysis" now links to C17 v1.0.0 in the Week 6 folder; its Previous link now points at C15 v1.0.2 (links-only round of the same release). No teaching content, narration or clip changed.

## v1.0.2 (26 Dec 2026)
node names (26 Dec 2026, Doug's ruling: v_x becomes v_1 and v_y becomes v_2, to match his other lectures): nodes x and y are nodes 1 and 2 on slides 2 to 6 and in the lab, in every figure, side panel and the model text, including the dependent-source labels (0.25v_1 on slide 3, 0.5V_1 on slide 6, g·v_1 in the lab) and the KCL lines ("node 1:", "node 2:"); narration clips s3_1–s3_3, s4_1–s4_3, s5_1, s5_3, s6_1–s6_3 and s7_1–s7_3 re-rendered. Slide 1's generic labels μv_x, ri_x, gv_x and βi_x and the controlling current i_x are unchanged. No number changed. Previous/Next links point at the current files.


## v1.0.3
v1.0.3 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C15 v1.0.4, C17 v1.0.2. No teaching content changed; narration unchanged.

## v1.1.0 (30 Dec 2026): Weeks 5 to 7 fix pass
Doug, 30 Dec 2026: "build the ECE 2003 Circuits fixes for Weeks 5 to 7 (C15, C16, C17, C18) … as a draft pull request only". Fix list: 2026-12-29_Circuits_fix-list_Weeks05-07.md (item letters below are its own). Teaching, order, examples and numbers are unchanged.

- **A (shared repairs)** come from shell v07 (0.7.1, with its lecture kit and core v3), unchanged: worksheet limit and field-by-field loading (A1), caption boxes sized after the fonts load (A2), one redraw per chip press (A3), copied page logic removed (A4), exit ticket tolerance stated and met exactly (A5), the narration message clears (A6), named constants (A7), a Freeze motion button (A9), real subscripts (A10), 6 px arrows with smaller heads and labels clear of them (A11).
- **D5** figure orange #e65c00. **D7** "Clear my answers" on the worksheet.
- **D1** Your-turn problem (16 V through 4 Ω to node 1, 4 Ω down carrying i_x, 2i_x V with + toward a, 1 Ω to a; V_oc = 12 V, I_sc = 3 A, R_Th = 4 Ω, each ±0.02), Check and Hint only; answers and named mistakes recomputed in tests/independent_check.py. Experiment 4 renamed "Predict, then check".
- **D4** the phasor figures keep voltage blue and current red with their key; the side panels match: Z_Th is a result (orange, was voltage blue), V_Th = I_N Z_Th is a voltage (blue, was power green).
- Slide 3 stage 3 is not split: its figure shows both KCL equations and their solution as one step.
