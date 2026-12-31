# C29 · Circuit Elements in the s-Domain: slide spec v1.1.6 (repo copy for lecture_check)

**Design standard:** the page "C29 Circuit Elements in the s-Domain" slide mockups, reviewed by the readers for demo release in Week 14. Scratch copy C29_Circuit_Elements_in_the_s_Domain_v1.0.0_mockups.html: 172,855 bytes, SHA-256 495d5fea944196b5406b6403d01f52591656fc39edb37ca3e9ad760a6927bf25.

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules or the build's binding checks say otherwise (listed under Departures).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the exit ticket's "Answers (mockup only)" panel and the web-font link (the shell embeds its fonts).

**Version:** v1.0.0 is the first release of C29; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation" (the Claude Doc master): every slide builds its result stage by stage, the figure and the side panel in step with the narration.

**Briefing:** the parent session's build brief for Week 14 C29 and C30 v1.0.0 (26 Dec 2026), with the principal's lecture rules:
- every current is drawn with its direction and stated with its sign (passive sign convention: I(s) enters the + terminal);
- ℧, never S, for admittance;
- voltage blue, current red, results orange, with legends;
- the model stated: linear, time-invariant, transform from 0⁻;
- narration by en-GB-LibbyNeural, with symbols written as spoken ("V sub C of s", "capital eye of s", "e to the minus s t");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C29_SElements/`, built file `Circuit_Lectures/Week_14/C29_Circuit_Elements_in_the_s_Domain_v1.0.0.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 14/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Circuit Elements in the s-Domain", "ECE 2003 Circuit Analysis · Week 14 · C29" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** a capacitor holds 1.8 V; at t = 0 a 2 V source is switched onto it through 5 Ω. Charge or discharge, which way, where does it end? The answer: it charges from 1.8 V to 2 V; i(0⁺) = 0.2/5 = 0.04 A clockwise, τ = RC = 2.5 s.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage (some leave again at their data-to stage), and the current row is ringed. No charge dots (none on the page).

