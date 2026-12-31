# C26b · Solving the Second-Order Differential Equation: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.3. Doug approved it in the differential-equation lectures task: 30 Dec, 5:49 AM CT, "very good - go forward with this", then "send the second order to Claude Code". His 6:11 AM CT note, "there is no way to get back to the lecture main body", gave the r2 page (a Back to the lecture button in every lower part and a top bar that stays on screen). At 12:25 UTC he ruled it a demo release once it is built and lecture_check passes (Director merges and publishes).

**Design standard:** the approved page itself, C26b_approved_page_r2.html (213,977 bytes, SHA-256 24b297a6a597c0ab83fa4de29611ccf5b8c5a093ba486e8323a854a8edb5fb96), from `00 Team/Queue/2026-12-30_ECE2003-C25b-C26b_back-to-lecture.zip` (artifact version 1798633041-028f). It is the first approved page (212,429 bytes, a87ba5dc…3904f8, from `2026-12-30_ECE2003-C26b_v2.0.0_package.zip`) plus the way back. The build matches it word for word and picture for picture, except for the items under "Differences from the approved page". Where this file and the page differ, the page governs.

**Status:** demo release on lecture_check PASS. Narration: 109 clips, en-GB-RyanNeural (the voice C26b was assigned), from the spoken column of narration_lines.tsv. No person has listened to them yet.

