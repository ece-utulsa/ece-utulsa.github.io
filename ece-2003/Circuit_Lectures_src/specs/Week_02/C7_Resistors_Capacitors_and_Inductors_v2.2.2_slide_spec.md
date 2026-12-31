# C7 · Resistors, Capacitors and Inductors: slide spec v2.2.2 (repo copy for lecture_check; C7 until the D2 renumber of 29 Dec 2026, C6 from then until the Week 2 order of 31 Dec 2026)

**Design standard:** the page "Resistors, Capacitors and Inductors: slide mockups", version 1797945085-9a56, approved final by the principal (scratch copy rlc_art.html, 88,337 bytes, SHA-256 9e9a73b37fb818177122d978212c4d0a205964c84ba9f8c328a36542e7fa83aa, 22 Dec 2026). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C6 v2.0.14 (shell v05, header, player, theme, colours). Mockup-only parts are left out: the review note, the nine "Your call" bars, the voice picker, the "Hear the fixed words" button and the browser speech code, and the font link.
**Briefing:** the parent session's build briefing for Week 2 C7 v2.0.14 (22 Dec 2026; Week 2 order C5 Phasors, C6 Impedance and Admittance, C7 Resistors, Capacitors and Inductors), with the principal's review rules of the same day: phase is stated for the current (it lags in an inductor, leads in a capacitor); summary equations one per line; spoken "R times i" and "X sub L" forms; ramp-graph jumps drawn as fixed vertical edges. Source folder `C7_Elements/`, built file `Circuit_Lectures/Week_02/C7_Resistors_Capacitors_and_Inductors_v2.0.14.html`. Supersedes C7_Resistors_Capacitors_and_Inductors v1.0.0 (its spec is kept).
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 02/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Resistors, Capacitors and Inductors", no "C7"; Model and assumptions, Freeze motion, Dark view) · section links · "Before you start: predict" (a capacitor across a steady 10 V for an hour: what current? answer: none, an open circuit at DC) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where R, L and C came from** (4 stages): the Leyden jar (1745–1746), Ohm (1827), Faraday (1831), Henry (1832), on a time line.
2. **Slide 1, The resistor: v = Ri, and power only goes in** (6 stages): R₂ = 3 Ω carrying 2 A, 6 V; G = 1/R = 0.333 ℧; p = i²R = 12 W ≥ 0; with AC, V and I turn together (in phase); p = 12 cos² ωt = 6 + 6 cos 2ωt, average 6 W (power in green throughout); Z_R = R∠0°.
3. **Slide 2, The capacitor: i = C dv/dt** (6 stages): C = εA/l; q = Cv (1 µF at 10 V holds 10 µC); a 10 V ramp in 1 ms drives i = 10 mA; held, i = 0 (open at DC); w = ½Cv² = 50 µJ, returned on the ramp down (i = −10 mA); v cannot jump. The i graph's jumps are fixed vertical edges at 1, 2 and 3 ms.
4. **Slide 3, The inductor: v = L di/dt** (6 stages): L = μN²A/l; ψ = Li (10 mH at 2 A links 20 mWb-turns); a 2 A ramp in 1 ms gives v = 20 V; held, v = 0 (short at DC); w = ½Li² = 20 mJ, returned on the ramp down (v = −20 V); i cannot jump. The v graph's jumps likewise.
5. **Slide 4, R, L and C at one frequency** (6 stages): R in phase; L: I lags V by 90°, Z_L = jωL; C: I leads V by 90°, Z_C = 1/(jωC); X_L = ωL grows and X_C = 1/(ωC) falls with ω; no average power in L or C; Z = V/I for all three.
6. **Slide 5, Worked example: an inductor in the lecture circuit** (6 stages): R₄ becomes 3 mH at 1000 rad/s, X_L = 3 Ω; Z₃ = 4 + j3 = 5∠36.87° Ω; I₃ = 3∠−36.87° A, I₂ = 5∠0° A; V_R3 = 12∠−36.87° V, V_L = 9∠53.13° V (I₃ lags it by 90°); KVL (9.6 − j7.2) + (5.4 + j7.2) = 15 + j0 V, the peaks 12 + 9 = 21 do not add; with C = 333 µF (333.3 µF) in place of L, I₃ = 3∠+36.87° A, leading.
7. **Summary and exit ticket** (no player): five points (visible); key equations one per line (q = Cv, ψ = Li, w_C = ½Cv², w_L = ½Li², V = ZI, X_L = ωL, X_C = 1/(ωC)); "Previous: the impedance lecture" (C6_Impedance_and_Admittance_v2.0.15.html), no next link; four questions with Check, 2 % tolerance, true minus accepted (2 mA; 40 mJ; 5 Ω; 10 Ω).
8. **Lab, Element explorer:** a 10∠0° V source across R, L or C; value 1–20 (R in Ω, L in mH, C in steps of 50 µF; start L = 3 mH); ω 100–5000 rad/s in steps of 100 (start 1000); turning V and I arrows and the v, i and p waves; live line "Z = …, I = 10∠0° ÷ Z = … A, average p = … W"; a note when the current arrow stops at the circle or is drawn as a plain line.
9. **Four experiments to hand in:** name, section, date; four experiments with answer boxes; saved in the browser (key `ece2003-C7-worksheet`); Export writes C7_worksheet.txt.

