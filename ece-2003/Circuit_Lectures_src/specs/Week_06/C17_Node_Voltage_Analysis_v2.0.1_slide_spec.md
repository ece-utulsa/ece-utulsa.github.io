# C17 · Node-Voltage Analysis: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.3 (and the draft v1.1.0 in PR 291). Doug played it and wrote, 30 Dec 2026, 13:06 UTC, in another chat (server-copied words): "Node Voltage Analysis is good to go". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C17_v2.0.0.md`: a draft PR built to match the page; no merge or release without his word in the session.

**Design standard:** the page itself, claude.ai artifact "Node-voltage analysis" (https://claude.ai/artifact/2WLmnLYmHsEaqMgTGm5anj), version 1798635450-e091, index.html 263,126 bytes, SHA-256 becebb13632c15fc2bee7071eed6580ccedc6463d41e487f4db58eaf8a5ff64e (recorded when the build started, and checked again after a pause; the page calls itself "v2.0.0 mockup"). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Doug's decisions this version carries (briefing):** nodes A, B and C; a node on a voltage source gets V_A = V_s and its own matrix row; every other node one line straight from the circuit (own voltage × sum of 1/R − each neighbour × shared 1/R = source current in); no branch-current KCL; six steps; step 6 "solve with your calculator", no hand solving; Back to the lecture from the lower sections.

**Status:** draft PR; merge on Doug's word in the session. Narration: 192 clips, en-GB-LibbyNeural (C17's voice, as v1.0.1 and the page's own voice choice), one per sentence of the page's spoken text. No person has listened to them yet.

**Placement:** Week 6, the same place and index entry as v1.0.3 (another build adds C16b before it in parallel). Source folder `C17_NodeVoltage/`, with its own page layout (`page.html`), the page's own copy of its page shell (`shell.js`) and the shared circuit core v0.2.0 (`core/v2/circuit_core.js`, unchanged). Built file `Circuit_Lectures/Week_06/C17_Node_Voltage_Analysis_v2.0.1.html`.

## Structure (one scrolling page)

**Header:** "Node-Voltage Analysis", "ECE 2003 Circuit Analysis · Week 6 ·" and the version badge; buttons Model and assumptions, Freeze motion, Dark view. Light view first. The tab bar (Lecture, Opening, 1 The idea, 2 Six steps, 3 Type 1, 4 Type 2, 5 Type 3, 6 Type 4, 7 Together, Your turn, Summary, Lab, Experiments) stays at the top.

- **Before you start: predict.** Node A at 16 V, node B at 8 V, 4 Ω between: the current and its direction (Show answer: 2 A, from node A to node B).
- **Opening** (4 stages): Kirchhoff 1845, Maxwell 1873, Ho, Ruehli and Brennan 1975, this lecture.
- **Slide 1, the idea: one line for each node** (9): nodes, the ground node, V_A and V_B, one line, own voltage, minus the neighbour, the source current in, why it works (KCL arranged), node B.
- **Slide 2, six steps and four types** (6): the six steps; Type 1 current sources only; Type 2 a voltage source to ground; Type 3 a voltage source between two nodes (supernode); Type 4 a dependent source; name the type first.
- **Slide 3, Type 1** (9): 10 A, 2 Ω, 4 Ω, 8 Ω, 1 A out: node A and node B lines, simplify, matrix, solve with your calculator (V_A = 16 V, V_B = 8 V), a current (2 A, A to B).
- **Slide 4, Type 2** (10): 30 V at node A, 2 Ω, 5 Ω, 8 Ω, 4 Ω, 2 A into C: V_A = 30 V in its own row; V_B = 20 V, V_C = 12 V; 5 A in the 2 Ω.
- **Slide 5, Type 3** (10): 9 A, 4 Ω, 8 V (+ at B), 5 Ω, 8 Ω, 2 Ω: source equation V_B − V_A = 8, node C, the supernode (currents in minus currents out equal 0); V_A = 12 V, V_B = 20 V, V_C = 4 V; 6 A through the source.
- **Slide 6, Type 4** (9): 11 A, 2 Ω, 8 Ω with V_0, 4 Ω, 0.25V_0 into node B (0.25 ℧): the control V_0 = V_A − V_B substituted; V_A = 20 V, V_B = 12 V, V_0 = 8 V, 2 A.
- **Slide 7, put it together** (10): 2 A, 1 Ω, 2V_0 between A and B, 4 Ω, 2 Ω, 8 Ω, 13 V at C: V_A = 6.23 V, V_B = 2.08 V, V_C = 13 V; 77.73 W absorbed and delivered.
- Each teaching slide has the equation bar over its circuit (step label and the equation as it is written), the term being spoken lit in yellow there and on the circuit, the side panel of rows, and the matrix at step 5.
- **Your turn:** three circuits to solve (26 V with G, V_B, V_C; 9 A with a 6 V source between A and B, V_A, V_B, I_V; 34 V with the current-controlled 2I_0, V_B, V_C, I_0), each with Check, hints one per press and named wrong answers, its tolerance stated. Back to the lecture.
- **Slide 8, Summary and exit ticket:** what we determined, key equations, the AC note, Previous and Next named in words; four exit questions (0.5, −12, 8, 4) checked within ±2 %. Back to the lecture.
- **Lab:** slide 3's circuit live; sliders I₁ 0–20 A, I₂ 0–4 A, R₂ 1–20 Ω; live V_A, V_B, the three currents (a warning when one flows against its arrow), both lines with their check and the live matrix. Back to the lecture.
- **Experiments:** four experiments with name, section, date and answers kept in this browser (`ece2003-C17-worksheet`), Export worksheet and Clear my answers. Back to the lecture.

Each player has Restart, Back, Play, Next, "Stage n of N", Voice on, a progress bar, stage chips ("Watch:") and the caption with its stage number. One player plays at a time. Back to the lecture (four buttons and the Lecture tab) returns to the slide last played, on the stage it was left on.

**Narration:**
- One clip per sentence of each stage's caption, in order, with the page's 120 ms pause between sentences; the stage moves on when its time is up and its last clip has ended.
- The spoken text is exactly the page's (its own `spokenText()`): node A → "node ay", V_A → "the voltage at node ay", I_1 → "eye 1", R_1 → "R 1", V_0 → "V zero", voltage → "voltidge", Ruehli → "Roolee", mhos → "mohs", SPICE → "spice". No spoken spelling was changed.
- With the voice off, the stages run on the page's timer.

## Differences from the page

- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring a "Libby" voice). The build plays 192 recorded clips (en-GB-LibbyNeural, rate −4 %), one per sentence of the same spoken text. The page's speech code, its `VOICE_NAME`/`SPELL_MORE` lines and its test line (`window.__u`) are not shipped.
- **Version:** "v2.0.0" in the badge (the page: "v2.0.0 mockup"), `<title>`, `<meta name="version">`, the header comment with its owner line, and the footer stamp. LECTURE_VERSION v2.0.0 in the exported worksheet's first line.
- **Title:** `<title>` "Node-Voltage Analysis v2.0.0", the page's heading and the lecture's name in the index; the page's tab title was "Node-voltage analysis".
- **Footer:** a home link (ECE 2003 Circuit Analysis Lectures); Previous, C16 Thévenin and Norton: Harder Cases; Next, C18 Mesh-Current Analysis; and the version line. The page's footer had the series name and "v2.0.0 mockup for review".
- **Worksheet note:** "Saves in this browser; Export writes the file you hand in." The page added "(on the course site; this mockup cannot save a file)", which is true only of the preview.
- **Worksheet key:** `ece2003-C17-worksheet` (the key C17 v1.0.1 to v1.0.3 used, so students' saved answers carry over: the boxes name, section, date and e1–e4 are the same; the four experiments are on the same circuit and settings, reworded for the new method) in place of the page's `ece2003-C17-mockup-worksheet`.
- **Dark-view yellow:** the lit term's yellow in the dark view is #846900 in place of the page's #8a6d00, so the light text on it reaches 4.63:1 (the page's 4.34:1 fails lecture_check's 4.5:1 text-contrast check, which must pass before a lecture PR). The light view's yellow #ffd400 is unchanged.
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes; the page's embedded Figtree font is kept byte for byte, written by the build; the claude:search meta is removed.
- **Script layout:** the page's one script is built from three files (the unchanged circuit core, the page shell, the lecture), with a generated table of contents and the page data (captions, clips, name, version, worksheet key) in one block at the top. The lecture script's header comment gains a v2.0.0 paragraph.

Not changed: no innerHTML was in the page (its own whitelisted element builder is kept); no orange #d94f00 is used (the page's figure orange #e65c00, decision D5, and text orange #b04600 are kept); the summary's Previous and Next stay plain words as on the page (the footer carries the links).

## Key numbers

Every value below was recomputed by `tests/independent_check_c17.py` (each circuit solved by modified nodal analysis) and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `(16 − 8)/4 = 2` | predict |
| `V_A is 16 volts and V_B is 8 volts` | slide 3: Type 1 |
| `0.75(16) − 0.25(8) = 10` | slide 3: the check |
| `16 minus 8, over 4: 2 amperes` | slide 3: the current |
| `V_A is 30 volts, V_B is 20 volts and V_C is 12 volts` | slide 4: Type 2 |
| `0.825(20) − 0.5(30) − 0.125(12) = 0` | slide 4: the check |
| `one fifth plus one eighth is 0.325` | slide 5: the supernode coefficient |
| `V_A is 12 volts, V_B is 20 volts and V_C is 4 volts` | slide 5: Type 3 |
| `9 − 3 − 4 − 2 = 0` | slide 5: the supernode check |
| `The other 6 amperes` | slide 5: the source's current |
| `V_A is 20 volts and V_B is 12 volts` | slide 6: Type 4 |
| `0.625(20) − 0.125(12) = 11` | slide 6: the check |
| `0.25 times 8, or 2 amperes` | slide 6: the dependent source |
| `V_A is 6.23 volts, V_B is 2.08 volts and V_C is 13 volts` | slide 7 |
| `38.82 + 1.08 + 22.91 + 14.91 = 77.73 W` | slide 7: absorbed |
| `13 V × 4.75 A = 61.75 W` | slide 7: the 13 V source |
| `0.846 A = 3.51 W` | slide 7: the dependent source |
| `6.23 V × 2 A = 12.46 W` | slide 7: the 2 A source |
| `data-ans="0.5"` | Exit 1 |
| `data-ans="-12"` | Exit 2 |
| `data-ans="8"` | Exit 3 |
| `data-ans="4"` | Exit 4 |
| `V_B = 16 V and V_C = 12 V` | Your turn 1 |
| `V_A = 10 V and V_B = 16 V` | Your turn 2 |
| `V_B = 20 V and V_C = 16 V` | Your turn 3 |
| `17.14 V` | Experiment 2 |
| `16.89 V` | Experiment 3 |

## v2.0.0 (30 Dec 2026)

New page, played by Doug (words above). Replaces v1.0.3 in Week 6. The lectures that link along the chain (C1 to C16, C18 to C22), the Roadmap and the index follow the new file names in their links only.

## v2.0.1
v2.0.1 — links only (Weeks 1–4 fix pass, round 3, 30 Dec 2026, on merging main's v2.0.0 into PR 290): its links follow the round-3 files of its neighbours. No teaching content changed; narration unchanged.
