# C22 · Maximum Power Transfer: slide spec v1.0.1 (repo copy for lecture_check)

**Design standard:** the page "C22 Maximum Power Transfer" slide mockups (artifact 83d488b7-8460-4d15-bdd6-a06443bc7821), reviewed for demo release in Week 10. Scratch copy C22_Maximum_Power_Transfer_v1.0.4_mockups.html: 168,615 bytes, SHA-256 70fd34ce…2beae4, 25 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under "Departures" below). Anything the page does not show follows C17 Node-Voltage Analysis v1.0.1 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.1 is the first release of C22; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master), with "method by circuit type" (slides 3 and 5 name their type, Type 1 and Type 2, and number their steps; slide 5 names Type 3 as the case with no power to transfer). The Interactive Lecture Standard v1.0 (Dropbox) applies throughout.

**Briefing:** the parent session's build briefing for Week 10 C22 v1.0.1 (25 Dec 2026), with the principal's lecture rules:
- one equation per line (a chain of equal values, a = b = c, counts as one);
- DC throughout, so every current is stated with its direction (its arrow, and "against its arrow" when negative);
- ℧, never S (no conductance appears in C22);
- voltage blue, current red, power green, with legends; results orange; efficiency grey and dashed;
- the model stated: linear, DC, resistive load;
- symbols as C24 Maximum Power Transfer in AC Circuits writes them: V_Th, R_Th, R_L, p_max = V_Th²/(4R_Th), η = R_L/(R_Th + R_L);
- narration by en-GB-RyanNeural, as C16, with symbols written as spoken ("R sub T h", "p sub max", "eye sub L", "times");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C22_MaxPower/`, built file `Circuit_Lectures/Week_10/C22_Maximum_Power_Transfer_v1.0.4.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 10/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Maximum Power Transfer", "ECE 2003 Circuit Analysis · Week 10 · C22" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** a 12 V source with 6 Ω inside; which load takes the most power, 3 Ω, 6 Ω or 12 Ω? The answer: 6 Ω, with 6 W; 3 Ω and 12 Ω take 5.33 W each (i_L = 12/9 = 1.33 A and 12/18 = 0.667 A).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed. No charge dots (none on the page).

