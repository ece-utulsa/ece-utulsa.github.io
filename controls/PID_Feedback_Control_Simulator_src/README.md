# PID Feedback Control Simulator — source

Builds `controls/PID_Feedback_Control_Simulator_v<version>.html` (one self-contained file, no network calls).

- `engine/pid_engine.js` — loop model, closed-loop poles, RK4 simulation, plot decimation, step metrics.
- `ui/page.html`, `ui/page.css`, `ui/app.js` — page shell, styles (light view default, dark view optional), sidebar, block diagram, plots, readouts.
- `build.py` — joins the engine and page script inside one strict-mode function (nothing on `window`), computes the CSP hashes and writes the file. Deterministic: the same sources give the same bytes.

Build: `python3 build.py`

Developer tests (pre-check, not acceptance):
- `node tests/engine_tests.js tests/results/engine_results.json` — V1–V12 engine checks and a 300-case random sweep against independent references (closed forms; partial fractions with this file's own Durand–Kerner roots).
- `node tests/ui_tests.js ../PID_Feedback_Control_Simulator_v1.0.0.html tests/results/ui_results.json` — the built page in Chromium (Playwright): V7, V9, V12 on screen, entry validation, view switch, step-delay limit, no globals, no console errors, update time.
