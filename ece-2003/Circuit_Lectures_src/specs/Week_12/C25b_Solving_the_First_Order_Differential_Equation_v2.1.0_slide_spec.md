# C25b · Solving the First-Order Differential Equation: slide spec v2.1.0 (repo copy for lecture_check)

> v2.0.0 (29 Dec 2026): a new page replaces v1.0.1. Doug approved it in the differential-equation lectures task: 29 Dec, 7:50 AM CT, "Yes, build the rest"; 7:51 AM CT, "that was a perfect lecture - this is our standard for the DE lectures" (about the graph lecture, now the Lecture part); 8:07 AM CT, "Send to Claude Code". That covers the build and a draft PR, not a merge or publishing.

**Design standard:** the approved page itself, C25b_approved_page.html (183,317 bytes, SHA-256 608692384280c691d329e7d0c8923ee1be0403ff9636912be5b7d5e543ba6ea3), from the package `00 Team/Queue/2026-12-29_ECE2003-C25b_v2.0.0_package.zip` (the same page as artifact 1f5e1498-53da-43c1-a210-4dcf7a6adbe5, version 1798552747-4b2a). The build matches it word for word, picture for picture and pixel for pixel, except for the items under "Differences from the approved page" below. Where this file and the page differ, the page governs.

**Status:** draft. Narration: 63 clips, en-GB-LibbyNeural, from the spoken column of narration_lines.tsv. No person has listened to them yet.

