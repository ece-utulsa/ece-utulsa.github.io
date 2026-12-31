# C28 · Inverse Laplace by Partial Fractions: slide spec v1.1.6 (repo copy for lecture_check)

**Design standard:** the page "C28 Inverse Laplace by Partial Fractions" slide mockups, reviewed by the student readers for demo release in Week 13. Scratch copy C28_Inverse_Laplace_by_Partial_Fractions_v1.0.0_mockups.html: 178,442 bytes, SHA-256 815c74cbc7200b3698315471988c8965da0fb18bc4989738d54c54a84b33f5ad, 26 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under "Departures" below). Anything the page does not show follows C22 Maximum Power Transfer v1.0.0 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.0 is the first release of C28; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master), with a numbered process (factor, one term per pole, coefficients, table, check). The Interactive Lecture Standard v1.0 (Dropbox) applies throughout. Week 13 series brief: six to seven slides, every slide tied to a circuit (C25's RC circuit and C26's series RLC).

**Briefing:** the parent session's build brief for Week 13 C27 and C28 v1.0.0 (26 Dec 2026), with the principal's lecture rules:
- one equation per line (a chain of equal values, a = b = c, counts as one);
- colours as the page sets them (voltage blue, current red, coefficients and warnings orange), with keys;
- the model stated: F(s) = N(s)/D(s) with real coefficients, proper first, D(s) monic, a factor (s + p) a pole at s = −p;
- narration by en-GB-RyanNeural, with symbols written as spoken ("K 1", "eye of s", "omega sub d");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C28_InverseLaplace/`, built file `Circuit_Lectures/Week_13/C28_Inverse_Laplace_by_Partial_Fractions_v1.0.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 13/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Inverse Laplace by Partial Fractions", "ECE 2003 Circuit Analysis · Week 13 · C28" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed.

