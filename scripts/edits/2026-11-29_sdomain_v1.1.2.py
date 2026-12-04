#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 8 · S-Domain Circuit Analysis v1.1.1 -> v1.1.2 (QUICK FIX, AT-031).

Purpose: reproduce PR "S-Domain Circuit Analysis v1.1.2 — AT-031 quick fix".
Briefing: Queue/2026-11-29_ClaudeCode_briefing_S-Domain_v1.1.2.md (STANDING GO 2026-11-29; rulings PPR-AT-031-J1 = A,
PPR-AT-031-J2 = A, Queue/2026-11-29_Director_ruling_L7_SyncGen_SDomain.md).
Fix list: Queue/2026-11-29_Triage_handoff_AT-031_AT-032.md, "QUICK FIX AT-031", items 1-14 (PPR-AT-031-1..9,
AT-031-1, -3, -4, -5, -6; detail in 10 Tools/Animation_Triage/s-domain/triage_s-domain_2026-11-29.md and
PPR_AT-031_2026-11-29.md). Shared items (UPCOMING token, Start-card inert layer, end-link names, series label) follow
the L4-L7 pass (scripts/edits/2026-11-28_laplace_l6_v1.2.2.py, 2026-11-28_laplace_l7_v1.3.0.py).
Narration, the 16 clips, the timeline and the layout of the panels are not touched (l6 and l9 unchanged).
Input: v1.1.1 as on main after the L7 v1.3.0 publish (series link to Complex Poles v1.3.0; 8f8ce795…).
Usage (from the repo root): python3 -I scripts/edits/2026-11-29_sdomain_v1.1.2.py
The input is checked against its pre-edit SHA-256; every replacement is asserted to match the stated number of
times; the CSP script and style hashes are recomputed; v1.1.2 is written beside v1.1.1 (v1.1.1 is removed at
publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'S-Domain_Circuit_Analysis_v1.1.1.html')
DST = os.path.join(ROOT, 'ece-2003', 'S-Domain_Circuit_Analysis_v1.1.2.html')
PRE_SHA = '8f8ce7950d58437e0d72fa5acdd9c658324664d0c51869755dbc1735b17582f3'  # v1.1.1 on main 292c40c


