# C8 · Circuit Elements in Series: slide spec v2.0.12 (repo copy for lecture_check)

**Design standard:** the page "Circuit Elements in Series: slide mockups", version 1797948839-560b, approved by the principal for demo release (scratch copy series_art.html, 92,898 bytes, SHA-256 1aefefad3d0c62bb69e050655ffa1b686d29b482d53511de14b66df092adc70b, 22 Dec 2026). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules of 22 Dec 2026 say otherwise (listed under "Departures" below). What the page does not show follows C7 Resistors, Capacitors and Inductors v2.0.12 (shell v05, core v2, header, player, theme, colours). Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the font link.
**Briefing:** the parent session's build briefing for Week 3 C8 v2.0.12 (22 Dec 2026), with the principal's lecture rules of the same day: KCL/KVL derivations staged with the KVL loop drawn; an "impedances in series" slide; a "What we determined" closing list; voltage blue, current red, power green (bright primaries for lines, text darkened to 4.5:1); phase stated for the current; summary equations one per line; waves with time to the right; spoken "times" and "sub"; labels never on arrows, curves or dashed lines; light theme first. Source folder `C8_Series/`, built file `Circuit_Lectures/Week_03/C8_Circuit_Elements_in_Series_v2.0.12.html`.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 03/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Circuit Elements in Series", no "C8"; Model and assumptions, Freeze dots, Dark view) · section links · "Before you start: predict" (6 µF and 3 µF in series across 12 V: which has the larger voltage? answer: the 3 µF one, 8 V) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed. Charge dots, in the current's red, move along the series chains (Freeze dots stops them).

