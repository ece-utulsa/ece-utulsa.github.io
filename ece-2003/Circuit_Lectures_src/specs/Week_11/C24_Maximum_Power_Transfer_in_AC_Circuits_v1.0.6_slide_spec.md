# C24 · Maximum Power Transfer in AC Circuits: slide spec v1.0.6 (repo copy for lecture_check)

**Design standard:** the page "Maximum Power Transfer in AC Circuits: slide mockups" (artifact BnXVUYcsGfrpHMRKbmSnDN), version 1798060425-fa50, approved by Doug on 25 Dec 2026: "Good for release".

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except for the items under "Departures" below. Anything the page does not show follows C23 Power Factor and Its Correction (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Sources:** Doug's notes "Maximum Power Transfer" and his April 2020 process notes. The notes derive the result and have no worked AC example, so all numbers are new; slides 6 and 7 and the lab are additions. History: C. P. Steinmetz, Theory and Calculation of Alternating Current Phenomena (1897), read directly; Jacobi (about 1840) and Edison and Upton (1879) are from secondary sources.

**Placement:** Week 11, C24. Source folder `C24_MaxPowerAC/`, built file `Circuit_Lectures/Week_11/C24_Maximum_Power_Transfer_in_AC_Circuits_v1.0.0.html`.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 11 · C24" and the version badge; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** 6 + j8 Ω source: 6 Ω, 10 Ω, or 6 Ω with a capacitor? The 6 Ω with −8 Ω: 150 W.

**Every player has** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where the idea comes from** (4 stages): Jacobi; Edison and Upton; Steinmetz; this lecture.
2. **Slide 1, The question** (5): 60 V rms behind 6 + j8 Ω; an adjustable load; the current; real power; two unknowns.
3. **Slide 2, First the reactance: cancel it** (5): R_L held at 6 Ω: 104 W, 54 W, 150 W; X_L = −X_Th; 5 A.
4. **Slide 3, Then the resistance: find the peak** (5): the two ends; the slope; R_L = R_Th; 150 W.
5. **Slide 4, Both together: the conjugate match** (5): impedance plane; 12 Ω; 50 V, −200 VAR; Z_L = Z_Th gives 54 W.
6. **Slide 5, 4 or 8? Check rms or peak** (4): 60 V rms, 84.9 V peak; 0 to 300 W; the mistake.
7. **Slide 6, If the load can only be a resistor** (5): 104 W at 6 Ω; R_L = |Z_Th| = 10 Ω, 112.5 W; 75 %.
8. **Slide 7, Most power is not best efficiency** (4): 50 % at the match; 24 Ω: 96 W, 80 %; when to match.
9. **Slide 8, The process, step by step** (4).
10. **Slide 9, Worked problem** (5): 70.7∠45° V, 5 + j12 Ω, 5 − j12 Ω, 83.3 µF, 250 W; 625 W from the source. "Show me the mistake": the sign not changed, 37 W.
11. **Slide 10, Summary and exit ticket** (no player): eight points, five key equations, four questions with Check, 2 % tolerance (4 Ω; 20 W; 5 Ω; 40 W).
12. **Lab, Find the peak:** the source of slide 1; R_L 1–40 Ω and X_L −24 to 20 Ω (0.5 Ω steps); the load as a point among circles of equal power (140, 112.5 and 80 W); current, load voltage, power, share of 150 W, efficiency.
13. **Four experiments to hand in:** Climb to the top; A resistor alone; Power or efficiency; Your turn (100 V rms, 4 − j3 Ω: 4 Ω, +3 Ω, 625 W) with Check, Hint and Show solution. Saved in the browser (key `ece2003-C24-worksheet`); Export writes C24_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural at −4 %, one clip per stage (46 clips). Spoken-only forms: "rms", "plus j", "minus j", "with j", "the j", "Jacobi" and "terminals a and b" are respelled for the voice, "voltage" is read as "voltidge" (shared rule), numbers with two or more decimals are read digit by digit, and slide 9's fourth clip has its numbers written as words.

## Departures from the page

- **Text colours.** Green, orange, red and gray text uses deeper shades so it reaches 4.5:1; lines, curves and dots keep the page's colours.
- **Line widths.** The thinnest dashed guide lines are 2.5 px, not 2 px; grid lines use the standard grid style.
- **Labels and spacing.** Three labels on slides 6 and 7 are moved a few pixels, clear of the curves and grid lines; stacked equations have a small gap.
- **Lab.** The two live equations are on two lines.
- **Model text.** A second paragraph adds the signs, the scale of the figures, what slide 1's dots show, the rounding and the lab's ranges.
- **Links.** The summary links back to C23; "Next, in Week 12" is named as text, since that lecture is not published yet.
- **Exit ticket.** Each wrong answer names the slide that teaches it (2, 3, 6, 5); a box without a number is refused.
- **Experiment 4.** The Check messages name the parts in words.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `no reactance: 104 W` | slide 2: 6 Ω alone | 60² × 6/(12² + 8²) |
| `+8 Ω: 54 W` | slide 2: 6 + j8 Ω | 60² × 6/(12² + 16²) |
| `−200 VAR` | slide 4: Q in the load | 5² × (−8) |
| `84.9 V peak` | slide 5 | 60√2 |
| `112.5 W is 75 % of 150 W` | slide 6: 10 Ω alone | 60² × 10/(16² + 8²) |
| `83.3 µF` | slide 9: C | 1/(1000 × 12) |
| `625 W from the source = 325 + 50 + 250 W` | slide 9: power balance | node voltage |
| `Only 37 W of a possible 250 W` | slide 9: the mistake | 5000 × 5/26² |
| `data-ans="4"` | exit 1 (Ω) | −Im(3 − j4) |
| `data-ans="20"` | exit 2 (W) | 20²/(4 × 5) |
| `data-ans="5"` | exit 3 (Ω) | |3 − j4| |
| `data-ans="40"` | exit 4 (W) | 40²/(8 × 5) |
| `data-y="625"` | experiment 4: P (W) | 100²/(4 × 4) |

## v1.0.0 (25 Dec 2026)
First release, to match the approved page (version 1798060425-fa50).

## v1.0.1 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Summary link: "Next, in Week 12:" links C25 First-Order RC and RL Circuits by its current file name. Everything else in this spec is unchanged from v1.0.0.

## v1.0.6 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.0.1.
