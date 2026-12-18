#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell C "The gap" v1.1.1 (Animation Rubric §6.4).

Purpose: reproduce PR #201 "Maxwell C — The gap" v1.1.1 (revision 1 after the Tier 3 gates on v1.1.0).
Briefing: Queue/2026-12-06_ClaudeCode_briefing_Maxwell-C-gap_v1.1.1.md + _addendum1.md (STANDING GO 2026-11-15).
Items: DEFECT-MXC-001 (Critical) and DEFECT-MXC-002 (Minor) from TSR_Maxwell-C_v1.1.0_2026-12-06.md. Nothing else.
HELD, not touched: AT-040-9 remainder, PPR-AT-040-2/J1, PPR-AT-040-6 (live-lock rule), PPR-AT-040-7, CSP,
CX_GATE, file name, narration and clips, the player timing constants LEAD/GAP/TAIL.

Input: the v1.1.0 build at ece-4123/maxwell_C_gap_en.html (2,666,859 B, SHA-256 9c7f2b73…7f45, PR #201 commit
f7b7d2c), itself made by scripts/edits/2026-12-05_maxwell_C_v1.1.0.py from rev E. Usage (from the repo root):
  python3 -I scripts/edits/2026-12-06_maxwell_C_v1.1.1.py
The input is checked against PRE_SHA, round-tripped unchanged through scripts/design_bundle.py, edited by exact
string replacements (each asserted to match the stated number of times), repacked and written in place.
Re-running on the edited file stops at the hash check.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_C_gap_en.html'
PRE_SHA = '9c7f2b73d49a3961dfb59eda5b27201008bfd1f2f6e76f066ba3bbf072607f45'   # v1.1.0, 2,666,859 B
SCENE = '77c59195-f71f-4f8d-94c6-3ca9d59c72e1'     # maxwell-scene.jsx
PLAYER = 'f87decee-684a-474f-a21a-c99eee20f3e7'    # rf-segment-player.jsx
OLD_V, VERSION = 'v1.1.0', 'v1.1.1'
OLD_DATE, DATE = '2026-12-05', '2026-12-06'


