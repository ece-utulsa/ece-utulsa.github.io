# C15 · Thévenin and Norton Equivalent Circuits: slide spec v1.1.0 (repo copy for lecture_check)

**Design standard:** the page "Thévenin and Norton Equivalent Circuits: slide mockups" (artifact bb751e63-4039-4b41-ac31-3382041a84b3), version 1798035304-627d. Doug approved it for demo release ("demo release the thevenin/norton"). Scratch copy source.html: 105,237 bytes, SHA-256 a7cbd5ca6886d196f5c2f326ca195c0d2cce4bebb481c5432ba08464d4009e28, 23 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C14 Source Transformation v1.0.3 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the web-font link (the shell embeds its fonts), the Freeze dots button and the unused charge-dot code.

**Version:** v1.1.0, the Weeks 5 to 7 fix pass (section at the end).

**Lecture standard:** "ECE 2003 lecture standard: staged derivation", revision 27 (the Claude Doc master), including its rule "method by circuit type": slide 2 lists the three types, each with its numbered process, and slides 3 to 5 each name their type and number their steps to match. The Interactive Lecture Standard v1.0 (Dropbox) applies throughout.

**Briefing:** the parent session's build briefing for Week 5 C15 v1.0.0 (23 Dec 2026), with the principal's lecture rules:
- the phase stated for a current where AC appears (no AC on this page); one equation per line; time left to right;
- narration says "times" and "sub" (except the current symbols i₁, i₂, read "eye one" by the shared rule), and never voices a subscripted symbol: the notes say "the open-circuit voltage", "the voltage at node 1", "the controlling current";
- ℧ and "mhos" for a voltage-controlled source's gain, never S or siemens ("Hans Mayer at Siemens" names the company);
- voltage blue, current red, power green, with legends;
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C15_TheveninNorton/`, built file `Circuit_Lectures/Week_05/C15_Thevenin_and_Norton_v1.1.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 05/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Thévenin and Norton Equivalent Circuits", "ECE 2003 Circuit Analysis · Week 5 · C15" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** a circuit reads 16 V open and drives 2 A into a short; what current into an 8 Ω load? The answer: 1 A (R_Th = 8 Ω, 16/(8 + 8)).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. No charge dots (none on the page).

1. **Opening, Where the equivalent circuit comes from** (4 stages): Helmholtz 1853; Thévenin 1883; Mayer and Norton 1926; this lecture. Timeline left to right.
2. **Slide 1, The theorem: one line at the terminals** (5 stages): source and load; the terminal line v = V_oc − R_Th i by superposition; Thévenin V_Th = V_oc in series with R_Th; Norton I_N = I_sc in parallel with R_Th; three numbers, V_oc = R_Th I_sc.
3. **Slide 2, Three circuit types, a process for each** (4 stages): Type 1 (independent only: 1 V_oc, 2 I_sc, 3 R_Th with the sources off, checked by V_oc/I_sc); Type 2 (independent and dependent: 1 V_oc, 2 I_sc, 3 R_Th = V_oc/I_sc, dependent sources stay on); Type 3 (dependent only: V_oc = 0 and I_sc = 0; 1 test source, 2 the response, 3 R_Th = v_test/i_test); "first name the type, then follow its process".
4. **Slide 3, Type 1: independent sources only** (5 stages): 36 V, 6 Ω to node 1, 3 Ω down, 2 A into node 1, 6 Ω to a; step 1 V_oc = 16 V; step 2 I_sc = 2 A; step 3 R_Th = 8 Ω, checked 16/2; equivalents 16 V with 8 Ω, 2 A with 8 Ω.
5. **Slide 4, Type 2: independent and dependent sources** (5 stages): 24 V, 6 Ω to node 1 (i_x), 4 Ω down, 0.5i_x into node 1, 2 Ω to a; step 1 v_1 = 12 V = V_oc; step 2 v_1 = 6 V, I_sc = 3 A; step 3 R_Th = 12/3 = 4 Ω, not 4.4 Ω; equivalents 12 V with 4 Ω, 3 A with 4 Ω.
6. **Slide 5, Type 3: dependent sources only** (5 stages): 2 Ω from a to node 1, 4 Ω down, 0.25v_ab from node 1 down (gain 0.25 ℧); step 1 a 1 A test source; step 2 KCL and KVL, v_1 = 1 V, v_ab = 3 V; step 3 R_Th = 3 Ω, not 6 Ω; the equivalent is 3 Ω alone.
7. **Slide 6, Why it pays: changing the load** (5 stages): i_L = V_Th/(R_Th + R_L); 16 V and 8 Ω with 2, 4, 8, 12 and 24 Ω; the power peak 8 W at R_L = R_Th = 8 Ω, the matched load; the power inside R_Th is not the power inside the original.
8. **Summary and exit ticket** (no player): "What we determined", nine points, one equation per line; key equations one per row (five rows); "Previous: the source transformation lecture" (../Week_04/C14_Source_Transformation_v1.1.0.html); "Next in Week 5: C16 Thévenin and Norton: Harder Cases." with "C16 Thévenin and Norton: Harder Cases" linked to C16_Thevenin_and_Norton_Harder_Cases_v1.1.0.html (same folder); four questions with Check, 2 % tolerance (5 Ω; 0.5 A; 3 A; 4.4 Ω).
9. **Lab, Thévenin lab:** slide 3's circuit with a load, and its Thévenin equivalent with the same load; V_s 0–72 V in 1 V steps, I_s 0–6 A in 0.5 A steps, R_L 1–40 Ω in 1 Ω steps (start 36 V, 2 A, 8 Ω); readouts of the load's i, v and power in both; the live line V_Th, R_Th and i_L, one per line.
10. **Four experiments to hand in:** name, section and date; Both ways; Find the peak; Sources move V_Th only; Predict, then check; saved in the browser (key `ece2003-C15-worksheet`); Export writes C15_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural at −4 %, one clip per stage (33 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "mhos" is read "mohs";
- "terminal a", "terminals a and b" and "terminals, a and b" are read with "ay" (the letter, not the article);
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, or a picture that would mislead)

