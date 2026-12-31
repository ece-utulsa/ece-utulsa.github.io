# C21 · Effective Values and Complex Power: slide spec v1.0.20 (repo copy for lecture_check)

**Design standard:** the page "C21 Effective Values and Complex Power" slide mockups (claude.ai artifact 091e1e32-234d-42d2-bdac-2c0a2cd10bb0), reviewed by two student readers and two second looks with every finding fixed. Scratch copy C21_Effective_Values_and_Complex_Power_v1.0.7_mockups.html: 195,120 bytes, SHA-256 86d9f3ec2bd1eb68a9edfe0e564b9967fb2df4a13b892afd4a5687414e4fd3e1, 25 Dec 2026. Released as a Week 10 demo under Doug's ruling of 25 Dec 2026 (finished lectures may go on the index as demo releases once the student readers have checked them).

The page's layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs, except where the principal's lecture rules say otherwise (listed under "Departures" below). Anything the page does not show follows C17 Node-Voltage Analysis v1.0.1 (shell v05, core v2, header, player, exit ticket, worksheet, theme).

Mockup-only parts are left out: the review note, the "Your call" bars, the voice picker, the "Hear:" button, the browser speech code, the web-font link (the shell embeds its fonts) and the exit ticket's "Answers (mockup only: for your review)" block.

**Version:** v1.0.1 is the first release of C21; there is no earlier version.

**Lecture standard:** "ECE 2003 lecture standard: staged derivation", as C17 cites it. The Interactive Lecture Standard v1.0 (Dropbox) applies throughout. AC power notation as C23 Power Factor and Its Correction and C24 Maximum Power Transfer in AC Circuits (Week 11) assume it: P in W, Q in VAR, |S| and S in VA, S = V I* with rms phasors, Q > 0 for an inductive load, the power triangle.

**Briefing:** the parent session's build briefing for Week 10 C21 v1.0.1 (25 Dec 2026), with the principal's lecture rules:
- one equation per line; time runs left to right;
- the phase stated for every current (every phasor current with its angle; i(t) with its phase);
- ℧ for admittance, spoken "mhos", never S or siemens;
- voltage blue, current red, power green, with legends;
- peak or rms labelled on every value;
- the model stated: linear, sinusoidal steady state at one frequency;
- narration writes symbols as spoken ("V sub rms", "eye one", "times", "star" or "conjugate");
- light theme first, dark as an option; readable at 1366×768 and 125 %.

Source folder `C21_ComplexPower/`, built file `Circuit_Lectures/Week_10/C21_Effective_Values_and_Complex_Power_v1.0.7.html`.

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 10/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

**Header:** "Effective Values and Complex Power", "ECE 2003 Circuit Analysis · Week 10 · C21" and the version badge; buttons for Model and assumptions and Dark view. Section links follow.

**"Before you start: predict":** a heater on 120 V DC, then on the 120 V AC outlet: which heats more? The answer: the same; 120 V is the outlet's rms value; 14.4 Ω takes 1000 W from either; the outlet peaks at 169.7 V.

**Every player has:**
- ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N" and Voice on;
- "Watch:" chips, one per stage, each of which plays its stage;
- a narration box.

Figure parts and side-panel rows appear at their stage, and the current row is ringed. No charge dots (none on the page).