def sha(path):
    """SHA-256 of a file, hex."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


# ═══ maxwell-scene.jsx ═══
FFMT_OLD = ("const fFmt = (f) => f >= 1e9 ? num(f / 1e9, f / 1e9 < 10 ? 2 : 0) + ' GHz'\n"
            "  : f >= 1e6 ? num(f / 1e6, f / 1e6 < 10 ? 2 : 0) + ' MHz'\n"
            "  : f >= 1e3 ? num(f / 1e3, 0) + ' kHz' : num(f, 0) + ' Hz';\n")
FFMT_NEW = ("// DEFECT-MXC-001: frequency label to 3 significant figures (≤ 2 decimals) at every prefix, so the\n"
            "// shown f is within 0.5 % of the true f (1.48 kHz, 31.6 kHz, 158 kHz, 1.00 MHz, 31.6 MHz, 1.00 GHz).\n"
            "// A value that rounds to 1000 of one prefix is shown in the next (999.7 kHz → 1.00 MHz, never 1000 kHz).\n"
            "const F_PFX = [[1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];   // descending, Hz\n"
            "const F_DP = (m) => (m >= 100 ? 0 : m >= 10 ? 1 : 2);                // decimals for 3 significant figures\n"
            "const fRound = (m, dp) => Math.round(m * Math.pow(10, dp)) / Math.pow(10, dp);\n"
            "function fFmt(f) {\n"
            "  if (!isFinite(f) || f <= 0) return f === 0 ? '0 Hz' : '\\u2014';\n"
            "  for (let i = 0; i < F_PFX.length; i++) {\n"
            "    if (f < F_PFX[i][0] && i < F_PFX.length - 1) continue;\n"
            "    const m = f / F_PFX[i][0];\n"
            "    let r = fRound(m, F_DP(m));\n"
            "    if (r >= 1000 && i > 0) return fFmt(F_PFX[i - 1][0]);   // carried into the next prefix\n"
            "    r = fRound(m, F_DP(r));                                  // 9.996 → 10.0, 99.96 → 100: keep 3 figures\n"
            "    return r.toFixed(F_DP(r)) + ' ' + F_PFX[i][1];\n"
            "  }\n"
            "  return '\\u2014';\n"
            "}\n")


def scene(js):
    """DEFECT-MXC-001 formatter (all 9 fFmt call sites use it) and the version stamp."""
    js = rep(js, "//   Version " + OLD_V + " (" + OLD_DATE + ") · group C build · revision author: Claude Code.\n",
             "//   Version " + VERSION + " (" + DATE + ") · group C build · revision author: Claude Code.\n"
             "//   " + VERSION + ": DEFECT-MXC-001 frequency label to 3 significant figures at every call of fFmt (and\n"
             "//   the slider value spoken to screen readers) · DEFECT-MXC-002 the tool panel grows to its live\n"
             "//   height only after the last caption has faded. Revision 1 after the Tier 3 gates on " + OLD_V + ".\n"
             "//   " + OLD_V + " (" + OLD_DATE + "):\n")
    js = rep(js, FFMT_OLD, FFMT_NEW)
    assert js.count('fFmt(') == 9 + 2, 'fFmt call sites changed'   # 9 calls + the definition + the carry
    js = rep(js, "  version: '" + OLD_V + "',\n", "  version: '" + VERSION + "',\n")
    return js


# ═══ rf-segment-player.jsx ═══
def player(js):
    """DEFECT-MXC-002: no live-panel/caption overlap; MXC-001: slider value text for screen readers."""
    # Caption fade constants shared with the panel so both use the same end time (values unchanged: 0.5 s, 0.8 s).
    js = rep(js, "function Caption({ seg, sched }) {\n",
             "const CAP_HOLD = 0.5, CAP_FADE = 0.8;   // s: last caption holds this long after the last line, then fades\n"
             "// time at which the last caption has fully gone (s, timeline)\n"
             "const capGoneAt = (sched) => {\n"
             "  const n = sched.starts.length;\n"
             "  return n ? sched.starts[n - 1] + sched.durs[n - 1] + CAP_HOLD + CAP_FADE : 0;\n"
             "};\n"
             "function Caption({ seg, sched }) {\n")
    js = rep(js, "  const endAll = sched.starts[sched.starts.length - 1] + sched.durs[sched.durs.length - 1] + 0.5;\n"
                 "  const out = time > endAll ? clamp((endAll + 0.8 - time) / 0.8, 0, 1) : 1;\n",
             "  const gone = capGoneAt(sched);\n"
             "  const out = time > gone - CAP_FADE ? clamp((gone - time) / CAP_FADE, 0, 1) : 1;\n")
    # The live-lock rule (controls warm at lastEnd − 0.05) is unchanged (PPR-AT-040-6 held). Only the panel's
    # growth from EXPLAIN_H to the live height waits until the caption strip has gone (MXC-B06).
    js = rep(js, "  const quiet = seg.silent || audio;\n  return (\n",
             "  const quiet = seg.silent || audio;\n"
             "  const capsShown = audio && (cfg.captionsOn ? cfg.captionsOn() : true);\n"
             "  const grown = live && (mode === 'explore' || !capsShown || time >= capGoneAt(sched));   // DEFECT-MXC-002\n"
             "  return (\n")
    js = rep(js, "height: quiet ? (live ? 556 : EXPLAIN_H) : 462,", "height: quiet ? (grown ? 556 : EXPLAIN_H) : 462,")
    # MXC-001 (addendum: "including the screen-reader text"): the range input speaks the shown value, not the raw
    # slider number (for FREQUENCY that is log10 f).
    js = rep(js, "          aria-label={label} onChange={(e) => onChange(parseFloat(e.target.value))}\n",
             "          aria-label={label} aria-valuetext={fmt(value)} onChange={(e) => onChange(parseFloat(e.target.value))}\n")
    return js


def template(t):
    """Inner title and version meta."""
    t = rep(t, ' · ' + OLD_V + '</title>', ' · ' + VERSION + '</title>')
    t = rep(t, '<meta name="version" content="' + OLD_V + '">', '<meta name="version" content="' + VERSION + '">')
    return t


def outer(s):
    """Outer wrapper: stamp comment, title and version meta."""
    s = rep(s, ' · ' + OLD_V + ' · ' + OLD_DATE + ' · revision author: Claude Code (QUICK FIX AT-040, from rev E) -->',
            ' · ' + VERSION + ' · ' + DATE + ' · revision author: Claude Code (QUICK FIX AT-040 rev 1:'
            ' DEFECT-MXC-001, DEFECT-MXC-002; from rev E) -->')
    s = rep(s, ' · ' + OLD_V + '</title>', ' · ' + VERSION + '</title>')
    s = rep(s, '<meta name="version" content="' + OLD_V + '">', '<meta name="version" content="' + VERSION + '">')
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
        for uid, fn in ((SCENE, scene), (PLAYER, player)):
            p = os.path.join(d, 'res', uid + '.js')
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
