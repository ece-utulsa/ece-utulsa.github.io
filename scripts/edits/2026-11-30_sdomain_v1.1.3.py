#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 8 · S-Domain Circuit Analysis v1.1.2 -> v1.1.3 (fix pass on the v1.1.2 gates).

Purpose: reproduce PR "S-Domain v1.1.3 — fix pass on the v1.1.2 gates".
Briefing: Queue/2026-11-30_ClaudeCode_briefing_S-Domain_v1.1.3.md (STANDING GO 2026-11-15).
Gate reports (10 Tools/Animation_Triage/s-domain/): CQ_S-Domain_v1.1.2_2026-11-30.md, Cyber_…, TSR_…_r2.md,
PPR_S-Domain_v1.1.2_2026-11-30.md, Visual_S-Domain_v1.1.2_2026-11-30.md.
Fixed: CQ-SD-002..009; DEFECT-SD-001..004; PPR-SD-001..006; VIS-SD-001, -002, -003, -005; SEC-SD-002.
Held for Doug, not touched: CQ-SD-001 (layout literals, JC-1), VIS-SD-004 (H-11), PPR-SD-J1, Visual J1-J3.
Narration, the 16 clips and the timeline are not touched.
Input: v1.1.2 as on main f1dee749 (8eb0f869…4b67). Usage (repo root): python3 -I scripts/edits/2026-11-30_sdomain_v1.1.3.py
The input is checked against its SHA-256; every replacement is asserted to match the stated number of times; the CSP
script and style hashes are recomputed; v1.1.3 is written beside v1.1.2 (v1.1.2 is removed at publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'S-Domain_Circuit_Analysis_v1.1.2.html')
DST = os.path.join(ROOT, 'ece-2003', 'S-Domain_Circuit_Analysis_v1.1.3.html')
PRE_SHA = '8eb0f869c568bf261f069f74171e9b9607a326476cb55bec873e354d05424b67'  # v1.1.2 on main f1dee749


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:90], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.1.2 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp; SEC-SD-002: the header states the true release state ═══
s = rep(s, '  Version: v1.1.2\n  Released: 2026-11-29\n', '  Version: v1.1.3\n  Released: 2026-11-30\n')
s = rep(s, '  DEMO RELEASE 2026-11-22 (principal-directed; gates pending)\n',
        '  Release state: fix build for the v1.1.2 gate findings (2026-11-30). It goes live only after the five gates\n'
        '  (CQ, Cyber, Test, PPR, Visual) and Doug\'s publish approval; until then v1.1.2 stays the live version.\n')
s = rep(s, '  Changelog: v1.1.2 —',
        '  Changelog: v1.1.3 — fix pass on the v1.1.2 gates (briefing 2026-11-30): ◀ ▶ move the playhead to the beat, so a\n'
        '  stepped beat shows its caption, note, header and no title card, Play continues from it and a seek leaves it\n'
        '  (DEFECT-SD-004, PPR-SD-005, VIS-SD-001, -002); screen-reader text: i(t) spoken as "i of t … for t greater than 0"\n'
        '  on every path, units agree with 1, "an 8 volt step", one full stop (SD-001..003, CQ-SD-004); a cancelled pole is\n'
        '  named as cancelled, with no transient (PPR-SD-001); AC answer I = |I|∠θ A, FVT lim s→0 sI(s) (PPR-SD-002); no unit\n'
        '  coefficient "1s" or exponent "−1t" (PPR-SD-003); initial values i_L(0⁻), v_C(0⁻), the same case as the arrows i_L, i_C (PPR-SD-004);\n'
        '  series links to L1–L3 v1.0.2 (PPR-SD-006); Explore rows spaced for SC 2.5.8 at 1024×768 (VIS-SD-003); equations\n'
        '  and the line counter kept on one line (VIS-SD-005); FOCUS KIT TOC, KIT TOC, one card predicate, one source for\n'
        '  worked-example strings and the domain phrase, series entries carry the name, dead declarations removed, purpose\n'
        '  comments (CQ-SD-002..009); header release state (SEC-SD-002). Narration, clips and timeline unchanged.\n'
        '  Changelog: v1.1.2 —')
