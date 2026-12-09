#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell C "The gap" v1.1.2 (Animation Rubric §6.4).

Purpose: reproduce "Maxwell C — The gap" v1.1.2 (revision 2 after the Test and Visual gates on v1.1.1).
Briefing: Queue/2026-12-06_ClaudeCode_briefing_Maxwell-C-gap_v1.1.2.md + _addendum1.md, carrying the items of
2026-12-06_ClaudeCode_briefing_Maxwell-C-gap_v1.1.1_addendum2.md (STANDING GO 2026-11-15).
Items: VIS-MXC-002, VIS-MXC-003 (explain and explore paths), VIS-MXC-004 part (b), VIS-MXC-006. Nothing else.
HELD, not touched: VIS-MXC-001, VIS-MXC-005, VIS-MXC-004(a), SEC-MXC-001/-003, PPR-AT-040-6 (live-lock rule
lastEnd − 0.05 s), PPR-AT-040-7, the player timing constants LEAD/GAP/TAIL, narration and clips, the badge markup.

Input: the v1.1.1 build at ece-4123/maxwell_C_gap_en.html (2,667,649 B, SHA-256 2d917bb2…79e4, PR #201 commit
e36da40), itself made by scripts/edits/2026-12-06_maxwell_C_v1.1.1.py. Usage (from the repo root):
  python3 -I scripts/edits/2026-12-06_maxwell_C_v1.1.2.py
The input is checked against PRE_SHA, round-tripped unchanged through scripts/design_bundle.py, edited by exact
string replacements (each asserted to match the stated number of times), repacked and written in place.
Re-running on the edited file stops at the hash check.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_C_gap_en.html'
PRE_SHA = '2d917bb2a3c821c79f92e994b55d04c91ec8afe3fb493a4ccd04108a37af79e4'   # v1.1.1, 2,667,649 B
SCENE = '77c59195-f71f-4f8d-94c6-3ca9d59c72e1'     # maxwell-scene.jsx
PLAYER = 'f87decee-684a-474f-a21a-c99eee20f3e7'    # rf-segment-player.jsx
ANIM = 'bbee7333-6689-4267-956a-ab0d61d80e49'      # animations.jsx (timeline engine, PlaybackBar)
OLD_V, VERSION = 'v1.1.1', 'v1.1.2'
OLD_DATE, DATE = '2026-12-06', '2026-12-06'


