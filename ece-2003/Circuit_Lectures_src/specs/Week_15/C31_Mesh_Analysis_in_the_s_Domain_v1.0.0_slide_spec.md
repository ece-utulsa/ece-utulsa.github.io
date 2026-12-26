# C31 · Mesh Analysis in the s-Domain: slide spec v1.0.0 (repo copy for lecture_check)

**Design standard:** the page "C31 Mesh Analysis in the s-Domain" slide mockups, reviewed by two student readers for demo release in Week 15. Scratch copy C31_Mesh_Analysis_in_the_s_Domain_v1.0.0_mockups.html: 187,440 bytes, SHA-256 28920d75b7f19560874a8f286dff9cca1b02d0057cba8bf32a157d50d212b2ad.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under Departures).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.0 is the first release of C31; there is no earlier version. It replaces the old Laplace Lecture 9, Mesh Analysis in the s-Domain.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master), with "method by circuit type": C30's steps, now numbered 0 to 5 (initial conditions, transform, KVL, Cramer's rule, partial fractions, back to time and check), on slides 1 to 5 and reused on slide 6.

**Briefing:** the parent session's build brief for Week 15 C31 and C32 v1.0.0 (26 Dec 2026), with the principal's lecture rules:
- every current is drawn with its direction and stated with its sign (mesh currents clockwise; the shared R carries i₁ − i₂ downward);
- voltage blue, current red (i₂ dashed dark red), results orange, with legends;
- the model stated: linear, time-invariant, t > 0 with stored values at 0⁻;
- narration by en-GB-LibbyNeural, with symbols written as spoken ("capital eye one of s", "a one one", "K one");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C31_SMesh/`, built file `Circuit_Lectures/Week_15/C31_Mesh_Analysis_in_the_s_Domain_v1.0.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 15/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Mesh Analysis in the s-Domain", "ECE 2003 Circuit Analysis · Week 15 · C31" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** both sources switch on at t = 0 with nothing stored. Is i₁(0⁺) equal to 0, 0.2 A or 0.4 A? The answer: 0.4 A (the empty capacitor a short, the inductor with no current an open, so 4 V across the 10 Ω alone).

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed. No charge dots (none on the page).

