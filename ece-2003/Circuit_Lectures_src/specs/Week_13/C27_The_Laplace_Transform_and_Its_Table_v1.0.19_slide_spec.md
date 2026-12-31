# C27 · The Laplace Transform and Its Table: slide spec v1.0.19 (repo copy for lecture_check)

**Design standard:** the page "C27 The Laplace Transform and Its Table" slide mockups, reviewed by the student readers for demo release in Week 13. Scratch copy C27_The_Laplace_Transform_and_Its_Table_v1.0.0_mockups.html: 200,012 bytes, SHA-256 66418c49f9214a876dc85016d12a7bb9085089f83ca26c174013b2d7db5289b8, 26 Dec 2026.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under "Departures" below). Anything the page does not show follows C22 Maximum Power Transfer v1.0.0 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.0 is the first release of C27; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master). The Interactive Lecture Standard v1.0 (Dropbox) applies throughout. Week 13 series brief: six to seven slides, every slide tied to a circuit (C25's RC circuit and C26's series RLC).

**Briefing:** the parent session's build brief for Week 13 C27 and C28 v1.0.0 (26 Dec 2026), with the principal's lecture rules:
- one equation per line (a chain of equal values, a = b = c, counts as one);
- colours as the page sets them (voltage blue, current red, warnings orange), with keys;
- the model stated: the one-sided transform from 0⁻, every pair for t ≥ 0, units V·s and A·s;
- narration by en-GB-LibbyNeural, with symbols written as spoken ("v sub C", "e to the minus s t", "omega sub d");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C27_Laplace/`, built file `Circuit_Lectures/Week_13/C27_The_Laplace_Transform_and_Its_Table_v1.0.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 13/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "The Laplace Transform and Its Table", "ECE 2003 Circuit Analysis · Week 13 · C27" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed.

