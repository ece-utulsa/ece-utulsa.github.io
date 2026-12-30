# C20 · Op-Amp Circuits: slide spec v1.0.1 (repo copy for lecture_check)

**Design standard:** the page "C20 Op-Amp Circuits" slide mockups (artifact ec667539-4cd2-40ab-a1a2-b1724a4cd561), version 1798208084-bb5c. Scratch copy C20_Op_Amp_Circuits_v1.0.4_mockups.html: 182,663 bytes, SHA-256 47bff5e9…e5283336, 25 Dec 2026. Checked by two student readers and a second look, every finding fixed; Doug approved demo releases on 25 Dec 2026, with his notation v_n and v_p for the inverting and non-inverting input voltages.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C17 Node-Voltage Analysis v1.0.1 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the web-font link (the shell embeds its fonts) and the exit ticket's "Answers (mockup only: for your review)".

**Version:** v1.0.1 is the first release of C20; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master), including "method by circuit type" (slide 1 lists the three op-amp circuit types; slides 2 to 6 each name their type and number their steps: 1 the ideal rules, 2 KCL at n, 3 solve, 4 the rail check). The Interactive Lecture Standard v1.0 (Dropbox) applies throughout.

**Briefing:** the parent session's build briefing for Week 8 C20 v1.0.1 (25 Dec 2026), with the principal's lecture rules:
- one equation per line; direction stated for every current (DC, so no phase), and "flows against its arrow" when negative;
- narration writes symbols as spoken ("v sub n", "eye sub n", "times");
- ℧ never S (C20 has no conductance);
- voltage blue, current red, power green, with legends; results and rail checks orange;
- the model stated: ideal op-amp, clipping at exactly ±V_CC, schematic not to scale;
- schematics: no wire through an element, junction dots only where three or more meet, labels clear, − input on top, rail labels away from the inputs, real subscripts, schematic text at least 13 px;
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C20_OpAmp/`, built file `Circuit_Lectures/Week_08/C20_Op_Amp_Circuits_v1.0.4.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 08/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Op-Amp Circuits", "ECE 2003 Circuit Analysis · Week 8 · C20" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** v_o = A(v_p − v_n), A = 2 × 10⁵, output at 5 V; how far apart are the inputs? The answer: 25 µV, so small that we call it 0.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. No charge dots (none on the page).