1. **Opening, One method, now in s** (4 stages): the question (two meshes, 4e^{−2t}u(t) V on the left, 2e^{−t}u(t) V on the right with its − at the top, ⅓ F, 10 Ω shared, 4 H); the tools (C18's mesh analysis, C29's models, C27 and C28); the recipe, steps 0 to 5; the plan.
2. **Slide 1, Step 1: transform the circuit** (5 stages): in time; initial conditions, both sources 0 for t < 0, v_C(0⁻) = 0 and i_L(0⁻) = 0; sources by C27's table, 4/(s + 2) and 2/(s + 1); elements by C29, 3/s Ω, 10 Ω, 4s Ω; the circuit in s with I₁ and I₂ clockwise.
3. **Slide 2, Step 2: KVL round each mesh** (5 stages): the rule; mesh 1, 4/(s + 2) = (3/s)I₁ + 10(I₁ − I₂); collected, (3/s + 10)I₁ − 10I₂ = 4/(s + 2); mesh 2, 10(I₂ − I₁) + 4sI₂ − 2/(s + 1) = 0; collected, −10I₁ + (4s + 10)I₂ = 2/(s + 1).
4. **Slide 3, Step 3: matrix form and Cramer's rule** (6 stages): A x = b; Cramer's rule (2 × 2); Δ = (40s² + 12s + 30)/s; Δ₁; I₁ = s(16s² + 76s + 80)/[(s + 1)(s + 2)(40s² + 12s + 30)]; I₂ = (60s² + 86s + 12)/[(s + 1)(s + 2)(40s² + 12s + 30)].
5. **Slide 4, Step 4: poles and partial fractions** (6 stages): the source poles −1 and −2; the circuit poles, 40[(s + 0.15)² + 0.7275], −0.15 ± j0.853; the form; cover-up, −0.345 and −0.0964 (I₁), −0.241 and −0.482 (I₂); the complex pair by the complex cover-up, 0.1686 + j0.7175 (A₁ = 0.841, B₁ = 0.198); I₂'s pair, 0.4033 + j0.6169 (A₂ = 0.723, B₂ = 0.473), all on an s-plane drawn to scale.
6. **Slide 5, Step 5: back to time, and check** (5 stages): the table (C27, C28); i₁(t) = e^{−0.15t}(0.841 cos 0.853t + 0.198 sin 0.853t) − 0.345e^{−t} − 0.0964e^{−2t} A; i₂(t) = e^{−0.15t}(0.723 cos 0.853t + 0.473 sin 0.853t) − 0.241e^{−t} − 0.482e^{−2t} A, both plotted to scale (i₁ solid red, i₂ dashed dark red); the check at 0⁺, 0.4 A and 0 by the theorem, by the formula and by the circuit; the check at ∞, both → 0.
7. **Slide 6, Stored energy: a series source in the mesh** (6 stages): v_s = 12 V for t < 0, 24 V for t > 0, R₁ = R₂ = R₃ = 2 Ω, 1 H; i_L(0⁻) = 2 A (2 ∥ (2 + 0) = 1 Ω, 1 Ω + 2 Ω = 3 Ω); the series model Li_L(0⁻) = 2, + where i_L leaves; the mesh equations; Δ = 4(s + 4) − 4 = 4(s + 3), cover-up at s = 0 and s = −3: 8 and −1; i₁(t) = 8 − e^{−3t} A and i₂(t) = 4 − 2e^{−3t} A, i₁ jumping from 4 A to 7 A while i₂ stays 2 A.
8. **Summary and exit ticket** (no player): "What we determined", nine points; key equations one per row (six rows); "Previous: C30 s-Domain Circuit Analysis (Week 14)" (../Week_14/C30_s_Domain_Circuit_Analysis_v1.0.0.html); "Next: C32 Node-Voltage Analysis in the s-Domain (Week 15)" (C32_Node_Voltage_Analysis_in_the_s_Domain_v1.0.0.html). Exit ticket, four numeric answers, each naming the slide to revisit: B for I(s) = (2s + 5)/((s + 1)² + 4) (1.5, slide 4); slide 6 with v_s 12 V then 0 V, i₁ at 0.5 s (0.223, slide 6); i(0⁺) of 6s² + 5s over (s + 1)(2s² + 3s + 4) (3, slide 5); slides 1 to 5 with R = 5 Ω, i₁(0⁺) (0.8, slide 5).
9. **Lab, Mesh lab: two sources, two meshes, every pole:** V₁, V₂ 0 to 10 V in 0.5 V steps; a₁, a₂ 0 to 5 s⁻¹ in 0.5 steps (0 gives a step); R 1 to 20 Ω; C 0.05, 0.1, 0.2, 0.25, ⅓, 0.5, 1 F; L 0.5 to 8 H; v_C(0⁻) −5 to 5 V; i_L(0⁻) −1 to 1 A (start at slides 1 to 5's values); live equations, the s-plane with the poles of I₁ and I₂, the time plot (a direct RK4 solution compared with the partial-fraction formula), readouts and plain-words warnings.
10. **Four experiments to hand in:** name, section and date; A current already flowing; A charged capacitor; From ringing to no ringing; A step on the right; saved in the browser (key `ece2003-C31-worksheet`); Export writes C31_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural, one clip per stage (37 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules), all case-sensitive:
- the matrix entries a₁₁, a₁₂, a₂₂, a₂₁ and the decay rate a ("plus a gives", "minus a t") are read "ay";
- the lone letters s, t and j are read "ess", "tee" and "jay", except after an apostrophe;
- "e to the" is read "ee to the";
- shared: "voltage(s)" is read "voltidge(s)", i₁ "eye one".

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)" for the page's " ✗ see slide N", and "N of 4 right."; the page's tolerance kept (2 %, or 0.011 near zero).
- **Narration.** Recorded clips in place of the browser voice (no voice picker or "Hear:" button).
- **Lab.** Readouts are output elements with spoken values; the sliders are set at start from the page's own starting values.
- **Worksheet.** Export writes a file (C31_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **Wording.** None changed: the page already passes lecture_check's banned-word and one-equation-per-line checks.
- **Inline styles:** the page set none; none are added.

## Running circuit

| Quantity | Value |
|---|---|
| predict, slides 1 to 5, lab start | v₁ = 4e^{−2t}u(t) V, v₂ = 2e^{−t}u(t) V (− at the top), C = ⅓ F, R = 10 Ω shared, L = 4 H, nothing stored |
| slide 6 | v_s 12 V for t < 0, 24 V for t > 0; R₁ = R₂ = R₃ = 2 Ω, L = 1 H, i_L(0⁻) = 2 A |
| exit 2 | slide 6 with v_s 12 V then 0 V, at 0.5 s |
| exit 4 | slides 1 to 5 with R = 5 Ω |

## Key numbers
| Value in file | Meaning | Recomputed (ic_c31.py, for tests/independent_check.py) |
|---|---|---|
| `4 V sits across the 10 Ω alone: 0.4 A` | predict: i₁(0⁺) | time-stepped node equations |
| `+ 76s + 80)` | slide 3: numerator of I₁ | complex mesh solve, polynomial fit |
| `+ 86s + 12` | slide 3: numerator of I₂ | complex mesh solve, polynomial fit |
| `+ 12s + 30)` | slide 3: sΔ | determinant at numeric s, polynomial fit |
| `+ 0.7275]` | slide 4: completed square | from the fitted sΔ |
| `ω = √0.7275 ≈ 0.853` | slide 4: ω | from the fitted sΔ |
| `poles −0.15 ± j0.853` | slide 4: circuit poles | from the fitted sΔ |
| `= −0.345` | slide 4: K at −1 in I₁ | residue by contour sum |
| `= −0.0964` | slide 4: K at −2 in I₁ | residue by contour sum |
| `= −0.241` | slide 4: K at −1 in I₂ | residue by contour sum |
| `= −0.482` | slide 4: K at −2 in I₂ | residue by contour sum |
| `= 0.1686 + j0.7175` | slide 4: complex cover-up of I₁ | residue by contour sum |
| `= 0.4033 + j0.6169` | slide 4: complex cover-up of I₂ | residue by contour sum |
| `(0.841 cos 0.853t + 0.198 sin 0.853t)` | slide 5: i₁(t) | time-stepped node equations |
| `(0.723 cos 0.853t + 0.473 sin 0.853t)` | slide 5: i₂(t) | time-stepped node equations |
| `formula: 0.841 − 0.345 − 0.0964 = 0.400 ✓` | slide 5: i₁(0⁺) | initial value theorem at large s |
| `0.723 − 0.241 − 0.482 = 0 ✓` | slide 5: i₂(0⁺) | initial value theorem at large s |
| `2 ∥ (2 + 0) = 1 Ω` | slide 6: DC resistance seen | resistive node solve |
| `Δ = 4(s + 4) − 4 = 4(s + 3)` | slide 6: Δ | residues of the mesh solve |
| `cover-up at s = 0 and s = −3: 8 and −1` | slide 6: residues of I₁ | residue by contour sum |
| `(0⁺) = 7 A` | slide 6: i₁(0⁺) | time-stepped circuit |
| `data-ans="1.5"` | exit 1: B | residue by contour sum |
| `data-ans="0.223"` | exit 2: i₁(0.5 s) | time-stepped circuit |
| `data-ans="3"` | exit 3: i(0⁺) | initial value theorem at large s |
| `data-ans="0.8"` | exit 4: i₁(0⁺) with 5 Ω | time-stepped node equations |
| `i<sub>1</sub>(0⁺) = 0.4 + 0.5 = 0.9 A` | experiment 1 | time-stepped node equations |
| `here R ≤ √3 ≈ 1.73 Ω` | experiment 3: critical R | bisection on the fitted sΔ's discriminant |
| `= 0.2 A.` | experiment 4: i₂(∞) | time-stepped circuit to steady state |

## v1.0.0 (26 Dec 2026)
First release, to match the page "C31 Mesh Analysis in the s-Domain" slide mockups (187,440 bytes, SHA-256 28920d75…d212b2ad). Departures as listed above.
