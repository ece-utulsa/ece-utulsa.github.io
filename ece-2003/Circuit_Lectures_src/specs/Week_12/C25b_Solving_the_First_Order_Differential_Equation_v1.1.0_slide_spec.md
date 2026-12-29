# C25b · Solving the First-Order Differential Equation: slide spec v1.0.1 (repo copy for lecture_check)

> v1.0.1 (29 Dec 2026): the hand-in, by Doug's ruling of 29 Dec 2026. Asked "where and when is the worksheet handed in, and may students use 'Show solution'?", he answered "2. yes", then "Yes, Harvey, Week 13" to "students upload it in Harvey before the first Week 13 class". The worksheet panel, its note, the exported file and the message after Export now say so, and the panel says Check my table, Show the answers, Hint and Show solution may be used. Previous now links to C25 v1.0.2 and Next to C26 v1.0.3. No other teaching content changed; no clip mentions the hand-in, so the narration is unchanged.

**Design standard:** Doug's approved page "Solving the Circuit Equations: plan" (artifact 8c28c590-a727-4bca-8f43-a522dd9dcec2, version 1798297919-cc05), approved 28 Dec 2026 ("1 yes"), and the slide spec `00 Team/Queue/2026-12-28_ECE2003-Week12-C25b_slide_spec.md` that fills in its stages. Slide 3 is the page's approved mockup and is matched exactly; the other slides follow the spec. Where this file and the spec differ, the spec governs, except for the items under "Departures" below. Anything neither shows follows C25 First-Order RC and RL Circuits v1.0.0 (shell v05, core v2, header, player, theme, page design).

**Status:** released in Week 12 (v1.0.0, PR #283); v1.0.1 adds the hand-in ruling. Narration unchanged (41 clips, en-GB-LibbyNeural at −4 %).

**Sources:** Doug's deck "Solving First Order DE for RL and RC Circuits", in its order. The circuits and numbers are the spec's. History: Euler's letter to Johann Bernoulli of 15 September 1739 and his 1743 paper, as the spec gives them (date and names only).

**Placement:** Week 12, after C25 and before C26. Source folder `C25b_FirstOrderDE/`, built file `Circuit_Lectures/Week_12/C25b_Solving_the_First_Order_Differential_Equation_v1.1.0.html`.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 12 · C25b" and the version badge; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** which function's slope gives back the same shape: a parabola, a straight line or an exponential? The exponential.

**Every player has** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, One guess, 1739** (4 stages): same shape (8e^(−5t) and its slope, a dot on each); 1739, a letter; 1743, in print; this lecture.
2. **Slide 1, Name the equation** (5): KVL for the capacitor; one unknown; KVL for the inductor; one form; its name. Your turn: sort four equations.
3. **Slide 2, The plan: two easier problems** (5): the hard part; source off; source on; add them; is that all? (with the panel note on K).
4. **Slide 3, Source off: find the homogeneous solution** (7): the approved mockup, with its slider "Your turn: find the s that fits".
5. **Slide 4, Source on: find the particular solution** (4): try a constant; put it in; what it means; the inductor. Your turn: the v_p slider.
6. **Slide 5, K comes from the total** (5): many answers; use the start; solve for K; the trap; the inductor.
7. **Slide 6, One answer, two ways to split it** (5): the total; natural and forced; zero input; zero state; same curve. Your turn: V_0 and V_A sliders.
8. **Slide 7, Worked problem: a parallel RL circuit** (6): KCL; one unknown; source off; source on; find K; check it.
9. **Slide 8, Summary and exit ticket** (no player): eight points, eight key equations one per line, four questions with Check, 2 % tolerance (−20; 3; 15; 9.197). Previous C25, Next C26.
10. **Lab, Build the solution:** circuits A to D; an instruction line; sliders s, x_p, K and time; your x(t) and, below it, the left side minus the right side, on the scale of the circuit's unit (volts or amperes; current drawn red); two indicators (Equation, Start); live equations.
11. **Four experiments to hand in:** Find s; Predict, then build; Two cuts; Your turn (−5, 10, −6, 7.79) with Check, Hint and Show solution. Saved in the browser (key `ece2003-C25b-worksheet`); Export writes C25b_worksheet.txt. Hand-in (Doug, 29 Dec 2026): students upload the exported file in Harvey before the first Week 13 class; Show solution may be used.

**Narration:** the spec's voice lines word for word (slide 3: the mockup's narration), read by en-GB-LibbyNeural at −4 %, one clip per stage (41 clips). Spoken-only forms: C25's respellings plus "and s sets", "only s is", "about s.", "gives s equal" and "Call the unknown x"; "0.025 seconds" and "7.2 milliseconds" are read digit by digit.

