# C18 · Mesh-Current Analysis: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.6 (and the draft v1.1.0 in PR 291). Doug played it and wrote, 30 Dec 2026, 15:00 UTC, in another chat (server-copied words): "mesh current including the voice is good to go". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C18_v2.0.0.md`. Doug has since ruled it a demo release once its checks pass; the Director merges after verifying.

**Design standard:** the page itself, claude.ai artifact "Mesh-current analysis" (https://claude.ai/artifact/Nx8jYdUpx1sSw5hqHXkxDa), version 1798642748-66ba, index.html 281,228 bytes, SHA-256 93b233045eee4c16a4176cca69893ad17fdab4dfdd7b198cbb21373d4597bd3f (recorded when the build started; the page calls itself "v2.0.0 mockup"). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Doug's decisions this version carries (briefing):** mesh currents I₁, I₂, I₃, all clockwise (ruling 30 Dec 2026, 14:27); one line for each mesh straight from the circuit (own current × sum of R − each neighbour × shared R, then each source with the sign met first going clockwise, = 0); five steps, step 5 "solve with your calculator"; the page's voice and spoken spellings ("including the voice"); Back to the lecture from the lower sections.

**Status:** demo release once lecture_check passes (Doug's ruling); the gates follow. Narration: 224 clips, en-GB-RyanNeural (C18's voice, and the page's own voice choice), one per sentence of the page's spoken text. No person has listened to the recorded clips yet.

**Placement:** Week 7, the same place and index entry as v1.0.6. C18b "AC circuits, two ways" follows later in another build. Source folder `C18_MeshCurrent/`, with its own page layout (`page.html`), the page's own copy of its page shell (`shell.js`, as C17 v2.0.0's) and the shared circuit core v0.2.0 (`core/v2/circuit_core.js`, unchanged). Built file `Circuit_Lectures/Week_07/C18_Mesh_Current_Analysis_v2.0.1.html`.

## Structure (one scrolling page)

**Header:** "Mesh-Current Analysis", "ECE 2003 Circuit Analysis · Week 7 · C18 ·" and the version badge; buttons Model and assumptions, Freeze motion, Dark view. Light view first. The tab bar (Lecture, Opening, 1 Mesh currents, 2 The line, 3 Five steps, 4 Type 1, 5 Three meshes, 6 Type 2, 7 Supermesh, 8 Type 4, 9 Planar, Your turn, Summary, Lab, Experiments) stays at the top.

- **Before you start: predict.** Eight elements, three window panes: how many current equations (Show answer: three).
- **Opening** (4 stages): Kirchhoff 1845, Maxwell 1873, the 1881 second edition (Fleming's notes, anticlockwise currents), this lecture.
- **Slide 1, mesh currents** (5): meshes as window panes, three clockwise mesh currents, outside elements, shared elements (the current along the arrow first), KCL at the top node holds by itself.
- **Slide 2, the line** (8): two meshes, the currents, one line, own current, minus the neighbour, the source with the sign met first, why it works (KVL arranged), mesh 2.
- **Slide 3, five steps and four types** (6): the five steps; Type 1 voltage sources only; Type 2 a current source in one mesh; Type 3 a current source between two meshes (supermesh); Type 4 a dependent source; name the type first.
- **Slide 4, Type 1** (9): 32 V, 2 Ω, shared 6 Ω, 4 Ω, 2 V: I₁ = 7 A, I₂ = 4 A, 3 A down the 6 Ω; Show me the mistake (forget the neighbour: 4 A, −0.2 A, KVL fails, 33.2 V).
- **Slide 5, three meshes** (8): 2 V, 3 V, 1, 5, 9, 6 and 7 Ω: I₁ = 0.989 A, I₂ = 0.150 A, I₃ = 0.157 A; the outside-loop check.
- **Slide 6, Type 2** (8): 38 V, 2 Ω, shared 4 Ω, 3 Ω, 2 A against clockwise: I₂ = −2 A in its own row; I₁ = 5 A; 7 A in the 4 Ω; V_x = 34 V.
- **Slide 7, Type 3** (8): 36 V, 4, 10, 2 and 8 Ω, 1 A between meshes 2 and 3: source equation, supermesh; I₁ = 2 A, I₂ = 2.5 A, I₃ = 3.5 A.
- **Slide 8, Type 4** (10): the same circuit with 35 V and 3I₀, I₀ = I₁: I₁ = 1.010 A, I₂ = 0.841 A, I₃ = 3.870 A; power delivered 140.55 W = power absorbed, with power bars to scale.
- **Slide 9, planar** (4): crossing wires, redrawn planar, non-planar (node voltages), which method (count the rows).
- Each teaching slide has the equation bar over its circuit, the term being spoken lit in yellow there and on the circuit, the side panel of rows, and the matrix at step 4.
- **Your turn:** three circuits (20 V and 4 V: Sum 12 Ω, I₁ = 3 A, I₂ = 2 A; 30 V with a 3 A source between meshes: I₁ = 1 A, I₂ = 4 A, V_x = 28 V; 22 V with 2I_x: I₁ = 5 A, I₂ = 2 A, I_x = 3 A), each with Check, hints and named wrong answers. Back to the lecture.
- **Slide 10, Summary and exit ticket:** what we determined, key equations, the AC note, Previous and Next named in words; four exit questions (−2, −4, 2, 3). Back to the lecture.
- **Lab:** slide 8's circuit live; sliders V_s 0–60 V, k 0–4, R 1–20 Ω; live mesh currents, the live matrix and the power check. Back to the lecture.
- **Experiments:** four experiments with name, section, date and answers kept in this browser (`ece2003-C18-worksheet`), experiment 4 with Check, Hint and Show solution, Export worksheet and Clear my answers. Back to the lecture.

Each player has Restart, Back, Play, Next, "Stage n of N", Voice on, a progress bar, stage chips ("Watch:") and the caption with its stage number. One player plays at a time. Back to the lecture returns to the slide last played, on the stage it was left on.

**Narration:**
- One clip per sentence of each stage's caption, in order, with the page's 120 ms pause between sentences.
- The spoken text is exactly the page's (its own `spokenText()` with its SPELL_MORE): I_1 → "eye 1", R_1 → "R 1", V_1 → "V 1", V_x → "V x", I_x → "eye x", element a → "element ay", voltage → "voltidge". No spoken spelling was changed.
- With the voice off, the stages run on the page's timer.

## Differences from the page

- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring a "Ryan" voice). The build plays 224 recorded clips (en-GB-RyanNeural, rate −4 %), one per sentence of the same spoken text. The page's speech code, its `VOICE_NAME`/`SPELL_MORE` lines and its test line (`window.__u`) are not shipped.
- **Version:** "v2.0.0" in the badge (the page: "v2.0.0 mockup"), `<title>`, `<meta name="version">`, the header comment with its owner line, and the footer stamp.
- **Title:** `<title>` "Mesh-Current Analysis v2.0.0"; the page's tab title was "Mesh-current analysis".
- **Footer:** a home link; Previous, C17 Node-Voltage Analysis; Next, C20 Op-Amp Circuits; and the version line. The page's footer had the series name and "v2.0.0 mockup for review".
- **Worksheet note:** "Saves in this browser; Export writes the file you hand in." The page added "(on the course site; this mockup cannot save a file)".
- **Worksheet key:** `ece2003-C18-worksheet` (the key of C18 v1.0.x: the boxes name, section, date, e1–e3, the table boxes and y1–y3 are the same, on the same circuit and settings) in place of the page's `ece2003-C18-mockup-worksheet`.
- **Dark-view yellow of the lit terms:** #846900 in place of the page's #8a6d00, so the light text on it reaches 4.6:1 (the page's 4.34:1 fails lecture_check's 4.5:1 text-contrast check), as C17 v2.0.0. The light view's #ffd400 is unchanged for the lit terms and the yellow loops.
- **Yellow spots behind the red mesh-current labels** (the circles and bars marked `.hl`): #ffdb29 light and #3d3100 dark in place of the page's #ffd400 and #8a6d00, so the labels I₁, I₂, I₃ (red #c4000f light, #ff6b6b dark) reach 4.6:1 on them (the page: 4.37:1 light, 1.77:1 dark). The labels' own colours are unchanged.
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes; the page's embedded Figtree font kept byte for byte, written by the build; the claude:search meta removed.
- **Script layout:** the page's one script is built from three files (the unchanged circuit core, the page shell, the lecture), with a generated table of contents and the page data in one block at the top. The lecture script's header comment gains a v2.0.0 paragraph.

## Key numbers

Every value below was recomputed by `tests/independent_check_c18.py` and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `I_1 is 7 amperes and I_2 is 4 amperes` | slide 4: Type 1 |
| `8(7) − 6(4) = 32` | slide 4: the check |
| `3 amperes, down` | slide 4: the 6 Ω |
| `33.2 V` | slide 4: the mistake |
| `I_1 is 0.989 amperes, I_2 is 0.150 and I_3 is 0.157` | slide 5: three meshes |
| `drop 2 volts` | slide 5: outside loop |
| `I_1 is 5 amperes and I_2 is minus 2 amperes` | slide 6: Type 2 |
| `6(5) − 4(−2) = 38` | slide 6: the check |
| `5 minus negative 2: 7 amperes, down` | slide 6: the 4 Ω |
| `V_x is 34 volts` | slide 6: the source voltage |
| `I_1 is 2 amperes, I_2 is 2.5 and I_3 is 3.5` | slide 7: Type 3 |
| `−12(2) + 10(2.5) + 10(3.5) = 36` | slide 7: the check |
| `I_1 is 1.010 amperes, I_2 is 0.841 and I_3 is 3.870` | slide 8: Type 4 |
| `35 × 0.841 = 29.45 W` | slide 8: the 35 V source |
| `36.68 volts across it and drives 3.03 amperes, so it delivers 111.11 watts` | slide 8: the dependent source |
| `4.08 + 0.28 + 16.37 + 119.83 = 140.55 W` | slide 8: absorbed |
| `data-ans="-2"` | Exit 1 |
| `data-ans="-4"` | Exit 2 |
| `data-ans="2"` | Exit 3 |
| `data-ans="3"` | Exit 4 |
| `give I_1 = 3 A and I_2 = 2 A` | Your turn 1 |
| `so V_x = 30 − 2 = 28 V` | Your turn 2 |
| `so I_x = 3 A` | Your turn 3 |
| `2.861 A` | Experiment 1 |
| `3.182 A` | Experiment 2 |
| `which gives k = 2` | Experiment 3 |
| `data-y="13"` | Experiment 4 |

## v2.0.0 (30 Dec 2026)

New page, played by Doug (words above). Replaces v1.0.6 in Week 7. The lectures that link along the chain, the Roadmap and the index follow the new file name in their links only.

## v2.0.1
v2.0.1 — links only (Weeks 1–4 fix pass, round 3, 30 Dec 2026, on merging main's v2.0.0 into PR 290): its links follow the round-3 files of its neighbours. No teaching content changed; narration unchanged.