- **One equation per line.** Slide 3's "6 A + 2 A = 8 A into 6 ∥ 3 = 2 Ω" takes two lines (the right column's spacing goes from 24 to 22 px to fit); slide 4's "v_1 = 6 V, I_sc = 6/2 = 3 A" two lines; slide 5's "V_oc = 0, I_sc = 0", and "1 = 0.5v_1 + 0.5: v_1 = 1 V, v_ab = 3 V", over two and three lines; slide 2's Type 3 card "V_oc = 0 and I_sc = 0" two lines; slide 6's "i_L = V_Th/(R_Th + R_L), v_L = i_L R_L" and "P_L = v_L i_L peaks at R_L = R_Th = 8 Ω" two lines each; slide 1's Norton row and slide 5's step 2 row one equation per display line; the key equations' "V_Th = V_oc, I_N = I_sc" two rows; the lab's live line one equation per line, built from DOM nodes (no innerHTML).
- **Power green.** Slide 6's power bars, orange on the page, are green, the power colour of the key.
- **Lab readouts by quantity.** The page's "load: … A, … V" lines (orange) are split: current red, voltage blue, power green, for the original circuit and for the equivalent; the source values on the original circuit blue (V_s) and red (I_s); the caption "orange: the load current and voltage, …" becomes "load: its current, voltage and power, solved in the original circuit and in the equivalent." with a second line "The load power is greatest at R_L = R_Th = 8 Ω." (the page's "(most at 8 Ω)"); the lab gains a key (voltages, currents, power).
- **Slide 5's test-current arrow.** The page drew the 1 A arrow on the 2 Ω pointing from node 1 to a; the test source drives 1 A into terminal a, so the current flows from a to node 1 (KCL at node 1: 1 = v_1/4 + 0.25v_ab). The arrow is drawn from a to node 1, and its label moved 10 px clear of the head.
- **No Freeze dots button.** The page has no charge dots, so the button would do nothing.
- **Model text.** A second paragraph adds the build's disclosures: schematic figures, slide 1's terminal line a sketch, slide 6's power bars at 7 px per W, the lab's ranges and rounding.
- **Links.** "Previous" to C14 v1.0.3 and "Next in Week 5" (linked to C16 v1.0.0) are added to the summary.
- **Exit ticket.** Each wrong answer names the slide that teaches it (slide 1, 6, 1, 4); a box without a number is refused.
- **Labels off arrows.** Slide 1's current label i moved 10 px up, slide 4's i_x 8 px down and slide 6's i_L 10 px down, each clear of its arrow head (the page's labels touched the heads).
- **Lab rounding.** The page's fx chose one or two decimals from the unrounded value, so a value a hair under 10 printed "10.00" in one circuit and "10.0" in the other; the build judges the size after rounding to two decimals, so both print 10.0.
- **Slide 1's graph axes** are labelled "i (A)" and "v (V)" (the page wrote "i" and "v"), and "I_sc" moved 22 px left to sit under its point.

## Running circuit

