# C27b · Completing the Square: slide spec v1.0.0 (repo copy for lecture_check)

> v1.0.0 (30 Dec 2026): a new short math lecture. Doug, sent from another chat with his Allow (11:57:48 UTC), briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C16b-C27b_v1.0.0.md`, and its update 1 (12:17:15 UTC: build from version 1798632970-298d, which adds the top bar that stays on screen and the Back to the lecture buttons). Demo release once the checks pass: ruling `2026-12-30_Doug_ruling_demo-release-as-each-is-ready.md` ("Yes, as each is ready"); the Director merges.

**Design standard:** Doug's page itself, claude.ai artifact 9kvBinNKNsDaVRL14CKBkW, version 1798632970-298d, 78,461 bytes, SHA-256 c8c45928deb8b9b2804dcf1f4abcfb7f8a2db05ad1fde7acbcc312a121b7eaac (fetched with the artifacts tools on 30 Dec 2026; the version is the one update 1 names). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Label:** C27b (free; nothing is renumbered).

**Placement:** Week 13, after C27 The Laplace Transform and Its Table and before C28 Inverse Laplace by Partial Fractions. Source folder `C27b_CompletingSquare/` with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_13/C27b_Completing_the_Square_v1.0.0.html`. Previous: C27; Next: C28.

## Structure (one scrolling page, three sections)

**Header** (stays on screen and marks the current section): "Completing the square"; buttons Lecture, Sliders, Your turn; Dark view. Light view first.

1. **Lecture** (97 sentences; each has its own lit equation, its area picture and, in parts 2 to 7, its line beside the picture). Nine part buttons that only jump: History (7), Two jobs (4), The square (7), Example 1 (13), Example 2 (16), Example 3 (14), Example 4 (13), Formula (17), Summary (6). **Play runs straight through from the first sentence to the last**; at the end the button reads "Play again".
   - History: the Babylonian tablet x² + x = 3/4, strip halved, corner 1/4, (x + 1/2)² = 1; al-Khwarizmi about 820, x² + 10x = 39, corner 25, (x + 5)² = 64; a time line with both.
   - Two jobs: not set equal to zero (change the form, keep the value) and equals zero (solve for s), side by side.
   - The square: s² and the strip bs; halve it, move one half; the missing corner (b/2)²; fill it: (s + b/2)².
   - Example 1: s² + 6s + 13 = (s + 3)² + 2² (13 tiles: 9 fill the corner, 4 are left as a 2 by 2 square); the check.
   - Example 2: 2s² + 12s + 26 = 2[(s + 3)² + 2²] (two copies; 18 of the 26 tiles fill two corners); the common mistake (take 9 away once: 17, check 35, not 26).
   - Example 3: s² + 6s + 5 = 0: add 9 to both sides, (s + 3)² = 4, s + 3 = ±2, s = −1 and −5, both checked.
   - Example 4: s² + 6s + 13 = 0: (s + 3)² = −4, s = −3 ± j2, shown in the complex plane; the 3 and the 2 of Example 1; a number in front is divided away.
   - Formula: a s² + b s + c = 0 in steps 1–8 to s = (−b ± √(b² − 4ac))/2a; the discriminant decides two real roots, one root twice, a complex pair.
   - Summary: the two jobs compared row by row; then move the sliders and try the three problems.
   - Step chips 1–8 beside the equation (Step 4, the step that differs, in red), "Step n." spoken at the start of a step. The lines earned so far stay beside the picture.
2. **Move it: what is left over?** (Sliders): s² + bs + c = (s + b/2)² ± what is left over, live; the area picture, the parabola (its vertex can be dragged) and the two roots on a real and an imaginary axis, all from the same b and c; sliders b (−8 to 8) and c (0 to 20), steps of 0.5; presets s² + 6s + 13, s² + 6s + 5, s² + 8s + 16, s² − 6s + 5, s² + 3s + 6; Watch c run out. The sentence under the pictures says what is left over, where the lowest point is and where the roots are.
3. **Your turn** (the exit check, L-6): three problems with Check, Hint (two levels), Show solution and Clear my answers; the area picture finishes itself when the answer is right. Answers kept in this browser (key `ece2003-c27b-work`).
   - s² + 6s + 9 as a square plus a number: (s + 3)² + 0;
   - s² − 4s + 1 = 0: s = 2 ± √3 = 3.73 or 0.27;
   - s² + 5s + 8 as a square plus a number: (s + 2.5)² + 1.75.

Each lower section has a Back to the lecture button; the lecture stays on the sentence the student left (going to a lower section stops Play).

