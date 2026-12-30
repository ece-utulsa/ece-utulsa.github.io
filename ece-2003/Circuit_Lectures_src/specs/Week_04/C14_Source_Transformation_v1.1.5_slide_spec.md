# C14 · Source Transformation: slide spec v1.1.5 (repo copy for lecture_check)

**Design standard:** the page "Source Transformation: slide mockups" (artifact EDmNrBSrPxCnbw9JraXTrX), version 1797983145-b4e9. Scratch copy source.html: 83,674 bytes, SHA-256 e6e1cd5a1d89b19810acba404943334a2f5b51819ead6186e674dd3d4bbf4b2d, 23 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C13 Linearity and Superposition (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Version:** v1.0.5, links only; v1.0.0 was the first release of C14.

**Briefing:** the parent session's build briefing for Week 4 C14 v1.0.1 (23 Dec 2026), with the principal's lecture rules:
- the phase stated for a current where AC appears; one equation per line; time left to right;
- narration says "times" and "sub" (except the current symbols i₁, i₂, read "eye one" by the shared rule), and "the source voltage", "the source current", never a subscripted symbol;
- ℧ and "mhos" for admittance, never S or siemens;
- voltage blue, current red, power green, with legends;
- light theme first; readable at 1366×768 and 125 %.

Source folder `C14_SourceTransformation/`, built file `Circuit_Lectures/Week_04/C14_Source_Transformation_v1.1.5.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 04/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Source Transformation", "ECE 2003 Circuit Analysis · Week 4 · C14" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** 12 V in series with 4 Ω feeds a 4 Ω load; replaced by 3 A in parallel with 4 Ω, does the load current change? The answer: no, 1.5 A either way.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. No charge dots (none on the page).

1. **Opening, Where source transformation comes from** (4 stages): Helmholtz 1853; Thévenin 1883; Mayer and Norton 1926; this lecture.
2. **Slide 1, Equivalent at the terminals** (5 stages): equivalent circuits; KVL V_s − R i − v = 0, with the loop drawn on the figure (through the source, R, and across a–b); the line v = 12 − 4i; open 12 V and short 3 A; a 4 Ω load at 1.5 A and 6 V.
3. **Slide 2, The current form, and the transform** (5 stages): KCL I_s = v/R + i; v = R I_s − R i; the same line when V_s = R I_s (12 V = 4 Ω × 3 A); the transform I_s = V_s/R with the same R; the check with 4 Ω.
4. **Slide 3, Equivalent only at the terminals** (5 stages): open, both 12 V; inside, 0 W against 36 W; shorted, 36 W against 0 W; what to leave out; ideal sources have no transform.
5. **Slide 4, Worked example: repeated transforms** (6 stages): the goal; 18 V with 3 Ω to 6 A; 3 ∥ 6 = 2 Ω; 12 V with 2 Ω, then 4 Ω; 3 A + 3 A = 6 A; nodes A and B; i_L = 3 A, V_B = 12 V, checked in the first circuit: KCL at A (in − out = 0) with V_B = 12 V, (18 − V_A)/3 + (12 − V_A)/2 − V_A/6 = 0, so 6V_A = 72 and V_A = 12 V; then KCL at B, 3 − 12/4 = 0.
6. **Slide 5, Impedances and dependent sources** (4 stages): 10∠0° V with Z = 3 + j4 = 5∠53.13° Ω; I_s = 2∠−53.13° A = 1.2 − j1.6 A; Y = 0.12 − j0.16 ℧ (in the ink: an admittance); 2i_x V with 5 Ω ↔ 0.4i_x A with 5 Ω.
7. **Summary and exit ticket** (no player): "What we determined", eight points, one equation per line; key equations one per row (six rows); "Previous: the linearity and superposition lecture" (C13_Linearity_and_Superposition_v1.1.1.html, same folder); "Next in Week 5: Thévenin and Norton equivalents." with "Thévenin and Norton equivalents" linked to ../Week_05/C15_Thevenin_and_Norton_v1.0.5.html; four questions with Check, 2 % tolerance (4 A; 18 V; 1.5 A; 54 W).
8. **Lab, Source transformation lab:** V_s 0–24 V in 1 V steps, R 1–20 Ω in 1 Ω steps, R_L 0.5–40 Ω in 0.5 Ω steps (start 12 V, 4 Ω, 4 Ω); both forms feeding the same load; readouts of the load's v and i and of each R's current and power; the live line I_s = V_s/R, i = V_s/(R + R_L), v = i R_L, one per line.
9. **Four experiments to hand in:** name, section and date; Same at the terminals; Inside R; Change R; Predict, then check; saved in the browser (key `ece2003-C14-worksheet`); Export writes C14_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural at −4 %, one clip per stage (29 clips). The notes already say "the source voltage" and "the source current".

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "mhos" is read "mohs";
- "terminal a" is read "terminal ay" and "from a to b" "from ay to b";
- "4 i" is read "4 times i";
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, or a picture that would mislead)

- **Colours by quantity.** Single-quantity results the page drew orange or in the form's colour are drawn in their quantity's colour: slide 1's "open: 12 V" and its line blue, "short: 3 A" and its line red; slide 1 stage 5 and slide 2 stage 5 split into a red current line and a blue voltage line; slides 2 and 3's v labels blue (the page drew them red in the current form); slide 3 stage 1 split into "v = 12 V" blue and "i = 0" red; the worked example's last stage split into i_L (red) and v_b (blue). The keys say what each colour means; the lab gains a key (voltages, currents, powers).
- **Lab readouts.** The page's "load: v = …, i = …" and "R: … A, … W" lines are split one quantity per line (voltage blue, current red, power green) and the caption reworded to match ("load: what the load sees, the same in both. R: the R inside, which can differ (equal only at R_L = R).", v1.1.0, PPR-C14-002; was "different", false at the opening R_L = R); the live line, three equations on one line on the page, puts each on its own line, built from DOM nodes (no innerHTML).
- **One equation per line.** Slide 2 stages 2 to 4, slide 5 stage 1 and the worked example's stage 6 take two lines where the page had one; the summary's "Current form" and "Phasors" points break before their second equation; the key equations "I_s = V_s/R, V_s = R I_s" and "I_s = V_s/Z, Y = 1/Z" become four rows; the worked example's last check row breaks before v_b.
- **Freeze motion, no Freeze dots.** The page has no charge dots, so it has no Freeze dots button (a control must do what it claims); the header's Freeze motion button stops the fades and slide-ins of staged parts (v1.1.0, CQ-C14-003).
- **Layout.** Slides 1 and 2's "i (A)" axis label moved right of the axis end (it ran into the tick "3"); "short: 3 A" up 14 px; the line labels "v = 12 − 4i" and "voltage form" 24 px down, off the 12 V grid line; slide 2's "the same line" moved off the two lines and "v/R" 4 px right; slide 3's current labels moved clear of their arrow heads; the worked example's i_L 8 px left of its arrow head; the lab's circuits and titles 6 px down (the titles ran above the figure).
- **Model text.** A second paragraph adds the build's disclosures: schematic figures, the graph's scale, the rounding of 53.13°, the phase reference, the lab's ranges and rounding.
- **Links.** "Previous" to C13 v1.0.5 and "Next in Week 5" (text) are added to the summary.
- **Exit ticket.** Each wrong answer names the slide that teaches it (slide 2, 2, 4, 3); a box without a number is refused.
- **Siemens.** The opening's "Hans Mayer at Siemens" names the company, not the unit; it is kept as on the page.

## Running circuit

| Quantity | Value |
|---|---|
| predict, slides 1 to 3 | 12 V with 4 Ω, or 3 A with 4 Ω; load 4 Ω |
| worked example | 18 V through 3 Ω, 6 Ω down, 2 Ω across, 3 A into node b, R_L = 4 Ω |
| slide 5 | 10∠0° V with Z = 3 + j4 Ω |
| lab | 12 V, 4 Ω, 4 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `v = 12 − 4i` | slide 1: terminal line | KVL 12 − 4i − v = 0 |
| `short: 3 A` | slide 1: short-circuit current | 12/4 |
| `a 4 Ω load: i = 12/(4 + 4) = 1.5 A` | slide 1: load current | 12/(4 + 4) |
| `12 V = 4 Ω × 3 A` | slide 2: V_s = R I_s | 4 × 3 |
| `4 Ω load: v = 3 × (4 ∥ 4) = 3 × 2 = 6 V,` | slide 2: load voltage | 3 × (4 ∥ 4) |
| `current form R carries 3 A: 3² × 4 = 36 W` | slide 3: power inside R, open | 3² × 4 |
| `18/3 = 6 A` | worked: first transform | 18/3 |
| `3 Ω ∥ 6 Ω = 18/9 = 2 Ω` | worked: parallel | 3 × 6/(3 + 6) |
| `6 × 2 = 12 V` | worked: back to a voltage source | 6 × 2 |
| `3 A + 3 A = 6 A` | worked: sources added | 12/4 + 3 |
| `then KCL at B: 3 − 12/4 = 0` | worked: KCL check at B | nodal solve, V_B = 12 V |
| `2∠−53.13° A` | slide 5: I_s | 10/(3 + j4) |
| `0.12 − j0.16 ℧` | slide 5: Y | 1/(3 + j4) |
| `data-ans="4"` | exit 1 (A) | 20/5 |
| `data-ans="18"` | exit 2 (V) | 3 × 6 |
| `data-ans="1.5"` | exit 3 (A) | nodal solve with R_L = 12 Ω |
| `data-ans="54"` | exit 4 (W) | 3² × 6 |
| `= 4 A; i = 20/25 = 0.8 A; v = 0.8 × 20 = 16 V` | experiment 4 | 20/5, 20/(5 + 20) |
| `= 72, V` | worked stage 6: KCL at A in the first circuit, 6V_A = 72 (PPR-C14-001) | 6 × (18/3 + 12/2) = 72 |
| ` = 12 V; then KCL at B` | worked stage 6: V_A = 72/6 = 12 V (PPR-C14-001) | nodal solve, V_A = 12 V |
| `check in the first circuit, KCL at A: (18 − V` | worked stage 6: KCL at A, in − out = 0 | (18 − 12)/3 + (12 − 12)/2 − 12/6 = 2 + 0 − 2 = 0 |
| `I_s = 30/6 = 5 A; 6 ∥ 3 = 18/9 = 2 Ω; i_L = 5 × 2/(2 + 3) = 2 A` | your turn (done message) | 30/6; 6 × 3/(6 + 3); current division |

## v1.0.1 (23 Dec 2026)
First release, to match the page "Source Transformation: slide mockups" (version 1797983145-b4e9).

## v1.0.1 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.5, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v1.0.5 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's "Next in Week 5: Thévenin and Norton equivalents" now links to C15 v1.0.0. No teaching content, narration or clip changed.

## v1.0.5 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.5, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v1.0.5 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.5, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v1.0.5 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.

## v1.1.0 (29 Dec 2026): Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. … Stop and ask me only if a finding changes what a lecture teaches."

Changes (defect IDs from CQ_report_W03-04, PPR_report_W03-04, TSR_W03b-04_b, Visual_report_W03b-04; D-numbers from the Director gate summary of 29 Dec 2026; item 25 of the fix list).
- **Item 25 / VIS-C14-001 (Major)** the opening cards' terminal letters a and b and the source's + and − drawn at full size, outside the scaled drawings (14 px in the 680-wide figure, about 11.8 px at 1024×768; were 7.4 px). **VIS-C14-002** the letters clear of the card captions; the first card's title at 14 px, inside its card.
- **PPR-C14-001** the worked example's check derives node a's 12 V on screen: KCL at a in the first circuit with v_b = 12 V gives 6v_a = 72, v_a = 12 V, then KCL at b balances (figure, side panel, clip s5_6 re-recorded).
- **PPR-C14-002** the lab caption says the inside R "can differ (equal only at R_L = R)"; the lab still opens at 12 V, 4 Ω, 4 Ω, so experiment 1 is unchanged.
- **PPR-C14-003** slide 1 stage 2 draws the KVL loop: the loop's wires lit in orange, a dashed closing line across a–b, and an arrow round the loop labelled KVL.
- **VIS-C14-003** slide 1's v-axis tick labels moved 8 px left, clear of the open-circuit marker.
- **D1** Your-turn problem (30 V in series with 6 Ω, then 3 Ω and R_L = 3 Ω in parallel across a–b; I_s = 5 A, 6 ∥ 3 = 2 Ω, i_L = 2 A, each ±0.02; Check and Hint only; named mistakes 180 A, 9 Ω, 3 A and 10 A), answers recomputed in tests/independent_check.py (`your_turn`, and the untransformed circuit solved directly).
- **D2** links: Previous C13 v1.1.0, Next C15 v1.0.4. **D4 / SH-VIS-W34-02** slide 5's admittance Y = 1/Z in the ink (figure and side panel), not the current red. **D6** v_b kept.
- **CQ-C14-001** DEG named for the degree conversion; **CQ-C14-002** slide 4's chip names built from SHOWN.worked; **CQ-C14-003** a Freeze motion button (no frame loop: the page has no dots); **CQ-W34-X04** comments on inner helpers and handlers; **X05** named constants (HALF_DIGIT, FLOAT_SLACK, EXACT, ANGLE_DP), checkModel's exit and experiment inputs from SHOWN and LAB_DEF, the exit answers against data-ans.
- **SH-PPR-002** captions carry the screen's symbols; notes.json "spoken" keeps the recorded words of every clip not re-recorded. Item 12 chips with real subscripts (i_L). Experiment 4 renamed "Predict, then check". **SH-SEC-006** meta "released" 2026-12-29.
Narration: one clip re-recorded (s5_6, Ryan); every other clip unchanged.


## v1.1.1
v1.1.1 — Round-2 fix round, part B (30 Dec 2026): PPR-C14-R2-001 / VIS-C14-R2-001 worked stage 6 shows the first circuit, so the check's nodes a and b are on the figure; VIS-C14-R2-002 slide 1 black box clear of "R 4 Ω"; VIS-C14-R2-003 opening cards 200 wide, titles inside; CQ-C14-R2-001 DEG_PER_RAD from the shell; CQ-W34-X05 named decimals (ABOUT_DP), slide table; Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No narration changed. Links: the links name C13 v1.1.1, C15 v1.0.5.


## v1.1.4
v1.1.4 — links only (30 Dec 2026, with C20 v2.0.0 Op-Amp Circuits, Doug: "Op Amp Circuits good to go"): Previous/Next links point at the current files (C1 v2.1.4, C2 v2.1.4, C4 v2.1.4, C3a v3.6.12, C3b v3.6.12, C5 v2.1.4, C6 v2.1.4, C7 v2.1.4, C8 v2.1.4, C9 v2.1.4, C10 v2.1.4, C11 v2.1.4, C12 v2.1.4, C13 v1.1.4, C14 v1.1.4, C15 v2.0.7, C16 v2.0.6, C16b v1.0.4, C17 v2.0.5, C18 v2.0.3, C18b v1.0.1, C21 v1.0.9, C22 v1.0.9; C20 v2.0.0). No teaching content changed; narration unchanged.

## v1.1.5
v1.1.5 — small changes (30 Dec 2026, with C13 Linearity and Superposition v1.1.5, C14 Source Transformation v1.1.5 and C30 s-Domain Circuit Analysis v1.0.7, small changes, placed after C20 Op-Amp Circuits v2.0.0; Doug: they go live once they pass their checks), briefing 2026-12-30_ClaudeCode_briefing_ECE2003-C13-C14-C30_small-changes (Doug: "Yes to all three"): slide 4 (worked example) only: its nodes are A and B (figure labels in every stage, V_A and V_B); the check, KCL at A: (18 − V_A)/3 + (12 − V_A)/2 − V_A/6 = 0, so 6V_A = 72, V_A = 12 V; then KCL at B: 3 − 12/4 = 0 (figure, step list, caption text, model text). Terminals a and b stay on the other slides. No clip re-recorded (the spoken words are unchanged). No answer changed. Previous/Next links point at the current files (C1 v2.1.5, C2 v2.1.5, C4 v2.1.5, C3a v3.6.13, C3b v3.6.13, C5 v2.1.5, C6 v2.1.5, C7 v2.1.5, C8 v2.1.5, C9 v2.1.5, C10 v2.1.5, C11 v2.1.5, C12 v2.1.5, C13 v1.1.5, C14 v1.1.5, C15 v2.0.8, C16 v2.0.7, C16b v1.0.5, C17 v2.0.6, C18 v2.0.4, C18b v1.0.2, C20 v2.0.1, C21 v1.0.10, C22 v1.0.10; C25 v1.0.7, C25b v2.0.4, C26 v1.0.8, C26b v2.0.2, C27 v1.0.7, C28 v1.0.7, C29 v1.0.7, C30 v1.0.7, C31 v1.0.7, C32 v1.0.7).

Key numbers checked again for this version: (18 − 12)/3 + (12 − 12)/2 − 12/6 = 2 + 0 − 2 = 0; 3 − 12/4 = 0; V_A = V_B = 12 V, i_L = 3 A unchanged. Terminals a and b on slides 1 to 3 and 5 are unchanged.