1. **Opening, Why a circuit's differential equation becomes algebra** (4 stages): the question (2 V, 5 Ω, 0.5 F holding 1.8 V); in time, KVL 5i + v_C = 2 with i = 0.5 dv_C/dt gives 2.5 dv_C/dt + v_C = 2; in s, 2.5[sV_C(s) − 1.8] + V_C(s) = 2/s, so V_C(s) = (4.5s + 2)/(s(2.5s + 1)), the initial condition coming in by itself; the plan (slides 1 to 6).
2. **Slide 1, The derivative property, and why 0⁻** (5 stages): the transform from 0⁻ (C27); integration by parts; ℒ{df/dt} = sF(s) − f(0⁻); why 0⁻: f = 3e^{−2t} for t > 0 jumps by 3, from 0⁻ sF(s) − 0 = 3s/(s + 2) = 3 − 6/(s + 2) keeps 3δ(t), from 0⁺ −6/(s + 2) loses it; in circuits the stored values v_C(0⁻) and i_L(0⁻) are what we know, and the second derivative (C26).
3. **Slide 2, The capacitor in s (and the resistor's one line)** (5 stages): R: V(s) = RI(s); C's law transformed, I(s) = sCV(s) − Cv(0⁻), the parallel model (1/(sC) with a current source Cv(0⁻) towards +); the series model V(s) = I(s)/(sC) + v(0⁻)/s (source + towards +); directions, I(s) entering +; one source transformation (C14) apart.
4. **Slide 3, The inductor in s** (5 stages): L's law transformed, V(s) = sLI(s) − Li(0⁻), the series model (sL with a source Li(0⁻), + towards −); the parallel model I(s) = V(s)/(sL) + i(0⁻)/s; directions; one source transformation apart.
5. **Slide 4, Impedance and admittance in s** (5 stages): V = ZI; Z(s): R, sL, 1/(sC) in Ω; Y(s): 1/R, 1/(sL), sC in ℧; s = jω gives C6's impedances (2 H at 5 rad/s: j10 Ω; 0.01 F at 5 rad/s: −j20 Ω); combining as in C8 and C9 (slide 6's 5 Ω with 0.5 F: Z = 5 + 2/s = (5s + 2)/s Ω).
6. **Slide 5, Initial- and final-value theorems** (5 stages): f(0⁺) = lim sF(s), s → ∞; f(∞) = lim sF(s), s → 0, only with every pole of sF(s) in the left half-plane; it works on the opening's V_C(s): 4.5/2.5 = 1.8 V and 2/1 = 2 V, pole −0.4 s⁻¹; it fails for cos 2t (poles ±j2; the initial value 1 is right) and for e^{t} (pole +1).
7. **Slide 6, Worked check: the RC circuit in s** (6 stages): the circuit; drawn in s (2/s, 5 Ω, 2/s Ω in series with 1.8/s); KVL, I(s)(5 + 2/s) = 0.2/s, I(s) = 0.2/(5s + 2) = 0.04/(s + 0.4); V_C(s) = (2/s)I(s) + 1.8/s = 2/s − 0.2/(s + 0.4); the check by slide 5 (1.8 V, 2 V); in time v_C = 2 − 0.2e^{−0.4t} V, i = 0.04e^{−0.4t} A clockwise, C dv_C/dt = 0.5 × 0.08e^{−0.4t} = i. The voltage and current plots are drawn to scale.
8. **Summary and exit ticket** (no player): "What we determined", ten points; key equations one per row (eight rows); "Previous: C28 Inverse Laplace by Partial Fractions (Week 13)" (../Week_13/C28_Inverse_Laplace_by_Partial_Fractions_v1.0.0.html); "Next: C30 s-Domain Circuit Analysis (Week 14)" (C30_s_Domain_Circuit_Analysis_v1.0.0.html). Exit ticket, four numeric answers, each naming the slide to revisit: Cv(0⁻) for 0.2 F at 5 V (1); Li(0⁻) for 4 H at 2 A (8); the final value of (4s + 18)/(s(s + 3)) (6); slide 6's circuit with 6 V, 2 Ω, 1 F and 2 V at t = 2 s (4.53 V).
9. **Lab, Element-model lab: build the s-domain model, then solve the RC circuit:** part 1, the capacitor or the inductor, series or parallel model, C or L 0.1 to 5 in 0.1 steps and its initial condition −5 to 5 in 0.1 steps (start 0.5 F, 1.8 V), the model drawn with its source value; part 2, slide 6's circuit, V_s 0 to 10 V in 0.5 V steps, R 1 to 20 Ω in 0.5 Ω steps, C 0.1 to 2 F in 0.1 F steps, v_C(0⁻) −5 to 10 V in 0.1 V steps (start 2 V, 5 Ω, 0.5 F, 1.8 V), with readouts, a plot over five time constants (held between 1 s and 25 s), live equations Z(s), the model, V_C(s), v_C(t) and i(t), and plain-words warnings.
10. **Four experiments to hand in:** name, section and date; One model, two drawings; No transient; Discharging; Read τ off the plot; saved in the browser (key `ece2003-C29-worksheet`); Export writes C29_worksheet.txt.

**Narration:** the page's per-stage notes word for word (three changed, below), read by en-GB-LibbyNeural, one clip per stage (35 clips).

