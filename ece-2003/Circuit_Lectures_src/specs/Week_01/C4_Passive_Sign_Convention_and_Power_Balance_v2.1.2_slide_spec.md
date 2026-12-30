# C4 · The Passive Sign Convention and Power Balance: slide spec v2.1.0 (repo copy for lecture_check)

**v2.1.0 (29 Dec 2026, Weeks 1–4 fix pass):** see the v2.1.0 table at the end; links open C3b v3.6.5 and, as Next, C5 v2.1.0.

**v2.0.16 (22 Dec 2026, links only, with the Week 2 lectures):** the links open C3b v3.5.2 and, as Next, Week 2's Complex Algebra and Phasors C5 v2.0.0; the summary's five points show (the shell hid them; this lecture has no summary player); nothing else changed. Everything below is v2.0.0 as built.

**Source power stated as delivered (26 Dec 2026; Doug's rule of 25 Dec 2026, "source power: always delivered. One exception if the source is acting like a passive element", fix approved by Doug 26 Dec 2026):** a delivering source's power is given as a positive power delivered, never as a negative absorbed power; the passive-sign line p = −(12)(3) = −36 W absorbed is shown once (slide 2, stage 2) and followed by "that is 36 W delivered". A source that absorbs (the 2 V battery being charged; the lab's source when driven backwards) is stated as absorbed, with the reason (being charged, acting as a load). The balance is stated as power delivered = power absorbed, with Σp = 0 named as the same fact on the convention. Structure, running circuit and key numbers below are updated to match; slide 1 (one element, either sign) and slide 3 (R2) are unchanged. Narration clips re-rendered: s3_2, s3_5, s3_6, s5_3, s5_4, s5_5, s6_1, s6_4, s6_5.

**Design standard:** the page "The Passive Sign Convention and Power Balance: slide mockups", claude.ai artifact 4zHj9k1NVRDJJ2WjauYZMh (73,906 bytes, SHA-256 739a71dc4c85e0a5a3c1d215f9ab53dbdca2bcfb4d2810cf33eaa1ab9bf7a031, 21 Dec 2026). Doug has not reviewed it yet; he reviews C4 live as a demo release and his changes come as a later revision. Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C1 v2 and C2 v2 (shell v05, header, player, theme, colours).
**Briefing:** `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C4_v2.0.0.md`. Replaces v1.0.0 (the two-source 9 V and 6 V circuit and the charger slide) and its spec.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("The Passive Sign Convention and Power Balance", no "C4"; Model and assumptions, Freeze dots, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (does a source always deliver power? answer: no) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage (some leave again); the current row is ringed.

1. **Opening, Why circuits need a sign rule for power** (4 stages): "From the power lecture" card; "In a big circuit you can't look: the arrows come first"; load view and generator view cards; the passive sign convention, also called associated reference directions. (The page names two authors here; lecture_check bans author names, so they are left out, as ruled for C2 in the Claude Code session on 21 Dec 2026.)
2. **Slide 1, The passive sign convention** (6 stages): one element with + and − and a current arrow; v and i sliders (v −10 to 10 V, i −3 to 3 A), Flip the arrow; rule line, p line (ink), signed bar (absorbs right of 0, delivers left), verb line. Presets [v, i, arrow enters +]: [6,2,yes], [6,2,yes], [6,2,no] → −12 W, [6,2,yes], [6,−2,no] → +12 W, [6,2,yes].
3. **Slide 2, Every element on the same rule: power delivered = power absorbed** (6 stages): references on all five elements; source: p = −(12)(3) = −36 W absorbed, that is 36 W delivered, pill "36 W delivered" (2); R1 +18 W (3), R2 +12, R3 +4, R4 +2 W (4); bars, delivered left and absorbed right, "delivered 36 W = absorbed 18 + 12 + 4 + 2 = 36 W" (on the convention, Σp = 0) (5); the wrong-sign check: the source's 36 W counted as absorbed gives 72 W absorbed, 0 delivered (6). Dots: 3, 2, 1 A.
4. **Slide 3, A wrong guess still gives the right power** (4 stages): R2's arrow drawn upward, i2 = −2 A (pills left of R2, clear of its + and − marks, VIS-C4-001); arrow enters −: +12 W; polarity flipped, v = −6 V: +12 W; same answer. Dots: 3, 2, 1 A.
5. **Slide 4, Can a source absorb power?** (5 stages): 2 V battery in R4's place (stages 1–3); currents 3, 2, 1 A; +2 W absorbed, being charged: it acts as a load, so its power is stated as absorbed; 8 V: −0.154 A, so 0.154 A leaves the battery's + terminal and it delivers (8)(0.154) = 1.23 W, the branch's dots run backwards; changeover at 7.2 V, 0 A, 0 W; in every case power delivered = power absorbed. Dots [source, R2, R3 branch]: [3,2,1] ×3, [2.3077, 2.4615, −0.15385], [2.4, 2.4, 0].
6. **Slide 5, Worked example: two sources, every sign from the rule** (6 stages, readings frozen): 15 V battery in R4's place (reading pills clear of every + and − mark, VIS-C4-001); source delivers (12)(1.5) = 18 W; R1 +4.5 W, R2 +27 W; R3 +9 W; battery delivers (15)(1.5) = 22.5 W (i3 = −1.5 A); delivered 18 + 22.5 = 40.5 W = absorbed 4.5 + 27 + 9; both sources deliver.
7. **Your turn** (v2.1.0, decision D1): Check and Hint, no Show solution: three elements A, B and C in one series loop with their own references (A: 10 V, 2 A, arrow enters −; B: 4 V, 2 A, enters +; C: −6 V, −2 A, enters +): p_A = −20 W, p_B = 8 W, p_C = 12 W, ±0.1 W.
8. **Slide 6, Summary and exit ticket** (no player): "What we determined" (five points); key-equations table; previous link to C3b v3.6.5; next link to C5 v2.1.0; four questions with Check (−8 W, 2 % tolerance; "total power delivered equals total power absorbed": true; yes; 2 W). Summary point 4: power delivered = power absorbed (Σp = 0); point 5: source power is stated as delivered unless the source acts like a passive element.
9. **Lab:** source 0–24 V; R4 position resistor or battery; battery 0–20 V (active with the battery); references drawn on all elements; v, i, power table, each power given as "W delivered" or "W absorbed"; live balance line "Power delivered = power absorbed: … = … = … W"; a note when the source or the battery absorbs, with the reason; dots follow the solved currents and run backwards for a negative current; energy counter with Reset (counts under Freeze dots); a key for the arrows, dots, marks and battery.
10. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C4-worksheet`); Export writes C4_worksheet.txt.

Narration: the page's script lines word for word except opening clip 4 (no author names), en-GB-SoniaNeural at −4 %, one clip per stage (31); v2.1.0 re-records s2_2, s2_3 and s2_5 in the same voice. Spoken form: "i2" is read "i two".

## Running circuit

| Case | Currents | Powers absorbed (W) |
|---|---|---|
| normal, 12 V | i_s 3, i2 2, i3 1 A | −36 (source delivers 36), +18, +12, +4, +2 |
| battery 2 V | unchanged | battery +2 |
| battery 8 V | i_s 2.308, i2 2.462, i3 −0.1538 A; vA = 96/13 = 7.385 V | battery −1.231 (delivers 1.231) |
| battery 7.2 V | i3 = 0 | battery 0 |
| battery 15 V | i_s 1.5, i2 3, i3 −1.5 A; vA = 9 V | −18, +4.5, +27, +9, −22.5 (source delivers 18, battery 22.5; 40.5 = 40.5) |
| source 11 V, battery 4 V | vA = 6 V, i3 = 0.5 A | battery +2 |

Colours (v2.1.0, PPR-W12-X02): blue current (reference arrows, current readings, charge dots); grey voltage (+ and − reference marks, voltage readings); orange absorbed; green delivered; purple battery. Each figure's key says so.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `W absorbed: that is <b>36 W delivered</b>` | slide 2: source, the passive-sign line once | −(12)(3) = −36 absorbed; 12 · 3 delivered |
| `>36 W delivered<` | slide 2: source pill | 12 · 3 |
| `>+18 W<` | slide 2: R1 | (6)(3) |
| `delivered 36 W = absorbed 18 + 12 + 4 + 2 = 36 W` | slide 2: balance | 12 · 3 and Σ i²R |
| `72 W absorbed, 0 delivered` | slide 2: wrong sign | 36 + 18 + 12 + 4 + 2 |
| `i = −2 A` | slide 3: R2 reversed | −i2 |
| `(−6)(−2) = +12 W` | slide 3: flipped polarity | 12 W |
| `(2)(1) = <b>+2 W</b>` | slide 4: 2 V battery | 2 · 1 |
| `−0.154 A` | slide 4: 8 V battery, i3 | (96/13 − 8)/4 = −0.1538 |
| `(8)(0.154) = <b>1.23 W</b>` | slide 4: 8 V battery delivers | 8 · 0.1538 = 1.231 |
| `>1.23 W delivered<` | slide 4: 8 V battery pill | 8 · 0.1538 |
| `>7.2 V<` | slide 4: changeover | 12 · 3/5 |
| `it delivers (12)(1.5) = <b>18 W</b>` | worked: source delivers | 12 · 1.5 |
| `<b>+4.5 W</b>` | worked: R1 | (3)(1.5) |
| `<b>+27 W</b>` | worked: R2 | (9)(3) |
| `<b>+9 W</b>` | worked: R3 | (−6)(−1.5) |
| `it delivers (15)(1.5) = <b>22.5 W</b>` | worked: battery delivers | 15 · 1.5 |
| `Delivered 18 + 22.5 = <b>40.5 W</b> = absorbed 4.5 + 27 + 9` | worked: balance | 18 + 22.5 = 4.5 + 27 + 9 |
| `40.5 W delivered` | experiment 3 | 18 + 22.5 |
| `Node A is at 6 V` | experiment 4 | (6 · 11 + 3 · 4)/13 |
| `2 W absorbed, it is being charged` | experiment 4 | 4 · 0.5 |
| `data-ans="-8"` | exit 1 | −(4)(2) |
| `What is <i>p</i>, the power the element absorbs?` | exit 1 asks for p absorbed | (key −8 W) |
| `data-ans="2"` | exit 4 | 2 · 1 |
| `ans: -20, unit: 'W'` | Your turn p_A, arrow enters − | −(10)(2) (tests/independent_check_c4.py) |
| `ans: 8, unit: 'W'` | Your turn p_B | (4)(2) |
| `ans: 12, unit: 'W'` | Your turn p_C | (−6)(−2) |
| `const YT_TOL = 0.1;` | Your turn tolerance, W | — |
| `What we determined` | summary heading (PPR-W12-X01) | — |

## v2.1.0 (29 Dec 2026): Weeks 1–4 fix pass

**Authority:** Doug, 29 Dec 2026: "Yes, start the Weeks 1–4 fix pass. Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it." Built on shell v07.

| Item / defect | Change | Why |
|---|---|---|
| VIS-C4-001 (item 16) | slide 3: the i = −2 A, +12 W and v = −6 V pills at x 300–380 (were 330–410), left of R2's marks at x 400; worked example: 3 V pill between R1's + and − (x 194–266), 9 V and 3 A pills at x 304–368, −6 V pill at x 456–520 clear of R3's +; slide 2's +12 W pill at x 304–372 | the pills covered R2's flipped + and R1's + |
| VIS-C4-002 | slides 2–4 key the dots: "current: … + charge moving" (blue) | dots were unkeyed and shared a key colour |
| PPR-W12-X02 | one colour, one meaning across the lecture: current arrows and labels blue (were green), + and − marks and v grey (were orange), slide 1's p line ink, 0 W pill neutral; keys rewritten (no entry mixes a reference with a power) | "current reference; delivered" was one colour with two meanings |
| PPR-C4-001 | slide 1 narration s2_2, s2_3, s2_5 names the quantity and where to read it, with no slider value: "Read v and i beside the element: the line under the rule multiplies them out."; "the same v and i give a power of the same size with the opposite sign"; "The power comes out the same, still absorbed." (re-recorded) | the sliders are live while those lines play |
| CQ-C4-001 | named constants: LAB_FMT_0DP/1DP/2DP, MS_PER_S, COUNTED_TWICE, BAT8_I3_TOL, SLIDE, LAB_ZERO in the no-power message | magic numbers |
| SH-TEST-002 (item 8) | lab energy counter on `addClock(labShowW)` | it stalled under Freeze dots and reduced motion |
| PPR-W12-X01 / SH-TEST-005(a) (item 15) | summary list headed "What we determined" | Doug's rule |
| D1 / SH-TEST-005(b) | Your-turn section after the worked example, before the summary; nav link | decision D1 |
| SH-VIS-001 | source circle and marks redrawn above the dots, haloed | dots covered the polarity marks |
| SH-VIS-004 | the balance bar's absorbed part in four solid orange segments split by a gap; R1 and R2 labels with subscripts | 40–60 % opacity segments were pale |
| SH-VIS-005 / item 13 | 6 px arrows (marker size 3), axes in ink at 3 px, reference marks and arrow labels haloed, subscripts 14 px | the principal's figure rule |
| SH-VIS-006 | lab key for the arrows, dots, marks and battery | the lab had no key |
| item 12 | chips (R_1, R_2 to R_4), captions, the lab table, balance line and notes show resistor names with subscripts | subscripts |
| Student-reader (layout) | slide 4's −0.154 A pill moved off R3's zigzag; the "1.23 W delivered" pill widened to hold its text | found while checking the screenshots |
| SH-SEC-006 | Released 2026-12-29 | Released date |
| links | Previous C3b v3.6.5, Next C5 v2.1.0 | name table |

Not changed, flagged: SH-VIS-002, SH-VIS-003 (nav rows, shell), SH-VIS-007 (slide 4 stage 3 caption 48 words; narration length is a principal ruling); TSR INFO on slide 3's "minus 6 times minus 2" wording (left as is: the screen shows the same product); Experiment 4 keeps its "What you should see" answer (J3/D1 placed the Your-turn as its own section).


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No other words, numbers or narration changed. Links: the links name C3b v3.6.6, C5 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C4: the source marks drawn by the ladder module and sgn() from the shell (SH-CQ-003); resistor names R₁–R₄ with subscripts in the panels, chips, worked example and experiments (SH-TEST-R2-002); lab and balance decimals named (CQ3-NUM). No other words, numbers or narration changed. Links: the links name C3b v3.6.7, C5 v2.1.2.
