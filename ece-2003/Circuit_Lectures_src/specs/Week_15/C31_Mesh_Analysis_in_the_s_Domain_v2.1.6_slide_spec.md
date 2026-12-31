# C31 · Mesh-Current Analysis in the s-Domain: slide spec v2.1.6 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.7. Doug played it and wrote, 30 Dec 2026, 16:57 UTC, in another chat (server-copied words): "go for the mesh current in the s domain and the voice is good". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C31_v2.0.0.md`. Doug has since ruled it a demo release once its checks pass; the Director merges after verifying.

**Design standard:** the page itself, claude.ai artifact "Mesh currents in the s-domain" (https://claude.ai/artifact/71DQRk712HQweH985Kc6XD), version 1798643287-2b27, index.html 288,890 bytes, SHA-256 9447f3a4409317c4b69ec8207ece1c9fe8f7da8591d8b186a8a6a91ef34bf8c9 (recorded when the build started; the page calls itself "v2.0.0 mockup"). The build matches it word for word and picture for picture, except for the differences listed below.

**Doug's decisions this version carries:** mesh currents I₁, I₂, both clockwise (ruling 30 Dec 2026, 14:27); the same five mesh-current steps as C18 v2.0.0 with Z in place of R; stored energy as series voltage sources; the page's voice and its spoken spellings ("the voice is good").

**Status:** demo release once lecture_check passes (Doug's ruling); the gates follow. Narration: 149 clips, en-GB-LibbyNeural (the page's own voice choice and C31's voice), one per sentence of the page's spoken text. No person has listened to the recorded clips yet.

**Placement:** Week 15, the same place and index entry as v1.0.7 (between C30 and C32). Source folder `C31_SMesh/`, with its own page layout (`page.html`), the page's own copy of its page shell (`shell.js`, as C18 v2.0.0's) and the shared circuit core v0.2.0 (`core/v2/circuit_core.js`, unchanged). Built file `Circuit_Lectures/Week_15/C31_Mesh_Analysis_in_the_s_Domain_v2.0.0.html` (the file name keeps the v1.x stem).

## Structure (one scrolling page)

**Header:** "Mesh-Current Analysis in the s-Domain", "ECE 2003 Circuit Analysis · Week 15 · C31 ·" and the version badge; buttons Model and assumptions, Freeze motion, Dark view. Light view first. The tab bar (Lecture, Opening, 1 s-domain, 2 Lines, 3 Solve, 4 Fractions, 5 Time, 6 Stored energy, 7 Solve again, Your turn, Summary, Lab, Experiments) stays at the top.

- **Before you start: predict.** A 4 V source, an empty capacitor and 10 Ω: the current just after 0 (Show answer: 0.4 A).
- **Opening** (4 stages): the two-mesh circuit (4e^{−2t} V, 2e^{−t} V, ⅓ F, 10 Ω, 4 H), the question (i₁ and i₂ for t > 0, clockwise), the plan, what changes (R becomes Z, stored energy adds sources).
- **Slide 1, the s-domain circuit** (6): before 0 nothing stored; 4/(s + 2); 2/(s + 1), minus end still at the top; 3/s; 4s; 10 Ω and Type 1.
- **Slide 2, steps 1 and 2** (8): the mesh currents; the line; mesh 1's own current, neighbour and source; mesh 2's.
- **Slide 3, steps 3 to 5** (10): rewrite (mesh 1 times s); the matrix; the 2 by 2 inverse; determinant 40s² + 12s + 30; swap, change signs, divide; I₁ and I₂.
- **Slide 4, partial fractions** (7): poles −1, −2 and −0.15 ± j0.853; the form; K₁ = −0.345, K₂ = −0.0964 by cover-up; A₁ = 0.841 from large s; B₁ = 0.198 from s = 0; I₂: −0.241, −0.482, 0.723, 0.473. The s-plane drawn to scale.
- **Slide 5, back to time** (5): the table pairs; i₁ and i₂ with their time plots to scale; the check at 0⁺ (0.4 A, the circuit with a short and an open); the check as t → ∞.
- **Slide 6, stored energy** (6): 12 V before 0, 24 V after; 4 A from the source, 2 A down the inductor; 24/s; sL = s; L i_L(0⁻) = 2, + at the bottom.
- **Slide 7, solve again** (8): the two lines; the matrix and the inverse, determinant 4s + 12; I₁ = 8/s − 1/(s + 3); I₂ = 4/s − 2/(s + 3); the checks (start 7 A and 2 A, end 8 A and 4 A).
- Each teaching slide has the equation bar over its circuit, the term being spoken lit in yellow there and on the circuit, and the side panel of rows.
- **Your turn:** two circuits (8u(t) V, 2 Ω, 2 Ω, 1 H: a = 4, b = −2, c = 1; 10u(t) V, 2 Ω, 0.5 F holding 2 V, 2 Ω: a = 2.5, b = −1.5, c = 2), each with Check, hints and named wrong answers. Back to the lecture.
- **Slide 8, Summary and exit ticket:** what we determined, key equations, Previous and Next named in words; four exit questions (1.5, 0.223, 3, 0.8). Back to the lecture.
- **Lab:** the circuit of slides 1 to 5 live; sliders V₁, a₁, V₂, a₂, R, C, L, v_C(0⁻), i_L(0⁻); the time plot and the s-plane; the live lines, matrix, poles, formulas and the checks at 0⁺ and ∞, with plain-words warnings. Back to the lecture.
- **Experiments:** four experiments with name, section, date and answers kept in this browser (`ece2003-C31-worksheet`), Export worksheet and Clear my answers. Back to the lecture.

Each player has Restart, Back, Play, Next, "Stage n of N", Voice on, a progress bar, stage chips ("Watch:") and the caption with its stage number. One player plays at a time. Back to the lecture returns to the slide last played, on the stage it was left on.

**Narration:**
- One clip per sentence of each stage's caption, in order, with the page's 120 ms pause between sentences.
- The spoken text is exactly the page's (its own `spokenText()` with its SPELL_MORE): i_1, I_1 → "eye 1", K_1 → "K 1", A_1 → "ay 1", B_1 → "B 1", i_L → "eye L", s → "ess", t → "tee", s-domain → "ess domain", cos → "cosign", sin → "sign", voltage → "voltidge". No spoken spelling was changed.
- With the voice off, the stages run on the page's timer.

## Differences from the page

- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring a "Libby" voice, rate 0.92). The build plays 149 recorded clips (en-GB-LibbyNeural, rate −4 %, as C18 v2.0.0), one per sentence of the same spoken text. The page's speech code, its `VOICE_NAME`/`SPELL_MORE` lines and its test line (`window.__u`) are not shipped.
- **Version:** "v2.0.0" in the badge (the page: "v2.0.0 mockup"), `<title>`, `<meta name="version">`, the header comment with its owner line, and the footer stamp.
- **Title:** `<title>` "Mesh-Current Analysis in the s-Domain v2.0.0" (the page's own heading); the page's tab title was "Mesh currents in the s-domain".
- **Footer:** a home link; Previous, C30 s-Domain Circuit Analysis; Next, C32 Node-Voltage Analysis in the s-Domain; and the version line. The page's footer had the series name and "v2.0.0 mockup for review".
- **Worksheet note:** "Saves in this browser; Export writes the file you hand in." The page added "(on the course site; this mockup cannot save a file)".
- **Worksheet key:** `ece2003-C31-worksheet` (the key of C31 v1.0.x: the boxes name, section, date, e1–e4 are the same, for the same four experiments with the same answers) in place of the page's `ece2003-C31-mockup-worksheet`.
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes; the page's embedded Figtree font kept byte for byte, written by the build; the claude:search meta removed.
- **Script layout:** the page's one script is built from three files (the unchanged circuit core, the page shell, the lecture), with a generated table of contents and the page data in one block at the top. The lecture script gains a header comment.

## Key numbers

Every value below was recomputed by `tests/independent_check_c31.py` and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `The result is 40 s squared plus 12 s plus 30` | slide 3: the determinant |
| `D: [30, 12, 40], N1: [0, 80, 76, 16], N2: [12, 86, 60]` | slide 3: determinant and numerators (times 3) |
| `poles at minus 1 and minus 2` | slide 4: the sources' poles |
| `at minus 0.15, plus and minus j 0.853` | slide 4: the circuit's pair |
| `K_1 is minus 0.345 and K_2 is minus 0.0964` | slide 4: cover-up |
| `So A_1 is 0.841` | slide 4: large s |
| `it is 0.198` | slide 4: s = 0 |
| `minus 0.241 and minus 0.482` | slide 4: I₂'s K₁, K₂ |
| `0.723 and 0.473` | slide 4: I₂'s A₁, B₁ |
| `It jumps to 0.4 amperes` | slide 5: i₁(0⁺) |
| `That leaves 4 volts across 10 ohms: 0.4 amperes` | slide 5: the check |
| `so it gives 4 amperes` | slide 6: before 0 |
| `so 2 amperes flows down through the inductor` | slide 6: i_L(0⁻) |
| `That is 1 times 2, which is 2` | slide 6: L i_L(0⁻) |
| `The determinant is 4 s plus 12` | slide 7 |
| `That is 8 over s, minus 1 over the quantity s plus 3` | slide 7: I₁ |
| `4 over s, minus 2 over the quantity s plus 3` | slide 7: I₂ |
| `i_2 begins at 4 minus 2, which is 2 amperes` | slide 7: start |
| `24 volts over 3 ohms is 8 amperes` | slide 7: end |
| `I_1 = 4/s − 2/(s + 1)` | Your turn 1 |
| `I_2 = 2.5/s − 1.5/(s + 2)` | Your turn 2 |
| `data-ans="1.5"` | Exit 1 |
| `data-ans="0.223"` | Exit 2 |
| `data-ans="3"` | Exit 3 |
| `data-ans="0.8"` | Exit 4 |
| `exp: { e1: { i20: 0.5, i10: 0.9 }, e2: { i10: 0 }, e3: { Rc: 1.73 }, e4: { i2inf: 0.2, i1inf: 0 } }` | Experiments 1 to 4 |

## v2.0.0 (30 Dec 2026)

New page, played by Doug (words above). Replaces v1.0.7 in Week 15. The lectures that link along the chain, the Roadmap and the index follow the new file name in their links only.

## v2.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. One line, once in the lecture: "We use one-sided functions, because we look at what happens after t = 0." Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v2.0.0.

## v2.1.1 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Lab: the left source label (id lv1) sits above the source, right-aligned at x = 124, y = 138, beside the source's wire, so the widest label (7.5e^(−0.5t)u(t) V) stays inside the figure at 1366×768 and 390 px. Your turn problems 1 and 2: "It has the form (a + b times e to the power −ct) u(t). Give a, b and c." (Doug's u(t) ruling). Everything else in this spec is unchanged from v2.1.0.

## v2.1.6 (31 Dec 2026): right source label

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Lab: the right source label (id lv2) sits above the right source, left-aligned at x = 566, y = 138, beside its wire, mirroring lv1, so the widest label (0.5e^(−0.5t)u(t) V) stays inside the figure at every slider setting at 1366×768, 125 % zoom and 390 px. Everything else in this spec is unchanged from v2.1.1.