s = rep(s, '<meta name="version" content="v1.1.2">', '<meta name="version" content="v1.1.3">')
s = rep(s, '<title>Lecture 8 · S-Domain Circuit Analysis v1.1.2</title>', '<title>Lecture 8 · S-Domain Circuit Analysis v1.1.3</title>')
s = rep(s, '/* Lecture 8 · S-Domain Circuit Analysis v1.1.2 — application script', '/* Lecture 8 · S-Domain Circuit Analysis v1.1.3 — application script')
s = rep(s, "const VERSION = 'v1.1.2'; // set by the build script", "const VERSION = 'v1.1.3'; // set by the build script")

# ═══ CQ-SD-008: unused .up rule (style block) ═══
s = rep(s, ".up,.up *{color:#858A94 !important;border-color:#D5D8DD !important}\n.up .bar{background:#858A94 !important}\n", "")

# ═══ CQ-SD-003, -008: KIT TOC matches the kit after the dead parts are removed; Tx and plainExp listed ═══
s = rep(s, r"""     5  SMALL PARTS          Reveal, SrSummary, Eq, Frac, Bracket, panel helpers
     6  PLOT AXES            ticks and labels for the f(t) panel
     7  CHROME               OpeningCard, ReplayPill, SoundToggle, Header,
                             Captions, ProgressBar, FinishStrip, TitleCard, Stamp
     8  YOUR TURN            problem card with Show solution""",
        r"""     5  SMALL PARTS          Reveal, SrSummary, Eq, Tx, plainExp, panel helpers
     6  PLOT AXES            tick step and tick labels for the i(t) plot
     7  CHROME               cardShowing, OpeningCard, ReplayPill, SoundToggle, Header,
                             TitleCard, ProgressBar, Stamp, useReducedMotion, Landing
     8  YOUR TURN            useYourTurn: when the Your-turn card is open""")

