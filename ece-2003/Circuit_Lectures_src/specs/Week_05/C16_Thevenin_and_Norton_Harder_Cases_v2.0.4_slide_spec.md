# C16 · Thévenin and Norton: Harder Cases: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.2. Doug played it and wrote, 30 Dec 2026, 14:23 UTC (server-copied, in another chat): "harder cases good to go". Briefing: `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C15-C16-C22_v2.0.0.md`. It supersedes the C16 v1.1.0 draft in PR 291.

**Design standard:** the page itself, artifact "Thévenin and Norton: harder cases" (https://claude.ai/artifact/UUt7JiSu7cFFVbgiUurKDy), version 1798636791-b5b0, one file index.html, 275,597 bytes, SHA-256 `3caf62a9c19cfee5b300faeb0d12ec028598e265021e0dedcae612a8f76cd02a`. The version was confirmed by get_artifact before and after the build.

**Status:** draft PR; merge only on Doug's word in the session. Narration: 169 clips, en-GB-RyanNeural (the voice of the live C16 and the voice the page asks for), one per sentence. No person has listened to them yet.

**Placement:** Week 5, after C15 and before C17, the same week-list entry as v1.0.2. Source folder `C16_TheveninNortonHarder/`, with its own page layout (`page.html`, `style.css`, `core.js`, `shell.js`, `lecture.js`), not the shared lecture shell on main. Built file `Circuit_Lectures/Week_05/C16_Thevenin_and_Norton_Harder_Cases_v2.0.4.html`.

## Structure (one scrolling page, as the page has it)

**Header:** "Thévenin and Norton: Harder Cases", "ECE 2003 Circuit Analysis · Week 5 ·" and the version badge; buttons Model and assumptions, Freeze motion, Dark view. The sticky nav: Lecture (back to the slide last played), Opening, 1 Types, 2 Type 2, 3 Type 2, two loops, 4 Type 3, 5 Phasors, 6 Phasor Type 2, Your turn, 7 Summary, Lab, Experiments. Light view first.

- **Before you start: predict.** V_oc = 10∠0° V, I_sc = 2∠−30° A; Show answer: 5∠30° Ω = 4.33 + j2.5 Ω.
- **Opening** (4 stages): Steinmetz 1893, Mayer 1926, the transistor 1947, this lecture.
- **Slide 1** (5 stages): Type 1, Type 2, Type 3, the four dependent sources and their gain units, phasor form.
- **Slide 2** (8 stages, KVL and KCL step by step): 18 V, 3 Ω, 6 Ω carrying i_x, 6i_x, 4 Ω. i_x = 2 A open, V_oc = 24 V; shorted i_1 = 4i_x, I_sc = 3i_x, i_x = 1 A, I_sc = 3 A; R_Th = 8 Ω, not 6 Ω.
- **Slide 3** (9 stages): 30 V, 5 Ω, 20 Ω carrying i, 2 Ω, 0.25v_1 = 5i, 3 Ω. Open i = 0.6 A, v_1 = 12 V, V_oc = 6 V; shorted I_sc = 2i, i = 0.5 A, I_sc = 1 A; R_Th = 6 Ω, not 9 Ω; the dependent source draws 3 A, then 2.5 A.
- **Slide 4** (6 stages, Type 3): a 1 V test source, i_test = −0.25 A, R_Th = −4 Ω, not 2.86 Ω; 1.5 W supplied, 1.25 W absorbed, 0.25 W delivered.
- **Slide 5** (6 stages, phasors, Type 1): 14.14∠−45° V, 6.325∠−71.57° A, 2 + j1 Ω = 2.236∠26.57° Ω, Y_N = 0.4 − j0.2 ℧, V_Th = I_N Z_Th on two phasor planes.
- **Slide 6** (6 stages, phasors, Type 2): 21.21∠−45° V; shorted, I_C = 4.472∠116.57° A, I_sc = 6.708∠−63.43° A; Z_Th = 3 + j1 Ω = 3.162∠18.43° Ω, not 2 + j2 Ω.
- **Your turn:** one Type 2 circuit with Check and Hint (V_oc = 12 V, I_sc = 3 A, R_Th = 4 Ω).
- **Slide 7, Summary and exit ticket:** what we determined, the key equations, four checked questions (−5, 9, 2, −53.13).
- **Lab:** the slide 3 circuit with a load and its Thévenin equivalent; sliders V_s, g and R_L.
- **Experiments:** four, with the worksheet (name, section, date, four answers), kept in the browser and exported as a file.

Each stage of each player has its stage chip ("Watch:"), Restart, Back, Play, Next, "Stage n of N", Voice on, the progress bar and pips. Your turn, the summary, the lab and the experiments each have a Back to the lecture button.

**Narration:**
- One clip per sentence of each stage's caption, cut where the page's own `pieces()` cut it (the page spoke one sentence at a time); 169 clips over 44 stages (opening 4, slides 1 to 6: 5, 8, 9, 6, 6, 6).
- The spoken words are the page's own: its `spokenText()` respellings (voltage as "voltidge", phasor as "fayzer", mhos as "mohs", i as "eye", terminal a as "terminal ay", "cosine 1000 t" as "co-sign 1000 t"), kept in `notes.json` "spoken". **No spoken spelling was changed from the page.** render_clips.py then reads symbols as words as for every lecture (none of these captions has one).
- A stage's clips play in order; the stage goes on when its time is up and its last clip has ended. With the voice off, the stage runs on its own time. One voice at a time across the page.

## Differences from the page

Each is a site rule every lecture carries, or a ruling:

- **Footer:** a home link (ECE 2003 Circuit Analysis Lectures); Previous, C15 Thévenin and Norton Equivalent Circuits; Next, C17 Node-Voltage Analysis; and the version line. The page's footer read "ECE 2003 Circuit Analysis Lectures" and "v1.2.0 mockup for review". Footer links take the accent colour (additions.css).
- **Version in four places:** `<title>` "Thévenin and Norton: Harder Cases v2.0.0" (the page's title was "Thévenin and Norton: harder cases"; the build uses the heading's capitals with the version), `<meta name="version">`, the header comment with its owner line, the badge "v2.0.0" (the page: "v1.2.0 mockup"), and the version line. The worksheet export heading carries v2.0.0 (the page: v1.2.0).
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes. The claude:search meta is removed. The page's embedded Figtree font is kept byte for byte, moved to `fonts/figtree-latin.woff2` and embedded again by build.py with the same unicode range.
- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, with its test line `window.__u`). The build plays the 169 recorded clips; only the shell's NARRATION AUDIO section changes, and the page's voice-name and respelling constants go with it (their words are in notes.json).
- **Worksheet key:** `ece2003-C16-worksheet`, the key of the live C16 (the page: `ece2003-C16-mockup-worksheet`). The shell checks every stored field, so an older record cannot break the page.
- **Back to the lecture on the summary** (Doug's ruling, 30 Dec 2026 12:26 UTC: "every lecture with a lower section should have back to the lecture"): the page had the button on Your turn, the lab and the experiments, not on the summary. The summary's kicker and heading now sit in the same `.sh` row as on those three parts, with the same button.
- **A jump to a slide stops below the nav** (found by the page test): on the page, the nav links and Back to the lecture scroll a slide to 60 px (110 px under 1250 px wide) from the top, but the sticky nav is 85 px tall at 1130 px wide and 161 px on a phone once its links wrap, so the slide's kicker, and on a phone part of its heading, landed under the nav. `site.js` stores the nav's measured height and `additions.css` sets the sections' scroll margin to that plus 8 px. Nothing else on screen moves.
- **Script in three files:** the page's one script is split, as the page marks it, into `core.js` (circuit core v0.2.0), `shell.js` (page shell v0.7.0) and `lecture.js`, each with a one-line note of where it came from; build.py writes NOTES (the same captions, word for word), CLIPS and the lecture names, and a table of contents. The lecture comment names page.html instead of body.html.

Not changed, though the series' other new pages needed it:

- **No markup builder needed:** the page's script builds every element with the core's H/S helpers; it has no innerHTML.
- **Orange:** the page has no #d94f00. Its text orange is already #b04600 (5.6:1 on white) and its figure orange is the D5 value #e65c00 (strokes and fills only); lecture_check check 10 passes, so neither is changed.
- **Counter for the checker:** the page's players already show "Stage n of N" (class `pos`), carry `data-p`, and their Next buttons class `n`.

## Key numbers

Every value below was recomputed by `tests/independent_check_c16.py` (its own modified nodal analysis of each circuit, a separate test-source solve for each R_Th or Z_Th, and all 51,240 lab settings) and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `5∠30° Ω = 4.33 + j2.5 Ω` | Predict: V_oc/I_sc |
| `i x is 2 amperes` | Slide 2: open i_x |
| `The open-circuit voltage is 12 times 2, 24 volts` | Slide 2: V_oc |
| `i x is 1 ampere, and the short-circuit current is 3 amperes` | Slide 2: shorted i_x and I_sc |
| `24 volts over 3 amperes, 8 ohms` | Slide 2: R_Th |
| `3 in parallel with 6, plus 4: 6 ohms` | Slide 2: the wrong R_Th |
| `i is 0.6 amperes, and v 1 is 12 volts` | Slide 3: open i and v_1 |
| `The open-circuit voltage is 10 i, 6 volts` | Slide 3: V_oc |
| `short-circuit current is 1 ampere` | Slide 3: I_sc |
| `6 volts over 1 ampere, 6 ohms` | Slide 3: R_Th |
| `9 ohms, which is wrong` | Slide 3: the wrong R_Th |
| `draws 3 amperes with the terminals open, and 2.5 amperes` | Slide 3: the dependent current |
| `minus 0.25 amperes` | Slide 4: i_test |
| `minus 4 ohms` | Slide 4: R_Th |
| `about 2.86 ohms` | Slide 4: the wrong R_Th |
| `supplies 1.5 watts and the resistors absorb 1.25 watts` | Slide 4: power balance |
| `14.14 volts at minus 45 degrees` | Slide 5: V_oc |
| `6.325 amperes at minus 71.57 degrees` | Slide 5: I_sc |
| `2.236 ohms at 26.57 degrees` | Slide 5: Z_Th |
| `0.4 minus j 0.2 mhos` | Slide 5: Y_N |
| `6.325 times 2.236 is 14.14` | Slide 5: V_Th = I_N Z_Th |
| `21.21 volts at minus 45 degrees` | Slide 6: V_oc |
| `4.472 amperes at 116.57 degrees` | Slide 6: capacitor current, shorted |
| `6.708 amperes at minus 63.43 degrees` | Slide 6: I_sc |
| `3.162 ohms at 18.43 degrees, or 3 plus j 1 ohms` | Slide 6: Z_Th |
| `2 plus j 2 ohms, which is wrong` | Slide 6: the wrong Z_Th |
| `ans: 12, unit: 'V'` | Your turn: V_oc |
| `ans: 3, unit: 'A'` | Your turn: I_sc |
| `ans: 4, unit: 'Ω'` | Your turn: R_Th |
| `data-ans="-5"` | Exit 1 |
| `data-ans="9"` | Exit 2 |
| `data-ans="2"` | Exit 3 |
| `data-ans="-53.13"` | Exit 4 |
| `Both give 0.5 A, 3 V and 1.5 W` | Experiment 1 |
| `R<sub>Th</sub> stays 6 Ω` | Experiment 2 |
| `24 V and<br>R<sub>Th</sub> = 9 Ω` | Experiment 3 |
| `i<sub>L</sub> = 12/(6 + 4) = 1.2 A` | Experiment 4 |
| `RTh = R.R4 + ((Rp + R.R3) / Rp) / (1 / Rp + o.g)` | Lab: R_Th by a test source |

## v2.0.0 (30 Dec 2026)

New page, played and approved by Doug (words above). Replaces v1.0.3 (v1.0.2 with links only, from the C15 v2.0.0 cascade) in Week 5. C15 (v2.0.1), C17 (v1.0.3), the rest of the C1 to C22 chain (links only) and the Roadmap (v2.0.8) follow the new file name; the Roadmap's C15 to C16 evidence now quotes the summary line the page has ("the three processes from the last lecture hold for every circuit here").

## v2.0.4
v2.0.4 — links only (Weeks 1–4 fix pass, round 3, 30 Dec 2026, on merging main's v2.0.3 into PR 290): its links follow the round-3 files of its neighbours. No teaching content changed; narration unchanged.