**Placement:** Week 12, after C26 and before C27, the same index entry as v1.0.3. Source folder `C26b_SecondOrderDE/`, with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_12/C26b_Solving_the_Second_Order_Differential_Equation_v2.0.1.html`.

## Structure (one scrolling page, six parts in this order)

**Header:** "Solving a second-order differential equation"; buttons Lecture, Example 2, Example 3, Your graph, Practice, Summary; Dark view. Light view first. The bar stays on screen at every width.

1. **Lecture** (62 sentences, one picture each): History, The question, Homogeneous part, the three cases, Particular part, The starts, Example. The equation box holds what the voice is saying, lit; the graph (and Euler's portrait in History) beside it.
   - Example: d²x/dt² + 2 dx/dt + 10x = 30, x(0) = 1, x′(0) = 0; s = −1 ± j3; B1 = −2, B2 = −2/3; peak 3.70 at t = π/3.
   - With 11 in the middle the roots are −1 and −10; 2√10 ≈ 6.32 is critical.
2. **Example 2** (20 sentences, eight numbered steps): 2 d²x/dt² + 10 dx/dt + 8x = 16, x(0) = 5, x′(0) = 0, overdamped. x = 2 + 4e^−t − e^−4t.
3. **Example 3** (20 sentences, the same eight steps): d²x/dt² + 4 dx/dt + 4x = 12, x(0) = 1, x′(0) = 1, critically damped. x = 3 − (2 + 3t)e^−2t.
4. **Your graph:** sliders for α (0.2 to 5, step 0.05), ω0 (2 to 4, step 0.5), x(0) (−1 to 5) and x′(0) (−3 to 3), and Sweep alpha. The curve, the case name, the written solution and the small drawing of the roots move together. The final value stays at 3.
5. **Practice:** three problems to solve and hand in, each with α, ω0², x_final, the case, roots or ωd, the constants and x(0.5):
   - Start below: x(0.5) = 1.80, overdamped;
   - Divide first: x(0.5) = 2.67, critically damped;
   - A moving start: x(0.5) = 2.64, underdamped.

   Each has Check, Hint, Show solution and Clear my answers, plus name, section, date and a written question. Answers are kept in the browser (key `c26b-second-order-worksheet`). Save writes the worksheet file, which students upload in Harvey before the first Week 13 class.
6. **Summary** (7 sentences): what we determined, beside the key equations, one fact lit per sentence.

Each lower part has a Back to the lecture button. It stops what is playing there and returns to the top, with the lecture on the step the student left.

**Narration:**
- The spoken column, word for word, one clip per sentence: Lecture 62, Example 2 twenty, Example 3 twenty, Summary seven.
- Each picture starts with its clip. The next sentence starts when the clip has ended and the picture has stopped moving.
- With the voice off, every sentence plays on the page's own timers.
- One voice at a time across the page.
- No spoken spelling was changed from the approved page's spoken column.

## Differences from the approved page

Kept from the lecture shell, fitted in without changing the six parts:

- **Footer:** a home link (ECE 2003 Circuit Analysis Lectures); Previous, C26 Second-Order RLC Circuits; Next, C27 The Laplace Transform and Its Table; "Week 12 · C26b" with the version badge; and the version line. The approved page has no footer.
- **Title and version:** these agree: `<title>` "Solving the Second-Order Differential Equation v2.0.0", `<meta name="version">`, the header comment with its owner line, the badge and the version line.
- **Security header and a self-contained file:**
  - Content-Security-Policy with script and style hashes.
  - The Google font links are removed. Inter (latin and greek, 500–700) and STIX Two Text (latin and greek, 500 and 500 italic) are embedded as data with Google's unicode ranges.
  - √, ∝ and ≠ are in no Google subset, so both the page and the build draw them in the fallback font.
  - The claude:search meta is removed.
- **Recorded clips:** the approved page speaks with the browser's voice (speechSynthesis). The build plays 109 recorded clips through one shared audio element.
- **Markup:** the page's scripts build their markup with a small whitelisted builder instead of innerHTML. The output is the same elements and attributes. The one inline style attribute (the Summary heading size) is moved into the stylesheet.
- **Halo text:** the white outline copies behind graph labels carry aria-hidden, so a screen reader reads each label once.
- **Saving the worksheet:**
  - The approved page tried a downloads service of the Claude app before the browser's own download. The build uses only the browser's download and releases the file link after 60 s.
  - The worksheet's own style tag is written with an escaped "<", so the lecture's style hash covers only the lecture's style.
- **Theme key:** the dark choice is kept under `ece2003-theme`, the key the series uses.
- **Counter for the checker:** each player has an off-screen "Sentence k of N" (class `pos`), a `data-p` name, and class `n` on its Next button, so lecture_check's walker can step it. Nothing visible changes.
- **Test lines removed:** the page's window test lines are not shipped.
- **Light-view orange:** #c94700 (4.79:1 on white) instead of the approved #d94f00 (4.14:1). It is the shade Doug chose for C25b v2.0.0 ("Darken the orange", 29 Dec 2026), so the two lectures match.

Left out on purpose (Doug had each taken out; lecture_check or the standard may expect them):

- No "Before you start" section, no exit ticket and no simple checks; the Practice part is the hand-in.
- No slides or stage chips of the series shell, no Model and assumptions panel, no circuits, no damping ratio or zeta, no general slope talk, and no mention of another lecture inside the teaching (the footer's Previous and Next are site navigation).
- No worksheet import: the page has no control to load a saved worksheet. Stored answers that are not text for a known box are left out.

## Key numbers

Every value below was recomputed by `tests/independent_check_c26b.py`, which steps each equation numerically rather than using its solution, and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `3.70 at t = π/3` | Lecture example: the peak and its time |
| `−1 ± ` | Lecture example: roots −1 ± j3 (α = 1, ωd = 3) |
| `1 − 3 = −2` | Lecture example: B1 = x(0) − x_final |
| `−2/3` | Lecture example: B2 |
| `−1 and −10` | Lecture: the roots with 11 in the middle |
| `2√10` | Lecture: the critical middle number |
| `6.32` | Lecture: 2√10 |
| `+ 5${s} + 4 = 0: −1, −4` | Example 2: the characteristic equation and its roots |
| `${x} = [2 + 4${E1} − ${E4}]` | Example 2: the solution |
| `3 − (2 + 3` | Example 3: the solution 3 − (2 + 3t)e^−2t |
| `−2, twice` | Example 3: the repeated root |
| `24/8 = 3` | Practice 1: x_final |
| `√(9 − 8)` | Practice 1: the roots −3 ± 1 |
| `= 1.80` | Practice 1: x(0.5) |
| `3-4*Math.exp(-1)+2*Math.exp(-2)` | Practice 1: x(0.5) the Check accepts |
| `9/9 = 1` | Practice 2: x_final after dividing by 2 |
| `= 2.67` | Practice 2: x(0.5) |
| `1+7.5*Math.exp(-1.5)` | Practice 2: x(0.5) the Check accepts |
| `40/20 = 2` | Practice 3: x_final |
| `√(20 − 4) = 4` | Practice 3: ωd |
| `(8 + 2(−2))/4 = 1` | Practice 3: B2 |
| `= 2.64` | Practice 3: x(0.5) |
| `2+Math.exp(-1)*(-2*Math.cos(2)+Math.sin(2))` | Practice 3: x(0.5) the Check accepts |
| `base(3,8,3,0,` | Practice 1: α, ω0², x_final, case the Check accepts |
| `base(3,9,1,1,` | Practice 2 |
| `base(2,20,2,2,` | Practice 3 |

## v2.0.0 (30 Dec 2026)

New page, approved by Doug (words above). Replaces v1.0.3 in Week 12. C25, C25b, C26, C27 to C32 and the Roadmap follow the new file name in their links only.


## v2.0.1
v2.0.1 — links only (round-2 fix round, part B, 30 Dec 2026): the links name C26 v1.0.7, C27 v1.0.6. No teaching content changed; narration unchanged.

## v2.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. In this differential-equation lecture the equation and the starts x(0), x′(0) stay as they were, only the final solutions carry u(t), and no extra line is added (spoken: "all times you of tee"). Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v2.0.1.