def jsesc(line):
    """A line with every non-ASCII character written as a JS \\uXXXX escape (the precompiled script's string style)."""
    return ''.join(c if ord(c) < 128 else '\\u%04x' % ord(c) for c in line)


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times. Lines of `old` not found as written are matched in
    the escaped form the precompiled script uses for string literals (comments keep their characters)."""
    if s.count(old) != count:
        old = '\n'.join(ln if ln in s else jsesc(ln) for ln in old.split('\n'))
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.1.1 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp (header comment, script banner, meta, title, VERSION constant -> card and footer badge) ═══
s = rep(s, '  Lecture 8 · S-Domain Circuit Analysis (ECE 2003, s-domain analysis, capstone)\n  Version: v1.1.1\n  Released: 2026-11-22\n',
        '  Lecture 8 · S-Domain Circuit Analysis (ECE 2003, Laplace & the s-Domain, Lecture 8)\n  Version: v1.1.2\n  Released: 2026-11-29\n')
s = rep(s, '  Changelog: v1.1.1 —',
        '  Changelog: v1.1.2 — QUICK FIX AT-031 (briefing 2026-11-29 S-Domain): every i(t) = … carries "for t > 0"\n'
        '  (PPR-AT-031-1); the charged C is "the matching series model" on screen, l6 as spoken (-3, J2 = A); the s-domain\n'
        '  initial-condition source reads its s-domain value, tagged L·I₀, with the line "L·I_L(0⁻) = 3 V·s: an impulse in\n'
        '  time, so it enters KVL as + 3", l9 as spoken (-2, J1 = A); i(0⁺), with i(0⁺) = i(0⁻) = I₀ on the tour check (-4);\n'
        '  the model drawings state their reference and the Your-turn step places the + of 4/s (-5); DC and AC rows state\n'
        '  their scope (-6); the poles are named s = 0 and s = −2 (-7); Explore omits zero terms and a zero-valued source,\n'
        '  and decimal exponents are drawn raised, without a middle dot (-8); series label, kicker and end title (-9); one\n'
        '  sign-symmetric rounding rule in num() (AT-031-1); upcoming rail labels ≥ 4.5:1 (AT-031-3); the Start card is the\n'
        '  first tab stop and the lecture behind it is inert (AT-031-4); Explore control rows spaced for SC 2.5.8 at 125 %\n'
        '  zoom (AT-031-5); the end links show the lecture names (AT-031-6). Narration, clips and timeline unchanged.\n'
        '  Changelog: v1.1.1 —')
s = rep(s, '<meta name="version" content="v1.1.1">', '<meta name="version" content="v1.1.2">')
s = rep(s, '<title>Lecture 8 · S-Domain Circuit Analysis v1.1.1</title>', '<title>Lecture 8 · S-Domain Circuit Analysis v1.1.2</title>')
s = rep(s, '/* Lecture 8 · S-Domain Circuit Analysis v1.1.1 — application script', '/* Lecture 8 · S-Domain Circuit Analysis v1.1.2 — application script')
s = rep(s, "const VERSION = 'v1.1.1'; // set by the build script", "const VERSION = 'v1.1.2'; // set by the build script")

# ═══ AT-031-3: upcoming rail labels >= 4.5:1 (same token as the L4-L7 pass) ═══
s = rep(s, "const UPCOMING = '#858A94'; // rows not yet reached (>= 3:1)",
        "const UPCOMING = '#6B707A'; // rows not yet reached: 4.97:1 on CARD, 4.75:1 on BG (AT-031-3, >= 4.5:1)")

# ═══ series table: this lecture points to v1.1.2 (the other lectures stay on the files live on main; see PR flags) ═══
s = rep(s, "    ['S-Domain_Circuit_Analysis_v1.1.1.html', 'S-Domain Circuit Analysis'],",
        "    ['S-Domain_Circuit_Analysis_v1.1.2.html', 'S-Domain Circuit Analysis'],")

# ═══ AT-031-6: end links show the lecture names (visible, under "← Lecture n" / "Lecture n →"), as L6 v1.2.2 ═══
s = rep(s, """    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, title: l.full, "aria-label": l.full, style: { fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap' } }, l.short) : null);""",
        """    // each link shows its lecture number and, under it, the lecture name (visible without hover; AT-031-6)
    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, "aria-label": l.full, style: { display: 'flex', flexDirection: 'column', alignItems: l.prev ? 'flex-start' : 'flex-end', fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap', lineHeight: 1.2 } }, l.short, React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, SERIES[l.k - 1][1])) : null);""")
s = rep(s, "    const entry = (k, prev) => ({ href: SERIES[k - 1][0], prev, short:", "    const entry = (k, prev) => ({ k, href: SERIES[k - 1][0], prev, short:")
s = rep(s, """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""",
        """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK, alignSelf: 'center' } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE, alignSelf: 'center' } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""")

# ═══ PPR-AT-031-8: exponents drawn raised (Tx), so a decimal exponent reads as a decimal (as L7 v1.3.0) ═══
s = rep(s, """// stacked fraction
function Frac(""", """// Tx: text in which "e^{…}" is drawn as e with the exponent raised, so "e^{−0.13t}" reads as a decimal (PPR-AT-031-8)
const EXP_RE = /e\\^\\{([^}]*)\\}/g;
function Tx({ text }) {
    const out = [];
    let last = 0, m;
    EXP_RE.lastIndex = 0;
    while ((m = EXP_RE.exec(text)) !== null) {
        if (m.index > last)
            out.push(text.slice(last, m.index));
        out.push('e', React.createElement("sup", { key: m.index, style: { fontSize: '0.72em', lineHeight: 0, verticalAlign: '0.5em' } }, m[1]));
        last = m.index + m[0].length;
    }
    if (last < text.length)
        out.push(text.slice(last));
    return React.createElement(React.Fragment, null, out);
}
// the same text for a screen reader: "e^{−2t}" becomes "e^(−2t)"
const plainExp = (text) => text.replace(EXP_RE, 'e^($1)');
// stacked fraction
function Frac(""")