## Departures from the spec and the approved page

- **Slide 7, the switch.** The spec says "The source's switch closes at t = 0". A switch in series with an ideal current source cannot be open before t = 0 (the source would have nowhere to send its current), and the inductor's −1 A needs a path to circulate in. The figure draws the switch across the source, closed before t = 0 and opening at t = 0: before, the switch shorts the source and the inductor's −1 A flows round through the switch; after, the source's 3 A reaches the resistor and the inductor. The narration does not mention the switch and is unchanged. Doug's call.
- **Lab, a time slider.** Experiments 2 and 3 ask for values at 0.25 s and 0.2 s, so the lab adds a time slider (0 to 1 s, step 0.05) with a marker on both curves and a table of your x and the difference at that time.
- **Lab, clipping.** Your x is drawn from −20 to 30 and the difference from −40 to 40; a curve that leaves its plot is cut at the edge and the page says so under the figure; the table values are not cut.
- **Experiments (reader round).** Experiments 1 to 3 each have Check my table; their answers open only after a first Check (Show the answers), and Experiment 4's Show solution likewise. Every free-text box has a prompt. Experiment 3 no longer gives the slider settings. Experiment 4 has its own figure: the source pushes 2 mA up into the top node, the resistor and capacitor currents point down, and a switch that closes at t = 0 joins the capacitor (holding 4 V) to the source and resistor; a box asks for KCL at the top node.
- **Slide 3 (mockup).** The mockup's inline styles became classes (the CSP forbids inline styles); its slider output is built with DOM calls, not innerHTML. The i_L label is 3 px higher than on the mockup (its subscript touched the current arrow's head). The slope-field arrows keep the mockup's 2.4 px and the capacitor plates its 5 px; the page test allows exactly these.
- **Slide 1, stage 4.** "The two equations slide together" is drawn as a table of the two equations' T_C and x_final under the one form, without motion.
- **Slide 4, stage 3.** The capacitor is labelled "open: i = 0"; slide 4 draws no current dots, so there are none to stop.
- **Slide 6, Your turn.** After each move the box says which parts changed (V_0: zero-input and natural; V_A: zero-state, natural and forced).
- **Lab note.** "K = 0 with the right xₚ also solves the equation: the start is what picks K", and a stronger form when K = 0 and xₚ is at the final value.
- **Model text.** A second paragraph adds the motion clock, reference directions, rounding, the prerequisites and the lab's ranges.
- **Exit ticket.** Each wrong answer names the slide that teaches it (3, 4, 5, 6); a box without a number is refused.
- **Starting values and switches (reader round).** Wherever a starting value is used, the figure draws the switch and says what happens at t = 0. Series RC (slides 2, 4, 5, 6; experiment 2): a switch in the top wire closes at t = 0 and the capacitor keeps the 4 V it held. Series RL with i_L(0) = 1 A (slide 5 stage 5; experiment 3): an extra 8 Ω in the loop with a switch across it; before t = 0, 12 V / 12 Ω = 1 A, and at t = 0 the switch shorts the 8 Ω. The loop never opens, so this does the job of the make-before-break switch the reader round asked for with one source and one switch. Slide 3 is the approved mockup: its figure is unchanged except that stage 7 adds two lines under the RL loop ("before t = 0: 12 V / 4 Ω = 3 A", "at t = 0 a switch swaps it for a wire"), told the same way as slide 5. Switch convention (re-read round): every switch is drawn as it is before t = 0 with a small curved arrow showing how it moves (slide 7's is drawn closed, with an opening arrow), and the line under each circuit says where the switch is for t > 0; the Model text and slide 4 stage 1 say so. Slide 2 has no circuit drawing; its stage 4 says "x(0) = 4 V: the switch closes at t = 0".
- **Slide 7 (reader round).** The narration and panel explain the switch (before t = 0 it shorts the source: v = 0, i_L keeps −1 A, the switch carries 4 A; at t = 0 it opens). The KCL line says "for t > 0". Stage 6 anchors its label at t = 0⁺ (a ring on the start point) and notes v(0⁻) = 0.
- **Names (reader round).** x_p in general, v_p and i_p for the circuits; the lab's slider is x_p (formerly B). V_A and V₀ are defined where first used. T_C as in C25.
- **Narration (reader round).** Lines changed from the spec's voice lines: slide 1 stages 1 and 4; slide 2 stages 4 and 5; slide 3 stage 7 (where the 3 A comes from; the other mockup lines unchanged); slide 4 all four; slide 5 stages 1, 2, 3 and 5; slide 6 stage 1; slide 7 stages 1, 3 and 6.
- **Keys.** The key under a figure changes with the stage where the colours change (opening, slide 6).
- **Links.** Previous: C25 v1.0.2. Next: C26 v1.0.3 (links-only versions of 29 Dec 2026 that point to C25b v1.0.1).

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check_c25b.py) |
|---|---|---|
| `= −5 per second` | slide 3: s = −1/RC | measured T_C of the stepped source-free RC |
| `makes i = −4 mA` | slide 3: i at 8 V | KVL, −8 V / 2 kΩ |
| `(0.2 s) = 9.06 V` | slide 5: v_C(0.2 s) | 12 V, 2 kΩ, 100 µF from 4 V, stepped |
| `K = 4 V starts at 16 V` | slide 5: the trap | 4 + stepped x_final |
| `0 at 7.2 ms` | slide 7: i_L passes zero | KCL stepped, bisection |
| `v(0⁺) = 80 V` | slide 7: L di/dt at 0⁺ | 0.5 × KCL slope |
| `4 − 1 = 3 A: KCL holds` | slide 7: check | i_R(0) + i_L(0) |
| `data-ans="-20"` | exit 1 (per second) | measured T_C of 0.05 dv/dt + v = 0 |
| `data-ans="3"` | exit 2 (A) | 18 V, 6 Ω, 0.3 H stepped to the end |
| `data-ans="15"` | exit 3 | 25 − stepped x_final |
| `data-ans="9.197"` | exit 4 | 25 stepped source-free for 0.1 s |
| `= 4.48 V` | experiment 2: v_C(0.25 s) | circuit B stepped |
| `0.368 A, 1.896 A and 2.264 A` | experiment 3 | circuit C stepped three ways |
| `data-y="7.793"` | experiment 4: v(0.2 s) (V) | 2 mA, 5 kΩ, 40 µF, KCL stepped |
| `data-y="-6"` | experiment 4: K (V) | 4 − stepped x_final |

## v1.0.1 (29 Dec 2026)
The hand-in ruling (above): the Harvey upload before the first Week 13 class, Show solution allowed; links to C25 v1.0.2 and C26 v1.0.3.

## v1.0.0 (29 Dec 2026)
First release (phase 1 draft for the student readers; reader-round fixes of 29 Dec 2026 applied).


## v1.1.0
v1.1.0 — links and lecture numbers (Weeks 1–4 fix pass, 29 Dec 2026; D2 renumber in Doug's ruling of 29 Dec 2026: C6 is now Resistors, Capacitors and Inductors and C7 Impedance and Admittance): the links name the new versions of C25 v1.1.0, C26 v1.0.4; every mention of those two lectures by number follows the new numbers (the Model and assumptions panel cites the capacitor and inductor laws as C6 (was C7); narration unchanged). No teaching content changed.