Narration: the page's per-stage notes word for word, en-GB-LibbyNeural at −4 %, one clip per stage (34). Spoken forms: R₂, R₃, R₄, I₂, I₃ read "R two" and so on; "R i", "C v", "L i", "R I", "Z I" read "R times i" and so on; "X L", "X C" read "X sub L", "X sub C"; "−" read "minus".

## Running circuit

| Quantity | Value |
|---|---|
| slide 1 | R₂ = 3 Ω, 2 A, 6 V |
| slide 2 | C = 1 µF, 0 → 10 V in 1 ms |
| slide 3 | L = 10 mH, 0 → 2 A in 1 ms |
| worked example | R₂ = 3 Ω, R₃ = 4 Ω, L = 3 mH, ω = 1000 rad/s, node A at 15∠0° V |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `0.333 ℧` | slide 1: G = 1/R | 1/3 |
| `12 W` | slide 1: p = i²R | 2² × 3 |
| `10 µC` | slide 2: q = Cv | 1 µF × 10 V |
| `= 10 mA` | slide 2: i = C dv/dt | 1 µF × 10 V / 1 ms |
| `50 µJ` | slide 2: ½Cv² | ½ × 1 µF × 10² |
| `20 mWb-` | slide 3: ψ = Li | 10 mH × 2 A |
| `= 20 V` | slide 3: v = L di/dt | 10 mH × 2 A / 1 ms |
| `20 mJ` | slide 3: ½Li² | ½ × 10 mH × 2² |
| `5∠36.87° Ω` | worked: Z₃ | abs(4 + j3), atan(3/4) |
| `3∠−36.87° A` | worked: I₃ | 15/Z₃ |
| `5∠0° A` | worked: I₂ | 15/3 |
| `12∠−36.87° V` | worked: V_R3 | 4 I₃ |
| `9∠53.13° V` | worked: V_L | j3 I₃ |
| `(9.6 − j7.2) + (5.4 + j7.2)` | worked: KVL | rectangular V_R3, V_L |
| `333 µF` | worked: C with X_C = −3 Ω (333.3 µF) | 1/(1000 × 3) |
| `3∠+36.87° A` | worked: I₃ with C | 15/(4 − j3) |
| `data-ans="2"` | exit 1 (mA) | 2 µF × 1000 V/s |
| `data-ans="40"` | exit 2 (mJ) | ½ × 5 mH × 4² |
| `data-ans="5"` | exit 3 (Ω) | 500 × 10 mH |
| `data-ans="-10"` | exit 4 (Ω), signed (D3) | −1/(1000 × 100 µF) |