# ═══ AT-031-1, PPR-AT-031-8: one rounding rule; zero terms and a zero-valued source omitted; raised exponents ═══
s = rep(s, r"""// number to dp decimals (default 2) with a true minus sign, trailing zeros dropped
const num = (x, dp) => {
    const p = Math.pow(10, dp == null ? 2 : dp), r = Math.round(x * p) / p;
    return (r < 0 ? MINUS : '') + String(Math.abs(r));
};
const signed = (x) => (x < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(x));
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '.': '·' };
// e^(−x t) with a superscript exponent
const expo = (x) => 'e⁻' + String(num(x)).split('').map((c) => SUP[c] || c).join('') + 'ᵗ';
// series RL with a step V_S and initial current I₀:  I(s)(R + sL) = V_S/s + L·I₀
//   I(s) = A/s + B/(s + p),  A = V_S/R (final value),  B = I₀ − V_S/R,  p = R/L;  i(t) = A + B·e^(−pt)
function solve(m) {
    const { R, L, VS, I0 } = m, p = R / L, A = VS / R, B = I0 - VS / R, sL = (L === 1 ? 's' : num(L) + 's');
    const zMag = Math.hypot(R, W_AC * L); // |Z| at s = jω, Ω
    return {
        R, L, VS, I0, p, A, B, tau: L / R, Lic: L * I0, f: (t) => A + B * Math.exp(-p * t),
        sL, kvl: 'I(s)(' + num(R) + ' + ' + sL + ') = ' + num(VS) + '/s + ' + num(L * I0),
        Is: 'I(s) = (' + num(L * I0) + 's + ' + num(VS) + ') / (s(' + sL + ' + ' + num(R) + '))',
        form: 'I(s) = A/s + B/(s + ' + num(p) + ')',
        pfe: 'I(s) = ' + num(A) + '/s ' + signed(B) + '/(s + ' + num(p) + ')',
        it: num(A) + ' ' + signed(B) + expo(p) + ' A',
        zMag, iAC: VS / zMag, phase: -Math.atan2(W_AC * L, R) * 180 / Math.PI,
    };
}""", r"""// number to dp decimals (default 2) with a true minus sign, trailing zeros dropped; halves round away from zero
// for either sign, so p = 0.125 reads 0.13 in I(s), in the exponent and in the pole s = −0.13 (AT-031-1)
const num = (x, dp) => {
    const p = Math.pow(10, dp == null ? 2 : dp), r = Math.sign(x) * Math.round(Math.abs(x) * p) / p;
    return (r < 0 ? MINUS : '') + String(Math.abs(r));
};
const signed = (x) => (x < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(x));
const ZERO_EPS = 1e-12; // a value below this is exactly zero here (I₀ = 0, or I₀ = V_S/R; slider steps are 0.5 and 0.25)
const DOMAIN = ', for t > 0'; // every i(t) holds for t > 0 only: i(0⁻) = I₀ is not 0 (PPR-AT-031-1; not u(t))
// e^{−x t}, drawn with a raised exponent by Tx (PPR-AT-031-8)
const expo = (x) => 'e^{' + MINUS + num(x) + 't}';
// series RL with a step V_S and initial current I₀:  I(s)(R + sL) = V_S/s + L·I₀
//   I(s) = A/s + B/(s + p),  A = V_S/R (final value),  B = I₀ − V_S/R,  p = R/L;  i(t) = A + B·e^(−pt) for t > 0
// A zero-valued source L·I₀ (I₀ = 0) and a zero term B (I₀ = V_S/R) are left out of the strings (PPR-AT-031-8).
function solve(m) {
    const { R, L, VS, I0 } = m, p = R / L, A = VS / R, B = I0 - VS / R, sL = (L === 1 ? 's' : num(L) + 's');
    const zMag = Math.hypot(R, W_AC * L); // |Z| at s = jω, Ω
    const icZero = Math.abs(L * I0) < ZERO_EPS, bZero = Math.abs(B) < ZERO_EPS;
    return {
        R, L, VS, I0, p, A, B, tau: L / R, Lic: L * I0, icZero, f: (t) => A + B * Math.exp(-p * t),
        sL, kvl: 'I(s)(' + num(R) + ' + ' + sL + ') = ' + num(VS) + '/s' + (icZero ? '' : ' + ' + num(L * I0)),
        Is: 'I(s) = ' + (icZero ? num(VS) : '(' + num(L * I0) + 's + ' + num(VS) + ')') + ' / (s(' + sL + ' + ' + num(R) + '))',
        form: 'I(s) = A/s + B/(s + ' + num(p) + ')',
        pfe: 'I(s) = ' + num(A) + '/s' + (bZero ? '' : ' ' + signed(B) + '/(s + ' + num(p) + ')'),
        it: num(A) + (bZero ? '' : ' ' + signed(B) + expo(p)) + ' A',
        zMag, iAC: VS / zMag, phase: -Math.atan2(W_AC * L, R) * 180 / Math.PI,
    };
}""")

