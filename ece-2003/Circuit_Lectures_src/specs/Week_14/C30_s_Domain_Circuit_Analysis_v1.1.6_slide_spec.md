# C30 · s-Domain Circuit Analysis: slide spec v1.1.6 (repo copy for lecture_check)

**Design standard:** the page "C30 s-Domain Circuit Analysis" slide mockups, reviewed by the readers for demo release in Week 14. Scratch copy C30_s_Domain_Circuit_Analysis_v1.0.0_mockups.html: 143,612 bytes, SHA-256 b80b780acbc01b4996cabb5c06a28cbc5e6df68d1dcab9ea010bfc77b4cf3e98.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under Departures).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.0 is the first release of C30; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master), with "method by circuit type": the four steps (transform, solve, invert, check) are numbered on slides 1 to 4 and reused on slides 5 and 6.

**Briefing:** the parent session's build brief for Week 14 C29 and C30 v1.0.0 (26 Dec 2026), with the principal's lecture rules:
- every current is drawn with its direction and stated with its sign (I(s) and i(t) positive clockwise);
- voltage blue, current red, results orange, with legends;
- the model stated: linear, time-invariant, one-sided functions (final answers carry u(t)) with stored values at 0⁻;
- narration by en-GB-RyanNeural, with symbols written as spoken ("capital eye of s", "K one", "R one");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C30_SAnalysis/`, built file `Circuit_Lectures/Week_14/C30_s_Domain_Circuit_Analysis_v1.0.7.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 14/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "s-Domain Circuit Analysis", "ECE 2003 Circuit Analysis · Week 14 · C30" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** an inductor carries 3 A when the source in its loop steps from 6 V to 10 V (R = 2 Ω). 3 A or 5 A just after? Where does it end, how fast? The answer: 3 A just after (i(0⁺) = I₀ = 6/2); 10/2 = 5 A at the end, τ = L/R = 0.5 s for L = 1 H.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed. No charge dots (none on the page).

