# Op-Amp Circuit Lab — source

Source of `ece-2003/Op-Amp_Circuit_Lab_v4.0.3.html` (ECE 2003, goes with C20 Op-Amp Circuits).
Author: Claude Code. Owner: Douglas Jussaume, University of Tulsa ECE.

| File | What it is |
|---|---|
| `build.py` | Writes the page: markup (schematics, controls, sections), CSP hashes, version stamp. |
| `lab.js` | The application script (circuit models, engine, display, controls, save and import). |
| `c15_base.css` | Base style sheet (house look of the circuit lectures; light `.L` and dark `.D` colours). |
| `figtree_fontface.css` | The Figtree font, embedded as data URLs (no network calls). |
| `tests/` | Developer checks (not acceptance): `check_opamp.py` (independent recomputation of every displayed number, the experiment numbers, imports, Real-mode limits) `check_paused.py` (every control changed while paused) and `check_recompute.py` (the paused recompute's bounded step against the full running step), with their Playwright drivers `drive.js`, `paused.js` and `recompute.js`. |

## Build

    python3 build.py              # writes both files beside build.py
    python3 build.py --out DIR    # writes them into DIR

Outputs: `Op-Amp_Circuit_Lab_v4.0.3.html` (the release) and `Op-Amp_Circuit_Lab_v4.0.3_testbuild.html`
(the release plus the `window.OPAMP_TEST` hook, `TEST_BUILD = true`; never shipped). The release must rebuild
byte for byte from this folder (CLAUDE.md §4); only the Python standard library is needed.

## Developer checks

    python3 build.py                                  # the checks use the test build written beside build.py
    NODE_PATH=<folder holding playwright> python3 tests/check_opamp.py
    NODE_PATH=<folder holding playwright> python3 tests/check_paused.py
    NODE_PATH=<folder holding playwright> python3 tests/check_recompute.py [N_random] [seed]

They need Node.js with Playwright and Chromium; set `OPAMP_BUILD_DIR` to check a build written elsewhere.
Their scratch files go to a temporary folder, not into this one.

## Where things are set

- Version, release date and changelog: top of `build.py` (`VERSION`, `RELEASED`, `CHANGELOG`).
- Slider ranges: `lab.js` §0 (`CTL_RANGE` and the value lists); `setRanges()` writes them into the sliders at
  start-up, and `validate()` checks imports against the same constants. The markup carries no min/max/step.
- Everything the page text shares with the script (V/div stops, speeds, presets, the default part, the resistor
  range, the voltage step, the window rules, the round-off floor, the storage keys, the subscript drop, the
  paused-recompute rules, the worksheet box size, Experiment 2's setup): `lab.js` §0 and §7; `build.py` reads them
  (section "VALUES READ FROM lab.js") and computes the worked numbers in the Real-mode cards from them.
- Paused recompute: `RECOMPUTE_STEPS_PER_SAMPLE`, `RECOMPUTE_SLICE_MS`, `RECOMPUTE_SETTLE_MS` in `lab.js` §0; the
  design is described above `startRecompute` (§3).
- Schematic geometry: `build.py` section CONSTANTS (named sizes and offsets) and one coordinate table per circuit
  (`G_INV` … `G_SCH`, section CIRCUITS).
- The Real model's output headroom: `VSAT_HEADROOM` in `lab.js`; `build.py` reads it for the page text.
- Experiment numbers from the independent RK4 check (`tests/check_opamp.py`, section C): `EXP_NUMBERS` in `build.py`.
