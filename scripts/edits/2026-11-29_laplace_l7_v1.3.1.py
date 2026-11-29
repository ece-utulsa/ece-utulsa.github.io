#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 7 · Inverse Laplace — Complex Poles v1.3.0 -> v1.3.1 (fix pass, focused checks).

Purpose: reproduce PR "Laplace L7 Complex Poles v1.3.1".
Briefing: Queue/2026-11-29_ClaudeCode_briefing_Laplace-L7-ComplexPoles_v1.3.1.md (STANDING GO 2026-11-15).
Reports: TSR_L7_v1.3.0_2026-11-29_r2.md, PPR_recheck_AT-030_v1.3.0_2026-11-29.md, Visual_recheck_L7_v1.3.0_2026-11-29.md
(10 Tools/Animation_Triage/inverse-complex-poles/).
Items: DEFECT-L7-T-001; DEFECT-L7-T-002 + PPR-AT-030-12 (one fix); PPR-AT-030-13; PPR-AT-030-14; VIS-L7-001; VIS-L7-002;
VIS-L7-004 (optional, done as short pointers). HELD, not touched: PPR-AT-030-11 (J2: clip l13, the able line, caption
l13, through-line); VIS-L7-003; cross-links.
Usage (from the repo root): python3 -I scripts/edits/2026-11-29_laplace_l7_v1.3.1.py
The input is checked against its pre-edit SHA-256 (PR #170 head 2d43ea05); every replacement is asserted to match the
stated number of times; narration clips are not touched (all 15 byte for byte); the CSP script and style hashes are
recomputed; v1.3.1 is written beside v1.3.0 (v1.3.0 and v1.2.1 stay until a publish step).
"""
import base64, hashlib, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Complex_Poles_v1.3.0.html')
DST = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Complex_Poles_v1.3.1.html')
PRE_SHA = 'df6e78f620a0e6b311c228a9bce8a5c2e2801b3016645230b79a9d753fa7bff0'  # v1.3.0, PR #170 head 2d43ea05 (gated)
NB = ' '  # no-break space: keeps "s = −1" and "s = −1 ± j3" on one line (VIS-L7-002)


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:90], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.3.0 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp (header comment, meta, title, banner, VERSION constant; badge and card read VERSION) ═══
s = rep(s, '  Version: v1.3.0\n  Released: 2026-11-28\n', '  Version: v1.3.1\n  Released: 2026-11-29\n')
s = rep(s, '  Changelog: v1.3.0 — REWORK AT-030',
        '  Changelog: v1.3.1 — fix pass on the 2026-11-29 focused checks (briefing 2026-11-29). ◀ at step 0 stays at step 0\n'
        '  (T-001); a tape slot whose quantity does not exist in the state reads "–" from step 4, not "?" (T-002, PPR-AT-030-12);\n'
        '  with Δ ≥ 0 the Explore note and the step-3 line do not promise α, β or a completed square (PPR-AT-030-13); "no A, B,\n'
        '  C of this form" (PPR-AT-030-14); the Your-turn answer stays on one line so the card is not cut (VIS-L7-001);\n'
        '  "s = −1" and "s = −1 ± j3" never break (VIS-L7-002); the singular warning stated once in full, short pointers in\n'
        '  the f(t) panel and through-line (VIS-L7-004). Narration and clips unchanged (l13 held for J2).\n'
        '  Changelog: v1.3.0 — REWORK AT-030')
s = rep(s, '<meta name="version" content="v1.3.0">', '<meta name="version" content="v1.3.1">')
s = rep(s, '<title>Lecture 7 · Inverse Laplace — Complex Poles v1.3.0</title>', '<title>Lecture 7 · Inverse Laplace — Complex Poles v1.3.1</title>')
s = rep(s, '/* Lecture 7 · Inverse Laplace — Complex Poles v1.3.0 — application script', '/* Lecture 7 · Inverse Laplace — Complex Poles v1.3.1 — application script')
s = rep(s, "const VERSION = 'v1.3.0'; // set by the build script", "const VERSION = 'v1.3.1'; // set by the build script")
s = rep(s, "    ['Inverse_Laplace_Complex_Poles_v1.3.0.html', 'Inverse Laplace — Complex Poles'],",
        "    ['Inverse_Laplace_Complex_Poles_v1.3.1.html', 'Inverse Laplace — Complex Poles'],")

# ═══ DEFECT-L7-T-001: ◀ at step 0 is a no-op (it used to jump to step 1) ═══
s = rep(s, """            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous step" }, '◀'),""",
        """            React.createElement("button", { type: "button", onClick: () => { if (!before)
                    goBeat(Math.max(0, cur - 1)); }, style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous step" }, '◀'),""")
