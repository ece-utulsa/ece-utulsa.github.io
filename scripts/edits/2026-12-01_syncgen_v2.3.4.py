#!/usr/bin/env python3
"""Exact-replacement edit for the Synchronous Generator Phasor Lab v2.3.3 -> v2.3.4 (Minors from the v2.3.3 gates).

Purpose: reproduce PR "Synchronous Generator Phasor Lab v2.3.4 — Minors from the v2.3.3 gates".
Briefing: Queue/2026-12-01_ClaudeCode_briefing_SyncGenPhasorLab_v2.3.4.md (STANDING GO 2026-11-15).
Gate reports (10 Tools/Synchronous Generator Phasor Lab/): CQ_report_SyncGen_v2.3.3.md, PPR_report_SyncGen_v2.3.3.md,
TSR_SyncGen_v2.3.3.md (+ errata).
Fixed: PPR-SG-021; CQ-SG-913, -914; housekeeping (CQ O2, O4): section 13 title, EXP_SET positional-addressing comment.
Held, not touched: VIS-SG-018, -021, -022, -024; PPR J7-J12; CQ-SG-908/909 severity class.
Input: v2.3.3 as on PR #178 head 8d23d5eb (8b9237ed…495c). Usage (repo root): python3 -I scripts/edits/2026-12-01_syncgen_v2.3.4.py
The input is checked against its SHA-256; every replacement is asserted to match the stated number of times; the CSP
script hashes are recomputed; v2.3.4 is written beside v2.3.3 (older versions are removed at publish only). The course
index card is pointed at v2.3.4 (run once on the v2.3.3 index).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-3033', 'Synchronous_Generator_Phasor_Lab_v2.3.3.html')
DST = os.path.join(ROOT, 'ece-3033', 'Synchronous_Generator_Phasor_Lab_v2.3.4.html')
IDX = os.path.join(ROOT, 'ece-3033', 'index.html')
PRE_SHA = '8b9237ed7a25b5f61e27920812dd2c4ebab571ba7f13a306ea1d75cc6b55495c'  # v2.3.3, PR #178 head 8d23d5eb


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:90], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v2.3.3 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp (header comment, meta, title, nav badge, script banner) and release-state line ═══
s = rep(s, "  Version: v2.3.3\n  Released: 2026-11-30 (pre-release build for the gates; v2.3.2 stays the live version until the principal's publish line)\n",
        "  Version: v2.3.4\n  Released: 2026-12-01 (fix build for the Minors of the v2.3.3 gates; gate results and the publish record are in the\n"
        "  pull request and the Queue handoffs)\n")
s = rep(s, '  Changelog: v2.3.3 —',
        '  Changelog: v2.3.4 — Minors from the v2.3.3 gates (Claude Code). Experiment 3 "Unity and leading loads" reveal states its\n'
        '  numbers at full load (75 A) against the 277 V no-load value, as the T1 Theory text does (PPR-SG-021). Load cases T2, T4 and\n'
        '  T5 quote the held values in force (load, P, I_f) and say "(editable)", as T3 does (CQ-SG-913). KEY_DIGITS moved to the\n'
        '  constants block (CQ-SG-914). Section 13 retitled; EXP_SET comment states its positional pairing with EXPS (CQ O2, O4).\n'
        '  v2.3.3 —')
s = rep(s, '<meta name="version" content="v2.3.3">', '<meta name="version" content="v2.3.4">')
s = rep(s, '<title>Synchronous Generator Phasor Lab v2.3.3</title>', '<title>Synchronous Generator Phasor Lab v2.3.4</title>')
s = rep(s, '<small>ECE-3033 · v2.3.3</small>', '<small>ECE-3033 · v2.3.4</small>')
s = rep(s, '   SYNCHRONOUS GENERATOR PHASOR LAB v2.3.3 — University of Tulsa ECE-3033', '   SYNCHRONOUS GENERATOR PHASOR LAB v2.3.4 — University of Tulsa ECE-3033')

# ═══ housekeeping (CQ O4): section 13 named for what it holds, not the version that added it ═══
s = rep(s, '   13. v2.3.1 additions     — speed control (B1)', '   13. Speed + load cases   — speed control (B1)')
s = rep(s, '/* ═══ 13. v2.3.1 ADDITIONS ═══ */', '/* ═══ 13. SPEED + LOAD CASES ═══ */')
s = rep(s, '/* ═══ END 13. v2.3.1 ADDITIONS ═══ */', '/* ═══ END 13. SPEED + LOAD CASES ═══ */')
s = rep(s, '/* v2.3.1 additions (section 13). */', '/* Speed + load cases (section 13; added in v2.3.1). */')

# ═══ CQ-SG-914: KEY_DIGITS in the constants block (section 1) ═══
s = rep(s, "const KEY_DIGITS = 12;                     // significant digits of a computed number in a cache key (float noise in the last digits does not miss the cache)\n", "")
s = rep(s, "const SWEEP_DT_MAX_MS = 50;",
        "const KEY_DIGITS = 12;                     // v2.3.3 (CQ-SG-908; moved here v2.3.4, CQ-SG-914): significant digits of a computed number in a side-plot cache key (float noise in the last digits does not miss the cache)\n"
        "const SWEEP_DT_MAX_MS = 50;")

# ═══ housekeeping (CQ O2): EXP_SET is paired with EXPS by position ═══
s = rep(s, "   P real power (kW). Keys left out keep their DEFAULTS value (Solve for V_φ when alone). */\nconst EXP_SET = Object.freeze([",
        "   P real power (kW). Keys left out keep their DEFAULTS value (Solve for V_φ when alone).\n"
        "   Addressed by position: EXP_SET[i] is the starting state of EXPS[i] (section 10). Insert, remove or reorder an experiment\n"
        "   in both tables together; nothing checks the pairing. */\nconst EXP_SET = Object.freeze([")

# ═══ PPR-SG-021: Experiment 3 reveal names the load (full load, 75 A) and the reference (277 V at no load) ═══
s = rep(s, "    reveal: 'Unity: jX<sub>S</sub>I<sub>A</sub> is vertical, so V<sub>φ</sub> drops a little (≈ 253 V). Leading: the part of jX<sub>S</sub>I<sub>A</sub> along V<sub>φ</sub> opposes it and raises V<sub>φ</sub>; the part across lowers it. At 0.8 lead the terminal voltage rises (≈ 330 V); at 0.99 lead it falls (≈ 270 V): only a sufficiently leading load raises it.' },",
        "    reveal: 'Unity: jX<sub>S</sub>I<sub>A</sub> is vertical, so V<sub>φ</sub> drops a little. Leading: the part of jX<sub>S</sub>I<sub>A</sub> along V<sub>φ</sub> opposes it and raises V<sub>φ</sub>; the part across lowers it. At full load (75 A), against 277 V at no load: unity ≈ 253 V; 0.8 lead rises to ≈ 330 V; 0.99 lead falls to ≈ 270 V. Only a sufficiently leading load raises it.' },")

# ═══ CQ-SG-913: T2, T4, T5 held text quotes the value in force and says "(editable)", as T3 does ═══
s = rep(s, "      held: () => 'Held: load ' + fNum(CASE_VAL.T2.load, DEC.PCT) + ' %, pf ' + pfHeld() + '; P = 3V_φ I_A cos θ rises with V_φ.',",
        "      held: () => 'Held: load ' + fNum(loadPct(), DEC.PCT) + ' %, pf ' + pfHeld() + ' (editable); P = 3V_φ I_A cos θ rises with V_φ.',")
s = rep(s, "      held: () => 'Held: V_φ (bus), P = ' + fNum(CASE_VAL.T4.P, DEC.KW) + ' kW. Pin A is the start.',",
        "      held: () => 'Held: V_φ (bus), P = ' + fNum(M.P, DEC.KW) + ' kW (editable). Pin A is the start.',")
s = rep(s, "      held: () => 'Held: I_f = ' + CASE_VAL.T5.ifpu.toFixed(DEC.IFPU) + ' pu, load ' + fNum(CASE_VAL.T5.load, DEC.PCT) + ' %, pf ' + pfHeld() + '.',",
        "      held: () => 'Held: I_f = ' + M.ifpu.toFixed(DEC.IFPU) + ' pu, load ' + fNum(loadPct(), DEC.PCT) + ' %, pf ' + pfHeld() + ' (editable).',")
s = rep(s, """   Every number comes from CASE_VAL (section 1); held(r) builds the "Held: …" text from the same values and, for T3, from
   the sweep range r of the machine in force (v2.3.3: T3 quotes the field in force, CQ-SG-910, and names the constant-P
   line while loci are shown, VIS-SG-026). T3's""",
        """   Every starting number comes from CASE_VAL (section 1); held(r) builds the "Held: …" text and, for T3, uses the sweep
   range r of the machine in force. T2–T5 quote the held values in force and say "(editable)" (v2.3.3 T3, CQ-SG-910;
   v2.3.4 T2, T4, T5, CQ-SG-913); T1 quotes its starting field with "(editable)". T3 names the constant-P line while
   loci are shown (VIS-SG-026). T3's""")