# ═══ PPR-AT-031-1, -4, -5: Your-turn key: i(t) for t > 0, i(0⁺), where the + of 4/s goes ═══
s = rep(s, r"""// 10/s = I(s)(2 + 2/s) + 4/s  →  I(s) = 3/(s + 1)  →  i(t) = 3e^(−t) A;  i(0) = 3 A, i(∞) = 0.""",
        r"""// 10/s = I(s)(2 + 2/s) + 4/s  →  I(s) = 3/(s + 1)  →  i(t) = 3e^(−t) A for t > 0;  i(0⁺) = 3 A, i(∞) = 0.""")
s = rep(s, r"""        ['transform', 'R → 2; C → 1/(sC) = 2/s, in series with the source 4/s; the step becomes 10/s'],""",
        r"""        ['transform', 'R → 2; C → 1/(sC) = 2/s, in series with the source 4/s, its + at the top (the side of the + of V_C(0⁻)); the step becomes 10/s'],""")
s = rep(s, r"""        ['check', 'i(0) = (10 − 4)/2 = 3 A; i(∞) = 0 (C is open at DC)'],""",
        r"""        ['check', 'i(0⁺) = (10 − 4)/2 = 3 A; i(∞) = 0 (C is open at DC)'],""")
s = rep(s, r"""    it: '3e⁻ᵗ A',
    say: '3 e to the minus t amps',""", r"""    it: '3e^{−t} A',
    say: '3 e to the minus t amps, for t greater than 0',""")

# ═══ PPR-AT-031-9: series label, kicker, end title (l14 unchanged) ═══
s = rep(s, r"""        series: 'ECE 2003 · s-domain analysis · capstone',""", r"""        series: 'ECE 2003 · Laplace & the s-Domain · Lecture 8',""")
s = rep(s, r"""        kicker: 'S-DOMAIN CIRCUIT ANALYSIS · THE CAPSTONE',""", r"""        kicker: 'ECE 2003 · LAPLACE · LECTURE 8',""")
s = rep(s, r"""        endTitle: 'The summit ✓',""", r"""        endTitle: 'End of Lecture 8 ✓',""")
s = rep(s, "/* ═══ SCENE — S-Domain Circuit Analysis (the capstone) ══════════════════", "/* ═══ SCENE — S-Domain Circuit Analysis (Lecture 8) ════════════════════")

# ═══ PPR-AT-031-3 (J2 = A): the charged C is the matching series model (l6 as spoken) ═══
s = rep(s, r"""            'the charged capacitor is the dual',""",
        r"""            'the matching series model: 1/(sC) in series with V_C(0⁻)/s',""")
s = rep(s, r"""cap: 'charged C, the dual: 1/(sC) in series with a source V_C(0⁻)/s' },""",
        r"""cap: 'charged C, the matching series model: 1/(sC) in series with V_C(0⁻)/s' },""")