# ═══ CQ-SD-008: dead declarations (palette, small parts, rail, plot, chrome, your-turn card) ═══
s = rep(s, "const BLUE = 'oklch(0.50 0.11 255)';\n", "")
s = rep(s, """// powers of s when equating coefficients (focus rule R3): one colour each
const POW2 = 'oklch(0.50 0.13 350)', POW1 = 'oklch(0.50 0.11 110)', POW0 = 'oklch(0.50 0.11 225)';
const COVER_FILL = '#FAC775', COVER_STROKE = '#BA7517'; // cover-up box (focus rule R3)
""", "")
s = rep(s, "const PLOT_TICKS = 4; // target number of y-axis intervals\n", "")
s = rep(s, """// class for a row the tour has not reached yet: one grey at >= 3:1 (spec V2)
const up = (reached) => (reached ? undefined : 'up');
""", "")
# CQ-SD-009: Eq gets its own purpose line (the regex sits between the description and the function)
s = rep(s, """const UNKNOWN_RE = /(?<![A-Za-z])[ABCD](?![A-Za-rt-z₁]|s[A-Za-z])/g;
function Eq({ text }) {""", """const UNKNOWN_RE = /(?<![A-Za-z])[ABCD](?![A-Za-rt-z₁]|s[A-Za-z])/g;
// Eq: `text` with each unknown (UNKNOWN_RE) drawn as an amber span
function Eq({ text }) {""")
# Frac, Bracket, Matrix
i0 = s.index('// stacked fraction\nfunction Frac(')
i1 = s.index('// small caps heading of a panel\n')
blk = s[i0:i1]
assert blk.count('function ') == 3 and 'function Frac(' in blk and 'function Bracket(' in blk and 'function Matrix(' in blk
s = s[:i0] + s[i1:]
# CIRCLED, Rail, TourDriver
i0 = s.index('// skeleton rail: the steps of the method; `footer` holds the transform pair(s)\n')
i1 = s.index('/* ═══ 6 PLOT AXES ')
blk = s[i0:i1]
assert blk.count('function ') == 2 and 'function Rail(' in blk and 'function TourDriver(' in blk
s = s[:i0] + s[i1:]
# FtPlot
i0 = s.index('// FtPlot: f(t) against t with numbered axes')
i1 = s.index('/* ═══ 7 CHROME ')
blk = s[i0:i1]
assert blk.count('function FtPlot(') == 1 and blk.count('\nfunction ') == 1
s = s[:i0] + s[i1:]
# FinishStrip, Captions
i0 = s.index('// FinishStrip: closing line after the last clip\n')
i1 = s.index('// ProgressBar: the one playback bar')
blk = s[i0:i1]
assert 'function FinishStrip(' in blk and 'function Captions(' in blk and blk.count('function ') == 2
s = s[:i0] + s[i1:]
# YourTurnCard (the page uses RcYourTurn)
i0 = s.index('// YourTurnCard (spec G6): a new problem over the work zone.')
i1 = s.index('// useYourTurn: the card opens when the last line starts;')
blk = s[i0:i1]
assert blk.count('function ') == 1 and 'function YourTurnCard(' in blk
s = s[:i0] + s[i1:]
s = rep(s, "/* ═══ 8 YOUR TURN ═════════════════════════════════════════════════════════ */\n",
        "/* ═══ 8 YOUR TURN ═════════════════════════════════════════════════════════ */\n"
        "// The Your-turn card itself is drawn by the scene (RcYourTurn); the kit keeps when it is open.\n")

# ═══ CQ-SD-005: one predicate for "the opening card is showing", used by the card and the inert layer ═══
s = rep(s, """// OpeningCard (spec G2): silent summary card; the Start click is the audio user gesture
function OpeningCard({ card }) {
    const { time, duration, playing, setTime, setPlaying, setMuted } = useTimeline();
    if (playing || time >= START_EPS)
        return null;""", """// true while the opening card shows (paused at the start); the card and the inert lecture layer both use it (CQ-SD-005)
const cardShowing = (playing, time) => !playing && time < START_EPS;
// OpeningCard (spec G2): silent summary card; the Start click is the audio user gesture
function OpeningCard({ card }) {
    const { time, duration, playing, setTime, setPlaying, setMuted } = useTimeline();
    if (!cardShowing(playing, time))
        return null;""")

# ═══ PPR-SD-006, CQ-SD-007: series links reach the current lectures; each entry carries its name ═══
s = rep(s, r"""    ['Laplace_L1_What_the_Transform_Does_v1.0.1.html', 'What the Laplace Transform Does'],
    ['Laplace_L2_Table_and_Properties_v1.0.1.html', 'The Table and Its Properties'],
    ['Laplace_L3_Circuit_Element_Models_v1.0.1.html', 'From Derivatives to Circuit Models'],""",
        r"""    ['Laplace_L1_What_the_Transform_Does_v1.0.2.html', 'What the Laplace Transform Does'],
    ['Laplace_L2_Table_and_Properties_v1.0.2.html', 'The Table and Its Properties'],
    ['Laplace_L3_Circuit_Element_Models_v1.0.2.html', 'From Derivatives to Circuit Models'],""")
s = rep(s, "    ['S-Domain_Circuit_Analysis_v1.1.2.html', 'S-Domain Circuit Analysis'],",
        "    ['S-Domain_Circuit_Analysis_v1.1.3.html', 'S-Domain Circuit Analysis'],")
