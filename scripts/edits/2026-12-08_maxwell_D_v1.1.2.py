#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell D "The consequence" v1.1.2 (Animation Rubric §6.4).

Purpose: reproduce the draft PR "Maxwell D — The consequence v1.1.2".
Briefing: Queue/2026-12-08_ClaudeCode_briefing_Maxwell-D-consequence_v1.1.2.md (STANDING GO 2026-11-15).
Fix list: PPR-AT-041-6 remainder (S9 distributed note names a concrete conductor, a 1 cm wire),
VIS-MXD-003 (S9 "v = … m/s" label inside the 660-wide viewport for every scrub value),
VIS-MXD-006 (Export video shown only inside a hosting frame, as Maxwell C v1.1.2 VIS-MXC-004(b)).
HELD, not touched: CSP (SEC-MXD-001), CX_GATE (SEC-MXD-002/003), βl angle format, PPR J1–J3 (incl.
PPR-AT-041-2 and the held Minors), VIS-MXD-001/-004 (font size basis), VIS-MXD-005, AMBER in siblings.

Input: v1.1.1 as shipped on PR #212 head 83c90f9 (ece-4123/maxwell_D_consequence_en.html, 3,412,908 B,
SHA-256 7a4cb4d2…968f). Only maxwell-scene.jsx, animations.jsx, the inner template and the outer wrapper change.
Usage (from the repo root):
  python3 -I scripts/edits/2026-12-08_maxwell_D_v1.1.2.py
The input is checked against PRE_SHA, round-tripped unchanged through scripts/design_bundle.py, edited by
exact string replacements (each asserted to match the stated number of times), repacked and written in place.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_D_consequence_en.html'
PRE_SHA = '7a4cb4d206edeaef4471ed7b5e779dec8e55388067f13d738f1af34cf1dd968f'   # v1.1.1, PR #212 83c90f9
SCENE = 'ad057b78-aeb6-4bb3-bd0c-6ed6247d43ac'     # maxwell-scene.jsx
ANIM = '7b0c0eb9-efc3-4d0f-8e3b-69913e2be47e'      # animations.jsx (stored as .bin)
OLD_VERSION = 'v1.1.1'
VERSION = 'v1.1.2'
TITLE = 'Maxwell’s Equations D — The consequence'
OLD_DATE = '2026-12-07'
DATE = '2026-12-08'