s = rep(s, "// ◀ ▶ one step at a time, the step counter, the Your-turn button and the note; `before`: no step shown yet (step 0)",
        "// ◀ ▶ one step at a time, the step counter, the Your-turn button and the note; `before`: no step shown yet (step 0),\n"
        "// where ◀ does nothing (DEFECT-L7-T-001)")

# ═══ DEFECT-L7-T-002 + PPR-AT-030-12: a slot whose quantity does not exist reads "–" from the first tape step ═══
s = rep(s, """// one coefficient-tape slot: "?" until the voice has given the value (R4); outlined while it lands with reduced motion (R7)
function KSlot({ k, value, sub, got, landing, reduced, tint, subColor, dense }) {""",
        """// one coefficient-tape slot: "?" until the voice has given the value (R4); outlined while it lands with reduced motion (R7);
// `none`: the quantity does not exist in this state, so the slot reads "–" at once, never "?" (T-002, PPR-AT-030-12)
function KSlot({ k, value, sub, got, none, landing, reduced, tint, subColor, dense }) {""")
s = rep(s, """                fontVariantNumeric: 'tabular-nums', lineHeight: dense ? '19px' : '24px' } }, got ? value : '?'),""",
        """                fontVariantNumeric: 'tabular-nums', lineHeight: dense ? '19px' : '24px' } }, none ? '\\u2013' : got ? value : '?'),""")
s = rep(s, """// Tape: a slot reads "?" until the voice has said its value (R4). With real roots (Δ ≥ 0) the square slots read "–".""",
        """// Tape: a slot reads "?" until the voice has said its value (R4). A quantity that does not exist here reads "–" from the
// first tape step: the square slots with real roots (Δ ≥ 0), every slot at b = c + 1 (T-002, PPR-AT-030-12).""")
s = rep(s, """        return React.createElement(KSlot, { key: k, k: k, value: m.singular || (needsComplex && !m.complex) ? '\\u2013' : tapeVal(m, k), sub: sub, got: got, landing:""",
        """        const none = m.singular || (needsComplex && !m.complex);
        return React.createElement(KSlot, { key: k, k: k, value: none ? '\\u2013' : tapeVal(m, k), sub: sub, got: got, none: none, landing:""")

# ═══ PPR-AT-030-13: with Δ ≥ 0 the Explore note and the step-3 line follow the Lecture 4 fork ═══
s = rep(s, "        noteExplore: 'move b and c — α and β follow the completed square',",
        "        // Explore note and caption: α, β only when the pair is complex (PPR-AT-030-13)\n"
        "        noteExplore: (m) => (m.complex ? 'move b and c — α and β follow the completed square' : 'move b and c — Δ ≥ 0 here: real roots, no α or β'),\n"
        "        // the step-3 line when Δ ≥ 0: the Lecture 4 fork, not \"keep the quadratic whole\" (PPR-AT-030-13)\n"
        "        realKeep: (m) => (m.disc > 0 ? 'Δ = ' + num(m.disc) + ' > 0: real roots — factor the quadratic (Lecture 4), no completed square'\n"
        "            : 'Δ = 0: a repeated real root — factor the quadratic (Lecture 4), no completed square'),")
