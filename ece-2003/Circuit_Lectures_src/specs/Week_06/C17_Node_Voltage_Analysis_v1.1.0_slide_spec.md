# C17 · Node-Voltage Analysis: slide spec v1.1.0 (repo copy for lecture_check)

**Design standard:** the page "C17 Node-Voltage Analysis" slide mockups (artifact ae5921d8-81ec-4941-8768-dae3404b4a58), version 1798056553-67a2, approved by Doug for demo release in Week 6. Scratch copy C17_Node_Voltage_Analysis_v1.0.2_mockups.html: 121,933 bytes, SHA-256 d3c2b84375c4f8bca1aca8fdfaa8ac5b9be783cfcae621c18711b8db1e6d0526, 25 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C16 Thévenin and Norton: Harder Cases v1.0.1 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Version:** v1.1.0, the Weeks 5 to 7 fix pass (section at the end).

**Lecture standard:** "ECE 2003 lecture standard: staged derivation", revision 32 (the Claude Doc master), including "method by circuit type" (slide 2 lists the four types, each with its numbered process, and slides 3 to 6 each name their type and number their steps to match), numbered node voltages v₁, v₂, v₃ (revisions 29 and 31) and seven content slides allowed for C17 (revision 29). The Interactive Lecture Standard v1.0 (Dropbox) applies throughout.

**Briefing:** the parent session's build briefing for Week 6 C17 v1.0.1 (25 Dec 2026), with the principal's lecture rules:
- one equation per line; time left to right;
- DC throughout, so no phase: every current's direction is stated instead (its arrow, and "flows against its arrow" when negative);
- narration says "times" and "sub", writes current symbols as "eye one", and never voices a subscripted voltage: the notes say "the voltage at node 1", "the control voltage";
- ℧ for conductance and a voltage-controlled source's gain, spoken "mhos", never S or siemens;
- voltage blue, current red, power green, with legends; no wire through any element;
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C17_NodeVoltage/`, built file `Circuit_Lectures/Week_06/C17_Node_Voltage_Analysis_v1.1.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 06/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Node-Voltage Analysis", "ECE 2003 Circuit Analysis · Week 6 · C17" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** node 1 at 16 V and node 2 at 8 V joined by 4 Ω; how much current, which way? The answer: 2 A from node 1 to node 2, (16 − 8)/4 = 2 A.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. No charge dots (none on the page).

