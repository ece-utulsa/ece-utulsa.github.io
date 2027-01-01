# C4b · Signals: slide spec v1.0.0 (repo copy for lecture_check)

> v1.0.0 (1 Jan 2027): a new lecture, first in Week 2, before C5. Doug's approval, relayed with his Allow in the session: new lecture "Signals" (sine and cosine, step, ramp, impulse), "lets put it live". Demo release once lecture_check passes (Interactive Lecture Standard v1.0; CLAUDE.md §9, ECE 2003 Circuit Analysis Lectures); the Director verifies and merges. No links cascade: no other lecture changes (C4's Next link stays on C5).

**Design standard:** the approved page itself, claude.ai artifact version 1798839505-3f71, 109,831 bytes, SHA-256 0c76a0dc091347d6b192764df457640405c846165592d977ac35725a1ddc6ae1. The build matches it word for word and picture for picture, except for the items under "Differences from the page". Where this file and the page differ, the page governs.

**Label:** C4b (free; nothing is renumbered; live lecture numbers, file names and addresses stay as they are).

**Placement:** Week 2, first, before C5 Complex Algebra and Phasors (its last sentence: "Next come phasors."). Source folder `C4b_Signals/` with its own page layout (`page.html`), not the shared lecture shell or circuit core; the shared start-up helper `page_start/` (script first, clips after it as `<template data-src>`, Play held until the script is ready, a press before a clip has arrived remembered, the stall note). Built file `Circuit_Lectures/Week_02/C4b_Signals_v1.0.0.html`. Previous: C4 The Passive Sign Convention and Power Balance (`../Week_01/C4_Passive_Sign_Convention_and_Power_Balance_v2.1.15.html`); Next: C5 Complex Algebra and Phasors (`C5_Complex_Algebra_and_Phasors_v2.1.15.html`).

**Decisions this version carries:** the page's content, pictures, sliders, builder and problems as approved; the page's spoken spellings (cosign, sign, voltidge, milli second, micro coulomb, Arya bhatta, you of tee, are of tee, tee zero); voice en-GB-LibbyNeural at the page's rate 0.85 (−15 %); one Play runs straight through all 114 sentences (the page's own player).

## Structure (one scrolling page, four sections)

**Header** (stays on screen and marks the current section): "Signals"; buttons Lecture, Sliders, Build, Your turn; Dark view. Light view first.

1. **Lecture** (114 sentences; each has its own lit equation, its picture and, in the parts that have them, its lines beside the picture with step chips). Fourteen part buttons that only jump, grouped in five sittings (Sine and cosine, Switches, Ramps, Impulses, Both); one Play from the first sentence to the last, then "Play again".
   - Start (1–6): a signal is a voltage or current as a function of time; two families: sine and cosine repeat, the step, ramp and impulse switch.
   - Circle (7–18): Aryabhata's table; the point on the circle; cosine across, sine up; angle ωt; T = 2π/ω, f = 1/T, ω = 2πf; 60 Hz: T = 16.7 ms, ω = 377 rad/s.
   - Three numbers (19–26): v(t) = V_m cos(ωt + φ); a positive phase earlier (left), a negative phase later (right); how far = |φ|/360° T; ωt in radians, φ in degrees; 1 radian = 57.3°.
   - Example 1 (27–35): peaks at 2 ms and 14 ms, 5 V: T = 12 ms, ω = 524 rad/s, φ = −60°, v(t) = 5 cos(524t − 60°) V; check at 2 ms.
   - Lead or lag (36–45): sin x = cos(x − 90°), −cos x = cos(x ± 180°); Example 2: v(t) = 4 sin(ωt + 120°) V = 4 cos(ωt + 30°) V, i(t) = 3 cos(ωt − 30°) A, the current lags by 60°; nearest peaks; the same ω only.
   - Switching (46–52): Heaviside, Dirac, Schwartz (timeline); singularity (switching) functions; a switch as a jump.
   - Step (53–63): u(t); A u(t); u(t − t0) delayed, u(t + t0) advanced; the argument; 5u(t − 1) − 5u(t − 4), a pulse; f(t) u(t) one-sided.
   - Ramp (64–73): r(t) = ∫ u(τ) dτ = t u(t); dr/dt = u(t); K r(t); r(t − t0), r(t + t0); r(t − 2) = (t − 2) u(t − 2); 3r(t) − 3r(t − 2) stays at 6 V.
   - Example 3 (74–81): v(t) = 2r(t) − 2r(t − 2) − 2u(t − 4) − r(t − 4) + r(t − 6), corner by corner; check at 5 s: 10 − 6 − 2 − 1 + 0 = 1 V.
   - Impulse (82–95): pulses of area 1 to δ(t); the arrow and its strength; K δ(t − t0); 10 μC in 1 ms is 10 mA, in 0.1 ms 100 mA, all at once i(t) = (10 μC) δ(t); sifting ∫ f(t) δ(t − a) dt = f(a), t² at 2 s gives 4; δ(t) = du/dt.
   - One family (96–99): δ → u → r by integration, back by derivatives; ∫ r = ½t² u(t).
   - Example 4 (100–103): the slope of Example 3: 2u(t) − 2u(t − 2) − 2δ(t − 4) − u(t − 4) + u(t − 6).
   - Together (104–107): a cosine of period 12 ms times u(t) starts at 0; times a pulse, a burst; delaying only the step; t − 4 ms in both places.
   - Summary (108–114): seven lines; next come phasors (C5).
