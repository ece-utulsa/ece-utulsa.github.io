# C26 · Second-Order RLC Circuits: slide spec v1.1.6 (repo copy for lecture_check)

> v1.0.1 (26 Dec 2026): links only. The summary's Next links to C27 The Laplace Transform and Its Table (Week 13). No teaching content or narration changed.

**Design standard:** the page "Second-Order RLC Circuits: slide mockups" (artifact 9b8466a0-1f48-4930-991f-5cafc62bffb5), version 1798206051-6386. Two student readers (first-time and strong) checked it, the real findings were fixed, and a new first-time reader checked the changed parts. **Demo release** on Doug's answer of 25 Dec 2026, "Yes, release both"; Doug has not yet reviewed this lecture slide by slide.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except for the items under "Departures" below. Anything the page does not show follows C25 First-Order RC and RL Circuits (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Sources:** Doug's second-order decks and talk cards, in the order of the cards, with their L = 1 mH and C = 1 µF plots and their symbols. The two worked problems and the circuits with switches are new. History: Savary (1827), Thomson (1853) and Feddersen (1859) rest on secondary sources.

**Placement:** Week 12, C26. Source folder `C26_SecondOrder/`, built file `Circuit_Lectures/Week_12/C26_Second_Order_RLC_Circuits_v1.0.1.html`.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 12 · C26" and the version badge; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** a 10 V source is switched onto R, L and an empty C; can the capacitor pass 10 V? Yes, if the resistance is small.

**Every player has** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side-panel rows appear at their stage; the current rows are ringed.

1. **Opening, Where the idea comes from** (4 stages): Savary; Thomson; Feddersen; this lecture.
2. **Slide 1, Two places to store energy** (5): two stores, two starts, trading, losing, a car.
3. **Slide 2, No source: build the equation** (5): 10 Ω, 1 mH, 1 µF from 10 V; KVL to a second-order equation.
4. **Slide 3, Solve it: a quadratic** (5): the characteristic equation, α and ω_0, two roots.
5. **Slide 4, Three kinds of answer** (5): 300, 63.2 and 10 Ω.
6. **Slide 5, Underdamped: how it rings** (5): ω_d, the triangle, the envelope, 201 µs.
7. **Slide 6, Two starting values, two constants** (5): value and slope; A_2 = −0.320 A.
8. **Slide 7, The parallel circuit** (5): α = 1/2RC, duality, 15.8 Ω.
9. **Slide 8, Add a DC source** (5): 4 V to 10 V with 40 Ω. "Show me the mistake": the starting value on the transient alone.
10. **Slide 9, How much damping do you want?** (5): 16.05 V on a 10 V source; ζ.
11. **Slide 10, The process: five steps** (5), with the fourth circuit (parallel with a current source) below it.
12. **Slide 11, Worked problem 1: series with a source** (6): A_1 = −12 V, A_2 = 3.5 V, 13.9 V at 0.55 ms.
13. **Slide 12, Worked problem 2: parallel, no source** (6): −10 V and 10 V, −4.72 V at 0.46 ms.
14. **Slide 13, Summary and exit ticket** (no player): nine points, six key equations, four questions with Check, 2 % tolerance (500 Np/s; 5000 rad/s; −200 A/s; 800 rad/s).
15. **Lab, Make it ring, then stop it:** the series circuit with L = 1 mH, R 5–300 Ω, C 0.4–4 µF, V_S 0–10 V, V_0 −10 to 10 V, I_0 −200 to 200 mA, time 0–500 µs; the curve, α, ω_0, ζ, which case, roots, voltage, current and highest voltage.
16. **Four experiments to hand in:** Find the edge; Measure a ring; Protect the capacitor; Your turn (1000 rad/s, 200 Ω, 2.642 V) with Check, Hint and Show solution. Saved in the browser (key `ece2003-C26-worksheet`); Export writes C26_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural at −4 %, one clip per stage (66 clips). Spoken-only forms: letters that stand for quantities ("e to the s t", "d v by d t", "L C", "2 R C", "omega d", "R times i") and "neper" are respelled for the voice, "voltage" is read as "voltidge" (shared rule), and numbers with two or more decimals are read digit by digit.

## Departures from the page

- **Text colours.** Green, orange, red and gray text uses deeper shades so it reaches 4.5:1; lines, curves and dots keep the page's colours.
- **Lines.** Grid lines use the standard grid style; the zero lines inside plots are 2.4 px.
- **Model text.** A second paragraph adds the sign conventions, the scale of the figures, the rounding and the lab's ranges.
- **Links.** The summary links back to C25 and on to the first Laplace lecture of Week 13.
- **Exit ticket.** Each wrong answer names the slide that teaches it (7, 3, 6, 5); a box without a number is refused.
- **Phone width.** Equations in the side panel are smaller below 480 px, so that the longest fits.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `one swing takes 2π/` | slide 5: 201 µs at 10 Ω | peak to peak of the stepped circuit |
| `10.46 V at 128 µs` | slide 8: highest voltage | stepped circuit |
| `16.05 V: 60 % over, 10 Ω` | slide 9: overshoot | stepped circuit |
| `13.9 V at 0.55 ms` | slide 11: peak | stepped circuit |
| `slope: 36,000 + 14,000 = 50,000 V/s` | slide 11: check of the slope | 0.2 A / 4 µF |
| `−4.72 V at 0.46 ms` | slide 12: lowest voltage | stepped circuit |
| `data-ans="500"` | exit 1 (Np/s) | 1/(2 × 500 Ω × 2 µF) |
| `data-ans="5000"` | exit 2 (rad/s) | 2π over the stepped period |
| `data-ans="-200"` | exit 3 (A/s) | −(30 × 0.1 + 2)/25 mH |
| `data-ans="800"` | exit 4 (rad/s) | 2π over the stepped period |
| `data-y="2.642"` | experiment 4: v_C at 1 ms (V) | stepped circuit |

## v1.0.1 (25 Dec 2026)
First release.

## v1.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. One line, once in the lecture: "We use one-sided functions, because we look at what happens after t = 0." Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v1.0.1.

## v1.1.6 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.1.0.
