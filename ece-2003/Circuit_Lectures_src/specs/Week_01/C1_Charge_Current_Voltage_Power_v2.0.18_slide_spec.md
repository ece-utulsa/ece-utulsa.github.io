# C1 · Charge, Current, Voltage and Power: slide spec v2.0.18 (repo copy for lecture_check)

**Design standard:** Doug's approved page "Charge, Current, Voltage and Power: slide mockups", claude.ai artifact 1A85uQ9Ytg6aZnDVTPT7P6 (73,383 bytes, SHA-256 9f6a4bb42fcd17a57972ad3db941dc29d21fd04a645cfc7818ae20116e872831, approved 21 Dec 2026, 18:40Z). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows the live C3a (shell, header, player, theme, colours).
**Briefing:** `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C1_v2.0.0.md`. Replaces v1.0.0 (the lamp circuit) and its spec. v2.0.1 (21 Dec 2026, with the release of C2 v2.0.0) changes only the summary's next link, from C2 v1.0.0 to C2 v2.0.0; everything else is v2.0.0 as built. v2.0.2 (21 Dec 2026, with C4 v2.0.0): the Next link opens C2 v2.0.1; nothing else changed. v2.0.18 (22 Dec 2026, links only, with the Week 2 lectures): the Next link opens C2 v2.0.2, and the summary's five points show (the shell hid them; this lecture has no summary player); nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as the approved page)