2. **Sliders: three sliders, one sinusoid**: V_m 0.5–6 V, f 25–200 Hz, φ −180° to 180° in 5° steps; the turning point at time 0 with its angle; v(t) against time with the phase-0 wave dashed; drag the plot to shift the phase; presets Cosine, Sine, −cosine, −sine; Let time run. Back to the lecture.
3. **Build: the dashed signal from steps and ramps**: six targets (Pulse, Stairs, Triangle, Sawtooth, Trapezoid, Down and up); Step or Ramp, size −5 to 5 (not 0), start 0 to 8 s, Add it, Take the last one away, at most 8 pieces; the sum against the target, the next piece dotted, the slope of the sum below (a step becomes an impulse arrow); feedback names the first time the sum and the target differ; green when it matches. Back to the lecture.
4. **Your turn: five problems** (the exit check, L-6, with the six Build targets as practice): Check, Hint (two levels), Show solution and Clear my answers; a picture completes itself when the answer is right. Answers kept in this browser (key `ece2003-c4b-work`).
   - 1: read the plot (peaks at 1 ms and 9 ms, 3 V): V_m = 3 V, ω = 785.4 rad/s (±4), φ = −45° (±0.6);
   - 2: v(t) = 6 sin(ωt + 50°) V as a cosine: −40°; i(t) = 2 cos(ωt + 10°) A leads by 50°;
   - 3: ramps and steps of a plotted voltage: 3, −3, −4, −2;
   - 4: slope of 5r(t) − 5r(t − 2) − 10u(t − 6): u, u, δ; 0 V/s at 4 s;
   - 5: −3u(t + 4): on at −4 s, then −3 V; ∫ (4t + 1) δ(t − 2) dt = 9.

**Narration:**
- One clip per sentence (114), voice en-GB-LibbyNeural at rate −15 % (the page's speechSynthesis rate 0.85, Libby first), from the page's spoken text (array S, third item, already respelled by the page), word for word; no spoken changes.
- After the clip ends the next sentence waits 1.4 s plus the sentence's extra hold h, or until the picture has stopped, whichever is later (the page's timing). With the voice off, every sentence plays on the page's own timers. One voice at a time.

## Differences from the page