1. **Opening, From F(s) back to f(t)** (4 stages): C27's V(s) = (4s + 60)/(s(s + 5)) for C25's RC circuit; one term per pole; cover-up K₁ = 12, K₂ = −8, so v_C = 12 − 8e^{−5t} V; the five-step plan, and an improper F(s) divided first.
2. **Slide 1, Factor the denominator: where are the poles?** (5 stages): divide by a first; s² + 5s + 6, Δ = 1, poles −2, −3; s² + 4s + 4, Δ = 0, −2 twice; s² + 4s + 13, Δ = −36, (s + 2)² + 3², α = 2, β = 3; overdamped, critically damped, underdamped.
3. **Slide 2, Simple poles: the cover-up method** (6 stages): 10s/((s + 1)(s + 2)(s + 3)); why cover-up works; A = −5, B = 20, C = −15; A + B + C = 0; f(t) = −5e^{−t} + 20e^{−2t} − 15e^{−3t}.
4. **Slide 3, Repeated poles: one term per power** (6 stages): (s³ + 2s + 6)/(s(s + 1)²(s + 3)); A = 2, B = −1.5, D = 2.25 by cover-up; the catch; C = −3.25 by the derivative and by matching powers; f(t) = 2 − 1.5te^{−t} − 3.25e^{−t} + 2.25e^{−3t}.
5. **Slide 4, Complex poles: complete the square** (6 stages): 60/((s + 1)(s² + 4s + 13)); A = 6; B = −6, C = −18 by matching powers; α = 2, β = 3; −6s − 18 = −6(s + 2) − 2·3; f(t) = 6e^{−t} − 6e^{−2t} cos 3t − 2e^{−2t} sin 3t, one swing 2.09 s.
6. **Slide 5, Check the answer** (5 stages): the initial value theorem on slides 2 to 4; the final value theorem (0, 2, 0); a sign slip caught (C = +15 gives 30 ≠ 0); C26's I(s) = −10⁴/((s + 5000)² + 975 × 10⁶) back to i(t) ≈ −0.320e^{−5000t} sin 31,225t A; it passes every check.
7. **Summary and exit ticket** (no player): "What we determined", eight points; key equations; "Previous: C27 The Laplace Transform and Its Table" (C27_The_Laplace_Transform_and_Its_Table_v1.0.0.html); "Next: C29 Circuit Elements in the s-Domain (Week 14)" (../Week_14/C29_Circuit_Elements_in_the_s_Domain_v1.0.0.html); four questions with Check, 2 % tolerance (4; 1.10; 2; 2), each wrong answer naming its slide.
8. **Lab, Partial-fraction lab: choose the poles, see the terms and f(t):** three pole patterns, each p from −1 to 6 Np/s in 0.5 steps, α 0 to 4 Np/s, β 0.5 to 6 rad/s in 0.5 steps, a numerator n₃s³ + n₂s² + n₁s + n₀ (start slide 2's 10s/((s + 1)(s + 2)(s + 3))); the coefficients, the terms and f(t) over 0 to 6 s to scale, the s-plane, live lines and plain-words warnings (equal poles refused, improper F(s) divided, a pole in the right half-plane or on the jω axis).
9. **Four experiments to hand in:** name, section and date; move a pole; two poles close together; an improper F(s); complex poles and α; saved in the browser (key `ece2003-C28-worksheet`); Export writes C28_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-RyanNeural, one clip per stage (32 clips, 14 min 19 s in all, 122 to 186 words a minute).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "e to the" is read "ee to the"; "nepers" is read "naypers";
- the letters a and A, where they stand alone as symbols, are read "ay" ("If ay is not 1", "by ay first", "ay over", "ay equals", "For ay", "13 ay"; case-sensitive rules, as C22);
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **Mockup-only parts** left out, as above.
- **Recorded clips** in place of the browser's voice, one per stage.
- **Shell.** The shell's header, player and theme (the badge shows the version; the Model button reports whether it is open).
- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)" in place of the page's " enter a number" and " ✗ see slide N".
- **Worksheet.** Export writes a file (C28_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **Lab readouts** are output elements with spoken values.
- **Greyed-out lab sliders** keep their label and value in the grey text colour and fade only the slider: the page faded the whole label to 55 % (3.99:1), below the 4.5:1 lecture_check requires.
- **Axis title.** On slides 2 and 3 the s-plane's "σ, Np/s" title sits 5 units higher (y 80 → 75), clear of the pole cross at −3 that it touched.
- **Lab layout.** The lab's time plot starts 8 units further right (its frame 78 to 630) so a six-character tick label such as "−25000" fits inside the figure; the impulse arrow stops 14 units inside the frame and its label sits on the value-axis title row, clear of the curve; the s-plane's axis titles sit clear of the axis arrowheads (σ title 14 units above its axis, jω title 13 units right of its axis), the time axis's tick labels and title 4 units lower; the s-plane's tick labels, pole labels and "×2" marks are placed, by measuring the drawn text, at the first of a few spots that clears every other label, cross and axis (on the page they could land on a pole or on each other).
- **Plots.** The lab's value axis keeps room on the impulse's side of 0 for its arrow; in the opening and slide 3 the time-axis tick labels and their "t, s" titles sit 4 units lower so the last tick label clears the axis arrowhead; slide 5's "slide 2" curve label sits 5 units lower, clear of the curve.
- **One equation per line.** Slide 5's side row "C26’s current, back" puts i = −(10⁴/31,225)e^{−5000t} sin 31,225t and ≈ −0.320e^{−5000t} sin 31,225t A on two lines (one equation per line; on one line it spilled out of its panel at 125 % and at phone width).
- **Inline styles** the page set are classes (the build allows no inline styles).

## Running circuit

| Quantity | Value |
|---|---|
| opening | C25's RC: 12 V, 2 kΩ, 100 µF, v_C(0⁻) = 4 V; V(s) = (4s + 60)/(s(s + 5)) V·s |
| slide 2 | F(s) = 10s/((s + 1)(s + 2)(s + 3)) |
| slide 3 | F(s) = (s³ + 2s + 6)/(s(s + 1)²(s + 3)) |
| slide 4 | F(s) = 60/((s + 1)(s² + 4s + 13)) |
| slide 5 | C26's series RLC: 10 Ω, 1 mH, 1 µF, V0 = 10 V, I0 = 0 |
| lab start | slide 2's F(s) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `D(s) = (s + 1)(s + 2)(s + 3)` | opening: factored | polynomial product |
| `+ 5s + 6: Δ = 25 − 24 = 1 &gt; 0` | slide 1: simple | b² − 4c |
| `= (s + 2)(s + 3): poles −2, −3` | slide 1: roots | quadratic formula |
| `+ 4s + 4: Δ = 16 − 16 = 0` | slide 1: repeated | b² − 4c |
| `+ 4s + 13: Δ = 16 − 52 = −36` | slide 1: complex | b² − 4c |
| `= −5` | slide 2: A | linear solve |
| `= 20` | slide 2: B | linear solve |
| `= −15` | slide 2: C | linear solve |
| `−5 + 20 − 15 = 0 ✓` | slide 2: check | sum |
| `= −1.5` | slide 3: B | linear solve |
| `= −3.25` | slide 3: C | linear solve |
| `= 2.25` | slide 3: D | linear solve |
| `A = 2, B = −1.5, C = −3.25, D = 2.25` | slide 3: all four | linear solve |
| `: A + B = 0, so B = −6` | slide 4: B | linear solve |
| `: 13A + C = 60, so C = −18` | slide 4: C | linear solve |
| `: 4A + B + C = 24 − 6 − 18 = 0 ✓` | slide 4: check | sum |
| `= 2.09 s), so f(t)` | slide 4: one swing | 2π/β |
| `) = −5 + 20 + 15 = 30 ≠ 0 ✗` | slide 5: slip | sum |
| `2 − 3.25 + 2.25 = 1, 6 − 6 = 0 ✓` | slide 5: initial values | limits |
| `= 975 × 10` | slide 5: ω_d² | 1/LC − α² |
| `sin 31,225t u(t) A ✓` | slide 5: i(t) | inverse of the damped sine |
| `data-ans="4"` | exit 1 | cover-up |
| `data-ans="1.10"` | exit 2 | inverse, numerical |
| `data-ans="2"` | exits 3 and 4 | limits |
| `= −3.33,` | experiment 1 | linear solve |
| `= −6.67; they add to 0 because N(s) has no s` | experiment 1 | linear solve |
| `: the 1 is δ(t). The proper part gives −0.5, 8 and −13.5, so f(t) = δ(t) + [−0.5e` | experiment 3 | division and linear solve |
| `At α = 2: A = 6, cos part −6, sin part −2, as slide 4.` | experiment 4 | linear solve |

## v1.0.0 (26 Dec 2026)
First release, to match the page "C28 Inverse Laplace by Partial Fractions" slide mockups (178,442 bytes, SHA-256 815c74cb…b33f5ad). Departures as listed above.

## v1.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. One line, once in the lecture: "We use one-sided functions, because we look at what happens after t = 0." Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v1.0.0.

## v1.1.1 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Slide 2, stage 6: the graph label reads "[−5e⁻ᵗ + 20e⁻²ᵗ − 15e⁻³ᵗ] u(t)" (Doug's u(t) ruling, Queue 2026-12-31_Doug_ruling_u-of-t.md). Captions on screen show the written symbols (below). Captions on screen (Doug, 31 Dec 2026, "Yes, both"): each stage's caption shows the written symbols the slides use (for example I(s), i(t), I₁, V_Th, v_C(0⁻), dv_C/dt, θ_v, ω_d, jω, KVL, RC), never their spoken spellings ("capital eye of s", "eye of t", "eye one", "V sub T h", "v sub C at zero minus", "theta sub v", "K V L"). The clips keep their spoken words: notes.json "spoken" holds them, as C32 does. Everything else in this spec is unchanged from v1.1.0.

## v1.1.6 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.1.1.
