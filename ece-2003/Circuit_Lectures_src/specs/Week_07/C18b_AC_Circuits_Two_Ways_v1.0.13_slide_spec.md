# C18b · AC Circuits, Two Ways: Node Voltage and Mesh Current with Phasors: slide spec v1.0.13 (repo copy for lecture_check)

> v1.0.0 (30 Dec 2026): a new lecture, Week 7, after C18. Doug sent the page from another chat with his words "On AC circuits two ways: good to go and I prefer the voice from A" (briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C20b-C18b-C32-C32b.md`, item 2; version correction in `2026-12-30_ClaudeCode_briefing_ECE2003-C15-C16-C22_v2.0.0.md`). Mesh currents I₁, I₂ by ruling `2026-12-30_Doug_ruling_parallel-builds_mesh-names_small-changes.md` (built from the first page version showing I₁/I₂ and no I_A). Doug has ruled it goes live as a demo release once it passes its checks; Director merges after verifying.

**Design standard:** Doug's page itself, claude.ai artifact Cm53As8jwqmMSg9vvM4Kq2, version 1798642298-6f65, 81,212 bytes, SHA-256 8a39ead33ee47ebf8caef94ffc9908d322fb87ab859e8fa55807110858e29d19 (fetched with the artifacts tools on 30 Dec 2026; mesh currents I₁, I₂, no I_A; the voice chooser A–D is no longer on this version). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Label:** C18b was free (no live lecture or open PR carries it); nothing is renumbered.

**Placement:** Week 7, directly after C18. Source folder `C18b_ACTwoWays/` with its own page layout (`page.html`), not the shared lecture shell or circuit core. Built file `Circuit_Lectures/Week_07/C18b_AC_Circuits_Two_Ways_v1.0.0.html`. Previous: C18 Mesh-Current Analysis; Next: C20 Op-Amp Circuits.

## Structure (one scrolling page, four sections)

**Header** (stays on screen and marks the current section): "AC circuits, two ways"; buttons Lecture, Turn, Aim, Your turn; Dark view. Light view first.

1. **Lecture** (83 sentences, one picture and one lit equation each), in four sittings; Play stops at the end of each sitting ("Play part 2", "Play part 3", "Play part 4", then "Play again"):
   - **1. Phasors:** The circuit (5: Steinmetz 1893; vs = 60 cos(1000t) V; Vo wanted), Impedances (9: 60∠0° V, 10 Ω, j10 Ω, −j5 Ω).
   - **2. Node voltage:** Three equations (22: steps 1–4; nodes A, B, C and ground; VA = 60∠0°; the lines of B and C in brackets; times 10), Matrix, solve (10: steps 5–6; the 3 × 3 matrix; VB = 31.6∠18.4° V, VC = 28.3∠45° V), Back to time (4: vo = 28.3 cos(1000t + 45°) V; the turning phasors and their waves).
   - **3. Mesh current:** Two equations (14: steps 1–3; I₁, I₂ clockwise; divide by 5), Matrix, solve (4: steps 4–5; I₁ = 3.16∠−18.4° A, I₂ = 2.83∠45° A), Same answer (3: Vo = 10 I₂ = 28.3∠45° V).
   - **4. Choose:** Which way? (12: the two ways side by side; the shortcut; supernodes, supermeshes and dependent sources).
   - Step chips beside the equation; the bracket step (node voltage step 3, mesh current step 2) in red. The lines earned so far stay beside the picture.
2. **Turn it:** the circuit with its impedances, the three node voltages as arrows with the path of VC as the frequency changes (orange), and the source and output waves. Sliders ω (200–4000 rad/s, step 50), L (2–40 mH), C (20–400 μF, step 10), last R (2–60 Ω). Presets The lecture, Slow, Fast; Spin the phasors; Sweep the frequency.
3. **Aim it:** VA is set by the source; drag VB and VC (5 V grid) until the terms of each node line come back to the start (line = 0). Start over; Use the equations.
4. **Your turn** (the exit check, L-6): two circuits with Check, Hint (two levels), Show solution and Clear my answers; two matrix entries to fill, then each phasor as magnitude and phase. Answers kept in this browser (key `ece2003-c18b-work`).
   - Node voltage: 30∠0° V, 5 Ω, j5 Ω, −j10 Ω, 5 Ω: matrix entries 2 − j and 2 + j; VB = 22.4∠26.6° V, VC = Vo = 10∠90° V;
   - Mesh current: 100∠0° V, 10 Ω, j5 Ω, −j20 Ω, 10 Ω: matrix entries 2 + j and 2 − j3; I₁ = 8.06∠−29.7° A, I₂ = 2.24∠116.6° A, Vo = 22.4∠116.6° V.

Each lower section has a Back to the lecture button; the lecture stays on the sentence the student left (going to a lower section stops Play).

**Narration:**
- One clip per sentence (83), voice A: en-GB-LibbyNeural at rate −15 % (the page's speechSynthesis rate 0.85, Libby first; Doug: "I prefer the voice from A"), from the page's spoken text (array S, third item, already respelled by the page: "fayzer", "cosign", "sign", "voltidge", "18 93", "1 thousand"), word for word.
- Each picture change starts with its sentence. After the clip ends the next sentence waits 1.4 s plus the sentence's extra hold h (the page's timing), or until the picture has stopped, whichever is later.
- With the voice off, every sentence plays on the page's own timers. One voice at a time.
- No spoken spelling was changed from the page.

## Differences from the page

- **Footer:** home link (ECE 2003 Circuit Analysis Lectures); Previous, C18 Mesh-Current Analysis; Next, C20 Op-Amp Circuits; "Week 7 · C18b" with the version badge; the version line. The page has no footer.
- **Title and version:** `<title>` "AC Circuits, Two Ways: Node Voltage and Mesh Current with Phasors v1.0.0" (the page: "AC circuits, two ways: node voltage and mesh current with phasors"), `<meta name="version">`, header comment with owner line, badge and version line agree.
- **Security header and a self-contained file:** CSP with script and style hashes; the Google font links removed and Inter (latin, 500–700) and STIX Two Text (latin, 500 and 500 italic) embedded with Google's unicode range; the claude:search meta removed.
- **Recorded clips** instead of the browser's voice (speechSynthesis), through one audio element.
- **Markup:** a small whitelisted builder (mk) instead of innerHTML; same elements and attributes. The answer boxes' widths, a style attribute on the page, are set from data-w after building (the CSP blocks style attributes).
- **Storage keys:** the Dark view choice is kept under `ece2003-theme` (series key); the student's work under `ece2003-c18b-work` instead of the page's `ac4`.
- **Counter for the checker:** an off-screen "Sentence k of 83" (class `pos`), `data-p="lecture"` on the lecture, class `n` on Next. Nothing visible changes.
- **Test lines removed:** the page's test object (TT) and `window.__u` are not shipped.
- **Light-view orange:** `--or` is #c94700 instead of the page's #d94f00 (the shade of C16b, C25b and C26b; no text on this page uses it at present). Orange text in the drawings (the label "−V C" of the third term of line B in Aim it) is #c94700 instead of the line orange #e05a00 (3.6:1); orange arrows and the orange path keep #e05a00.
- **Dimmed labels:** where the page dims a node or a mesh (opacity 0.35: the other nodes while one is worked, the other mesh), its label (VA, VB, VC, I1, I2) is drawn at full strength in the page's soft grey (#5a6572 light, #aab4c0 dark) instead of at 0.35 opacity (1.87:1 light, 1.85:1 dark); the dot and the loop stay dimmed as on the page.
- **Vo label:** it has the background halo the node labels have, because its subscript meets the lit last resistor (1.24:1 light, 1.49:1 dark without it).
- **Dark view red step chip:** #d90012 behind the white "Step 3" (node voltage) and "Step 2" (mesh current) (5.3:1), the red the page already uses for that step's line chip; the page's #ff6464 gives 2.89:1.
- **Dark view red names in the caption bar:** I1 and I2 in the cream caption bar are #ff8080 (5.15:1 on #3a3413); the page's #ff6464 gives 4.32:1 there.
- **Halo text:** the background-coloured outline copies behind labels carry aria-hidden, so a screen reader reads each label once. Under each haloed label (and under the subscript of a haloed V with subscript) a small background-coloured patch inside the halo records, for lecture_check, the background the halo paints there (the checker measures text against shapes, not against text halos). The patches are covered by the halo.
- **Your turn pictures:** the svg is a block, so the line box under it no longer overflows the 270 px picture box by 6 px (nothing visible changes).

Left out on purpose (not on the page; lecture_check did not ask for them): no "Before you start" or predict question, no exit ticket beyond Your turn, no Model panel, no worksheet file.

## Key numbers

Every value below was recomputed by `tests/independent_check_c18b.py` with exact fractions and complex numbers (node voltage and mesh current solved separately and checked against each other and against KCL), and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `(1000)(0.010) = ` | ωL for 10 mH at 1000 rad/s |
| `(1000)(200 × 10` | ωC = 0.2 |
| `1 − ${j} + ${j}2 = ` | node B bracket times 10: 1 + j |
| `−${VA} + (1 + ${j})${VB} − ${j}2${VC} = 0` | node B line, simplified |
| `−${j}2${VB} + (1 + ${j}2)${VC} = 0` | node C line, simplified |
| `${VB} = 31.6∠18.4° V` | node B voltage |
| `${VC} = 28.3∠45° V` | node C voltage |
| `30 + ${j}10 = ` | VB in rectangular form |
| `20 + ${j}20 = ` | VC in rectangular form |
| `28.3 cos(1000${t_} + 45°) V` | vo back in time |
| `(10 + ${j}10)${I1} − ${j}10${I2} = 60∠0°` | mesh 1 line |
| `−${j}10${I1} + (10 + ${j}5)${I2} = 0` | mesh 2 line |
| `(2 + ${j}2)${I1} − ${j}2${I2} = 12∠0°` | mesh 1 line divided by 5 |
| `−${j}2${I1} + (2 + ${j})${I2} = 0` | mesh 2 line divided by 5 |
| `${I1} = 3.16∠−18.4° A` | mesh current 1 |
| `${I2} = 2.83∠45° A` | mesh current 2 |
| `${VO} = 10(2.83∠45°) = ` | Vo from the mesh currents |
| `10 + (−${j}5) = 10 − ${j}5 Ω` | the shortcut: C and the last R in series |
| `calculator: ${VB} = 22.4∠26.6° V` | Your turn 1: VB |
| `calculator: ${VC} = 10∠90° V` | Your turn 1: VC |
| `× 10: −2${VA} + (2 − ${j})${VB} − ${j}${VC} = 0` | Your turn 1: node B line |
| `× 10: −${j}${VB} + (2 + ${j})${VC} = 0` | Your turn 1: node C line |
| `÷ 5: (2 + ${j})${I1} − ${j}${I2} = 20∠0°` | Your turn 2: mesh 1 line |
| `÷ 5: −${j}${I1} + (2 − ${j}3)${I2} = 0` | Your turn 2: mesh 2 line |
| `calculator: ${I1} = 8.06∠−29.7° A` | Your turn 2: I₁ |
| `calculator: ${I2} = 2.24∠116.6° A` | Your turn 2: I₂ |
| `${VO} = 10${I2} = 22.4∠116.6° V` | Your turn 2: Vo |

## v1.0.0 (30 Dec 2026)

First release, from Doug's page (words above). C18 and C20 follow in their Next and Previous links; the links-only cascade moves the other chain lectures; index week list, Roadmap and its lectures.json add C18b.

## v1.0.13 (31 Dec 2026): phase boxes

Doug, 31 Dec 2026: "great - please finish all the lectures and then maybe we can start on solutions". Your turn: each phase box is 4.8 em wide (was 3.6 em; the magnitude boxes stay 3.8 em), so a typed phase of up to seven characters with two decimals (−29.74, −179.99, 179.99) is not cut off at 1366×768, 125 % zoom or 390 px. Everything else in this spec is unchanged from v1.0.0.
