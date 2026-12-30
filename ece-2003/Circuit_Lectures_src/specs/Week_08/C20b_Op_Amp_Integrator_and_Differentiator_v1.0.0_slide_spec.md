# C20b · Op-Amp Integrator and Differentiator: slide spec v1.0.0 (repo copy for lecture_check)

> v1.0.0 (30 Dec 2026): a new lecture, Week 8 after C20. Doug played the page and wrote, 30 Dec 2026, 14:21 UTC, in another chat (server-copied words): "Good to go on the op amp integrator and differentiator". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C20b-C18b-C32-C32b.md` (item 1). Ruling `2026-12-30_Doug_ruling_demo-release-as-each-is-ready.md`: it goes live as a demo release once its checks pass; the Director merges after verifying.

**Design standard:** the page itself, claude.ai artifact "Op-amp integrator and differentiator" (https://claude.ai/artifact/VNxnTa6jwzXvkUWRGXVzct), version 1798636255-a134, index.html 86,445 bytes, SHA-256 67ce669419e616c5b189af00690263988033fdecb9ae614e88184ea5226dba1c (recorded when the build started, and checked again before the push). Its op-amp schematics are drawn by its own code (`okit`, `oa`), kept unchanged.

**Status:** demo release once lecture_check passes (Doug's ruling); the gates follow. Narration: 93 clips, en-GB-LibbyNeural at rate −15 % (the page's own first voice choice, "Libby", at its rate 0.85), one per sentence of the page's spoken text. No person has listened to the recorded clips yet.

**Placement:** Week 8, directly after C20 Op-Amp Circuits in the index week list, the Roadmap (Phase 3) and the Previous/Next links (C20 → C20b → C21). The label C20b was free. Source folder `C20b_IntDiff/`, with its own page layout (`page.html`); no shared shell or circuit core.

## Structure (one scrolling page)

**Top bar (stays on screen):** "Op-amp integrator and differentiator"; Lecture, Draw, Frequency, Your turn; Dark view. Light view first.

**Lecture** (one player, 93 sentences in six sittings; Play stops at the end of each and offers the next): the equation bar with the term being spoken lit in yellow (and a Step chip), the circuit (or the circuit over a plot, or the node-N line built from tiles), the side lines earned so far, the caption, Play, Back, Next, Voice on, and the part buttons grouped by sitting.
- **1. Integrator:** Swap one part (6): the inverting circuit; a capacitor in the feedback makes an integrator, at the input a differentiator; i_C = C dv_C/dt. The equation (14): the five steps for the integrator, dv_o/dt = −v_s/(R_in C), v_o(t) = v_o(0) − (1/(R_in C)) ∫ v_s dt, the supply check.
- **2. Two inputs:** Constant input (9): 2 V, R_in C = 1 ms, 0.2 mA, −2 V per ms, a ramp, −6 V at 3 ms, stops at −12 V at 6 ms. Square wave (8): ±2 V, v_o(0) = 2 V, a triangle from 2 V to −2 V.
- **3. A sine wave:** Sine wave (6): 2 cos(1000t) V in, −2 sin(1000t) V out. With phasors (13): nodes V_A, V_N, V_o; Z_C = −j10 kΩ; the line at node N, no line at the output; V_o = jV_A = 2∠90° V; at ω = 2000, 1∠90° V.
- **4. Real one:** Real integrator (11): 1 mV too much runs to −12 V in 12 s; 50 kΩ in parallel with C: gain −5, −5 mV; the line with three impedances, −5V_A − (1 + j5)V_o = 0, V_o = 1.96∠101.3° V.
- **5. Differentiator:** Differentiator (9): the five steps, v_o = −R_f C dv_s/dt. Triangle wave (11): the triangle in, ±2 V square out; a 0.05 V ripple at 40 000 rad/s gives 2 V; gain −jωR_f C.
- **6. Choose:** Which one? (6): where the capacitor is, area or slope, square ↔ triangle, fast signals, weak points.

**Draw a signal (Draw):** the input (draw on it with a finger or the mouse) over the output; integrator or differentiator; R C slider 0.2 to 4 ms; Constant, Square, Triangle, Sine, Empty; Run it. Back to the lecture.

**Turn the frequency (Frequency):** 1 V cosine in, the output wave and gain against frequency (100 to 10 000 rad/s); integrator, with 50 kΩ in the feedback, differentiator; the ω slider; Sweep the frequency. Back to the lecture.

**Your turn:** three circuits (integrator, constant input; differentiator, a ramp up and down; with phasors), each with Check, Hint and Show solution; the plot of the output appears when right; Clear my answers. Answers are kept in this browser (key `ig1`, the page's own). Back to the lecture.

**Narration:** one clip per sentence, in order; the spoken text is exactly the page's spoken text (its own spellings: op amp, Kay vee el, Kay see el, voltidge, cosign, sign, fayzer, vee Ay, vee en, vee oh, jay, tee). With the voice off, sentences run on the page's timer.

**Exit check:** the page has none; Your turn's three circuits are its check. Not added (a difference, below).

## Differences from the page

- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring "Libby", then "Sonia", rate 0.85). The build plays 93 recorded clips (en-GB-LibbyNeural, rate −15 %), one per sentence of the same spoken text, through one audio element. The page's voice picker and its test line (`window.__u`) are not shipped. The timing between sentences is the page's.
- **Version:** "v1.0.0" in the `<title>` ("Op-Amp Integrator and Differentiator v1.0.0"; the page's was "Op-amp integrator and differentiator"), `<meta name="version">`, the header comment with its owner line, the footer badge and the footer stamp.
- **Footer:** a home link; Previous, C20 Op-Amp Circuits; Next, C21 Effective Values and Complex Power; Week 8 · C20b and the badge; the version line. The page has no footer.
- **Op-amp drawn as in C20 (Doug, 30 Dec 2026: "Match C20 first"):** "A" inside the triangle (504, 309, as C20 v2.0.x), and the non-inverting input's ground placed as in C20: the wire from the + input along y = 350 to x = 350, down to the ground at 350, 430 (the page had no "A", and the ground at x = 372). Every circuit picture uses it (the lecture and the Your-turn pictures). With the ground wire at x = 350, the label "v_p = 0" ends at x = 338 instead of 354, so it does not run into the wire.
- **Light-view orange:** #c94700 in place of the page's stylesheet #d94f00 and drawing #e05a00 (the input curves and their labels), the shade Doug chose for C25b ("Darken the orange"); #c94700 is 4.8:1 on white, the page's #e05a00 labels 3.7:1.
- **Theme kept:** the Dark switch also stores the choice under `ece2003-theme`, the key the site shares.
- **Off-screen sentence counter** ("Sentence k of 93"), `data-p` on the lecture and class `n` on Next, for screen readers and lecture_check's walker; nothing visible changes.
- **No style attributes** (the CSP blocks them): the answer boxes' `style="width:…em"` becomes class `w32` or `w42` at the same width; the moving charge's animation delay becomes `data-delay`, set through the element's style object.
- **Markup builder instead of innerHTML** (site rule): the page's markup strings become elements through a whitelisted builder (`shared.js`).
- **Halo copies of drawing labels** carry `aria-hidden="true"` (background-coloured outlines, not text). Under each one, a small background-coloured patch (at most 6 px) at the centre of the label and of each subscript, inside the halo and hidden by it, records for lecture_check the background the halo paints there (as C18b v1.0.0).
- **Contrast (lecture_check 10, 4.5:1), the smallest changes:** a term that is gone ("V_N = 0, so this term is gone", With phasors and Real integrator) is drawn in the page's own soft grey at full strength instead of violet at a quarter strength (1.6:1); the op-amp's − and + are dark while their yellow highlight is on (dark view: light signs on yellow were 1.3:1; C20 draws them this way); dark view only, the red Step 3 chip takes the side lines' red #d90012 (white on #ff6464 was 2.9:1) and red names in the caption are #ff7070 (4.3:1 before).
- **Your-turn pictures as blocks:** the page's inline svg overflowed its 250 px box by its 6 px baseline gap (lecture_check 9 reports it as clipping); nothing visible changes.
- **Security header and a self-contained file:** CSP with script and style hashes; the fonts the page loaded from Google Fonts embedded (latin and greek subsets of Inter and STIX Two Text, as C20); the claude:search meta removed.
- **Script layout:** the page's one script in six delimited sections after the site's `shared.js`, with a generated table of contents; the page's unused list of its own functions (`const TT`) is not shipped.

## Key numbers

| In the file | What it is |
|---|---|
| `'−2 V per ms'` | Example 1: the slope |
| `p('a','r','0.2 mA')` | Example 1: the input current |
| `p('b','b','−6 V')` | Example 1: the output at 3 ms |
| `'stops at −12 V, at 6 ms'` | Example 1: the supply |
| `p('a','b','2∠90° V')` | Example 3 with phasors |
| `p('a','b','1∠90° V')` | ω = 2000 |
| `'−1 V per second'` | 1 mV offset |
| `p('a','b','−5 mV')` | with 50 kΩ in the feedback |
| `p('a','b','1.96∠101.3° V')` | the real integrator, sine wave |
| `'(1 ms)(40 000)(0.05 V) = '+p('a','b','2 V')` | the ripple at the differentiator |
| `['b','output at 4 milliseconds',-6]` | Your turn 1 |
| `['c','output while the input falls',1.25]` | Your turn 2 |
| `['c','phase of V o in degrees',126.87]` | Your turn 3 |

## v1.0.0 (30 Dec 2026)

New. Checks: `tests/independent_check_c20b.py` (every number above and the Draw and Frequency sections' own functions), `tests/c20b_page_test.js`.
