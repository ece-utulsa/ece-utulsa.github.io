# C13 · Linearity and Superposition: slide spec v1.1.5 (repo copy for lecture_check)

**Design standard:** the page "Linearity and Superposition: slide mockups" (artifact H2zrzLdW9CzNHXPcv2iJXj), version 1797974557-a5dd. The principal approved it, to be used as is. Scratch copy super_art.html: 88,150 bytes, SHA-256 0b76c752f9aaafadd9078dd5d6eee9e247eddb16c123c6a32afdfb9622fa99cf, 23 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C12 Current Division (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker, the "Hear:" button and the browser speech code.

**Version:** v1.0.1 is Doug's file name and the first release of C13; there is no earlier version.

**Briefing:** the parent session's build briefing for Week 4 C13 v1.0.1 (23 Dec 2026), with the principal's lecture rules:
- KCL/KVL derivations staged, with the KVL loop drawn where a slide derives with KVL; nodes labelled.
- A visible "What we determined" closing list; summary equations one per line.
- ℧ and "mhos" for admittance and conductance, never S or siemens.
- Voltage blue, current red, power green; charge dots red.
- The phase of the current stated where AC appears (no AC on this page); spoken "times" and "sub", except the current symbols i₁, i₂ (and primes), read "eye one", "eye two prime" by the shared rule.
- Labels never on arrows, curves or dashed lines; light theme first; readable at 1366×768 and 125 %.

Source folder `C13_Superposition/`, built file `Circuit_Lectures/Week_04/C13_Linearity_and_Superposition_v1.1.5.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 04/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Linearity and Superposition", no "C13"; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** a 12 V source alone gives 9 V at node A, a 2 A source alone gives 6 V. With both on, what is V_A? The answer: 15 V.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. Red charge dots show the current on slide 3 only (as on the page).

1. **Opening, Where superposition comes from** (4 stages):
   - Ohm (1827, v = iR);
   - Kirchhoff (1845, Σ i = 0 and Σ v = 0);
   - Helmholtz (1853, effects of several sources add, crediting du Bois-Reymond);
   - this lecture: linear elements, the linearity theorem, superposition one source at a time, and its two limits (it needs a linear circuit, and power does not superpose).
2. **Slide 1, Linear elements: homogeneity and additivity** (6 stages):
   - an element is linear when its defining relation obeys homogeneity and additivity; for a 4 Ω resistor, v = 4i, a straight line through the origin (the resistor's case);
   - homogeneity: 1 A gives 4 V, so 2 A gives 8 V;
   - additivity: 1 + 2 A gives 12 V;
   - L and C are linear: their relations use a derivative, which obeys both rules, though their v–i graph is not a line; a dependent source is linear: its output is a constant times its controlling voltage or current;
   - an independent source (12 V for any i) is an input, not a linear element;
   - a curved relation is nonlinear (diodes, transistors).
3. **Slide 2, The linearity theorem** (7 stages):
   - the circuit: 12 V through R1 = 4 Ω to node A, R2 = 12 Ω to the bottom node b, 2 A into node A;
   - KCL at A: in − out = 0, i1 + 2 − i2 = 0;
   - Ohm's law: i1 = (12 − V_A)/4, i2 = V_A/12;
   - substitute: (12 − V_A)/4 + 2 − V_A/12 = 0; solve: 5 = V_A/3, V_A = 15 V;
   - any source values: V_A = 0.75 V_s + 3 I_s;
   - the theorem: 9 V + 6 V = 15 V.
4. **Slide 3, Superposition: one source at a time** (7 stages):
   - I_s off (an open): the 12 V drives R1 and R2 in series;
   - V_A′ = 12 × 12/(4 + 12) = 9 V (voltage division);
   - V_s off (a short): R1 and R2 in parallel, Y_eq = 1/4 + 1/12 = 0.333 ℧;
   - V_A″ = I_s/Y_eq = 2/0.333 = 6 V (the voltage across the parallel pair);
   - V_A = 9 + 6 = 15 V;
   - a voltage source off is a short, a current source off an open; dependent sources stay on;
   - the four steps.
5. **Slide 4, Signs, and why power does not superpose** (6 stages):
   - i1′ = 0.75 A, in the arrow's direction;
   - i1″ = −1.5 A, against it;
   - i1 = −0.75 A, checked by (12 − 15)/4;
   - P = 15²/12 = 18.75 W;
   - 9²/12 + 6²/12 = 6.75 + 3 = 9.75 W, not 18.75 W;
   - the cross term 2 × 9 × 6/12 = 9 W.
6. **Slide 5, Worked example: two voltage sources** (6 stages):
   - 10 V through 2 Ω and 6 V through 4 Ω into node A, 4 Ω to the bottom;
   - 10 V alone: R2 ∥ R3 = 2 Ω, V_A′ = 5 V;
   - 6 V alone: R1 ∥ R3 = 1.33 Ω, V_A″ = 1.5 V;
   - V_A = 6.5 V;
   - KCL check at A, in − out = 0: (10 − 6.5)/2 + (6 − 6.5)/4 − 6.5/4 = 1.75 − 0.125 − 1.625 = 0 A;
   - the 6 V source doubled: 5 + 3 = 8 V.
7. **Summary and exit ticket** (no player):
   - "What we determined": eight points, all visible, one equation per line;
   - key equations, one per line (four rows);
   - "Previous: the current division lecture" (../Week_03/C12_Current_Division_v2.1.2.html);
   - "Next in Week 4: source transformation" (C14_Source_Transformation_v1.1.2.html, same week folder);
   - four questions with Check, 2 % tolerance, true minus accepted (9 V; 3 V; 32 W; 24 V).
8. **Lab, Superposition lab:**
   - V_s 0–24 V in 1 V steps, I_s 0–5 A in 0.5 A steps, R1 and R2 1–20 Ω in 1 Ω steps (start 12 V, 2 A, 4 Ω, 12 Ω); V_s on and I_s on switches (a source off is drawn as a short or an open);
   - readouts: V_A from V_s, from I_s, V_A, the power in R2 and, with both on, the one-source powers and their sum;
   - the bar of V_A, the part from V_s then the part from I_s;
   - live line "k1 = … ,  k2 = … Ω,  va = k1 × Vs + k2 × Is = … V".
9. **Four experiments to hand in:**
   - name, section and date;
   - four experiments (One at a time; Double a source; Power; Predict the parts), each with an answer box and "What you should see";
   - saved in the browser (key `ece2003-C13-worksheet`);
   - Export writes C13_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural at −4 %, one clip per stage (36 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "mhos" is read "mohs";
- "node A" is read "node Ay";
- "Y equivalent" is read "Y sub e q";
- "4 i" is read "4 times i", "L d i" "L times d i" and "C d v" "C times d v";
- G, I, R, Y, Z and v with 1 to 3 are read "R sub 1" and so on (not i: the current symbols are left to the shared rule);
- shared: "voltage(s)" is read "voltidge(s)"; i₁, i₂ with ′ or ″ are read "eye one", "eye one prime", "eye one double prime" and so on.

## Departures from the page (the principal's rules, or a picture that would mislead)

- **Colours by quantity.** The page coloured slides 3 to 5 and the lab by source (V_s blue, I_s red, results orange). Each voltage, current or power is now drawn in its quantity's colour: V_A″ and the sums of V_A blue (slide 3 stages 4 and 5, the worked example stages 3, 4 and 6, the lab's "from Iₛ" and "V_A"); i1′ and i1 red (slide 4 stages 1 and 3); the powers green (slide 4 stages 4 and 5, the lab's power readouts); the opening's "Σ v = 0" blue. Slide 3's bar of V_A is full blue in both parts, parted by a page-coloured gap, each value in the page colour; the lab's bar likewise, each part labelled V_s or I_s when at least 34 px wide (v1.1.0, VIS-C13-001; was a lighter blue for V_A″); slide 4's power bars solid green (VIS-C13-002; were paler). Slide 1's three v–i relations are all blue, told apart by line style: resistor solid, independent source dashed, nonlinear dotted (v1.1.0, decision D4; were blue, red and green). The keys under slides 3, 4 and 5 say what each colour now means.
- **Charge dots.** Red (current), not the page's blue, and spaced by the real branch currents at one scale (45 divided by the current in A, in the circuit's drawing units): 0.75 A with V_s alone, 1.5 A in R1 and 0.5 A in R2 with I_s alone. The page used 1, 3 and 1 units, so its left circuit's 0.75 A was drawn as dense as the right circuit's 0.5 A.
- **Nodes labelled.** Slide 2's bottom node, marked with a dot on the page, is named b; V_A is measured from it (model text). No KVL derivation on the page, so no KVL loop is drawn.
- **Layout.** Slide 2's substituted KCL equation at 15 px (it ran 20 px past the figure); slide 3's "open" moved right of the open terminals (it lay over "R₂ 12 Ω"); slide 4's power chart 20 px left (its first label ran past the figure); the lab's source current value moved left of its circle (2.5 A ran into the readouts); the lab's slider names wrapped so V_s and I_s stay on one line. Slide 1's "resistor, 4 Ω" moved 8 px right and 3 px up, off the end of its line; slide 2's i₁ moved 8 px down, clear of its arrowhead; slide 2's stage 7 lines moved 6 px up, inside the figure at 125 %. The page's "V_s" and "I_s" (slide 3's key and chips) are written V<sub>s</sub>, I<sub>s</sub> (Vₛ, Iₛ on the chips).
- **Previous link.** "Previous: the current division lecture" is added to the summary (the page names no previous lecture).
- **Next link.** From v1.0.7, "Next in Week 4: source transformation" links to C14 Source Transformation v1.0.0 in the same folder.
- **Model text.** The model text adds the build's disclosures: V_A's reference node; the dot spacing; figures schematic; the scales of slide 1's graph and the bars; the rounding of 0.333 ℧ and 1.33 Ω; the lab's ranges, bar and rounding.
- **Exit ticket.** Each wrong answer names the slide that teaches it (slide 2, 4, 4, 2); a box without a number is refused.

## Running circuit

| Quantity | Value |
|---|---|
| predict | 9 V from 12 V alone, 6 V from 2 A alone |
| slide 1 | 4 Ω resistor; 12 V source |
| slides 2 to 4 | V_s = 12 V, R1 = 4 Ω, R2 = 12 Ω, I_s = 2 A into node A |
| worked example | 10 V through 2 Ω, 6 V through 4 Ω, 4 Ω to the bottom |
| lab | 12 V, 2 A, 4 Ω, 12 Ω (start), both on |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `1 + 2 A gives 12 V` | slide 1: additivity | 4 × (1 + 2) |
| `i₁ + 2 − i₂ = 0` | slide 2: KCL at A, in − out = 0 | (12 − 15)/4 + 2 − 15/12 = 0 |
| `KCL at A: in − out = 0` | slide 2 stage 2 heading | briefing 2026-12-30 |
| `0.75 = 12/(4 + 12) and 3 Ω = 4 × 12/(4 + 12)` | slide 2: k1, k2 | R2/(R1 + R2), R1R2/(R1 + R2) |
| `12 V gives 0.75 × 12 = 9 V;  2 A gives 3 × 2 = 6 V;  9 + 6 = 15 V` | slide 2: the parts | k1 × 12, k2 × 2 |
| `= 1/4 + 1/12 = 0.333 ℧` | slide 3: Y_eq | 1/4 + 1/12 |
| `= 2 / 0.333` | slide 3: V_A″ | 2/Y_eq = 6 V |
| `= 15 V, as slide 2 found` | slide 3: V_A | 9 + 6 |
| `= 0.75 − 1.5 = −0.75 A` | slide 4: i1 | 0.75 + (−1.5) |
| `= 15²/12 = 18.75 W` | slide 4: P | 15²/12 |
| `= 6.75 + 3 = 9.75 W` | slide 4: sum of powers | 9²/12 + 6²/12 |
| `2 × 9 × 6/12 = 9 W` | slide 4: cross term | 2 V_A′ V_A″/R2 |
| `= 10 × 2/(2 + 2) = 5 V` | worked: V_A′ | 10 (4 ∥ 4)/(2 + 4 ∥ 4) |
| `= 6 × 1.33/(4 + 1.33) = 1.5 V` | worked: V_A″ | 6 (2 ∥ 4)/(4 + 2 ∥ 4) |
| `= 1.75 − 0.125 − 1.625 = 0 A` | worked: KCL at A, in − out | (10 − 6.5)/2 + (6 − 6.5)/4 − 6.5/4 |
| `check, KCL at A: (10 − 6.5)/2 + (6 − 6.5)/4 − 6.5/4` | worked: KCL check line | 1.75 − 0.125 − 1.625 = 0 |
| `= 5 + 3 = 8 V` | worked: 6 V doubled | 5 + 2 × 1.5 |
| `data-ans="9"` | exit 1 (V) | 0.75 × 8 + 3 × 1 |
| `data-ans="3"` | exit 2 (V) | 4 + (−1) |
| `data-ans="32"` | exit 3 (W) | (3 + 1)² × 2 |
| `data-ans="24"` | exit 4 (V) | 0.75 × 24 + 3 × 2 |
| `= 12 × 3/9 = 4 V` | experiment 4: V_A′ | 12 × 3/(6 + 3) |
| `the voltage across the parallel pair: the source current over Y<sub>eq</sub>` | slide 3 stage 4 side panel (PPR-C13-003) | V_A″ = I_s/Y_eq = 2/(1/3) = 6 V |
| `V_A′ = 20 × 20/(5 + 20) = 16 V; V_A″ = 3 × (5 ∥ 20) = 3 × 4 = 12 V; V_A = 16 + 12 = 28 V` | your turn (done message) | 20 R2/(R1 + R2); 3 R1R2/(R1 + R2); sum |

## v1.0.1 (23 Dec 2026)
links only (23 Dec 2026, with C1–C12 re-recorded): the summary's Previous link points at C12 v2.0.2. Its narration already used the shared speech rules. No teaching content changed.

## v1.0.7 (23 Dec 2026)
links only (with C14 Source Transformation v1.0.0): the summary's "Next in Week 4: source transformation" now links to `C14_Source_Transformation_v1.1.2.html`. No teaching content, narration or clip changed (the clips are those of v1.0.1).

## v1.0.7 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.7, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v1.0.7 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.7, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v1.0.7 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.7, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v1.0.7 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.7, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v1.0.7 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.

## v1.1.0 (29 Dec 2026): Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. … Stop and ask me only if a finding changes what a lecture teaches."

Changes (defect IDs from CQ_report_W03-04, PPR_report_W03-04, TSR_W03b-04_b, Visual_report_W03b-04; D-numbers from the Director gate summary of 29 Dec 2026; item 24 of the fix list).
- **Item 24 / PPR-C13-001** linearity defined by homogeneity and additivity, with the straight v–i line as the resistor's case; L and C linear because a derivative obeys both rules; a dependent source linear because its output is a constant times its control. Slide 1 title, stage 1 and 4 figure text and side panel, summary first point, model text. Clips s2_1 and s2_4 re-recorded (Libby).
- **PPR-C13-002** opening stage 4: "its two limits: it needs a linear circuit, and power does not superpose" (screen and clip s1_4, re-recorded).
- **PPR-C13-003** slide 3 stage 4: "voltage across the parallel pair: v_a″ = I_s / Y_eq" on the figure and in the side panel, in place of "current division (C12)"; clip s4_4 re-recorded.
- **D1** Your-turn problem (slide 2's circuit with V_s = 20 V, R1 = 5 Ω, I_s = 3 A, R2 = 20 Ω; v_a′ = 16 V, v_a″ = 12 V, v_a = 28 V, each ±0.05 V; Check and Hint only; named mistakes 4 V for v_a′, 60 V and 75 V for v_a″, 64 V for v_a), answers recomputed in tests/independent_check.py (`your_turn`).
- **D2** links: Previous C12 v2.1.0, Next C14 v1.1.0. **D4 / SH-VIS-W34-02** slide 1's v–i relations all blue by line style, with a key that says so. **D6** v_a kept.
- **VIS-C13-001** the v_a bar's two parts full blue, parted by a gap and labelled (slide 3 and lab); **VIS-C13-002** slide 4's one-source power bars solid green; **VIS-C13-003** the i-axis title below the tick "3"; **VIS-C13-004** "open" and "short" clear of their rings, the right-hand R₁ label clear of its zigzag, "sum: 9.75 W" clear of the axis; **VIS-C13-005** slide 3 stages 6 and 7 lines below the bar's subscripts.
- **CQ-C13-001** one helper share(x, Ra, Rb) in place of vdiv and idiv; **CQ-W34-X04** comments on inner helpers and handlers; **X05** named constants, checkModel inputs from S3, SHOWN and LAB_DEF, the exit answers against data-ans; **X08** slides() in STAGED SLIDES.
- **SH-PPR-002** captions carry the screen's symbols; notes.json "spoken" keeps the recorded words of every clip not re-recorded. Item 12 chips with real subscripts. Experiment 4 renamed "Predict the parts". **SH-SEC-006** meta "released" 2026-12-29.
Narration: four clips re-recorded (s1_4, s2_1, s2_4, s4_4); every other clip unchanged.


## v1.1.1
v1.1.1 — Round-2 fix round, part B (30 Dec 2026): PPR-C13-R2-001 Helmholtz 1853: "a paper on how currents spread through conductors, applied to experiments on animal electricity" (panel and s1_3; source D. H. Johnson, Proc. IEEE 91(4):636–640, 2003, in the spec); PPR-C13-R2-002 s6_5 grouped by voice ("6.5 minus 10, over 2"); VIS-C13-R2-001 the power chart's axis drawn over the bars' halos; CQ-W34-X05 Y_DP and the slide 2 third from SHOWN, slide table (s1_3, s6_5 re-recorded); Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. Links: the links name C12 v2.1.1, C14 v1.1.1.

Source for the opening's 1853 Helmholtz claim (PPR-C13-R2-001): D. H. Johnson, "Origins of the equivalent circuit concept: the voltage-source equivalent," Proceedings of the IEEE, vol. 91, no. 4, pp. 636–640, 2003. The paper's subject as the lecture states it: how currents spread through conductors, applied to experiments on animal electricity; the credit to Emil du Bois-Reymond is kept.


## v1.1.2
v1.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C13: shell changes only. No other words, numbers or narration changed. Links: the links name C12 v2.1.2, C14 v1.1.2.


## v1.1.4
v1.1.4 — links only (30 Dec 2026, with C20 v2.0.0 Op-Amp Circuits, Doug: "Op Amp Circuits good to go"): Previous/Next links point at the current files (C1 v2.1.4, C2 v2.1.4, C4 v2.1.4, C3a v3.6.12, C3b v3.6.12, C5 v2.1.4, C6 v2.1.4, C7 v2.1.4, C8 v2.1.4, C9 v2.1.4, C10 v2.1.4, C11 v2.1.4, C12 v2.1.4, C13 v1.1.4, C14 v1.1.4, C15 v2.0.7, C16 v2.0.6, C16b v1.0.4, C17 v2.0.5, C18 v2.0.3, C18b v1.0.1, C21 v1.0.9, C22 v1.0.9; C20 v2.0.0). No teaching content changed; narration unchanged.

## v1.1.5
v1.1.5 — small changes (30 Dec 2026, with C13 Linearity and Superposition v1.1.5, C14 Source Transformation v1.1.5 and C30 s-Domain Circuit Analysis v1.0.7, small changes, placed after C20 Op-Amp Circuits v2.0.0; Doug: they go live once they pass their checks), briefing 2026-12-30_ClaudeCode_briefing_ECE2003-C13-C14-C30_small-changes (Doug: "Yes to all three"): node a, v_a, v_a′ and v_a″ become node A, V_A, V_A′ and V_A″ everywhere (slides 2 to 5, side panels, predict, summary, key equations, exit ticket, lab readout and live line, experiments, Your turn, model text). Slide 2 stage 2 "KCL at A: in − out = 0", i₁ + 2 − i₂ = 0; stage 4 (12 − V_A)/4 + 2 − V_A/12 = 0; V_A = 15 V. Slide 5 (worked example) check, KCL at A: (10 − 6.5)/2 + (6 − 6.5)/4 − 6.5/4 = 1.75 − 0.125 − 1.625 = 0 A (SHOWN.worked.kcl and its self-check in the new order). Clips s3_2, s3_4 (slide 2 stages 2 and 4) and s6_5 (slide 5 stage 5) re-recorded; the respelling of node A is "node ay" as before. No answer changed. Previous/Next links point at the current files (C1 v2.1.5, C2 v2.1.5, C4 v2.1.5, C3a v3.6.13, C3b v3.6.13, C5 v2.1.5, C6 v2.1.5, C7 v2.1.5, C8 v2.1.5, C9 v2.1.5, C10 v2.1.5, C11 v2.1.5, C12 v2.1.5, C13 v1.1.5, C14 v1.1.5, C15 v2.0.8, C16 v2.0.7, C16b v1.0.5, C17 v2.0.6, C18 v2.0.4, C18b v1.0.2, C20 v2.0.1, C21 v1.0.10, C22 v1.0.10; C25 v1.0.7, C25b v2.0.4, C26 v1.0.8, C26b v2.0.2, C27 v1.0.7, C28 v1.0.7, C29 v1.0.7, C30 v1.0.7, C31 v1.0.7, C32 v1.0.7).

Key numbers checked again for this version (briefing equations): (12 − 15)/4 + 2 − 15/12 = −0.75 + 2 − 1.25 = 0; (10 − 6.5)/2 + (6 − 6.5)/4 − 6.5/4 = 1.75 − 0.125 − 1.625 = 0; V_A = 15 V and 6.5 V unchanged. The bottom node keeps the name b (the briefing renames node a only); slide 1's additivity labels v_a + v_b (two inputs, not node a) are unchanged.
