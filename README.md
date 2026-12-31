# ece-utulsa.github.io

[Visit Site](http://ece-utulsa.github.io)

## Old links (404.html)

Each release renames a versioned file (`<Stem>_vX.Y.Z.html`) and deletes the old one. `404.html` at the site root forwards any old versioned address to the current version of the same file. It is generated: after every release that adds, renames or bumps a versioned file, run `python3 scripts/make_404.py` and commit the result. `python3 scripts/make_404.py --check` fails if it is out of date. A renumbered lecture (same title, new C-number) is found by its title.
