# C2 · The Lumped Circuit Model: slide spec v2.0.17 (repo copy for lecture_check)

**Design standard:** Doug's approved page "The Lumped Circuit Model: slide mockups", claude.ai artifact GwzoDP68HAUcLkCxMoXwnt (73,151 bytes, SHA-256 f555279e6f9332628ca17eb7a8d149fe714e0838d241335ed358c1b81b1edaec, approved 21 Dec 2026, 18:50Z and 18:52Z). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C1 v2 (shell v05, header, player, theme, colours).
**Briefing:** `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C2_v2.0.0.md`. Replaces v1.0.0 (the 300 Ω and 600 Ω circuit) and its spec. v2.0.1 (21 Dec 2026, with C4 v2.0.0): the Previous link opens C1 v2.0.17 and the Next link C3a v3.5.1; nothing else changed. v2.0.17 (22 Dec 2026, links only, with the Week 2 lectures): the links open C1 v2.0.17 and C3a v3.5.2, and the summary's five points show (the shell hid them; this lecture has no summary player); nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as the approved page)

Header ("The Lumped Circuit Model", no "C2"; Model and assumptions, Freeze dots, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (the voltage across an open switch; answer: not zero) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage (some leave again); the current row is ringed.

1. **Opening, Where the lumped circuit model came from** (4 stages): Ohm 1827 and Kirchhoff 1845 (elements as points); Maxwell 1865 (fields everywhere); small and slow (d ≪ λ); the lumped circuit model, 1969. (The approved page names the authors and title of the 1969 book; lecture_check bans author names, so they are left out, ruled in the Claude Code session on 21 Dec 2026.)
2. **Slide 1, The lumped model: elements, wires and nodes** (6 stages): element box, i in = i out; v with + and −; ideal wire; one node ring; the lecture circuit with its four nodes circled; "4 nodes, 5 branches".
3. **Slide 2, When is a circuit lumped?** (6 stages): moving wave and λ text; λ = c/f on a log size scale 1 mm to 10⁴ km; the lumped zone up to λ/10; the circuit-size marker; DC; beyond the rule. Frequency slider DC, then 10⁰ to 10¹⁰ Hz; size buttons 1 cm, 10 cm, 10 m, 100 km. Presets: stages 1–3 60 Hz, 4 1 GHz, 5 DC, 6 1 GHz; board 10 cm.
4. **Slide 3, Open circuit and short circuit** (6 stages): open card; R4 opened (stages 2–3, 2.4 A pills); 7.2 V across the open (stage 3); short card; short across R2 (6 A, 12 V across R1); 72 W on R1. Dots per stage [source, R2, R3–R4, short]: [3,2,1,0], [2.4,2.4,0,0] ×2, [3,2,1,0], [6,0,0,6] ×2.
5. **Slide 4, A switch is an open or a short** (5 stages): switch S on the top wire of the R3 branch, closed at stages 1–2, open from 3; 2.4 A pills; 7.2 V across S (stage 4); the t = 0 arrow (stage 5). Dots: normal at 1–2, [2.4,2.4,0,0] from 3.
6. **Slide 5, Worked example** with S open (6 stages, readings frozen): 5 Ω; 2.4 A; 4.8 V and 7.2 V; 7.2 V across S; 11.52 W and 17.28 W; 28.8 W balance.
7. **Slide 6, Summary and exit ticket** (no player): five points; key-equations table; previous link to C1 v2.0.17 and next link to C3a v3.5.1; four questions with Check (6 m at 50 MHz, 2 % tolerance; true; 6 A; no).
8. **Lab:** source 0–24 V; switch S closed/open, R2 3 Ω/short, R4 2 Ω/open, drawn on the schematic; live v, i, p table with the switch and the short; "not set" for S and R4 when both are open; power-balance line; dots follow the solved currents; energy counter with Reset.
9. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C2-worksheet`); Export writes C2_worksheet.txt.

Narration: the page's script lines word for word, en-GB-SoniaNeural at −4 %, one clip per stage (33).

## Running circuit

| Case | Source current | Other readings |
|---|---|---|
| normal (S closed) | 3 A | i2 = 2 A, i3 = i4 = 1 A |
| R4 open, or S open | 2.4 A | v1 = 4.8 V, node A 7.2 V, 7.2 V across the open |
| R2 shorted | 6 A | 12 V across R1, 72 W in R1 |
| S open at 18 V | 3.6 A | 10.8 V across S, 64.8 W delivered |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `299 792 458 m/s` | c, free space | exact SI |
| `60 Hz: 5000 km` | λ at 60 Hz (shown to 3 figures) | 299 792 458 / 60 = 4 996 541 m |
| `1 MHz: 300 m` | λ at 1 MHz | 299.8 m |
| `1 GHz: 30 cm` | λ at 1 GHz | 29.98 cm |
| `λ/10 = 3 cm` | λ/10 at 1 GHz | 2.998 cm |
| `lumped up to about 300 MHz` | 10 cm board limit | c / (10 · 0.1 m) = 299.8 MHz |
| `12 V / 5 Ω = 2.4 A` | R4 open | 12 / (2 + 3) |
| `2.4 A × 3 Ω = <b>7.2 V</b>` | voltage across the open R4 | 7.2 V |
| `12 V / 2 Ω = 6 A` | R2 shorted | 12 / 2 |
| `6² × 2 = 72 W` | R1 with R2 shorted | 72 W |
| `<b>4.8 V</b>` | worked: R1 | 2 · 2.4 |
| `7.2 V − 0 V = <b>7.2 V</b>` | worked: across S | 7.2 V |
| `<b>11.52 W</b>` | worked: R1 | 4.8 · 2.4 |
| `<b>17.28 W</b>` | worked: R2 | 7.2 · 2.4 |
| `<b>28.8 W</b> = 11.52 + 17.28` | worked: balance | 28.8 W |
| `3.6 A; 10.8 V across S; 64.8 W` | experiment 4, 18 V | 18 / 5; 3.6 · 3; 18 · 3.6 |
| `data-ans="6"` | exit 1 and 3 | 5.996 m; 6 A |

## v2.0.17 (22 Dec 2026)
Links only, with the Week 2 order C5 Phasors, C6 Impedance and Admittance, C7 Resistors, Capacitors and Inductors: Previous/Next links point at the current files. No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (22 Dec 2026, with C5 Phasors v2.0.2, C6 Impedance v2.0.2 and C7 R, L and C v2.0.1): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.4, C3b v3.5.4, C4 v2.0.3). No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (22 Dec 2026, with C7 R, L and C v2.0.2 linking on to the new Week 3 lecture C8 Circuit Elements in Series v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.5, C3b v3.5.5, C4 v2.0.4, C5 v2.0.3, C6 v2.0.3, C7 v2.0.2). No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (22 Dec 2026, with C8 Circuit Elements in Series v2.0.1 linking on to the new lecture C9 Circuit Elements in Parallel v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.6, C3b v3.5.6, C4 v2.0.5, C5 v2.0.4, C6 v2.0.4, C7 v2.0.3, C8 v2.0.1). No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.7, C3b v3.5.7, C4 v2.0.6, C5 v2.0.5, C6 v2.0.5, C7 v2.0.4, C8 v2.0.2, C9 v2.0.1). No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.8, C3b v3.5.8, C4 v2.0.7, C5 v2.0.6, C6 v2.0.6, C7 v2.0.5, C8 v2.0.3, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.9, C3b v3.5.9, C4 v2.0.8, C5 v2.0.7, C6 v2.0.7, C7 v2.0.6, C8 v2.0.4, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.17 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.10, C3b v3.5.10, C4 v2.0.9, C5 v2.0.8, C6 v2.0.8, C7 v2.0.7, C8 v2.0.5, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.17 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.11, C3b v3.5.11, C4 v2.0.10, C5 v2.0.9, C6 v2.0.9, C7 v2.0.8, C8 v2.0.6, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.17 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.5.12, C3b v3.5.12, C4 v2.0.11, C5 v2.0.10, C6 v2.0.10, C7 v2.0.9, C8 v2.0.7, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.17 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.6.0, C3b v3.6.0, C4 v2.0.12, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.17 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.6.1, C3b v3.6.1, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.17 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.17 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.17, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.17 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.
