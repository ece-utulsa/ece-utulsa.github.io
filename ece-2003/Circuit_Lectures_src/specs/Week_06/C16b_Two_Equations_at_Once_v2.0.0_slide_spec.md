# C16b · Two Equations at Once: Solving Equations with Matrices: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a rework that replaces the live C16b (v1.0.5) in Week 6. Doug, relayed with his Allow (20:17 UTC): "c16b does not show how to use matrices to solve equations. It does not show the student anything." Asked whether the rework should go to Claude Code: "Send it". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C16b_v2.0.0.md`; ruling `2026-12-30_Doug_ruling_C16b-v2.0.0-go-live.md` ("Yes, go live": demo release once the checks pass). A new script, not an edit of v1.0.x. Elimination, the letter proof and Aim it are left out on purpose, as on the page.

**Design standard:** Doug's page itself, claude.ai artifact CXAwH6HWUtRkezMm5tkKVe, version 1798659938-67fe, 96,166 bytes, SHA-256 cece1b3042436f469a5c3f730e39c2a7460a85f1b4135192a89fbe1489ab0315 (fetched with the artifacts tools on 30 Dec 2026; the version is the one the briefing names). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Label:** C16b, as before; nothing is renumbered.

**Placement:** Week 6, first, before C17 (the place of v1.0.5, which is deleted). Source folder `C16b_SimultaneousEquations/` with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_06/C16b_Two_Equations_at_Once_v2.0.0.html`. Previous: C16 Thévenin and Norton: Harder Cases; Next: C17 Node-Voltage Analysis.

## Structure (one scrolling page, four sections)

**Header** (stays on screen and marks the current section): "Two equations at once: the matrix way"; buttons Lecture, Build, Slide, Your turn; Dark view. Light view first.

1. **Lecture** (84 sentences, one picture and one lit equation each), in ten parts shown in four groups. **Play runs straight through from the first sentence to the last, with no stop between parts**; the part buttons only jump; at the end the button reads "Play again".
   - **1. Write the matrix:** See it once (4: 3x + y = 9 and 2y = 8 − x; the whole method once; the four steps), Write the matrix (13: line up, the columns light up, A, X and K filled row by row, A X = K, multiplying back gives the equations).
   - **2. Solve it:** Solve by hand (17: no division by a matrix, the inverse, X = A⁻¹K; the 2 by 2 inverse: diagonals 6 and 1, determinant 5, swap, signs, 1 over 5; times K: x = 2, y = 3; the checks; the graph crossing at 2 and 3), Solve by calculator (8: matrix menu, A 2 × 2, K 2 × 1, A⁻¹ × K, enter: 2 and 3; the setup is your job; check; an equation solver asks for the same numbers).
   - **3. More examples:** Minus signs (7: 4x − y = 10, 3y = 2x; x = 3, y = 2), No answer (6: x + 2y = 8, 2x + 4y = 10; singular matrix; determinant 4 − 4 = 0; parallel lines; with 16 the same line; go back to step 1), Three unknowns (14: a circuit with V_A, V_B, V_C; A 3 by 3 with the source row 1, 0, 0; K = 12, 0, 0; 12, 4, 2 V; checks; a 24 V source doubles every voltage), AC numbers (8: (1 + j2)x − jy = 6∠0°, −jx + (1 + j)y = 0; complex mode and degrees; x = 2.83∠−45°, y = 2∠0°; 2 − j2 is the same number; the check).
   - **4. Wrap up:** History (2: the Nine Chapters counting board; matrix 1850; Cayley 1858), Summary (5: the four steps; your turn).
   - Step chips 1–4 beside the equation (Step n spoken at the start of a step). The lines earned so far stay beside the picture.
2. **Build it** (you fill the boxes, the calculator solves): six sets (Warm up, Out of order, Minus signs, A missing unknown, Node voltages, Mesh currents); type each equation's numbers into its row of A and K; a row turns green when it is its equation (or that equation times any number but 0), red when not, with feedback (signs, another row, line up first); the calculator picture shows what was typed and solves it when every row is right. Hint, Fill it for me, Clear, Next one.
3. **Slide it** (see the inverse work on any two lines): the two lines and their crossing; drag a line or the crossing, or use six sliders (x, y and K of each equation: −5 to 5 and −20 to 20, whole steps). Presets The lecture, Minus signs, New pair, Zero determinant; Turn them parallel. The box shows X = (1/det) [d −b; −c a] K live, or "no inverse" with a zero determinant. A crossing off the axes is shown by an arrow with its coordinates.
4. **Your turn** (the exit check, L-6): three problems with Check, Hint (two levels), Show solution and Clear my answers; the picture appears when the answer is right. Answers kept in this browser (key `ece2003-c16b-v2-work`).
   - 4x + y = 9, 3y = 2x + 13, by hand: determinant 14, x = 1, y = 5;
   - 2x − 3y = 6, −4x + 6y = 9: determinant 0, the lines never cross;
   - V_A = 14 with the node equations of V_B and V_C, with the calculator: V_B = 9 V, V_C = 6 V.

Each lower section has a Back to the lecture button; the lecture stays on the sentence the student left (going to a lower section stops Play).

**Narration:**
- One clip per sentence (84), voice en-GB-LibbyNeural at rate −15 % (the page's speechSynthesis rate 0.85, Libby first), from the page's spoken text (array S, third item, already respelled by the page), word for word.
- Each picture change starts with its sentence. After the clip ends the next sentence waits 1.4 s plus the sentence's extra hold h (the page's timing), or until the picture has stopped, whichever is later.
- With the voice off, every sentence plays on the page's own timers. One voice at a time.
- No spoken spelling was changed from the page.

## Differences from the page

- **Footer:** home link (ECE 2003 Circuit Analysis Lectures); Previous, C16 Thévenin and Norton: Harder Cases; Next, C17 Node-Voltage Analysis; "Week 6 · C16b" with the version badge; the version line. The page has no footer.
- **Title and version:** `<title>` "Two Equations at Once: Solving Equations with Matrices v2.0.0" (the page: "Two equations at once: solving equations with matrices"), `<meta name="version">`, header comment with owner line, badge and version line agree.
- **Security header and a self-contained file:** CSP with script and style hashes; the Google font links removed and Inter (latin, 500–700) and STIX Two Text (latin, 500 and 500 italic) embedded with Google's unicode range; the claude:search meta removed. The superscript minus (⁻) is in no Google latin subset, so page and build both draw it in the fallback font.
- **Recorded clips** instead of the browser's voice (speechSynthesis), through one audio element.
- **Markup:** a small whitelisted builder (mk) instead of innerHTML; same elements and attributes. Two style attributes of the page (the Your turn answer widths and the grid of the Build boxes) are set from data-w and data-g after building (the CSP blocks style attributes).
- **Storage keys:** the Dark view choice is kept under `ece2003-theme` (series key); the student's work under `ece2003-c16b-v2-work` instead of the page's `mx2`. Not v1.0.x's `ece2003-c16b-work`: its fields (three problems, seven boxes, no Build sets) differ.
- **Counter for the checker:** an off-screen "Sentence k of 84" (class `pos`), `data-p="lecture"` on the lecture, class `n` on Next. The three answer buttons of Your turn 2 carry `data-q` instead of the page's `data-p`, because the checker reads every `data-p` as a narrated player. Nothing visible changes.
- **Test lines removed:** the page's test object (TT) and `window.__u` are not shipped.
- **Light-view orange (contrast, smallest change):** #c94700 (4.79:1 on white) instead of the page's #d94f00 (4.14:1) for orange text (y, .o), the shade of C25b and C26b; the same #c94700 for orange text in the drawings, including the y letters inside equations drawn in the pictures (the page: #e05a00, 3.73:1), and for orange tiles with white text (the y answer tile; white on #e05a00 is 3.73:1). Orange lines keep the page's #e05a00.
- **Lit columns (contrast):** the light fill of the columns that light up one after the other (sentences 9 and 60) is #f7f8fa instead of the page's #eef1f5, where red and green text gave 4.43:1 and 4.46:1 (now 4.73:1 and 4.76:1; orange 4.51:1). Dark view unchanged.
- **Lit letters (contrast):** while the yellow bar runs down X (sentences 16–17, multiplying across a row and down X), a letter it covers is drawn in the page's dark ink, as every lit item on the page is (`.p.lit`); the page drew violet and orange on yellow (dark view 1.65:1 and 1.63:1, light 2.60:1).
- **Halo text:** the background-coloured outline copies behind labels carry aria-hidden, so a screen reader reads each label once. Under each haloed label a small background-coloured patch inside the halo records, for lecture_check, the background the halo paints there (as v1.0.x).
- **Your turn pictures:** the svg is a block, so the line box under it no longer overflows the 240 px picture box (nothing visible changes).

Left out on purpose (not on the page; lecture_check did not ask for them): no "Before you start" or predict question, no exit ticket beyond Your turn, no Model panel, no worksheet file. Elimination, the letter proof and Aim it are not brought back.

## Key numbers

Every value below was recomputed by `tests/independent_check_c16b.py` with exact fractions and complex numbers (Gaussian elimination, not the page's inverse recipe), and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `determinant = 6 − 1 = 5` | Example 1: determinant |
| `${x} = (18 − 8)/5 = 2` | Example 1: x |
| `${y} = (−9 + 24)/5 = 3` | Example 1: y |
| `'−1 · 9 = −9','3 · 8 = 24','−9 + 24 = 15','15/5 = 3'` | Example 1: the bottom row of A⁻¹K |
| `3(2) + 3 = 9` | Example 1: check 1 |
| `2(3) = 8 − 2` | Example 1: check 2 |
| `${x} = 3,&ensp;${y} = 2` | Example 2: answer |
| `4(3) − 2 = 10` | Example 2: check |
| `determinant = 4 − 4 = 0` | Example 3: determinant |
| `${VA} = 12 V, ${VB} = 4 V, ${VC} = 2 V` | Example 4: node voltages |
| `−12 + 16 − 4 = 0` | Example 4: check at B |
| `source 24 V: 24 V, 8 V, 4 V` | Example 4: 24 V source |
| `${x} = 2.83∠−45°` | Example 5: x |
| `${y} = 2∠0°` | Example 5: y |
| `(−2 − ${j}2) + (2 + ${j}2) = 0` | Example 5: check |
| `A:[[1,0,0],[-1,3,-1],[0,-1,2]],K:[20,0,0],X:[20,8,4]` | Build it: node voltages |
| `A:[[5,-2],[-2,4]],K:[16,0],X:[4,2]` | Build it: mesh currents |
| `'determinant = 12 − (−2) = 14'` | Your turn 1: determinant |
| `${y} = (18 + 52)/14 = 5` | Your turn 1: y |
| `'determinant = 12 − 12 = 0'` | Your turn 2: determinant |
| `${VA} = 14 V,&ensp;${VB} = 9 V,&ensp;${VC} = 6 V` | Your turn 3: node voltages |