s = rep(s, """// previous and next lecture for lecture n (1-based): { href, short, full }; the first has no previous, the last no next
function seriesLinks(n) {
    const entry = (k, prev) => ({ k, href: SERIES[k - 1][0], prev, short:""",
        """// previous and next lecture for lecture n (1-based): { href, name, short, full }; the first has no previous, the last no next
function seriesLinks(n) {
    const entry = (k, prev) => ({ href: SERIES[k - 1][0], name: SERIES[k - 1][1], prev, short:""")
s = rep(s, """React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, SERIES[l.k - 1][1])) : null);""",
        """React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, l.name)) : null);""")

# ═══ CQ-SD-002, -008: FOCUS KIT — TOC, pages that use it, dead helpers removed ═══
i0 = s.index('/* ═══ FOCUS KIT — shared parts for the one-line-at-a-time work zone')
i1 = s.index('// ◀ ▶ one line at a time, the line counter, the Your-turn button and the note\n')
blk = s[i0:i1]
for name in ('POW3', 'KAt', 'KPower', 'KMatrix', 'KFs', 'KWork', 'KSlot', 'kMono', 'KUnk', 'KValue'):
    assert name in blk, name
keep = blk[blk.index('// monospace text style\n'):blk.index('// a value in the method colour: the pole value put where s was (R3)\n')]
s = s[:i0] + """/* ═══ FOCUS KIT — shared parts for the one-line-at-a-time work zone (focus rules R1–R7) ═══════════════
   Used by Lectures 4, 6, 7, 8, 9 and 10 (each page inlines its own copy; this page keeps only the parts it uses).
   TOC
     kMono    monospace text style
     KUnk     an unknown or coefficient letter in amber
     KValue   a value forming in the focus line, where its landing path starts (R5)
     KNav     ◀ ▶ one line at a time, the line counter, the Your-turn button and the note
     KMode    TOUR / EXPLORE tag */
""" + keep + s[i1:]

# KNav: ▶ from before the first line goes to line 1; the counter stays on one line (VIS-SD-005)
s = rep(s, """function KNav({ cur, total, goBeat, yt, note, width }) {""", """function KNav({ cur, before, total, goBeat, yt, note, width }) {""")
s = rep(s, """onClick: () => goBeat(Math.min(total - 1, cur + 1)),""", """onClick: () => goBeat(before ? 0 : Math.min(total - 1, cur + 1)),""")
s = rep(s, """React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'line ' + (cur + 1) + ' of ' + total),""",
        """React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE, whiteSpace: 'nowrap' } }, 'line ' + (cur + 1) + ' of ' + total),""")
s = rep(s, """? React.createElement("button", { type: "button", onClick: yt.reopen, style: Object.assign(btnStyle(true, ACCENT), { marginLeft: 'auto' }) }, "Your turn") : null),""",
        """? React.createElement("button", { type: "button", onClick: yt.reopen, style: Object.assign(btnStyle(true, ACCENT), { marginLeft: 'auto', whiteSpace: 'nowrap', flexShrink: 0 }) }, "Your turn") : null),""")