Header ("Charge, Current, Voltage and Power", no "C1"; Model and assumptions, Freeze dots, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (a lamp, 0.5 A in; answer 0.5 A out) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where charge, current, voltage and power came from** (5 stages): Franklin 1747; Coulomb 1785 and Volta 1800; Ampère 1820 and Joule 1841; Thomson 1897, the electron; SI 2019.
2. **Slide 1, Charge, and current as charge in motion** (6 stages): charge and e; electrons drift (left); the reference arrow (right); i = dq/dt with surface S and the Δq/Δt readout; q = ∫ i dt with the q–t plot (slope 3 A); drift speed 0.22 mm/s.
3. **Slide 2, Voltage** (6 stages): v_AB = dw/dq; polarity, rise and drop; five sources; the circuit with the reference node and node voltages 12, 6, 2 V; the energy walk (+12, −6, −6 J/C) with a moving test charge; two meanings of ground.
4. **Slide 3, Power** (6 stages): p = dw/dt; p = v i; delivered and absorbed; each element (table and pills); the power balance (bars); p(t) = v(t) i(t).
5. **Slide 4, Energy** (5 stages): w = ∫ p dt; R1 for 10 min, 10.8 kJ (plot); kWh; a resistor does not use up current (two ammeters, 3 A in and out); power rating.
6. **Slide 5, Worked example** at 18 V (6 stages): source 81 W; R1 40.5 W, R2 27 W; R3 9 W, R4 4.5 W; balance; square law (×2.25); one hour 0.081 kWh, 291.6 kJ.
7. **Slide 6, Summary and exit ticket** (no player): five points; key-equations table; next link to C2 v2.0.1; four questions with Check (3 A; left; 10.8 kJ; 2 W).
8. **Lab:** source 0–24 V, R1–R4 0.5–10 Ω; live v, i, p table; power-balance line; dots follow the solved currents; energy counter with Reset.
9. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C1-worksheet`); Export writes C1_worksheet.txt.

Narration: the page's script lines word for word, en-GB-SoniaNeural at −4 %, one clip per stage (34).

## Running circuit

| Element | Value | Voltage | Current | Power |
|---|---|---|---|---|
| source | 12 V | 12 V | 3 A | 36 W delivered |
| R1 | 2 Ω | 6 V | 3 A | 18 W |
| R2 | 3 Ω | 6 V | 2 A | 12 W |
| R3 | 4 Ω | 4 V | 1 A | 4 W |
| R4 | 2 Ω | 2 V | 1 A | 2 W |

Node voltages: node 1 12 V, node A 6 V, node B 2 V against the reference.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `1.602 176 634 × 10` | e (C), exact SI | 1.602176634e-19 |
| `6.2415 × 10` | electrons per coulomb (×10¹⁸) | 1/e = 6.2415e18 |
| `≈ 0.22 mm/s` | drift speed, 3 A, 1 mm², n = 8.5e28 | 3 / (8.5e28 · 1e-6 · e) = 0.2205 mm/s |
| `node 1: 12 V` | node voltage | 12 V |
| `A: 6 V` | node voltage | 12 · 2/(2+2) = 6 V |
| `B: 2 V` | node voltage | 6 · 2/6 = 2 V |
| `36 W = 18 + 12 + 4 + 2 W` | power balance (W) | 36 = 18 + 12 + 4 + 2 |
| `10 800 J = 10.8 kJ` | R1, 18 W for 600 s | 10.8 kJ |
| `3.6 MJ` | 1 kWh | 1000 · 3600 J |
| `0.288 kWh` | 36 W for 8 h | 0.288 |
| `18 V × 4.5 A = 81 W` | worked: source | 81 W |
| `9 V × 4.5 A = <b>40.5 W` | worked: R1 | 40.5 W |
| `40.5 + 27 + 9 + 4.5 = <b>81 W` | worked: balance | 81 W |
| `291.6 kJ` | worked: one hour | 81 · 3600 J |
| `144 W in, 144 W out` | experiment 1, 24 V | 144 W |
| `10 W of the 12 W` | experiment 2, R1 = 10 Ω | 10 W of 12 W |
| `R2: 6 V and 1.5 A, so 9 W. In 120 s it converts 1080 J` | experiment 4 | 6 V, 1.5 A, 9 W, 1080 J |
| `data-ans="10.8"` | exit 3 | 10.8 kJ |

## v2.0.18 (22 Dec 2026)
Links only, with the Week 2 order C5 Phasors, C6 Impedance and Admittance, C7 Resistors, Capacitors and Inductors: Previous/Next links point at the current files. No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (22 Dec 2026, with C5 Phasors v2.0.2, C6 Impedance v2.0.2 and C7 R, L and C v2.0.1): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.4, C3a v3.5.4, C3b v3.5.4, C4 v2.0.3). No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (22 Dec 2026, with C7 R, L and C v2.0.2 linking on to the new Week 3 lecture C8 Circuit Elements in Series v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.5, C3a v3.5.5, C3b v3.5.5, C4 v2.0.4, C5 v2.0.3, C6 v2.0.3, C7 v2.0.2). No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (22 Dec 2026, with C8 Circuit Elements in Series v2.0.1 linking on to the new lecture C9 Circuit Elements in Parallel v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.6, C3a v3.5.6, C3b v3.5.6, C4 v2.0.5, C5 v2.0.4, C6 v2.0.4, C7 v2.0.3, C8 v2.0.1). No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.7, C3a v3.5.7, C3b v3.5.7, C4 v2.0.6, C5 v2.0.5, C6 v2.0.5, C7 v2.0.4, C8 v2.0.2, C9 v2.0.1). No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.8, C3a v3.5.8, C3b v3.5.8, C4 v2.0.7, C5 v2.0.6, C6 v2.0.6, C7 v2.0.5, C8 v2.0.3, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.9, C3a v3.5.9, C3b v3.5.9, C4 v2.0.8, C5 v2.0.7, C6 v2.0.7, C7 v2.0.6, C8 v2.0.4, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.18 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.10, C3a v3.5.10, C3b v3.5.10, C4 v2.0.9, C5 v2.0.8, C6 v2.0.8, C7 v2.0.7, C8 v2.0.5, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.18 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.11, C3a v3.5.11, C3b v3.5.11, C4 v2.0.10, C5 v2.0.9, C6 v2.0.9, C7 v2.0.8, C8 v2.0.6, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.18 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.12, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.10, C6 v2.0.10, C7 v2.0.9, C8 v2.0.7, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.18 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.13, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.18 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.18 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.18 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.18 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.
