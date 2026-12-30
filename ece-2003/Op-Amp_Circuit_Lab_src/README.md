# Op-Amp Circuit Lab — source

Source of `ece-2003/Op-Amp_Circuit_Lab_v4.1.1.html` (ECE 2003, goes with C20 Op-Amp Circuits).
Author: Claude Code. Owner: Douglas Jussaume, University of Tulsa ECE.

| File | What it is |
|---|---|
| `build.py` | Writes the page: markup (schematics, controls, sections), CSP hashes, version stamp. |
| `lab.js` | The application script (circuit models, engine, display, controls, save and import). |
| `c15_base.css` | Base style sheet (house look of the circuit lectures; light `.L` and dark `.D` colours). |
| `figtree_fontface.css` | The Figtree font, embedded as data URLs (no network calls). |
| `tests/` | Developer checks (not acceptance): `check_opamp.py` (independent recomputation of every displayed number, the experiment numbers, imports, Real-mode limits) `check_paused.py` (every control changed while paused: held until Run, then applied) `check_engine.py` (the engine step against a fine-step reference: Schmitt trigger, comparator, Real slewing) and `labels.js` (every schematic value label at its widest possible text: inside the figure, clear of other labels, elements and wires; the readout column over random states) `fields.js` (each worksheet and settings field stored or imported bad, one at a time: a bad field is refused or dropped alone with its cause named, nothing valid is lost, start-up never stops; the Part list's custom choice) `waves.js` (the sine defaults of DEF-410; the sawtooth and pulse of DEF-411 on every circuit, Ideal and Real, against independent formulas and the circuit physics; the duty cycle as a checked field), `longrun.js` (TEST-OA410-001: the integrator run for ten simulated minutes under three frame timings with a jumping source, against the exact periodic solution and Test's oracle `ref_oracle_v410.js`, copied unchanged from the v4.1.0 suite additions) and `steptext.js` (every engine step the page states equals the step in force, and names the bound that sets it), with their Playwright drivers `drive.js` and `paused.js`. |

## Build

    python3 build.py              # writes both files beside build.py
    python3 build.py --out DIR    # writes them into DIR

Outputs: `Op-Amp_Circuit_Lab_v4.1.1.html` (the release) and `Op-Amp_Circuit_Lab_v4.1.1_testbuild.html`
(the release plus the `window.OPAMP_TEST` hook, `TEST_BUILD = true`; never shipped). The release must rebuild
byte for byte from this folder (CLAUDE.md §4); only the Python standard library is needed.

## Developer checks

    python3 build.py                                  # the checks use the test build written beside build.py
    NODE_PATH=<folder holding playwright> python3 tests/check_opamp.py
    NODE_PATH=<folder holding playwright> python3 tests/check_paused.py
    NODE_PATH=<folder holding playwright> python3 tests/check_engine.py
    NODE_PATH=<folder holding playwright> node tests/labels.js <test build> <out.json> 1366 768 1 light
    NODE_PATH=<folder holding playwright> node tests/steptext.js <test build> <out.json>
    NODE_PATH=<folder holding playwright> node tests/fields.js <test build> <out.json>
    NODE_PATH=<folder holding playwright> node tests/waves.js <test build> <out.json>
    NODE_PATH=<folder holding playwright> node tests/longrun.js <test build> <out.json> 600 all     # about 2 h; add a shard k/n to split it

They need Node.js with Playwright and Chromium; set `OPAMP_BUILD_DIR` to check a build written elsewhere.
Their scratch files go to a temporary folder, not into this one.

## Where things are set

- Version, release date and changelog: top of `build.py` (`VERSION`, `RELEASED`, `CHANGELOG`).
- Slider ranges: `lab.js` §0 (`CTL_RANGE` and the value lists); `setRanges()` writes them into the sliders at
  start-up, and `validate()` checks imports against the same constants. The markup carries no min/max/step.
- Everything the page text shares with the script (V/div stops, speeds, presets, the default part, the resistor
  range, the voltage step, the window rules, the scope's sampling limits, the round-off floor, the storage keys,
  the subscript drop, the worksheet box size, the ten experiment setups `EXPS`): `lab.js` §0 and §7; `build.py`
  reads them (section "VALUES READ FROM lab.js"), writes the experiment cards' setups from `EXPS`, works out the
  setup-derived numbers in their answers (`see_fields`; the build stops where an answer's words would no longer hold)
  and computes the worked numbers in the Real-mode cards from them.
- Values changed while paused: held until Run (`HELD`, `applyHeld`, `heldNote` in `lab.js` §3 and §6; ruling of
  29 December 2026, no paused recalculation).
- Undersampled sources: `MIN_SAMPLES_PER_PERIOD`, `ALIAS_SAMPLES` in `lab.js` §0; `fastSources`, `renderAlias` (§5).
- Engine step: `stepSize`, `stepBound`, `stepTooLong` (§3) with `SRC_STEPS_PER_PERIOD`, `MAX_SRC_STEPS_PER_WINDOW` (§0);
  steps end at every jump and corner of a square, pulse, sawtooth or triangle (`jumpSteps`, `nextBreak`, `atBreak`, with
  `SNAP_REL` in §0), whose values just before and after go into the window boxes (`foldExtremes`, `measure`).
- Waveform keys and names: `WAVES`, `WAVE_WORDS` in `lab.js` §0; `build.py` reads both for the menus and the experiment text.
- Schematic geometry: `build.py` section CONSTANTS (named sizes and offsets) and one coordinate table per circuit
  (`G_INV` … `G_SCH`, section CIRCUITS).
- The Real model's output headroom: `VSAT_HEADROOM` in `lab.js`; `build.py` reads it for the page text.
- Experiment numbers from the independent RK4 check (`tests/check_opamp.py`, section C): `EXP_NUMBERS` in `build.py`.