# ═══ CSP: recompute the script hashes (approved 2026-11-15) ═══
bodies = re.findall(r'<script>(.*?)</script>', s, flags=re.S)
assert len(bodies) == 2, len(bodies)
m = re.search(r"script-src ([^;\"]+)", s)
assert m and m.group(1).count("'sha256-") == 2, m.group(1) if m else None
s = s[:m.start(1)] + ' '.join(csp_hash(b) for b in bodies) + s[m.end(1):]

out = s.encode('utf-8')
open(DST, 'wb').write(out)
print('wrote', DST, len(out), hashlib.sha256(out).hexdigest())

# ═══ course index: the card points to v2.3.4 ═══
ix = open(IDX, 'rb').read().decode('utf-8')
ix = rep(ix, 'file:"Synchronous_Generator_Phasor_Lab_v2.3.3.html"', 'file:"Synchronous_Generator_Phasor_Lab_v2.3.4.html"')
ix = rep(ix, 'then choose Solve for E_A (rated voltage given: finds E_A, \\u03b4, the field and the regulation) or Solve for V_\\u03c6 (field given). v2.3.3."',
         'then choose Solve for E_A (rated voltage given: finds E_A, \\u03b4, the field and the regulation) or Solve for V_\\u03c6 (field given). v2.3.4."')
out = ix.encode('utf-8')
open(IDX, 'wb').write(out)
print('wrote', IDX, len(out), hashlib.sha256(out).hexdigest())