1. **Opening, One method for circuits with stored energy** (4 stages): the question; in time (C25): guess, steady state, fit; in s (C29): the inductor's series model; the four steps.
2. **Slide 1, Step 1: transform the circuit** (5 stages): for t > 0 the source is 10 V; ℒ{10} = 10/s; R = 2 Ω unchanged; the inductor's series model, sL = s Ω with LI₀ = 1 × 3 = 3, + towards the inductor's − terminal; the one loop, I(s) clockwise.
3. **Slide 2, Step 2: solve with algebra** (4 stages): KVL, 10/s + 3 = 2I(s) + sI(s); collect, I(s)(2 + s) = 10/s + 3; solve, I(s) = (3s + 10)/(s(s + 2)); one mesh, mesh analysis (C18), or node analysis (C17); C31 and C32 take more meshes and nodes.
4. **Slide 3, Step 3: invert by partial fractions** (4 stages): K₁/s + K₂/(s + 2); K₁ = 10/2 = 5, K₂ = (−6 + 10)/(−2) = −2; split, 5/s − 2/(s + 2); in time, i(t) = 5 − 2e^{−2t} A, clockwise throughout, plotted to scale.
5. **Slide 4, Step 4: check the answer** (4 stages): initial value, i(0⁺) = 3 A = I₀; final value, pole −2 in the left half-plane, i(∞) = 5 A; the pole −2 s⁻¹, τ = 0.5 s = L/R; KVL in time, v_L = 4e^{−2t} V, 2i + v_L = 10 V, v_L jumping from 0 V at 0⁻ (6 − 2 × 3) to 4 V at 0⁺.
6. **Slide 5, A capacitor: the parallel model and a node equation** (5 stages): 16 V before, 10 V after, R₁ = R₂ = 2 Ω, C = 1 F, v_C(0⁻) = 16 × 2 ÷ 4 = 8 V; nodes A (the source's top, V_A(s) = 10/s) and B (the capacitor's top); the parallel model, 1/s Ω with Cv_C(0⁻) = 8 up into B; KCL at B, V_B(s)(1/2 + s + 1/2) − V_A(s)(1/2) = 8, so V_B(s)(s + 1) = 5/s + 8; solve and invert, V_B(s) = (8s + 5)/(s(s + 1)) = 5/s + 3/(s + 1), v(t) = 5 + 3e^{−t} V; check, 8 V at 0⁺, 5 V at the end, τ = 1 s, i_C = −3e^{−t} A (3e^{−t} A up out of the + plate).
7. **Slide 6, One method: DC, AC and the full response** (5 stages): DC as s → 0 (sI(s) → 5); AC as s = jω, 10 cos 10t V, Z = 2 + j10 Ω, |I| = 0.981 A at −78.7°; the full I(s) = (3s² + 10s + 300)/((s² + 100)(s + 2)), transient 2.81e^{−2t} A, K = 0.490∠−78.7°, steady state 0.981 cos(10t − 78.7°) A; drawn to scale; one method.
8. **Summary and exit ticket** (no player): "What we determined", seven points; key equations one per row (seven rows); "Previous: C29 Circuit Elements in the s-Domain (Week 14)" (C29_Circuit_Elements_in_the_s_Domain_v1.0.0.html); "Next: C31 Mesh Analysis in the s-Domain (Week 15)" (../Week_15/C31_Mesh_Analysis_in_the_s_Domain_v1.0.0.html). Exit ticket, four numeric answers, each naming the slide to revisit: i at 0.5 s for 12 V, 4 Ω, 2 H, I₀ = 1 A (2.26 A); K₂ of (2s + 12)/(s(s + 4)) (−1); slide 5 with v_C(0⁻) = 2 V, the coefficient of 1/(s + 1) (−3); the steady-state amplitude for 6 Ω, 0.8 H and 10 cos 10t V (1 A).
9. **Lab, RL lab: transform, solve, invert, check, for any values:** V_s 0 to 20 V in 0.5 V steps, R 0.5 to 10 Ω in 0.5 Ω steps, L 0.1 to 5 H in 0.1 H steps, I₀ −5 to 10 A in 0.5 A steps (start 10 V, 2 Ω, 1 H, 3 A); readouts (pole, τ, i(0⁺), i(∞), K₁, K₂, the plot length), a plot over five time constants (held between 0.5 s and 10 s), live equations I(s), its partial fractions, i(t) and the two checks, and plain-words warnings.
10. **Four experiments to hand in:** name, section and date; No transient; Current the other way; Move the pole; Double R; saved in the browser (key `ece2003-C30-worksheet`); Export writes C30_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural, one clip per stage (31 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules), all case-sensitive:
- the lone letters s, t, d and j are read "ess", "tee", "dee" and "jay" ("10 over ess", "L dee eye by dee tee", "2 plus jay 10");
- "e to the" is read "ee to the";
- node a is read "ay": "node ay", and "at ay" or "into ay" before a punctuation mark; slide 5's node A likewise: "node Ay", "Node Ay", "sub Ay", "from Ay" before a punctuation mark;
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **"Textbook".** lecture_check bans the word: the model text drops ", as the textbook does".
- **Axis labels.** The x-axis tick labels and axis titles of slides 3, 4 and 6 and the lab plot move 4 units down (slide 6's figure grows 6 units, 526; the lab figure 4 units, 560), so the last tick label ("3", "2.5") clears the axis arrowhead, as C22.
- **Slide 4's pole.** The side panel's "−2 s⁻¹" is a MathML superscript; the page's HTML superscript inside the formula's text fell below the line.
- **Lab axis range.** The current axis takes the smallest nice step whose four steps cover the curve; the page's range could leave the curve above the axis top (for example V_s = 0 with I₀ = 3.5 A).
- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)", and "N of 4 right."; the page's tolerance kept (2 %, or 0.011 near zero).
- **Narration.** Recorded clips in place of the browser voice (no voice picker or "Hear:" button).
- **Lab.** Readouts are output elements with spoken values ("10 volts", "2 ohms").
- **Worksheet.** Export writes a file (C30_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **One equation per line.** Not applied beyond the page: the page already sets one equation per line in its figures; its side-panel rows and live lines that chain equal values are kept as one line, as C22.
- **Inline styles:** the page set none; none are added.

## Running circuit

| Quantity | Value |
|---|---|
| predict, slides 1 to 4, lab start | 6 V before, 10 V for t > 0; R = 2 Ω, L = 1 H, I₀ = 3 A |
| slide 5 | 16 V before, 10 V for t > 0 at node A; R₁ = 2 Ω from A to node B, R₂ = 2 Ω and C = 1 F from B down |
| slide 6 | 10 cos 10t V into slide 1's R, L and I₀ |
| exit 1 | 12 V, 4 Ω, 2 H, I₀ = 1 A, at 0.5 s |
| exit 4 | 10 cos 10t V, 6 Ω, 0.8 H |

## Key numbers
| Value in file | Meaning | Recomputed (ic_c30.py, for tests/independent_check.py) |
|---|---|---|
| `i = 10 V ÷ 2 Ω = 5 A` | predict: the final current | time-stepped RL circuit |
| `τ = L ÷ R = 0.5 s` | predict, slide 4: time constant | fit of the time-stepped curve |
| `= 3 A = 6 V ÷ 2 Ω` | slide 1: I₀ | DC steady state before t = 0 |
| `= 1 × 3 = 3` | slide 1: LI₀ | product |
| `+ 3 = 2I(s) + sI(s)` | slide 2: KVL in s | numeric Laplace integral |
| `3s + 10` | slide 2: numerator of I(s) | numeric Laplace integral of i(t) |
| `s(s + 2)` | slide 2: denominator of I(s) | numeric Laplace integral |
| `= 5` | slide 3: K₁ | residue by contour sum |
| `= −2` | slide 3: K₂ | residue by contour sum |
| `i(t) = [5 − 2e` | slide 3: i(t) | time-stepped RL circuit |
| `(0⁺) = 4 V` | slide 4: v_L(0⁺) | time-stepped RL circuit |
| `(6 − 2 × 3)` | slide 4: v_L(0⁻) = 0 | DC steady state |
| `= 10 V for all t &gt; 0 ✓` | slide 4: KVL in time | time-stepped RL circuit |
| `(0⁻) = 16 × 2 ÷ 4 = 8 V` | slide 5: v_C(0⁻) | DC divider |
| `(0⁻) = 1 × 8 = 8, up into B` |
| `KCL at B:` | slide 5 stage 3: KCL at node B | V_B(1/2 + s + 1/2) − (10/s)(1/2) = 8 |
| `) = 8` | slide 5 stage 3: the source current into B | Cv_C(0⁻) = 8 |
| `node A: V` | slide 5 stage 2: the source node, V_A(s) = 10/s | the source | slide 5: Cv_C(0⁻) | product |
| `8s + 5` | slide 5: numerator of V(s) | numeric Laplace integral of v(t) |
| `v(t) = [5 + 3e` | slide 5: v(t) | time-stepped RC node circuit |
| `v(∞) = 5 V = 10 × 2 ÷ 4 ✓` | slide 5: final value | time-stepped RC node circuit |
| `Z = 2 + j10 Ω` | slide 6: impedance at 10 rad/s | complex arithmetic |
| `0.981 A at −78.7°` | slide 6: phasor amplitude | time-stepped AC steady state |
| `= −78.7°, behind v` | slide 6: phasor angle | time-stepped AC steady state |
| `+ 10s + 300` | slide 6: numerator of the full I(s) | numeric Laplace integral |
| `pole −2: 2.81e` | slide 6: the transient | time-stepped full response |
| `±j10: K = 0.490∠−78.7°` | slide 6: the complex residue | residue by contour sum |
| `0.981 cos(10t − 78.7°) A` | slide 6: steady state | time-stepped AC steady state |
| `data-ans="2.26"` | exit 1: i(0.5 s) | time-stepped RL circuit |
| `data-ans="-1"` | exit 2: K₂ | residue by contour sum |
| `data-ans="-3"` | exit 3: coefficient of 1/(s + 1) | time-stepped RC node circuit |
| `data-ans="1"` | exit 4: amplitude 10 ÷ size of (6 + j8) | time-stepped AC steady state |
| `= −2 − 5 = −7, so i(t) = [5 − 7e` | experiment 2: K₂ | time-stepped RL circuit |
| `= 0.168 s, then clockwise` | experiment 2: the zero crossing | bisection on the time-stepped curve |
| `= −4, τ = 0.25 s` | experiment 3: L = 0.5 H | fit of the time-stepped curve |
| `= 3 − 2.5 = 0.5 A, pole −4 s` | experiment 4: R = 4 Ω | time-stepped RL circuit |

## v1.0.0 (26 Dec 2026)
First release, to match the page "C30 s-Domain Circuit Analysis" slide mockups (143,612 bytes, SHA-256 b80b780a…7cf3e98). Departures as listed above.


## v1.0.7
v1.0.7 — small changes (30 Dec 2026, with C13 Linearity and Superposition v1.1.5, C14 Source Transformation v1.1.5 and C30 s-Domain Circuit Analysis v1.0.7, small changes, placed after C20 Op-Amp Circuits v2.0.0; Doug: they go live once they pass their checks), briefing 2026-12-30_ClaudeCode_briefing_ECE2003-C13-C14-C30_small-changes (Doug: "Yes to all three"): slide 5: the source node is A, V_A(s) = 10/s; the unknown node is B (was a), V_B(s); KCL at B: V_B(s)(1/2 + s + 1/2) − V_A(s)(1/2) = 8, so V_B(s)(s + 1) = 5/s + 8 (figure, side panel, chip "KCL at B", model text). The answer stays 5/s + 3/(s + 1). Clips s6_1 to s6_3 (slide 5 stages 1 to 3) re-recorded; respellings "node Ay", "Node Ay", "sub Ay", "from Ay" added. Previous/Next links point at the current files (C1 v2.1.5, C2 v2.1.5, C4 v2.1.5, C3a v3.6.13, C3b v3.6.13, C5 v2.1.5, C6 v2.1.5, C7 v2.1.5, C8 v2.1.5, C9 v2.1.5, C10 v2.1.5, C11 v2.1.5, C12 v2.1.5, C13 v1.1.5, C14 v1.1.5, C15 v2.0.8, C16 v2.0.7, C16b v1.0.5, C17 v2.0.6, C18 v2.0.4, C18b v1.0.2, C20 v2.0.1, C21 v1.0.10, C22 v1.0.10; C25 v1.0.7, C25b v2.0.4, C26 v1.0.8, C26b v2.0.2, C27 v1.0.7, C28 v1.0.7, C29 v1.0.7, C30 v1.0.7, C31 v1.0.7, C32 v1.0.7).

Key numbers checked again for this version: V_B(s)(s + 1) = (10/s)(1/2) + 8 = 5/s + 8, so V_B(s) = 5/(s(s + 1)) + 8/(s + 1) = 5/s − 5/(s + 1) + 8/(s + 1) = 5/s + 3/(s + 1); unchanged answer.

## v1.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. One line, once in the lecture: "We use one-sided functions, because we look at what happens after t = 0." Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v1.0.7.

## v1.1.1 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Slide 4, stage 4: v_L = L di/dt = 4e^(−2t) u(t) V in the figure and the side row; slide 5, stage 5: i_C = C dv/dt = −3e^(−t) u(t) A downward, so 3e^(−t) u(t) A flows up, in the figure, the side row and the summary bullet (Doug's u(t) ruling). Clips s5_4 and s6_5 say "times u of t". Captions on screen show the written symbols (below). Captions on screen (Doug, 31 Dec 2026, "Yes, both"): each stage's caption shows the written symbols the slides use (for example I(s), i(t), I₁, V_Th, v_C(0⁻), dv_C/dt, θ_v, ω_d, jω, KVL, RC), never their spoken spellings ("capital eye of s", "eye of t", "eye one", "V sub T h", "v sub C at zero minus", "theta sub v", "K V L"). The clips keep their spoken words: notes.json "spoken" holds them, as C32 does. Everything else in this spec is unchanged from v1.1.0.

## v1.1.3 (31 Dec 2026): Week 2 order

Doug, 31 Dec 2026: "the week 2 lecture must have impedance first after the phasors and before the resistors, capacitors and inductors". The impedance lecture is C6 again: slide 6, stage 2 (side panel "AC: s = jω (C6)", caption and voice "as in C6", clip s7_2 re-recorded) says C6 (it said C7).

## v1.1.6 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.1.3.