# ═══ PPR-AT-031-2 (J1 = A): the s-domain IC source shows its s-domain value, tagged L·I₀ (l9 as spoken) ═══
IC_LINE = r"""L·I_L(0⁻) = 3 V·s: an impulse in time, so it enters KVL as + 3"""
s = rep(s, r"""cap: 'the initial current becomes a 3 V source' },""", "cap: '" + IC_LINE + "' },")
s = rep(s, r"""            React.createElement(KValue, { k: "tIC", text: "3 V" }));""", r"""            React.createElement(KValue, { k: "tIC", text: "3" }));""")
s = rep(s, r"""            React.createElement(Source, { cx: x1, cy: 106, color: C_IC, plusFirst: false }),
            React.createElement(SLabel, { x: x1 - 19, y: 111, anchor: "end", text: num(sol.Lic) + ' V', shown: g.tIC, landing: land === 'tIC', slot: "tIC", color: C_IC }),
            g.tIC ? React.createElement("text", { x: x1 + 18, y: 111, ...svgText(FS_MIN, C_IC, 400) }, 'L·I₀') : null)) : rc ? (""",
        r"""            // the IC source L·I₀ in its s-domain value, no time-domain unit (PPR-AT-031-2); left out when it is 0 (PPR-AT-031-8)
            sol.icZero ? wire(x1, 93, x1, 119) : React.createElement(Source, { cx: x1, cy: 106, color: C_IC, plusFirst: false }),
            sol.icZero ? null : React.createElement(SLabel, { x: x1 - 19, y: 111, anchor: "end", text: num(sol.Lic), shown: g.tIC, landing: land === 'tIC', slot: "tIC", color: C_IC }),
            g.tIC && !sol.icZero ? React.createElement("text", { x: x1 + 18, y: 111, ...svgText(FS_MIN, C_IC, 400) }, 'L·I₀') : null)) : rc ? (""")
# the line stays under the focus line from the IC beat to the I(s) beat, where "+ 3" is used
s = rep(s, r"""    if (i > IX.ex2 && i <= IX.tV)
        add('ex', React.createElement("span", null, 'series RL: R = 2 Ω, L = 1 H, 10 V step, I₀ = 3 A'));""",
        r"""    if (i > IX.ex2 && i <= IX.tV)
        add('ex', React.createElement("span", null, 'series RL: R = 2 Ω, L = 1 H, 10 V step, I₀ = 3 A'));
    if (i > IX.tIC && i <= IX.Is)
        add('icv', React.createElement("span", { style: { fontFamily: HEAD } }, '""" + IC_LINE + r"""'), C_IC);""")

# ═══ PPR-AT-031-1: every i(t) = … carries its domain, t > 0 ═══
s = rep(s, r"""    { id: 'it', line: 11, from: 0.68, rail: 2, cap: 'i(t) = 5 − 2e⁻²ᵗ A' },""",
        r"""    { id: 'it', line: 11, from: 0.68, rail: 2, cap: 'i(t) = 5 − 2e^{−2t} A, for t > 0' },""")
s = rep(s, r"""        case 'it': return React.createElement("span", { style: { color: C_IT, fontWeight: 600 } }, 'i(t) = ' + SOL0.it);""",
        r"""        case 'it': return React.createElement("span", { style: { color: C_IT, fontWeight: 600 } }, React.createElement(Tx, { text: 'i(t) = ' + SOL0.it + DOMAIN }));""")
s = rep(s, r"""        add('it', React.createElement("span", null, 'i(t) = ' + SOL0.it), C_IT);""",
        r"""        add('it', React.createElement("span", null, React.createElement(Tx, { text: 'i(t) = ' + SOL0.it + DOMAIN })), C_IT);""")
s = rep(s, r"""            React.createElement("span", null, live ? React.createElement("span", { style: { color: C_IT, fontWeight: 600 } }, 'i(t) = ' + live.it) : focusOf(b)))));""",
        r"""            React.createElement("span", null, live ? React.createElement("span", { style: { color: C_IT, fontWeight: 600 } }, React.createElement(Tx, { text: 'i(t) = ' + live.it + DOMAIN })) : focusOf(b)))));""")
s = rep(s, r"""            React.createElement("span", { "data-ft-text": "1", style: { fontFamily: MONO, fontSize: 14.5, fontWeight: 600, color: C_IT, whiteSpace: 'nowrap', marginLeft: 4 } }, yourTurn ? 'i(t) = ' + YT.it : at('it') ? 'i(t) = ' + sol.it : '')),""",
        r"""            React.createElement("span", { "data-ft-text": "1", style: { fontFamily: MONO, fontSize: 14.5, fontWeight: 600, color: C_IT, whiteSpace: 'nowrap', marginLeft: 4 } }, React.createElement(Tx, { text: yourTurn ? 'i(t) = ' + YT.it + DOMAIN : at('it') ? 'i(t) = ' + sol.it + DOMAIN : '' }))),""")