**Narration:**
- One clip per sentence (97), voice en-GB-LibbyNeural at rate −15 % (the page's speechSynthesis rate 0.85, Libby first), from the page's spoken text (array S, third item, already respelled by the page), word for word.
- Each picture change starts with its sentence. After the clip ends the next sentence waits 1.4 s plus the sentence's extra hold h (the page's timing), or until the picture has stopped, whichever is later.
- With the voice off, every sentence plays on the page's own timers. One voice at a time.
- No spoken spelling was changed from the page.

## Differences from the page

- **Footer:** home link (ECE 2003 Circuit Analysis Lectures); Previous, C27 The Laplace Transform and Its Table; Next, C28 Inverse Laplace by Partial Fractions; "Week 13 · C27b" with the version badge; the version line. The page has no footer.
- **Title and version:** `<title>` "Completing the Square v1.0.0" (the page: "Completing the square"), `<meta name="version">`, header comment with owner line, badge and version line agree. The heading on the page stays "Completing the square".
- **Security header and a self-contained file:** CSP with script and style hashes; the Google font links removed and Inter (latin and greek, 500–700) and STIX Two Text (latin and greek, 500 and 500 italic) embedded with Google's unicode ranges; the claude:search meta removed. √ and ↔ are in no Google subset, so page and build both draw them in the fallback font.
- **Recorded clips** instead of the browser's voice (speechSynthesis), through one audio element. The page's window.__u test handle is not shipped.
- **Markup:** a small whitelisted builder (mk) instead of innerHTML; same elements and attributes. The page's own drawing-kit maker, also named mk, is named kit (nothing visible changes). The answer boxes' widths, a style attribute on the page, are set from data-w after building (the CSP blocks style attributes).
- **Storage keys:** the Dark view choice is kept under `ece2003-theme` (series key; the page does not keep it); the student's work under `ece2003-c27b-work` instead of the page's own short key. Stored answers fill the boxes only from a list, each as text of at most 12 characters (the page would spread a stored string over the boxes letter by letter).
- **u(t) ruling** (Queue `2026-12-31_Doug_ruling_u-of-t.md`): C27b states no final time-domain answer f(t) (its results are completed squares, roots in s and the quadratic formula), so nothing changes under the ruling.
- **Counter for the checker:** an off-screen "Sentence k of 97" (class `pos`), `data-p="lecture"` on the lecture, class `n` on Next. Nothing visible changes.
- **Light-view orange (contrast, smallest change):** orange text (b, the orange outputs) #c94700 (4.79:1 on white) instead of the page's #d94f00 (4.14:1), the shade of C16b, C25b and C26b. The drawings' orange text is already #c94700 on the page.
- **Dark view (contrast, smallest change; the light view is the page's):** in the drawings, blue #6c98ff instead of #3f6fff (blue text on the dark background 4.48:1; white on the blue fill 4.26:1) and the text on coloured fills #0c1016 instead of white (white on the red fill 3.06:1, on the green fill 2.84:1), the dark palette of C16b, C18b and C20b; the red Step 4 chip's text is the background colour (dark #0c1016; white on the dark red was 2.89:1; light unchanged, white).
- **Halo text:** the background-coloured outline copies behind labels carry aria-hidden, so a screen reader reads each label once. Under each haloed label a small background-coloured patch inside the halo records, for lecture_check, the background the halo paints there (as C16b).
- **Your turn pictures:** the svg is a block, so the line box under it no longer overflows the picture box (nothing visible changes).

Left out on purpose (not on the page; lecture_check did not ask for them): no "Before you start" or predict question, no exit ticket beyond Your turn, no Model panel, no worksheet file.

## Key numbers

Every value below was recomputed by `tests/independent_check_c27b.py` with exact fractions and sympy (completed squares expanded back, roots by the quadratic formula), and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `(${x} + ${fr('1','2')})${up('2')} = 1` | History: the tablet |
| `(${x} + 5)${up('2')} = 64` | History: al-Khwarizmi |
| `check:&ensp;9 + 4 = 13` | Example 1: (s + 3)² + 4, check |
| `2[${S3} + ${g('2')}${up('2')}]` | Example 2: the shifted-square form |
| `check:&ensp;2(9) + 8 = 26` | Example 2: check |
| `2(9) + 17 = 35, not 26` | Example 2: the common mistake |
| `${s} + 3 = 2,&ensp;${s} = −1` | Example 3: first root |
| `${s} + 3 = −2,&ensp;${s} = −5` | Example 3: second root |
| `25 − 30 + 5 = 0` | Example 3: check of −5 |
| `${s} = −3 ± ${j}2` | Example 4: the complex pair |
| `${S3} = −4` | Example 4: the negative square |
| `${s} = 2 ± √3 = 3.73 or 0.27` | Your turn 2 |
| `(${s} + 2.5)${up('2')} + 1.75` | Your turn 3 |
| `(${s} + 3)${up('2')} + 0` | Your turn 1 |