1. **Opening, Where node-voltage analysis comes from** (4 stages): Kirchhoff 1845; Maxwell 1873; Ho, Ruehli and Brennan 1975 (modified nodal analysis, the basis of SPICE); this lecture. Timeline left to right.
2. **Slide 1, The idea: KCL, written in node voltages** (5 stages): nodes; the reference node at 0 V; node voltages v₁ and v₂; Ohm's law in node voltages, i = (v₁ − v₂)/4; KCL at n − 1 = 2 nodes.
3. **Slide 2, Four circuit types, a process for each** (5 stages): Type 1 current sources only (1 KCL at each node, 2 Ohm's law, 3 solve G v = i); Type 2 a voltage source to the reference (1 it fixes its node, v_k = V_s, 2 KCL at the rest, 3 solve); Type 3 a voltage source between two nodes (1 a supernode, 2 KCL for it and the source equation, 3 solve); Type 4 dependent sources (1 treat it as a source, 2 its control in v's, 3 substitute and solve); always first the reference node and the labels v₁, v₂, ….
4. **Slide 3, Type 1: current sources only** (5 stages): 10 A into node 1, 2 Ω, 4 Ω between the nodes, 8 Ω, 1 A out of node 2; step 1 KCL at nodes 1 and 2; step 2 Ohm's law; step 3 0.75v₁ − 0.25v₂ = 10, −0.25v₁ + 0.375v₂ = −1, v₁ = 16 V, v₂ = 8 V, i₁ = 8 A, i₂ = 2 A, i₃ = 1 A; G v = i by inspection.
5. **Slide 4, Type 2: a voltage source to the reference** (5 stages): 30 V fixes v₁ = 30 V; 2 Ω, 5 Ω, 8 Ω, 4 Ω, 2 A into node 3; KCL at nodes 2 and 3; v₂ = 20 V, v₃ = 12 V; currents 5, 4, 1 and 3 A; the matrix with the fixed row.
6. **Slide 5, Type 3: the supernode** (5 stages): 9 A into node 1, 4 Ω, 8 V from node 1 (−) to node 2 (+), 5 Ω, 8 Ω, 2 Ω; supernode KCL 9 = i₁ + i₂ + i₃; source equation v₂ − v₁ = 8; KCL at node 3; v₁ = 12 V, v₂ = 20 V, v₃ = 4 V; the source carries 6 A from node 1 to node 2.
7. **Slide 6, Type 4: dependent sources** (5 stages): 11 A into node 1, 2 Ω, 8 Ω with v_x across it, 4 Ω, 0.25v_x into node 2 (gain 0.25 ℧); KCL at nodes 1 and 2; v_x = v₁ − v₂; v₁ = 20 V, v₂ = 12 V, v_x = 8 V, 2 A from the source; G no longer symmetric (−0.375).
8. **Slide 7, Check it: every type at once, and the power balance** (5 stages): 2 A into node 1, 1 Ω, 2v₀ from node 1 (+) to node 2, 4 Ω with v₀ across it, 2 Ω from node 1 to node 3, 8 Ω from node 2 to node 3, 13 V at node 3; type 2: v₃ = 13 V; types 3 and 4: v₁ − v₂ = 2v₀, v₀ = v₂, so v₁ = 3v₂; 4.875v₂ = 10.125; v₁ = 6.23 V, v₂ = 2.08 V, v₃ = 13 V; resistors absorb 38.82, 1.08, 22.91 and 14.91 W, total 77.73 W; the sources deliver 12.46, 61.75 and 3.51 W; power bars to scale (1.8 px per W).
9. **Summary and exit ticket** (no player): "What we determined", ten points, one equation per line; key equations one per row (eight rows); "Previous: C16 Thévenin and Norton: Harder Cases" (../Week_05/C16_Thevenin_and_Norton_Harder_Cases_v1.1.0.html); "Next: C18 Mesh-Current Analysis" (../Week_07/C18_Mesh_Current_Analysis_v1.1.0.html); four questions with Check, 2 % tolerance (1 ℧; −12 V; 8 V; 3), each wrong answer naming its slide.
10. **Lab, Node-voltage lab:** slide 3's circuit with live node voltages and currents; I₁ 0–20 A in 1 A steps, I₂ 0–4 A in 0.5 A steps, R₂ 1–20 Ω in 1 Ω steps (start 10 A, 1 A, 4 Ω), R₁ = 2 Ω and R₃ = 8 Ω fixed; the live G v = i; live lines (KCL at node 1, KCL at node 2, G₁₁, G₂₂), one equation per line; a warning when a current is negative.
11. **Four experiments to hand in:** name, section and date; Both ways; Stop drawing current; Change one resistor; Predict, then check; saved in the browser (key `ece2003-C17-worksheet`); Export writes C17_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural, one clip per stage (39 clips). Slide 7 clip 4 has a spoken form with its decimals in words (the written form read at 77 words a minute).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "mhos" is read "mohs"; "Ruehli" "Roolee";
- shared: "voltage(s)" is read "voltidge(s)"; current symbols are written "eye one" in the notes.

## Departures from the page (the principal's rules, or a picture that would mislead)

- **One equation per line.** Slide 3's three currents (one line on the page) take three lines; slide 7's figure text "types 3 and 4: v₁ − v₂ = 2v₀ = 2v₂, so v₁ = 3v₂" becomes three lines and its side row "v₁ − v₂ = 2v₀ = 2v₂" two; the lab's caption takes four lines; the experiments' answers break at each equation.
- **Slide 3's currents appear at stage 4**, where the narration gives them (stage 5 on the page). The figure grows 22 px to fit.
- **Slide 7's power axis** ends inside its figure (on the page it ran past the right edge).
- **Lab.** The negative-current warning takes two lines so it stays inside the figure; the readout column and separator move 10 px right, so the I₂ label ("3.5 A") clears the separator; the live matrix uses true minus signs; readouts are output elements with spoken values ("10 amperes", "4 ohms").
- **Model text.** A second paragraph adds the build's disclosures: schematic figures, the lab's ranges and rounding, a negative current flows against its arrow.
- **Inline styles** the page set on figure parts are classes (the build allows no inline styles).
- **Links.** "Previous" to C16 v1.0.1 and "Next" to C18 v1.0.1 are added to the summary.
- **Kept as the page has them (flagged):** the node voltages shown in orange as results (as C16); the live lab lines uncoloured; experiment instructions that set several sliders stay as sentences.

## Running circuit