| `X<sub>C</sub> = −3 Ω` | worked: signed capacitor reactance (D3; as the page writes it, X with subscript C) | −1/(1000 × 333.3 µF) |
| `50 µF capacitor` | Your turn (D1) | tests/independent_check_c6_elements.py: X_C = −50 Ω, peak V = 100 V |
| `What we determined` | summary list (item 15) | |
| `ece2003-C7-worksheet` | worksheet key (Week 2 order, 31 Dec 2026; as v2.0.x) | |

## v2.1.0 (29 Dec 2026) — Weeks 1–4 fix pass
Doug, 29 Dec 2026: "Do the Circuits Weeks 1 to 4 fix pass on C1, C2 and C4 to C14: every item in the Director gate summary dated 2026-12-29 in the Dropbox Queue. I said yes to all seven decisions in it. In C5, also show in two short steps why d/dt becomes jω." Gate summary: Dropbox 00 Team/Queue, Director gate summary 2026-12-29 (decisions D1 to D7 approved).

Changes by ID:
- D2 renumber: this lecture becomes C6 (folder C6_Elements, file Week_02/C6_Resistors_Capacitors_and_Inductors_v2.1.2.html); worksheet key ece2003-C6-worksheet, with a one-time move of v2.0.x records between the C6 and C7 keys (a record written by a v2.1 page is never overwritten). Slide 4 row 6 and clip s5_6: "The impedance lecture, next, puts them together". Links: Previous C5 v2.1.0; Next C7 Impedance and Admittance v2.1.0. Voice kept en-GB-LibbyNeural (lecture standard rev 36).
- D3: capacitor reactance signed, X_C = −1/(ωC), "its size falls with ω" (slide 4, key table, summary, clip s5_4); worked example "X_C = −3 Ω" (clip s6_6); exit question 4 asks for X_C with its sign (−10 Ω); experiments 2 and 4 worded with |X_C| and ±4 Ω.
- D4: field arrows ink (not red) with arrowheads and the label "field E", −q marks orange, keys on slides 2, 3 and the worked example; worked example currents red, voltages blue.
- Item 19 / VIS-C7: field arrows; labDraw only on a change (labMove per frame); figures drawn only while near the screen and moving.
- "Freeze dots" renamed "Freeze motion". Axes with arrowheads; small-text floor 13 px.
- D1: Your turn (50 µF at 400 rad/s carrying 2 A; X_C = −50 Ω, |V| = 100 V). Item 15: "What we determined".
- Version stamp v2.1.0 in four places; meta released 2026-12-29.

## v2.0.14 (22 Dec 2026)
wording to the Week 2 order (22 Dec 2026, Doug: "Fix wording and waves"): slide 4 says "The impedance lecture put them together in circuits" (it said "The next lecture puts them together") and its narration says "You have already seen the impedance lecture put R, L and C together into circuits" (clip s5_6 re-recorded). Previous link updated to C6 v2.0.14. Units: conductance in mhos, ℧ (22 Dec 2026, Doug: "Switch them to mhos"): G = 1/R = 0.333 ℧ on slide 1 and in the summary, and "siemens" → "mhos" in the narration (clip s2_2 re-recorded; spoken respelling mhos → "mohs").

## v2.0.14 (22 Dec 2026)
links only (22 Dec 2026, with the new Week 3 lecture C8 Circuit Elements in Series v2.0.0; Doug: "Series is good and is ready for demo release"): the summary adds Next in Week 3: circuit elements in series (C8 v2.0.0), and its Previous link points at C6 v2.0.14. No teaching content changed.

## v2.0.14 (22 Dec 2026)
links only (22 Dec 2026, with C8 Circuit Elements in Series v2.0.1 linking on to the new lecture C9 Circuit Elements in Parallel v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.6, C3b v3.5.6, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.1). No teaching content changed.

## v2.0.14 (22 Dec 2026)
links only (22 Dec 2026, with C9 Circuit Elements in Parallel v2.0.1 linking on to the new lecture C10 Wye–Delta Transformations v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.7, C3b v3.5.7, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.2, C9 v2.0.1). No teaching content changed.

## v2.0.14 (22 Dec 2026)
links only (22 Dec 2026, with C10 Wye–Delta Transformations v2.0.1 linking on to the new lecture C11 Voltage Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.8, C3b v3.5.8, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.3, C9 v2.0.2, C10 v2.0.1). No teaching content changed.

