#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 9 · Mesh Analysis in the s-Domain v1.0.1 -> v1.0.2 (QUICK FIX, AT-032).

Purpose: reproduce PR "Laplace L9 Mesh v1.0.2 — QUICK FIX AT-032".
Briefing: Queue/2026-11-29_ClaudeCode_briefing_Laplace-L9-Mesh_v1.0.2.md (STANDING GO 2026-11-15).
Fix list: Queue/2026-11-29_Triage_handoff_AT-031_AT-032.md, section "QUICK FIX AT-032", items 1-7.
Shared items 5-7 follow L5 v1.2.2 (PR #165) and L6 v1.2.2 (PR #169).
Narration, the 17 clips, the timeline, the math and the layout are not touched.
Usage (from the repo root): python3 -I scripts/edits/2026-11-29_laplace_l9_v1.0.2.py
Input: the v1.0.1 file on main. That file is the briefing build (SHA-256 1c92ed26…9825) plus two publish-step
cross-link repoints (L7 v1.3.0, 2026-11-29 3b92bdd; S-Domain v1.1.2, 2026-11-29 6e24c69); the script undoes those two
hrefs in memory and asserts the briefing hash before editing, then puts the live hrefs back. Every replacement is
asserted to match the stated number of times; the CSP script and style hashes are recomputed; v1.0.2 is written
beside v1.0.1 (v1.0.1 is removed at publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'Laplace_L9_Mesh_Analysis_s-Domain_v1.0.1.html')
DST = os.path.join(ROOT, 'ece-2003', 'Laplace_L9_Mesh_Analysis_s-Domain_v1.0.2.html')
PRE_SHA = '1c92ed2636566547ff2779d60ab8e6578f07d7e3310363eeb8601bcb8f839825'  # v1.0.1, PR #143 (briefing build)
LIVE_LINKS = [('Inverse_Laplace_Complex_Poles_v1.2.1.html', 'Inverse_Laplace_Complex_Poles_v1.3.0.html'),
              ('S-Domain_Circuit_Analysis_v1.1.1.html', 'S-Domain_Circuit_Analysis_v1.1.2.html')]


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


def recsp(s):
    """Recompute every inline script and style hash in the CSP meta."""
    heads = list(re.finditer(r'<script>(.*?)</script>', s, re.S))
    assert len(heads) == 3, len(heads)
    styles = list(re.finditer(r'<style>(.*?)</style>', s, re.S))
    assert len(styles) == 1
    script_src = ' '.join(csp_hash(m.group(1)) for m in heads)
    style_src = csp_hash(styles[0].group(1))
    s, n = re.subn(r"script-src [^;]*; style-src [^;]*;", "script-src " + script_src + "; style-src " + style_src + ";", s)
    assert n == 1
    return s, script_src, style_src


s = open(SRC, 'rb').read().decode('utf-8')
# ═══ identity: undo the two publish repoints in memory, check the briefing hash ═══
base = s
for old, new in LIVE_LINKS:
    base = rep(base, "['" + new + "'", "['" + old + "'")
base, _, _ = recsp(base)
assert hashlib.sha256(base.encode('utf-8')).hexdigest() == PRE_SHA, 'v1.0.1 is not the build the briefing names'
s = base
for old, new in LIVE_LINKS:  # keep the cross-links as they are live on main
    s = rep(s, "['" + old + "'", "['" + new + "'")

# ═══ version stamp (header comment, script banner, meta, title, VERSION constant -> card and footer badge) ═══
s = rep(s, '  Lecture 9 · Mesh Analysis in the s-Domain (ECE 2003, Laplace lectures, Lecture 9)\n  Version: v1.0.1\n  Released: 2026-11-22\n',
        '  Lecture 9 · Mesh Analysis in the s-Domain (ECE 2003, Laplace & the s-Domain, Lecture 9)\n  Version: v1.0.2\n  Released: 2026-11-29\n')
s = rep(s, '  Changelog: v1.0.1 —',
        '  Changelog: v1.0.2 — QUICK FIX AT-032 (briefing 2026-11-29 Laplace L9): the final value gives both reasons, the\n'
        '  sources die out and every pole of I₁, I₂ has a negative real part, so lim sI(s) = 0 (PPR-AT-032-1); the\n'
        '  partial-fraction form of I₁ and I₂ is shown before the coefficients land (-2); Cramer’s rule states x = [I₁; I₂]\n'
        '  and b = the source column (-3); the decimal exponent is drawn raised, e^(−0.15t), without a middle dot, and the\n'
        '  Your-turn i₁ carries u(t) like i₂ (-4); series label "ECE 2003 · Laplace & the s-Domain · Lecture 9" (D5);\n'
        '  upcoming rail labels ≥ 4.5:1 (AT-032-2); the Start card is the only tab stop while it shows, the lecture\n'
        '  behind it is inert (AT-032-3). Narration, clips, timeline, math and layout unchanged.\n'
        '  Changelog: v1.0.1 —')
s = rep(s, '<meta name="version" content="v1.0.1">', '<meta name="version" content="v1.0.2">')
s = rep(s, '<title>Lecture 9 · Mesh Analysis in the s-Domain v1.0.1</title>', '<title>Lecture 9 · Mesh Analysis in the s-Domain v1.0.2</title>')
s = rep(s, '/* Lecture 9 · Mesh Analysis in the s-Domain v1.0.1 — application script', '/* Lecture 9 · Mesh Analysis in the s-Domain v1.0.2 — application script')
s = rep(s, "const VERSION = 'v1.0.1'; // set by the build script", "const VERSION = 'v1.0.2'; // set by the build script")

# ═══ series table: this lecture points to v1.0.2 (sibling cross-links unchanged; fenced) ═══
s = rep(s, "    ['Laplace_L9_Mesh_Analysis_s-Domain_v1.0.1.html', 'Mesh Analysis in the s-Domain'],",
        "    ['Laplace_L9_Mesh_Analysis_s-Domain_v1.0.2.html', 'Mesh Analysis in the s-Domain'],")

# ═══ AT-032-2 (V-M6): upcoming rail labels >= 4.5:1 (same token as L4-L7) ═══
s = rep(s, "const UPCOMING = '#858A94'; // rows not yet reached (>= 3:1)",
        "const UPCOMING = '#6B707A'; // rows not yet reached: 4.97:1 on CARD, 4.75:1 on BG (AT-032-2, >= 4.5:1)")

# ═══ D5: series label and kicker (Director 2026-11-26 form) ═══
s = rep(s, "        series: 'ECE 2003 · Laplace lectures · Lecture 9 of 10',", "        series: 'ECE 2003 · Laplace & the s-Domain · Lecture 9',")
s = rep(s, "        kicker: 'ECE 2003 · LAPLACE LECTURES · LECTURE 9',", "        kicker: 'ECE 2003 · LAPLACE · LECTURE 9',")

# ═══ PPR-AT-032-4: the decimal exponent drawn raised (e^(−0.15t), no middle dot) ═══
s = rep(s, "const E15 = 'e⁻⁰·¹⁵ᵗ', E1 = 'e⁻ᵗ', E2 = 'e⁻²ᵗ';",
        "// e^(−0.15t): the exponent is raised text, so −0.15 reads as a decimal (no middle dot; PPR-AT-032-4)\n"
        "const E15 = React.createElement(React.Fragment, null, 'e', React.createElement(\"sup\", { style: { fontSize: '0.72em', lineHeight: 0, verticalAlign: '0.5em' } }, '−0.15t'));\n"
        "const E1 = 'e⁻ᵗ', E2 = 'e⁻²ᵗ';\n"
        "const withE15 = (rest) => React.createElement(React.Fragment, null, E15, rest); // e^(−0.15t) followed by text")
s = rep(s, """    const coef = (k, basis, K) => React.createElement("span", null,
        basis + ' ×',""", """    const coef = (k, basis, K) => React.createElement("span", null,
        basis, ' ×',""")
for k in ('c11', 'c21'):
    s = rep(s, "case '%s': return coef('%s', E15 + ' cos 0.853t'," % (k, k), "case '%s': return coef('%s', withE15(' cos 0.853t')," % (k, k))
for k in ('c12', 'c22'):
    s = rep(s, "case '%s': return coef('%s', E15 + ' sin 0.853t'," % (k, k), "case '%s': return coef('%s', withE15(' sin 0.853t')," % (k, k))
# Your-turn i₁ carries the same domain as i₂: u(t) for a zero-state answer
s = rep(s, """                    'I₁ = (s+1)/(s(2s+1)), so i₁ = 1 − 0.5e',
                    sup('−t/2'),
                    ' A')],""", """                    'I₁ = (s+1)/(s(2s+1)), so i₁ = (1 − 0.5e',
                    sup('−t/2'),
                    ') u(t) A')],""")

# ═══ PPR-AT-032-2: the partial-fraction form shown before the coefficients land (residues −10/29 … sympy-checked) ═══
s = rep(s, """    switch (b.id) {
        case 'intro': return prose('a two-mesh circuit, solved entirely in s');""",
        """    // the partial-fraction form being inverted, before its coefficients land (PPR-AT-032-2)
    const pfForm = (head, I, k1, k2, A, B) => React.createElement("span", { "data-pf-form": I, style: { display: 'inline-flex', flexDirection: 'column', gap: 2 } },
        React.createElement("span", { style: { fontFamily: HEAD, fontSize: SMALL_FS, color: C_IT } }, head + ' — invert its partial-fraction form (Lectures 5 and 7):'),
        React.createElement("span", { style: { fontSize: PF_FS } }, I + ' = (' + k1 + ')/(s+1) + (' + k2 + ')/(s+2)'),
        React.createElement("span", { style: { fontSize: PF_FS } }, '\\u2003+ [' + A + '(s+0.15) + ' + B + '·0.853] / [(s+0.15)² + 0.853²]'),
        React.createElement("span", { style: { fontFamily: HEAD, fontSize: SMALL_FS, color: INK } }, A + ' ⟶ ', withE15(' cos 0.853t'), ',\\u2003' + B + ' ⟶ ', withE15(' sin 0.853t')));
    switch (b.id) {
        case 'intro': return prose('a two-mesh circuit, solved entirely in s');""")
s = rep(s, "const FOCUS_FS = 24, VALUE_FS = 30, SMALL_FS = 16; // px: focus line, landing value, everything else (focus rule R2)",
        "const FOCUS_FS = 24, VALUE_FS = 30, SMALL_FS = 16; // px: focus line, landing value, everything else (focus rule R2)\n"
        "const PF_FS = 17; // px: the two-line partial-fraction form in the focus line (PPR-AT-032-2)")
s = rep(s, "        case 't1': return prose('i₁(t): invert term by term', C_IT);",
        "        case 't1': return pfForm('i₁(t)', 'I₁', '−10/29', '−8/83', 'A₁', 'B₁');")
s = rep(s, "        case 't2': return prose('i₂(t): the same four terms', C_IT);",
        "        case 't2': return pfForm('i₂(t), the same four terms', 'I₂', '−7/29', '−40/83', 'A₂', 'B₂');")

# ═══ PPR-AT-032-3: Cramer's rule states its mapping once: x = [I₁; I₂], b = the source column ═══
s = rep(s, "        case 'cr': return prose('Cramer’s rule for a 2×2 system', C_ALG);",
        """        case 'cr': return React.createElement("span", { "data-cramer-map": "1", style: { display: 'inline-flex', flexDirection: 'column', gap: 2 } },
            prose('Cramer’s rule for a 2×2 system A·x = b', C_ALG),
            React.createElement("span", { style: { fontSize: SMALL_FS } }, 'x = [I₁; I₂],\\u2003b = the source column [4/(s+2); 2/(s+1)]'));""")
s = rep(s, "        case 'crX': return React.createElement(\"span\", null, 'x₁ = Δ₁/Δ,  x₂ = Δ₂/Δ');",
        "        case 'crX': return React.createElement(\"span\", null, 'x₁ = I₁ = Δ₁/Δ,  x₂ = I₂ = Δ₂/Δ');")
s = rep(s, "            add('x', 'x₁ = Δ₁/Δ,  x₂ = Δ₂/Δ', C_ALG);", "            add('x', 'x₁ = I₁ = Δ₁/Δ,  x₂ = I₂ = Δ₂/Δ', C_ALG);")
s = rep(s, "    { id: 'cr', line: 8, from: 0, step: 5, cap: 'Cramer’s rule' },",
        "    { id: 'cr', line: 8, from: 0, step: 5, cap: 'Cramer’s rule: x = [I₁; I₂], b = the source column' },")

# ═══ PPR-AT-032-1: the final value gives both reasons (l15 unchanged) ═══
s = rep(s, "    { id: 'fin', line: 15, from: 0.82, step: 8, cap: 'both currents decay to zero, because the sources do' },",
        "    { id: 'fin', line: 15, from: 0.82, step: 8, cap: 'both currents decay to zero: the sources die out, and every pole of I₁, I₂ has a negative real part' },")
s = rep(s, "        case 'fin': return React.createElement(\"span\", null, 'i₁(∞) = i₂(∞) = 0');",
        """        case 'fin': return React.createElement("span", { "data-final-value": "1", style: { display: 'inline-flex', flexDirection: 'column', gap: 2 } },
            'i₁(∞) = i₂(∞) = lim(s→0) sI = 0',
            React.createElement("span", { style: { fontFamily: HEAD, fontSize: SMALL_FS } }, 'the sources die out, and every pole (−1, −2, −0.15 ± j0.853)'),
            React.createElement("span", { style: { fontFamily: HEAD, fontSize: SMALL_FS } }, 'has a negative real part, so the final value theorem applies (Lecture 3)'));""")
s = rep(s, "            add('f', 'i₁(∞) = i₂(∞) = 0');", "            add('f', 'i₁(∞) = i₂(∞) = 0: sources die out, all poles Re < 0');")

# ═══ AT-032-3 (V-M10): Start card first; the lecture behind it is inert and hidden from assistive tech ═══
s = rep(s, """    const note = hand >= 0 ? ui.noteStep : ui.notes[clamp(b.line - 1, 0, ui.notes.length - 1)];
    return (React.createElement(React.Fragment, null,
        React.createElement(TitleCard, { ui: ui }),""",
        """    const note = hand >= 0 ? ui.noteStep : ui.notes[clamp(b.line - 1, 0, ui.notes.length - 1)];
    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-032-3)
    return (React.createElement(React.Fragment, null,
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement("div", { "data-behind-card": "1", inert: cardOn ? '' : undefined, "aria-hidden": cardOn ? 'true' : undefined },
        React.createElement(TitleCard, { ui: ui }),""")
s = rep(s, """        React.createElement(ReplayPill, null),
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement(SrSummary, { text: ui.srSummary + (shown >= 0 ? b.cap + '. ' : '') + (yt.open ? PAGE.yourTurn.sr + (yt.shown ? ' Solution: ' + PAGE.yourTurn.srAnswer : '') : '') })));
}""",
        """        React.createElement(ReplayPill, null),
        React.createElement(SrSummary, { text: ui.srSummary + (shown >= 0 ? b.cap + '. ' : '') + (yt.open ? PAGE.yourTurn.sr + (yt.shown ? ' Solution: ' + PAGE.yourTurn.srAnswer : '') : '') }))));
}""")

s, script_src, style_src = recsp(s)
open(DST, 'w', encoding='utf-8', newline='').write(s)
print('wrote', DST, len(s.encode('utf-8')), 'B', hashlib.sha256(s.encode('utf-8')).hexdigest())
print('script-src', script_src)
print('style-src', style_src)