def sha(path):
    """SHA-256 of a file, hex."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


# ═══ maxwell-scene.jsx ═══
D_LBL_OLD = ("          <Lbl x={(plate1 + plate2) / 2} y={wireY - 42} t={'D building in the gap'} c={TW.elec} anchor=\"middle\" size={13} weight={600} />\n")
D_LBL_NEW = ("          {/* VIS-MXC-002: beside the gap, right of the plates and of the bagged surface's bulge, so no stroke crosses it */}\n"
             "          <Lbl x={Math.max(plate2, bagMaxX((plate1 + plate2) / 2)) + LBL_D_PAD} y={wireY - 42} t={'D building in the gap'} c={TW.elec} anchor=\"start\" size={13} weight={600} />\n")
BAG_OLD = "const LBL_C_DX = 34, LBL_C_DY = 48;                       // contour label, left of the loop\n"
BAG_NEW = (BAG_OLD +
           "const LBL_D_PAD = 12;                                     // px: gap between \"D building in the gap\" and the plate or surface 2\n"
           "const BAG_LOOP_X = 200, BAG_CTRL_X = 150, BAG_TIP_DX = 30;   // px: surface-2 curve (loop x, first control offset, tip control offset)\n"
           "const BAG_SAMPLES = 48;                                    // samples of the surface-2 curve for its right-most x\n"
           "// right-most x (px) of the bagged surface 2 whose tip is at the gap centre mid: the upper Bézier of CapStage's path\n"
           "// (the lower half is its mirror image), sampled\n"
           "function bagMaxX(mid) {\n"
           "  const p0 = BAG_LOOP_X, p1 = BAG_LOOP_X + BAG_CTRL_X, p2 = mid + BAG_TIP_DX, p3 = mid;\n"
           "  let m = -Infinity;\n"
           "  for (let i = 0; i <= BAG_SAMPLES; i++) {\n"
           "    const t = i / BAG_SAMPLES, u = 1 - t;\n"
           "    m = Math.max(m, u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3);\n"
           "  }\n"
           "  return m;\n"
           "}\n")
BAG_PATH = ("          <path d={'M' + loopX + ' ' + (wireY - 62) + ' C' + (loopX + 150) + ' ' + (wireY - 130) + ' ' +\n"
            "            ((plate1 + plate2) / 2 + 30) + ' ' + (wireY - 70) + ' ' + ((plate1 + plate2) / 2) + ' ' + wireY +\n"
            "            ' C' + ((plate1 + plate2) / 2 + 30) + ' ' + (wireY + 70) + ' ' + (loopX + 150) + ' ' + (wireY + 130) + ' ' +\n")
BAG_PATH_NEW = ("          <path d={'M' + loopX + ' ' + (wireY - 62) + ' C' + (loopX + BAG_CTRL_X) + ' ' + (wireY - 130) + ' ' +\n"
                "            ((plate1 + plate2) / 2 + BAG_TIP_DX) + ' ' + (wireY - 70) + ' ' + ((plate1 + plate2) / 2) + ' ' + wireY +\n"
                "            ' C' + ((plate1 + plate2) / 2 + BAG_TIP_DX) + ' ' + (wireY + 70) + ' ' + (loopX + BAG_CTRL_X) + ' ' + (wireY + 130) + ' ' +\n")


def scene(js):
    """VIS-MXC-002 label placement and the version stamp."""
    js = rep(js, "//   Version " + OLD_V + " (" + OLD_DATE + ") · group C build · revision author: Claude Code.\n",
             "//   Version " + VERSION + " (" + DATE + ") · group C build · revision author: Claude Code.\n"
             "//   " + VERSION + ": VIS-MXC-002 \"D building in the gap\" beside the gap, clear of surface 2 · VIS-MXC-003 no\n"
             "//   caption over the live tool in either mode · VIS-MXC-004(b) Export video only where a host can take it ·\n"
             "//   VIS-MXC-006 the live controls never move. Revision 2 after the Test and Visual gates on " + OLD_V + ".\n"
             "//   " + OLD_V + " (" + OLD_DATE + "):\n")
    js = rep(js, BAG_OLD, BAG_NEW)
    js = rep(js, "  const loopX = 200;\n", "  const loopX = BAG_LOOP_X;\n")
    js = rep(js, BAG_PATH, BAG_PATH_NEW)
    js = rep(js, D_LBL_OLD, D_LBL_NEW)
    js = rep(js, "  version: '" + OLD_V + "',\n", "  version: '" + VERSION + "',\n")
    return js


# ═══ rf-segment-player.jsx ═══
def player(js):
    """VIS-MXC-003 (explain and explore) and VIS-MXC-006: the caption is gone from the instant the tool goes live,
    and the panel takes its live height at that same instant, so controls never move once operable and no caption
    is ever over a live control. The live-lock rule itself (lastEnd − 0.05 s) is unchanged (PPR-AT-040-6 held)."""
    js = rep(js, "function Caption({ seg, sched }) {\n  const time = useTime();\n  const i = idxAt(sched, time);\n"
                 "  if (i < 0 || !seg.caps || !seg.caps.length) return null;\n",
             "// hideAt (s, timeline): the caption is not drawn from the instant the tool goes live (VIS-MXC-003, -006)\n"
             "function Caption({ seg, sched, hideAt }) {\n  const time = useTime();\n  const i = idxAt(sched, time);\n"
             "  if (i < 0 || !seg.caps || !seg.caps.length || time >= hideAt) return null;\n")
    js = rep(js, "  const live = mode === 'explore' || (seg.noHandoff ? time >= duration - 0.15 : time >= lastEnd - 0.05);\n",
             "  const liveAt = seg.noHandoff ? duration - 0.15 : lastEnd - 0.05;   // explain: controls warm here (rule unchanged)\n"
             "  const live = mode === 'explore' || time >= liveAt;\n")
    js = rep(js, "  const capsShown = audio && (cfg.captionsOn ? cfg.captionsOn() : true);\n"
                 "  const grown = live && (mode === 'explore' || !capsShown || time >= capGoneAt(sched));   // DEFECT-MXC-002\n",
             "  // VIS-MXC-006: the panel takes its live height in the same frame the controls go live, never later, so an\n"
             "  // operable control does not move; the caption is gone in that frame (Caption hideAt), so it never covers them.\n"
             "  // Explore is silent (\"Audio only ever runs during an explain phase\"): no narration and no caption there,\n"
             "  // so seeking in explore never puts a caption over the live tool (VIS-MXC-003).\n"
             "  const explain = mode === 'explain';\n")
    js = rep(js, "height: quiet ? (grown ? 556 : EXPLAIN_H) : 462,", "height: quiet ? (live ? 556 : EXPLAIN_H) : 462,")
    js = rep(js, "      {audio && (cfg.captionsOn ? cfg.captionsOn() : true) ? <Caption seg={seg} sched={sched} /> : null}\n",
             "      {audio && explain && (cfg.captionsOn ? cfg.captionsOn() : true) ? <Caption seg={seg} sched={sched} hideAt={liveAt} /> : null}\n")
    js = rep(js, "      {audio ? <Narrator lines={narration} /> : null}\n",
             "      {audio && explain ? <Narrator lines={narration} /> : null}\n")
    return js


# ═══ animations.jsx ═══
def anim(js):
    """VIS-MXC-004(b): Export video posts its request to a hosting frame; on the published page there is none, so
    the button is shown only when the page runs inside one."""
    js = rep(js, "      {typeof VideoEncoder !== 'undefined' && (\n        <IconButton\n          title=\"Export video\"\n",
             "      {/* VIS-MXC-004(b): only inside a hosting frame, the one place its request is received */}\n"
             "      {typeof VideoEncoder !== 'undefined' && window.parent !== window && (\n        <IconButton\n          title=\"Export video\"\n")
    return js


def template(t):
    """Inner title and version meta."""
    t = rep(t, ' · ' + OLD_V + '</title>', ' · ' + VERSION + '</title>')
    t = rep(t, '<meta name="version" content="' + OLD_V + '">', '<meta name="version" content="' + VERSION + '">')
    return t


def outer(s):
    """Outer wrapper: stamp comment, title and version meta."""
    s = rep(s, ' · ' + OLD_V + ' · ' + OLD_DATE + ' · revision author: Claude Code (QUICK FIX AT-040 rev 1:'
            ' DEFECT-MXC-001, DEFECT-MXC-002; from rev E) -->',
            ' · ' + VERSION + ' · ' + DATE + ' · revision author: Claude Code (QUICK FIX AT-040 rev 2:'
            ' VIS-MXC-002, -003, -004(b), -006; from rev E) -->')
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
        for uid, ext, fn in ((SCENE, 'js', scene), (PLAYER, 'js', player), (ANIM, 'bin', anim)):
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
