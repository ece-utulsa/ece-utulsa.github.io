# Op-Amp Circuit Lab — source

Source of `ece-2003/Op-Amp_Circuit_Lab_v4.0.1.html` (ECE 2003, goes with C20 Op-Amp Circuits).
Author: Claude Code. Owner: Douglas Jussaume, University of Tulsa ECE.

| File | What it is |
|---|---|
| `build.py` | Writes the page: markup (schematics, controls, sections), CSP hashes, version stamp. |
| `lab.js` | The application script (circuit models, engine, display, controls, save and import). |
| `c15_base.css` | Base style sheet (house look of the circuit lectures; light `.L` and dark `.D` colours). |
| `figtree_fontface.css` | The Figtree font, embedded as data URLs (no network calls). |

## Build

    python3 build.py              # writes both files beside build.py
    python3 build.py --out DIR    # writes them into DIR

Outputs: `Op-Amp_Circuit_Lab_v4.0.1.html` (the release) and `Op-Amp_Circuit_Lab_v4.0.1_testbuild.html`
(the release plus the `window.OPAMP_TEST` hook, `TEST_BUILD = true`; never shipped). The release must rebuild
byte for byte from this folder (CLAUDE.md §4); only the Python standard library is needed.

## Where things are set

- Version, release date and changelog: top of `build.py` (`VERSION`, `RELEASED`, `CHANGELOG`).
- Slider ranges: `lab.js` §0 (`CTL_RANGE` and the value lists); `setRanges()` writes them into the sliders at
  start-up, and `validate()` checks imports against the same constants. The markup carries no min/max/step.
- The Real model's output headroom: `VSAT_HEADROOM` in `lab.js`; `build.py` reads it for the page text.
- Experiment numbers from the independent RK4 check: `EXP_NUMBERS` in `build.py`.
