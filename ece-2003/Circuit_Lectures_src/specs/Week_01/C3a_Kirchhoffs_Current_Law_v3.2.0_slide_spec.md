# C3a · Kirchhoff's Current Law: slide spec v3.2.0 (repo copy for lecture_check)

**Master spec:** Dropbox `/Electrical Engineering/Claude/10 Tools/ECE2003 Circuit Lectures/Week 01/C3a_Kirchhoffs_Current_Law_v3.2.0_slide_spec.md` (written by Claude Code on 2026-12-14 from Doug's slide-by-slide review, briefing `00 Team/Queue/2026-12-14_Main_briefing_ECE2003-C3a_next-version.md`). The master governs; this copy holds what the build checks read.

## Structure (five slides)

1. **KCL and why it holds.** ① Kirchhoff, 1845, a student at Königsberg, extends Ohm's work (1827) to networks with many branches. ② Branch and node, in the brief's exact words; the node's wire glows. ③ Green dots enter, orange dots leave (with a key); dq/dt = i1 + i2 − i3 − i4; bars Σ in = Σ out = 3.5 A. ④ Slowed thought experiment: 1 A extra for 1 µs → 1 µC; C = 4π ε0 r ≈ 1.11 pF; v ≈ 0.90 MV. ⑤ dq/dt = 0 → i1 + i2 − i3 − i4 = 0; numbers 2 + 1.5 − 2.5 − 1 = 0; instant by instant (DC, transients, AC); lumped assumption.
2. **The circuit.** ① circuit; ② four nodes (1, A, B, reference); ③ five branches; ④ currents with assumed directions, dot spacing shows current; ⑤ KCL at A: 3 = 2 + 1. Your turn: i2 = 2.5 A → i3 = 0.5 A.
3. **KCL at every node.** ① sign rule (entering +); ②–⑤ node 1, A, B, reference, built in the board table with the active node lit (node B: i3 − i4 = 0, no series rule stated); ⑥ add the four: each current once + and once −, 0 = 0, so 3 independent equations, the reference node dropped. Your turn: reference node → i_s = 3 A.
4. **Signs and closed surfaces.** ①–② i2 drawn up on purpose; KCL at A gives i2 = −2 A; arrow and equation unchanged; flows down. ③ Closed surface around A and B: 3 − 2 − 1 = 0, i3 inside cancels (supernode). Your turn: i3 drawn up → −1 A.
5. **Summary and exit ticket** (one end slide): five summary points with links back; exit questions 7 A, 5 equations, down, conservation of charge with nodes storing no charge.

Lab: sliders v_s (0–24 V) and R1–R4 (0.5–10 Ω); live currents and dots; KCL at every node live; arrows flip; closed surface around any node set. Experiments 1–4 as the brief lists, on the same live model. Light/dark theme switch: opens light, remembered in localStorage key `ece2003-circuit-lectures-theme`.

## Running circuit

| Branch | From → to (arrow) | Element | Value |
|---|---|---|---|
| s | reference → 1 | source v_s | 12 V |
| 1 | 1 → A | R1 | 2 Ω |
| 2 | A → reference | R2 | 3 Ω |
| 3 | A → B | R3 | 4 Ω |
| 4 | B → reference | R4 | 2 Ω |

R3 + R4 = 6 Ω; 6 ∥ 3 = 2 Ω; total 4 Ω; i_s = i1 = 3 A; v_A = 6 V; i2 = 2 A; i3 = i4 = 1 A; v_B = 2 V.

## Key numbers
| Value in file | Meaning | Recomputed |
|---|---|---|
| `LADDER = { VS: 12, R1: 2, R2: 3, R3: 4, R4: 2 }` | circuit (V, Ω) | i_s = i1 = 3 A, i2 = 2 A, i3 = i4 = 1 A |
| `I_STEADY: [2, 1.5, 2.5, 1]` | slide 1 stage ③ (A) | in 3.5 = out 3.5 |
| `I_IMBAL: [2, 1.5, 2, 0.5]` | slide 1 stage ④ (A) | in − out = 1 A |
| `IMBAL_T: 1e-6` | thought experiment (s) | q = 1 µC |
| `R_SPHERE: 0.01` | junction as a 1 cm sphere (m) | C = 1.11 pF, v = 0.90 MV |
| `YT2_I2: 2.5` | slide 2 Your turn (A) | i3 = 0.5 A |
| `X1: [3, 2, 4, 6]` | exit 1 (A) | i_x = 7 A |
| `X2_N: 6` | exit 2 | 5 equations |
| `E1_R2: 6` | Experiment 1 (Ω) | i1 = 2.4 A, i2 = 1.2 A, i3 = i4 = 1.2 A |
