# C2 · The Lumped Circuit Model: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** Doug's approved page "The Lumped Circuit Model: slide mockups", claude.ai artifact GwzoDP68HAUcLkCxMoXwnt (73,151 bytes, SHA-256 f555279e6f9332628ca17eb7a8d149fe714e0838d241335ed358c1b81b1edaec, approved 21 Dec 2026, 18:50Z and 18:52Z). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C1 v2 (shell v05, header, player, theme, colours).
**Briefing:** `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C2_v2.0.0.md`. Replaces v1.0.0 (the 300 Ω and 600 Ω circuit) and its spec. v2.0.1 (21 Dec 2026, with C4 v2.0.0): the Previous link opens C1 v2.0.17 and the Next link C3a v3.5.1; nothing else changed. v2.0.17 (22 Dec 2026, links only, with the Week 2 lectures): the links open C1 v2.0.17 and C3a v3.5.2, and the summary's five points show (the shell hid them; this lecture has no summary player); nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as the approved page)

Header ("The Lumped Circuit Model", no "C2"; Model and assumptions, Freeze dots, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (the voltage across an open switch; answer: not zero) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage (some leave again); the current row is ringed.

1. **Opening, Where the lumped circuit model came from** (4 stages): Ohm 1827 and Kirchhoff 1845 (elements as points); Maxwell 1865 (fields everywhere); small and slow (d ≪ λ); the lumped circuit model, marked "this course" (v2.1.0, PPR-C2-001: the 1969 date is removed because it was not checked against a source; see Flags).
2. **Slide 1, The lumped model: elements, wires and nodes** (6 stages): element box (wider than its label, VIS-C2-002), i in = i out in blue; v with + and − in grey; ideal wire; one node ring; the lecture circuit with its four nodes circled; "4 nodes, 5 branches".
3. **Slide 2, When is a circuit lumped?** (6 stages): moving wave and λ text; λ = c/f on a log size scale 1 mm to 10⁴ km; λ marked on the size scale (v2.1.0, PPR-C2-002); the lumped zone up to λ/10; the circuit-size marker; DC; beyond the rule. Frequency slider DC, then 10⁰ to 10¹⁰ Hz; size buttons 1 cm, 10 cm, 10 m, 100 km. Presets: stages 1–3 60 Hz, 4 1 GHz, 5 DC, 6 1 GHz; board 10 cm.
4. **Slide 3, Open circuit and short circuit** (6 stages): open card; R4 opened (stages 2–3, 2.4 A pills; the R₄ label is hidden while R₄ is drawn as an open, v2.1.2, DEFECT-C2-003); 7.2 V across the open (stage 3); short card; short across R2 (6 A, 12 V across R1); 72 W on R1 (pill under R1, PPR-C2-003). Dots per stage [source, R2, R3–R4, short]: [3,2,1,0], [2.4,2.4,0,0] ×2, [3,2,1,0], [6,0,0,6] ×2.
5. **Slide 4, A switch is an open or a short** (5 stages): switch S on the top wire of the R3 branch, closed at stages 1–2, open from 3; 2.4 A pills; 7.2 V across S (stage 4; pill under S with + and − at its terminals, VIS-C2-001); the t = 0 arrow (stage 5). Dots: normal at 1–2, [2.4,2.4,0,0] from 3.
6. **Slide 5, Worked example** with S open (6 stages, readings frozen): 5 Ω; 2.4 A; 4.8 V and 7.2 V; 7.2 V across S; 11.52 W and 17.28 W; 28.8 W balance.
7. **Your turn** (v2.1.0, decision D1): Check and Hint, no Show solution: a 10 V source, 2 Ω, 3 Ω and a switch S in one loop: v_S with S open (10 V); i with S closed and the 3 Ω shorted (5 A); λ at 150 MHz (2.00 m).
8. **Slide 6, Summary and exit ticket** (no player): "What we determined" (five points); key-equations table; previous link to C1 v2.1.0 and next link to C3a v3.6.5; four questions with Check (6 m at 50 MHz, 2 % tolerance; true; 6 A; no).
9. **Lab:** source 0–24 V; switch S closed/open, R2 3 Ω/short, R4 2 Ω/open, drawn on the schematic; live v, i, p table with the switch and the short; "not set" for S and R4 when both are open; power-balance line; dots follow the solved currents; energy counter with Reset; a key for the dots.
10. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C2-worksheet`); Export writes C2_worksheet.txt.

Narration: the page's script lines word for word, en-GB-SoniaNeural at −4 %, one clip per stage (33); v2.1.0 re-records s1_4 in the same voice.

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
| `this course` | opening marker in place of 1969 (PPR-C2-001) | — |
| `A 10 V source, a 2 Ω resistor, a 3 Ω resistor` | Your turn data | tests/independent_check_c2.py |
| `ans: 10, unit: 'V'` | Your turn v_S, S open | 10 V (series loop, open as 1e12 Ω) |
| `ans: 5, unit: 'A'` | Your turn i, 3 Ω shorted | 10 / 2 = 5 A |
| `ans: 2, unit: 'm'` | Your turn λ at 150 MHz | 299 792 458 / 1.5e8 = 1.9986 m (±0.04 m) |

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass

**Authority:** Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it." C2 was labelled KEEP: shared repairs, the seven decisions and its gate findings only. Built on shell v07.

| Item / defect | Change | Why |
|---|---|---|
| CQ-C2-001 | named constants: lab format thresholds, LOG_BASE, TWO_PI, BOARD_TOL, SLIDE (notes index) | magic numbers |
| SH-TEST-002 (item 8) | lab energy counter on `addClock(labShowW)` | it stalled under Freeze dots and reduced motion |
| PPR-W12-X01 / SH-TEST-005(a) (item 15) | summary list headed "What we determined" | Doug's rule |
| D1 / SH-TEST-005(b) | Your-turn section after the worked example, before the summary; nav link | decision D1 |
| PPR-C2-001 | opening marker "this course" (was 1969), panel "The lumped circuit model: circuit theory calls this the lumped circuit model, and this course rests on it", narration s1_4 "Circuit theory calls this the lumped circuit model." (re-recorded) | the dated line was not checked against a source (standard rev 36, History opener) |
| PPR-C2-002 | λ marked on the size scale (purple line and "λ", moving with the frequency; "λ: off the scale" at DC); the wave's double arrow captioned "one cycle, drawn to its own length (schematic)"; key says so | the full-width λ arrow read as λ covering the log axis |
| PPR-C2-003 | 72 W pill under R1 (x 236–320), beside its 12 V | it sat on the short |
| VIS-C2-001 | 7.2 V pill centred under S, with + and − at S's two terminals (slide 4 and worked example); the t = 0 arrow moved left | the pill sat on R3's terminal |
| VIS-C2-002 | element box 84 px wide (was 60) | the label touched the box sides |
| PPR-W12-X02 | slide 1: i arrows blue (current, as the dots), node rings, node labels and the element's v in grey; key "current in = current out" blue, "node, and element voltage" grey; the short's label green as the short | green meant current on slide 1 and short on slide 3 |
| PPR-C1-004 (series wording) | lab table's source power "delivered" | one word across the series |
| SH-VIS-001 | source circle and marks redrawn above the dots | dots covered the polarity marks |
| SH-VIS-005 / item 13 | 6 px arrows (marker size 3), axes and ticks in ink at 3 px, the wave's zero line solid, labels on lines haloed | the principal's figure rule |
| SH-VIS-006 | lab key for the dots | the lab had no key |
| item 12 | chips (Open R_4, Short R_2), captions, lab table and lab messages show resistor names with subscripts | subscripts |
| SH-SEC-006 | Released 2026-12-29 | Released date |
| links | Previous C1 v2.1.0, Next C3a v3.6.5 | name table |

Not changed, flagged: TSR INFO the 60 Hz preset's slider thumb sits at the nearest 0.05-decade step (63 Hz) while the readout says 60 Hz (cosmetic; changing the step changes keyboard steps); residual colour sharing (green for the lumped zone on slide 2 and the short on slide 3; orange for the open and for R1's 72 W on slide 3); SH-VIS-002, SH-VIS-003 (nav rows, shell), arrowheads on axes — principal rulings.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No other words, numbers or narration changed. Links: the links name C1 v2.1.1, C3a v3.6.6.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C2: no "R₄ = 2 Ω" label beside the open on slide 3 (stages 2 and 3) and in the lab (DEFECT-C2-003); the source marks drawn by the ladder module (SH-CQ-003); resistor names R₁–R₄ with subscripts (SH-TEST-R2-002); lab and balance decimals named (CQ3-NUM). No other words, numbers or narration changed. Links: the links name C1 v2.1.2, C3a v3.6.7.