1. **Opening, Why "120 V" is an rms number** (4 stages): the outlet (120 V, 60 Hz, ±169.7 V peak, average 0); Joule 1841 (heat goes as i²R); equal heating (the effective, or rms, value; 14.4 Ω takes 1000 W from 120 V rms or 120 V DC); this lecture. Cards left to right.
2. **Slide 1, Instantaneous power: a constant and a double-frequency swing** (5 stages): 16 + j12 Ω at 1000 rad/s on 100 V rms: |Z| = 20 Ω, ∠Z = 36.87°, v(t) = 141.4 cos(1000t) V, i(t) = 7.071 cos(1000t − 36.87°) A (peak values); p = vi (passive sign convention); the product-to-sum split; p(t) = 400 + 500 cos(2000t − 36.87°) W, from −100 W to 900 W; p < 0 for arccos(0.8)/π = 20.5 % of each cycle.
3. **Slide 2, The effective (rms) value: equal heating** (5 stages): a heater on DC and on AC; V_rms = √((1/T)∫v² dt); a sinusoid V_rms = V_m/√2 (the outlet 169.7/√2 = 120 V, 377 rad/s); a 12 V sawtooth, mean square 48 V², 6.928 V rms (not its average 6 V, not 12/√2 = 8.485 V), its power in 4 Ω peaking at 36 W; power in a resistor (12 W; 1000 W; a ±12 V square wave 12 V; a 6 V pulse on for T/4, 3 V).
4. **Slide 3, Average power, and the special cases R, L and C** (5 stages): P = ½V_mI_m cos(θ_v − θ_i) and its curve against the angle for |Z| = 20 Ω; in rms values 100 × 5 × cos 36.87° = 400 W = 25 × 16; a 20 Ω resistor 500 W (p from 0 to 1000 W); an inductor (20 mH, j20 Ω) and a capacitor (50 µF, −j20 Ω), P = 0.
5. **Slide 4, Complex power: S = P + jQ, and the power triangle** (6 stages): rms phasors V = 100∠0° V, I = 5∠−36.87° A, I* = 5∠36.87° A; S = V I* = 500∠36.87° VA (without the conjugate, the wrong sign); P = 400 W, Q = 300 VAR, p(t) = P(1 + cos 2ωt) + Q sin 2ωt; |S| = 500 VA, the power triangle, the units; the sign of Q (16 − j12 Ω gives −300 VAR, the triangle mirrored); S = I²Z = V²/Z*.
6. **Slide 5, Conservation of complex power: a worked RLC circuit** (6 stages): 100∠0° V rms at 1000 rad/s, R₁ = 8 Ω, L = 16 mH, then C = 50 µF parallel R₂ = 10 Ω; Y₂ = 0.1 + j0.05 ℧, Z₂ = 8 − j4 Ω, Z = 16 + j12 Ω, I₁ = 5∠−36.87° A; V₂ = 44.72∠−63.43° V, I₂ = 4.472∠−63.43° A, I₃ = 2.236∠26.57° A; each element's S (200, j400, 200, −j100 VA); the source delivers S = V_s I₁* = 400 + j300 VA (stated as delivered, Doug's rule of 25 Dec 2026; the passive sign convention's −(400 + j300) VA absorbed is shown once, in the side row); the balance, complex power delivered = complex power absorbed: 400 + j300 = ΣS of R₁, L, R₂, C (Tellegen's theorem), with bars to scale; Σ|S| = 900 VA against the source's 500 VA.
7. **Summary and exit ticket** (no player): "What we determined", ten points; key equations one per row (nine rows); "Previous: C20 Op-Amp Circuits" (../Week_08/C20_Op_Amp_Circuits_v1.0.7.html); "Next: C22 Maximum Power Transfer (Week 10)" linked (C22_Maximum_Power_Transfer_v1.0.7.html); Week 11 names C23 and C24; four questions with Check, 2 % tolerance (7.071 V; 50 W; −1152 VAR; −250 VAR), each wrong answer naming its slide.
8. **Lab, Complex-power lab: a series RLC load:** R 1–50 Ω in 1 Ω steps, L 0–100 mH in 1 mH steps, C 10–500 µF in 10 µF steps, ω 100–3000 rad/s in 10 rad/s steps, V_rms 0–150 V in 5 V steps (start 25 Ω, 50 mH, 100 µF, 1000 rad/s, 100 V rms); the live Z, |Z|, I with its angle, S, P, Q, |S| and pf; a power triangle to scale; six live lines (X, S_R, S_L, S_C, their sum, V I* from the phasors), one equation per line; warnings in words for 0 V and for a net Q within 2 % of |S|.
9. **Four experiments to hand in:** name, section and date; Net Q = 0; Is |S| conserved?; Double ω; Your turn; saved in the browser (key `ece2003-C21-worksheet`); Export writes C21_worksheet.txt.