| Quantity | Value |
|---|---|
| predict | 16 V and 8 V across 4 Ω |
| slide 3 (Type 1), lab | 10 A into node 1, 2 Ω, 4 Ω between, 8 Ω, 1 A out of node 2 |
| slide 4 (Type 2) | 30 V at node 1, 2 Ω, 5 Ω, 8 Ω, 4 Ω, 2 A into node 3 |
| slide 5 (Type 3) | 9 A into node 1, 4 Ω, 8 V from node 1 (−) to node 2 (+), 5 Ω, 8 Ω, 2 Ω |
| slide 6 (Type 4) | 11 A into node 1, 2 Ω, 8 Ω (v_x), 4 Ω, 0.25v_x into node 2 |
| slide 7 (all types) | 2 A, 1 Ω, 2v₀, 4 Ω (v₀), 2 Ω, 8 Ω, 13 V |
| lab | 10 A, 1 A, 4 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `(16 − 8)/4 = 2 A` | predict | slide 3 MNA |
| `>0.75<` | slide 3: G₁₁ (℧) | G by inspection |
| `>0.375<` | slide 3: G₂₂ (℧) | G by inspection |
| `= 16 V` | slide 3: v₁ | real MNA |
| `= 8 V` | slide 3: v₂ | real MNA |
| `>0.825<` | slide 4: G₂₂ (℧) | G by inspection |
| `i: 5, 4, 1 and 3 A` | slide 4: currents | real MNA |
| `= 20 V` | slide 4: v₂; slide 5: v₂; slide 6: v₁ | real MNA |
| `= 12 V` | slide 4: v₃; slide 5: v₁; slide 6: v₂ | real MNA |
| `= 4 V` | slide 5: v₃ | real MNA |
| `the source carries 6 A from node 1 to node 2` | slide 5: source current | MNA branch current |
| `gain 0.25 ℧` | slide 6: VCCS gain | given |
| `>−0.375<` | slide 6: G₂₁ (℧), not symmetric | page matrix solved here, against MNA |
| `4.875` | slide 7: supernode coefficient (℧) | (1 + 1/2)·3 + 1/4 + 1/8 |
| `10.125` | slide 7: right side (A) | 4.875 v₂ from MNA |
| `= 6.23 V` | slide 7: v₁ | real MNA with the VCVS |
| `= 2.08 V` | slide 7: v₂ | real MNA with the VCVS |
| `38.82` | slide 7: 1 Ω absorbs (W) | v²/R |
| `22.91` | slide 7: 2 Ω absorbs (W) | v²/R |
| `14.91` | slide 7: 8 Ω absorbs (W) | v²/R |
| `total 77.73 W` | slide 7: total absorbed | Σ v²/R = Σ delivered |
| `12.46` | slide 7: current source delivers (W) | 2 A · v₁ |
| `61.75` | slide 7: 13 V source delivers (W) | MNA branch current |
| `3.51` | slide 7: dependent source delivers (W) | MNA branch current |
| `data-ans="1"` | exit 1 (℧) | 1/2 + 1/4 + 1/4 |
| `data-ans="-12"` | exit 2 (V) | MNA |
| `data-ans="8"` | exit 3 (V) | MNA |
| `data-ans="3"` | exit 4 (equations) | (5 − 1) − 1 |
| `at node 1, 10 = 8 + 2 A.` | experiment 1 | lab MNA, 10 A, 1 A, 4 Ω |
| `= 17.14 V` | experiment 2: v₁ | lab MNA, I₂ = 0 |
| `= 11.43 V` | experiment 2: v₂ | lab MNA, I₂ = 0 |
| `= 0.625 ℧` | experiment 3: G₁₁ | G by inspection, R₂ = 8 Ω |
| `= 16.89 V` | experiment 3: v₁ | lab MNA, R₂ = 8 Ω |
| `= 4.44 V` | experiment 3: v₂ | lab MNA, R₂ = 8 Ω |

## v1.0.1 (25 Dec 2026)
First release, to match the page "C17 Node-Voltage Analysis" slide mockups (version 1798056553-67a2). Departures as listed above.

## v1.0.1 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v1.0.2
v1.0.2 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C16 v1.0.3, C18 v1.0.3. No teaching content changed; narration unchanged.

## v1.1.0 (30 Dec 2026): Weeks 5 to 7 fix pass
Doug, 30 Dec 2026: "build the ECE 2003 Circuits fixes for Weeks 5 to 7 (C15, C16, C17, C18) … as a draft pull request only". Fix list: 2026-12-29_Circuits_fix-list_Weeks05-07.md (item letters below are its own). Teaching, order, examples and numbers are unchanged.

- **A (shared repairs)** come from shell v07 (0.7.1, with its lecture kit and core v3), unchanged: worksheet limit and field-by-field loading (A1), caption boxes sized after the fonts load (A2), one redraw per chip press (A3), copied page logic removed (A4), exit ticket tolerance stated and met exactly (A5), the narration message clears (A6), named constants (A7), a Freeze motion button (A9), real subscripts (A10), 6 px arrows with smaller heads and labels clear of them (A11).
- **D5** figure orange #e65c00. **D7** "Clear my answers" on the worksheet.
- **D1** Your-turn problem (9 A into node 1, 2 Ω and 4 Ω down, 6 V between the nodes with + at node 2; v_1 = 10 V, v_2 = 16 V, i_V = 4 A, each ±0.02), Check and Hint only; answers and named mistakes recomputed in tests/independent_check.py. Experiment 4 renamed "Predict, then check".
- Slides 4 and 5: i_1, i_3 and "reference, 0 V" moved clear of the arrows and the ground symbol.