| Quantity | Value |
|---|---|
| predict | 16 V open, 2 A shorted; load 8 Ω |
| slide 3 (Type 1), lab | 36 V through 6 Ω to node 1, 3 Ω down, 2 A into node 1, 6 Ω to a |
| slide 4 (Type 2) | 24 V through 6 Ω to node 1, 4 Ω down, 0.5i_x into node 1, 2 Ω to a |
| slide 5 (Type 3) | 2 Ω from a to node 1, 4 Ω down, 0.25v_ab from node 1 down; 1 A test source |
| slide 6 | 16 V with 8 Ω; loads 2, 4, 8, 12, 24 Ω |
| lab | 36 V, 2 A, 8 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `6 A + 2 A = 8 A` | slide 3: sources added at node 1 | 36/6 + 2 |
| `into 6 ∥ 3 = 2 Ω` | slide 3: parallel | 6 × 3/(6 + 3) |
| `16/(2 + 6) = 2 A` | slide 3: I_sc | nodal solve, shorted |
| `6 ∥ 3 + 6 = 8 Ω` | slide 3: R_Th, sources off | 2 + 6 |
| `16/2 = 8 Ω` | slide 3: check V_oc/I_sc | nodal V_oc / I_sc |
| `not 6 ∥ 4 + 2 = 4.4 Ω` | slide 4: the wrong R_Th | 6 × 4/10 + 2 |
| `= 12/3 = 4 Ω` | slide 4: R_Th by ratio | KCL with 0.5i_x, open and shorted |
| `= 6/2 = 3 A` | slide 4: I_sc | KCL with 0.5i_x, shorted |
| `= 3 V/1 A = 3 Ω` | slide 5: R_Th by a test source | KCL and KVL with 0.25v_ab |
| `not 2 + 4 = 6 Ω` | slide 5: the wrong R_Th | 2 + 4 |
| `1.33` | slide 6: i_L at 4 Ω (A) | 16/12 |
| `7.11` | slide 6: P_L at 4 Ω (W) | (16/12)² × 4 |
| `7.68` | slide 6: P_L at 12 Ω (W) | 0.8² × 12 |
| `peaks at R` | slide 6: the peak, 8 W at 8 Ω | 16²/(4 × 8) |
| `data-ans="5"` | exit 1 (Ω) | 10/2 |
| `data-ans="0.5"` | exit 2 (A) | 16/(8 + 24) |
| `data-ans="3"` | exit 3 (A) | 12/4 |
| `data-ans="4.4"` | exit 4 (Ω) | 6 ∥ 4 + 2 |
| `(72/6 + 2) × 2 = 28 V` | experiment 3 | (72/6 + 2) × (6 ∥ 3) |
| `10/(8 + 4) = 0.83 A` | experiment 4 | (24/6 + 1) × 2/(8 + 4) |

## v1.0.0 (23 Dec 2026)
First release, to match the page "Thévenin and Norton Equivalent Circuits: slide mockups" (version 1798035304-627d).

## v1.0.3 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's "Next" now reads "Next in Week 5: C16 Thévenin and Norton: Harder Cases" and links to C16 v1.0.0, and its Previous link points at C14 v1.0.3. No teaching content, narration or clip changed.

## v1.0.3 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.3, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v1.0.3 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v1.0.4
v1.0.4 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C14 v1.1.0, C16 v1.0.3. No teaching content changed; narration unchanged.

## v1.1.0 (30 Dec 2026): Weeks 5 to 7 fix pass
Doug, 30 Dec 2026: "build the ECE 2003 Circuits fixes for Weeks 5 to 7 (C15, C16, C17, C18) … as a draft pull request only". Fix list: 2026-12-29_Circuits_fix-list_Weeks05-07.md (item letters below are its own). Teaching, order, examples and numbers are unchanged.

- **A (shared repairs)** come from shell v07 (0.7.1, with its lecture kit and core v3), unchanged: worksheet limit and field-by-field loading (A1), caption boxes sized after the fonts load (A2), one redraw per chip press (A3), copied page logic removed (A4), exit ticket tolerance stated and met exactly (A5), the narration message clears (A6), named constants (A7), a Freeze motion button (A9), real subscripts (A10), 6 px arrows with smaller heads and labels clear of them (A11).
- **D5** figure orange #e65c00. **D7** "Clear my answers" on the worksheet.
- **D1** Your-turn problem (20 V through 4 Ω to node 1, 4 Ω down, 1 A into node 1, 3 Ω to a, 7 Ω load; V_Th = 12 V, R_Th = 5 Ω, i_L = 1 A, each ±0.02), Check and Hint only; answers and named mistakes recomputed in tests/independent_check.py. Experiment 4 renamed "Predict, then check".
- **D6** node x is node 1 and its voltage v_1 on the figures, equations, side panels, lab, model text and voice; the controlling current i_x keeps its name.
- Opening cards: letters a, b, + and − at 14 px outside the scaled drawings, clear of the captions (as in C14). Slide 6's ring clears the 12 Ω row.