# ═══ scene constants: VIS-SD-003 row pitch at 1024×768; step settle; SR domain phrase ═══
s = rep(s, """const CTRL_PITCH = 29; // px: row centre to row centre: 24.7 CSS px at the 125 % zoom fit scale 0.853, so the 24 CSS px
// circles of SC 2.5.8 around the sliders and view buttons do not meet (AT-031-5)
const BAND_PAD_Y = 4; // px: bottom band padding, top and bottom (room for the spaced rows)""",
        """const CTRL_PITCH = 31; // px: row centre to row centre: 24.8 CSS px at the smallest gate fit scale 0.8 (1024×768),
// 26.4 at 125 % zoom (0.853), so the 24 CSS px circles of SC 2.5.8 around the sliders and view buttons do not meet
// (AT-031-5, VIS-SD-003)
const BAND_PAD_Y = 3; // px: bottom band padding, top and bottom (room for the spaced rows)""")
s = rep(s, """const LINE_HOLD = 1.5; // s: pause after each clip before the next line replaces it (focus rule R6)""",
        """const LINE_HOLD = 1.5; // s: pause after each clip before the next line replaces it (focus rule R6)
const STEP_SETTLE = 0.4; // s: ◀ ▶ put the playhead this far into the beat (>= LAND_MOVE: its landing is drawn finished)""")
s = rep(s, """const signed = (x) => (x < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(x));""",
        """// "+ x" or "− x" with a space after the sign, for a term after the first
const signed = (x) => (x < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(x));
// coefficient c of s: "s" when it shows as 1, so "(s + 10)", never "(1s + 10)" (PPR-SD-003)
const sTerm = (c) => (num(c) === '1' ? 's' : num(c) + 's');""")
s = rep(s, """// e^{−x t}, drawn with a raised exponent by Tx (PPR-AT-031-8)
const expo = (x) => 'e^{' + MINUS + num(x) + 't}';""", """// e^{−x t}, drawn with a raised exponent by Tx (PPR-AT-031-8); "e^{−t}", never "e^{−1t}" (PPR-SD-003)
const expo = (x) => 'e^{' + MINUS + (num(x) === '1' ? '' : num(x)) + 't}';""")
s = rep(s, """const DOMAIN = ', for t > 0'; // every i(t) holds for t > 0 only: i(0⁻) = I₀ is not 0 (PPR-AT-031-1; not u(t))""",
        """const DOMAIN = ', for t > 0'; // every i(t) holds for t > 0 only: i(0⁻) = I₀ is not 0 (PPR-AT-031-1; not u(t))
const DOMAIN_SAY = ', for t greater than 0'; // the same, as a screen reader reads it (CQ-SD-004, DEFECT-SD-001)
// i(t) for a screen reader: "i of t = 5 − 2e^(−2t) A, for t greater than 0" (one form on every path)
const itSay = (it) => 'i of t = ' + plainExp(it) + DOMAIN_SAY;""")

# ═══ MODEL: unit coefficients (PPR-SD-003); a cancelled pole (PPR-SD-001) ═══
s = rep(s, """// A zero-valued source L·I₀ (I₀ = 0) and a zero term B (I₀ = V_S/R) are left out of the strings (PPR-AT-031-8).
function solve(m) {
    const { R, L, VS, I0 } = m, p = R / L, A = VS / R, B = I0 - VS / R, sL = (L === 1 ? 's' : num(L) + 's');""",
        """// A zero-valued source L·I₀ (I₀ = 0) and a zero term B (I₀ = V_S/R) are left out of the strings (PPR-AT-031-8).
// With B = 0 the factor (sL + R) cancels: I(s) = V_S/(Rs), no pole at s = −p and no transient (`bZero`; PPR-SD-001).
function solve(m) {
    const { R, L, VS, I0 } = m, p = R / L, A = VS / R, B = I0 - VS / R, sL = sTerm(L);""")
s = rep(s, """        R, L, VS, I0, p, A, B, tau: L / R, Lic: L * I0, icZero, f: (t) => A + B * Math.exp(-p * t),""",
        """        R, L, VS, I0, p, A, B, tau: L / R, Lic: L * I0, icZero, bZero, f: (t) => A + B * Math.exp(-p * t),""")
s = rep(s, """        Is: 'I(s) = ' + (icZero ? num(VS) : '(' + num(L * I0) + 's + ' + num(VS) + ')') + ' / (s(' + sL + ' + ' + num(R) + '))',""",
        """        Is: 'I(s) = ' + (icZero ? num(VS) : '(' + sTerm(L * I0) + ' + ' + num(VS) + ')') + ' / (s(' + sL + ' + ' + num(R) + '))',""")
