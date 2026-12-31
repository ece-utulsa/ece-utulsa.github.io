# C22 · Maximum Power Transfer: slide spec v2.0.2 (repo copy for lecture_check)

> v2.0.0 (30 Dec 2026): a new page replaces v1.0.12. Doug played it and wrote, 30 Dec 2026, 14:23 UTC, in another chat (server-copied words): "maximum power good to go". Briefing `00 Team/Queue/2026-12-30_ClaudeCode_briefing_ECE2003-C15-C16-C22_v2.0.0.md`. Doug ruled in the session that it goes live as a demo release once it passes its checks; the Director merges after verifying.

**Design standard:** the page itself, claude.ai artifact "Maximum power transfer" (https://claude.ai/artifact/84kDpK6Z4HnVUph3cJrkpv), version 1798637007-dc2a, index.html 266,534 bytes, SHA-256 0493e6cead331c062a5968866ac183633217cf3414c049427654414c5b1bbd0d (recorded when the build started; the page calls itself "v1.1.0 mockup"). The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**What the page changes from v1.0.12:** the worked examples of slides 3 to 5 (Type 1, the efficiency of the original circuit, Type 2 and its test source) are solved by node voltages: node A is the source node (V_A = V_s), node B's line is written straight from the circuit (its own voltage times the sum of 1/R on it, minus V_A times the shared 1/R, equals the source current into it), grounds are drawn, and the figures, side rows, narration and exit question 3 say "node A", "node B" and "ground" for v1's "x" and "the bottom". Lecture numbers (C15, C16, C24) are left out of the text and narration. "Back to the lecture" buttons on the Lab and Experiments and a Lecture tab first in the section links take the student back to the slide last played. Everything else (the opening, slides 1, 2 and 6, the summary, the exit ticket answers, the lab and the experiments) is v1.0.12’s.

**Status:** demo release on Doug's word once the checks pass. Narration: 165 clips, en-GB-RyanNeural (the page's own voice choice, and v1's), rate −8 % (the page's 0.92), one per sentence of the page's spoken text. No person has listened to them yet.

**Placement:** Week 10, the same place and index entry as v1.0.12. Source folder `C22_MaxPower/`, with its own page layout (`page.html`), the page's own copy of its page shell v0.5 (`shell.js`) and the shared circuit core v0.2.0 (`core/v2/circuit_core.js`, unchanged). Built file `Circuit_Lectures/Week_10/C22_Maximum_Power_Transfer_v2.0.0.html`.

## Structure (one scrolling page, as on the page)

**Header:** "Maximum Power Transfer", "ECE 2003 Circuit Analysis · Week 10 ·" and the version badge; buttons Model and assumptions and Dark view. Light view first. Section links: Lecture, Opening, 1 Derivation, 2 The curve, 3 Type 1, 4 Efficiency, 5 Type 2, 6 Fixed load, 7 Summary, Lab, Experiments.

**"Before you start: predict":** a 12 V source with 6 Ω inside; which load takes the most power, 3 Ω, 6 Ω or 12 Ω? 6 Ω, with 6 W; 3 Ω and 12 Ω take 5.33 W each.

**Every player has** ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, "Stage n of N", Voice on, "Watch:" chips (one per stage, each plays its stage) and a narration box. Figure parts and side rows appear at their stage; the current row is ringed.