s = rep(s, r"""                React.createElement("span", { "data-yt-answer": "1", style: { fontFamily: MONO, fontSize: 15.5, fontWeight: 600, color: C_IT } }, 'i(t) = ' + YT.it)),""",
        r"""                React.createElement("span", { "data-yt-answer": "1", style: { fontFamily: MONO, fontSize: 15.5, fontWeight: 600, color: C_IT } }, React.createElement(Tx, { text: 'i(t) = ' + YT.it + DOMAIN }))),""")
# caption line: raised exponents too
s = rep(s, r"""                padding: '8px 18px', fontFamily: MONO, fontSize: 15, lineHeight: 1.4, color: INK, textWrap: 'pretty' } }, text)));""",
        r"""                padding: '8px 18px', fontFamily: MONO, fontSize: 15, lineHeight: 1.4, color: INK, textWrap: 'pretty' } }, React.createElement(Tx, { text: text }))));""")
# screen-reader summary
s = rep(s, r"""' amps. i of t = ' + sol.it + '. '
                : (shown >= 0 ? b.cap + '. ' : '')) +""",
        r"""' amps. i of t = ' + plainExp(sol.it) + ', for t greater than 0. '
                : (shown >= 0 ? plainExp(b.cap) + '. ' : '')) +""")

# ═══ PPR-AT-031-4: i(0⁺); the tour check says i(0⁺) = i(0⁻) = I₀ (inductor current cannot jump) ═══
s = rep(s, r"""    { id: 'chk0', line: 12, from: 0.1, rail: 2, cap: 'at t = 0 the current is 3 A: the initial condition, carried through' },""",
        r"""    { id: 'chk0', line: 12, from: 0.1, rail: 2, cap: 'at t = 0⁺ the current is 3 A: i(0⁺) = i(0⁻) = I₀ (inductor current cannot jump)' },""")
s = rep(s, r"""        case 'chk0': return React.createElement("span", null,
            'i(0) = 5 − 2 = ',
            ic('3 A = I₀'));""",
        r"""        case 'chk0': return React.createElement("span", null,
            'i(0⁺) = 5 − 2 = ',
            ic('3 A = i(0⁻) = I₀'));""")
s = rep(s, r"""'i(0) = 3 A · i(∞) = 0 (C is open at DC)')""", r"""'i(0⁺) = 3 A · i(∞) = 0 (C is open at DC)')""")
s = rep(s, r"""            at('chk0') ? React.createElement("span", { style: { color: C_IC, fontWeight: 600 } }, 'i(0) = ' + num(sol.I0) + ' A = I₀') : null,""",
        r"""            at('chk0') ? React.createElement("span", { style: { color: C_IC, fontWeight: 600 } }, 'i(0⁺) = ' + num(sol.I0) + ' A = I₀') : null,""")

# ═══ PPR-AT-031-7: the poles are named s = 0 and s = −2; the check reads "pole s = −p" ═══
s = rep(s, r"""    { id: 'form', line: 11, from: 0.02, rail: 2, cap: 'STEP 3 invert with partial fractions: two simple poles' },""",
        r"""    { id: 'form', line: 11, from: 0.02, rail: 2, cap: 'STEP 3 invert with partial fractions: two simple poles, s = 0 and s = −2' },""")
s = rep(s, r"""            React.createElement(KUnk, { k: "B" }),
            '/(s + 2)');""", r"""            React.createElement(KUnk, { k: "B" }),
            '/(s + 2)',
            React.createElement("span", { "data-pole-note": "1", style: { fontFamily: HEAD, fontSize: SMALL_FS, color: INK, marginLeft: 16 } }, 'poles s = 0 and s = −2'));""")
s = rep(s, r"""'pole ' + num(-sol.p)) : null)))));""", r"""'pole s = ' + num(-sol.p)) : null)))));""")

