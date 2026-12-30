# C20 · Op-Amp Circuits: slide spec v2.0.0 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.6. Doug played it and wrote, 30 Dec 2026, 14:27 UTC, in another chat (server-copied words): "Op Amp Circuits good to go". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C20_v2.0.0.md`. Doug has ruled C20 a demo release once its checks pass; the Director merges after verifying.

**Design standard:** the page itself, claude.ai artifact "Op-Amp Circuits" (https://claude.ai/artifact/PQHozDAQreFjHdeSKw2ZXj), version 1798635200-c428, index.html 140,697 bytes, SHA-256 0c1f4b543a4ae0e9b1ef4c8c533647aba1c4d1fe345de06467c2b85548d63d5f (recorded when the build started, and checked again before the push). Its redrawn schematics (approved by Doug earlier on 30 Dec 2026, relayed note) are kept exactly: they are drawn by the page's own code, unchanged.

**Status:** demo release once lecture_check passes (Doug's ruling); the gates follow. Narration: 229 clips, en-GB-RyanNeural (C20's voice, and the page's own voice choice), one per sentence of the page's spoken text. No person has listened to the recorded clips yet.

**Placement:** Week 8, the same place and index entry as v1.0.6; the Op-Amp Circuit Lab card's "Goes with C20" stays right. C20b follows in another build and reuses these schematics. Source folder `C20_OpAmp/`, with its own page layout (`page.html`); no shared shell or circuit core.

## Structure (one scrolling page)

**Top bar (stays on screen):** "Op-Amp Circuits"; Lecture, the six chapters (Inverting, Summing, Non-inverting, Follower, Difference, Two op-amps), Sliders, Your turn, Summary; Dark. Light view first.

**Lecture** (one player, six chapters, 229 sentences): the equation bar with the term being spoken lit in yellow, the circuit, the side lines earned so far, the caption, Play, Back, Next, Voice on and the chapter's part buttons. Next at the end of a chapter goes on to the next chapter.
- **Inverting** (79): Intro (the op-amp, its terminals, Harold Black 1927, Ragazzini 1947, the 741 in 1968), Op-amp (v_n, v_p, v_o = A(v_p − v_n), A ≈ 200 000, the supplies, 60 μV), Feedback (R_f, node N, the pull back, 20 μV), Ideal op-amp (three conditions, rule 1, rule 2, virtual ground), Currents (both loops by KVL), Gain (KCL at N, v_o/v_s = −R_f/R_in, the voltage along the path), Example (0.8 V, 4 kΩ, 20 kΩ, ±12 V: 0.2 mA, −4 V, gain −5), Limit (3 V in: stops at −12 V, v_n = 0.5 V), Five steps.
- **Summing** (36): three sources into node N; 1 V, 0.5 V, −0.2 V on 50, 20, 10 kΩ with 100 kΩ: 20, 25, −20 μA, −2.5 V; one source at a time.
- **Non-inverting** (36): v_o = (1 + R_f/R_in) v_p; 3 V through a 10 kΩ/20 kΩ divider, R_in 5 kΩ, R_f 10 kΩ: 2 V, 0.4 mA, 6 V.
- **Follower** (18): gain 1; loading (5 V, 10 kΩ inside, 10 kΩ load: 2.5 V) and the fix (5 V, 0.5 mA).
- **Difference** (40): v_o = (R_2/R_1)(v_b − v_a) with matched resistors; 1 V and 1.5 V, 10 and 40 kΩ: 1.2 V, −20 μA, 2 V; not matched: −1 V.
- **Two op-amps** (20): 0.5 V; op-amp 1 gives −1.5 V, op-amp 2 gives 1.5 V; the check by gains.

**Move it (Sliders):** inverting or non-inverting; sliders v_s, R_in, supplies ±, R_f; the circuit with your values, the voltage along the two resistors (drag up or down) and v_o against v_s (drag the dot); The example, Equal resistors, Watch it hit the limit. Back to the lecture.

**Your turn:** four problems (inverting, non-inverting at the limit, summing, difference), each with Check, Hint and Show solution; the circuit fills in when right; Clear my answers. Answers and slider settings are kept in this browser (key `c20v3`, the page's own). Back to the lecture.

**Summary (What we determined):** the five steps, five more points, and the key equations. Back to the lecture.

**Narration:** one clip per sentence, in order; the spoken text is exactly the page's spoken column (its own words for symbols, "voltage" read "voltidge" as on the page). With the voice off, sentences run on the page's timer.

## Differences from the page

- **Recorded clips:** the page speaks with the browser's voice (speechSynthesis, preferring a "Ryan" voice, rate 0.95). The build plays 229 recorded clips (en-GB-RyanNeural, rate −5 %), one per sentence of the same spoken text, through one audio element. The page's voice picker and its test line (`window.__u`) are not shipped. The timing between sentences is the page's.
- **Version:** "v2.0.0" in the `<title>` ("Op-Amp Circuits v2.0.0"; the page's was "Op-Amp Circuits"), `<meta name="version">`, the header comment with its owner line, the footer badge and the footer stamp.
- **Footer:** a home link; Previous, C18b AC Circuits, Two Ways; Next, C21 Effective Values and Complex Power; Week 8 · C20 and the badge; the version line. The page has no footer.
- **Light-view orange:** #c94700 in place of the page's #d94f00 for the stylesheet's orange (the page's drawings already use #c94700), the shade Doug chose for C25b ("Darken the orange", 29 Dec 2026).
- **Theme kept:** the page's Dark switch also stores the choice under `ece2003-theme`, the key every ECE 2003 lecture shares.
- **Off-screen sentence counter** ("Sentence k of 229"), `data-p` on the lecture and class `n` on Next, for screen readers and lecture_check's walker. Nothing visible changes.
- **No style attributes** (the CSP blocks them): the caption pieces' `style="font-size:.86em"` is the class `sm86` with the same size, and the moving charge's animation delay is set through the element's style object.
- **Markup builder** instead of innerHTML: the page's markup text is turned into elements by a whitelisted builder (`shared.js`).
- **Security header and a self-contained file:** Content-Security-Policy with script and style hashes; the fonts the page loaded from Google Fonts embedded (latin and greek subsets of Inter and STIX Two Text, as C26b); the claude:search meta removed.
- **Words of dimmed parts (lecture_check 10, text 4.5:1):** where the page fades part of a circuit, its words now fade out with it (through the page's own `K.dim`, as chapter 1 already does) instead of staying faint at 1.4–1.8:1; the faded wires, resistors and op-amp shapes are unchanged. Summing, "One at a time" (sentences 32–35): the + and − of the sources that are off. Non-inverting, sentence 25 (the inverting amplifier recalled): the faded op-amp's −, +, A, ±V<sub>CC</sub>, N and 0 V. Two op-amps, sentences 2–17: the labels of the op-amp being faded (R and node names, 1, 2, 3, +, −).
- **Halo copies of drawing labels** carry `aria-hidden="true"` (they are background-coloured outlines, not text).
- **Storage:** the page's own key `c20v3` (step and Your-turn inputs) is kept. The live C20 v1.0.6 worksheet key `ece2003-C20-worksheet` (name, section, date, e1–e4) does not match these fields, so it is not read and not touched.
- **Index:** the C20 card's tags gain "summing amplifier" and "voltage follower" (chapters the page has and v1.0.6 did not).
- **Script layout:** the page's one script is built from five files in the page's order (drawing kit, chapter 1, schematic parts, chapters 2–6, player), after the site's shared.js, with a generated table of contents.

Left out on purpose (lecture_check did not ask for them): no worksheet export, exit ticket or Model panel; no "Previous/Next" lines inside the Summary.

## Key numbers

Every value below was recomputed by `tests/independent_check_c20.py` (modified nodal analysis, exact fractions) and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `200 000 × 60 μV = 12 V` | open loop: the limit |
| `that is 20 microvolts` | feedback: v_p − v_n at 4 V out |
| `so the current is 0.2 milliamps` | inverting example |
| `The gain is minus 20 over 4, which is minus 5.` | inverting example: gain |
| `The gain asks for minus 15 volts` | 3 V in |
| `So node N is at 0.5 volts.` | 3 V in: KCL at N |
| `'0.625 mA'` | 3 V in: the current |
| `1 volt across 50 kilohms is 20 microamps.` | summing: i_a |
| `0.5 volts across 20 kilohms is 25 microamps.` | summing: i_b |
| `Minus 0.2 volts over 10 kilohms is minus 20 microamps.` | summing: i_c |
| `So the output is minus 2.5 volts.` | summing: v_o |
| `20 over 30, times 3 volts, is 2 volts.` | non-inverting: v_p |
| `2 plus 4 is 6 volts.` | non-inverting: v_o |
| `It is 5 volts over 20 kilohms, 0.25 milliamps.` | follower: loading |
| `and it draws 0.5 milliamps.` | follower: the load current |
| `The divider: 40 over 50, times 1.5 volts, is 1.2 volts.` | difference: v_p |
| `1.2 plus 0.8, 2 volts.` | difference: v_o |
| `5 times 0.6, minus 4 times 1, is minus 1 volt.` | difference not matched |
| `So the output of op-amp 1 is minus 1.5 volts.` | two op-amps: v_o1 |
| `minus 100 plus 50 is minus 50 microamps in the feedback resistor.` | two op-amps: i_f2 |
| `'mA',-.1]` | Your turn 1: i |
| `'V',12]` | Your turn 2: v_o at the limit |
| `'μA',-30]` | Your turn 3: i_b |
| `'V',1.2]` | Your turn 4: v_o |

## v2.0.0 (30 Dec 2026)

New page, played by Doug (words above). Replaces v1.0.6 in Week 8. The lectures that link along the chain, the Roadmap and the index follow the new file name in their links only.
