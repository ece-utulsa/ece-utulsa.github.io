# C23 · Power Factor and Its Correction: slide spec v1.0.1 (repo copy for lecture_check)

**Design standard:** the page "Power Factor and Its Correction: slide mockups" (artifact 3XjjKdif1L8V86Xq4iBQjv), version 1798056435-ed6c, approved by Doug on 23 Dec 2026: "power factor lecture is good for demo release".

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except for the items under "Departures" below. Anything the page does not show follows C18 Mesh-Current Analysis (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Sources:** Doug's notes "Power Factor" and "Power Factor Correction" (slide 6 is their worked example). The numbers of slides 4, 5, 8 and 9 are new. History: C. P. Steinmetz, US patent 513,370 (23 January 1894), read directly; Fleming's 1892 naming of the power factor is from secondary sources.

**Placement:** Week 11, C23. Source folder `C23_PowerFactor/`, built file `Circuit_Lectures/Week_11/C23_Power_Factor_and_Its_Correction_v1.0.0.html`.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 11 · C23" and the version badge; buttons for Model and assumptions, Freeze dots and Dark view. Section links follow.

**"Before you start: predict":** a 25 A motor and a 9.2 A capacitor in parallel: does the source current go up or down? Down, to 20.8 A.

**Every player has** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where the idea comes from** (4 stages): Fleming 1892; Steinmetz 1893; the condenser patent 1894; this lecture.
2. **Slide 1, What power factor is** (5): v, i and p in phase; lagging; the average; volt-amperes; the ratio, 0.80.
3. **Slide 2, Lagging or leading** (5): reference; lagging; leading; same number; say both.
4. **Slide 3, From zero to one** (4): unity; zero; between; the triangle.
5. **Slide 4, Why a low power factor costs money** (5): 4.8 kW at 240 V over 0.4 Ω: 20 A and 25 A, 160 W and 250 W, 4.8 kVA and 6.0 kVA.
6. **Slide 5, Several loads on one line** (5): 6 kW at 0.60 and 9 kW at unity: 15 kW, 8 kvar, 17 kVA, 0.88 lagging.
7. **Slide 6, The idea: supply Q at the load** (5): 80 W, 60 VAR, 45 VAR capacitor, 15 VAR left, 81.4 VA, 0.98.
8. **Slide 7, Sizing the capacitor** (5): S_C = |V|²/Z_C*; ΔQ; X_C; C = ΔQ/(ω|V|²); the process in four steps.
9. **Slide 8, Worked problem** (5): 4.8 kW, 0.80 to 0.96, 240 V, 60 Hz: 2.2 kvar, 26.2 Ω, 101 µF, 25 A to 20.8 A. "Show me the mistake": ΔQ from the apparent powers.
10. **Slide 9, How far to correct** (4): to 0.96; to unity, 166 µF; past it, 250 µF; 1 kW light load.
11. **Slide 10, Summary and exit ticket** (no player): eight points, four key equations, four questions with Check, 2 % tolerance (0.6; 20 A; 5 kVA; 3 kvar).
12. **Lab, Correction lab:** 240 V, 60 Hz; P 1–6 kW (0.2 kW steps), pf 0.60–1.00 (0.01 steps), C 0–250 µF (1 µF steps); two power triangles to one scale, both sets of values, the current saved, the line loss, and Q from the capacitor and from the source.
13. **Four experiments to hand in:** Check slide 8; Find the minimum; The load goes home; Your turn (3 kW at 0.60 to unity: 4 kvar, 184 µF, 12.5 A) with Check, Hint and Show solution. Saved in the browser (key `ece2003-C23-worksheet`); Export writes C23_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural at −4 %, one clip per stage (47 clips). Spoken-only forms: "vars", "rms", "minus j", "plus j", "by j", "omega C" and "delta Q" are respelled for the voice, "voltage" is read as "voltidge" (shared rule), numbers with two or more decimals are read digit by digit, and slide 8's fourth clip has its numbers written as words.

## Departures from the page

- **Text colours.** Green, orange, red and gray text uses deeper shades so it reaches 4.5:1; lines, arrows and dots keep the page's colours.
- **Line widths.** Phasor arrows are 5 px, the lecture's standard arrow, not 4 px; slide 9's grid lines use the standard grid style.
- **Labels.** Slide 6's θ and slide 8's "9.2 A" moved a few pixels to clear the lines beside them; on a phone the key equations stack above their notes.
- **Lab.** The two live equations are on two lines; the key also names the source's |S|, and the note says its line is black in the light view and white in the dark view.
- **Model text.** A second paragraph adds the signs, the scale of the figures, the rounding and the lab's ranges.
- **Links.** "Previous, in Week 10" and "Next, in Week 11" are named as text without links: those lectures are not published yet.
- **Exit ticket.** Each wrong answer names the slide that teaches it (1, 4, 5, 8); a box without a number is refused.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `line loss 160 W` | slide 4: load A | 20² × 0.4 |
| `line loss 250 W` | slide 4: load B | 25² × 0.4 |
| `pf = 15/17 = 0.88 lagging` | slide 5: the pair | (15 + j8) kVA |
| `<mn>81.4</mn>` | slide 6: |S| after (VA) | |80 + j15| |
| `101 µF` | slide 8: C | 2200/(2π·60·240²) |
| `20.8 A` | slide 8: line current after | 5000/240 |
| `21.4 A, 0.93 leading` | slide 9: 250 µF | 4.8 kW at 0.80 with 250 µF |
| `7.3 A, 0.57 leading` | slide 9: 1 kW, 101 µF | 1 kW at 0.80 with 101 µF |
| `data-ans="0.6"` | exit 1 | 3/5 |
| `data-ans="20"` | exit 2 (A) | 2400/(240 × 0.5) |
| `data-ans="5"` | exit 3 (kVA) | |4 + j3| |
| `data-ans="3"` | exit 4 (kvar) | 4 kW at 0.80 |
| `data-y="184.2"` | experiment 4: C (µF) | 4000/(2π·60·240²) |

## v1.0.0 (23 Dec 2026)
First release, to match the approved page (version 1798056435-ed6c).

## v1.0.1 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Summary links: "Previous, in Week 10:" links C22 Maximum Power Transfer, "Next, in Week 11:" links C24 Maximum Power Transfer in AC Circuits, and "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), each by its current file name. Everything else in this spec is unchanged from v1.0.0.
