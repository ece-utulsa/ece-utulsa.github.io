#!/usr/bin/env python3
"""make_404.py — build the site-wide 404.html that forwards old versioned links.

TOC
  1. Constants
  2. Scan for current versioned files
  3. Page template (CSP-hashed script and style)
  4. main: write or --check

Every shipped tool and lecture file is named <Stem>_v<MAJOR.MINOR.PATCH>.html and a
release deletes the superseded version. A saved or open link to an old version then
reaches GitHub Pages' 404 page. This script writes /404.html with a map from each
stem to the path of its current version, so the page sends the visitor on to the
current version of the same file. A lecture that was renumbered (same title, new
C-number) is found by its title, where that title is unique. A page moved to a new stem
is forwarded through RENAMED. A path matched by none of these
(a retired or retitled page) gets a plain note and a link to the course page of its folder.

Run after every release that adds, renames or bumps a versioned file:
    python3 scripts/make_404.py          # writes 404.html
    python3 scripts/make_404.py --check  # exit 1 if 404.html is out of date
"""
import base64, hashlib, json, os, re, subprocess, sys

# ═══ 1. CONSTANTS ═══
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "404.html")
PAGE_VERSION = "v1.1.0"
VERSIONED = re.compile(r"^(?P<stem>.+)_v(?P<ver>\d+\.\d+\.\d+)\.html$")
SKIP_PARTS = ("_src/", "/src/", "/specs/", "/tests/", "scripts/")  # never shipped pages
NUMBERED = re.compile(r"^C\d+[ab]?_(?P<title>.+)$")  # lecture stems: C<number>[a|b]_<Title>
# A retired stem whose page now lives under another stem: old stem → new stem (forwarded while the old has no file).
RENAMED = {"Problem_Solutions": "Problem_Solutions_Second_Order_Circuits"}  # ece-2003 second-order page → problem-solutions/


# ═══ 2. SCAN ═══
def tracked_files():
    """Files git tracks in the working tree (the shipped site)."""
    out = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True, check=True)
    return [p for p in out.stdout.splitlines() if p]


def current_map():
    """Map stem → '/path/to/<stem>_vX.Y.Z.html' for every tracked versioned page.

    Where one stem has more than one file (allowed outside the lecture series), the
    highest version wins and the duplicate is reported on stderr."""
    found = {}  # stem → (version tuple, path)
    for path in tracked_files():
        if any(part in path for part in SKIP_PARTS):
            continue
        m = VERSIONED.match(os.path.basename(path))
        if not m:
            continue
        stem, ver = m.group("stem"), tuple(int(x) for x in m.group("ver").split("."))
        if stem in found:
            print(f"note: two versions of {stem}; forwarding to the higher", file=sys.stderr)
            if found[stem][0] > ver:
                continue
        found[stem] = (ver, "/" + path)
    for old, new in RENAMED.items():
        if old not in found and new in found:
            found[old] = found[new]
    return {stem: found[stem][1] for stem in sorted(found)}


def title_map(current):
    """Map lecture title (stem without its C-number) → current path, for unique titles only."""
    seen = {}
    for stem, path in current.items():
        m = NUMBERED.match(stem)
        if m:
            seen.setdefault(m.group("title"), []).append(path)
    return {t: paths[0] for t, paths in sorted(seen.items()) if len(paths) == 1}


# ═══ 3. TEMPLATE ═══
STYLE = """
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#fff;color:#1a1a1a;line-height:1.5}
main{max-width:40rem;margin:3rem auto;padding:0 1.25rem}
h1{font-size:1.5rem;margin:0 0 .75rem}
p{margin:.5rem 0;font-size:1.05rem}
a{color:#0b4f9c}
a:focus{outline:3px solid #0b4f9c;outline-offset:2px}
""".strip()

SCRIPT_TEMPLATE = """
/* Forward an old versioned address to the current version of the same file. */
(function () {
  var CURRENT = __MAP__;
  var VERSIONED = /^(.+)_v\\d+\\.\\d+\\.\\d+\\.html$/;
  var path = window.location.pathname;
  var name = decodeURIComponent(path.split("/").pop() || "");
  var match = VERSIONED.exec(name);
  var target = match ? CURRENT[match[1]] : undefined;
  var TITLES = __TITLES__;
  var numbered = match && !target ? /^C\\d+[ab]?_(.+)$/.exec(match[1]) : null;
  if (numbered) { target = TITLES[numbered[1]]; }
  var msg = document.getElementById("msg");
  var link = document.getElementById("go");
  if (target && target !== path) {
    msg.textContent = "This page has a newer version. Taking you there now.";
    link.textContent = "Open the current version";
    link.setAttribute("href", target + window.location.hash);
    window.location.replace(target + window.location.hash);
    return;
  }
  var FOLDERS = __FOLDERS__;
  var folder = path.split("/").filter(Boolean)[0];
  if (folder && FOLDERS.indexOf(folder) >= 0) {
    link.setAttribute("href", "/" + folder + "/");
    link.textContent = "Go to the course page";
  }
})();
""".strip()

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<!-- 404.html {ver} — generated by scripts/make_404.py; do not edit by hand.
     Owner: Claude Code (author). Forwards old versioned links to the current version. -->
<meta name="version" content="{ver}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src '{sh}'; style-src '{ch}'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>Page moved {ver}</title>
<style>{style}</style>
</head>
<body>
<main>
<h1>This address has moved</h1>
<p id="msg" role="status" aria-live="polite">This page is not at this address. Lecture and tool files get a new name with each update.</p>
<p><a id="go" href="/">Go to the home page</a></p>
</main>
<script>{script}</script>
</body>
</html>
"""


def csp_hash(text):
    """CSP sha256 source for an inline block's exact text."""
    return "sha256-" + base64.b64encode(hashlib.sha256(text.encode("utf-8")).digest()).decode()


def render():
    """The full 404.html text."""
    current = current_map()
    mapping = json.dumps(current, indent=0, ensure_ascii=True, separators=(",", ":"))
    titles = json.dumps(title_map(current), indent=0, ensure_ascii=True, separators=(",", ":"))
    folders = sorted({p.split("/")[1] for p in current.values() if p.count("/") > 1})
    script = SCRIPT_TEMPLATE.replace("__MAP__", mapping).replace("__TITLES__", titles).replace("__FOLDERS__", json.dumps(folders))
    return PAGE.format(ver=PAGE_VERSION, sh=csp_hash(script), ch=csp_hash(STYLE), style=STYLE, script=script)


# ═══ 4. MAIN ═══
def main():
    """Write 404.html, or with --check report whether it is current."""
    text = render()
    if "--check" in sys.argv:
        old = open(OUT, encoding="utf-8").read() if os.path.exists(OUT) else ""
        if old != text:
            print("404.html is out of date: run python3 scripts/make_404.py")
            sys.exit(1)
        print("404.html is current")
        return
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(text)
    print("wrote 404.html")


if __name__ == "__main__":
    main()
