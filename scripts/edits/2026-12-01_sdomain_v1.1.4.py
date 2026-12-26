#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 8 · S-Domain Circuit Analysis v1.1.3 -> v1.1.4 (Minors from the v1.1.3 gates).

Purpose: reproduce PR "S-Domain Circuit Analysis v1.1.4 — Minors from the v1.1.3 gates".
Briefing: Queue/2026-12-01_ClaudeCode_briefing_S-Domain_v1.1.4.md (STANDING GO 2026-11-15).
Gate reports (10 Tools/Animation_Triage/s-domain/): CQ_S-Domain_v1.1.3_2026-12-01.md, PPR_S-Domain_v1.1.3_2026-12-01.md,
Cyber_S-Domain_v1.1.3_2026-12-01.md, TSR_S-Domain_v1.1.3_2026-12-01.md.
Fixed: PPR-SD-007; CQ-SD-010, -011, -012; SEC-SD-003.
Held, not touched: CQ-SD-001 (JC-1), VIS-SD-004 (H-11), PPR-SD-J1, PPR-AT-024-J1, CQ JC-2 (v1.1.3's removals kept).
Narration, the 16 clips and the timeline are not touched; every tour string renders as in v1.1.3.
Input: v1.1.3 as on PR #180 head 96a62950 (f1322d0c…96d5). Usage (repo root): python3 -I scripts/edits/2026-12-01_sdomain_v1.1.4.py
The input is checked against its SHA-256; every replacement is asserted to match the stated number of times; the CSP
script and style hashes are recomputed; v1.1.4 is written beside v1.1.3 (older versions are removed at publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'S-Domain_Circuit_Analysis_v1.1.3.html')
DST = os.path.join(ROOT, 'ece-2003', 'S-Domain_Circuit_Analysis_v1.1.4.html')
IDX = os.path.join(ROOT, 'ece-2003', 'index.html')
PRE_SHA = 'f1322d0cf2fe52f5f7fcb6d3e8f677ed75e032d7ef50b47ba6fc7654aa3596d5'  # v1.1.3, PR #180 head 96a62950


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:90], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.1.3 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp; SEC-SD-003: a release-state line that stays true after publish ═══
s = rep(s, '  Version: v1.1.3\n  Released: 2026-11-30\n', '  Version: v1.1.4\n  Released: 2026-12-01\n')
s = rep(s, '  Release state: fix build for the v1.1.2 gate findings (2026-11-30). It goes live only after the five gates\n'
           '  (CQ, Cyber, Test, PPR, Visual) and Doug\'s publish approval; until then v1.1.2 stays the live version.\n',
        '  Release state: fix build for the Minor findings of the v1.1.3 gates (2026-12-01). Gate results and the\n'
        '  publish record are in the pull request and the Queue handoffs.\n')
s = rep(s, '  Changelog: v1.1.3 —',
        '  Changelog: v1.1.4 — Minors from the v1.1.3 gates (briefing 2026-12-01): no unit coefficient before the\n'
        '  exponential, "1 − e^−8t", not "1 − 1e^−8t", on screen and in the spoken form (PPR-SD-007); the remaining typed\n'
        '  worked-example values (10 V step, 3 A, R and L, "5 − 2") come from M0/SOL0 (CQ-SD-010); KIT TOC item 7 lists\n'
        '  runningTime (CQ-SD-011); SeriesFinish comment no longer names FinishStrip (CQ-SD-012); release-state line\n'
        '  (SEC-SD-003). Narration, clips, timeline and tour wording unchanged.\n'
        '  Changelog: v1.1.3 —')
s = rep(s, '<meta name="version" content="v1.1.3">', '<meta name="version" content="v1.1.4">')
s = rep(s, '<title>Lecture 8 · S-Domain Circuit Analysis v1.1.3</title>', '<title>Lecture 8 · S-Domain Circuit Analysis v1.1.4</title>')
s = rep(s, '/* Lecture 8 · S-Domain Circuit Analysis v1.1.3 — application script', '/* Lecture 8 · S-Domain Circuit Analysis v1.1.4 — application script')
s = rep(s, "const VERSION = 'v1.1.3'; // set by the build script", "const VERSION = 'v1.1.4'; // set by the build script")
s = rep(s, "    ['S-Domain_Circuit_Analysis_v1.1.3.html', 'S-Domain Circuit Analysis'],",
        "    ['S-Domain_Circuit_Analysis_v1.1.4.html', 'S-Domain Circuit Analysis'],")

# ═══ CQ-SD-011: KIT TOC item 7 lists runningTime, in code order ═══
s = rep(s, """     7  CHROME               cardShowing, OpeningCard, ReplayPill, SoundToggle, Header,
                             TitleCard, ProgressBar, Stamp, useReducedMotion, Landing""",
        """     7  CHROME               runningTime, cardShowing, OpeningCard, ReplayPill, SoundToggle,
                             Header, TitleCard, ProgressBar, Stamp, useReducedMotion, Landing""")

# ═══ CQ-SD-012: SeriesFinish comment no longer names the removed FinishStrip ═══
s = rep(s, "// SeriesFinish: the end strip (as the kit's FinishStrip) with the previous / next lecture links either side",
        "// SeriesFinish: the end strip with the previous / next lecture links either side")