1. **Opening, Where series connection comes from** (4 stages): Volta's pile (1800, cell voltages add), Ohm (1827, resistances of parts in a row add), Kirchhoff (1845, KCL and KVL explain why), this lecture.
2. **Slide 1, Series: the same current by KCL, voltages sum by KVL** (8 stages): the definition (only two elements at the node between them); KCL at node 1, i₁ − i₂ = 0; KCL at nodes 2 and 3, i₁ = i₂ = i₃ = i₄ = i; a third element at node 2 breaks it (i₂ = i₃ + i₅); signs by the passive sign convention; KVL around the loop (drawn on the figure), −v + v₁ + v₂ + v₃ + v₄ = 0; v = v₁ + v₂ + v₃ + v₄; Ohm's law gives R_eq = R₁ + R₂ + R₃ + R₄.
3. **Slide 2, Inductors and capacitors in series** (6 stages): 2 mH and 4 mH at di/dt = 1000 A/s give 2 V and 4 V; L_eq = L₁ + L₂ = 6 mH; capacitors in series hold the same q; 6 µF and 3 µF across 12 V: q = 24 µC, 4 V and 8 V (the smaller C takes the larger v); 1/C_eq = 1/6 + 1/3, C_eq = 2 µF; smaller than either.
4. **Slide 3, Impedances in series** (6 stages): Z = R + jX for each element; KCL in phasors, one current I; V_k = Z_k I; KVL in phasors (the loop drawn on the figure), Z_eq = Z₁ + Z₂ + Z₃; tip to tail on the complex plane to Z_eq = 6 + j8 Ω; parts add (R_eq = 6 Ω, X_eq = 3 − 5 + 10 = 8 Ω, X_L plus and X_C minus), 10∠53.13° Ω, magnitudes 5 + 5 + 10.2 do not add.
5. **Slide 4, Sources in series** (6 stages): 9 V + 3 V = 12 V; turned around, 9 − 3 = 6 V (algebraic sum); one equivalent 6 V source; current sources must match (2 A and 2 A); 2 A and 3 A in series: KCL demands 2 = 3, no solution; the rule.
6. **Slide 5, Worked example: a series RLC loop** (6 stages): ω = 1000 rad/s, 6 Ω, 16 mH (j16 Ω), 125 µF (−j8 Ω); Z = 6 + j8 = 10∠53.13° Ω; I = 1∠−53.13° A; V_R = 6∠−53.13°, V_L = 16∠36.87°, V_C = 8∠−143.13° V tip to tail; KVL (3.6 − j4.8) + (12.8 + j9.6) + (−6.4 − j4.8) = 10 + j0 V, peaks 6 + 16 + 8 = 30 do not add; X_L > X_C: inductive, the current lags V_s by 53.13°.
7. **Summary and exit ticket** (no player): "What we determined", ten points (visible); key equations one per line (v = v₁ + v₂ + …, R_eq = R₁ + R₂ + …, 1/C_eq = 1/C₁ + 1/C₂, Z_eq = ΣZ_k); "Previous: the R, L and C lecture" (../Week_02/C7_Resistors_Capacitors_and_Inductors_v2.0.14.html); "Next in Week 3: circuit elements in parallel." as text, no link (C9 not built); four questions with Check, 2 % tolerance, true minus accepted (10 Ω; 2 µF; 6 V; 5 Ω).
8. **Lab, Series chain:** a source 0–24 V (1 V steps, start 12 V) across R₁ to R₄, 0–10 Ω in 0.5 Ω steps (start 2, 3, 4, 3 Ω); the source voltage as one bar split into the four resistor voltages, to scale; "i = … A through every resistor"; live line "R_eq = … Ω, i = V / R_eq = … A, v₁ + v₂ + v₃ + v₄ = … V"; every resistor at 0 Ω: a short across the source, said in place of numbers.
9. **Four experiments to hand in:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C8-worksheet`); Export writes C8_worksheet.txt.

Narration: the page's per-stage notes word for word, en-GB-RyanNeural at −4 %, one clip per stage (36). Spoken-only forms (meta.json "respell"): R1, i2, v3, L1, C2, Z1, V1 and so on read "R 1", "i 2" (as "R one"); "V R", "V L", "V C" read "V sub R" and so on; "X L", "X C" read "X sub L", "X sub C"; the terminals a and b read "ay" and "bee"; "phasor" read "fayzer".

## Departures from the page (the principal's rules of 22 Dec 2026, or a picture that would mislead)
- Charge dots in the current's red (the page: blue); on slide 2 they stop at each capacitor plate (the page ran them across the dielectric).
- Slide 1's i₅ label and the KCL line about it in red (the page: orange).
- Slide 3 stages 4 and 5: the KVL loop drawn on the figure (band along the chain, dashed way back from b to a, direction arrow), as slide 1 draws it; the chain's dots run under the impedance boxes.
- The lab's four voltage parts all blue, parted by gaps (the page: blue, red, green, orange).
- Value arrows of slide 3's complex plane and slide 5's phasors end one stroke width short so the arrowheads' tips land on the values.

## Running circuit

| Quantity | Value |
|---|---|
| slide 2 | L₁ = 2 mH, L₂ = 4 mH, di/dt = 1000 A/s; C₁ = 6 µF, C₂ = 3 µF across 12 V |
| slide 3 | Z₁ = 4 + j3 Ω, Z₂ = −j5 Ω, Z₃ = 2 + j10 Ω |
| slide 4 | 9 V and 3 V; 2 A and 2 A (or 3 A) |
| worked example | R = 6 Ω, L = 16 mH, C = 125 µF, ω = 1000 rad/s, V_s = 10∠0° V |
| lab | 12 V across 2, 3, 4 and 3 Ω (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `= 6 V` | slide 2: v_L1 + v_L2 | 2 mH × 1000 + 4 mH × 1000 |
| `= 6 mH` | slide 2: L_eq | 2 + 4 |
| `24 µC` | slide 2: q = C_eq v | 2 µF × 12 V |
| `= 2 µF` | slide 2: C_eq | 1/(1/6 + 1/3) |
| `6 + j8 = 10∠53.13° Ω` | slide 3: Z_eq | (4 + j3) + (−j5) + (2 + j10) |
| `5 + 5 + 10.2 ≠ 10` | slide 3: magnitudes | abs(4 + j3), abs(−j5), abs(2 + j10) |
| `9 − 3 = 6 V` | slide 4: opposing sources | 9 − 3 |
| `10∠53.13° Ω` | worked: Z | 6 + j16 − j8 |
| `1∠−53.13° A` | worked: I | 10/Z |
| `8∠−143.13° V` | worked: V_C | −j8 I |
| `(3.6 − j4.8) + (12.8 + j9.6) + (−6.4 − j4.8)` | worked: KVL | rectangular V_R, V_L, V_C |
| `data-ans="10"` | exit 1 (Ω) | 2 + 3 + 5 |
| `data-ans="2"` | exit 2 (µF) | 1/(1/6 + 1/3) |
| `data-ans="6"` | exit 3 (V) | 9 − 3 |
| `data-ans="5"` | exit 4 (Ω) | abs(3 + j(10 − 6)) |

## v2.0.12 (22 Dec 2026)
links only (22 Dec 2026, with the new lecture C9 Circuit Elements in Parallel v2.0.0; Doug: "Release Parallel"): the summary's "Next in Week 3: circuit elements in parallel." now links to C9 v2.0.0, and its Previous link points at C7 v2.0.12. No teaching content changed.

## v2.0.12 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.12, C3a v3.5.7, C3b v3.5.7, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.1). No teaching content changed.

## v2.0.12 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.12, C3a v3.5.8, C3b v3.5.8, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v2.0.12 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.12, C3a v3.5.9, C3b v3.5.9, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.12 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.12, C3a v3.5.10, C3b v3.5.10, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.12 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.12, C2 v2.0.12, C3a v3.5.11, C3b v3.5.11, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.12 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.13, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.12 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.12 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.12, C8 v2.0.12, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.12 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.12, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.12 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.12, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.12 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.