s = rep(s, "    const note = hand >= 0 ? ui.noteExplore : ui.notes[", "    const note = hand >= 0 ? ui.noteExplore(m) : ui.notes[")
s = rep(s, "(hand >= 0 && (quad.b !== B0 || quad.c !== C0) ? ui.noteExplore : b.cap)", "(hand >= 0 && (quad.b !== B0 || quad.c !== C0) ? ui.noteExplore(m) : b.cap)")
s = rep(s, """        case 'keep': return prose('keep the quadratic whole \\u2192 complete the square');""",
        """        case 'keep': return m.complex ? prose('keep the quadratic whole \\u2192 complete the square') : prose(ui.realKeep(m), C_SQ);""")

# ═══ PPR-AT-030-14 + VIS-L7-004 + VIS-L7-002: singular wording — once in full, short pointers, "of this form" ═══
s = rep(s, "            ? '⚠ 1 − b + c = 0: s = −1 is also a root of the quadratic, so F(s) has a repeated pole (see Lecture 6 · Repeated Poles)'",
        "            ? '⚠ 1 − b + c = 0: repeated pole (Lecture" + NB + "6)'")
s = rep(s, "            ? 'f(t): s = −1 is a repeated pole here, so there are no A, B, C — see Lecture 6 · Repeated Poles'",
        "            ? 'f(t): no A, B, C of this form (repeated pole; Lecture" + NB + "6)'")
s = rep(s, "        singularHead: 'Here 1 − b + c = 0: the quadratic has a root at s = −1, so F(s) has a repeated pole — see Lecture 6.',",
        "        singularHead: 'Here 1 − b + c = 0: the quadratic has a root at s" + NB + "=" + NB + "−1, so F(s) has a repeated pole — see Lecture 6.',")
s = rep(s, "so F of s has a repeated pole and there are no A, B and C to find. See Lecture 6, Repeated Poles. ',",
        "so F of s has a repeated pole and there are no A, B and C of this form to find. See Lecture 6, Repeated Poles. ',")

# ═══ VIS-L7-002: the Your-turn square row keeps "s = −1 ± j3" together ═══
s = rep(s, "        ['square', 's² + 2s + 10 = (s+1)² + 9\u2003→\u2003α = 1, β = 3: poles at s = −1 ± j3'],",
        "        ['square', 's² + 2s + 10 = (s+1)² + 9\u2003→\u2003α = 1, β = 3: poles at s" + NB + "=" + NB + "−1" + NB + "±" + NB + "j3'],")

# ═══ VIS-L7-001: the Your-turn answer on one line (14 px, the size of the solution rows), so the note fits the card ═══
s = rep(s, """                React.createElement("span", { "data-yt-answer": "1", style: { fontFamily: MONO, fontSize: 15.5, fontWeight: 600, color: GREEN } }, 'f(t) = ' + yt.ft)),""",
        """                React.createElement("span", { "data-yt-answer": "1", style: { fontFamily: MONO, fontSize: YT_ANSWER_FS, fontWeight: 600, color: GREEN, whiteSpace: 'nowrap' } }, 'f(t) = ' + yt.ft)),""")
s = rep(s, "const YT_MODEL = { A: 2, p: 2, alpha: 1, beta: 3, A1: -2, B1: 2 / 3 };",
        "const YT_MODEL = { A: 2, p: 2, alpha: 1, beta: 3, A1: -2, B1: 2 / 3 };\n"
        "const YT_ANSWER_FS = 14; // px: the Your-turn answer, one line at the size of the solution rows (VIS-L7-001)")

# ═══ CSP: recompute every inline script and style hash ═══
heads = list(re.finditer(r'<script>(.*?)</script>', s, re.S))
assert len(heads) == 3, len(heads)
styles = list(re.finditer(r'<style>(.*?)</style>', s, re.S))
assert len(styles) == 1
script_src = ' '.join(csp_hash(mm.group(1)) for mm in heads)
style_src = csp_hash(styles[0].group(1))
s, n = re.subn(r"script-src [^;]*; style-src [^;]*;", "script-src " + script_src + "; style-src " + style_src + ";", s)
assert n == 1
open(DST, 'w', encoding='utf-8', newline='').write(s)
print('wrote', DST, len(s.encode('utf-8')), 'B', hashlib.sha256(s.encode('utf-8')).hexdigest())
print('script-src', script_src)
print('style-src', style_src)
