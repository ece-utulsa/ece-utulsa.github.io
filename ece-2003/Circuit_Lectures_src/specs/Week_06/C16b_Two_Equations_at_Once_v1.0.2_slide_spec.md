# C16b · Two Equations at Once: Simultaneous Equations and Matrices: slide spec v1.0.0 (repo copy for lecture_check)

> v1.0.0 (30 Dec 2026): a new short math lecture, Week 6, before C17. Doug sent the page from another chat with his Allow (briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C16b-C27b_v1.0.0.md`, 11:57:48 UTC; update 1, 12:17:15 UTC, names the version to build). Parallel build by ruling `2026-12-30_Doug_ruling_parallel-builds_mesh-names_small-changes.md`. Draft PR; no merge without Doug's word in the session.

**Design standard:** Doug's page itself, claude.ai artifact CXAwH6HWUtRkezMm5tkKVe, version 1798632978-7ecb, 92,659 bytes, SHA-256 50d4eb2fa995bba6f6fcbb907f6c6bf29a8d2056a3f30f0f190286288610d916 (fetched with the artifacts tools on 30 Dec 2026; hash and size equal those in update 1). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Label:** C16b was free (no live lecture carries it); nothing is renumbered.

**Placement:** Week 6, first, before C17. Source folder `C16b_SimultaneousEquations/` with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_06/C16b_Two_Equations_at_Once_v1.0.2.html`. Previous: C16 Thévenin and Norton: Harder Cases; Next: C17 Node-Voltage Analysis.

## Structure (one scrolling page, four sections)

**Header** (stays on screen and marks the current section): "Two equations at once"; buttons Lecture, Slide, Aim, Your turn; Dark view. Light view first.

1. **Lecture** (148 sentences, one picture and one lit equation each), in three sittings and an extra part; Play stops at the end of each sitting ("Play part 2", "Play part 3", then "Play again"):
   - **1. Two lines:** History (6: the Nine Chapters counting board, matrix 1850, Cayley 1858), Lines (12: 3x + y = 9 and x + 2y = 8 cross at (2, 3)), Elimination (14: 5x = 10, x = 2, y = 3).
   - **2. The matrix:** Matrix (8: A X = K), Inverse (13: the eight numbered steps in letters), Example 1 (20: the same pair; determinant 5; K changed to 4 and 3 gives x = y = 1), Example 2 (13: 4x − y = 10, −2x + 3y = 0; determinant 10; x = 3, y = 2), Example 3 (13: x + 2y = 8, 2x + 4y = 10; determinant 0; parallel, and with 16 the same line).
   - **3. Complex numbers:** Example 4 (31: (1 + j2)x − jy = 6, −jx + (1 + j)y = 0; the guess x = 2, y = 1 misses; determinant j3; x = 2 − j2, y = 2; both checks), Summary (5).
   - **Extra:** Why it works (13: elimination in letters, Cramer's rule, A⁻¹A = identity for Example 1).
   - Step chips 1–8 beside the equation; step 4 (the determinant) in red. The lines earned so far stay beside the picture.
2. **Slide it:** the two lines and their crossing; drag a line or the crossing, or use six sliders (a, b, c, d from −5 to 5; e, f from −20 to 20; whole steps). Presets The lecture, Minus signs, New pair, Zero determinant; Turn them parallel. The equation box shows X = A⁻¹K live, or "no inverse" with the zero determinant. A crossing off the axes is shown by an arrow with its coordinates.
3. **Aim it:** drag the arrows x and y; each equation's two products add tip to tail and must land in the green ring. Pairs The lecture, Pair 2, Pair 3; Start over; Use the inverse.
4. **Your turn** (the exit check, L-6): three problems with Check, Hint (two levels), Show solution and Clear my answers; the picture appears when the answer is right. Answers kept in this browser (key `ece2003-c16b-work`).
   - 5x − 2y = 16, −2x + 4y = 0: determinant 16, x = 4, y = 2;
   - 2x − 3y = 6, −4x + 6y = 9: determinant 0, the lines never cross;
   - (2 + j)x − jy = 3, −jx + (2 − j)y = 9: determinant 6, x = 1 + j, y = 3 + j2.

Each lower section has a Back to the lecture button; the lecture stays on the sentence the student left (going to a lower section stops Play).

**Narration:**
- One clip per sentence (148), voice en-GB-LibbyNeural at rate −15 % (the page's speechSynthesis rate 0.85, Libby first), from the page's spoken text (array S, third item, already respelled by the page), word for word.
- Each picture change starts with its sentence. After the clip ends the next sentence waits 1.4 s plus the sentence's extra hold h (the page's timing), or until the picture has stopped, whichever is later.
- With the voice off, every sentence plays on the page's own timers. One voice at a time.
- No spoken spelling was changed from the page.

## Differences from the page

- **Footer:** home link (ECE 2003 Circuit Analysis Lectures); Previous, C16 Thévenin and Norton: Harder Cases; Next, C17 Node-Voltage Analysis; "Week 6 · C16b" with the version badge; the version line. The page has no footer.
- **Title and version:** `<title>` "Two Equations at Once: Simultaneous Equations and Matrices v1.0.0" (the page: "Two equations at once: simultaneous equations and matrices"), `<meta name="version">`, header comment with owner line, badge and version line agree.
- **Security header and a self-contained file:** CSP with script and style hashes; the Google font links removed and Inter (latin, 500–700) and STIX Two Text (latin, 500 and 500 italic) embedded with Google's unicode range; the claude:search meta removed. The superscript minus (⁻) is in no Google latin subset, so page and build both draw it in the fallback font.
- **Recorded clips** instead of the browser's voice (speechSynthesis), through one audio element.
- **Markup:** a small whitelisted builder (mk) instead of innerHTML; same elements and attributes. The answer boxes' widths, a style attribute on the page, are set from data-w after building (the CSP blocks style attributes).
- **Storage keys:** the Dark view choice is kept under `ece2003-theme` (series key); the student's work under `ece2003-c16b-work` instead of the page's `mx1`, so no other page on the site can collide with it.
- **Counter for the checker:** an off-screen "Sentence k of 148" (class `pos`), `data-p="lecture"` on the lecture, class `n` on Next. The three answer buttons of Your turn 2 carry `data-q` instead of the page's `data-p`, because the checker reads every `data-p` as a narrated player. Nothing visible changes.
- **Test lines removed:** the page's test object (TT) and `window.__u` are not shipped.
- **Light-view orange:** #c94700 (4.79:1 on white) instead of the page's #d94f00 (4.14:1) for the orange text (y, .o), the shade of C25b and C26b; the same #c94700 for orange text in the drawings (the page: #e05a00, 3.6:1) and for the y tile of step 8 (white on #e05a00 is 3.73:1). Orange lines and arrows keep the page's #e05a00. On the cream caption bars of Slide it and Aim it, orange text is #b84100 (4.98:1; #c94700 gives 4.31:1 there).
- **Lit letters:** while the yellow column bar covers x or y in the matrix picture (sentences 38–39), the letter is drawn in the page's dark ink, as every lit item on the page is (`.p.lit`); the page drew violet and orange on yellow (dark view 1.65:1).
- **Dark view Step 4 chip:** #d90012 behind the white "Step 4" (5.3:1), the red the page already uses for the step 4 line's chip; the page's dark red #ff6464 gives 2.89:1.
- **Halo text:** the background-coloured outline copies behind labels carry aria-hidden, so a screen reader reads each label once. Under each haloed label a small background-coloured patch inside the halo records, for lecture_check, the background the halo paints there (the checker measures text against shapes, not against text halos). Pixel comparison with and without the patch: at most 16 antialiased pixels per screen differ, by a few colour levels.
- **Your turn pictures:** the svg is a block, so the line box under it no longer overflows the 240 px picture box (nothing visible changes).

Left out on purpose (not on the page; lecture_check did not ask for them): no "Before you start" or predict question, no exit ticket beyond Your turn, no Model panel, no circuits drawn, no worksheet file.

## Key numbers

Every value below was recomputed by `tests/independent_check_c16b.py` with exact fractions and complex numbers, and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `5${yy} + ${z} = 24` | History: 3 × equation 2 − 2 × equation 1 |
| `36${z} = 99` | History: the board's last column |
| `${x} = 2,&ensp;${y} = 3` | Lines: the crossing |
| `5${x} = 10` | Elimination: what is left |
| `${T_} = 6 − 1 = 5` | Example 1: determinant |
| `${x} = (18 − 8)/5 = 2` | Example 1: x |
| `${y} = (−9 + 24)/5 = 3` | Example 1: y |
| `${x} = (2 · 4 − 1 · 3)/5 = 1` | Example 1 with K = 4, 3: x |
| `${y} = (−1 · 4 + 3 · 3)/5 = 1` | Example 1 with K = 4, 3: y |
| `${T_} = 12 − 2 = 10` | Example 2: determinant |
| `${x} = (30 + 0)/10 = 3` | Example 2: x |
| `${y} = (20 + 0)/10 = 2` | Example 2: y |
| `${T_} = 4 − 4 = 0: stop` | Example 3: determinant |
| `2${x} + 4${y} = 16` | Example 3: the first equation doubled |
| `2 + ${j}3` | Example 4: where the guess lands, equation 1 |
| `1 − ${j}` | Example 4: where the guess lands, equation 2 |
| `(1 + ${j}2)(1 + ${j}) = −1 + ${j}3` | Example 4: main diagonal |
| `${T_} = ${j}3` | Example 4: determinant |
| `${x} = 2 − ${j}2` | Example 4: x |
| `(6 + j6)/j3 = 2 − j2` | Example 4: x in the picture |
| `j6/j3 = 2` | Example 4: y in the picture |
| `2 − ${j}2 + ${j}4 + 4 = ` | Example 4: check of equation 1 |
| `determinant = 20 − 4 = 16` | Your turn 1: determinant |
| `${x} = (4 · 16 + 2 · 0)/16 = 4` | Your turn 1: x |
| `${y} = (2 · 16 + 5 · 0)/16 = 2` | Your turn 1: y |
| `determinant = 12 − 12 = 0` | Your turn 2: determinant |
| `determinant = 5 − (−1) = 6` | Your turn 3: determinant |
| `(6 + ${j}6)/6 = 1 + ${j}` | Your turn 3: x |
| `(18 + ${j}12)/6 = 3 + ${j}2` | Your turn 3: y |

## v1.0.0 (30 Dec 2026)

First release, from Doug's page (words above). C16 and C17 follow in their Previous and Next links only; index week list, Roadmap and its lectures.json add C16b.

## v1.0.2
v1.0.2 — links only (Weeks 1–4 fix pass, round 3, 30 Dec 2026, on merging main's v1.0.1 into PR 290): its links follow the round-3 files of its neighbours. No teaching content changed; narration unchanged.