1. **Opening, Why circuits need a transform** (4 stages): C25's RC circuit (12 V, 2 kΩ, 100 µF, v_C(0⁻) = 4 V) guessed and fitted; C26's series RLC needed two roots and two constants; the transform turns KVL into algebra, (0.2s + 1)V(s) = 12/s + 0.8, V(s) = (4s + 60)/(s(s + 5)); the road map C27 to C30.
2. **Slide 1, The definition, and what s means** (5 stages): F(s) = ∫ from 0⁻ to ∞ of f(t)e^{−st} dt; C25's v_C at s = 2 is one number, an area, V(2) = 4.86 V·s; s = σ + jω, V(s) in V·s; why 0⁻; every pair holds for t ≥ 0.
3. **Slide 2, Three transforms from the definition** (4 stages): u(t) ↔ 1/s; e^{−at} ↔ 1/(s + a); δ(t) ↔ 1; poles and zeros.
4. **Slide 3, The table of pairs a circuit student needs** (5 stages): δ, u, t, e^{−at}, t e^{−at}, sin, cos, damped sine and cosine, each with its poles and the circuit that gives it; the poles read the shape.
5. **Slide 4, Linearity, frequency shift and time shift** (4 stages): 4 V then 2 V/s, (2t + 4) V; e^{−2t} sin 4t ↔ 4/((s + 2)² + 16); the switched source 3 V, −2 V, 0 as three delayed steps; (t − 1)u(t − 1) against t·u(t − 1).
6. **Slide 5, Derivatives, integrals, and the start and end** (5 stages): df/dt ↔ sF(s) − f(0⁻) by parts; ∫ ↔ F(s)/s; the initial value theorem (C25: 4 V); the final value theorem (12 V); the trap, sin 3t with poles ±j3.
7. **Slide 6, A circuit response, transformed** (5 stages): C26's series RLC (10 Ω, 1 mH, 1 µF, V0 = 10 V, I0 = 0), i(t) = −0.320e^{−5000t} sin 31,225t A; the damped-sine pair, a = α, ω = ω_d; I(s) = −10⁴/(s² + 10⁴s + 975 × 10⁶ + 25 × 10⁶); the bottom is C26's characteristic polynomial, poles −5000 ± j31,225; checks by both theorems and the slope −10⁴ A/s.
8. **Summary and exit ticket** (no player): "What we determined", nine points; key equations; "Previous: C26 Second-Order RLC Circuits (Week 12)" (../Week_12/C26_Second_Order_RLC_Circuits_v1.0.0.html); "Next: C28 Inverse Laplace by Partial Fractions" (C28_Inverse_Laplace_by_Partial_Fractions_v1.0.0.html); four questions with Check, 2 % tolerance (0.12 s; 20; 6.32 V·s; 2 V), each wrong answer naming its slide.
9. **Lab, Transform lab: pick a circuit waveform, see V(s) and its poles:** nine waveforms, A from −10 to 10 in 0.5 steps, a from −1 to 6 Np/s in 0.1 steps, ω from 0.5 to 10 rad/s in 0.5 steps (start A e^{−at}, 5 V, a = 2); v(t) over 0 to 6 s to scale, the s-plane with poles × and zeros ○, live lines, the theorems' values and plain-words warnings (a pole in the right half-plane or on the jω axis: no final value).
10. **Four experiments to hand in:** name, section and date; a pole and its decay; the damped sine's poles; the final value trap; the critically damped peak; saved in the browser (key `ece2003-C27-worksheet`); Export writes C27_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural, one clip per stage (32 clips, 17 min 11 s in all, 114 to 182 words a minute).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules):
- "e to the" is read "ee to the"; "nepers" is read "naypers";
- the letter a, where it stands alone as a symbol, is read "ay" ("the minus ay tee", "s plus ay", "at rate ay", "with ay equal", "for complex ay"; case-sensitive rules, as C22), and "the s t" is read "the ess tee";
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **Mockup-only parts** left out, as above.
- **Recorded clips** in place of the browser's voice, one per stage.
- **Shell.** The shell's header, player and theme (the badge shows the version; the Model button reports whether it is open).
- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)" in place of the page's " enter a number" and " ✗ see slide N".
- **Worksheet.** Export writes a file (C27_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **Lab readouts** are output elements with spoken values.
- **Greyed-out lab sliders** keep their label and value in the grey text colour and fade only the slider: the page faded the whole label to 55 % (3.99:1), below the 4.5:1 lecture_check requires.
- **Fractions after "↔".** Every figure fraction that follows a "↔" (fifteen, on slides 2 to 6) moves right, with what follows it on its line, so the arrowhead ends 5 units before the fraction bar; on the page the bar began 5 units inside the arrowhead in the shell's font.
- **Lab layout.** The lab's time plot starts 8 units further right (its frame 78 to 630) so a six-character tick label such as "−25000" fits inside the figure; the impulse arrow stops 14 units inside the frame and its label sits on the value-axis title row, clear of the curve; the s-plane's axis titles sit clear of the axis arrowheads (σ title 14 units above its axis, jω title 13 units right of its axis), the time axis's tick labels and title 4 units lower; the s-plane's tick labels, pole labels and "×2" marks are placed, by measuring the drawn text, at the first of a few spots that clears every other label, cross and axis (on the page they could land on a pole or on each other).
- **Plots.** On slides 1, 4 and 5 the time-axis tick labels and their "t, s" titles sit 4 units lower so the last tick label clears the axis arrowhead.
- **Inline styles** the page set are classes (the build allows no inline styles).

## Running circuit

| Quantity | Value |
|---|---|
| opening, slides 1, 5 | C25's RC: 12 V, 2 kΩ, 100 µF, v_C(0⁻) = 4 V, τ = 0.2 s |
| slide 4 | 4 V then 2 V/s; 3 V for 1 s, −2 V for 1 s, then 0 |
| slide 6 | C26's series RLC: 10 Ω, 1 mH, 1 µF, V0 = 10 V, I0 = 0 |
| lab start | 5e^{−2t} V |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `RC = 2 kΩ × 100 µF = 0.2 s` | opening: τ | product |
| `0.2sV(s) − 0.8 + V(s) =` | opening: KVL transformed | derivative rule |
| `= 4.86 V·s` | slide 1: V(2) | numerical integral |
| `area = V(2) = 4.86 V·s` | slide 1: the area | numerical integral |
| `(a = 2 drawn)` | slide 2: e^{−at} | numerical integral |
| `= 2t + 4 V` | slide 4: linearity | numerical integral |
| `= 3u(t) − 5u(t − 1) + 2u(t − 2) V` | slide 4: steps | waveform rebuilt |
| `but t·u(t − 1) = (t − 1)u(t − 1) + u(t − 1)` | slide 4: time shift | numerical integral |
| `(0⁺) = 4 V` | slide 5: initial value | limit of sV(s) |
| `(∞) = 12 V` | slide 5: final value | limit of sV(s) |
| `sV(s) → 12 − 0 = 12 V ✓` | slide 5: final value | limit |
| `α = 5000 Np/s, ω` | slide 6: α | R/2L |
| `= 31,225 rad/s` | slide 6: ω_d | √(1/LC − α²) |
| `≈ −0.320 A` | slide 6: the constant | −V0/(Lω_d) |
| `= 975 × 10` | slide 6: ω_d² | 1/LC − α² |
| `sI(s) = 0 ✓` | slide 6: theorems | limits |
| `data-ans="0.12"` | exit 1 (s) | numerical integral of cos 4t at s = 3 |
| `data-ans="20"` | exit 2 | partial fractions |
| `data-ans="6.32"` | exit 3 (V·s) | numerical integral |
| `data-ans="2"` | exit 4 (V) | final value |
| `= 1 s. At a = 4 the pole is at −4 and it takes 0.25 s.` | experiment 1 | e^{−1} crossing |
| `= 1.57 s.` | experiment 2: one swing | 2π/ω |
| `= 0.5 s; the peak is` | experiment 4: peak time | derivative zero |
| `= 1.84 V.` | experiment 4: peak | 10 × 0.5 × e^{−1} |

## v1.0.0 (26 Dec 2026)
First release, to match the page "C27 The Laplace Transform and Its Table" slide mockups (200,012 bytes, SHA-256 66418c49…5289b8). Departures as listed above.

## v1.0.14 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Captions on screen (Doug, 31 Dec 2026, "Yes, both"): each stage's caption shows the written symbols the slides use (for example I(s), i(t), I₁, V_Th, v_C(0⁻), dv_C/dt, θ_v, ω_d, jω, KVL, RC), never their spoken spellings ("capital eye of s", "eye of t", "eye one", "V sub T h", "v sub C at zero minus", "theta sub v", "K V L"). The clips keep their spoken words: notes.json "spoken" holds them, as C32 does. Everything else in this spec is unchanged from v1.0.0.

## v1.0.19 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.0.14.
