# C26b · Solving the Second-Order Differential Equation: slide spec v1.0.0 (repo copy for lecture_check)

**Design standard:** the approved page "C25b and C26b: plan and two sample slides" (artifact 8c28c590-a727-4bca-8f43-a522dd9dcec2), version 1798297919-cc05, approved by Doug on 28 Dec 2026 at 6:12 PM ("1 yes"). Its section `mockB` is slide 4 and governs it exactly. Its plan governs the other slides, and the Dropbox spec `10 Tools/ECE2003 Circuit Lectures/Week 12/C26b_Solving_the_Second_Order_Differential_Equation_v1.0.0_slide_spec.md` fills in their stages: chip, figure, side panel, voice. Where this file and those two differ, they govern, except for the items under "Departures" below.

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link. The shell embeds its fonts.

**Sources:** Doug's deck "Developing the Solution for the Second order DE", in the order of its slides. Slides 1 to 3 solve for the current, as the deck does. From slide 4 on the lecture solves for v_C, because its starting slope is simply I_0/C. History: Euler's 1743 paper on equal and complex roots. α is always "the neper frequency". The damping ratio and Q are left out, as Doug's notes ask.

**Placement:** Week 12, after C26. Source folder `C26b_SecondOrderDE/`, built file `Circuit_Lectures/Week_12/C26b_Solving_the_Second_Order_Differential_Equation_v1.0.0.html`. Previous: C26 v1.0.2. Next: C27 v1.0.1, in Week 13.

**Circuit:** L = 10 mH and C = 25 µF in series throughout (ω_0 = 2000 rad/s). Only R changes. Every slide starts from V_0 = 3 V and I_0 = 0.15 A unless it says otherwise.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 12 · C26b" and the version badge. Buttons: Model and assumptions, Freeze dots, Dark view. Section links follow.

**"Before you start: predict":** "A circuit has two starting values, a voltage and a current. Can one exponential, with one constant, match both?" The answer is "only by luck"; slide 4 shows what to do instead.

**Every player has:** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, a "Watch:" chip for each stage (it plays that stage) and a narration box. Figure parts and side-panel rows appear at their stage, and the current row is ringed.

1. **Opening, The same paper, two surprises** (4 stages): one root; two roots; 1743; this lecture.
2. **Slide 1, Guess and substitute** (6): the equation; guess; two derivatives; substitute; factor; the characteristic equation (100 Ω: s² + 10,000s + 4,000,000 = 0). Your turn: which factor must be zero (choice buttons).
3. **Slide 2, Two roots, two solutions** (5): solve the quadratic; two names (α = 5000 Np/s, ω_0 = 2000 rad/s); the short form (−417 and −9583); both work; a quick check. Your turn: do −1000 and −4000 belong to 50 Ω (choice buttons).
4. **Slide 3, Three cases on the complex plane** (6): 100 Ω; lower R (critical at 40 Ω); 8 Ω (−400 ± j1960); three shapes; the same test with C (4, 25 and 625 µF); change to the voltage.
5. **Slide 4, Equal roots: where the t comes from** (7): the approved mockup, with its figure, stages, side panel, captions, chips, narration and movement, and "Your turn: set the two starting values".
6. **Slide 5, Complex roots: where the cosine comes from** (6): a complex pair; two arrows; Euler's formula; collect; the real form; read the curve (1/α = 2.5 ms, T = 3.21 ms). Stage 2 shows two equal arrows turning opposite ways, tip to tail. Their sum is checked on the real axis every frame, and a warning appears if the check fails. Your turn: k = 3 + j4 gives A_1 = 6 and A_2 = −8.
7. **Slide 6, Two starting values, all three cases** (6): two conditions; 50 Ω (6 V, −3 V); 40 Ω (3 V, 12,000 V/s); 8 Ω (3 V, 3.674 V); one table; with a DC source. Your turn: parallel, L = 10 mH, V_0 = 5 V gives 500 A/s.
8. **Slide 7, Worked problem: critically damped, with a source** (6): at t = 0 a two-position switch moves the loop (40 Ω, 10 mH, 25 µF) from a short onto 12 V; an ideal switch moves instantly, so the loop is never open and the inductor current carries on. The starting values are given (the loop was still ringing from an earlier event): 0.1 A and 3 V, a different start from slide 6's 0.15 A, which the page says. A_1 = −9 V, A_2 = −14,000 V/s, a current peak of 0.171 A at 0.357 ms, and KVL at the start: 4 + 5 + 3 = 12 V.
9. **Slide 8, Summary and exit ticket** (no player): what we determined, the key equations, a look ahead, and four questions with Check at 2 % (280 Np/s; 100 Ω; 5000 V/s; 960 rad/s).
10. **Lab, Move the roots:** the series circuit with L = 10 mH; R 4 to 100 Ω, C 5 to 50 µF, V_S 0 to 12 V, V_0 −12 to 12 V, I_0 −0.2 to 0.2 A, time 0 to 5 ms. It shows the roots and their path, v_C(t), α, ω_0, the case, the roots, A_1, A_2 and the answer with its numbers. α and ω_0 count as equal when they agree to 1 part in 10⁹.
11. **Four experiments to hand in:** follow the roots; when one constant is enough; how fast it rings (these three print what to look for, never the numbers); your turn (the switch moves the loop onto 10 V; 50 Ω, 1 V, 0.075 A: −1000, −4000, −11 V, 2 V, 5.990 V), with Check, Hint and Show solution. Experiment 4 accepts the roots in either order, each A with its own root, within 1 %. The answers are saved in the browser under the key `ece2003-C26b-worksheet`, and Export writes `C26b_worksheet.txt`.

