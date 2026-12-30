# Circuits_Roadmap_src

Source of `ece-2003/Circuits_Roadmap_v2.0.19.html` (The Circuits Roadmap, ECE 2003 Circuit Analysis).
Author: Claude Code. The shipped page is generated; edit these files, never the HTML.

## Build

    python3 build.py --out <folder or file.html>

With a folder, the file `Circuits_Roadmap_v2.0.19.html` is written inside it. The build reads only the files in this
folder (relative paths), uses no network and no randomness, and prints the size, SHA-256 and the two CSP hashes
(script-src, style-src) of what it wrote. The same inputs give the same bytes; to check a shipped file:

    python3 build.py --out /tmp/rebuild.html && cmp /tmp/rebuild.html ../Circuits_Roadmap_v2.0.19.html

Python 3, standard library only (built and checked with Python 3.13.18).

## Files

| File | What it holds |
|---|---|
| `build.py` | Phases, connections and their evidence quotes, tour stages, map geometry and thumbnails, CSS, the page script, and the page assembly with its hash-based CSP. Version (`VERSION`) and release date (`RELEASED`) are at the top. |
| `data/lectures.json` | The schedule: 16 weeks, each with its topic and lectures (id, title, file relative to `ece-2003/`). It is the `SERIES` array of `ece-2003/index.html` plus the Week 12 lectures C25b and C26b and the files of the 30 Dec 2026 links cascade after C26b v2.0.0 (C25 v1.0.5, C25b v2.0.2, C26 v1.0.6, C26b v2.0.0, C27 to C32 v1.0.5) and after C15 v2.0.0, C16 v2.0.0 and C17 v2.0.0 (C1 to C22, links only), and the Week 6 lecture C16b v1.0.0 (with the links-only cascade C1 to C22), and after C18 v2.0.0 (C1 to C22, links only), and after C20 v2.0.0 (C1 to C22 and C18b, links only), and after the small changes C13 v1.1.5, C14 v1.1.5 and C30 v1.0.7 (C1 to C22, C16b, C18b and C25 to C32, links only), and the C16b v2.0.0 rework (C1 to C22, C18b and C20b, links only), and the Week 13 lecture C27b v1.0.0 (C25 to C32, links only). When a lecture file is renamed, change it here. |
| `data/figtree_font.css` | The Figtree `@font-face` rule (SIL Open Font License 1.1) as embedded in the C26 lecture, so the page makes no font request. |

## Rules the build enforces (assertions)

- 38 lectures over weeks 1 to 16; each phase holds its weeks' lectures once, in week order.
- Every evidence row's lectures belong to the phases its connection joins.
- Every progress-bar value the tour and the connections can reach has a CSS width rule.
- No arrow leaves the top of the map.

The evidence quotes are checked against the lectures' visible text by the author's `check_roadmap.py`, which is not part
of the shipped source.
