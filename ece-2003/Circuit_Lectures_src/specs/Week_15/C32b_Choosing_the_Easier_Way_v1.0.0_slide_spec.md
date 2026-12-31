# C32b · Choosing the Easier Way: slide spec v1.0.0 (repo copy for lecture_check)

> v1.0.0 (31 Dec 2026): a new lecture after C32. Doug played the page and wrote, 30 Dec 2026, 14:21 UTC, in another chat (server-copied words): "Good to go for choosing the easier way". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C20b-C18b-C32-C32b.md` (item 4); mesh currents I₁, I₂ by ruling `2026-12-30_Doug_ruling_parallel-builds_mesh-names_small-changes.md` ("Yes to all three"). Demo release once the checks pass ("Yes, as each is ready"); the Director merges. u(t) on final time-domain answers by Doug's ruling of 30 Dec 2026, 23:37–23:44 UTC (`00 Team/Queue/2026-12-31_Doug_ruling_u-of-t.md`).

**Design standard:** Doug's page itself, claude.ai artifact CRigLuaxXRzf2LSeF3Zgak, version 1798642299-e00e, 86,559 bytes, SHA-256 3c12816521125bbfc6563fbd1c1361eaf90aabd3f823abf4029542b4f075de76 (fetched with the artifacts tools on 31 Dec 2026). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Label:** C32b (free; nothing is renumbered).

**Placement:** Week 15, after C32 Node-Voltage Analysis in the s-Domain; the last lecture of the series. Source folder `C32b_EasierWay/` with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_15/C32b_Choosing_the_Easier_Way_v1.0.0.html`. Previous: C32; Next: end of the series (C32's footer Next now names C32b).

**Doug's decisions this version carries:** count the unknowns before writing; one node line where node voltage leaves one unknown; parts in series as one branch; the easy 2 by 2 inverse (clear fractions, swap, change signs, divide), reused when sources change; a control line for a dependent source; mesh currents I₁, I₂; the page's voice (Libby, 0.85) and spoken spellings; final time answers carry u(t).

## Structure (one scrolling page, five sections)

**Header** (stays on screen and marks the current section): "Choosing the easier way"; buttons Lecture, Count, Sources, Slide k, Your turn; Dark view. Light view first.

1. **Lecture** (110 sentences; each has its own lit equation, its picture and, in parts 2–6 and 8, its lines beside the picture with step chips 1–6, Step 3 in red, Step 2 in red in the mesh part). Nine part buttons that only jump, grouped in six sittings; **Play stops at the end of each sitting** and then reads "Play part n"; after the last, "Play again".
   - 1 Count (9): circuit 1 (4/(s + 2) V, 3/s, 10, 4s, 2/(s + 1) V minus on top); mesh current: 2 unknowns; node voltage: 3 nodes − 2 known = 1.
   - 2 One equation: The equation (19), The current (10): steps 1–6 for V_B; (20s² + 6s + 15)V_B = 20s²V_A + 15V_C; I_o = s/(20s² + 6s + 15) [(8s + 20)/(s + 2) + 10/(s + 1)]; the time curve against the mesh-current curve.
   - 3 One branch: One branch (17), Back to time (8): circuit 2 (2 A, 1 Ω, 1/s, 1 Ω + s in series with a 1 V source); V_A[(s + 1)² + 1] − V_C = 2(s + 1); V_A = (2s + 1)/[(s + 1)² + 1]; v_o = e^{−t}(2 cos t − sin t) u(t) V; starts at 2 V.
   - 4 Two unknowns: Easy inverse (17), New sources (5): mesh lines of circuit 1; first row times s; determinant 40s² + 12s + 30; the inverse; I₁ = I_o; a step of 4 V with the right source off: I₁ = 4(4s + 10)/(40s² + 12s + 30).
   - 5 Dependent source (19): 12/s V, 1 Ω, 2/s, 1 Ω, source 2I; control line I = V_A − V_B; V_B = 72/[s(s + 8)]; v_o = (9 − 9e^{−8t}) u(t) V; pole −8; without it pole −4 and 6 V; check at the end: I = 3 A, 9 V.
   - 6 Choose: Which way? (6): the table "you see / you do"; then count below.
2. **Count: which nodes are still unknown?**: four circuits (Circuit 1, Circuit 2, Dependent source, A new one); tap a node or use the node buttons; feedback names known nodes and series nodes; the tally of node voltage against mesh current; Start over, Show me. Back to the lecture.
3. **Sources: change them, and the inverse stays**: the inverse and source column of circuit 1 with shared R (2–30 Ω); left source 4/(s + 2), 4/s or off; right source 2/(s + 1), 2/s or off; the current from the inverse (yellow) and from one node line (red) agree. Back to the lecture.
4. **Slide k: what a dependent source does**: k from −1 to 3 in steps of 0.25; V_o = 24(1 + k)/[s(s + 4 + 2k)], v_o = 12(1 + k)/(2 + k)·(1 − e^{−(4 + 2k)t}) u(t) V, the pole, the k = 0 curve; presets The lecture, No dependent source, k = −1; Sweep k. Back to the lecture.
5. **Your turn** (the exit check, L-6): two problems with Check, Hint (two levels), Show solution and Clear my answers; the time curve appears when right. Answers kept in this browser (key `ece2003-c32b-work`).
   - one node line: V_B = 24(s + 2)/[s(s² + 4s + 8)], settles at 6 V;
   - mesh current: determinant 2(s² + 5s + 6), I₂ = 10/[(s + 2)(s + 3)], i₂ = 10(e^{−2t} − e^{−3t}) u(t) A.

**Narration:**
- One clip per sentence (110), voice en-GB-LibbyNeural at rate −15 % (the page's speechSynthesis rate 0.85, Libby first), from the page's spoken text (array S, third item, already respelled by the page), word for word, except clips 62 and 100 (u(t), below).
- After the clip ends the next sentence waits 1.4 s plus the sentence's extra hold h, or until the picture has stopped, whichever is later (the page's timing). With the voice off, every sentence plays on the page's own timers. One voice at a time.

## Differences from the page

- **u(t) on final time-domain answers** (Doug's ruling): on screen, the equations and side lines of sentences 62 and 100 (v_o = e^{−t}(2 cos t − sin t) u(t) V; v_o = (9 − 9e^{−8t}) u(t) V), the Slide k answer, and the last line of Your turn 2's solution (i₂ = 10(e^{−2t} − e^{−3t}) u(t) A). In the voice, captions 62 and 100 add "The whole answer is times u(t)." (spoken "times you of tee", as C32 v2.0.0). Kept as given: v_o(0⁺) = 2 V, the end values (6 V, 9 V, 3 A), the source values. Nothing is worded as if a quantity were zero before 0.
- **Footer:** home link; Previous, C32 Node-Voltage Analysis in the s-Domain; Next: end of the series; "Week 15 · C32b" with the version badge; the version line. The page has no footer.
- **Title and version:** `<title>` "Choosing the Easier Way v1.0.0" (the page: "Choosing the easier way: circuits in the s-domain"), `<meta name="version">`, header comment with owner line, badge and version line agree. The heading stays "Choosing the easier way".
- **Security header and a self-contained file:** CSP with script and style hashes; Google font links removed, Inter and STIX Two Text (latin and greek) embedded, the files of C27b; the claude:search meta removed.
- **Recorded clips** instead of the browser's voice, through one audio element. The page's window.__u and its TT test object are not shipped.
- **Markup:** a small whitelisted builder (mk) instead of innerHTML; same elements and attributes. The answer boxes' widths are set from data-w (the CSP blocks style attributes).
- **Storage keys:** Dark view under `ece2003-theme` (series key); the work under `ece2003-c32b-work` instead of the page's short key; stored answers fill the boxes only from a list, at most 12 characters each.
- **Contrast (lecture_check 10), smallest changes, as C18b v1.0.0 (PR 299) for the same page family:**
  1. orange text in the drawings ("k = 0" on Slide k): light #c94700 (4.79:1) in place of #e05a00 (3.73:1); dark as the page;
  2. dimmed node and mesh labels (the page's 0.35 opacity: 1.70–1.87:1): drawn at full strength in the page's soft grey (#5a6572 light, #aab4c0 dark); the dots and loops stay dimmed;
  3. Count, before the count is done: "mesh current" and "?" in the soft grey at full strength in place of 0.35 opacity (1.93:1, 2.26:1);
  4. halo copies behind labels carry aria-hidden, with a small background patch under each haloed label for lecture_check (as C16b, C18b, C27b); nothing visible changes;
  5. dark view: the yellow of lit parts and of the merged branch in the circuit #846900 in place of #ffd400 (light labels on it 3.15:1 and 3.32:1);
  6. dark view: the red Step chip #d90012 in place of #ff6464 (white on it 2.89:1);
  7. dark view: red names in the caption bar #ff8080 in place of #ff6464 (4.32:1 on #3a3413).
- **Counter for the checker:** an off-screen "Sentence k of 110" (class `pos`), `data-p="lecture"`, class `n` on Next. Nothing visible changes.

Left out on purpose (not on the page; lecture_check did not ask for them): no "Before you start" or predict question, no exit ticket beyond Your turn, no Model panel, no worksheet file.

## Key numbers

Every value below was recomputed by `tests/independent_check_c32b.py` (sympy, from the element laws) and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `3 nodes − 2 known = 1` | Count: one unknown by node voltage |
| `20${z2} + 6${z} + 15` | Circuit 1: the bracket of V_B after × 60s |
| `40${z2} + 12${z} + 30` | Circuit 1: determinant of the mesh matrix (first row × s) |
| `p1:'40s² + 112s + 30',p2:'100s',dt:'40s² + 12s + 30'` | the two diagonals and the determinant |
| `2(${z} + 2) + ${z}(${z} + 2) + 4` | Your turn 1: node B after × 4(s + 2) |
| `at the end: 12 · 2/(2 + 2) = 6 V` | Your turn 1: final value |
| `= 2(${z2} + 5${z} + 6) = 2(${z} + 2)(${z} + 3)` | Your turn 2: determinant |
| `${I2} = 10/[(${z} + 2)(${z} + 3)]` | Your turn 2: I₂ |
| `${fr('72',` | Dependent source: V_B = 72/[s(s + 8)] |
| `${I} = 12 − 9 = ` | Dependent source: I at the end, 3 A |
| `3(3)(1) = ` | Dependent source: 9 V at the end |
| `(2 cos ${t_} − sin ${t_}) ${i('u')}(${t_}) V` | Circuit 2: v_o(t) with u(t) |
| `(9 − 9${i('e')}${up('−8'+t_)}) ${i('u')}(${t_}) V` | Dependent source: v_o(t) with u(t) |
| `[['a','first number',2],['b','middle coefficient',4],['c','last coefficient',8],['d','final value in volts',6]]` | Your turn 1 answers |
| `[['a','middle coefficient',5],['b','last coefficient',6],['c','top number',10]]` | Your turn 2 answers |