# ═══ PPR-SD-007: no unit coefficient before the exponential ("1 − e^{−8t}", not "1 − 1e^{−8t}") ═══
s = rep(s, """// e^{−x t}, drawn with a raised exponent by Tx (PPR-AT-031-8); "e^{−t}", never "e^{−1t}" (PPR-SD-003)
const expo = (x) => 'e^{' + MINUS + (num(x) === '1' ? '' : num(x)) + 't}';""",
        """// e^{−x t}, drawn with a raised exponent by Tx (PPR-AT-031-8); "e^{−t}", never "e^{−1t}" (PPR-SD-003)
const expo = (x) => 'e^{' + MINUS + (num(x) === '1' ? '' : num(x)) + 't}';
// "+ x" or "− x" in front of the exponential, the 1 left out when x shows as 1: "1 − e^{−8t}", never "1 − 1e^{−8t}"
// (PPR-SD-007, the same rule as sTerm and expo)
const signedCoef = (x) => (x < 0 ? MINUS + ' ' : '+ ') + (num(Math.abs(x)) === '1' ? '' : num(Math.abs(x)));""")
s = rep(s, "        it: num(A) + (bZero ? '' : ' ' + signed(B) + expo(p)) + ' A',",
        "        it: num(A) + (bZero ? '' : ' ' + signedCoef(B) + expo(p)) + ' A',")

# ═══ CQ-SD-010: the remaining typed worked-example values come from M0 / SOL0 (wording unchanged) ═══
s = rep(s, """// the worked example's initial-condition line, from its values (CQ-SD-006): used by the IC beat and its done row
const IC_LINE = """,
        """// the worked example's step, from its value (CQ-SD-010): "10 V step"
const STEP_TXT = num(M0.VS) + ' V step';
// the worked example's done row, from its values (CQ-SD-010): "series RL: R = 2 Ω, L = 1 H, 10 V step, I₀ = 3 A"
const EX_ROW = 'series RL: R = ' + num(M0.R) + ' \\u03a9, L = ' + num(M0.L) + ' H, ' + STEP_TXT + ', I\\u2080 = ' + num(M0.I0) + ' A';
// the worked example's initial-condition line, from its values (CQ-SD-006): used by the IC beat and its done row
const IC_LINE = """)
s = rep(s, r"""    { id: 'ex2', line: 8, from: 0.55, rail: 1, cap: 'a 10 V step, and the inductor already carrying 3 A' },""",
        r"""    { id: 'ex2', line: 8, from: 0.55, rail: 1, cap: 'a ' + STEP_TXT + ', and the inductor already carrying ' + num(M0.I0) + ' A' },""")
s = rep(s, """            '10 V step, ',
            ic('I\\u2080 = 3 A'));""",
        """            STEP_TXT + ', ',
            ic('I\\u2080 = ' + num(M0.I0) + ' A'));""")
s = rep(s, """            '10 V step \\u2192',""",
        """            STEP_TXT + ' \\u2192',""")
s = rep(s, """            'i(0⁺) = 5 − 2 = ',""",
        """            'i(0⁺) = ' + num(SOL0.A) + ' ' + signed(SOL0.B) + ' = ',""")
s = rep(s, """        add('ex', React.createElement("span", null, 'series RL: R = 2 Ω, L = 1 H, 10 V step, I₀ = 3 A'));""",
        """        add('ex', React.createElement("span", null, EX_ROW));""")

# ═══ CSP: recompute the script and style hashes (approved 2026-11-15) ═══
heads = re.findall(r'<script>(.*?)</script>', s, flags=re.S)
styles = re.findall(r'<style>(.*?)</style>', s, flags=re.S)
assert len(heads) == 3 and len(styles) == 1, (len(heads), len(styles))
m = re.search(r"script-src ([^;]+); style-src ([^;]+);", s)
assert m
new_script = ' '.join(csp_hash(b) for b in heads)
new_style = csp_hash(styles[0])
s = s[:m.start(1)] + new_script + s[m.end(1):m.start(2)] + new_style + s[m.end(2):]
assert s.count('v1.1.3') == 3, s.count('v1.1.3')  # only the v1.1.3 changelog line and its two cross-references remain

open(DST, 'wb').write(s.encode('utf-8'))
print('wrote', DST, len(s.encode('utf-8')), hashlib.sha256(s.encode('utf-8')).hexdigest())

# ═══ course index: the card points to v1.1.4 ═══
ix = open(IDX, 'rb').read().decode('utf-8')
ix = rep(ix, 'file:"S-Domain_Circuit_Analysis_v1.1.3.html"', 'file:"S-Domain_Circuit_Analysis_v1.1.4.html"')
ix = rep(ix, 'Narrated, with a Your-turn problem. v1.1.3."', 'Narrated, with a Your-turn problem. v1.1.4."')
open(IDX, 'wb').write(ix.encode('utf-8'))
print('wrote', IDX, len(ix.encode('utf-8')), hashlib.sha256(ix.encode('utf-8')).hexdigest())