s = rep(s, "const SOL0 = solve(M0);\n", """const SOL0 = solve(M0);
// the worked example's initial-condition line, from its values (CQ-SD-006): used by the IC beat and its done row
const IC_LINE = 'L·i_L(0⁻) = ' + num(SOL0.Lic) + ' V·s: an impulse in time, so it enters KVL as + ' + num(SOL0.Lic);
""")

# ═══ YOUR TURN: one domain phrase (CQ-SD-004) ═══
s = rep(s, """    say: '3 e to the minus t amps, for t greater than 0',""", """    say: '3 e to the minus t amps' + DOMAIN_SAY,""")

# ═══ PPR-SD-004: initial values written in the case of their arrows (i_L, i_C): i_L(0⁻), v_C(0⁻), as L9 and L10 ═══
a0 = s.index('<script>/* Lecture 8 · S-Domain Circuit Analysis v1.1.3 — application script')
app = s[a0:]
n_il = app.count('I_L(0⁻)') + app.count('I_L(0\\u207b)')
n_vc = app.count('V_C(0⁻)') + app.count('V_C(0\\u207b)')
assert (n_il, n_vc) == (9, 10), (n_il, n_vc)
for a, b in (('I_L(0⁻)', 'i_L(0⁻)'), ('I_L(0\\u207b)', 'i_L(0\\u207b)'), ('V_C(0⁻)', 'v_C(0⁻)'), ('V_C(0\\u207b)', 'v_C(0\\u207b)')):
    app = app.replace(a, b)
s = s[:a0] + app

# ═══ BEATS: built from the worked-example values; the i(t) beat carries its spoken form ═══
s = rep(s, """    { id: 'tIC', line: 9, from: 0.46, rail: 1, land: 'tIC', cap: 'L·i_L(0⁻) = 3 V·s: an impulse in time, so it enters KVL as + 3' },""",
        """    { id: 'tIC', line: 9, from: 0.46, rail: 1, land: 'tIC', cap: IC_LINE },""")
s = rep(s, """    { id: 'it', line: 11, from: 0.68, rail: 2, cap: 'i(t) = 5 − 2e^{−2t} A, for t > 0' },""",
        """    { id: 'it', line: 11, from: 0.68, rail: 2, cap: 'i(t) = ' + SOL0.it + DOMAIN, say: itSay(SOL0.it) },""")
s = rep(s, """    { id: 'chk0', line: 12, from: 0.1, rail: 2, cap: 'at t = 0⁺ the current is 3 A: i(0⁺) = i(0⁻) = I₀ (inductor current cannot jump)' },""",
        """    { id: 'chk0', line: 12, from: 0.1, rail: 2, cap: 'at t = 0⁺ the current is ' + num(M0.I0) + ' A: i(0⁺) = i(0⁻) = I₀ (inductor current cannot jump)' },""")
s = rep(s, """//   land  slot that lands on this beat ('tR', 'tL', 'tIC', 'tV' on the s-domain circuit; 'A', 'B') or ''""",
        """//   land  slot that lands on this beat ('tR', 'tL', 'tIC', 'tV' on the s-domain circuit; 'A', 'B') or ''
//   say   the screen-reader form of `cap`, where it differs from the caption with plain exponents""")
s = rep(s, """            ' = (1)(3)',
            React.createElement(KValue, { k: "tIC", text: "3" }));""",
        """            ' = (' + num(M0.L) + ')(' + num(M0.I0) + ')',
            React.createElement(KValue, { k: "tIC", text: num(SOL0.Lic) }));""")
s = rep(s, """            ic('3 A = i(0⁻) = I₀'));""", """            ic(num(M0.I0) + ' A = i(0⁻) = I₀'));""")
s = rep(s, """        add('icv', React.createElement("span", { style: { fontFamily: HEAD } }, 'L·i_L(0⁻) = 3 V·s: an impulse in time, so it enters KVL as + 3'), C_IC);""",
        """        add('icv', React.createElement("span", { style: { fontFamily: HEAD } }, IC_LINE), C_IC);""")

