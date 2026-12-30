# C15 · Thévenin and Norton Equivalent Circuits: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.3. Doug played it and wrote, 30 Dec 2026, 14:23 UTC, in another chat (server-copied words): "thevenn and norton good to go". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C15-C16-C22_v2.0.0.md`: a draft PR built to match the page; merge only on his word in the session.

**Design standard:** the page itself, claude.ai artifact "Thévenin and Norton equivalents" (https://claude.ai/artifact/MGQbbZe7EnoLX7uqTveKpc), version 1798636468-95d7, index.html 218,603 bytes, SHA-256 866145f7afacdb3e8ac01ee64b3853b4b05df7798cf1f1a6e71a3d8b26cb9a7a (recorded when the build started; the page calls itself "v1.2.0 mockup"). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Status:** draft PR; merge on Doug's word in the session. Narration: 113 clips, en-GB-LibbyNeural (C15's voice), one per sentence of the page's spoken text. No person has listened to them yet.

**Placement:** Week 5, first lecture, before C16, the same index entry as v1.0.3. Source folder `C15_TheveninNorton/`, with its own page layout (`page.html`), the page's own copy of its page shell (`shell.js`) and the shared circuit core v0.2.0 (`core/v2/circuit_core.js`, unchanged). Built file `Circuit_Lectures/Week_05/C15_Thevenin_and_Norton_v2.0.5.html`.

## Structure (one scrolling page)

**Header:** "Thévenin and Norton Equivalent Circuits", "ECE 2003 Circuit Analysis · Week 5 ·" and the version badge; buttons Model and assumptions, Freeze motion, Dark view. Light view first. The tab bar (Lecture, Opening, 1 The theorem, 2 Three types, 3 Type 1, 4 Type 2, 5 Type 3, 6 Changing the load, Your turn, 7 Summary, Lab, Experiments) stays at the top.

- **Before you start: predict.** 16 V open and 2 A shorted: the current into 8 Ω (Show answer: 1 A).
- **Opening** (4 stages): Helmholtz 1853, Thévenin 1883, Mayer and Norton 1926, this lecture.
- **Slide 1, the theorem** (5): source and load; the terminal line v = V_oc − R_Th i by superposition; Thévenin; Norton; three numbers.
- **Slide 2, three types** (4): Type 1, Type 2, Type 3, each with its three steps; the process.
- **Slide 3, Type 1** (5): 36 V, 6 Ω, 3 Ω, 2 A, 6 Ω: V_oc = 16 V, I_sc = 2 A, R_Th = 8 Ω; Thévenin 16 V with 8 Ω, Norton 2 A with 8 Ω.
- **Slide 4, Type 2** (8): 24 V, 6 Ω (i_x), 4 Ω (i), 0.5 i_x, 2 Ω; KCL and KVL: i_x = 2 A, i = 3 A, V_oc = 12 V; shorted i = 1.5 A, I_sc = 3 A; R_Th = 12/3 = 4 Ω (4.4 Ω with the dependent source wrongly off).
- **Slide 5, Type 3** (6): 2 Ω, 4 Ω, 0.25 v_ab (0.25 ℧); a 1 A test source: v_ab = 3 V, R_Th = 3 Ω (6 Ω ignoring the dependent source).
- **Slide 6, changing the load** (5): 16 V with 8 Ω into 2, 4, 8, 12, 24 Ω; power bars at 7 px per W; peak 8 W at 8 Ω; inside is different.
- **Your turn:** 20 V, 4 Ω, 4 Ω, 1 A, 3 Ω, load 7 Ω: V_Th, R_Th and i_L with Check and Hint (two hints, seven named wrong answers), ±0.02 tolerance. Back to the lecture.
- **Slide 7, Summary and exit ticket:** what we determined, key equations, Previous and Next named in words; four exit questions (5, 0.5, 3, 4.4) checked within ±2 %.
- **Lab:** slide 3's circuit and its Thévenin equivalent with the same load; sliders V_s 0–72 V, I_s 0–6 A, R_L 1–40 Ω; live V_Th, R_Th, i_L. Back to the lecture.
- **Experiments:** four experiments with name, section, date and answers kept in this browser (`ece2003-C15-worksheet`), Export worksheet and Clear my answers. Back to the lecture.

Each player has Restart, Back, Play, Next, "Stage n of N", Voice on, a progress bar, stage chips ("Watch:") and the caption with its stage number. One player plays at a time. Back to the lecture (and the Lecture tab) returns to the slide last played.

**Narration:**
- One clip per sentence of each stage's caption, in order, with the page's 120 ms pause between sentences; the stage moves on when its time (7.5 s) is up and its last clip has ended.
- The spoken text is exactly the page's: its own respellings (voltage → "voltidge", i → "eye", terminal a → "terminal ay", mhos → "mohs"). No spoken spelling was changed.
- With the voice off, the stages run on the page's timer.

## Differences from the page

- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring a "Libby" voice). The build plays 113 recorded clips (en-GB-LibbyNeural, rate −4 %), one per sentence of the same spoken text. The page's speech code and its test line (`window.__u`) are not shipped.
- **Version:** "v2.0.0" in the badge (the page: "v1.2.0 mockup"), `<title>`, `<meta name="version">`, the header comment with its owner line, and the footer stamp. LECTURE_VERSION v2.0.0 in the exported worksheet's first line.
- **Title:** `<title>` "Thévenin and Norton Equivalent Circuits v2.0.0", the page's heading and the lecture's name in the index; the page's tab title was "Thévenin and Norton equivalents".
- **Footer:** a home link (ECE 2003 Circuit Analysis Lectures); Previous, C14 Source Transformation; Next, C16 Thévenin and Norton, Harder Cases; and the version line. The page's footer had the series name and "v1.2.0 mockup for review".
- **Worksheet key:** `ece2003-C15-worksheet` (the key C15 v1.0.3 used, so students' saved answers carry over) in place of the page's `ece2003-C15-mockup-worksheet`.
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes; the page's embedded Figtree font is kept byte for byte, written by the build; the claude:search meta is removed.
- **Script layout:** the page's one script is built from three files (the unchanged circuit core, the page shell, the lecture), with a generated table of contents and the page data (captions, clips, name, version, worksheet key) in one block at the top.

Not changed: no innerHTML was in the page (its own whitelisted element builder is kept); no orange #d94f00 is used (the page's figure orange #e65c00, decision D5, and text orange #b04600 are kept); the Summary section has no Back to the lecture button on the page (it is numbered slide 7, part of the lecture), and none is added.

## Key numbers

Every value below was recomputed by `tests/independent_check_c15.py` (each circuit solved by modified nodal analysis) and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `16/(8 + 8) = 1 A` | predict: 16 V / 2 A = 8 Ω, then the 8 Ω load |
| `8 times 2 is 16 volts` | Type 1: V_oc |
| `16 over 8, 2 amperes` | Type 1: I_sc |
| `16 volts over 2 amperes` | Type 1: R_Th = 8 Ω by the ratio |
| `i x is 2 amperes, and i is 3 amperes` | Type 2, open: KCL and KVL |
| `i is 1.5 amperes` | Type 2, shorted |
| `12 volts over 3 amperes, 4 ohms` | Type 2: R_Th |
| `4.4 ohms` | Type 2: the wrong answer with the dependent source off |
| `the terminal voltage is 3 volts` | Type 3: v_ab with the 1 A test source |
| `3 volts over 1 ampere, 3 ohms` | Type 3: R_Th |
| `2 plus 4, 6 ohms` | Type 3: the wrong answer |
| `[2, 1.60, 3.20, 5.12, 35.8]` | Slide 6: R_L, i_L, v_L, P_L, bar px |
| `[4, 1.33, 5.33, 7.11, 49.8]` | Slide 6 |
| `[8, 1.00, 8.00, 8.00, 56.0]` | Slide 6 |
| `[12, 0.80, 9.60, 7.68, 53.8]` | Slide 6 |
| `[24, 0.50, 12.00, 6.00, 42.0]` | Slide 6 |
| `8 ohms, 8 watts` | Slide 6: the peak |
| `data-ans="5"` | Exit 1 |
| `data-ans="0.5"` | Exit 2 |
| `data-ans="3"` | Exit 3 |
| `data-ans="4.4"` | Exit 4 |
| `name: 'V_Th', ans: 12` | Your turn: V_Th |
| `name: 'R_Th', ans: 5` | Your turn: R_Th |
| `name: 'i_L', ans: 1` | Your turn: i_L |
| `28 V` | Experiment 3: V_Th at 72 V |
| `0.83 A` | Experiment 4: i_L |

## v2.0.0 (30 Dec 2026)

New page, played and approved by Doug (words above). Replaces v1.0.3 in Week 5. The lectures that link along the chain (C1 to C14, C16 to C22), the Roadmap and the index follow the new file names in their links only.

## v2.0.5
v2.0.5 — links only (Weeks 1–4 fix pass, round 3, 30 Dec 2026, on merging main's v2.0.4 into PR 290): its links follow the round-3 files of its neighbours. No teaching content changed; narration unchanged.