# ═══ PPR-AT-031-5: the model drawings state their reference (arrow = element current, + where it enters) ═══
s = rep(s, r"""                React.createElement("div", { style: { flex: 1 } }, at('icL2') ? React.createElement(React.Fragment, null,
                    smallLabel('charged L'),""", r"""                React.createElement("div", { style: { flex: 1 } }, at('icL2') ? React.createElement(React.Fragment, null,
                    smallLabel('charged L · arrow i_L'),""")
s = rep(s, r"""                React.createElement("div", { style: { flex: 1 } }, at('icC') ? React.createElement(React.Fragment, null,
                    smallLabel('charged C'),
                    React.createElement(IcModel, { kind: "C" })) : null)))) : null));""",
        r"""                React.createElement("div", { style: { flex: 1 } }, at('icC') ? React.createElement(React.Fragment, null,
                    smallLabel('charged C · arrow i_C'),
                    React.createElement(IcModel, { kind: "C" })) : null)),
            at('icL2') ? React.createElement("div", { "data-icref": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK, lineHeight: 1.3, whiteSpace: 'nowrap' } }, ui.icRef) : null)) : null));""")
s = rep(s, r"""        icHead: 'INITIAL CONDITIONS BECOME SOURCES',""",
        r"""        icHead: 'INITIAL CONDITIONS BECOME SOURCES',
        icRef: 'v is + where the arrow enters; I_L(0⁻), V_C(0⁻) measured that way',""")

# ═══ PPR-AT-031-6: the DC and AC rows state their scope; the rows wrap and raise exponents ═══
s = rep(s, r"""    ['dc', 's → 0: i(∞) = V_S/R = ' + num(s.A) + ' A (L is a short)'],
    ['ac', 'AC: a ' + num(s.VS) + ' V sinusoid at ω = ' + W_AC + ' rad/s → Z = R + jωL, |I| = ' + s.iAC.toFixed(2) + ' A ∠' + num(s.phase, 1) + '°'],
    ['full', 'full s: i(t) = ' + s.it + ' (transient + steady state)'],""",
        r"""    ['dc', 'DC: impedances at s → 0 (L short, C open); i(∞) = lim sI(s) = V_S/R = ' + num(s.A) + ' A'],
    ['ac', 'AC: a different source, ' + num(s.VS) + ' cos ' + W_AC + 't V (peak), steady state only, I₀ does not enter: Z = R + jωL, |I| = ' + s.iAC.toFixed(2) + ' A ∠' + num(s.phase, 1) + '° from the source voltage'],
    ['full', 'full s: i(t) = ' + s.it + DOMAIN + ' (transient + steady state)'],""")
s = rep(s, r"""            uniRows(sol).map((r, i) => (rowOn[r[0]] ? (React.createElement("div", { key: r[0], "data-uni": r[0], style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK, whiteSpace: 'nowrap', lineHeight: '19px', padding: '0 5px', borderRadius: 4,
                    border: `1.5px solid ${sliders && view === i ? C_UNI : 'transparent'}` } }, r[1])) : null)))));""",
        r"""            uniRows(sol).map((r, i) => (rowOn[r[0]] ? (React.createElement("div", { key: r[0], "data-uni": r[0], style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK, lineHeight: UNI_LH + 'px', padding: '0 5px', borderRadius: 4,
                    border: `1.5px solid ${sliders && view === i ? C_UNI : 'transparent'}` } }, React.createElement(Tx, { text: r[1] }))) : null)))));""")