# ═══ PPR-SD-001: in B = 0 states the pole check says the pole cancels (no transient) ═══
s = rep(s, """            at('one') ? React.createElement("span", { style: { color: C_Z, fontWeight: 600 } }, 'pole s = ' + num(-sol.p)) : null)))));""",
        """            at('one') ? React.createElement("span", { style: { color: C_Z, fontWeight: 600 } }, 'pole s = ' + num(-sol.p) + (sol.bZero ? ' cancels' : '')) : null)))));""")

# ═══ unification rows: FVT limit, AC phasor (PPR-SD-002); B = 0 tag (PPR-SD-001); equations not broken (VIS-SD-005) ═══
s = rep(s, """// the three rows of the unification table for solution s
const uniRows = (s) => [
    ['dc', 'DC: impedances at s → 0 (L short, C open); i(∞) = lim sI(s) = V_S/R = ' + num(s.A) + ' A'],
    ['ac', 'AC: a different source, ' + num(s.VS) + ' cos ' + W_AC + 't V (peak), steady state only, I₀ does not enter: Z = R + jωL, |I| = ' + s.iAC.toFixed(2) + ' A ∠' + num(s.phase, 1) + '° from the source voltage'],
    ['full', 'full s: i(t) = ' + s.it + DOMAIN + ' (transient + steady state)'],
];""", """// the three rows of the unification table for solution s; the AC answer is a phasor, magnitude∠angle then unit
const uniRows = (s) => [
    ['dc', 'DC: impedances at s → 0 (L short, C open); i(∞) = lim s→0 sI(s) = V_S/R = ' + num(s.A) + ' A'],
    ['ac', 'AC: a different source, ' + num(s.VS) + ' cos ' + W_AC + 't V (peak), steady state only, I₀ does not enter: Z = R + jωL, I = ' + s.iAC.toFixed(2) + '∠' + num(s.phase, 1) + '° A, angle from the source voltage'],
    ['full', 'full s: i(t) = ' + s.it + DOMAIN + (s.bZero ? ' (no transient: the pole s = ' + num(-s.p) + ' cancels)' : ' (transient + steady state)')],
];
// pieces of a unification row that must not break across lines: "Z = R + jωL", "I = 0.98∠−78.7° A" (VIS-SD-005)
const UNI_KEEP_RE = /(Z = R \\+ jωL|I = \\S+ A)/;
// UniText: a unification row with its equations kept whole (nowrap spans) and exponents raised
function UniText({ text }) {
    return React.createElement(React.Fragment, null, text.split(UNI_KEEP_RE).map((t, i) => (i % 2
        ? React.createElement("span", { key: i, style: { whiteSpace: 'nowrap' } }, t)
        : React.createElement(Tx, { key: i, text: t }))));
}""")
s = rep(s, """border: `1.5px solid ${sliders && view === i ? C_UNI : 'transparent'}` } }, React.createElement(Tx, { text: r[1] }))) : null)))));""",
        """border: `1.5px solid ${sliders && view === i ? C_UNI : 'transparent'}` } }, React.createElement(UniText, { text: r[1] }))) : null)))));""")
s = rep(s, """        React.createElement(KNav, { cur: clamp(bi, 0, LAST), total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 292 }),""",
        """        React.createElement(KNav, { cur: clamp(bi, 0, LAST), before: bi < 0, total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 292 }),""")

# ═══ CQ-SD-009: ProcessRail's purpose line sits on the function ═══
s = rep(s, """// ProcessRail: the four steps of the method, and — from line 14 — the arc note
const CIRCLED4 = ['\\u2460', '\\u2461', '\\u2462', '\\u2463'];
function ProcessRail(""", """const CIRCLED4 = ['\\u2460', '\\u2461', '\\u2462', '\\u2463']; // circled step numbers ① to ④
// ProcessRail: the four steps of the method, and — from line 14 — the arc note
function ProcessRail(""")

