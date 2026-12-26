# C4 · The Passive Sign Convention and Power Balance: slide spec v2.0.16 (repo copy for lecture_check)

**v2.0.16 (22 Dec 2026, links only, with the Week 2 lectures):** the links open C3b v3.5.2 and, as Next, Week 2's Complex Algebra and Phasors C5 v2.0.0; the summary's five points show (the shell hid them; this lecture has no summary player); nothing else changed. Everything below is v2.0.0 as built.

**Source power stated as delivered (26 Dec 2026; Doug's rule of 25 Dec 2026, "source power: always delivered. One exception if the source is acting like a passive element", fix approved by Doug 26 Dec 2026):** a delivering source's power is given as a positive power delivered, never as a negative absorbed power; the passive-sign line p = −(12)(3) = −36 W absorbed is shown once (slide 2, stage 2) and followed by "that is 36 W delivered". A source that absorbs (the 2 V battery being charged; the lab's source when driven backwards) is stated as absorbed, with the reason (being charged, acting as a load). The balance is stated as power delivered = power absorbed, with Σp = 0 named as the same fact on the convention. Structure, running circuit and key numbers below are updated to match; slide 1 (one element, either sign) and slide 3 (R2) are unchanged. Narration clips re-rendered: s3_2, s3_5, s3_6, s5_3, s5_4, s5_5, s6_1, s6_4, s6_5.

**Design standard:** the page "The Passive Sign Convention and Power Balance: slide mockups", claude.ai artifact 4zHj9k1NVRDJJ2WjauYZMh (73,906 bytes, SHA-256 739a71dc4c85e0a5a3c1d215f9ab53dbdca2bcfb4d2810cf33eaa1ab9bf7a031, 21 Dec 2026). Doug has not reviewed it yet; he reviews C4 live as a demo release and his changes come as a later revision. Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C1 v2 and C2 v2 (shell v05, header, player, theme, colours).
**Briefing:** `00 Team/Queue/2026-12-21_ClaudeCode_briefing_ECE2003-C4_v2.0.0.md`. Replaces v1.0.0 (the two-source 9 V and 6 V circuit and the charger slide) and its spec.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("The Passive Sign Convention and Power Balance", no "C4"; Model and assumptions, Freeze dots, Dark view; tinted band, 8 px accent edge) · section links in each slide's colour · "Before you start: predict" (does a source always deliver power? answer: no) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Parts of each figure and side-panel rows appear at their stage (some leave again); the current row is ringed.

1. **Opening, Why circuits need a sign rule for power** (4 stages): "From the power lecture" card; "In a big circuit you can't look: the arrows come first"; load view and generator view cards; the passive sign convention, also called associated reference directions. (The page names two authors here; lecture_check bans author names, so they are left out, as ruled for C2 in the Claude Code session on 21 Dec 2026.)
2. **Slide 1, The passive sign convention** (6 stages): one element with + and − and a current arrow; v and i sliders (v −10 to 10 V, i −3 to 3 A), Flip the arrow; rule line, p line, signed bar (absorbs right of 0, delivers left), verb line. Presets [v, i, arrow enters +]: [6,2,yes], [6,2,yes], [6,2,no] → −12 W, [6,2,yes], [6,−2,no] → +12 W, [6,2,yes].
3. **Slide 2, Every element on the same rule: power delivered = power absorbed** (6 stages): references on all five elements; source: p = −(12)(3) = −36 W absorbed, that is 36 W delivered, pill "36 W delivered" (2); R1 +18 W (3), R2 +12, R3 +4, R4 +2 W (4); bars, delivered left and absorbed right, "delivered 36 W = absorbed 18 + 12 + 4 + 2 = 36 W" (on the convention, Σp = 0) (5); the wrong-sign check: the source's 36 W counted as absorbed gives 72 W absorbed, 0 delivered (6). Dots: 3, 2, 1 A.
4. **Slide 3, A wrong guess still gives the right power** (4 stages): R2's arrow drawn upward, i2 = −2 A; arrow enters −: +12 W; polarity flipped, v = −6 V: +12 W; same answer. Dots: 3, 2, 1 A.
5. **Slide 4, Can a source absorb power?** (5 stages): 2 V battery in R4's place (stages 1–3); currents 3, 2, 1 A; +2 W absorbed, being charged: it acts as a load, so its power is stated as absorbed; 8 V: −0.154 A, so 0.154 A leaves the battery's + terminal and it delivers (8)(0.154) = 1.23 W, the branch's dots run backwards; changeover at 7.2 V, 0 A, 0 W; in every case power delivered = power absorbed. Dots [source, R2, R3 branch]: [3,2,1] ×3, [2.3077, 2.4615, −0.15385], [2.4, 2.4, 0].
6. **Slide 5, Worked example: two sources, every sign from the rule** (6 stages, readings frozen): 15 V battery in R4's place; source delivers (12)(1.5) = 18 W; R1 +4.5 W, R2 +27 W; R3 +9 W; battery delivers (15)(1.5) = 22.5 W (i3 = −1.5 A); delivered 18 + 22.5 = 40.5 W = absorbed 4.5 + 27 + 9; both sources deliver.
7. **Slide 6, Summary and exit ticket** (no player): five points; key-equations table; previous link to C3b v3.5.1; next: Week 2 (not yet released, so no link); four questions with Check (−8 W, 2 % tolerance; "total power delivered equals total power absorbed": true; yes; 2 W). Summary point 4: power delivered = power absorbed (Σp = 0); point 5: source power is stated as delivered unless the source acts like a passive element.
8. **Lab:** source 0–24 V; R4 position resistor or battery; battery 0–20 V (active with the battery); references drawn on all elements; v, i, power table, each power given as "W delivered" or "W absorbed"; live balance line "Power delivered = power absorbed: … = … = … W"; a note when the source or the battery absorbs, with the reason; dots follow the solved currents and run backwards for a negative current; energy counter with Reset.
9. **Experiments:** name, section, date; four experiments with answer boxes and "What you should see"; saved in the browser (key `ece2003-C4-worksheet`); Export writes C4_worksheet.txt.

Narration: the page's script lines word for word except opening clip 4 (no author names), en-GB-SoniaNeural at −4 %, one clip per stage (31). Spoken form: "i2" is read "i two".

## Running circuit

| Case | Currents | Powers absorbed (W) |
|---|---|---|
| normal, 12 V | i_s 3, i2 2, i3 1 A | −36 (source delivers 36), +18, +12, +4, +2 |
| battery 2 V | unchanged | battery +2 |
| battery 8 V | i_s 2.308, i2 2.462, i3 −0.1538 A; vA = 96/13 = 7.385 V | battery −1.231 (delivers 1.231) |
| battery 7.2 V | i3 = 0 | battery 0 |
| battery 15 V | i_s 1.5, i2 3, i3 −1.5 A; vA = 9 V | −18, +4.5, +27, +9, −22.5 (source delivers 18, battery 22.5; 40.5 = 40.5) |
| source 11 V, battery 4 V | vA = 6 V, i3 = 0.5 A | battery +2 |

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

## v2.0.16 (22 Dec 2026)
Links only, with the Week 2 order C5 Phasors, C6 Impedance and Admittance, C7 Resistors, Capacitors and Inductors: Previous/Next links point at the current files. No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (22 Dec 2026, with C5 Phasors v2.0.2, C6 Impedance v2.0.2 and C7 R, L and C v2.0.1): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.4, C3b v3.5.4, C4 v2.0.16, and on from C4 to Complex Algebra and Phasors C5 v2.0.2). No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (22 Dec 2026, with C7 R, L and C v2.0.2 linking on to the new Week 3 lecture C8 Circuit Elements in Series v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.5, C3b v3.5.5, C4 v2.0.16, C5 v2.0.3, C6 v2.0.3, C7 v2.0.2). No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (22 Dec 2026, with C8 Circuit Elements in Series v2.0.1 linking on to the new lecture C9 Circuit Elements in Parallel v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.6, C3b v3.5.6, C4 v2.0.16, C5 v2.0.4, C6 v2.0.4, C7 v2.0.3, C8 v2.0.1). No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.7, C3b v3.5.7, C4 v2.0.16, C5 v2.0.5, C6 v2.0.5, C7 v2.0.4, C8 v2.0.2, C9 v2.0.1). No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.8, C3b v3.5.8, C4 v2.0.16, C5 v2.0.6, C6 v2.0.6, C7 v2.0.5, C8 v2.0.3, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.9, C3b v3.5.9, C4 v2.0.16, C5 v2.0.7, C6 v2.0.7, C7 v2.0.6, C8 v2.0.4, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.16 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.10, C3b v3.5.10, C4 v2.0.16, C5 v2.0.8, C6 v2.0.8, C7 v2.0.7, C8 v2.0.5, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.16 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.11, C3b v3.5.11, C4 v2.0.16, C5 v2.0.9, C6 v2.0.9, C7 v2.0.8, C8 v2.0.6, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.16 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.5.12, C3b v3.5.12, C4 v2.0.16, C5 v2.0.10, C6 v2.0.10, C7 v2.0.9, C8 v2.0.7, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.16 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.6.0, C3b v3.6.0, C4 v2.0.16, C5 v2.0.11, C6 v2.0.11, C7 v2.0.10, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.16 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.6.1, C3b v3.6.1, C4 v2.0.16, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.16 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.16, C3a v3.6.2, C3b v3.6.2, C4 v2.0.16, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.16 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.16, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.16 (26 Dec 2026)
source power stated as delivered (26 Dec 2026, Doug's rule of 25 Dec 2026, approved 26 Dec): the 12 V source's p = −(12)(3) = −36 W absorbed is shown once on slide 2 and then given as 36 W delivered; the 8 V battery delivers 1.23 W; in the worked example the source delivers 18 W and the battery 22.5 W. The power balance reads power delivered = power absorbed (Σp = 0 named as the same fact) on slides 2, 4 and 5, the summary, the key equations, exit question 2, the lab's table and balance line, and experiments 1, 3 and 4. A source that absorbs (the 2 V battery being charged, or the lab's source driven backwards) stays stated as absorbed, with the reason. Narration re-rendered for clips s3_2, s3_5, s3_6, s5_3, s5_4, s5_5, s6_1, s6_4 and s6_5. Previous/Next links point at the current files.

**Student-reader fixes (26 Dec 2026):** slide 4's 8 V branch current shown to three figures, −0.154 A, so (8)(0.154) = 1.23 W multiplies out (pill, side row, narration clip s5_4; the lab shows values below 1 to three decimals, −0.154 A); the "1.23 W delivered" pill moved below the bottom wire, clear of the figure's edge; exit question 1 asks for p, the power the element absorbs (key −8 W); the lab's balance line reads "No current flows: nothing delivers or absorbs power (0.00 W)" when nothing flows.
