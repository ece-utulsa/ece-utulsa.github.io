# C3a · Kirchhoff's Current Law (KCL): slide spec v3.6.4 (repo copy for lecture_check)

**v3.6.4 (23 Dec 2026, fix pass):** briefing `00 Team/Queue/2026-12-23_ClaudeCode_briefing_ECE2003-C3a-C3b_v3.6.4_fixpass.md` (Doug's 13 rulings, 23 Dec 2026), on the second gate set for v3.5.1 (`10 Tools/ECE2003 Circuit Lectures/Week 01/Gates/C3a_v3.5.1/`). Shell v06. Everything below is v3.6.4 as built; earlier versions' statements that no longer hold are not repeated (DEFECT-C3A-015).

**Design standard:** Doug's approved page, Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3a_KCL_v3.3.0_approved_mockups.html` (52,170 bytes, SHA-256 f7d191248d52453746f01392d489c2d1c60dad075ba0e12668ecfb022b6523b1, approved 15 Dec 2026). Its layout, staged narration, schematic and side panels are the specification, changed by the approved change page and the rulings below. Where this file and the page differ, the page as changed by the rulings governs.
**Change page (v3.4.0):** Dropbox `/Electrical Engineering/Claude/00 Team/Queue/C3a_KCL_v3.4.0_approved_change_mockup.html` (30,070 bytes, SHA-256 52ab9e9ca958cf3ac51a9be84597442a6897f76a6ede4a31b4d68a0619c64a92 as recovered, approved 17 Dec 2026).
**Rulings applied:** 2026-12-21 (v3.5.0 fix pass: three objectives and a named misconception, KCL-only Your-turn, checked exit ticket, lab rounding disclosed, one significant figure with ≈, a colour key) and 2026-12-23 (v3.6.4: rulings 1, 2, 3, 7, 10, 11, 12 for C3a; 4, 5 and 13 in shell v06).
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/` (the copy named for v3.5.0 there is not in Dropbox, as Test reported; this repo copy is the one the build checks read).

## Structure (one scrolling page)

Header ("Kirchhoff's Current Law (KCL)", version badge, Freeze dots · on/off, Dark view · on/off; tinted band, 8 px accent edge) · section links (neutral outlines; nine links, wrapping to a second row in narrow windows) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on switch (on by default) · "Before you start: predict" (5 A in, 2 A out; answer: 3 A, flowing out) · the colour key (below) ·
1. **Opening, Where KCL came from** (4 stages): Ohm 1827, one loop, v = iR; networks, how does current split?; Kirchhoff 1845, a 21-year-old student of Franz Neumann at Königsberg, two network laws (current law this lecture, voltage law the next); 1847, the two laws with Ohm's law give exactly enough equations, the basis of nodal and mesh analysis. Side: How KCL arrived (1827, Ohm · The gap · 1845, Kirchhoff, age 21 · 1847). Portrait beside the schematic: Library of Congress cph.3c33715 (LCCN 2004666463), caption "Gustav Kirchhoff (1824–1887). Library of Congress photograph, public domain. No picture of him at 21 is known; this is a later portrait."
2. **Slide 1, Why KCL holds** (6 stages): branch and node defined; charge in on branches 1 and 2 (green arrows, "+" tags), out on 3 and 4 (orange arrows, "−" tags), dots in ink, i = dq/dt (caption); charge balance dq/dt = i1 + i2 − i3 − i4; **the slowed "what if"** (branch 3 at 3 A, 1 A extra for 1 µs = 1 µC; junction as a sphere of radius 1 cm, an order-of-magnitude model, C = 4π ε0 (1 cm) ≈ 1 pF; v = q/C ≈ 1 MV. The readout shows only pairs the model gives: v is worked from the q shown, and at 1 µs it holds t = 1.00 µs, v ≈ 1 MV. At "Not possible" (cue fraction 0.65 of clip s2_4) the picture returns at once to balance, i3 = 4 A, with no animated removal of charge, and the 1 µs state stays marked as what would happen: the cloud as a dashed red outline and the readout "would be: t = 1.00 µs, q = 1.00 µC, v ≈ 1 MV". The charge cloud has a solid outline; the q box's bar runs below its text); dq/dt = 0; 3 + 2 − 4 − 1 = 0, at every instant, the lumped-circuit model (no statement that KCL fails). Side: How this lecture works; Derivation (the what-if row turns grey, "set aside", after its stage). Then the three objectives (derive KCL, slide 1; write KCL with one sign convention and n − 1, slides 2 and 3; negative current and closed surface, slide 4) and the misconception "current is used up by each resistor, or set locally by it", answered at node B.
3. **Slide 2, The circuit** (5 stages): the circuit; four nodes (the reference node defined on first use: the one node chosen as the reference for the whole circuit, by convention the bottom one, marked with the ground symbol; its role as 0 V comes with KVL); five branches (numbered; caption and voice both "five branches"); currents 3, 2, 1 A, arrows in ink, dot spacing shows current, and of the two paths from node A to the reference node, R2 alone or R3 with R4, the one with less total resistance carries more; KCL at node A (node A in focus: i1 green "+", i2 and i3 orange "−"), 3 A = 2 A + 1 A.
4. **Slide 3, KCL at every node** (7 stages): entering +, leaving −; node 1 i_s − i1 = 0; node A i1 − i2 − i3 = 0, i3 = 1 A; node B i3 − i4 = 0, and R3 (4 Ω) and R4 (2 Ω) differ yet carry the same current: a resistor does not set its own current; reference i2 + i4 − i_s = 0; do we need all four?; add all four, 0 = 0, n − 1 (the reference row set aside). At each node stage the arrows at that node are recoloured (green "+" entering, orange "−" leaving) and the rest are ink; each side-panel equation colours its terms the same way.
5. **Slide 4, Negative currents and closed surfaces** (4 stages): i2 drawn up and kept up, i1 + i2 − i3 = 0; i2 = 1 − 3 = −2 A; closed surface around A and B (path M372,30 H664 V180 H528 V100 H372 Z, clear of every label, VIS-C3A-007; 3.6 px dashed blue outline; node markers A at (420, 60), B at (560, 162)); i1 + i2 − i4 = 0, 3 + (−2) − 1 = 0, i3 cancels. Colours follow node A, then the surface (i1 and i2 green "+", i4 orange "−").
6. **Your turn** (KCL only): v_s = 7 V, R1 = 2 Ω, R2 = 2 Ω, R3 = 4 Ω, R4 = 2 Ω, arrows as on slide 3; given i2 = 1.5 A, i3 = 0.5 A; find i_s, i1, i4 and the sum entering the dashed closed surface around A and B; ±0.01 A; five named sign-error messages; Show solution. A figure beside the inputs draws this circuit with its values, the arrows (ink, unknowns "?") and the surface (PPR-C3A-018).
7. **Slide 5, Summary and exit ticket** (5 stages): five summary points with their slides — the law Σ i_k(t) = 0; why it holds, with the charge balance dq/dt = Σ i_in − Σ i_out = 0 (ruling 10; i = dq/dt is not on the summary); n − 1; negative current; closed surface. Five checked exit questions, feedback naming the slide (7 A leaving; 5, with "the six equations add to 0 = 0, so any one follows from the other five"; flows down 1 A; 3 A out; conservation of charge with nodes storing no charge). Previous C2 v2.0.12, Next C3b v3.6.4.
8. **Lab, The same circuit, live:** source 0–24 V, R1–R4 0.5–10 Ω, Reset; flip any arrow; pick nodes inside a closed surface (the arrows crossing it take the key colours and tags; without a surface every arrow is ink); KCL at every node, live (entering +, terms coloured by sign), each row's ✓ only when its shown values sum to zero. Currents: i2 and i3 rounded once to 0.01 A, i4 = i3, i_s = i1 = i2 + i3; whole numbers show without decimals ("3 A"); one line under the rows: "Values rounded to 0.01 A (i_s and i1 shown as i2 + i3); each row adds exactly as shown."
9. **Experiments** (four cards: Set up in the lab, Show result; every value worked from the circuit core): raise R2 to 6 Ω; equal split (R3 = 2 Ω, R4 = 1 Ω; the lab shows 1.71 + 1.71 = 3.42 A); flip i2 and i4; surface around A, B and the reference.

**Colour key** (ruling 2, one line under the predict box, and a legend under each circuit): green = a current counted + (its arrow enters the node or surface in focus), orange = counted − (its arrow leaves it), recoloured as the focus moves, with a "+" or "−" tag at each such arrow (a cue without colour); other arrows and the moving charge dots solid ink; blue = the node or surface in focus; grey = a step set aside; red = impossible; the ground symbol marks the reference node. Purple is not used. Green is not used for answers, marks, tabs or controls. Current arrows 4.2 px against 2.4 px wires. Light view by default; the light/dark choice is stored in localStorage key `ece2003-theme`, shared with C3b.

## Running circuit

| Branch | Arrow (tail → head) | Element | Value | Current |
|---|---|---|---|---|
| s | reference → 1 | source | 12 V | 3 A |
| 1 | 1 → A | R1 | 2 Ω | 3 A |
| 2 | A → reference | R2 | 3 Ω | 2 A |
| 3 | A → B | R3 | 4 Ω | 1 A |
| 4 | B → reference | R4 | 2 Ω | 1 A |

Node voltages: node A 6 V, node B 2 V against the reference.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `R1 = 2 Ω, then R2 = 3 Ω on one side and R3 = 4 Ω above R4 = 2 Ω` | circuit, slide 2 narration (spoken: R one, 2 ohms …) | currents 3, 2, 1, 1 A |
| `3 amps through R1, 2 amps through R2 and 1 amp through R3` | currents (A) | 12 / (2 + 3 ∥ 6) = 3 A; divider 2 A, 1 A |
| `3 + 2 − 4 − 1 = 0` | slide 1 node (A) | 0 |
| `So i_{s} − i_{1} = 0, and i_{s} is 3 amps` | node 1 (A) | 3 |
| `With i_{2} at 2 amps, i_{3} is 1 amp` | node A (A) | 1 |
| `2 + 1 − 3 = 0` | reference node (A) | 0 |
| `4 nodes give only 3 independent equations` | n − 1 | 3 |
| `i_{2} = 1 − 3 = −2 amps` | slide 4, i2 drawn up (A) | −2 |
| `3 + (−2) − 1 = 0` | closed surface around A and B, i2 drawn up (A) | 0 |
| `its capacitance is about 1 picofarad` | what-if: C = 4π ε0 (1 cm), one significant figure | 1.113 pF ≈ 1 pF |
| `So v = q/C is about 1 megavolt` | what-if: v = q/C, 1 µC, one significant figure | 0.899 MV ≈ 1 MV |
| `'would be: t = '` | what-if after "Not possible": the 1 µs state, marked | t = 1 µs, q = 1 µC, v ≈ 1 MV |
| `const EXP1 = { R2: 6 }` | Experiment 1, R2 = 6 Ω (A) | i1 = 12 / (2 + 3) = 2.4; i2 = i3 = 1.2 |
| `EXP2 = { R3: 2, R4: 1 }` | Experiment 2, R3 + R4 = 3 Ω (A) | i1 = 3.43; i2 = i3 = 1.714 |
| `YT_TOL = 0.01` | Your-turn tolerance (A) | 0.01 |
| `const YT_ANS = { s: 2, 1: 2, 4: 0.5, surf: 0 }` | Your-turn answers (A) | i_s = i1 = 1.5 + 0.5 = 2; i4 = 0.5; 2 − 1.5 − 0.5 = 0 |
| `7 A, leaving` | exit 1 (A) | 3 + 2 + 6 − 4 = 7 |
| `Reset to 12 V, 2, 3, 4, 2 Ω` | lab defaults | as the running circuit |

## History source
Kirchhoff announced his circuit laws in 1845 as a student in Franz Neumann's seminar at Königsberg (MacTutor biography, University of St Andrews). Ohm: Die galvanische Kette, mathematisch bearbeitet, 1827. As cited on the approved page. The 1847 result and the plate-current study are as written on the approved change page (17 Dec 2026). Portrait: Library of Congress Prints and Photographs, "Gustav Robert Kirchhoff / originalaufnahme der photographischen gesellschaft", from Das neunzehnte Jahrhundert in Bildnissen (K. Werckmeister, ed., Berlin 1899, vol. III, no. 314); LoC rights advisory: "No known restrictions on publication in the U.S.".

## Narration
Clips one per stage (31). Re-recorded in v3.6.4 because their spoken words changed: s3_2 (reference node defined, PPR-C3A-009), s3_4 (two paths compared, PPR-C3A-016), s4_4 (R3 and R4 differ yet carry one current, PPR-C3A-016). Caption-only changes (spoken words unchanged): every branch current written i_{k} (PPR-C3A-012) and "five branches" on slide 2 stage 3 (ruling 11). What-if cue fractions of s2_4 (46.3 s): ramp 0.27–0.34, "Not possible" 0.65.

## Changes by version
- **v3.6.4 (23 Dec 2026):** as listed at the top; changelog line in meta.json lists every defect ID.
- **v3.5.2–v3.5.11 (22–23 Dec 2026):** links only; v3.5.11 also re-recorded every clip with the shared speech rules. No teaching content changed.
- **v3.5.1 (21 Dec 2026):** links only: Previous C2 v2.0.1, Next C3b v3.5.1.
- **v3.5.0 (21 Dec 2026):** fix pass on the first gate set (shell v05, core v2; PPR-C3A-001..005, VIS-C3A-001; the 12-21 rule changes).

## v3.6.4 (23 Dec 2026)
links only (23 Dec 2026, with C15 Thévenin and Norton v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.15, C2 v2.0.14, C3a v3.6.4, C3b v3.6.4, C4 v2.0.13, C5 v2.0.12, C6 v2.0.12, C7 v2.0.11, C8 v2.0.9, C9 v2.0.8, C10 v2.0.7, C11 v2.0.6, C12 v2.0.5, C13 v1.0.4, C14 v1.0.2, C15 v1.0.0). Narration unchanged. No teaching content changed.

## v3.6.4 (23 Dec 2026)
links only (23 Dec 2026, with C16 Thévenin and Norton: Harder Cases v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.16, C2 v2.0.15, C3a v3.6.4, C3b v3.6.4, C4 v2.0.14, C5 v2.0.13, C6 v2.0.13, C7 v2.0.12, C8 v2.0.10, C9 v2.0.9, C10 v2.0.8, C11 v2.0.7, C12 v2.0.6, C13 v1.0.5, C14 v1.0.3, C15 v1.0.1, C16 v1.0.0). Narration unchanged. No teaching content changed.

## v3.6.4 (25 Dec 2026)
links only (25 Dec 2026, with C17 Node-Voltage Analysis v1.0.0): the summary's Previous/Next links point at the current files (C1 v2.0.17, C2 v2.0.16, C3a v3.6.4, C3b v3.6.4, C4 v2.0.15, C5 v2.0.14, C6 v2.0.14, C7 v2.0.13, C8 v2.0.11, C9 v2.0.10, C10 v2.0.9, C11 v2.0.8, C12 v2.0.7, C13 v1.0.6, C14 v1.0.4, C15 v1.0.2, C16 v1.0.1, C17 v1.0.0). Narration unchanged. No teaching content changed.

## v3.6.4 (26 Dec 2026)
links only (26 Dec 2026, with C4 v2.0.16, C16 v1.0.2, C18 v1.0.2 and C21 v1.0.1): Previous/Next links point at the current files (C1 v2.0.18, C2 v2.0.17, C3a v3.6.4, C3b v3.6.4, C4 v2.0.16, C5 v2.0.15, C6 v2.0.15, C7 v2.0.14, C8 v2.0.12, C9 v2.0.11, C10 v2.0.10, C11 v2.0.9, C12 v2.0.8, C13 v1.0.7, C14 v1.0.5, C15 v1.0.3, C16 v1.0.2, C17 v1.0.1, C18 v1.0.2, C20 v1.0.1, C21 v1.0.1, C22 v1.0.1). Narration unchanged. No teaching content changed.


## v3.6.5
v3.6.5 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C2 v2.1.0, C3b v3.6.5. No teaching content changed; narration unchanged.


## v3.6.6
v3.6.6 — links only (round-2 fix round, part B, 30 Dec 2026): the links name C2 v2.1.1, C3b v3.6.6. No teaching content changed; narration unchanged.


## v3.6.7
v3.6.7 — links only (round-3 fix round, 30 Dec 2026): the links name C2 v2.1.2, C3b v3.6.7. No teaching content changed; narration unchanged.