# ═══ SceneBody: ◀ ▶ move the playhead (SD-004, PPR-SD-005, VIS-SD-001, -002); a seek leaves Explore; SR text ═══
s = rep(s, """// SceneBody: which beat is on screen (from the playhead, or from ◀ ▶), or circuit values set by hand (Explore)
function SceneBody({ lang, ui, sched, narration, urls }) {
    const { time, playing, setPlaying } = useTimeline();""",
        """// SceneBody: which beat is on screen (from the playhead; ◀ ▶ move the playhead), or circuit values set by hand (Explore)
function SceneBody({ lang, ui, sched, narration, urls }) {
    const { time, playing, setPlaying, setTime } = useTimeline();""")
s = rep(s, """    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives""",
        """    const [hand, setHand] = useState(-1); // Explore: the beat held while values are set by hand; -1 while the tour drives""")
s = rep(s, """        setView(2);
    } }, [playing]);""", """        setView(2);
    } }, [playing]);
    // Explore exists only after the tour (the sliders appear at REVERT): a seek back into the tour leaves it (DEFECT-SD-004)
    useEffect(() => { if (!playing && time < TL.REVERT && (hand >= 0 || liveM)) {
        setHand(-1);
        setLiveM(null);
    } }, [time]);""")
s = rep(s, """    const goBeat = (i) => { takeOver(); setLiveM(null); setHand(i); };""",
        """    // ◀ ▶: pause and put the playhead into beat i, so the beat shows as it does when played (caption, note, header,
    // no title card) and Play continues from it (DEFECT-SD-004, PPR-SD-005, VIS-SD-001, -002)
    const goBeat = (i) => { takeOver(); setLiveM(null); setHand(-1); setTime(beatStart(TL, i) + STEP_SETTLE); };""")
s = rep(s, """    const note = live ? ui.noteExplore : hand >= 0 ? ui.noteStep : ui.notes[clamp(b.line - 1, 0, ui.notes.length - 1)];""",
        """    const note = live ? ui.noteExplore : ui.notes[clamp(b.line - 1, 0, ui.notes.length - 1)];""")
s = rep(s, """        noteStep: 'step with \\u25c0 \\u25b6; the sliders appear after the tour',\n""", "")
s = rep(s, """    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-031-4)""",
        """    const cardOn = cardShowing(playing, time); // the opening card is showing: the lecture behind it is inert (AT-031-4)
    // screen-reader text: units agree with the number, "an 8 volt step", one full stop per sentence (DEFECT-SD-002, -003)
    const unit = (x, one, many) => num(x) + ' ' + (num(x) === '1' ? one : many);
    const article = (n) => (/^(8|1[18](?![0-9]))/.test(n) ? 'an' : 'a');
    const sentence = (t) => (/[.!?]$/.test(t) ? t : t + '.') + ' ';""")
s = rep(s, """        React.createElement(SrSummary, { text: ui.srSummary + (live ? 'Series RL with R = ' + num(sol.R) + ' ohms, L = ' + num(sol.L) + ' henries, a ' + num(sol.VS) + ' volt step and initial current ' + num(sol.I0) + ' amps. i of t = ' + plainExp(sol.it) + ', for t greater than 0. '
                : (shown >= 0 ? plainExp(b.cap) + '. ' : '')) +""",
        """        React.createElement(SrSummary, { text: ui.srSummary + (live ? 'Series RL with R = ' + unit(sol.R, 'ohm', 'ohms') + ', L = ' + unit(sol.L, 'henry', 'henries') + ', ' + article(num(sol.VS)) + ' ' + num(sol.VS) + ' volt step and initial current ' + unit(sol.I0, 'amp', 'amps') + '. ' + sentence(itSay(sol.it))
                : (shown >= 0 ? sentence(b.say || plainExp(b.cap)) : '')) +""")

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