**Narration:** the page's per-stage notes word for word, read by en-GB-LibbyNeural, one clip per stage (31 clips).

Spoken-only forms (meta.json "respell", as C23 and C24 do, then render_clips.py's shared rules):
- "rms" is read "R M S"; "vars" "varz" (VAR is written "volt-amperes reactive, or vars" in the notes; VA "volt-amperes"); "mhos" "mohs" (℧ is written "mhos");
- j before a number or Q, and "plus j", "minus j", "times j", "over j", is read "jay"; "10 000" is read "ten thousand";
- shared: "voltage(s)" is read "voltidge(s)"; current symbols are written "eye one", "eye sub m" in the notes.

## Departures from the page (the principal's rules, or a picture that would mislead)

- **One equation per line.** The experiments' answers break at each equation (the page ran them as sentences). The lab's "Z = …, |Z| = …" readout becomes two lines, and its warning takes two lines so it stays left of the separator; the lab figure grows from 384 to 430 units to fit.
- **Model text.** A second paragraph adds the lab's ranges and its two warnings.
- **Labels off lines (no label on an arrow, a curve or an arrowhead).** The build's figure audit found labels touching lines on the page, so they moved; the drawings themselves did not change:
  - the tick labels left of every vertical axis on slides 1 to 3 moved 6 units left, clear of the axis arrowheads;
  - slide 1's "p (W)" moved up, off the p(t) curve;
  - slide 2's "120 V rms" moved between two peaks of v(t), and "6.928 V rms" (now 14 px) moved to the left end of its dashed line, off the sawtooth;
  - slide 3's "R: 500 W" and "L: 0" moved up, off the curve and the arrowhead, and "P = 500 W" and "P = 0" moved above their p(t) plots;
  - slide 4's "V = 100∠0° V rms" moved up and right, off the phasor and the I* arrow; "real: P" moved below its axis; "P = 400 W" moved below the base of the triangle (the base both triangles share); "36.87°" moved inside the angle, off the S side.
- **The lab's Q label** sits beside the Q side when there is room (as on the page); when the triangle is flat it moves above or below the base, and when the triangle is too wide it ends at the right end of the base, on the side away from the triangle. On the page it sat on the base when Q was near 0.
- **Legends.** The opening and slide 2 legends add "current": both figures use red for a current (the opening's i² arrows, slide 2's I_rms line).
- **Slide 5's R₂ bar** is a solid darker green (light #04461c, dark #16a843), not the same green at 75 % opacity: its white label measured 3.71:1 against the 4.5:1 rule.
- **A zero current has no angle.** At 0 V the lab reads "I = 0 A rms" and "× 0 (I*)"; the page printed the load's angle on a zero current ("0∠−57.99°").
- **Signed zero.** A part of a complex number or an angle that prints as 0 takes a plus sign ("25.00 + j0 Ω", "∠+0°"); the page could print "− j0".
- **Links.** "Previous" links to C20 Op-Amp Circuits v1.0.1 in the Week 8 folder; "Next" links to C22 Maximum Power Transfer v1.0.1 in the same Week 10 folder and reads "C22 Maximum Power Transfer (Week 10)" (the page: "C22 Maximum Power Transfer (DC), also in Week 10"), as the briefing gives it.
- **Lab readouts** are output elements with spoken values ("25 ohms", "100 volts rms").
- **Inline styles** the page set are classes (the build allows no inline styles).
- **Left out with the mockup-only parts:** the exit ticket's "Answers (mockup only: for your review)" block.
- **Kept as the page has them (flagged):** substitution chains such as "|Z| = √(16² + 12²) = 20 Ω" count as one equation (the page's own check); side-panel and summary prose keep the page's sentences.

## Running circuit

| Quantity | Value |
|---|---|
| opening, predict | 120 V rms (169.7 V peak) at 60 Hz, 14.4 Ω |
| slides 1 to 4 | 16 + j12 Ω at 1000 rad/s on 100 V rms |
| slide 2 | 12 V sawtooth, 4 Ω; ±12 V square wave; 6 V pulse on for T/4 |
| slide 3 | 20 Ω, 20 mH, 50 µF at 1000 rad/s on 100 V rms |
| slide 5 | 100∠0° V rms, 1000 rad/s, R₁ = 8 Ω, L = 16 mH, C = 50 µF parallel R₂ = 10 Ω |
| lab | 25 Ω, 50 mH, 100 µF, 1000 rad/s, 100 V rms (start) |

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `169.7` | outlet peak (V) | 120√2; rms of 169.7 cos 377t by numerical integral |
| `1000 W` | heater on 120 V rms or DC | mean of v²/R by numerical integral |
| `√(16² + 12²) = 20 Ω` | slide 1: magnitude of Z | complex abs |
| `7.071 A peak` | slide 1: I_m | V_m over the magnitude of Z |
| `p(t) = 400` | slide 1: constant part (W) | mean of v·i by numerical integral |
| `+ 500 cos(2000t − 36.87°) W` | slide 1: swing amplitude | (max − min)/2 of sampled v·i |
| `from −100 W to 900 W` | slide 1: p range | sampled v·i |
| `= 0.6435/π = 20.5 %` | slide 1: share of the cycle with p < 0 | sampled fraction, arccos(0.8)/π |
| `= (144/T³)(T³/3) = 48 V²` | slide 2: sawtooth mean square | numerical integral |
| `= 6.928 V` | slide 2: sawtooth rms | numerical integral |
| `not 12/√2 = 8.485 V` | slide 2: the wrong answer | 12/√2 |
| `= 48/4 = 12 W` | slide 2: sawtooth in 4 Ω | mean of v²/R by numerical integral |
| `= √9 = 3 V` | slide 2: the pulse rms | numerical integral |
| `P = 100 × 5 × cos 36.87° = 400 W` | slide 3: average power | mean of v·i |
| `25 × 16 = 400 W` | slide 3: I²R | complex current |
| `= 500 W` | slide 3: the 20 Ω resistor | mean of v·i |
| `S = 500∠36.87° VA` | slide 4: complex power | V I* |
| `= 300 VAR` | slide 4: Q | Im V I* |
| `Q = −300 VAR` | slide 4: capacitive 16 − j12 Ω | Im V I* |
| `10 000/(16 − j12)` | slide 4: V²/Z* | complex division |
| `= 0.1 + j0.05 ℧` | slide 5: Y₂ | complex nodal solve |
| `= 8 − j4 Ω` | slide 5: Z₂ | 1/Y₂ |
| `5∠−36.87° A` | slide 5: I₁ | complex nodal solve |
| `44.72∠−63.43° V` | slide 5: V₂ | complex nodal solve |
| `4.472∠−63.43° A` | slide 5: I₂ | V₂/R₂ |
| `2.236∠26.57° A` | slide 5: I₃ | V₂/Z_C |
| `= 2000 V²` | slide 5: magnitude of V₂, squared | complex nodal solve |
| `25 × 8 = 200 VA` | slide 5: S of R₁ | I₁ magnitude squared times R₁ |
| `= j400 VA` | slide 5: S of L | I₁ magnitude squared times Z_L |
| `2000/10 = 200 VA` | slide 5: S of R₂ | V₂ magnitude squared over R₂ |
| `= −j100 VA` | slide 5: S of C | V₂ magnitude squared over Z_C* |
| `400 + j300 VA` | slide 5: source delivers, sum absorbed | V_s I₁*, Σ V I* |
| `200 + 400 + 200 + 100 = 900 VA` | slide 5: sum of the magnitudes of S | sum of abs(S_k) |
| `data-ans="7.071"` | exit 1 (V) | numerical integral |
| `data-ans="50"` | exit 2 (W) | mean of v·i by numerical integral |
| `data-ans="-1152"` | exit 3 (VAR) | V I* |
| `data-ans="-250"` | exit 4 (VAR) | Q balance |
| `Z = 25 + j40 Ω` | lab start | phasor solve |
| `C = 1/(1000 × 50) = 20 µF.` | experiment 1 | net Q = 0 by bisection on Q(C) |
| `800 VAR` | experiment 1: Q_L | I magnitude squared times X_L |
| `112.4 VA` | experiment 2: magnitude of S_R | phasor solve |
| `224.7 VA` | experiment 2: magnitude of S_L | phasor solve |
| `44.94 VA` | experiment 2: magnitude of S_C | phasor solve |
| `the sum is 382.0 VA` | experiment 2: sum of the magnitudes | phasor solve |
| `only 212.0 VA` | experiment 2: magnitude of the source's S | phasor solve |
| `= 98.23 Ω` | experiment 3: magnitude of Z | phasor solve |
| `1.018 A rms` | experiment 3: magnitude of I | phasor solve |
| `P = 25.91 W` | experiment 3 | phasor solve |
| `Q = 98.45 VAR` | experiment 3 | phasor solve |
| `from 179.8 VAR` | lab start: Q | phasor solve |
| `4.160∠−33.69° A rms` | experiment 4: I | phasor solve |
| `519.2 + j346.2 VA` | experiment 4: S | phasor solve |
| `= 624.0 VA` | experiment 4: magnitude of S | phasor solve |

## v1.0.1 (25 Dec 2026)
First release, to match the reviewed page "C21 Effective Values and Complex Power" slide mockups (195,120 bytes, SHA-256 86d9f3ec…e4fd3e1). Departures as listed above.

(25 Dec 2026) summary Next linked to C22 Maximum Power Transfer v1.0.1 (C22_Maximum_Power_Transfer_v1.0.7.html, same Week 10 folder), released with this lecture; still v1.0.1.

## v1.0.1 (26 Dec 2026)
source power stated as delivered (Doug's rule of 25 Dec 2026, approved 26 Dec 2026): slide 5's figure now reads 'the source delivers S = 400 + j300 VA' and 'complex power delivered = complex power absorbed: 400 + j300 = ΣS of R1, L, R2, C'. The side row 'The balance' shows the passive-sign line once ('the source's S = −(400 + j300) VA absorbed: that is 400 + j300 VA delivered'). The stage-5 narration (s6_5) was re-rendered, and the Model and assumptions sentence was reworded to match. The load's negative instantaneous power and the capacitor's −100 VAR are unchanged. Previous/Next links point at the current files.

**Student-reader fix (26 Dec 2026):** the Model and assumptions panel gives the passive sign convention with its condition, "with the current reference entering the + terminal", and slide 5's figure line reads "S = V I* absorbed (I into +)".

## v1.0.7
v1.0.7 — links only (Weeks 1–4 fix pass, round 3, 30 Dec 2026, on merging main's v1.0.6 into PR 290): its links follow the round-3 files of its neighbours. No teaching content changed; narration unchanged.

## v1.0.15 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Captions on screen (Doug, 31 Dec 2026, "Yes, both"): each stage's caption shows the written symbols the slides use (for example I(s), i(t), I₁, V_Th, v_C(0⁻), dv_C/dt, θ_v, ω_d, jω, KVL, RC), never their spoken spellings ("capital eye of s", "eye of t", "eye one", "V sub T h", "v sub C at zero minus", "theta sub v", "K V L"). The clips keep their spoken words: notes.json "spoken" holds them, as C32 does. Everything else in this spec is unchanged from v1.0.7.

## v1.0.20 (31 Dec 2026): course-page link

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Summary links: after the Previous/Next links, "Course page:" links ECE 2003 Circuit Analysis Lectures (../../index.html), the same markup as C23. Everything else in this spec is unchanged from v1.0.15.