- **Footer:** the course page (as C23: "Course page: ECE 2003 Circuit Analysis Lectures", linking the course index); Previous, C4 The Passive Sign Convention and Power Balance; Next, C5 Complex Algebra and Phasors; "Week 2 · C4b" with the version badge; the version line. The page has no footer. No build notes.
- **Title and version:** `<title>` "Signals v1.0.0" (the page: "Signals"), `<meta name="version">`, header comment with owner line, badge and version line agree. The heading stays "Signals".
- **Security header and a self-contained file:** CSP with script and style hashes; Google font links removed, Inter and STIX Two Text (latin and greek) embedded, the files of C27b and C32b; the claude:search meta removed.
- **Recorded clips** instead of the browser's voice, through one audio element, with the start-up helper (page_start/): the script comes first and the clips after it, so Play works from page opening; the controls read "Loading the lecture" until the script is ready. The page's window.__u and its window.__t test object are not shipped.
- **Markup:** a small whitelisted builder (mk) instead of innerHTML and insertAdjacentHTML; same elements and attributes (its lists also hold the choice lists of Your turn and the clip paths of the curves). The answer boxes' widths are set from data-w (the CSP blocks style attributes).
- **Phase presets:** the four preset buttons of Sliders carry `data-ph` in place of `data-p`, because lecture_check reads every `[data-p]` element as a player. Nothing visible changes.
- **Storage keys:** Dark view under `ece2003-theme` (series key); the work under `ece2003-c4b-work` instead of the page's short key `sg1`; stored answers fill the boxes only from a list, at most 12 characters each.
- **Contrast (lecture_check 10), smallest changes, as C18b and C32b for the same page family:**
  1. orange text in the drawings: light #c94700 (4.79:1) in place of #e05a00 (3.73:1); dark as the page;
  2. halo copies behind labels carry aria-hidden, with a small background patch under each haloed label for lecture_check, placed at the label's measured centre (canvas measureText in the label's font); nothing visible changes;
  3. the dimmed heading "2. They switch" (sentence 4, the page's 0.16 opacity: 1.41:1) is drawn at full strength in the page's soft grey (#5a6572 light, #aab4c0 dark); its panel stays dimmed;
  4. the green check mark on the grey history card (sentence 50): light #007c3a (4.70:1 on #eef1f5) in place of #00803c (4.46:1); dark as the page.
- **Layout fits at 1366 px, on a phone and at 125 % zoom** (Interactive Lecture Standard and CLAUDE.md §5; the page overflowed in both places):
  1. Your turn 4: the answer line with its three choice lists was wider than its column (492 px in 423 px at 1366 × 768; 450 in 358 on a phone) and ran into Your turn 5. Its three terms are grouped, and the line may break between them, at the same size (lesson.js markup; additions.css 4);
  2. the lines beside the picture: at 125 % zoom (1093 × 614 CSS px) the Summary and the last Impulse lines overflowed their box at the page's smallest type (15 px) and the first lines scrolled out of view. Where that happens, and only there, the lines now close up, down to 1.3 line heights (fit() in lesson.js; additions.css 5). At 1366 × 768 nothing changes.
- **Counter for the checker:** an off-screen "Sentence k of 114" (class `pos`), `data-p="lecture"`, class `n` on Next. Nothing visible changes.

Left out on purpose (not on the page; lecture_check did not ask for them): no "Before you start" or predict question, no exit ticket beyond Your turn, no Model panel, no worksheet file.

## Key numbers

Every value below was recomputed by `tests/independent_check_c4b.py` (from the definitions, with sympy for the derivatives and integrals) and appears in the built file exactly as written here.

| In the file | What it is |
|---|---|
| `60 Hz: ${T_} = 16.7 ms` | the outlet: period |
| `${w_} = 377 rad/s` | the outlet: ω = 2π · 60 |
| `1 radian = 57.3°` | units of the phase |
| `${T_} = 14 − 2 = 12 ms` | Example 1: period |
| `${w_} = ${fr(pi2,'0.012 s')} = 524 rad/s` | Example 1: ω |
| `${ph} = −${fr('2','12')}(360°) = −60°` | Example 1: phase |
| `${vt} = 5 cos(524${t_} − 60°) V` | Example 1: the answer |
| `at 2 ms: ${W} = 1.05 rad = 60°` | Example 1: the check |
| `${vt} = 4 cos(${W} + 30°) V` | Example 2: the sine as a cosine |
| `the current lags by 60°` | Example 2: the answer |
| `3${R(t_)} − 3${R(tm(2))}: stays at 6 V` | a ramp stopped at 2 s |
| `5 s: 10 − 6 − 2 − 1 + 0 = 1 V ✓` | Example 3: the check at 5 s |
| `(10 mA)(1 ms) = 10 μC` | the impulse of current: charge |
| `(100 mA)(0.1 ms) = 10 μC` | the same charge in a tenth of the time |
| `const Q3L=[['r',3,1],['r',-3,3],['u',-4,3],['u',-2,5]];` | Your turn 3: the plotted voltage |
| `[['a','amplitude in volts',3,.05],['b','omega in radians per second',785.4,4],['c','phase in degrees',-45,.6]]` | Your turn 1 answers |
| `[['a','phase of the voltage as a cosine, in degrees',-40,.3],['b','angle between them in degrees',50,.3],['c','lead or lag','leads']]` | Your turn 2 answers |
| `[['a','size of the ramp at 1 second',3,.01],['b','size of the ramp at 3 seconds',-3,.01],['c','size of the step at 3 seconds',-4,.01],['d','size of the step at 5 seconds',-2,.01]]` | Your turn 3 answers |
| `['d','slope at 4 seconds, in volts per second',0,.01]` | Your turn 4: the slope at 4 s |
| `[['a','time when it switches on, in seconds',-4,.01],['b','voltage after that, in volts',-3,.01],['c','value of the integral',9,.01]]` | Your turn 5 answers |