Spoken-only forms (meta.json "respell", then render_clips.py's shared rules), all case-sensitive:
- the lone letters s, t, d and j are read "ess", "tee", "dee" and "jay" ("e to the minus ess tee", "dee f by dee tee", "minus jay 20 ohms");
- "e to the" is read "ee to the";
- "mho(s)" is read "moh(s)";
- shared: "voltage(s)" is read "voltidge(s)".

## Departures from the page (the principal's rules, the build's checks, or a picture that would mislead)

- **"Textbook" and the book's authors.** lecture_check bans them. The model text's "(the course textbook’s definition, C27)" reads "(the definition C27 uses)" and its ", as the textbook does" is dropped; slide 1's side-panel row "(Alexander &amp; Sadiku, Table 15.1)" reads "(C27's table)"; slide 2's units row drops ", as the textbook does". Notes: s2_3 "This is the property in the textbook's table, Alexander and Sadiku, Table 15.1." reads "This is the property in C27's table."; s3_2 "…without units, as the textbook does." reads "…without units."; s5_1 "the mho is the siemens of the textbook, and…" reads "the mho is the siemens, and…".
- **Axis labels.** The x-axis tick labels of slide 1's plot, slide 6's two plots and the lab plot move 4 units down (with slide 6's and the lab's axis titles and the lab's axis note; the lab figure grows 4 units, 532), so the last tick label ("2.5", "12.5") clears the axis arrowhead, as C22; slide 5's σ (s⁻¹) label moves 6 units up, clear of its arrowhead; the opening's dashed separator moves 3 units up (277), clear of "do it once per element instead:".
- **Lab axis range and ticks.** The voltage axis takes the smallest nice step whose four steps cover the curve; the page's range could leave the curve above the axis top (for example V_s = 0 with v_C(0⁻) = 1.8 V). Its tick labels carry the decimals their step needs; the page's three significant figures printed 9.98, 9.99, 10, 10, 10 when V_s = v_C(0⁻) = 10 V.
- **Exit ticket.** Marks as the shell's convention: " ✓", " ✗ enter a number", " ✗ try again (slide N)", and "N of 4 right."; the page's tolerance kept (2 %, or 0.011 near zero).
- **Narration.** Recorded clips in place of the browser voice (no voice picker or "Hear:" button).
- **Lab.** Readouts are output elements with spoken values ("2 volts", "5 ohms").
- **Worksheet.** Export writes a file (C29_worksheet.txt); stored answers are checked before they fill a box, and a refused store says why.
- **One equation per line.** Not applied beyond the page: the page already sets one equation per line in its figures; its side-panel rows and live lines that chain equal values (a = b = c) are kept as one line, as C22.
- **Inline styles:** the page set none; none are added.

## Running circuit

| Quantity | Value |
|---|---|
| predict, opening, slides 5 and 6, lab part 2 | 2 V switched at t = 0 through 5 Ω onto 0.5 F holding 1.8 V |
| slide 1 | f(t) = 3e^{−2t}u(t) |
| slide 4 | 2 H and 0.01 F at 5 rad/s; 5 Ω with 0.5 F in series |
| slide 5 (fails) | cos 2t and e^{t} |
| lab part 1 | 0.5 F holding 1.8 V |
| exit 4 | 6 V, 2 Ω, 1 F holding 2 V, at t = 2 s |

## Key numbers
| Value in file | Meaning | Recomputed (ic_c29.py, for tests/independent_check.py) |
|---|---|---|
| `= 0.04 A, clockwise` | predict: i(0⁺) = (2 − 1.8)/5 | time-stepped RC circuit |
| `τ = RC = 2.5 s` | predict: time constant | fit of the time-stepped curve |
| `τ = RC = 5 × 0.5 = 2.5 s` | slide 6: time constant | given |
| `2.5[sV` | opening: RC dv_C/dt transformed | numeric Laplace integral |
| `4.5s + 2` | opening, slide 5: numerator of V_C(s) | numeric Laplace integral of v_C(t) |
| `s(2.5s + 1)` | opening: denominator of V_C(s) | numeric Laplace integral |
| `f(0⁺) = 3 (the dot)` | slide 1: the jump | given |
| `3δ(t)` | slide 1: the impulse kept from 0⁻ | numeric integral of df/dt e^{−st} |
| `2 H at 5 rad/s: j10 Ω` | slide 4: jωL | complex arithmetic |
| `0.01 F at 5 rad/s: −j20 Ω` | slide 4: 1/(jωC) | complex arithmetic |
| `5s + 2` | slide 4: Z = 5 + 2/s | complex arithmetic at test s |
| `= 1.8 V ✓` | slide 5: initial value, 4.5/2.5 | sF(s) at large s |
| `= 2 V ✓` | slide 5: final value, 2/1 | sF(s) at small s |
| `pole −0.4 s` | slide 5: pole of sV_C(s) | root of 2.5s + 1 |
| `poles ±j2: the theorem fails` | slide 5: cos 2t | roots of s² + 4 |
| `pole +1: the theorem fails` | slide 5: e^{t} | root of s − 1 |
| `s + 0.4` | slide 6: I(s) = 0.04/(s + 0.4) | KVL in s at test s |
| `s(s + 0.4)` | slide 6: 0.08/(s(s + 0.4)) | KVL in s at test s |
| `(t) = [2 − 0.2e` | slide 6: v_C(t) | time-stepped RC circuit |
| `i(t) = 0.04e` | slide 6: i(t) | time-stepped RC circuit |
| `= 0.5 × 0.08e` | slide 6: C dv_C/dt | numeric derivative |
| `) = 2 − 0.2 = 1.8 V` | slide 6: check by slide 5 | time-stepped RC circuit |
| `data-ans="1"` | exit 1: Cv(0⁻) = 0.2 × 5 | product |
| `data-ans="8"` | exit 2: Li(0⁻) = 4 × 2 | product |
| `data-ans="6"` | exit 3: final value of (4s + 18)/(s(s + 3)) | sF(s) at small s |
| `data-ans="4.53"` | exit 4: v_C at 2 s | time-stepped RC circuit |
| `) = 0.9, pointing towards +` | experiment 1: Cv(0⁻) = 0.5 × 1.8 | product and source transformation |
| `= 0 (on slide 6 it is 1.8 − 2 = −0.2)` | experiment 2: transient coefficient | partial fraction at test s |
| `= −0.6 A` | experiment 3: i(0⁺) = (2 − 5)/5 | time-stepped RC circuit |
| `(t) = [2 + 3e` | experiment 3: v_C(t) | time-stepped RC circuit |
| `= 1.93 V` | experiment 4: v_C(τ) | time-stepped RC circuit |
| `τ = 5 s` | experiment 4: R = 10 Ω | fit of the time-stepped curve |

## v1.0.0 (26 Dec 2026)
First release, to match the page "C29 Circuit Elements in the s-Domain" slide mockups (172,855 bytes, SHA-256 495d5fea…27bf25). Departures as listed above.

## v1.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. One line, once in the lecture: "We use one-sided functions, because we look at what happens after t = 0." Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v1.0.0.

## v1.1.1 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Captions on screen (Doug, 31 Dec 2026, "Yes, both"): each stage's caption shows the written symbols the slides use (for example I(s), i(t), I₁, V_Th, v_C(0⁻), dv_C/dt, θ_v, ω_d, jω, KVL, RC), never their spoken spellings ("capital eye of s", "eye of t", "eye one", "V sub T h", "v sub C at zero minus", "theta sub v", "K V L"). The clips keep their spoken words: notes.json "spoken" holds them, as C32 does. Everything else in this spec is unchanged from v1.1.0.

## v1.1.3 (31 Dec 2026): Week 2 order

Doug, 31 Dec 2026: "the week 2 lecture must have impedance first after the phasors and before the resistors, capacitors and inductors". The impedance lecture is C6 again: slide 4, stage 4 (figure label "s = jω: C6's impedances", side panel "s = jω gives C6's impedances", caption and voice "these are the impedances of C6", clip s5_4 re-recorded) and the summary ("s = jω gives C6's phasor impedances") say C6 (they said C7).

## v1.1.6 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.1.3.