1. **Opening, Choose the load, or choose the source?** (4 stages): an amplifier and a loudspeaker; the Thévenin equivalent seen from the load (C15), i_L from a through R_L to b; the two ends, a short (v_L = 0) and an open (i_L → 0), so a peak between; the two questions (source given, choose R_L; load given, choose the source).
2. **Slide 1, The derivation: R_L = R_Th** (6 stages): one loop, i_L = V_Th/(R_Th + R_L); p_L = V_Th² R_L/(R_Th + R_L)²; the slope by the quotient rule, dp_L/dR_L = V_Th²(R_Th − R_L)/(R_Th + R_L)³; R_L = R_Th and p_max = V_Th²/(4R_Th); Norton form p_max = I_N² R_Th/4 (12 V and 6 Ω: 6 W; I_N = 2 A); a maximum, not a minimum.
3. **Slide 2, The curve: one broad peak** (5 stages): 12 V behind 6 Ω drawn to scale; both ends (3.33 W at 30 Ω); the peak at 6 Ω, 6 W; loads in pairs, R_L R_L′ = R_Th² = 36 Ω² (3 and 12 Ω: 5.33 W; 2 and 18 Ω: 4.5 W); a broad peak, p_L/p_max = 4k/(1 + k)², 8/9 = 89 % at k = 2 or ½.
4. **Slide 3, Worked example, Type 1: independent sources** (5 stages): 30 V through 6 Ω to x, 12 Ω from x down, 1 A up into x, 4 Ω from x to a; Step 1 V_oc (v_x = 24 V, V_Th = 24 V, i₁ = 1 A, i₂ = 2 A); Step 2 I_sc (v_x = 12 V, I_sc = 3 A from a to b); Step 3 R_Th with the sources off (6 ∥ 12 + 4 = 8 Ω, checked by 24/3); the load 8 Ω, p_max = 18 W, i_L = 1.5 A.
5. **Slide 4, Efficiency at maximum power: 50 % for the Thévenin equivalent** (5 stages): η = p_L/p_s = R_L/(R_Th + R_L); 50 % at the match; 4.5 W at 75 % (18 Ω), 2.16 W at 90 % (54 Ω); two goals (power systems are never matched; C24); the original circuit: slide 3 with 8 Ω gives 60 + 18 = 78 W, resistors 24 + 27 + 9 + 18 = 78 W, η = 23.1 %; 1 V behind 1 Ω with 1 A pushed into a gives 100 %.
6. **Slide 5, Worked example, Type 2: a dependent source** (6 stages): 24 V through 12 Ω (i₁) to x, 4 Ω from x down, 2i₁ up into x, 2 Ω from x to a; Step 1 V_oc (v_x = 12 V, i₁ = 1 A, V_Th = 12 V); Step 2 I_sc (v_x = 6 V, i₁ = 1.5 A, I_sc = 3 A); Step 3 R_Th = 12/3 = 4 Ω (the dependent source off gives a wrong 5 Ω); the test source (v_x = 2 V, v_T = 4 V, i₁ = −0.167 A against its arrow); the load 4 Ω, p_max = 9 W, i_L = 1.5 A; Type 3 (dependent sources only) has V_Th = 0.
7. **Slide 6, Worked example: a fixed load, an adjustable source** (5 stages): 20 V, R_s 0 to 20 Ω, fixed 10 Ω; dp_L/dR_s < 0 for every R_s; 10 W at 10 Ω, 17.8 W at 5 Ω, 40 W at 0 (2 A from an ideal source); which side can you change; the loudspeaker.
8. **Summary and exit ticket** (no player): "What we determined", ten points; key equations one per row (eight rows); "Previous: C21 Effective Values and Complex Power (Week 10)" (../Week_10/C21_Effective_Values_and_Complex_Power_v1.0.1.html); "Next: C23 Power Factor and Its Correction (Week 11)" (../Week_11/C23_Power_Factor_and_Its_Correction_v1.0.1.html), and next week's C24; four questions with Check, 2 % tolerance (9 W; 10 W; 5 W; 17.1 %), each wrong answer naming its slide.
9. **Lab, Maximum power lab: find the peak, watch the efficiency:** a Thévenin source V_Th 1–24 V in 1 V steps, R_Th 0–20 Ω and R_L 0–60 Ω in 0.5 Ω steps (start 12 V, 6 Ω, 3 Ω); readouts i_L, v_L, p_L, p_max, η and the source's power to three significant figures; the power curve and the dashed efficiency curve to scale, the operating point, the peak and its guide; live lines; plain-words warnings at R_L = 0, R_Th = 0 (the curve from 0.5 Ω), both (no values, nothing plotted), R_L < R_Th/5 and R_L > 5R_Th.
10. **Four experiments to hand in:** name, section and date; Three times the match; Double the voltage; Buy efficiency with power; Beat 50 %; saved in the browser (key `ece2003-C22-worksheet`); Export writes C22_worksheet.txt.

