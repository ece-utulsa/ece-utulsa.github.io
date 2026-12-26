#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 5 · Inverse Laplace — Simple Poles v1.2.1 -> v1.2.2 (QUICK FIX, AT-028).

Purpose: reproduce PR "Laplace L4 v1.1.2 + L5 v1.2.2 — QUICK FIX AT-027/AT-028".
Briefing: Queue/2026-11-27_ClaudeCode_briefing_Laplace-L4-L5_QUICKFIX.md (STANDING GO 2026-11-15).
Fix list: 10 Tools/Animation_Triage/inverse-simple-poles/triage_inverse-simple-poles_2026-11-27.md items
1-6 and 8-13 (item 7, the PPR-AT-027-J1 "simple pole" gloss, is HELD for the principal's ruling); Director
decisions 2026-11-27 (PPR-AT-028-1: this page states the pole of K/(s+p) is at s = −p; AT-028 D5: the
authoring note is removed); T158-1. Narration, the 14 clips, the timeline and the layout are not touched.
Usage (from the repo root): python3 -I scripts/edits/2026-11-28_laplace_l5_v1.2.2.py
The input is checked against its pre-edit SHA-256; every replacement is asserted to match the stated number of
times; the CSP script and style hashes are recomputed; v1.2.2 is written beside v1.2.1 (v1.2.1 is removed at
publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Simple_Poles_v1.2.1.html')
DST = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Simple_Poles_v1.2.2.html')
PRE_SHA = 'd03ab576eb5d522f014f191298e0f8c92f4660b31f83952b827a30c04f4729d2'  # v1.2.1, PR #143 (live)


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

# ═══ version stamp (header comment, meta, title, VERSION constant) ═══
s = rep(s, '  Lecture 5 · Inverse Laplace — Simple Poles (ECE 2003, Inverse Laplace 1 of 3)\n  Version: v1.2.1\n  Released: 2026-11-22\n',
        '  Lecture 5 · Inverse Laplace — Simple Poles (ECE 2003, Laplace & the s-Domain, Lecture 5)\n  Version: v1.2.2\n  Released: 2026-11-28\n')
s = rep(s, '  Changelog: v1.2.1 —',
        '  Changelog: v1.2.2 — QUICK FIX AT-028 (briefing 2026-11-27 Laplace L4-L5): the pole of K/(s+p) is at s = −p,\n'
        '  stated on the key point, card, rail footer, stamp and the pair step (PPR-AT-028-1); the pair reads\n'
        '  K·e⁻ᵖᵗu(t) once, on the key point (-2); the cover-up line reads A = (s+1)·F(s) |s=−1 (-3); the methods are\n'
        '  "residue" and "algebra", Method 1 and 2, without the letters A and B (-4); the title-card F(s) has its\n'
        '  denominator in brackets (-5); the line-9 note states content only (-6); upcoming rail labels ≥ 4.5:1\n'
        '  (AT-028-1); the Start card is the first tab stop and the lecture behind it is inert (-2); stepping with ◀ ▶\n'
        '  moves the playhead into the beat, so header, rail and caption show and no title fragment remains (-3); the\n'
        '  counter reads "step n of 27" and the first ▶ after Start and Pause shows step 1 (-4, T158-1); series label\n'
        '  "ECE 2003 · Laplace & the s-Domain · Lecture 5" (-5); the end links show the lecture names (-6); Lecture 4\n'
        '  links go to v1.1.2. Held: the "simple pole" gloss (PPR-AT-027-J1). Narration, clips, timeline and layout\n'
        '  unchanged.\n'
        '  Changelog: v1.2.1 —')
s = rep(s, '<meta name="version" content="v1.2.1">', '<meta name="version" content="v1.2.2">')
s = rep(s, '<title>Lecture 5 · Inverse Laplace — Simple Poles v1.2.1</title>', '<title>Lecture 5 · Inverse Laplace — Simple Poles v1.2.2</title>')
s = rep(s, '/* Lecture 5 · Inverse Laplace — Simple Poles v1.2.1 — application script', '/* Lecture 5 · Inverse Laplace — Simple Poles v1.2.2 — application script')
s = rep(s, "const VERSION = 'v1.2.1'; // set by the build script", "const VERSION = 'v1.2.2'; // set by the build script")

# ═══ AT-028-1: upcoming rail labels >= 4.5:1 ═══
s = rep(s, "const UPCOMING = '#858A94'; // rows not yet reached (>= 3:1)",
        "const UPCOMING = '#6B707A'; // rows not yet reached: 4.97:1 on CARD, 4.75:1 on BG (AT-028-1, >= 4.5:1)")

# ═══ series table: Lecture 4 and 5 point to the new versions ═══
s = rep(s, "    ['Factoring_the_Denominator_v1.1.1.html', 'Factoring the Denominator'],\n    ['Inverse_Laplace_Simple_Poles_v1.2.1.html', 'Inverse Laplace — Simple Poles'],",
        "    ['Factoring_the_Denominator_v1.1.2.html', 'Factoring the Denominator'],\n    ['Inverse_Laplace_Simple_Poles_v1.2.2.html', 'Inverse Laplace — Simple Poles'],")

# ═══ AT-028-6: end links show the lecture names (visible, under "← Lecture n" / "Lecture n →") ═══
s = rep(s, """    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, title: l.full, "aria-label": l.full, style: { fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap' } }, l.short) : null);""",
        """    // each link shows its lecture number and, under it, the lecture name (visible without hover; AT-028-6)
    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, "aria-label": l.full, style: { display: 'flex', flexDirection: 'column', alignItems: l.prev ? 'flex-start' : 'flex-end', fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap', lineHeight: 1.2 } }, l.short, React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, SERIES[l.k - 1][1])) : null);""")
s = rep(s, "    const entry = (k, prev) => ({ href: SERIES[k - 1][0], prev, short:", "    const entry = (k, prev) => ({ k, href: SERIES[k - 1][0], prev, short:")
s = rep(s, """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""",
        """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK, alignSelf: 'center' } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE, alignSelf: 'center' } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""")

# ═══ PPR-AT-028-1, -2: the pole is at s = −p; the pair once with u(t) ═══
s = rep(s, "            'Invert each term: K/(s+p) ⟷ K·e⁻ᵖᵗ.',", "            'Invert each term: K/(s+p) ⟷ K·e⁻ᵖᵗ, where the pole is at s = −p.',")
s = rep(s, "        keyPoint: 'Each distinct real pole gives K/(s+p) ⟷ K·e⁻ᵖᵗ. F(s) must be proper.',",
        "        keyPoint: 'Each distinct real pole, at s = −p, gives K/(s+p) ⟷ K·e⁻ᵖᵗu(t). F(s) must be proper.',")
s = rep(s, "        pairLabel: 'transform pair',",
        "        pairLabel: 'transform pair',\n        poleNote: 'the pole is at s = −p: p = 1, 2, 3 for the poles −1, −2, −3',")
s = rep(s, """                React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, color: C_FT, fontWeight: 600 } }, EX.pair)) }),""",
        """                React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, color: C_FT, fontWeight: 600 } }, EX.pair),
                React.createElement("div", { "data-pole-note": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK, lineHeight: 1.3 } }, ui.poleNote)) }),""")
s = rep(s, "'F(s) = Σ Kᵢ/(s+pᵢ)", "'F(s) = Σ Kᵢ/(s+pᵢ), poles at s = −pᵢ")
s = rep(s, "'STEP 3\u2003K/(s+p) ⟺ K·e⁻ᵖᵗ'", "'STEP 3\u2003K/(s+p) ⟺ K·e⁻ᵖᵗ — the pole is at s = −p (p = 1, 2, 3 here)'", 2)  # \u2003 = the em space the page uses after STEP n
s = rep(s, "        case 'pair': return React.createElement(\"span\", null, 'K/(s+p)\u2002⟺\u2002K·e⁻ᵖᵗ');",  # \u2002 = en spaces as in v1.2.1
        "        case 'pair': return React.createElement(\"span\", null, 'K/(s+p)\u2002⟺\u2002K·e⁻ᵖᵗ', React.createElement(\"span\", { \"data-pole-note\": \"1\", style: { fontFamily: HEAD, fontSize: SMALL_FS, color: INK, marginLeft: 16 } }, 'pole at s = −p'));")

# ═══ PPR-AT-028-3: the cover-up line carries the evaluation from the start ═══
s = rep(s, """            React.createElement("span", { "data-unk": "1", style: { color: AMBER, fontWeight: 600 } }, "A"),
            ' = (s+1)·F(s)');""",
        """            React.createElement("span", { "data-unk": "1", style: { color: AMBER, fontWeight: 600 } }, "A"),
            ' = (s+1)·F(s) |s=−1');""")

# ═══ PPR-AT-028-4: methods named without the coefficient letters ═══
s = rep(s, "        methodBtn: ['A · residue', 'B · algebra'],\n        methodLong: ['METHOD A · RESIDUE (COVER-UP)', 'METHOD B · ALGEBRA (EQUATE POWERS)'],",
        "        methodBtn: ['residue', 'algebra'],\n        methodLong: ['METHOD 1 · RESIDUE (COVER-UP)', 'METHOD 2 · ALGEBRA (EQUATE POWERS)'],")
s = rep(s, "    rail: ['STEP 1 · the form', 'STEP 2·A · residue', 'STEP 2·B · algebra', 'STEP 3 · invert'],",
        "    rail: ['STEP 1 · the form', 'STEP 2 · method 1 · residue', 'STEP 2 · method 2 · algebra', 'STEP 3 · invert'],")

# ═══ PPR-AT-028-5: title-card F(s) with the denominator in brackets ═══
s = rep(s, "        sub: 'F(s) = 10s / (s+1)(s+2)(s+3)',", "        sub: 'F(s) = 10s / ((s+1)(s+2)(s+3))',")

# ═══ PPR-AT-028-6 (D5): the line-9 note states content only ═══
s = rep(s, "            'three equations, one matrix — Doug’s deck format',", "            'three equations, one matrix',")

# ═══ AT-028-5: series label ═══
s = rep(s, "        series: 'ECE 2003 · Inverse Laplace · 1 of 3',", "        series: 'ECE 2003 · Laplace & the s-Domain · Lecture 5',")
s = rep(s, "        kicker: 'PARTIAL FRACTIONS · SIMPLE POLES',", "        kicker: 'ECE 2003 · LAPLACE · LECTURE 5',")

# ═══ AT-028-4, T158-1: "step n of 27"; the first ▶ before step 1 shows step 1 ═══
s = rep(s, """    const cur = clamp(bi, 0, IX.ft); // the Your-turn line is not a derivation line""",
        """    const cur = clamp(bi, 0, IX.ft); // the Your-turn line is not a derivation line
    const before = bi < 0; // title-card time, before step 1: the counter reads step 0 and ▶ goes to step 1 (T158-1)""")
s = rep(s, """                React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous line" }, '◀'),
                React.createElement("button", { type: "button", onClick: () => goBeat(Math.min(IX.ft, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next line" }, '▶'),
                React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'line ' + (cur + 1) + ' of ' + (IX.ft + 1)),""",
        """                React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous step" }, '◀'),
                React.createElement("button", { type: "button", onClick: () => goBeat(before ? 0 : Math.min(IX.ft, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next step" }, '▶'),
                React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'step ' + (before ? 0 : cur + 1) + ' of ' + (IX.ft + 1)),""")
s = rep(s, "// BottomBand: method toggle, one-line-back / one-line-forward, and the method stamp",
        "// BottomBand: method toggle, one-step-back / one-step-forward, and the method stamp")

# ═══ AT-028-2, -3: Start card first; stepping moves the playhead into the beat ═══
s = rep(s, "const LINE_HOLD = 1.5; // s: pause after each clip before the next line replaces it (focus rule R6)",
        "const LINE_HOLD = 1.5; // s: pause after each clip before the next line replaces it (focus rule R6)\n"
        "const STEP_SETTLE = 0.4; // s: a step by hand puts the playhead this far into the beat (caption faded in; AT-028-3)")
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
        """    // step by hand: pause, show beat i, and move the playhead into that beat (header, rail, title card, caption, readout)
    const goBeat = (i) => { setHand(i); yt.close(); if (playing)
        setPlaying(false); setTime(beatStart(TL, i) + STEP_SETTLE); };""")
s = rep(s, """    const sr = foundAt(shown);
    return (React.createElement(React.Fragment, null,
        React.createElement(TitleCard, { ui: ui }),""",
        """    const sr = foundAt(shown);
    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-028-2)
    return (React.createElement(React.Fragment, null,
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement("div", { "data-behind-card": "1", inert: cardOn ? '' : undefined, "aria-hidden": cardOn ? 'true' : undefined },
        React.createElement(TitleCard, { ui: ui }),""")
s = rep(s, """        React.createElement(ReplayPill, null),
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement(SrSummary, { text: ui.srSummary + 'F of s""",
        """        React.createElement(ReplayPill, null),
        React.createElement(SrSummary, { text: ui.srSummary + 'F of s""")
s = rep(s, """                (yt.open ? 'Your turn: F of s = (2 s + 8) over (s+1)(s+3).' + (yt.shown ? ' Solution: f of t = ' + YT.say + '.' : '') : '') })));
}""",
        """                (yt.open ? 'Your turn: F of s = (2 s + 8) over (s+1)(s+3).' + (yt.shown ? ' Solution: f of t = ' + YT.say + '.' : '') : '') }))));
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
