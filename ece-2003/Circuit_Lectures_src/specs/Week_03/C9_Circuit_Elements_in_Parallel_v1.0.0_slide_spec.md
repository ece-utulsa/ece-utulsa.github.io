# C9 · Circuit Elements in Parallel: slide spec v1.0.0 (repo copy for lecture_check)

**Design standard:** the page "Circuit Elements in Parallel: slide mockups", approved by the principal on 22 Dec 2026 14:25Z ("Parallel approved"); Queue copy `2026-12-22_ECE2003-Week3-Parallel_approved_mockup.html`, 106,444 bytes, SHA-256 699e280040f58c48211c64a6a3287471a31dabfa52208941095c57ab14044710 (checked byte for byte; same page as the artifact LkTPpN5jkMMNkZBSEDhmx5). Its layout, staged narration, figures, side panels, colours, numbers and text are the specification. Where this file and the page differ, the page governs. What the page does not show follows C7 v2.0.1 (shell v05, header, player, theme, colours, worksheet). Mockup-only parts are left out: the review note, the ten "Your call" bars, the voice picker, the "Hear" button, the browser speech code and the font link.
**Briefing:** `00 Team/Queue/2026-12-22_ClaudeCode_briefing_ECE2003-Week3-Parallel.html` (22 Dec 2026). Source folder `C9_Parallel/`, built file `Circuit_Lectures/Week_03/C9_Circuit_Elements_in_Parallel_v1.0.0.html`. Title "Circuit Elements in Parallel", no lecture number. Voice en-GB-LibbyNeural ("Microsoft Natural en-GB Libby"), recorded clips.
**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 03/`. The master governs; this copy holds what the build checks read.

## Structure (one scrolling page, as on the page)

Header ("Circuit Elements in Parallel"; Model and assumptions, Freeze dots, Dark view) · section links · "Before you start: predict" (2 µF and 4 µF in parallel across 12 V: which holds more charge? the 4 µF one, 48 µC) · every player: ↺ Restart, ◀ Back, ▶ Play / ❚❚ Pause, Next ▶, Stage n of N, Voice on, "Watch:" chips (one per stage, each plays its stage), narration box. Figure parts and side-panel rows appear at their stage; the current row is ringed.

1. **Opening, Where parallel connection comes from** (4 stages): Kirchhoff 1845 (KCL), Kelvin names the mho 1883 (1 ℧ = 1/Ω), Heaviside names admittance 1887, this lecture.
2. **Slide 1, Parallel: the same voltage by KVL, currents sum by KCL** (6 stages): node a (top wire) and node b (bottom wire) lit; KVL loop through R₁ and R₂ lit (v₁ = v₂), then the next loops (v₁ = v₂ = v₃ = v₄ = v); signs by the passive sign convention; KCL at node a; i = i₁ + i₂ + i₃ + i₄. Charge dots from stage 4.
3. **Slide 2, Resistors in parallel: conductances add** (6 stages): 2, 3, 4 and 6 Ω across 12 V; 6, 4, 3 and 2 A; i = 15 A; G_eq = 1.25 ℧; R_eq = 0.8 Ω; two in parallel, product over sum, 3 Ω and 6 Ω give 2 Ω.
4. **Slide 3, Inductors and capacitors in parallel** (6 stages): 6 V across 6 mH and 3 mH: 1000 and 2000 A/s, 3000 A/s, L_eq = 2 mH; 2 µF and 4 µF at 12 V: 24 and 48 µC, 72 µC (charges sum), C_eq = 6 µF.
5. **Slide 4, Admittances and impedances in parallel** (8 stages): Y₁ = 0.4 + j0.3, Y₂ = −j0.5, Y₃ = 0.2 + j1.0 ℧; one phasor V by KVL; I_k = Y_k V; KCL, Y_eq = ΣY_k; tip to tail on the plane (grid 0.1 ℧); 0.6 + j0.8 = 1∠53.13° ℧, magnitudes 0.5 + 0.5 + 1.02 do not add; 1/Z_eq = Σ1/Z_k, Z_eq = 1∠−53.13° Ω; product over sum, 4 Ω and j4 Ω give 2 + j2 Ω.
6. **Slide 5, Sources in parallel** (6 stages): 2 A and 3 A current sources, 5 A; one turned round, 1 A; one equivalent 1 A source; two 12 V sources fine; 12 V and 11 V, no solution; real sources with 0.1 Ω inside: 5 A circulates, terminals at 11.5 V.
7. **Slide 6, Worked example: a parallel RLC circuit** (6 stages): 5 Ω, 4 mH and 400 µF at ω = 1000 rad/s across 10∠0° V; Y = 0.2 − j0.25 + j0.4 = 0.25∠36.87° ℧; I = 2.5∠36.87° A; I_R = 2∠0°, I_L = 2.5∠−90°, I_C = 4∠90° A tip to tail; KCL 2 + j1.5 A, peaks 8.5 A do not add; capacitive, I leads V by 36.87°.
8. **Summary and exit ticket** (no player): "What we determined" list; key equations; series/parallel table; "Previous: the series lecture" (C8_Circuit_Elements_in_Series_v2.0.1.html; the briefing: once C8 ships, the chain is C7 → C8 → C9) and "Next in Week 3: wye–delta transformation." (not built, no link); four questions with Check, 2 % tolerance, true minus accepted (2 Ω; 6 µF; 1 A; 0.5 ℧).
9. **Lab, Parallel branches:** four resistors across a source, 0–24 V (1 V steps), R 1–12 Ω (0.5 Ω steps), start 12 V with 2, 3, 4, 6 Ω; a stacked current bar (the source current, each branch to scale); "v = … V across every resistor; i = … A"; live line "G_eq = 1/R₁ + … = … ℧, i = V × G_eq = … A, i₁ + … = … A".
10. **Four experiments to hand in:** name, section, date; four experiments with answer boxes; saved in the browser (key `ece2003-C9-worksheet`); Export writes C9_worksheet.txt.

Narration: the page's per-stage notes word for word, en-GB-LibbyNeural at −4 %, one clip per stage (42). Spoken forms: mho/mhos "moh"/"mohs" (as C6 and C7); phasor "fayzer"; "Y R", "Y L", "Y C", "I R", "I L", "I C" read "Y sub R" and so on.
Charge dots and the lab's current bar in the current's red (see Departures).
Rules kept from the briefing: admittance, conductance and susceptance in mhos (℧), never S or siemens; font stack Segoe UI Symbol, Cambria Math, DejaVu Sans before system-ui; no current divider (lecture C12); voltage blue, current red, power green; light view first.

## Departures from the page (the briefing's rules: voltage blue, current red; labels never on arrows or dashed lines)
- Charge dots in the current's red (the page: blue), on every figure and in the lab.
- The lab's stacked current bar all in the current's red, its four parts parted by gaps (the page: blue, red, green, orange).
- Branch-current labels moved 8 px right, clear of their arrowheads: slide 1 i₁–i₄, slide 2 6, 4, 3 and 2 A, slide 4 I₁–I₃; slide 2's "i = 15 A" 8 px up, clear of its arrowhead.
- Slide 1's v₂ label 5 px right, clear of the KVL arc around R₁ and R₂.
- Slide 5's dashed separator ends at y = 222 (the page: 320), above "one 1 A source" and the closing line.
- The model text names slide 5 (the page: slide 4) for the real sources with 0.1 Ω inside.

## Key numbers
| Value in file | Meaning | Recomputed (tests/independent_check.py) |
|---|---|---|
| `1 ℧ = 1/Ω` | opening: the mho | definition |
| `6, 4, 3 and 2 A` | slide 2: i_k = 12/R_k | 12/2, 12/3, 12/4, 12/6 |
| `= 15 A` | slide 2: KCL sum | 6 + 4 + 3 + 2 |
| `= 1.25 ℧` | slide 2: G_eq | 1/2 + 1/3 + 1/4 + 1/6 |
| `= 0.8 Ω` | slide 2: R_eq | 1/1.25 |
| `18 / 9 = 2 Ω` | slide 2: 3 ∥ 6 | 3·6/(3 + 6) |
| `= 3000 A/s` | slide 3: total di/dt | 6/6 mH + 6/3 mH |
| `= 2 mH` | slide 3: L_eq | 1/(1/6 + 1/3) mH |
| `72 µC` | slide 3: q | (2 + 4) µF × 12 V |
| `= 6 µF` | slide 3: C_eq | 2 + 4 |
| `0.6 + j0.8 = 1∠53.13° ℧` | slide 4: Y_eq | Σ Y_k |
| `1∠−53.13° Ω` | slide 4: Z_eq | 1/Y_eq |
| `2 + j2 Ω` | slide 4: 4 ∥ j4 | 4·j4/(4 + j4) |
| `= 5 A` | slide 5: circulating current | (12 − 11)/0.2 |
| `11.5 V` | slide 5: terminal voltage | 12 − 5 × 0.1 |
| `0.25∠36.87° ℧` | slide 6: Y | 0.2 − j0.25 + j0.4 |
| `2.5∠36.87° A` | slide 6: I | Y × 10 |
| `2 + j1.5 A` | slide 6: KCL | I_R + I_L + I_C |
| `data-ans="2"` | exit 1 (Ω) | 3·6/9 |
| `data-ans="6"` | exit 2 (µF) | 2 + 4 |
| `data-ans="1"` | exit 3 (A) | 3 − 2 |
| `data-ans="0.5"` | exit 4 (℧) | abs(0.3 + j(0.6 − 0.2)) |

## v1.0.0 (22 Dec 2026)
First build, from the approved page. Differences from the page, by rule: the model text says "slide 5 gives each voltage source 0.1 Ω inside" (the page says "slide 4", but the real sources are on slide 5); the summary adds the Previous link to C8 (briefing: "When C8 ships, the chain becomes C7 → C8 → C9").
