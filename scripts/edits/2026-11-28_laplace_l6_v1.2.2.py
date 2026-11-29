#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 6 · Inverse Laplace — Repeated Poles v1.2.1 -> v1.2.2 (QUICK FIX, AT-029).

Purpose: reproduce PR "Laplace L6 Repeated Poles v1.2.2 — QUICK FIX AT-029".
Briefing: Queue/2026-11-28_ClaudeCode_briefing_Laplace-L6-RepeatedPoles_v1.2.2.md (STANDING GO 2026-11-15).
Fix list: Queue/2026-11-28_Triage_handoff_AT-029_AT-030.md, "QUICK FIX list — AT-029", items 1-14 (detail in
10 Tools/Animation_Triage/inverse-repeated-poles/triage_…_2026-11-28.md and PPR_AT-029_2026-11-28.md).
Shared items 1 and 9-14 follow the L5 v1.2.2 fix (PR #165, scripts/edits/2026-11-28_laplace_l5_v1.2.2.py).
Narration, the 16 clips, the timeline and the layout are not touched.
Usage (from the repo root): python3 -I scripts/edits/2026-11-28_laplace_l6_v1.2.2.py
The input is checked against its pre-edit SHA-256; every replacement is asserted to match the stated number of
times; the CSP script and style hashes are recomputed; v1.2.2 is written beside v1.2.1 (v1.2.1 is removed at
publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Repeated_Poles_v1.2.1.html')
DST = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Repeated_Poles_v1.2.2.html')
PRE_SHA = '8f74e50ac1e4866407be3912ae8a2eaaa8e2414196ac4f047cea7151424958e2'  # v1.2.1, PR #143 (live)


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.2.1 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp (header comment, script banner, meta, title, VERSION constant -> card and footer badge) ═══
s = rep(s, '  Lecture 6 · Inverse Laplace — Repeated Poles (ECE 2003, Inverse Laplace 2 of 3)\n  Version: v1.2.1\n  Released: 2026-11-22\n',
        '  Lecture 6 · Inverse Laplace — Repeated Poles (ECE 2003, Laplace & the s-Domain, Lecture 6)\n  Version: v1.2.2\n  Released: 2026-11-28\n')
s = rep(s, '  Changelog: v1.2.1 —',
        '  Changelog: v1.2.2 — QUICK FIX AT-029 (briefing 2026-11-28 Laplace L6): the pole of K/(s+p) is at s = −p,\n'
        '  stated on the key point, card step 3, rail footer and the pair step, with p = 1 (repeated pole s = −1) and\n'
        '  p = 3 (s = −3); tape slots all named by factor (PPR-AT-029-1); the general repeated-pole rule shown once on\n'
        '  the derivative beats (-2); the pair uses k for the power on a term, N stays the multiplicity (-3); the catch\n'
        '  names its mechanism (-4); the pair carries u(t) once, on the key point (-5); methods are "residue" and\n'
        '  "algebra", Method 1 and 2, without the coefficient letters (-6); title-card denominator in brackets (-7);\n'
        '  the through-line carries the critically-damped scope (-8); upcoming rail labels ≥ 4.5:1 (AT-029-1); the\n'
        '  Start card is the first tab stop and the lecture behind it is inert (-2); stepping with ◀ ▶ moves the\n'
        '  playhead into the beat, so header, rail and caption show and no title fragment remains (-3); the counter\n'
        '  reads "step n of 36", the clock follows the stepper and the first ▶ after Start and Pause shows step 1\n'
        '  (-4, T158-1); series label "ECE 2003 · Laplace & the s-Domain · Lecture 6" (-5); the end links show the\n'
        '  lecture names (-6). Narration, clips, timeline and layout unchanged.\n'
        '  Changelog: v1.2.1 —')
s = rep(s, '<meta name="version" content="v1.2.1">', '<meta name="version" content="v1.2.2">')
s = rep(s, '<title>Lecture 6 · Inverse Laplace — Repeated Poles v1.2.1</title>', '<title>Lecture 6 · Inverse Laplace — Repeated Poles v1.2.2</title>')
s = rep(s, '/* Lecture 6 · Inverse Laplace — Repeated Poles v1.2.1 — application script', '/* Lecture 6 · Inverse Laplace — Repeated Poles v1.2.2 — application script')
s = rep(s, "const VERSION = 'v1.2.1'; // set by the build script", "const VERSION = 'v1.2.2'; // set by the build script")

# ═══ AT-029-1: upcoming rail labels >= 4.5:1 (same token as L4/L5 v1.1.2/v1.2.2) ═══
s = rep(s, "const UPCOMING = '#858A94'; // rows not yet reached (>= 3:1)",
        "const UPCOMING = '#6B707A'; // rows not yet reached: 4.97:1 on CARD, 4.75:1 on BG (AT-029-1, >= 4.5:1)")

# ═══ series table: this lecture points to v1.2.2 (L4/L5 stay on the files live on main; see PR flags) ═══
s = rep(s, "    ['Inverse_Laplace_Repeated_Poles_v1.2.1.html', 'Inverse Laplace — Repeated Poles'],",
        "    ['Inverse_Laplace_Repeated_Poles_v1.2.2.html', 'Inverse Laplace — Repeated Poles'],")

# ═══ AT-029-6: end links show the lecture names (visible, under "← Lecture n" / "Lecture n →"), as L5 v1.2.2 ═══
s = rep(s, """    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, title: l.full, "aria-label": l.full, style: { fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap' } }, l.short) : null);""",
        """    // each link shows its lecture number and, under it, the lecture name (visible without hover; AT-029-6)
    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, "aria-label": l.full, style: { display: 'flex', flexDirection: 'column', alignItems: l.prev ? 'flex-start' : 'flex-end', fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap', lineHeight: 1.2 } }, l.short, React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, SERIES[l.k - 1][1])) : null);""")
s = rep(s, "    const entry = (k, prev) => ({ href: SERIES[k - 1][0], prev, short:", "    const entry = (k, prev) => ({ k, href: SERIES[k - 1][0], prev, short:")
s = rep(s, """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""",
        """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK, alignSelf: 'center' } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE, alignSelf: 'center' } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""")

# ═══ PPR-AT-029-1, -3, -5: the pole is at s = −p; k for the power on a term; the pair once with u(t) ═══
s = rep(s, "    pair: 'K/(s+p)ᴺ ⟺ (K/(N−1)!) tᴺ⁻¹e⁻ᵖᵗ',", "    pair: 'K/(s+p)ᵏ ⟺ (K/(k−1)!) tᵏ⁻¹e⁻ᵖᵗ',")
s = rep(s, "            'Invert each term: K/(s+p)² ⟷ K·t·e⁻ᵖᵗ.',",
        "            'Invert each term: K/(s+p)² ⟷ K·t·e⁻ᵖᵗ, where the pole is at s = −p (p = 1 for the repeated pole at s = −1, p = 3 for s = −3).',")
s = rep(s, "        keyPoint: 'A pole repeated N times needs N terms; (s+p)² gives the t·e⁻ᵖᵗ term.',",
        "        keyPoint: 'A pole at s = −p repeated N times needs N terms; K/(s+p)² ⟷ K·t·e⁻ᵖᵗu(t).',")
s = rep(s, "        pairLabel: 'transform pair',",
        "        pairLabel: 'transform pair',\n"
        "        pairNote: 'k = the power on this term; the pole is at s = −p: p = 1 for s = −1, p = 3 for s = −3',")
s = rep(s, """                React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, color: C_FT, fontWeight: 600, lineHeight: 1.45 } }, EX.pair)) }),""",
        """                React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, color: C_FT, fontWeight: 600, lineHeight: 1.45 } }, EX.pair),
                React.createElement("div", { "data-pole-note": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK, lineHeight: 1.3 } }, ui.pairNote)) }),""")
# tape sub-labels: all by factor (PPR-AT-029-1)
s = rep(s, "        { k: 'A', val: '2', pole: 'pole 0', deriv: false },", "        { k: 'A', val: '2', pole: 's', deriv: false },")
s = rep(s, "        { k: 'D', val: '2.25', pole: 'pole −3', deriv: false },", "        { k: 'D', val: '2.25', pole: '(s+3)', deriv: false },")
# the pair step: pole note on the focus line and the caption (screen only; l12 is not changed)
s = rep(s, "        case 'pair1': return React.createElement(\"span\", null, 'K/(s+p)\u2002⟺\u2002K·e⁻ᵖᵗ');",  # \u2002 = en spaces as in v1.2.1
        "        case 'pair1': return React.createElement(\"span\", null, 'K/(s+p)\u2002⟺\u2002K·e⁻ᵖᵗ', React.createElement(\"span\", { \"data-pole-note\": \"1\", style: { fontFamily: HEAD, fontSize: SMALL_FS, color: INK, marginLeft: 16 } }, 'pole at s = −p'));")
s = rep(s, "cap: 'STEP 3\u2003simple terms: K/(s+p) ⟺ K·e⁻ᵖᵗ' },", "cap: 'STEP 3\u2003simple terms: K/(s+p) ⟺ K·e⁻ᵖᵗ, pole at s = −p (p = 3 for s = −3)' },")  # \u2003 = em space after STEP n

# ═══ PPR-AT-029-2: the general rule shown once, on the derivative beats (here N = 2, M = 1) ═══
s = rep(s, """        if (i > IX['C-cover'] && i <= IX['C-val'])
            add('surv',""",
        """        if (i >= IX['C-cover'] && i <= IX['C-val'])
            rows.push({ key: 'rule', node: React.createElement("span", null, EX.ruleGeneral), color: C_D, size: 15, wrap: true });
        if (i > IX['C-cover'] && i <= IX['C-val'])
            add('surv',""")
s = rep(s, "    derivVal: '−3.25',",
        "    derivVal: '−3.25',\n"
        "    // shown on the derivative beats (PPR-AT-029-2): a pole at s = −p repeated N times; M = 0 … N−1\n"
        "    ruleGeneral: 'general rule: the coefficient over (s+p)ᴺ⁻ᴹ is (1/M!)·dᴹ/dsᴹ[(s+p)ᴺF(s)] |s=−p — here N = 2, M = 1 gives C',")

# ═══ PPR-AT-029-4: the catch names its mechanism ═══
s = rep(s, """        case 'catch': return React.createElement("span", { style: { color: C_D } },
            React.createElement(KUnk, { k: "C" }),
            '/(s+1): cover-up blows up at s = −1');""",
        """        case 'catch': return React.createElement("span", { style: { color: C_D } },
            '×(s+1) leaves ',
            React.createElement(KUnk, { k: "B" }),
            '/(s+1): ∞ at s = −1',
            React.createElement("br", null),
            '×(s+1)² isolates ',
            React.createElement(KUnk, { k: "B" }),
            ', not ',
            React.createElement(KUnk, { k: "C" }));""")
s = rep(s, "cap: 'THE CATCH: C cannot come from cover-up — it blows up at s = −1' },",
        "cap: 'THE CATCH: ×(s+1) alone leaves B/(s+1), infinite at s = −1; ×(s+1)² isolates B, not C' },")
s = rep(s, "            add('catch', React.createElement(Eq, { text: 'C: cover-up fails at s = −1 → differentiate first' }), C_D);",
        "            add('catch', React.createElement(Eq, { text: 'C: ×(s+1) leaves B/(s+1), ∞ at s = −1 → differentiate' }), C_D);")
s = rep(s, "            'cover-up fails on the lower power — it blows up',",
        "            'covering (s+1) once leaves B/(s+1), which blows up at s = −1',")

# ═══ PPR-AT-029-6: methods named without the coefficient letters ═══
s = rep(s, "        methodBtn: ['A · residue', 'B · algebra'],\n        methodLong: ['METHOD A · RESIDUE + DERIVATIVE', 'METHOD B · ALGEBRA (MATRIX)'],",
        "        methodBtn: ['residue', 'algebra'],\n        methodLong: ['METHOD 1 · RESIDUE + DERIVATIVE', 'METHOD 2 · ALGEBRA (MATRIX)'],")
s = rep(s, "    rail: ['STEP 1 · the form', 'STEP 2·A · residue + d/ds', 'STEP 2·B · algebra + matrix', 'STEP 3 · invert'],",
        "    rail: ['STEP 1 · the form', 'STEP 2 · method 1 · residue + d/ds', 'STEP 2 · method 2 · algebra + matrix', 'STEP 3 · invert'],")
s = rep(s, "whiteSpace: 'nowrap' } }, 'A: one derivative · B: a larger matrix')),",
        "whiteSpace: 'nowrap' } }, 'residue: d/ds · algebra: a 4×4 matrix')),")

# ═══ PPR-AT-029-7: title-card F(s) with the denominator in brackets ═══
s = rep(s, "        sub: 'F(s) = (s³+2s+6) / s(s+1)²(s+3)',", "        sub: 'F(s) = (s³+2s+6) / [s(s+1)²(s+3)]',")

# ═══ PPR-AT-029-8: the through-line carries the scope ═══
s = rep(s, "    through: 't·e⁻ᵖᵗ — the repeated-pole fingerprint · the critically damped shape',",
        "    through: 't·e⁻ᵖᵗ — the repeated-pole fingerprint · the critically damped shape when the repeated pole is the circuit’s own (characteristic-equation) root',")
s = rep(s, "cap: 't·e⁻ᵖᵗ = repeated-pole fingerprint = the critically damped shape' },",
        "cap: 't·e⁻ᵖᵗ = repeated-pole fingerprint = the critically damped shape, when the pole is the circuit’s own root' },")
s = rep(s, "            'the same shape as a critically damped response',",
        "            'the critically damped shape, when the repeated pole is the circuit’s own root',")

# ═══ AT-029-5: series label ═══
s = rep(s, "        series: 'ECE 2003 · Inverse Laplace · 2 of 3',", "        series: 'ECE 2003 · Laplace & the s-Domain · Lecture 6',")
s = rep(s, "        kicker: 'PARTIAL FRACTIONS · REPEATED POLES',", "        kicker: 'ECE 2003 · LAPLACE · LECTURE 6',")

# ═══ AT-029-4, T158-1: "step n of 36"; the first ▶ before step 1 shows step 1 ═══
s = rep(s, "// ◀ ▶ one line at a time, the line counter, the Your-turn button and the note\nfunction KNav({ cur, total, goBeat, yt, note, width }) {",
        "// ◀ ▶ one step at a time, the step counter, the Your-turn button and the note; `before`: title-card time, before\n"
        "// step 1 — the counter reads step 0 and ▶ goes to step 1 (T158-1)\nfunction KNav({ cur, total, goBeat, yt, note, width, before }) {")
s = rep(s, """            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous line" }, '◀'),
            React.createElement("button", { type: "button", onClick: () => goBeat(Math.min(total - 1, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next line" }, '▶'),
            React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'line ' + (cur + 1) + ' of ' + total),""",
        """            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous step" }, '◀'),
            React.createElement("button", { type: "button", onClick: () => goBeat(before ? 0 : Math.min(total - 1, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next step" }, '▶'),
            React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'step ' + (before ? 0 : cur + 1) + ' of ' + total),""")
s = rep(s, "        React.createElement(KNav, { cur: clamp(bi, 0, LAST), total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 300 }),",
        "        React.createElement(KNav, { cur: clamp(bi, 0, LAST), total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 300, before: bi < 0 }),")
s = rep(s, "// BottomBand: method buttons, one-line-back / one-line-forward, and the through-line",
        "// BottomBand: method buttons, one-step-back / one-step-forward, and the through-line")

# ═══ AT-029-2, -3: Start card first; stepping moves the playhead into the beat ═══
s = rep(s, "const LINE_HOLD = 1.5; // s: pause after each clip before the next line replaces it (focus rule R6)",
        "const LINE_HOLD = 1.5; // s: pause after each clip before the next line replaces it (focus rule R6)\n"
        "const STEP_SETTLE = 0.4; // s: a step by hand puts the playhead this far into the beat (caption faded in; AT-029-3)")
s = rep(s, """    const { time, playing, setPlaying } = useTimeline();
    const TL = useTL();
    const yt = useYourTurn();
    const reduced = useReducedMotion();
    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives""",
        """    const { time, playing, setPlaying, setTime } = useTimeline();
    const TL = useTL();
    const yt = useYourTurn();
    const reduced = useReducedMotion();
    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives""")
s = rep(s, """    const goBeat = useCallback((i) => { setHand(i); yt.close(); if (playing)
        setPlaying(false); }, [playing]);""",
        """    // step by hand: pause, show beat i, and move the playhead into that beat (header, rail, title card, caption, clock)
    const goBeat = (i) => { setHand(i); yt.close(); if (playing)
        setPlaying(false); setTime(beatStart(TL, i) + STEP_SETTLE); };""")
s = rep(s, """    const sr = foundAt(shown);
    return (React.createElement(React.Fragment, null,
        React.createElement(TitleCard, { ui: ui }),""",
        """    const sr = foundAt(shown);
    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-029-2)
    return (React.createElement(React.Fragment, null,
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement("div", { "data-behind-card": "1", inert: cardOn ? '' : undefined, "aria-hidden": cardOn ? 'true' : undefined },
        React.createElement(TitleCard, { ui: ui }),""")
s = rep(s, """        React.createElement(ReplayPill, null),
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement(SrSummary, {""",
        """        React.createElement(ReplayPill, null),
        React.createElement(SrSummary, {""")
s = rep(s, """                (yt.open ? 'Your turn: F of s = (s + 3) over s (s+1) squared.' + (yt.shown ? ' Solution: f of t = ' + YT.say + '.' : '') : '') })));
}""",
        """                (yt.open ? 'Your turn: F of s = (s + 3) over s (s+1) squared.' + (yt.shown ? ' Solution: f of t = ' + YT.say + '.' : '') : '') }))));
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