**Narration:** the per-stage voice lines of the Dropbox spec, and for slide 4 the mockup's notes, all word for word. They are read by en-GB-RyanNeural, one clip per stage (46 clips). Spoken-only forms go in `meta.json` `respell`, as for C26, with "A one" and "A two" for A 1 and A 2.

## Departures from the page and the spec

- **Reader round 1 (coordinator's list, 29 Dec 2026).** The switch on slides 6 and 7, in experiment 4 and in the Lab is a two-position switch, because a series switch that is open before t = 0 would force i(0) = 0; the numbers are unchanged. Earlier side-panel steps fold to their title (click or Enter opens them) so the current step stays beside the figure. Slide 3 says from stage 1 that it plots v_C and why; slide 5 gives the reason the constants are conjugates; slide 6 draws the parallel circuit and gives α = 1/(2RC), as the Summary does; experiments 1 to 3 describe what to look for instead of printing their answers. The second-derivative term on slide 1 is green, and the Lab's time marker is ink, so that blue stays voltage and red stays current. Slide 7 calls 12 V the final value, as slide 6 does, rather than v_p.

- **Slide 4, inline styles.** The mockup's `style` attributes become classes with the same values, because the page's CSP allows only hashed styles. The mockup's unused `stroke:none` rule is dropped. The figure is unchanged.
- **Slide 4, Your turn.** The readout under the sliders is built from DOM nodes rather than `innerHTML`. Its text and numbers are the mockup's.
- **Slide 4, id.** The section id is `equal` rather than `mockB`.
- **Your turn on slides 1 and 2.** These are choice buttons with feedback. Slides 5 and 6 use number boxes with Check, Hint and Show solution.
- **Slide 7, KVL at the start.** The check appears in the caption and the side panel, not in the figure, so that it does not cover the curves.
- **Model text.** A second paragraph gives the sign conventions, the scale of the figures, the rounding and the lab's ranges.
- **Links.** Previous goes to C26 v1.0.2 and Next to C27 v1.0.1. C25, C26 and C27 got links-only versions on 29 Dec 2026 so that they point to C25b and C26b.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check_c26b.py) |
|---|---|---|
| `−417 and −9583` | slide 3: roots at 100 Ω | decay rates of the stepped circuit |
| `−400 ± j1960` | slide 5: roots at 8 Ω | ringing period and envelope of the stepped circuit |
| `3.21 ms` | slide 5: one full swing | peak to peak of the stepped circuit |
| `k = 1.5 − j1.837` | slide 5: k for 3 V and 6000 V/s | k = (A_1 − jA_2)/2, from A_1 = 3 V and A_2 = 3.674 V fitted to the stepped circuit |
| `12,000 V/s` | slide 6: A_2 at 40 Ω | the straight line u(t) of the stepped circuit |
| `3.674` | slide 6: A_2 at 8 Ω (V) | fitted to the stepped circuit |
| `4, 25 and 625` | slide 3: 4L/R² in µF for 100, 40 and 8 Ω | 25 µF matches the critical 40 Ω found by bisection on the stepped circuit; 4 and 625 are 4L/R² by hand and are not stepped |
| `−14,000 V/s` | slide 7: A_2 | stepped circuit with the 12 V source |
| `0.171 A at 0.357 ms` | slide 7: current peak | stepped circuit |
| `4 + 5 + 3 = 12 V` | slide 7: KVL at t = 0 | element voltages of the stepped circuit at t = 0 |
| `data-ans="280"` | exit 1 (Np/s) | 28 Ω / (2 × 50 mH) |
| `data-ans="100"` | exit 2 (Ω) | critical R found by bisection on the stepped circuit |
| `data-ans="5000"` | exit 3 (V/s) | the straight line u(t) of the stepped circuit |
| `data-ans="960"` | exit 4 (rad/s) | 2π over the stepped period |
| `data-y="5.990"` | experiment 4: v_C at 1 ms (V) | stepped circuit |

## v1.0.0 (29 Dec 2026)
First release.
- **Re-read (29 Dec 2026).** "Make before break" is dropped: in this drawing it would short the source for an instant. The page says instead that an ideal switch moves instantly from the short to the source, so the loop is never open and the inductor current carries on, and that V₀ and I₀ are given (the loop was still ringing from an earlier event). Slide 7 keeps 0.1 A and says it is a different start from slide 6, so no key number changes. The Lab draws the circle of radius ω₀ and draws the roots' path as the true locus (R and C swept in steps, the critical point put in exactly). Slide 2's note gives the algebra (−b ± √(b² − 4c))/2 = −b/2 ± √((b/2)² − c); slide 1's Your turn says to try it after stage 5; slide 5's envelope height 4.74 V appears at stage 6 with its derivation, and the 5 ms label sits below the axis; slide 6's Your turn no longer quotes α = 1/(2RC); slide 4's side-panel headings start with the approved chip names; slide 3's imaginary-axis labels read j2,000 and −j2,000, left of the axis.