1. **Opening, Choose the load, or choose the source?** (4 stages).
2. **Slide 1, The derivation: R_L = R_Th** (6 stages).
3. **Slide 2, The curve: one broad peak** (5 stages).
4. **Slide 3, Worked example, Type 1: independent sources** (5 stages): 30 V at node A; R₁ = 6 Ω node A to node B; R₂ = 12 Ω node B to ground; 1 A into node B; R₃ = 4 Ω node B to terminal a. Step 1 V_oc by node voltages (V_B(1/6 + 1/12) − V_A(1/6) = 1, V_B = 24 V = V_Th, i₁ = 1 A, i₂ = 2 A); Step 2 I_sc (R₃ joins node B's sum: V_B = 12 V, I_sc = 3 A); Step 3 R_Th = 8 Ω; the load 8 Ω, p_max = 18 W.
5. **Slide 4, Efficiency at maximum power: 50 % for the Thévenin equivalent** (5 stages): slide 3 with 8 Ω by node voltages (V_B(1/6 + 1/12 + 1/12) − V_A(1/6) = 1, V_B = 18 V), 78 W delivered, 23.1 %; the 100 % circuit.
6. **Slide 5, Worked example, Type 2: a dependent source** (6 stages): 24 V at node A; R₁ = 12 Ω node A to node B carrying i₁ toward B; R₂ = 4 Ω node B to ground; 2i₁ into node B; R₃ = 2 Ω node B to terminal a. Step 1 (i₁ = (V_A − V_B)/12; V_B(1/12 + 1/4) − V_A(1/12) = 2i₁; 0.5V_B − 0.25V_A = 0; V_B = 12 V, i₁ = 1 A); Step 2 (V_B = 6 V, i₁ = 1.5 A, I_sc = 3 A); Step 3 R_Th = 4 Ω; the test source (V_A = 0, V_B = 2 V, v_T = 4 V, i₁ = −0.167 A against its arrow); the load 4 Ω, p_max = 9 W.
7. **Slide 6, Worked example: a fixed load, an adjustable source** (5 stages).
8. **Summary and exit ticket** (no player): ten points, key equations one per row, Previous and Next as plain words (the footer carries the links), four questions with Check, 2 % tolerance (9 W; 10 W; 5 W; 17.1 %). Question 3 now reads "A 20 V source is at node A. 4 Ω runs from node A to node B, another 4 Ω from node B to ground, which is terminal b, and 3 Ω from node B to terminal a."
9. **Lab** (as v1.0.12), with Back to the lecture.
10. **Four experiments to hand in** (as v1.0.12), with Back to the lecture; worksheet key `ece2003-C22-worksheet` (v1's, the same boxes), Export writes C22_worksheet.txt.

**Footer:** home link, Previous C21 Effective Values and Complex Power, Next C23 Power Factor and Its Correction, version line.

## Differences from the page

1. **Recorded clips instead of the browser voice** (site rule: no live speech): 165 clips, one per sentence of the page's spoken text (its own spokenText() and pieces()), played in order with the page's 120 ms pause; the page's speech code (VOICE_NAME, SPELL, SPELL_MORE, pickVoice, the `window.__u` hook) is not shipped.
2. **Version in four places:** title "Maximum Power Transfer v2.0.0" (the page's "Maximum power transfer"), meta, header comment, badge "v2.0.0" (the page's "v1.1.0 mockup").
3. **Footer** as every lecture's: home link, Previous C21, Next C23, version line (the page: "v1.1.0 mockup for review").
4. **Build-written parts:** the CSP, the embedded Figtree font (the same file the page embedded, byte for byte), the generated table of contents and data block; the page's `claude:search` meta removed.
5. **Inline styles:** the page's two `style="font-size:15px"` (slide 4's node line, slide 5's shorted node line) become the page's own class fs15 in place of fs16: the same size.
6. **Worksheet key:** the page's script already writes `ece2003-C22-worksheet` (v1's key); the page's unused `WORKSHEET_KEY` constant "ece2003-C22-mockup-worksheet" becomes the same live key.

## Key numbers

Every value below was recomputed by `tests/independent_check_c22.py` and appears in the built file exactly as written here.

| In the file | What it is | Recomputed by |
|---|---|---|
| `12/9 = 1.33 A` | predict: current into 3 Ω | MNA |
| `12/18 = 0.667 A` | predict: current into 12 Ω | MNA |
| `144/24 = 6 W` | slide 1: p_max at 12 V, 6 Ω | dense R_L sweep |
| `2² × 6/4 = 6 W` | slide 1: Norton form, I_N = 2 A | MNA short circuit |
| `3.33 W at 30 Ω` | slide 2: towards an open | MNA |
| `36 Ω` | slide 2: R_L R_L′ = R_Th² | given |
| `5.33 W` | slide 2: 3 Ω and 12 Ω | MNA |
| `4.5 W` | slide 2: 2 Ω and 18 Ω | MNA |
| `8/9 = 89 %` | slide 2: k = 2 or ½ | MNA ratio |
| `= 24 V` | slide 3: V_oc | MNA, terminals open |
| `3 A, a to b` | slide 3 and 5: I_sc | MNA, 0 V source across a, b |
| `72/18 = 4 Ω` | slide 3: 6 ∥ 12 | given |
| `4 + 4 = 8 Ω` | slide 3: R_Th | MNA test source |
| `24/3 = 8 Ω` | slide 3: V_oc/I_sc | MNA |
| `24²/(4 × 8) = 18 W` | slide 3: p_max | dense R_L sweep |
| `3² × 8/4 = 18 W` | slide 3: Norton form | MNA |
| `24/16 = 1.5 A` | slide 3: i_L at the match | MNA |
| `4.5 W at 75 %` | slide 4: 18 Ω | MNA |
| `2.16 W at 90 %` | slide 4: 54 Ω | MNA |
| `= 18 V` | slide 4: V_B with 8 Ω | MNA |
| `30 V × 2 A = 60 W` | slide 4: 30 V source delivers | MNA branch current |
| `18 V × 1 A = 18 W: 78 W in all` | slide 4: 1 A source delivers | MNA |
| `24 + 27 + 9 + 18 = 78 W` | slide 4: resistors absorb | v²/R |
| `18/78 = 23.1 %, not 50 %` | slide 4: original efficiency | MNA, sources that deliver |
| `η = 100 %` | slide 4: the 1 V, 1 Ω, 1 A circuit | MNA |
| `(24 − 12)/12 = 1 A` | slide 5: i₁, open | MNA with CCCS |
| `(24 − 6)/12 = 1.5 A` | slide 5: i₁, short | MNA with CCCS |
| `6/2 = 3 A, a to b` | slide 5: I_sc | MNA with CCCS |
| `12/3 = 4 Ω` | slide 5: R_Th | MNA ratio and test source |
| `12 ∥ 4 + 2 = 5 Ω, wrong` | slide 5: dependent source off | MNA without the CCCS |
| `−0.167 A` | slide 5: i₁ in the test | MNA test source |
| `−0.333 A` | slide 5: 2i₁ in the test | MNA test source |
| `12²/(4 × 4) = 9 W` | slide 5: p_max | dense R_L sweep |
| `3² × 4/4 = 9 W` | slide 5: Norton form | MNA |
| `12/8 = 1.5 A` | slide 5: i_L at the match | MNA |
| `10 Ω: 10 W` | slide 6: matched | MNA |
| `5 Ω: 17.8 W` | slide 6: R_s = 5 Ω | MNA |
| `400/10 = 40 W` | slide 6: R_s = 0 | MNA |
| `data-ans="9"` | exit 1 (W) | dense R_L sweep |
| `data-ans="10"` | exit 2 (W) | dense R_L sweep |
| `data-ans="5"` | exit 3 (W) | dense R_L sweep (best 5 Ω) |
| `data-ans="17.1"` | exit 4 (%) | MNA with CCCS, R_L = 4 Ω |
| `144/12 = 12 W, at 3 Ω.` | experiment 1 | dense R_L sweep |
| `9/9 = 1 Ω` | experiment 1: the partner load | MNA, equal power |
| `24²/24 = 24 W` | experiment 2 | dense R_L sweep |
| `3.84 W, which is 64 % of 6 W.` | experiment 3 | bisection for η = 80 % |
| `3 + 1 × 2 = 5 V` | experiment 4: V_Th | MNA |
| `3.13 W at η = 50 %` | experiment 4: the equivalent | MNA |
| `3.125/3.25 = 96.2 %` | experiment 4: original efficiency | MNA, sources that deliver |
| `V<sub>B</sub> = 24 V` | slide 3: node B, terminals open | MNA, terminals open |
| `V<sub>B</sub> = 12 V` | slide 3 shorted, slide 5 open: node B | MNA |
| `V<sub>B</sub> = 18 V` | slide 4: node B with the 8 Ω load | MNA |
| `V<sub>B</sub> = 6 V` | slide 5: node B, shorted | MNA with CCCS |
| `V<sub>B</sub> = 2 V` | slide 5: node B, test source | MNA test source |
| `(1/6 + 1/12 + 1/4) − V` | slide 3: node B's line, shorted | MNA conductance matrix |
| `(1/12 + 1/4 + 2/12) − V` | slide 5: node B's line with i₁ put in | MNA conductance matrix |
| `= 1 + 5, V` | slide 3: 0.25V_B = 1 + 5 (open) and 0.5V_B = 1 + 5 (shorted) | node line |
| `+ 1 × 2 = 4 V` | slide 5: v_T = V_B + 1 × 2 | MNA test source |
| `So node B is at 24 volts.` | slide 3 narration | MNA |
| `So node B is at 2 volts, and the test voltage is 2 plus 1 times 2, 4 volts.` | slide 5 narration | MNA test source |

## v2.0.0 (30 Dec 2026)

New page, played by Doug (words above). Replaces v1.0.12 in Week 10. The lectures that link along the chain (C1 to C21), the Roadmap and the index follow the new file names in their links only.

## v2.0.2 (31 Dec 2026): does-it-work check fixes

Doug (Queue 2026-12-31_Doug_ruling_check-fixes-and-forwarding.md): "Yes, both". Captions on screen (Doug, 31 Dec 2026, "Yes, both"): each stage's caption shows the written symbols the slides use (for example I(s), i(t), I₁, V_Th, v_C(0⁻), dv_C/dt, θ_v, ω_d, jω, KVL, RC), never their spoken spellings ("capital eye of s", "eye of t", "eye one", "V sub T h", "v sub C at zero minus", "theta sub v", "K V L"). The clips keep their spoken words: notes.json "spoken" holds them, as C32 does. Everything else in this spec is unchanged from v2.0.0.