def sha(path):
    """SHA-256 of a file, hex."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


# ═══ maxwell-scene.jsx ═══
def scene(js):
    """PPR-AT-041-6 remainder, VIS-MXD-003, version stamp."""
    js = rep(js, "//   Version " + OLD_VERSION + " (" + OLD_DATE + ") · group D build · revision author: Claude Code.\n",
             "//   Version " + VERSION + " (" + DATE + ") · group D build · revision author: Claude Code.\n"
             "//   v1.1.2: PPR-AT-041-6 (rest) S9 note names the conductor, a 1 cm wire · VIS-MXD-003 S9 'v = … m/s'\n"
             "//   label stays inside the stage for every scrub value · VIS-MXD-006 Export video only inside a host frame.\n"
             "//   v1.1.1 (" + OLD_DATE + "):\n")
    # Named constants for the S9 velocity label (VIS-MXD-003), next to the other S9 layout constants.
    js = rep(js, "const LUMPED_RATIO = 0.01;   // l/λ below which the build calls a part lumped (rule value held: PPR-AT-041-J3)\n",
             "const LUMPED_RATIO = 0.01;   // l/λ below which the build calls a part lumped (rule value held: PPR-AT-041-J3)\n"
             "const CM_PER_M = 100;   // unit conversion, cm per m (S9 note names the 1 cm wire from S7.l)\n"
             "// VIS-MXD-003: the 'v = … m/s' label rides right of the arrow head on the first half of the 580-unit track and\n"
             "// left of the arrow tail (end-anchored) on the second half, so it stays inside the 0–660 stage for any scrub.\n"
             "// Either side leaves ≥ 270 SVG units for a 13 px label of about 140 units, with no width estimate needed.\n"
             "const S9_TRACK_X0 = 40, S9_TRACK_W = 580;   // pulse track: x start and length, SVG units\n"
             "const S9_ARROW_LEN = 44, S9_VLBL_GAP = 8;   // arrow length and label gap from the arrow, SVG units\n"
             "const S9_VLBL_FLIP = 0.5;   // track fraction at which the label moves from the head side to the tail side\n")
    # PPR-AT-041-6 remainder: name a concrete conductor. Words only; no physics or number changes.
    js = rep(js, "' apart \\u2014 the part is no longer an equipotential';",
             "' apart \\u2014 a ' + num(S7.l * CM_PER_M, 0) + ' cm wire is no longer an equipotential';   // PPR-AT-041-6")
    # VIS-MXD-003: reposition the velocity label (font unchanged, 13 px).
    js = rep(js, "            <Lbl x={40 + pos * 580 + 52} y={230} t={'v = ' + sci(vp, 3) + ' m/s'} c={GEO} size={13} weight={600} />\n",
             "            {/* VIS-MXD-003: head side on the first half of the track, tail side (end-anchored) on the second */}\n"
             "            {pos < S9_VLBL_FLIP\n"
             "              ? <Lbl x={S9_TRACK_X0 + pos * S9_TRACK_W + S9_ARROW_LEN + S9_VLBL_GAP} y={230} t={'v = ' + sci(vp, 3) + ' m/s'} c={GEO} size={13} weight={600} />\n"
             "              : <Lbl x={S9_TRACK_X0 + pos * S9_TRACK_W - S9_VLBL_GAP} y={230} t={'v = ' + sci(vp, 3) + ' m/s'} c={GEO} anchor=\"end\" size={13} weight={600} />}\n")
    js = rep(js, "  version: '" + OLD_VERSION + "',\n", "  version: '" + VERSION + "',\n")
    return js


# ═══ animations.jsx ═══
def anim(js):
    """VIS-MXD-006 (precedent VIS-MXC-004(b), Maxwell C v1.1.2): Export video posts its request to a hosting frame;
    on the published page there is none, so the button is shown only when the page runs inside one."""
    js = rep(js, "      {typeof VideoEncoder !== 'undefined' && (\n        <IconButton\n          title=\"Export video\"\n",
             "      {/* VIS-MXD-006: only inside a hosting frame, the one place its request is received */}\n"
             "      {typeof VideoEncoder !== 'undefined' && window.parent !== window && (\n        <IconButton\n          title=\"Export video\"\n")
    return js


# ═══ template and outer wrapper ═══
def template(t):
    """Inner title and version meta."""
    t = rep(t, '<title>' + TITLE + ' · ' + OLD_VERSION + '</title>\n<meta name="version" content="' + OLD_VERSION + '">\n',
            '<title>' + TITLE + ' · ' + VERSION + '</title>\n<meta name="version" content="' + VERSION + '">\n')
    return t


def outer(s):
    """Outer wrapper: stamp comment, title and version meta (shown while the bundle unpacks)."""
    s = rep(s, '<!-- ' + TITLE + ' · ' + OLD_VERSION + ' · ' + OLD_DATE +
            ' · revision author: Claude Code (QUICK FIX AT-041 rev 1, from v1.1.0) -->\n',
            '<!-- ' + TITLE + ' · ' + VERSION + ' · ' + DATE +
            ' · revision author: Claude Code (PPR-AT-041-6 rest, VIS-MXD-003, VIS-MXD-006; from v1.1.1) -->\n')
    s = rep(s, '<title>' + TITLE + ' · ' + OLD_VERSION + '</title>\n  <meta name="version" content="' + OLD_VERSION + '">',
            '<title>' + TITLE + ' · ' + VERSION + '</title>\n  <meta name="version" content="' + VERSION + '">')
    return s


def main():
    """Verify input, edit through design_bundle.py, write in place."""
    path = os.path.join(ROOT, PAGE)
    got = sha(path)
    if got != PRE_SHA:
        sys.exit('%s: SHA-256 %s is not the pre-edit %s (already edited?)' % (PAGE, got[:12], PRE_SHA[:12]))
    subprocess.run([sys.executable, '-I', TOOL, 'roundtrip', path], check=True)
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([sys.executable, '-I', TOOL, 'unpack', path, d], check=True)
        for uid, ext, fn in ((SCENE, 'js', scene), (ANIM, 'bin', anim)):
            p = os.path.join(d, 'res', uid + '.' + ext)
            js = fn(open(p, encoding='utf-8').read())   # read before the write handle truncates the file
            open(p, 'w', encoding='utf-8', newline='').write(js)
        tp = os.path.join(d, 'template.html')
        t = template(open(tp, encoding='utf-8').read())
        open(tp, 'w', encoding='utf-8', newline='').write(t)
        out = os.path.join(d, 'out.html')
        subprocess.run([sys.executable, '-I', TOOL, 'repack', path, d, out], check=True)
        s = outer(open(out, encoding='utf-8').read())
    open(path, 'w', encoding='utf-8', newline='').write(s)
    print('wrote', PAGE, sha(path), os.path.getsize(path), 'B')


if __name__ == '__main__':
    main()