**Placement:** Week 12, after C25 and before C26, the same index entry as v2.0.0. Source folder `C25b_FirstOrderDE/`, with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_12/C25b_Solving_the_First_Order_Differential_Equation_v2.0.1.html`.

## Structure (one scrolling page, five parts in this order)

**Header:** "Solving a first-order differential equation"; buttons Lecture, Example 2, Your graph, Practice, Summary; Dark view. Light view first.

1. **Lecture** (47 sentences, one picture each): History (7), The question (10), Homogeneous part (12), Particular part (5), The start (6), Example (7). The equation box at the top holds what the voice is saying, lit; the graph (and Euler's portrait in History) beside it. Play, Back, Next, Voice on, and the six part buttons.
2. **Example 2** (9 sentences): 2 dx/dt + 8x = 12, x(0) = 3.5. Divide by 8, read T_C = 0.25 s and x_final = 1.5, s = −4, K = 2, check, x(0.25) = 2.24. The side panel builds line by line.
3. **Your graph:** sliders for T_C (0.1 to 1 s), x_final and x(0) (−2 to 5); the equation, x(t), s, K and x(T_C) live.
4. **Practice:** three problems to solve and hand in (Start below; Divide first; Read it from the graph), each with T_C, x_final, K and x at a time; Check (2 % or 0.006), Hint and Show solution (students may use it). Name, section and date; one written question (put problem 2's answer back into 3 dx/dt + 6x). Answers kept in the browser (key `c25b-first-order-worksheet`). Save writes first-order-worksheet.html, which students upload in Harvey before the first Week 13 class.
5. **Summary** (7 sentences): what we determined (six facts and "Another way", separation of variables) beside the key equations, one fact lit per sentence.

**Narration:** the spoken column of narration_lines.tsv, word for word, one clip per sentence (Lecture 47, Example 2 nine, Summary seven). Each picture starts with its clip; the next sentence starts when the clip has ended and the picture has stopped moving. Voice off plays every sentence on the page's own timers. One voice at a time across the page. No spoken spelling was changed from the approved page's spoken column.

## Differences from the approved page

Kept from the lecture shell, fitted in without changing the five parts:

- **Footer:** a home link (ECE 2003 Circuit Analysis Lectures), Previous C25 First-Order RC and RL Circuits and Next C26 Second-Order RLC Circuits, "Week 12 · C25b" with the version badge, and the version line. The approved page has no footer.
- **Title and version:** `<title>` "Solving the First-Order Differential Equation v2.0.0" (the approved page's title had no version), `<meta name="version">`, the header comment with the owner line, the badge and the version line agree.
- **Security header and self-contained file:** Content-Security-Policy with script and style hashes; the Google font links are removed and Inter (latin, 500–700) and STIX Two Text (latin, 500 and 500 italic) are embedded as data; the claude:search meta is removed. The look was compared side by side (identical pixels in all but a handful of antialiased corner pixels).
- **Recorded clips:** the approved page speaks with the browser's voice (speechSynthesis); the build plays the 63 recorded clips, one shared audio element.
- **Markup:** the page's scripts build their markup with a small whitelisted builder instead of innerHTML; the output is the same elements and attributes. The two inline style attributes are moved into the stylesheet.
- **Saving the worksheet:** the approved page tried a downloads service of the Claude app before the browser's own download; the build uses only the browser's download, and releases the file link after 60 s. The worksheet's own style tag is written with an escaped "<" so the lecture's style hash covers only the lecture's style.
- **Theme key:** the dark choice is kept under `ece2003-theme`, the key the ECE 2003 series uses; the approved page did not keep it between visits.
- **Counter for the checker:** each player has an off-screen "Sentence k of N" (class `pos`) and its Next button has class `n`, so lecture_check's walker can step it. Nothing visible changes.
- **Test lines removed:** the approved page's `window.__u`/`window.__u2` and the source's `window.__t`/`window.__r` lines are not shipped.

Left out on purpose (Doug had each taken out; lecture_check or the standard may expect them):

- No "Before you start" section, no exit ticket and no simple checks; the Practice part is the hand-in.
- No slides or stage chips of the series shell, no Model and assumptions panel, no circuits, no other right sides, no general slope talk, and no mention of another lecture inside the teaching (the footer's Previous and Next are site navigation).
- No worksheet import: the page has no control to load a saved worksheet; stored answers that are not text for a known box are left out.

## Key numbers

Every value below was recomputed by `tests/independent_check_c25b.py` (stepping each equation numerically, not from its solution) and appears in the built file as written here.

| In the file | What it is |
|---|---|
| `2.718` | e (Lecture, History) |
| `<sup>−1</sup> = 0.37` | e^−1: 37 % of the gap left after one time constant |
| `<sup>−2</sup> = 0.14` | e^−2 |
| `<sup>−5</sup> = 0.007` | e^−5: under 1 % after five time constants |
| `1 − 3 = −2` | Lecture example: K = x(0) − x_final |
| `= 2.26` | Lecture example: x(0.5) = 3 − 2e^−1 |
| `+ ${x} = 1.5` | Example 2 divided: 0.25 dx/dt + x = 1.5 |
| `−1/0.25 = −4` | Example 2: s |
| `3.5 − 1.5 = 2` | Example 2: K |
| `is 2.24` | Example 2: x(0.25) |
| `= 3.59` | Practice 1: x(0.4) = 4 − 3e^−2 |
| `= 2.82` | Practice 2: x(0.25) = 1 + 3e^−0.5 |
| `−1 + 0.632(4) = 1.53` | Practice 3: the graph's value at one time constant |
| `= 2.46` | Practice 3: x(0.8) = 3 − 4e^−2 |
| `v:[.2,4,-3,` | Practice 1: T_C, x_final, K the Check accepts |
| `v:[.5,1,3,` | Practice 2 |
| `v:[.4,3,-4,` | Practice 3 |

## v2.0.0 (29 Dec 2026)

New page, approved by Doug (words above). Replaces v1.0.1 in Week 12. C25, C26, C26b to C32 and the Roadmap follow the new file name in their links only.

## Colour change after the draft
Doug, 29 Dec 2026: "Darken the orange". The light-view orange is #c94700 (4.79:1 on white) instead of the approved #d94f00 (4.14:1), to meet the 4.5:1 text rule. Nothing else changed.

## v2.0.1 (30 Dec 2026): Back to the lecture
Doug, 30 Dec 2026, 6:11 AM CT: "there is no way to get back to the lecture main body". The change is the one Doug's team made in the approved source (`00 Team/Queue/2026-12-30_ECE2003-C25b-C26b_back-to-lecture.zip`, C25b_change/: index.diff.txt and rest.diff.txt), applied to the v2.0.0 source line for line; the build's site additions, the darkened orange and the CSP are kept.
- A "Back to the lecture" button in every lower part: at the right end of the control row in Example 2 and the Summary, in the yellow bar under Your graph, and beside the Practice heading.
- It stops whatever is playing in that part, goes to the top and leaves the lecture on the step the student left; Play then goes on from there.
- The top bar stays on screen at every width; on narrow screens only the row of part buttons stays, with "Lecture" pinned at its left.
- No words, equations, numbers, curves or narration lines changed; no clip was recorded again. C25 v1.0.4, C26 v1.0.5, the Roadmap v2.0.5 and the index follow the new file name.

## v2.1.0 (31 Dec 2026): final answers carry u(t)

Doug (Queue 2026-12-31_Doug_ruling_u-of-t.md): "Fix u(t) that way"; "in circuits we work with one-sided functions. The Circuit may have initial conditions and sources operating before the t=0 point, but we are interested in what happens after t=0"; "Yes go live". Every final time-domain answer (the result of an inverse transform or a circuit solution) is written with u(t), e.g. [5 − 2e^(−2t)] u(t) A, on screen, in the side panels, the lab readout, the problems and the lab answers, and in the narration ("times u of t"). "for t > 0" / "t ≥ 0" on a final answer becomes u(t). Kept as they were: initial conditions, source labels, transform pairs and s-domain expressions. In this differential-equation lecture the equation and the starts x(0), x′(0) stay as they were, only the final solutions carry u(t), and no extra line is added (spoken: "all times you of tee"). Nothing is worded as if a quantity were zero before t = 0. Everything else in this spec is unchanged from v2.0.1.