## v2.0.14 (22 Dec 2026)
links only (22 Dec 2026, with C11 Voltage Division v2.0.1 linking on to the new lecture C12 Current Division v2.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.9, C3b v3.5.9, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.4, C9 v2.0.3, C10 v2.0.2, C11 v2.0.1). No teaching content changed.

## v2.0.14 (22 Dec 2026)
links only (23 Dec 2026, with C12 Current Division v2.0.1 linking on to the new lecture C13 Linearity and Superposition v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.10, C3b v3.5.10, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.5, C9 v2.0.4, C10 v2.0.3, C11 v2.0.2, C12 v2.0.1). No teaching content changed.

## v2.0.14 (23 Dec 2026)
narration re-recorded (23 Dec 2026, Doug): every clip rendered again with the shared speech rules in render_clips.py — "voltage"/"voltages" spoken "voltidge"/"voltidges", and the current symbols i₁, i₂ (also written i 1, i sub 1, i one) spoken "eye one", "eye two", with prime and double prime. The summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.11, C3b v3.5.11, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.6, C9 v2.0.5, C10 v2.0.4, C11 v2.0.3, C12 v2.0.2, C13 v1.0.1). No on-screen content changed.

## v2.0.14 (23 Dec 2026)
links only (23 Dec 2026, with C14 Source Transformation): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.5.12, C3b v3.5.12, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.7, C9 v2.0.6, C10 v2.0.5, C11 v2.0.4, C12 v2.0.3, C13 v1.0.2). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.14 (23 Dec 2026)
links only (23 Dec 2026, with C3a and C3b v3.6.0): the summary's Previous/Next links point at the current files (C1 v2.0.14, C2 v2.0.14, C3a v3.6.0, C3b v3.6.0, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.8, C9 v2.0.7, C10 v2.0.6, C11 v2.0.5, C12 v2.0.4, C13 v1.0.3, C14 v1.0.1). Narration unchanged: it already uses the shared speech rules. No teaching content changed.

## v2.0.14 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.1, C3b v3.6.1, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.14 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.2, C3b v3.6.2, C4 v2.0.14, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.14 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.3, C3b v3.6.3, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.14, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v2.0.14 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v2.1.1
v2.1.1 — Round-2 fix round, part B (30 Dec 2026): VIS-C6-R2-002 the phasor-circle arrows of slides 1 and 4 drawn thinner, so each head is 15 px with a visible shaft; VIS-C6-R2-004 the worked example's 3∠−36.87° A pill moved clear of the R3 zigzag; SH-VIS-R2-002 small text and subscripts of the 760-wide worked figure at 16 units (about 11.4 px at 1024 × 768); Doug 2026-12-30: Back to the lecture (ruling of 30 Dec 2026, "every lecture with a lower section"): shell 0.7.2 puts a "Back to the lecture" button at the top of Your turn, the summary with the exit ticket, the lab and the experiments; it stops a player playing in that part, scrolls to the lecture player last used and focuses its Play button, which keeps its stage; on narrow screens the nav is one sideways-scrolling row with Opening pinned. No other words, numbers or narration changed. Links: the links name C5 v2.1.1, C7 v2.1.1.


## v2.1.2
v2.1.2 — Round-3 fix round (30 Dec 2026). Shell 0.7.3 (all thirteen): Back to the lecture focuses the opening's Play button on a fresh page (SH-CQ-015), no longer claims to stop a player (SH-CQ-014), and on a slide taller than the screen lands on the player's figure, or scrolls just far enough to show Play (DEFECT-SH-T-R3-001); the shell header names its version (SH-CQ-016); the hidden progress pips are no longer made (SH-CQ-017); the kit also carries sgn(), f2(), slidesOf() and the animation clock (SH-CQ-003, SH-CQ-003m); a worksheet move's journal is checked whole before use (SEC-W02-003) and Clear my answers after a refused move removes only this lecture's answers (CQ3-C67-01; used by C6 and C7 only). C6: the animation clock from the shell, with no frames while no moving figure is on screen (SH-CQ-003, SH-CQ-008); checkModel decimals named (CQ3-NUM); f2() from the shell. No other words, numbers or narration changed. Links: the links name C5 v2.1.2, C7 v2.1.2.

