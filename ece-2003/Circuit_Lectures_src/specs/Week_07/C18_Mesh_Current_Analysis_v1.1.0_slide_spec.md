# C18 · Mesh-Current Analysis: slide spec v1.1.0 (repo copy for lecture_check)

**Design standard:** the page "Mesh-Current Analysis: slide mockups" (artifact YRFgtX4eoQx191q58c6Miu), version 1798053428-afa6, approved by Doug on 23 Dec 2026: "good for c18 to be demo released".

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except for the items under "Departures" below. Anything the page does not show follows C14 Source Transformation (shell v05, core v2, header, player, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code and the web-font link (the shell embeds its fonts).

**Sources:** Doug's notes "Mesh Current Analysis" and "Mesh Current Analysis and Non-planar Circuits", and his handwritten mesh problem (slide 4). History: J. C. Maxwell, *A Treatise on Electricity and Magnetism*, vol. 1, art. 280 (1873) and art. 282 of the second edition (1881), from Fleming's lecture notes.

**Placement:** Doug, 23 Dec 2026: "c16 should go to week 5 and node voltage is in week 6, c17, and week 7 is mesh current analysis". Source folder `C18_MeshCurrent/`, built file `Circuit_Lectures/Week_07/C18_Mesh_Current_Analysis_v1.1.0.html`.

## Structure (one scrolling page)

**Header:** title, "ECE 2003 Circuit Analysis · Week 7 · C18" and the version badge; buttons for Model and assumptions, Freeze motion and Dark view. Section links follow.

**"Before you start: predict":** eight elements, three window panes: how many equations? Three.

**Every player has** Restart, Back, Play / Pause, Next, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where the idea comes from** (4 stages): Kirchhoff 1845; Maxwell 1873; Maxwell 1881; this lecture.
2. **Slide 1, What a mesh current is** (5): three meshes; the mesh currents; outside elements; shared elements; KCL is automatic.
3. **Slide 2, The mesh equations, from KVL** (6): 32 V, 2 Ω, shared 6 Ω, 4 Ω, 2 V; KVL; Ohm's law; collect; 7 A, 4 A, 3 A. "Show me the mistake": the neighbor's current left out.
4. **Slide 3, Three cases, a process for each** (4): voltage sources only; current source outside; current source between two meshes; dependent sources.
5. **Slide 4, Case 1: by inspection** (6): three meshes, 2 V and 3 V, 1, 5, 9, 6 and 7 Ω; matrix; 0.989, 0.150, 0.157 A.
6. **Slide 5, Case 2: current sources on the outside** (5): 5 A and 2 A; i_1 = 5 A, i_2 = −2 A; 7 A; 38 V.
7. **Slide 6, Case 3: a supermesh, with a dependent source** (6): 35 V, 3I_0, 4, 10, 2 and 8 Ω; 1.010, 0.841, 3.870 A.
8. **Slide 7, The matrix, and a check by power** (5): rows, matrix, 140.55 W delivered and absorbed.
9. **Slide 8, When mesh analysis works, and when to use it** (4): crossed, redrawn, non-planar, counting equations.
10. **Slide 9, Summary and exit ticket** (no player): nine points, four key equations, four questions with Check, 2 % tolerance (−2 A; −4 A; 2 A; 3).
11. **Lab, Supermesh lab:** slide 6's circuit with V_s 0–60 V (1 V steps), k 0–4 (0.25 steps) and R 1–20 Ω (1 Ω steps); mesh and element currents, power delivered and absorbed, the supermesh KVL and the source equation.
12. **Four experiments to hand in:** From mesh to element; Turn the source off; Stop a current; Your turn (50 V, k = 1, 2 Ω: 6, 7, 13 A) with Check, Hint and Show solution. Saved in the browser (key `ece2003-C18-worksheet`); Export writes C18_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural at −4 %, one clip per stage (45 clips). Spoken-only forms: the currents i₁, i₂, i₃ and I₀ to I₈ are written out as "eye one", "eye two" and so on in notes.json "spoken" (lecture standard rev 29), always after "mesh current" or "element current"; the shared rule reads "voltage" as "voltidge"; slide 7's last clip has its decimals written as words.

## Departures from the page

- **Names of the currents (v1.0.2).** Mesh currents are i₁, i₂, i₃, not i_a, i_b, i_c, and the meshes are 1, 2, 3 (Doug, 23 Dec 2026: "Switch to i₁ i₂ i₃"; lecture standard rev 31). Element currents, which the page calls i₁, i₂, …, are capital: I₀, I₁, I₂, …. Key equation: R₁₁i₁ − R₁₂i₂ = V_s1. The opening's node voltages are v₁, v₂.
- **Text colours.** Green, orange and red text uses the deeper shades of C14 so it reaches 4.5:1; lines, arrows and dots keep the page's colours.
- **Live line.** The lab's two equations are on two lines (one equation per line).
- **Lab figure.** The I₃ arrow and its label moved 10 px right so a two-digit R clears them; "power" added to the key.
- **Model text.** A second paragraph adds the build's disclosures (schematic figures, dot speed, rounding, lab ranges).
- **Links.** "Previous, in Week 6" and "Next, in Week 8" are named as text without links: those lectures are not published yet.
- **Exit ticket.** Each wrong answer names the slide that teaches it (1, 5, 2, 8); a box without a number is refused.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `check: 14 V + 18 V = 32 V,  16 V + 2 V = 18 V` | slide 2: KVL round both meshes | 2 × 7 + 6 × 3; 4 × 4 + 2 |
| `check, outer loop: 6(0.150) + 7(0.157) = 2.00 V` | slide 4: KVL round the outside | exact solve, 6 i_2 + 7 i_3 = 2 |
| `<mn>0.839</mn>` | slide 4: I₁ | I_1 − I_2 |
| `= 10 + 28 = 38 V` | slide 5: v_x | 2 × 5 + 4 × 7 |
| `= 1.010 A` | slide 6: i_1 | 105/104 |
| `= 0.841 A` | slide 6: i_2 | 175/208 |
| `= 3.870 A` | slide 6: i_3 | 805/208 |
| `29.45` | slide 7: 35 V source (W) | 35 i_2 |
| `111.11` | slide 7: dependent source (W) | v × 3 i_1 |
| `119.83` | slide 7: 8 Ω (W) | 8 i_c² |
| `140.55` | slide 7: total (W) | both sums |
| `data-ans="-2"` | exit 1 (A) | 3 − 5 |
| `data-ans="-4"` | exit 2 (A) | arrow against clockwise |
| `data-ans="2"` | exit 3 (A) | slide 2 with 10 V |
| `data-ans="3"` | exit 4 | 4 meshes − 1 source |
| `= 3.182 A` | experiment 2 (A) | lab at k = 0 |
| `data-y="13"` | experiment 4: i_3 (A) | 50 V, k = 1, 2 Ω |

## v1.0.0 (23 Dec 2026)
First release, to match the approved page (version 1798053428-afa6).

## v1.0.2 (23 Dec 2026)
Mesh currents renamed i₁, i₂, i₃ and element currents I₀, I₁, …. No number changed. 22 clips recorded again.

## v1.0.2 (26 Dec 2026)
links (26 Dec 2026, Doug: "Yes, add the link"): the summary's Previous and Next are now links, to C17 Node-Voltage Analysis and C20 Op-Amp Circuits, in place of plain text. No teaching content changed; narration unchanged.


## v1.0.3
v1.0.3 — links only (Weeks 1–4 fix pass, 29 Dec 2026): the links name the new versions of C17 v1.0.2, C20 v1.0.2. No teaching content changed; narration unchanged.

## v1.1.0 (30 Dec 2026): Weeks 5 to 7 fix pass
Doug, 30 Dec 2026: "build the ECE 2003 Circuits fixes for Weeks 5 to 7 (C15, C16, C17, C18) … as a draft pull request only". Fix list: 2026-12-29_Circuits_fix-list_Weeks05-07.md (item letters below are its own). Teaching, order, examples and numbers are unchanged.

- **A (shared repairs)** come from shell v07 (0.7.1, with its lecture kit and core v3), unchanged: worksheet limit and field-by-field loading (A1), caption boxes sized after the fonts load (A2), one redraw per chip press (A3), copied page logic removed (A4), exit ticket tolerance stated and met exactly (A5), the narration message clears (A6), named constants (A7), a Freeze motion button (A9), real subscripts (A10), 6 px arrows with smaller heads and labels clear of them (A11).
- **D5** figure orange #e65c00. **D7** "Clear my answers" on the worksheet.
- The page's own Your turn (experiment 4) stays, with its Show solution, and now states its ±2 % tolerance. The export writes the table boxes and the three answers.
- Freeze dots is now Freeze motion: it stops the dots, the fades and the slide-ins. Slide 6 and lab: "10 Ω" moved 5 px down, clear of its resistor.
