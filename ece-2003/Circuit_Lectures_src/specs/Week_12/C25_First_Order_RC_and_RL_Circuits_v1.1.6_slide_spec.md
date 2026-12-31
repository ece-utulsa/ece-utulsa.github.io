# C25 · First-Order RC and RL Circuits: slide spec v1.1.6 (repo copy for lecture_check)

**Design standard:** the page "First-Order RC and RL Circuits: slide mockups" (artifact 189d5084-9fd4-4b38-b51c-351a63327649), version 1798204912-7246. Two student readers (first-time and strong) checked it, the real findings were fixed, and a new first-time reader checked the changed parts. **Demo release** on Doug's standing answer of 25 Dec 2026, "Yes, demo release them"; Doug has not yet reviewed this lecture slide by slide.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except for the items under "Departures" below. Anything the page does not show follows C24 Maximum Power Transfer in AC Circuits (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Sources:** Doug's First Order decks and talk cards, in the order of the cards. The circuits and numbers are new. The op-amp first-order problem in the notes is left out. History: Henry (1832), Faraday (1853) and Thomson (1855) rest on secondary sources.

**Placement:** Week 12, C25. Source folder `C25_FirstOrder/`, built file `Circuit_Lectures/Week_12/C25_First_Order_RC_and_RL_Circuits_v1.0.0.html`.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 12 · C25" and the version badge; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** both resistors are doubled; which circuit gets slower? Only the capacitor's.

**Every player has** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side-panel rows appear at their stage; the current rows are ringed.

1. **Opening, Where the idea comes from** (4 stages): Henry; Faraday; Thomson; this lecture.
2. **Slide 1, Why there is a transient** (5): stored energy; a change; no jump; continuity; what can jump.
3. **Slide 2, No source: build the equation** (5): 12 V on 100 µF, 2 kΩ; KVL; the element law.
4. **Slide 3, Solve it: guess an exponential** (5): the derivation one line at a time.
5. **Slide 4, What the time constant tells you** (5): 4.41 V; five time constants; the starting slope; 1, 2 and 4 kΩ.
6. **Slide 5, The inductor: the same story, turned around** (5): 3 A, 4 Ω, 0.8 H; L/R; duality; bigger R is faster; Henry's spark.
7. **Slide 6, Add a DC source** (5): 12 V, v_C(0) = 4 V; forced plus natural; K = −8 V. "Show me the mistake": K = V_0.
8. **Slide 7, Four circuits, one answer** (5): one form; three numbers; zero-input and zero-state.
9. **Slide 8, The process: find three numbers** (4).
10. **Slide 9, Worked problem 1: a capacitor** (6): 18 V to 12 V, 0.1 s; i_C = −3 mA at 0⁺.
11. **Slide 10, Worked problem 2: an inductor** (6): 2 A to 3 A, 0.05 s; v_L = 8 V at 0⁺.
12. **Slide 11, Summary and exit ticket** (no player): nine points, six key equations, four questions with Check, 2 % tolerance (0.04 s; 0.2 s; 6 V; 4.94 V).
13. **Lab, Set the three numbers:** slide 6's circuit with V_0 and V_A −12 to 12 V, R 0.5–4 kΩ, C 50–250 µF and time 0–2 s; the curve, one time constant, your time and the final value; voltage, current, energy, progress.
14. **Four experiments to hand in:** Count time constants; Design the speed; What jumps; Your turn (0.5 s, 5 A, 4.264 A) with Check, Hint and Show solution. Saved in the browser (key `ece2003-C25-worksheet`); Export writes C25_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural at −4 %, one clip per stage (55 clips). Spoken-only forms: "the s t", "s is minus", "d v by d t", "d i by d t" and "at t equals" are respelled for the voice, "voltage" is read as "voltidge" (shared rule), and numbers with two or more decimals are read digit by digit.

## Departures from the page

- **Text colours.** Green, orange, red and gray text uses deeper shades so it reaches 4.5:1; lines, curves and dots keep the page's colours.
- **Lines.** Grid lines use the standard grid style; the divider on slide 1 is 2.5 px.
- **Model text.** A second paragraph adds the sign convention, the scale of the figures, the rounding and the lab's ranges.
- **Links.** The summary links back to C24; "Next, in Week 12" is named as text, since that lecture is not published yet.
- **Exit ticket.** Each wrong answer names the slide that teaches it (8, 10, 5, 6); a box without a number is refused.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `4.41 V, 36.8 % left` | slide 4: after one T_C | 12 V stepped for 0.2 s |
| `= 60 V/s` | slide 4: starting slope | 12/0.2 |
| `starts at −24 V instead of −12 V` | slide 5: v_L with 8 Ω and 4 Ω | −8 × 3, −4 × 3 |
| `then 2.94 V after one T` | slide 6: the gap | 12 − 9.06 |
| `24 × 12/(4 + 12) = 18 V` | slide 9: V_0 | node voltage |
| `24 × 4/(4 + 4) = 12 V` | slide 9: V_final | node voltage |
| `1.5 mA in, 4.5 mA out` | slide 9: KCL at 0⁺ | 6/4; 18/12 + 18/6 |
| `24 − (6 + 2) × 2 = 8 V` | slide 10: v_L at 0⁺ | L di/dt |
| `data-ans="0.04"` | exit 1 (s) | 2 kΩ × 20 µF |
| `data-ans="0.2"` | exit 2 (s) | 0.6/3 |
| `data-ans="6"` | exit 3 (V) | 2 × 3 |
| `data-ans="4.943"` | exit 4 (V) | 2 + 8/e |
| `data-y="4.264"` | experiment 4: i_L(T_C) (A) | 5 − 2/e |

## v1.0.0 (25 Dec 2026)
First release.

## v1.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. One line, once in the lecture: "We use one-sided functions, because we look at what happens after t = 0." Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v1.0.0.

## v1.1.3 (31 Dec 2026): Week 2 order

Doug, 31 Dec 2026: "the week 2 lecture must have impedance first after the phasors and before the resistors, capacitors and inductors". Model text: "the capacitor and inductor laws (C7) are taken as known" (the R, L and C lecture is C7 again; it said C6).

## v1.1.6 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.1.3.
