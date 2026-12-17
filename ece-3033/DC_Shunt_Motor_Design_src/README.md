# DC Shunt Motor Design Simulation — source (engine, page and tests; current build v0.5.0)

Plain JavaScript calculation functions with no display code, as the build brief's Phase 1 asks
("DC Shunt Motor Design Simulation: Design Reference and Build Brief", Dropbox `20 Courses/ECE 3033`).
The page (Phases 2 to 4) is described below.

| File | Module (brief: "keep these as separate modules") |
| --- | --- |
| `engine/01_materials.js` | Material data: B–H curves, copper, densities, core-loss law, AWG areas |
| `engine/02_winding.js` | Winding: C, Z, a, commutator pitch and closure, R_A, slot fill, volts per bar |
| `engine/03_magnetic.js` | Magnetic circuit and shunt field: Carter factor, part densities, Φ(F), Simpson armature reaction, R_F |
| `engine/04_mechanical.js` | Part masses |
| `engine/05_losses.js` | Losses, e_r, temperature rise |
| `engine/06_test_bench.js` | Operating point, solve for power or torque, magnetization curve |
| `engine/07_reference_motor.js` | Reference 5 hp, 240 V, 1750 rpm inputs |
| `engine/08_checks.js` | Decision table, limits, design checks and display formats |
| `engine/09_tests_score.js` | Test program, overload run, score table and score gates, frame size |

The files are classic scripts that share one scope, in file-name order, so a later build can inline
them into one HTML file.

Developer test (not acceptance):

    node tests/run_acceptance.js [outDir]

It writes `results.json`, `results_tables.html` and `results_tables.md` (default `tests/out/`).

## Phases 2 to 4: guided design, test bench and score, lesson layer (v0.5.0)

- `ui/page.html`, `ui/page.css`, `ui/views.js`, `ui/app.js` — the page. `views.js` holds the Machine views tab (canvas drawings) inside one function, `MachineViews`, that returns mount, stop and show. `app.js` uses the engine functions; the build joins engine and page into one strict-mode script (nothing on `window`).
- `python3 build.py` writes `../DC_Shunt_Motor_Design_v0.5.0.html` and prints the CSP hashes. The build is deterministic.
- `node tests/ui_smoke.js <out-dir>` — developer UI smoke test (Playwright/Chromium): no console or CSP errors, drives the guided decisions, checks speeds against the one-change table, opens every view (each machine sub-view included) and the data page, screenshots at 1366×768 and 125 % zoom.
- Phase 4 (lesson layer) lives in the LESSON LAYER section of `ui/app.js`: "What this changes" notes, the prediction log, the Lessons tab and the Homework tab. Homework answers are kept in memory only.
- `tests/out/*.png` screenshots are local evidence and are not committed.