# ═══ AT-031-5: Explore control rows spaced so the 24 px circles of SC 2.5.8 do not meet at 125 % zoom ═══
s = rep(s, r"""const CIRC_H = 208; // px: height of the circuit panel""",
        r"""const CIRC_H = 208; // px: height of the circuit panel
const CTRL_ROW_H = 21; // px: one Explore control row (sliders, view buttons)
const CTRL_PITCH = 29; // px: row centre to row centre: 24.7 CSS px at the 125 % zoom fit scale 0.853, so the 24 CSS px
// circles of SC 2.5.8 around the sliders and view buttons do not meet (AT-031-5)
const BAND_PAD_Y = 4; // px: bottom band padding, top and bottom (room for the spaced rows)
const UNI_LH = 17; // px: line height of the unification rows (the AC row takes two lines)""")
s = rep(s, r"""    return (React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0 } },
        React.createElement("span", { style: { fontFamily: MONO, fontSize: FS_MIN, color: INK, width: 24, flexShrink: 0 } }, label),""",
        r"""    return (React.createElement("div", { style: { display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0, height: CTRL_ROW_H } },
        React.createElement("span", { style: { fontFamily: MONO, fontSize: FS_MIN, color: INK, width: 24, flexShrink: 0 } }, label),""")
s = rep(s, r"""    return (React.createElement("div", { "data-gate": "band", style: panel({ left: RAIL_X, top: BAND_TOP, width: STAGE_W - 2 * RAIL_X, height: BAND_H,
            display: 'flex', gap: 14, padding: '8px 14px', alignItems: 'stretch' }) },
        React.createElement("div", { style: { width: 372, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 6 } },""",
        r"""    return (React.createElement("div", { "data-gate": "band", style: panel({ left: RAIL_X, top: BAND_TOP, width: STAGE_W - 2 * RAIL_X, height: BAND_H,
            display: 'flex', gap: 14, padding: BAND_PAD_Y + 'px 14px', alignItems: 'stretch' }) },
        React.createElement("div", { style: { width: 372, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 2 } },""")
s = rep(s, r"""            sliders ? (React.createElement("div", { "data-sliders": "1", style: { display: 'flex', flexDirection: 'column', gap: 6 } },""",
        r"""            sliders ? (React.createElement("div", { "data-sliders": "1", style: { display: 'flex', flexDirection: 'column', gap: CTRL_PITCH - CTRL_ROW_H } },""")
s = rep(s, r"""                React.createElement("div", { style: { display: 'flex', gap: 6, alignItems: 'center' } },
                    React.createElement("span", { style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, "view"),""",
        r"""                React.createElement("div", { style: { display: 'flex', gap: 6, alignItems: 'center', height: CTRL_ROW_H } },
                    React.createElement("span", { style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, "view"),""")

# ═══ AT-031-4: the Start card is the first tab stop; the lecture behind it is inert (as L6 v1.2.2) ═══
s = rep(s, r"""    const landProg = hand >= 0 ? null : (time - beatStart(TL, Math.max(0, shown))) / LAND_MOVE;
    return (React.createElement(React.Fragment, null,
        React.createElement(TitleCard, { ui: ui }),""",
        r"""    const landProg = hand >= 0 ? null : (time - beatStart(TL, Math.max(0, shown))) / LAND_MOVE;
    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-031-4)
    return (React.createElement(React.Fragment, null,
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement("div", { "data-behind-card": "1", inert: cardOn ? '' : undefined, "aria-hidden": cardOn ? 'true' : undefined },
        React.createElement(TitleCard, { ui: ui }),""")
s = rep(s, r"""        React.createElement(ReplayPill, null),
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement(SrSummary, {""", r"""        React.createElement(ReplayPill, null),
        React.createElement(SrSummary, {""")
s = rep(s, r"""(yt.shown ? ' Solution: i of t = ' + YT.say + '.' : '') : '') })));
}""", r"""(yt.shown ? ' Solution: i of t = ' + YT.say + '.' : '') : '') }))));
}""")

# ═══ CSP: recompute every inline script and style hash ═══
heads = list(re.finditer(r'<script>(.*?)</script>', s, re.S))
assert len(heads) == 3, len(heads)
styles = list(re.finditer(r'<style>(.*?)</style>', s, re.S))
assert len(styles) == 1
script_src = ' '.join(csp_hash(m.group(1)) for m in heads)
style_src = csp_hash(styles[0].group(1))
s, n = re.subn(r"script-src [^;]*; style-src [^;]*;", "script-src " + script_src + "; style-src " + style_src + ";", s)
assert n == 1
open(DST, 'w', encoding='utf-8', newline='').write(s)
print('wrote', DST, len(s.encode('utf-8')), 'B')
print('script-src', script_src)
print('style-src', style_src)
