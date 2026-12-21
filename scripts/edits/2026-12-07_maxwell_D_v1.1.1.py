#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell D "The consequence" v1.1.1 (Animation Rubric §6.4).

Purpose: reproduce the draft PR "Maxwell D — The consequence v1.1.1 — QUICK FIX AT-041 rev 1".
Briefing: Queue/2026-12-07_ClaudeCode_briefing_Maxwell-D-consequence_v1.1.1.md (STANDING GO 2026-11-15).
Fix list: DEFECT-MXD-001 (Major, = SEC-MXD-004) and DEFECT-MXD-002 part (Minor: P1 note Ψ precision).
HELD, not touched: CSP (SEC-MXD-001), CX_GATE, PPR-AT-041-2/-4/-7/-8/-10/-11 (J1–J3), narration and clips,
the βl angle format (two decimals, held for Douglas), A2 link target, publish-as-a-set, file name.

Input: v1.1.0 as shipped on PR #203 head b468301 (ece-4123/maxwell_D_consequence_en.html, 3,412,753 B,
SHA-256 944bb6bd…9170f). Only maxwell-scene.jsx, the inner template and the outer wrapper change.
Usage (from the repo root):
  python3 -I scripts/edits/2026-12-07_maxwell_D_v1.1.1.py
The input is checked against PRE_SHA, round-tripped unchanged through scripts/design_bundle.py, edited by
exact string replacements (each asserted to match the stated number of times), repacked and written in place.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_D_consequence_en.html'
PRE_SHA = '944bb6bd58525c620eb4edb000646d7d7c4d192bbf04836d02d8e02ca5a9170f'   # v1.1.0, PR #203 b468301
SCENE = 'ad057b78-aeb6-4bb3-bd0c-6ed6247d43ac'     # maxwell-scene.jsx
OLD_VERSION = 'v1.1.0'
VERSION = 'v1.1.1'
TITLE = 'Maxwell’s Equations D — The consequence'
OLD_DATE = '2026-12-06'
DATE = '2026-12-07'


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
    """DEFECT-MXD-001 (AMBER bound from CX), DEFECT-MXD-002 part (P1 note precision), version stamp."""
    js = rep(js, "//   Version " + OLD_VERSION + " (" + OLD_DATE + ") · group D build · revision author: Claude Code.\n",
             "//   Version " + VERSION + " (" + DATE + ") · group D build · revision author: Claude Code.\n"
             "//   v1.1.1 (QUICK FIX AT-041 rev 1): DEFECT-MXD-001 AMBER bound from CX, so the S10 review link's\n"
             "//   'not alongside' note renders · DEFECT-MXD-002 (part) P1 ✓ note Ψ to ≤ 4 significant figures.\n"
             "//   v1.1.0 (" + OLD_DATE + "), from rev E:\n")
    # DEFECT-MXD-001 / SEC-MXD-004: ReviewLink's 'missing' branch borders with AMBER, which the scene never bound
    # (the player's AMBER is inside its own IIFE). Bind it here from the kit, as the other colours are.
    js = rep(js, "const { INK, MUTE, FAINT, LINE, CARD, ACCENT, SHADOW, GREEN, HEAD, MONO } = CX;\n",
             "const { INK, MUTE, FAINT, LINE, CARD, ACCENT, SHADOW, GREEN, AMBER, HEAD, MONO } = CX;   // AMBER: DEFECT-MXD-001\n")
    # DEFECT-MXD-002 (part): Ψ in the P1 ✓ note to ≤ 4 significant figures with an engineering prefix, as the P2
    # note (AT-041-8). want is in nC; engR takes coulombs. βl angle format NOT changed (held for Douglas).
    js = rep(js, "      p1note: good ? '\\u2713 \\u03a8 = ' + num(want, 4) + ' nC'",
             "      p1note: good ? '\\u2713 \\u03a8 = ' + engR(want * 1e-9, 'C')")
    js = rep(js, "  version: '" + OLD_VERSION + "',\n", "  version: '" + VERSION + "',\n")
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
            ' · revision author: Claude Code (QUICK FIX AT-041, from rev E) -->\n',
            '<!-- ' + TITLE + ' · ' + VERSION + ' · ' + DATE +
            ' · revision author: Claude Code (QUICK FIX AT-041 rev 1, from v1.1.0) -->\n')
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
        p = os.path.join(d, 'res', SCENE + '.js')
        js = scene(open(p, encoding='utf-8').read())   # read before the write handle truncates the file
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
