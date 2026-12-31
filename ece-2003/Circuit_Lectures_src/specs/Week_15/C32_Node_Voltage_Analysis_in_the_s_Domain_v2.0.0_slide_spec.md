# C32 · Node-Voltage Analysis in the s-Domain: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (31 Dec 2026): a new page replaces v1.0.8. Doug played it and wrote, 30 Dec 2026, 14:21 UTC, in another chat (server-copied words): "Good to go fir node votlages in the s domain". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C20b-C18b-C32-C32b.md` (item 3). Doug has ruled it a demo release once its checks pass; the Director merges after verifying. u(t) on final time-domain answers by Doug's ruling of 30 Dec 2026, 23:37–23:44 UTC (`00 Team/Queue/2026-12-31_Doug_ruling_u-of-t.md`).

**Design standard:** the page itself, claude.ai artifact "Node voltages in the s-domain" (https://claude.ai/artifact/SpcfDypTqbV51X7qCAjoBD), version 1798636012-354f, index.html 275,076 bytes, SHA-256 bd755a611aa14cdf87704420a1177569e2959ad7b1465a89440a9c073adbeb4d (recorded when the build started; the page calls itself "v2.0.0 mockup"). The build matches it word for word and picture for picture, except for the differences listed below.

**Doug's decisions this version carries:** the six node-voltage steps of C17 with 1/Z in place of 1/R; stored energy as parallel current sources (C29); nodes A and B; the page's voice (Ryan) and its spoken spellings; final time answers carry u(t) (ruling above).

**Status:** demo release once lecture_check passes (Doug's ruling); the gates follow. Narration: 142 clips, en-GB-RyanNeural (the page's own voice choice and C32's voice), one per sentence of the page's spoken text. No person has listened to the recorded clips yet.

**Placement:** Week 15, the same place and index entry as v1.0.8 (after C31, the last lecture of the series). Source folder `C32_SNode/`, with its own page layout (`page.html`), the page's own copy of its page shell (`shell.js`, as C31 v2.0.0's) and the shared circuit core v0.2.0 (`core/v2/circuit_core.js`, unchanged). Built file `Circuit_Lectures/Week_15/C32_Node_Voltage_Analysis_in_the_s_Domain_v2.0.0.html` (the file name keeps the v1.x stem).

## Structure (one scrolling page)

**Header:** "Node-Voltage Analysis in the s-Domain", "ECE 2003 Circuit Analysis · Week 15 ·" and the version badge; buttons Model and assumptions, Freeze motion, Dark view. Light view first. The tab bar (Lecture, Opening, 1 Before 0, 2 s-domain, 3 Lines, 4 Solve, 5 Time, 6 Check, 7 Op-amp, 8 One line, Your turn, Summary, Lab, Experiments) stays at the top.

- **Before you start: predict.** A 1 F capacitor at 1 V gets a 1 C impulse: 0 V, 1 V or 2 V just after? (Show answer: 2 V.)
- **Opening** (4 stages): the circuit (2 A before 0, then a 1 C impulse; 1 Ω, 1 F, 1 Ω, 1 H), the question (v_C and i_L), the plan, what changes (1/R becomes 1/Z, stored energy adds current sources).
- **Slide 1, just before 0** (7): the DC circuit, C open, L a short; node A's line; v_C(0⁻) = 1 V, i_L(0⁻) = 1 A.
- **Slide 2, the s-domain circuit** (8): the impulse becomes 1; 1 Ω each; 1/s and its source Cv_C(0⁻) = 1, up; s and its source i_L(0⁻)/s = 1/s, down; Type 1; 1/Z in ℧.
- **Slide 3, steps 1 to 3** (8): nodes and ground; the line; node A's own voltage, neighbour and sources (1 + 1); node B's (−1/s).
- **Slide 4, steps 4 to 6** (9): simplify, times s; the matrix; the 2 by 2 inverse; determinant s² + 2s + 2; V_A = (2s + 1)/(s² + 2s + 2), V_B = (s − 2)/(s² + 2s + 2).
- **Slide 5, back to time** (7): complete the square; the pairs; v_C(t) = e^{−t}(2 cos t − sin t) u(t) V; I_L = (s + 3)/(s² + 2s + 2); i_L(t) = e^{−t}(cos t + 2 sin t) u(t) A. Time plots to scale.
- **Slide 6, check** (5): v_C(0⁺) = 2 V, the jump Q/C = 1 V; i_L(0⁺) = 1 A, no jump; v_B(0⁺) = 1 V; the end, 0.
- **Slide 7, the op-amp** (9): 10 kΩ in, 20 kΩ ∥ 50 µF feedback, a 2 V step; node N's line; V_N = 0; V_o = −2/(s + 1) V_in; −4/s + 4/(s + 1); v_o(t) = −4(1 − e^{−t}) u(t) V.
- **Slide 8, one line for DC, AC and pulses** (5): s = 0, s = jω, keep s; node or mesh.
- Each teaching slide has the equation bar over its circuit, the term being spoken lit in yellow there and on the circuit, and the side panel of rows.
- **Your turn:** two circuits (4u(t) A, 2 Ω, 2 Ω, 2 H: a = 4, b = 4, c = 2; 12u(t) V, 2 Ω, 2 Ω ∥ 0.5 F holding 2 V: a = 6, b = −4, c = 2), each with Check, hints and named wrong answers; the answer form is (a + b e^{−ct}) u(t). Back to the lecture.
- **Slide 9, Summary and exit ticket:** what we determined, key equations, Previous named in words; four exit questions (7, 3, −6, −8). Back to the lecture.
- **Lab:** the circuit of slides 1 to 6 live; sliders R₁, C, R₂, L, I₀, Q; the time plot and the s-plane; the live lines, matrix, poles, formulas (with u(t)) and the checks at 0⁺ and ∞, with a plain-words warning. Back to the lecture.
- **Experiments:** four experiments with name, section, date and answers kept in this browser (`ece2003-C32-worksheet`), Export worksheet and Clear my answers. Back to the lecture.

Each player has Restart, Back, Play, Next, "Stage n of N", Voice on, a progress bar, stage chips ("Watch:") and the caption with its stage number. One player plays at a time. Back to the lecture returns to the slide last played, on the stage it was left on.

**Narration:**
- One clip per sentence of each stage's caption, in order, with the page's 120 ms pause between sentences.
- The spoken text is the page's (its own `spokenText()` with its SPELL_MORE): node A → "node ay", V_A → "the voltidge at node ay", i_L → "eye L", v_C → "v C", v_o → "v out", s → "ess", t → "tee", cos → "cosign", sin → "sign", mhos → "mohs", voltage → "voltidge". The only change: three clips add "times you of tee" for the u(t) the ruling adds (s40_1, s43_1, s57_1).
- With the voice off, the stages run on the page's timer.

## Differences from the page

- **u(t) on final time answers (Doug's ruling, 30 Dec 2026, 23:37–23:44 UTC; `2026-12-31_Doug_ruling_u-of-t.md`):** slide 5's v_C and i_L, slide 7's v_o (equation bar and side panel), the side-panel labels "for t > 0" removed where the answer now carries u(t), Experiments 1 and 2's answers, the lab's three formulas ("V, t > 0" becomes "… u(t) V", a sum in square brackets), the Your-turn answer form "(a + b times e to the power −ct) u(t)", and captions s40_1, s43_1, s57_1 ("times u of t"). The Model panel's "Time answers hold for t > 0." becomes "Time answers carry u(t): we use one-sided functions, because we look at what happens after t = 0." Kept as given: the Opening's "What we want: v_C and i_L for t > 0" (the question, not an answer), the initial conditions (v_C(0⁻) = 1 V, i_L(0⁻) = 1 A) and the lab source label "I₀u(−t) + Qδ(t)".
- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring a "Ryan" voice, rate 0.92). The build plays 142 recorded clips (en-GB-RyanNeural, rate −4 %, as C31 v2.0.0), one per sentence of the same spoken text. The page's speech code, its `VOICE_NAME`/`SPELL_MORE` lines and its test line (`window.__u`) are not shipped.
- **Version:** "v2.0.0" in the badge (the page: "v2.0.0 mockup"), `<title>`, `<meta name="version">`, the header comment with its owner line, and the footer stamp.
- **Title:** `<title>` "Node-Voltage Analysis in the s-Domain v2.0.0" (the page's own heading); the page's tab title was "Node voltages in the s-domain".
- **Footer:** a home link; Previous, C31 Mesh-Current Analysis in the s-Domain; Next, end of the series; and the version line. The page's footer had the series name and "v2.0.0 mockup for review".
- **Worksheet note:** "Saves in this browser; Export writes the file you hand in." The page added "(on the course site; this mockup cannot save a file)".
- **Worksheet key:** `ece2003-C32-worksheet` (the key of C32 v1.0.x: the boxes name, section, date, e1–e4 are the same, for the same four experiments) in place of the page's `ece2003-C32-mockup-worksheet`.
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes; the page's embedded Figtree font kept byte for byte, written by the build; the claude:search meta removed.
- **Script layout:** the page's one script is built from three files (the unchanged circuit core, the page shell, the lecture), with a generated table of contents and the page data in one block at the top. The lecture script gains a header comment.

## Key numbers

Every value below was recomputed by `tests/independent_check_c32.py` and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `That makes v_A 1 volt.` | slide 1: v_C(0⁻) |
| `1 volt over 1 ohm, so 1 ampere, flowing down.` | slide 1: i_L(0⁻) |
| `C times v_C at 0 minus, which is 1.` | slide 2: the capacitor's source |
| `i_L at 0 minus, over s, which is 1 over s.` | slide 2: the inductor's source |
| `The result is s squared plus 2 s plus 2.` | slide 4: the determinant |
| `That is 2 s plus 1. Over the determinant, it is V_A.` | slide 4: V_A |
| `That is s minus 2. Over the determinant, it is V_B.` | slide 4: V_B |
| `times the quantity 2 cos t minus sin t, times u of t, in volts.` | slide 5: v_C(t) |
| `times the quantity cos t plus 2 sin t, times u of t, in amperes.` | slide 5: i_L(t) |
| `The answer is 2, so v_C begins at 2 volts.` | slide 6: v_C(0⁺) |
| `The limit of s times V_B is 1 as well.` | slide 6: v_B(0⁺) |
| `Then V_o is minus 2 over the quantity s plus 1, times V_in.` | slide 7: V_o |
| `minus 4 over s, plus 4 over the quantity s plus 1.` | slide 7: partial fractions |
| `minus 4 times the quantity 1 minus e to the minus t, times u of t, in volts.` | slide 7: v_o(t) |
| `V_A = 4/s + 4/(s + 2), so v_A starts at 8 V and settles at 4 V.` | Your turn 1 |
| `V_B = 6/s − 4/(s + 2), so v_B starts at 2 V and settles at 6 V.` | Your turn 2 |
| `data-ans="7"` | Exit 1 |
| `data-ans="3"` | Exit 2 |
| `data-ans="-6"` | Exit 3 |
| `data-ans="-8"` | Exit 4 |
| `exp: { e1: { vc0: 1, il0: 0 }, e3: { vc0: 1.5, sig: -0.75, w: 0.661 }, e4: { v0: 1.5, i0: 0.5, R2: 3, pole: -2 } }` | Experiments 1, 3, 4 |

## v2.0.0 (31 Dec 2026)

New page, played by Doug (words above). Replaces v1.0.8 in Week 15. The lectures that link along the chain, the Roadmap and the index follow the new file name in their links only; the Roadmap's quotes from C32 follow the new page's words.
