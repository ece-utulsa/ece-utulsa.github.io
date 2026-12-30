# C1 · Charge, Current, Voltage and Power: slide spec v2.1.0 (repo copy for lecture_check)

**Design standard:** Doug's approved page "Charge, Current, Voltage and Power: slide mockups", claude.ai artifact 1A85uQ9Ytg6aZnDVTPT7P6 (73,383 bytes, SHA-256 9f6a4bb42fcd17a57972ad3db941dc29d21fd04a645cfc7818ae20116e872831, approved 21 Dec 2026, 18:40Z). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows the live C3a (shell, header, player, theme, colours).
**Briefing:** `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C1_v2.0.0.md`. Replaces v1.0.0 (the lamp circuit) and its spec. v2.0.1 (21 Dec 2026, with the release of C2 v2.0.0) changes only the summary's next link, from C2 v1.0.0 to C2 v2.0.0; everything else is v2.0.0 as built. v2.0.2 (21 Dec 2026, with C4 v2.0.0): the Next link opens C2 v2.0.1; nothing else changed. v2.0.18 (22 Dec 2026, links only, with the Week 2 lectures): the Next link opens C2 v2.0.2, and the summary's five points show (the shell hid them; this lecture has no summary player); nothing else changed.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as the approved page)

Header ("Charge, Current, Voltage and Power", no "C1"; Model and assumptions, Freeze dots, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (a lamp, 0.5 A in; answer 0.5 A out) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where charge, current, voltage and power came from** (5 stages): Franklin 1747; Coulomb 1785 and Volta 1800; Ampère 1820 and Joule 1841; Thomson 1897, the electron; SI 2019.
2. **Slide 1, Charge, and current as charge in motion** (6 stages): charge and e; electrons drift (left); the reference arrow (right); i = dq/dt with surface S and the Δq/Δt readout; q = ∫ i dt with the q–t plot (slope 3 A); drift speed 0.22 mm/s.
3. **Slide 2, Voltage** (6 stages): v_XY = dw/dq between generic points X and Y (v2.1.0; were A and B); polarity, rise and drop; five sources; the circuit with the reference node and node voltages 12, 6, 2 V; the energy walk (+12, −6, −6 J/C) with a moving test charge; two meanings of ground.
4. **Slide 3, Power** (6 stages): p = dw/dt; p = v i; delivered and absorbed; each element (table and pills); the power balance (bars); p(t) = v(t) i(t).
5. **Slide 4, Energy** (5 stages): w = ∫ p dt; R1 for 10 min, 10.8 kJ (plot); kWh; a resistor does not use up current (two ammeters, 3 A in and out); power rating.
6. **Slide 5, Worked example** at 18 V (6 stages): source 81 W; R1 40.5 W, R2 27 W; R3 9 W, R4 4.5 W; balance; square law (×2.25); one hour 0.081 kWh, 291.6 kJ.
7. **Your turn** (v2.1.0, decision D1): one problem with Check and Hint (no Show solution): a lamp passes 30 C in 12 s with 6 V across it; find i, p and w in 4 minutes (2.5 A, 15 W, 3.6 kJ).
8. **Slide 6, Summary and exit ticket** (no player): "What we determined" (five points); key-equations table; next link to C2 v2.1.0; four questions with Check (3 A; left; 9 kJ; 5 W).
9. **Lab:** source 0–24 V, R1–R4 0.5–10 Ω; live v, i, p table (source power "delivered"); power-balance line; dots follow the solved currents; energy counter with Reset; a key for the dots.
10. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C1-worksheet`); Export writes C1_worksheet.txt.

Narration: the page's script lines word for word, en-GB-SoniaNeural at −4 %, one clip per stage (34); v2.1.0 re-records s1_2, s3_1 and s3_2 in the same voice.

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
| Value in file | Meaning | Recomputed (tests/independent_check.py c1(); v2.1.0 additions tests/independent_check_c1.py) |
|---|---|---|
| `1.602 176 634 × 10` | e (C), exact SI | 1.602176634e-19 |
| `6.2415 × 10` | electrons per coulomb (×10¹⁸) | 1/e = 6.2415e18 |
| `≈ 0.22 mm/s` | drift speed, 3 A, 1 mm², n = 8.5e28 | 3 / (8.5e28 · 1e-6 · e) = 0.2203 mm/s (v2.0.18 spec said 0.2205: corrected, spec INFO) |
| `node 1: 12 V` | node voltage | 12 V |
| `A: 6 V` | node voltage | 12 · 2/(2+2) = 6 V |
| `B: 2 V` | node voltage | 6 · 2/6 = 2 V |
| `36 W delivered` | slide 3 table, source power (PPR-C1-004) | 12 V · 3 A |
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
| `R₂: 6 V and 1.5 A, so 9 W. In 120 s it converts 1080 J` | experiment 4 | 6 V, 1.5 A, 9 W, 1080 J |
| `data-ans="9"` | exit 3 (v2.1.0): 30 W for 5 min | 30 · 300 / 1000 = 9 kJ |
| `data-ans="5"` | exit 4 (v2.1.0): 50 − 20 − 15 − 10 | 5 W |
| `passes 30 C of charge in 12 s` | Your turn data | 30 C, 12 s |
| `ans: 2.5, unit: 'A'` | Your turn i | 30 / 12 = 2.5 A |
| `ans: 15, unit: 'W'` | Your turn p | 6 · 2.5 = 15 W |
| `ans: 3.6, unit: 'kJ'` | Your turn w | 15 · 240 / 1000 = 3.6 kJ |

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass

**Authority:** Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it." Built on shell v07 (Phase A of the fix pass). Teaching content is unchanged except where a listed item says otherwise.

| Item / defect | Change | Why |
|---|---|---|
| C1-TEST-001 (combined list 14) | slide 1 Δq/Δt and slide 4 w = 18 W × t readouts compute the product from the time rounded to the 0.1 s / 0.1 min they show | the shown factors did not multiply to the shown result while counting (2.0 C / 0.7 s shown as 3.0 A) |
| CQ-C1-001 | named constants for the mulberry32 numbers, 0.5 centring, s per min and h, mm per m, lab format thresholds, checkModel tolerances, notes index of each player, resistor list | magic numbers |
| CQ-C1-002 | slide 4 readout writes S4_P, not a literal 18 W | literal duplicating a constant |
| CQ-C1-003 | worked-example energy uses WORKED_H (1 h), not `* 1` | dead arithmetic |
| SH-TEST-002 (item 8) | lab energy counter on `addClock(labShowW)` | it stalled under Freeze dots and reduced motion |
| PPR-W12-X01 / SH-TEST-005(a) (item 15) | summary list headed "What we determined" | Doug's rule: summaries close with What we determined |
| D1 / SH-TEST-005(b) | Your-turn section after the worked example, before the summary; nav link "Your turn" | decision D1: one Your-turn with Check and Hint, no Show solution |
| PPR-C1-001 | slide 2 stage 2 narration says "the voltage from X to Y" in words; screen keeps v_XY | the voice read v_AB as letters |
| PPR-C1-002 | opening stage 2: the coulomb is named after Coulomb (narration and panel) | his force measurement does not define the unit |
| PPR-C1-003 | slide 2 generic points X and Y (were A and B) in figure, panel and narration | the circuit's nodes A (6 V) and B (2 V) appear two stages later |
| PPR-C1-004 | source power reads "delivered" in the slide 3 table and the lab table | one word for one thing across the series |
| PPR-C1-005 | exit 3: a 30 W heater for 5 min (9 kJ); exit 4: 50 W delivered, 20, 15 and 10 W absorbed (5 W) | test the idea with new values |
| PPR-W12-X02 | one colour one meaning: blue current (slide 1 arrow, surface, count, q plot; slide 4 ammeters; dots), grey voltage (slide 2 node pills, energy stair, voltage row), green energy delivered or gained, orange absorbed or given up, purple electrons; keys say so | a colour changed meaning from slide to slide |
| VIS-C1-001 | 24 electrons (was 34), radius 8 px, "−" 17 px; dark-view ion #39414b | signs too small and particles overprinting; residual transient overlap flagged |
| SH-VIS-001 | source circle and its + and − marks redrawn above the dots (haloed); the dots pass behind the source | dots covered the polarity marks |
| SH-VIS-004 | absorbed bar in solid orange segments split by a 2 px gap; labels white | 60 % and 40 % opacity segments were pale (1.81:1) |
| SH-VIS-005 / item 13 | 6 px arrows (.fig-arrow, marker size 3), axes in ink at 3 px (.fig-axis), labels over plot lines haloed (.lbl-halo) | the principal's figure rule |
| SH-VIS-006 | lab key: "+ charge, moving the way the current arrow points: closer dots, more current (schematic, not to scale)" | the lab had no key |
| item 12 | chips and captions show R_1 … R_4 with subscripts; lab table names likewise | subscripts |
| SH-SEC-006 | Released 2026-12-29 | Released date |
| links | Next: C2 v2.1.0 | name table of the fix pass |

Not changed, flagged: SH-VIS-002 (controls below the fold under the scrolling page), SH-VIS-007 (caption length), arrowheads on axes (SH-VIS-005 question) — principal rulings; the opening timeline keeps its era colours.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No other words, numbers or narration changed. Links: the links name C2 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C1: the source marks drawn by the ladder module (SH-CQ-003); resistor names R₁–R₄ with subscripts in the panels, worked example and experiments (SH-TEST-R2-002); lab and balance decimals named (CQ3-NUM). No other words, numbers or narration changed. Links: the links name C2 v2.1.2.