**Narration:** the page's per-stage notes word for word (two changed, below), read by en-GB-RyanNeural, one clip per stage (36 clips, 15 min 33 s in all, 126 to 200 words a minute).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "eta" is read "eeta";
- terminal a is read "ay" where the letter stands alone: "terminal ay", "terminals ay and b", "plus at ay", "With ay and b", "Short ay to b", "from ay to b", "from ay down" (case-sensitive rules, as C16 and C24);
- shared: "voltage(s)" is read "voltidge(s)"; symbols are written as spoken in the notes ("R sub T h", "p sub max", "eye sub L").

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **One equation per line.** Slide 1's figure line "I_N = 2 A: 2² × 6/4 = 6 W" takes two lines (stage 6 moves 23 down); slide 2's "k = 2 or ½: 8/9 = 89 %, loses only 11 %" takes three; slide 6's "R_s = 0: 400/10 = 40 W" takes two (the lines below and stages 4 and 5 move 23 down, the separator 6 longer); side rows on the opening and slides 1 to 6, the summary points The peak, A broad peak and The process, the predict answer and the answers to experiments 1, 3 and 4 break at each equation.
- **"Textbook".** The model text's "the textbook’s form" reads "the form the course uses", and slide 1 stage 2's narration "This is how the textbook writes it" reads "This is how the course writes it": lecture_check bans the word.
- **"p max" in slide 1 stage 5's narration** reads "p sub max", as every other symbol is spoken.
- **Model text.** A second paragraph adds the build's disclosures: the lab's ranges and steps, three significant figures, and what it does at R_L = 0, R_Th = 0 and both.
- **Lab figure.** The readout column and its separator move 10 units right (separator 356 → 366), so a four-character R_L value ("57.5 Ω") clears the separator; readouts are output elements with spoken values ("12 volts", "6 ohms").
- **Plots.** The x-axis tick labels and axis titles of slides 2, 4 and 6 and the lab plot move 4 units down, so the last tick label ("30", "60", "20") clears the axis arrowhead; the lab plot grows 4 units (322) to hold its axis title.
- **Current labels.** The i₁ labels of the slide 3 and slide 5 drawings move 4 units down (148 → 152) to clear their arrowheads.
- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)", and "N of 4 right.".
- **Worksheet.** Export writes a file (C22_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **Links.** "Previous" to C21 v1.0.1 is added to the summary.
- **Inline styles** the page set are classes (the build allows no inline styles).
- **Kept as the page has them (flagged):** the lab's live lines and warnings carry several equations in a sentence (they substitute and explain, as C17's live lines); the power-axis titles of slides 2, 4 and 6 in the secondary ink (the lab's in green); Thévenin results (V_Th = V_oc, I_N) in orange as results; "Norton: V_Th = I_N R_Th" in red; slide 6's "ideal source: it must supply 2 A" in the ink.

## Running circuit

| Quantity | Value |
|---|---|
| predict, slides 1, 2, 4 and the lab | 12 V behind 6 Ω (lab start: 3 Ω load) |
| slide 3 (Type 1) | 30 V, 6 Ω to x, 12 Ω x to b, 1 A into x, 4 Ω x to a |
| slide 4 (100 %) | 1 V behind 1 Ω into a, 1 A pushed into a |
| slide 5 (Type 2) | 24 V, 12 Ω to x (i₁), 4 Ω x to b, 2i₁ into x, 2 Ω x to a |
| slide 6 | 20 V, R_s 0 to 20 Ω, fixed 10 Ω |
| exit 3 | 20 V, 4 Ω to x, 4 Ω x to b, 3 Ω x to a |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `12/9 = 1.33 A` | predict: current into 3 Ω | MNA |
| `12/18 = 0.667 A` | predict: current into 12 Ω | MNA |
| `144/24 = 6 W` | slide 1: p_max at 12 V, 6 Ω | dense R_L sweep |
| `2² × 6/4 = 6 W` | slide 1: Norton form, I_N = 2 A | MNA short circuit |
| `3.33 W at 30 Ω` | slide 2: towards an open | MNA |
| `36 Ω` | slide 2: R_L R_L′ = R_Th² | given |
| `5.33 W` | slide 2: 3 Ω and 12 Ω | MNA |
| `4.5 W` | slide 2: 2 Ω and 18 Ω | MNA |
| `8/9 = 89 %` | slide 2: k = 2 or ½ | MNA ratio |
| `= 24 V` | slide 3: V_oc | MNA, terminals open |
| `3 A, a to b` | slide 3 and 5: I_sc | MNA, 0 V source across a, b |
| `72/18 = 4 Ω` | slide 3: 6 ∥ 12 | given |
| `4 + 4 = 8 Ω` | slide 3: R_Th | MNA test source |
| `24/3 = 8 Ω` | slide 3: V_oc/I_sc | MNA |
| `24²/(4 × 8) = 18 W` | slide 3: p_max | dense R_L sweep |
| `3² × 8/4 = 18 W` | slide 3: Norton form | MNA |
| `24/16 = 1.5 A` | slide 3: i_L at the match | MNA |
| `4.5 W at 75 %` | slide 4: 18 Ω | MNA |
| `2.16 W at 90 %` | slide 4: 54 Ω | MNA |
| `= 18 V` | slide 4: v_x with 8 Ω | MNA |
| `30 V × 2 A = 60 W` | slide 4: 30 V source delivers | MNA branch current |
| `18 V × 1 A = 18 W: 78 W in all` | slide 4: 1 A source delivers | MNA |
| `24 + 27 + 9 + 18 = 78 W` | slide 4: resistors absorb | v²/R |
| `18/78 = 23.1 %, not 50 %` | slide 4: original efficiency | MNA, sources that deliver |
| `η = 100 %` | slide 4: the 1 V, 1 Ω, 1 A circuit | MNA |
| `(24 − 12)/12 = 1 A` | slide 5: i₁, open | MNA with CCCS |
| `(24 − 6)/12 = 1.5 A` | slide 5: i₁, short | MNA with CCCS |
| `6/2 = 3 A, a to b` | slide 5: I_sc | MNA with CCCS |
| `12/3 = 4 Ω` | slide 5: R_Th | MNA ratio and test source |
| `12 ∥ 4 + 2 = 5 Ω, wrong` | slide 5: dependent source off | MNA without the CCCS |
| `2 + 1 × 2 = 4 V` | slide 5: test voltage | MNA test source |
| `−0.167 A` | slide 5: i₁ in the test | MNA test source |
| `−0.333 A` | slide 5: 2i₁ in the test | MNA test source |
| `12²/(4 × 4) = 9 W` | slide 5: p_max | dense R_L sweep |
| `3² × 4/4 = 9 W` | slide 5: Norton form | MNA |
| `12/8 = 1.5 A` | slide 5: i_L at the match | MNA |
| `10 Ω: 10 W` | slide 6: matched | MNA |
| `5 Ω: 17.8 W` | slide 6: R_s = 5 Ω | MNA |
| `400/10 = 40 W` | slide 6: R_s = 0 | MNA |
| `data-ans="9"` | exit 1 (W) | dense R_L sweep |
| `data-ans="10"` | exit 2 (W) | dense R_L sweep |
| `data-ans="5"` | exit 3 (W) | dense R_L sweep (best 5 Ω) |
| `data-ans="17.1"` | exit 4 (%) | MNA with CCCS, R_L = 4 Ω |
| `144/12 = 12 W, at 3 Ω.` | experiment 1 | dense R_L sweep |
| `9/9 = 1 Ω` | experiment 1: the partner load | MNA, equal power |
| `24²/24 = 24 W` | experiment 2 | dense R_L sweep |
| `3.84 W, which is 64 % of 6 W.` | experiment 3 | bisection for η = 80 % |
| `3 + 1 × 2 = 5 V` | experiment 4: V_Th | MNA |
| `3.13 W at η = 50 %` | experiment 4: the equivalent | MNA |
| `3.125/3.25 = 96.2 %` | experiment 4: original efficiency | MNA, sources that deliver |

## v1.0.1 (25 Dec 2026)
First release, to match the page "C22 Maximum Power Transfer" slide mockups (168,615 bytes, SHA-256 70fd34ce…2beae4). Departures as listed above.

## v1.0.1 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v1.0.2
v1.0.2 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C21 v1.0.2. No teaching content changed; narration unchanged.


## v1.0.3
v1.0.3 — links only (round-2 fix round, part B, 30 Dec 2026): the links name C21 v1.0.3. No teaching content changed; narration unchanged.


## v1.0.4
v1.0.4 — links only (round-3 fix round, 30 Dec 2026): the links name C21 v1.0.4. No teaching content changed; narration unchanged.