## v2.1.10 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Slide 5, stage 6: when the voice swaps in the capacitor, the figure shows it. The coil and its "L = 3 mH" label are drawn for stages 1 to 5 only; at stage 6 a capacitor marked "C = 333 µF" takes the coil's place and the branch current pill reads "3∠+36.87° A". The coil's X, Z₃, voltage pills and phasor sketch (coil values) are shown for stages 1 to 5 only. Numbers: X_C = −1/(1000 × 333 µF) = −3.00 Ω, Z₃ = 4 − j3 = 5∠−36.87° Ω, I₃ = 15∠0° ÷ 5∠−36.87° = 3∠+36.87° A, as the stage-6 narration says. Everything else in this spec is unchanged from v2.1.2.

## v2.2.0 (31 Dec 2026): Week 2 order, impedance first

Doug, 31 Dec 2026: "the week 2 lecture must have impedance first after the phasors and before the resistors, capacitors and inductors". The lecture is C7 again (folder `C7_Elements/`, file `Week_02/C7_Resistors_Capacitors_and_Inductors_v2.2.0.html`), after C6 Impedance and Admittance and before C8. Structure 7 as built: summary Previous: impedance and admittance (C6); Next in Week 3: circuit elements in series (C8).

- Slide 4, stage 6, side panel and voice: "Week 3, next, puts them together in circuits" / "Week 3, next, puts R, L and C together into circuits." (it said "The impedance lecture, next, ..."; clip s5_6 re-recorded).
- Speech (Doug, 31 Dec 2026: "I think in saying micro seconds"): respelling `micro(farads?|coulombs?|joules?|seconds?|henr(?:y|ies))` → `micro \1`, so the voice says "micro farad", "micro coulombs", "micro joules"; clips s3_2, s3_4, s3_5 and s6_6 re-recorded. No shown text changes.
- Worksheet key `ece2003-C7-worksheet` (the key of v2.0.x); a record a v2.1.x page saved holds its lecture's Your-turn key (yt-yt6-a here, yt-yt7-a for impedance) and is moved to that lecture's key (WS_MOVE byMark, shell wsLegacy); records with no mark stay. Set-aside key `ece2003-C6-worksheet-v2.0` as before.

## v2.2.1 (31 Dec 2026): speech only

Doug, 31 Dec 2026: "Tow things with the resistor,capacitor, and inductor lecture - slide 2 discussing the time of the ramp and mispronounces mille seconds, also there is an abrupt change in the sentence during this stage 3". File `Week_02/C7_Resistors_Capacitors_and_Inductors_v2.2.1.html`. No shown text, number, picture or control changes; everything else in this spec is unchanged from v2.2.0.

- Speech: respelling `milli(seconds?)` → `milli \1`, so the voice says "1 milli second" (clips s3_3 and s4_3, the only clips that say it).
- Speech: slide 2, stage 3 (clip s3_3) and slide 3, stage 3 (clip s4_3) end their first sentence "d v by d tee." and "d i by d tee." in the spoken text only (notes.json "spoken"); the voice had read "d t." as an abbreviation and run on into "Ramp the ..." with no pause. Both clips re-recorded.

## v2.2.2 (31 Dec 2026): speech only

Doug, 31 Dec 2026: "Yes, fix all three" (ruling 2026-12-31, three small fixes). File `Week_02/C7_Resistors_Capacitors_and_Inductors_v2.2.2.html`. No shown text, number, picture or control changes; everything else in this spec is unchanged from v2.2.1.

- Speech: slide 4, stage 2 (clip s5_2) ends its first sentence "d i by d tee." in the spoken text only (notes.json "spoken"), as s3_3 and s4_3 in v2.2.1; the voice had read "d t." as an abbreviation and run on into "Differentiating ..." with no pause. Clip s5_2 re-recorded; voice en-GB-LibbyNeural at −4 % unchanged.