1. **Opening, What an op-amp is** (4 stages): the 741 chip, its pins and its symbol; the two supplies ±V_CC and KCL for the whole op-amp (the ground pin carries no current; the output current returns by the supply pins); the rails; this lecture.
2. **Slide 1, The ideal op-amp: two rules, three types** (5 stages): the symbol, − input on top; open loop v_o = A(v_p − v_n), A = 2 × 10⁵, linear only while |v_p − v_n| ≤ 75 µV at ±15 V (the transfer curve); i_n = i_p = 0; v_n = v_p with negative feedback and the output inside the rails; the three types (input at −, input at +, inputs at both).
3. **Slide 2, Type 1: the inverting amplifier, and what the rails do** (7 stages): 0.8 V, R_in = 4 kΩ, R_f = 20 kΩ, ±12 V; step 1 v_n = v_p = 0; step 2 KCL at n, i = 0.2 mA from the source towards n, then towards the output; step 3 v_o = v_n − iR_f = −4 V, gain −5; step 4 |−4 V| ≤ 12 V, linear while |v_s| ≤ 2.4 V; finite gain G = −K/(1 + (1 + K)/A), v_o = −3.99988 V, v_n = 20.0 µV; v_s = 3 V: ideal −15 V, past the rail v_o = −12 V, v_n = 0.5 V, i = 0.625 mA (0.75 mA if n stayed at 0).
4. **Slide 3, Type 1 with three inputs: the summing amplifier** (5 stages): 1 V/30 kΩ, 0.5 V/20 kΩ, −0.2 V/12 kΩ, R_f = 60 kΩ, ±15 V; v_n = 0; i_a = 33.33 µA, i_b = 25.00 µA, i_c = −16.67 µA; KCL i_f = 41.67 µA, v_o = −2.5 V, weights −2, −3, −5; rails: |−2.5 V| ≤ 15 V, v_c may run from −3.7 V to 2.3 V.
5. **Slide 4, Type 2: the non-inverting amplifier, the follower and loading** (6 stages): 3 V, 10 kΩ and 20 kΩ divider to +, R_in = 5 kΩ, R_f = 10 kΩ; step 1 v_p = 2 V (i_p = 0, divider current 0.1 mA; 2 V behind 6.67 kΩ); steps 2, 3 v_n = 2 V, i = 0.4 mA from the output towards n, v_o = 6 V, gain 3 (2 from v_s); the follower, gain 1; loading: 5 V behind 10 kΩ into 10 kΩ gives 2.5 V and 0.25 mA direct, 5 V and 0.5 mA from the op-amp through a follower, 0 from the source.
6. **Slide 5, Type 3: the difference amplifier** (7 stages): v_a = 1 V, v_b = 1.5 V, 10 kΩ, 40 kΩ, 10 kΩ, 40 kΩ, ±15 V; v_p = 1.2 V, i_3 = 30 µA; KCL at n, i_1 = i_2 = −20 µA; v_o = 2 V; in symbols v_o = (R_2/R_1)(v_b − v_a); common mode 1 V: v_p = 0.8 V, 20 µA, v_o = 0; unbalanced (R_3 = 20 kΩ, R_4 = 30 kΩ): v_p = 0.9 V, v_o = 0.5 V; common mode v_p = 0.6 V, v_o = −1 V.
7. **Slide 6, Type 3 with two op-amps** (5 stages): 0.5 V, R_1 = 10 kΩ, R_f1 = 30 kΩ, R_2 = 15 kΩ, R_3 = 10 kΩ, R_f2 = 30 kΩ; v_n1 = v_n2 = 0; KCL at n1: i_1 = i_f1 = 50 µA, v_o1 = −1.5 V; KCL at n2: i_2 = −100 µA, i_3 = 50 µA, i_f2 = −50 µA, v_o2 = +1.5 V; rails at both outputs; finite gain v_n1 = 7.5 µV, v_n2 = −7.5 µV; op-amp 1 sinks 150 µA.
8. **Summary and exit ticket** (no player): "What we determined", one equation per line; key equations; "Previous: C18 Mesh-Current Analysis" (../Week_07/C18_Mesh_Current_Analysis_v1.0.2.html); "Next: C21 Effective Values and Complex Power (Week 10; Week 9 is spring break)" linked (../Week_10/C21_Effective_Values_and_Complex_Power_v1.0.1.html); four questions with Check, 2 % tolerance (−0.45; 10; 0.2; 1.5), each wrong answer naming its slide.
9. **Lab, Inverting-amplifier lab:** slide 2's amplifier; v_s −5 to 5 V in 0.1 V steps, R_in 1 to 20 kΩ, R_f 1 to 60 kΩ, V_CC 5 to 15 V in 1 V steps (start 0.8 V, 4 kΩ, 20 kΩ, ±12 V); readouts v_n, i, v_o, the gain and the rail state; live lines (KCL at n, the current's direction, v_o, and either the finite-gain v_n at A = 2 × 10⁵ or, when clipped, v_n re-solved with i_n = 0); when the output clips, the readouts, the state line and the live box turn orange and say so in words ("Clipped: v_o is held at −12 V, not the ideal −15 V.").
10. **Four experiments to hand in:** name, section and date; Find the edge; The positive rail; Which way does the current flow?; Your turn; saved in the browser (key `ece2003-C20-worksheet`); Export writes C20_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural, one clip per stage (39 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "kilohms" is read "kilo ohms" (as C11); "op-amp(s)" "op amp(s)"; "741" "seven forty-one";
- "sub a", "sub b", "sub c" (lower case) are read "sub ay", "sub bee", "sub see" (as C10); "sub C C" "sub see see"; "sub o" "sub oh";
- shared: "voltage(s)" is read "voltidge(s)"; current symbols are written "eye sub n", "eye sub one" in the notes.

## Departures from the page (the principal's rules, or a picture that would mislead)

- **One equation per line.**
  - Slide 1's figure at stage 4, "|v_p − v_n| ≤ 75 µV, so call it 0: v_n = v_p", takes two lines (the lines below move 23 px down, inside the figure).
  - Slide 2's figure at stage 7, "v_s = 3 V: ideal v_o = −15 V", takes two lines (the lines below move 23 px down).
  - Slide 3's figure at stage 4, "KCL, i_n = 0: i_f = i_a + i_b + i_c", takes two lines and the figure grows 23 px (viewBox 420 → 443).
  - Side-panel results break at each equation: slide 2's "Step 4" (", that is |v_s| ≤ 2.4 V"), "Finite gain A" and "Past the rail" ("With n at 0 V" on its own line); slide 3's "Step 4"; slide 4's follower row (", so R_f/R_in = 0") and "Loading" ("With a follower:" on its own line, as "Direct:"); slide 5's "Common mode" and "Unbalanced"; slide 6's "Step 4: rails at every output".
  - Four summary points (Two ideal rules, Open loop, Type 2, Difference amplifier) and the last one (slide 2's example on its own line), and the experiments' answers, break at each equation.
  - The lab's live lines put each condition ("KCL at n, i_n = 0:", "i_n = 0 still:", "finite A = 2 × 10⁵:") on its own line.
- **Labels clear and inside their figures** (no overlapping or clipped labels):
  - slide 2: the tail of the R_f current arrow moves 16 px right (x 258 → 274; the tip stays), so stage 7's "0.5 V" no longer sits 3 px under it;
  - slide 4's loading figure: the source labels "v_s" and "5 V" move 4 px right, inside the figure (they ran 2 px past its left edge);
  - lab: the figure's view widens 16 units on the left and 8 on the right (viewBox "−16 0 704 352"; nothing in it moves), so a negative source value ("−4.5 V") and the clipped gain line ("gain v_o/v_s = −5.88: clipped, not linear") stay inside it.
- **Colour.** Slide 4's "i_p = 0, so no drop across it" is red, as every other current label (ink on the page).
- **Lab.** Readouts are output elements with spoken values ("0.8 volts", "4 kilohms", "plus and minus 12 volts").
- **Inline styles** the page set on the predict box and the summary links are classes (the build allows no inline styles).
- **Links.** "Previous" links to C18 v1.0.1; "Next" links to C21 v1.0.1 in the Week 10 folder (released with this lecture).
- **Kept as the page has them (flagged):**
  - givens, questions, instructions and the model text stay as sentences;
  - the predict box keeps "v_p − v_n = 5 V/(2 × 10⁵) = 25 µV" as one chain;
  - slide 4 names its last step "Solve, and the rail check", without "Step 4";
  - the model text says numbers are rounded to four significant figures at most, while the lab prints three.

## Running circuit

| Quantity | Value |
|---|---|
| predict, slide 1 | A = 2 × 10⁵; ±15 V |
| slide 2 (Type 1), lab | 0.8 V, R_in = 4 kΩ, R_f = 20 kΩ, ±12 V; then 3 V |
| slide 3 (Type 1, summing) | 1 V/30 kΩ, 0.5 V/20 kΩ, −0.2 V/12 kΩ, R_f = 60 kΩ, ±15 V |
| slide 4 (Type 2) | 3 V, 10 kΩ, 20 kΩ to +, R_in = 5 kΩ, R_f = 10 kΩ, ±15 V; loading 5 V, 10 kΩ, 10 kΩ |
| slide 5 (Type 3) | 1 V, 1.5 V, R_1 = 10 kΩ, R_2 = 40 kΩ, R_3 = 10 kΩ, R_4 = 40 kΩ, ±15 V; then R_3 = 20 kΩ, R_4 = 30 kΩ |
| slide 6 (two op-amps) | 0.5 V, 10 kΩ, 30 kΩ, 15 kΩ, 10 kΩ, 30 kΩ, ±15 V |

## Key numbers

| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `= 25 µV` | predict: v_p − v_n | 5/A |
| `= 75 µV` | slide 1: linear band at ±15 V | 15/A |
| `i = 0.2 mA` | slide 2: current | nullor nodal solve |
| `= −4 V` | slide 2: v_o | nullor nodal solve |
| `≤ 2.4 V` | slide 2: linear range of v_s | V_CC/(R_f/R_in) |
| `−3.99988 V` | slide 2: v_o, finite A | finite-gain nodal solve |
| `20.0 µV` | slide 2: v_n, finite A | finite-gain nodal solve |
| `−4.9997` | slide 2: G at A = 10⁵ | finite-gain nodal solve |
| `−4.99997` | slide 2: G at A = 10⁶ | finite-gain nodal solve |
| `ideal −15 V` | slide 2: ideal output at 3 V | nullor nodal solve |
| `0.5 V: not a virtual ground` | slide 2: v_n at the rail | nodal solve with v_o fixed at −12 V |
| `= 0.625 mA` | slide 2: current at the rail | nodal solve with v_o fixed at −12 V |
| `= 0.75 mA` | slide 2: current if n stayed at 0 V | 3/4 |
| `= 33.33 µA` | slide 3: i_a | nullor nodal solve |
| `= 25.00 µA` | slide 3: i_b | nullor nodal solve |
| `= −16.67 µA` | slide 3: i_c | nullor nodal solve |
| `= 41.67 µA` | slide 3: i_f | nullor nodal solve |
| `= −2.5 V` | slide 3: v_o | nullor nodal solve |
| `= 2.3 V` | slide 3: v_c at the −15 V rail | v_o(v_c) = −15 solved |
| `= −3.7 V` | slide 3: v_c at the +15 V rail | v_o(v_c) = +15 solved |
| `= 0.1 mA` | slide 4: divider current | nullor nodal solve |
| `2 V behind 6.67 kΩ` | slide 4: Thévenin seen from + | R₁‖R₂ |
| `= 0.4 mA` | slide 4: current in R_in | nullor nodal solve |
| `= 6 V` | slide 4: v_o | nullor nodal solve |
| `= 0.25 mA` | slide 4: load current, direct | divider |
| `= 0.5 mA` | slide 4: load current through a follower | nullor nodal solve |
| `= 1.2 V` | slide 5: v_p | nullor nodal solve |
| `= 30 µA` | slide 5: i_3 | nullor nodal solve |
| `= −20 µA` | slide 5: i_1 | nullor nodal solve |
| `= 0.8 V` | slide 5: v_p, common mode | nullor nodal solve |
| `= 0.9 V` | slide 5: v_p, unbalanced | nullor nodal solve |
| `= 0.6 V` | slide 5: v_p, unbalanced common mode | nullor nodal solve |
| `= −1 V` | slide 5: v_o, unbalanced common mode | nullor nodal solve |
| `= 50 µA` | slide 6: i_1 | two-op-amp nullor solve |
| `= −1.5 V` | slide 6: v_o1 | two-op-amp nullor solve |
| `= −100 µA` | slide 6: i_2 | two-op-amp nullor solve |
| `= −50 µA` | slide 6: i_f2 | two-op-amp nullor solve |
| `= +1.5 V` | slide 6: v_o2 | two-op-amp nullor solve |
| `= 7.5 µV` | slide 6: v_n1, finite A | two-op-amp finite-gain solve |
| `= −7.5 µV` | slide 6: v_n2, finite A | two-op-amp finite-gain solve |
| `sinks 150 µA` | slide 6: op-amp 1 output current | KCL at output 1 |
| `data-ans="-0.45"` | exit 1 (V) | nodal solve at the +9 V rail |
| `data-ans="10"` | exit 2 (V) | clipped at +10 V |
| `data-ans="0.2"` | exit 3 (V) | nullor nodal solve |
| `data-ans="1.5"` | exit 4 (V) | nullor nodal solve |
| `≤ 1.67 V` | experiment 1: edge | 10/6 |
| `= 0.0286 V` | experiment 1: v_n at 1.7 V | rail re-solve |
| `= −0.75 V` | experiment 2: v_n at −3 V | rail re-solve |
| `= −1.13 mA` | experiment 2: i at −3 V | rail re-solve, 3 figures |
| `= −0.5 mA` | experiment 3: i at −2 V | nullor nodal solve |
| `= 0.375 V` | experiment 4: v_n at 3.5 V | rail re-solve |

## v1.0.1 (25 Dec 2026)
First release, to match the page "C20 Op-Amp Circuits" slide mockups (version 1798208084-bb5c). Departures as listed above.

(25 Dec 2026) summary Next linked to C21 Effective Values and Complex Power v1.0.1 (../Week_10/C21_Effective_Values_and_Complex_Power_v1.0.1.html), released with this lecture; still v1.0.1.

## v1.0.1 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v1.0.2
v1.0.2 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C18 v1.0.3, C21 v1.0.2. No teaching content changed; narration unchanged.


## v1.0.3
v1.0.3 — links only (round-2 fix round, part B, 30 Dec 2026): the links name C18 v1.0.4, C21 v1.0.3. No teaching content changed; narration unchanged.


## v1.0.4
v1.0.4 — links only (round-3 fix round, 30 Dec 2026): the links name C18 v1.0.5, C21 v1.0.4. No teaching content changed; narration unchanged.
