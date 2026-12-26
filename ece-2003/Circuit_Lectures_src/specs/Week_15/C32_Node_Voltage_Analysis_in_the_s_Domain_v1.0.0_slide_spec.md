# C32 · Node-Voltage Analysis in the s-Domain: slide spec v1.0.0 (repo copy for lecture_check)

**Design standard:** the page "C32 Node-Voltage Analysis in the s-Domain" slide mockups, reviewed by two student readers for demo release in Week 15. Scratch copy C32_Node_Voltage_Analysis_in_the_s_Domain_v1.0.0_mockups.html: 181,290 bytes, SHA-256 0bc5a553af53cabd8771ef46ab60878e519412a6fb5202cb99eff108e63a92ac.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under Departures).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.0 is the first release of C32; there is no earlier version. It replaces the old Laplace Lecture 10, Node-Voltage Analysis in the s-Domain, and ends the series.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master), with "method by circuit type": C31's steps 0 to 5, now with node equations and the parallel models, on slides 1 to 5 and reused for the op-amp on slide 6.

**Briefing:** the parent session's build brief for Week 15 C31 and C32 v1.0.0 (26 Dec 2026), with the principal's lecture rules:
- every current is drawn with its direction and stated with its sign (i_L down through L; the source's holding current and its impulse up into node V_C);
- voltage blue, current red, results orange, with legends;
- the model stated: linear, time-invariant, t > 0 with stored values at 0⁻; an ideal op-amp on slide 6;
- admittances in ℧ (slide 6 in m℧), never S;
- narration by en-GB-RyanNeural, with symbols written as spoken ("capital vee C of s", "mohs");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C32_SNode/`, built file `Circuit_Lectures/Week_15/C32_Node_Voltage_Analysis_in_the_s_Domain_v1.0.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 15/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Node-Voltage Analysis in the s-Domain", "ECE 2003 Circuit Analysis · Week 15 · C32" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** the source holds 2 A, then fires an impulse of 1 C at t = 0. What is v_C(0⁺)? The answer: 2 V (all of the 1 C lands on the capacitor: Q/C = 1 V, from 1 V to 2 V).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed. No charge dots (none on the page).

1. **Opening, The last step: node voltages in s** (4 stages): the question (i_s = 2u(−t) + δ(t) A into a node with 1 Ω and 1 F, then 1 Ω and 1 H to a second node); the tools; the recipe; the plan.
2. **Slide 1, Step 0: the initial conditions** (4 stages): the source, 2 A steady, an impulse of 1 C at t = 0; the DC models (C open, L a short); the split, 1 A and 1 A; the values at 0⁻, v_C(0⁻) = 1 V, i_L(0⁻) = 1 A.
3. **Slide 2, Step 1: transform, with the parallel models** (4 stages): the source for t > 0, δ(t) → 1; the capacitor, sC beside Cv_C(0⁻) = 1 pointing up; the inductor, 1/(sL) beside i_L(0⁻)/s = 1/s pointing down; admittances in ℧.
4. **Slide 3, Step 2: KCL at each node** (5 stages): the rule; node V_C; collected, (s + 2)V_C − V_L = 2; node V_L; collected, −V_C + (s + 1)V_L/s = −1/s.
5. **Slide 4, Steps 3 and 4: solve, then invert** (5 stages): Y V = J; Δ = (s² + 2s + 2)/s; Δ_C; V_C(s) = (2s + 1)/(s² + 2s + 2), completed square 2(s + 1) − 1 over (s + 1)² + 1; v_C(t) = e^{−t}(2 cos t − sin t) V.
6. **Slide 5, Step 5: check, and explain the jump** (5 stages): the initial value theorem, v_C(0⁺) → 2 V, formula 2 cos 0 − sin 0 = 2 ✓; the jump, Q/C = 1 C ÷ 1 F = 1 V ✓; no jump in i_L, I_L = (s + 3)/(s² + 2s + 2), i_L(t) = e^{−t}(cos t + 2 sin t) A, i_L(0⁺) = 1 A = i_L(0⁻); v_L at 0⁺, V_L = (s − 2)/(s² + 2s + 2), v_L(t) = e^{−t}(cos t − 3 sin t) V, v_L(0⁺) = 2 V − (1 Ω)(1 A) = 1 V; as t → ∞, poles −1 ± j1, everything dies away; plotted to scale.
7. **Slide 6, An op-amp in s: a first-order active low-pass** (5 stages): the circuit, 10 kΩ in, 20 kΩ ∥ 50 µF feedback, v_in = 2u(t) V; virtual ground; KCL, Y₁ = 0.1 m℧, Y₂ = 0.05 m℧, sC = 0.05s; solve, H(s) = −2/(s + 1), V_o = −4/(s(s + 1)); check, v_o(t) = −4(1 − e^{−t}) V, τ = R₂C = 1 s, |H(jω)| = 2/√(1 + ω²).
8. **Slide 7, The whole series in one method** (5 stages): one equation, A x = b (C31); DC as s → 0; AC as s = jω; transients with all of s; mesh or node, by the number of unknowns and the kind of sources.
9. **Summary and exit ticket** (no player): "What we determined", seven points; key equations one per row (five rows); "Previous: C31 Mesh Analysis in the s-Domain (Week 15)" (C31_Mesh_Analysis_in_the_s_Domain_v1.0.0.html); "Next: end of the series." Exit ticket, four numeric answers, each naming the slide to revisit: v_C(0⁺) for 0.5 F at 3 V and a 2δ(t) A impulse (7, slide 5); v(0⁺) of (3s + 5)/(s² + 4s + 8) (3, slide 5); the number of equations for a parallel RLC with a current source (1, slide 7); slide 6 with R₂ = 40 kΩ, v_o(∞) (−8, slide 6).
10. **Lab, Node lab: stored energy, an impulse, two poles:** R₁ 0.5 to 5 Ω in 0.5 Ω steps; C 0.1, 0.2, 0.25, 0.5, 1, 2 F; R₂ 0 to 5 Ω in 0.5 Ω steps; L 0.25 to 4 H in 0.25 H steps; I₀ −4 to 4 A in 0.5 A steps; Q −2 to 2 C in 0.5 C steps (start at slides 1 to 5's values); live equations, the s-plane with the poles of V_C and I_L, the time plot (starting a little before t = 0 at the DC values; a direct RK4 solution from the state just after the impulse, compared with the formulas built from the 0⁻ form), readouts and a plain-words warning.
11. **Four experiments to hand in:** name, section and date; The impulse alone; Stored energy, no impulse; A bigger capacitor; Stop the ringing; saved in the browser (key `ece2003-C32-worksheet`); Export writes C32_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural, one clip per stage (37 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules), all case-sensitive:
- the lone letters s, t and j are read "ess", "tee" and "jay", except after an apostrophe;
- "e to the" is read "ee to the";
- "mho(s)" and "millimhos" are read "moh(s)" and "millimohs";
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)" for the page's " ✗ see slide N", and "N of 4 right."; the page's tolerance kept (2 %, or 0.011 near zero).
- **Narration.** Recorded clips in place of the browser voice (no voice picker or "Hear:" button).
- **Lab.** Readouts are output elements with spoken values; the sliders are set at start from the page's own starting values.
- **Worksheet.** Export writes a file (C32_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **Lab source label.** In the lab figure only, the label "i_s = I₀u(−t) + Qδ(t) A" moves up from the top wire's level (y 72) to y 44: at long values (for example −3.5u(−t) + −0.5δ(t) A) the page's label ran into the node label v_C (found by the page test's overlap audit).
- **Wording.** None changed: the page already passes lecture_check's banned-word and one-equation-per-line checks.
- **Inline styles:** the page set none; none are added.

## Running circuit

| Quantity | Value |
|---|---|
| predict, slides 1 to 5, lab start | i_s = 2u(−t) + δ(t) A up into node V_C; R₁ = 1 Ω and C = 1 F from V_C down; R₂ = 1 Ω from V_C to V_L; L = 1 H from V_L down |
| slide 6 | ideal op-amp, 10 kΩ in, 20 kΩ ∥ 50 µF feedback, v_in = 2u(t) V |
| exit 1 | 0.5 F at 3 V, a 2δ(t) A impulse |
| exit 4 | slide 6 with R₂ = 40 kΩ |

## Key numbers
| Value in file | Meaning | Recomputed (ic_c32.py, for tests/independent_check.py) |
|---|---|---|
| `t = 0: an impulse, 1 C` | slide 1: the impulse's charge | narrow pulse, time-stepped |
| `Δ = (s + 2)` | slide 4: Δ | mesh determinant at numeric s, polynomial fit |
| `2(s + 1) − 1` | slide 4: completed numerator of V_C | mesh solve with series models, polynomial fit |
| `(2 cos t − sin t) V` | slide 4: v_C(t) | residue by contour sum; time-stepped circuit |
| `formula: 2 cos 0 − sin 0 = 2 ✓` | slide 5: v_C(0⁺) | narrow pulse, time-stepped |
| `= 1 V ✓` | slide 5: the jump Q/C | narrow pulse, time-stepped |
| `(cos t + 2 sin t) A` | slide 5: i_L(t) | residue by contour sum; time-stepped circuit |
| `(cos t − 3 sin t) V` | slide 5: v_L(t) | residue by contour sum |
| `2 V − (1 Ω)(1 A) = 1 V` | slide 5: v_L(0⁺) | initial value theorem at large s |
| `the formula: cos 0 − 3 sin 0 = 1 ✓` | slide 5: v_L(0⁺) by the formula | initial value theorem at large s |
| `−1 ± j1, have negative real parts` | slide 5: poles | from the fitted denominator |
| `sC = 0.05s (C = 50 µF)` | slide 6: sC in m℧ | product |
| `0.05 + 0.05s` | slide 6: feedback admittance | finite-gain op-amp nodal solve |
| `−4(1 − e` | slide 6: v_o(t) | time-stepped op-amp integrator |
| `data-ans="7"` | exit 1: v_C(0⁺) | narrow pulse, time-stepped |
| `data-ans="3"` | exit 2: v(0⁺) | initial value theorem at large s |
| `data-ans="1"` | exit 3: number of equations | count of nodes and meshes |
| `data-ans="-8"` | exit 4: v_o(∞) | finite-gain op-amp nodal solve |
| `−0.75 ± j0.661 s` | experiment 3: poles with C = 2 F | from the fitted denominator |
| `1.5 V and i` | experiment 4: v_C(0⁻) with R₂ = 3 Ω | resistive node solve |

## v1.0.0 (26 Dec 2026)
First release, to match the page "C32 Node-Voltage Analysis in the s-Domain" slide mockups (181,290 bytes, SHA-256 0bc5a553…3a92ac). Departures as listed above.
