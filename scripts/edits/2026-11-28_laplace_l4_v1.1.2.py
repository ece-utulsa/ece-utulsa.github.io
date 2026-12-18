#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 4 · Factoring the Denominator v1.1.1 -> v1.1.2 (QUICK FIX, AT-027).

Purpose: reproduce PR "Laplace L4 v1.1.2 + L5 v1.2.2 — QUICK FIX AT-027/AT-028".
Briefing: Queue/2026-11-27_ClaudeCode_briefing_Laplace-L4-L5_QUICKFIX.md (STANDING GO 2026-11-15).
Fix list: 10 Tools/Animation_Triage/factoring-denominator/triage_factoring-denominator_2026-11-27.md items
1-3 and 5-12 (item 4, the PPR-AT-027-J1 "simple pole" gloss, is HELD for the principal's ruling), plus
Director decision PPR-AT-028-1 (L4 renames its pole slots so p is not used for a pole value) and T158-1.
Narration, the 11 clips, the timeline and the layout are not touched.
Usage (from the repo root): python3 -I scripts/edits/2026-11-28_laplace_l4_v1.1.2.py
The input is checked against its pre-edit SHA-256; every replacement is asserted to match the stated number of
times; the CSP script and style hashes are recomputed; v1.1.2 is written beside v1.1.1 (v1.1.1 is removed at
publish only).
"""
import base64, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'ece-2003', 'Factoring_the_Denominator_v1.1.1.html')
DST = os.path.join(ROOT, 'ece-2003', 'Factoring_the_Denominator_v1.1.2.html')
PRE_SHA = '3403261e2069c9a8ada2f77e62036cf850752aa3323f771f044b2de0b6246119'  # v1.1.1, PR #143 (live)


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.1.1 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp (header comment, meta, title, VERSION constant) ═══
s = rep(s, '  Lecture 4 · Factoring the Denominator (ECE 2003, Inverse Laplace before you start)\n  Version: v1.1.1\n  Released: 2026-11-22\n',
        '  Lecture 4 · Factoring the Denominator (ECE 2003, Laplace & the s-Domain, Lecture 4)\n  Version: v1.1.2\n  Released: 2026-11-28\n')
s = rep(s, '  Changelog: v1.1.1 —',
        '  Changelog: v1.1.2 — QUICK FIX AT-027 (briefing 2026-11-27 Laplace L4-L5): in Explore, b ≤ 0 or c ≤ 0 reads\n'
        '  "no passive RLC" in the LIVE MODEL and the rhyme panel, and α ≤ 0 is not called "decay" (PPR-AT-027-1); beside\n'
        '  "monic: a = 1", the formulas are for a = 1 and a ≠ 1 is divided out first (-2); the rhyme is scoped to the\n'
        '  circuit\'s characteristic polynomial, "two distinct real roots ↔ overdamped" (-3); the pole slots are s₁, s₂\n'
        '  (pole values), so p is not a pole value (PPR-AT-028-1, Director 2026-11-27); upcoming rail labels ≥ 4.5:1\n'
        '  (AT-027-1); the Start card is the first tab stop and the lecture behind it is inert (-2); stepping with ◀ ▶\n'
        '  or exploring moves the playhead into the beat, so the header shows, no title fragment remains and the caption\n'
        '  holds (-3); route links meet SC 2.5.8 at 125 % (-4); the counter reads "step n of 29", "Explore" while\n'
        '  exploring, and the first ▶ after Start and Pause shows step 1 (-5, T158-1); series label "ECE 2003 · Laplace &\n'
        '  the s-Domain · Lecture 4" (-6); zero terms are not written in Explore (-7); the end links show the lecture\n'
        '  names (-8); Lecture 5 links go to v1.2.2. Held: the "simple pole" gloss (PPR-AT-027-J1). Narration, clips,\n'
        '  timeline and layout unchanged.\n'
        '  Changelog: v1.1.1 —')
s = rep(s, '<meta name="version" content="v1.1.1">', '<meta name="version" content="v1.1.2">')
s = rep(s, '<title>Lecture 4 · Factoring the Denominator v1.1.1</title>', '<title>Lecture 4 · Factoring the Denominator v1.1.2</title>')
s = rep(s, '/* Lecture 4 · Factoring the Denominator v1.1.1 — application script', '/* Lecture 4 · Factoring the Denominator v1.1.2 — application script')
s = rep(s, "const VERSION = 'v1.1.1'; // set by the build script", "const VERSION = 'v1.1.2'; // set by the build script")

# ═══ AT-027-1: upcoming rail labels >= 4.5:1 ═══
s = rep(s, "const UPCOMING = '#858A94'; // rows not yet reached (>= 3:1)",
        "const UPCOMING = '#6B707A'; // rows not yet reached: 4.97:1 on CARD, 4.75:1 on BG (AT-027-1, >= 4.5:1)")

# ═══ series table: Lecture 4 and 5 point to the new versions ═══
s = rep(s, "    ['Factoring_the_Denominator_v1.1.1.html', 'Factoring the Denominator'],\n    ['Inverse_Laplace_Simple_Poles_v1.2.1.html', 'Inverse Laplace — Simple Poles'],",
        "    ['Factoring_the_Denominator_v1.1.2.html', 'Factoring the Denominator'],\n    ['Inverse_Laplace_Simple_Poles_v1.2.2.html', 'Inverse Laplace — Simple Poles'],")
s = rep(s, "{ kind: 'simple', head: 'Δ > 0', text: 'Inverse Laplace · Simple Poles', href: 'Inverse_Laplace_Simple_Poles_v1.2.1.html',",
        "{ kind: 'simple', head: 'Δ > 0', text: 'Inverse Laplace · Simple Poles', href: 'Inverse_Laplace_Simple_Poles_v1.2.2.html',")

# ═══ AT-027-8: end links show the lecture names (visible, under "← Lecture n" / "Lecture n →") ═══
s = rep(s, """    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, title: l.full, "aria-label": l.full, style: { fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap' } }, l.short) : null);""",
        """    // each link shows its lecture number and, under it, the lecture name (visible without hover; AT-027-8)
    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, "aria-label": l.full, style: { display: 'flex', flexDirection: 'column', alignItems: l.prev ? 'flex-start' : 'flex-end', fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap', lineHeight: 1.2 } }, l.short, React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, SERIES[l.k - 1][1])) : null);""")
s = rep(s, "    const entry = (k, prev) => ({ href: SERIES[k - 1][0], prev, short:", "    const entry = (k, prev) => ({ k, href: SERIES[k - 1][0], prev, short:")
s = rep(s, """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""",
        """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK, alignSelf: 'center' } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE, alignSelf: 'center' } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""")

# ═══ AT-027-5, T158-1: "step n of N"; "Explore" while exploring; the first ▶ before step 1 shows step 1 ═══
s = rep(s, """// ◀ ▶ one line at a time, the line counter, the Your-turn button and the note
function KNav({ cur, total, goBeat, yt, note, width }) {""",
        """// ◀ ▶ one step at a time, the step counter, the Your-turn button and the note.
// `before` is true before step 1 (title-card time): the counter reads step 0 and ▶ goes to step 1 (T158-1);
// `exploring` shows "Explore" instead of a step count (a quadratic set by hand is not a step).
function KNav({ cur, total, goBeat, yt, note, width, before, exploring }) {""")
s = rep(s, """            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous line" }, '◀'),
            React.createElement("button", { type: "button", onClick: () => goBeat(Math.min(total - 1, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next line" }, '▶'),
            React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'line ' + (cur + 1) + ' of ' + total),""",
        """            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous step" }, '◀'),
            React.createElement("button", { type: "button", onClick: () => goBeat(before ? 0 : Math.min(total - 1, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next step" }, '▶'),
            React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, exploring ? 'Explore' : 'step ' + (before ? 0 : cur + 1) + ' of ' + total),""")

# ═══ AT-027-7: zero terms are not written (s² + 4, s² + 3s, s²) ═══
s = rep(s, "const quadStr = (m) => 's² ' + sgn(m.b) + ' ' + nabs(m.b) + 's ' + sgn(m.c) + ' ' + nabs(m.c);",
        "// s² + bs + c with zero terms left out (AT-027-7): s² + 4, s² + 3s, s²\n"
        "const quadStr = (m) => 's²' + (Math.abs(m.b) < 0.005 ? '' : ' ' + sgn(m.b) + ' ' + nabs(m.b) + 's') + (Math.abs(m.c) < 0.005 ? '' : ' ' + sgn(m.c) + ' ' + nabs(m.c));")
s = rep(s, """        add('s1', React.createElement("span", null, '= (s² ' + sgn(s.b)""",
        """        add('s1', Math.abs(s.b) < 0.005 ? React.createElement("span", null, 'b = 0: already a perfect square plus a constant')
            : React.createElement("span", null, '= (s² ' + sgn(s.b)""")

# ═══ Director decision (PPR-AT-028-1, L4 side): the pole slots are s₁, s₂ (pole values), not p ═══
s = rep(s, "//   land   slot that lands on this beat ('Δ', 'p₁', 'p₂', 'p', 'α', 'β') or ''",
        "//   land   slot that lands on this beat ('Δ', 's₁', 's₂', 'α', 'β') or ''; s₁, s₂ are pole values (Lecture 5's p is −pole)")
s = rep(s, "{ id: 'p1a', line: 4, from: 0.76, ex: 1, kind: 'simple', land: 'p₁',", "{ id: 'p1a', line: 4, from: 0.76, ex: 1, kind: 'simple', land: 's₁',")
s = rep(s, "{ id: 'p1b', line: 4, from: 0.89, ex: 1, kind: 'simple', land: 'p₂',", "{ id: 'p1b', line: 4, from: 0.89, ex: 1, kind: 'simple', land: 's₂',")
s = rep(s, "{ id: 'p2', line: 6, from: 0.76, ex: 2, kind: 'rep', land: 'p',", "{ id: 'p2', line: 6, from: 0.76, ex: 2, kind: 'rep', land: 's₁',")
s = rep(s, "    [{ k: 'Δ', sub: 'discriminant', at: IX.d1c }, { k: 'p₁', sub: 'pole', at: IX.p1a }, { k: 'p₂', sub: 'pole', at: IX.p1b }],\n    [{ k: 'Δ', sub: 'discriminant', at: IX.d2b }, { k: 'p', sub: 'pole', at: IX.p2 }],",
        "    [{ k: 'Δ', sub: 'discriminant', at: IX.d1c }, { k: 's₁', sub: 'pole', at: IX.p1a }, { k: 's₂', sub: 'pole', at: IX.p1b }],\n    [{ k: 'Δ', sub: 'discriminant', at: IX.d2b }, { k: 's₁', sub: 'repeated pole', at: IX.p2 }],")
s = rep(s, "const slotVal = (s, k) => ({ 'Δ': nv(s.D), 'p₁': nv(s.r1), 'p₂': nv(s.r2), p: nv(s.r1), 'α': nv(s.alpha), 'β': nv(s.beta) }[k]);",
        "const slotVal = (s, k) => ({ 'Δ': nv(s.D), 's₁': nv(s.r1), 's₂': nv(s.r2), 'α': nv(s.alpha), 'β': nv(s.beta) }[k]);")
s = rep(s, "React.createElement(KValue, { k: 'p₁', text: nv(s.r1) })", "React.createElement(KValue, { k: 's₁', text: nv(s.r1) })")
s = rep(s, "React.createElement(KValue, { k: 'p₂', text: nv(s.r2) })", "React.createElement(KValue, { k: 's₂', text: nv(s.r2) })")
s = rep(s, 'React.createElement(KValue, { k: "p", text: nv(s.r1) })', "React.createElement(KValue, { k: 's₁', text: nv(s.r1) })")

# ═══ PPR-AT-027-1: α ≤ 0 is not called "decay" ═══
s = rep(s, "    const slots = live ? SLOTS[live.kind === 'simple' ? 1 : live.kind === 'rep' ? 2 : 3] : SLOTS[b.ex];",
        "    const slots0 = live ? SLOTS[live.kind === 'simple' ? 1 : live.kind === 'rep' ? 2 : 3] : SLOTS[b.ex];\n"
        "    // α ≤ 0 (b ≤ 0) is not a decay: the slot is labelled b/2 only (PPR-AT-027-1)\n"
        "    const slots = slots0.map((sl) => (sl.k === 'α' && s && s.alpha <= 0 ? Object.assign({}, sl, { sub: 'b/2' }) : sl));")

# ═══ PPR-AT-027-2: the formulas shown are for a = 1 ═══
s = rep(s, 'showMonic ? React.createElement("span", { "data-monic": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: MUTE } }, "monic: a = 1") : null));',
        'showMonic ? React.createElement("span", { "data-monic": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: MUTE, lineHeight: 1.25 } }, "monic: a = 1, as the formulas here assume; if a ≠ 1, divide D(s) by a first") : null));')
# D(s) and the quadratic never wrap; the monic note takes the rest of the row (two lines at most)
s = rep(s, """        React.createElement("span", { style: kMono(SMALL_FS, MUTE) }, "D(s) ="),
        React.createElement("span", { "data-ds": "1", style: kMono(SMALL_FS, C_FORM, 600) }, m ? quadStr(m) : 'a s² + b s + c'),""",
        """        React.createElement("span", { style: Object.assign(kMono(SMALL_FS, MUTE), { whiteSpace: 'nowrap', flexShrink: 0 }) }, "D(s) ="),
        React.createElement("span", { "data-ds": "1", style: Object.assign(kMono(SMALL_FS, C_FORM, 600), { whiteSpace: 'nowrap', flexShrink: 0 }) }, m ? quadStr(m) : 'a s² + b s + c'),""")

# ═══ PPR-AT-027-3: rhyme scoped; "two distinct real roots ↔ overdamped" ═══
s = rep(s, "{ id: 'rhyme', line: 10, from: 0, ex: 3, kind: '', route: true, rhyme: true, cap: 'real roots ↔ overdamped · repeated ↔ critical · complex ↔ underdamped' },",
        "{ id: 'rhyme', line: 10, from: 0, ex: 3, kind: '', route: true, rhyme: true, cap: 'when D(s) is the circuit’s characteristic polynomial: two distinct real roots ↔ overdamped · repeated ↔ critical · complex ↔ underdamped' },")
s = rep(s, "{ kind: 'simple', head: 'Δ > 0', text: 'Inverse Laplace · Simple Poles', href: 'Inverse_Laplace_Simple_Poles_v1.2.2.html', rhyme: 'overdamped' },",
        "{ kind: 'simple', head: 'Δ > 0', text: 'Inverse Laplace · Simple Poles', href: 'Inverse_Laplace_Simple_Poles_v1.2.2.html', rhyme: 'overdamped', roots: 'two distinct real roots' },")
s = rep(s, "rhyme: 'critically damped' },", "rhyme: 'critically damped', roots: 'repeated', short: 'critical' },")
s = rep(s, "rhyme: 'underdamped' },", "rhyme: 'underdamped', roots: 'complex' },")
s = rep(s, "        rhymeHead: 'RHYMES WITH THE CIRCUIT',",
        "        rhymeHead: 'RHYMES WITH THE CIRCUIT',\n"
        "        rhymeScope: 'when D(s) is the circuit’s characteristic polynomial:',\n"
        "        noPassive: 'no passive RLC (b ≤ 0 or c ≤ 0)',")
s = rep(s, """            showRhyme ? (React.createElement("div", { "data-rhyme": "1", style: { display: 'flex', gap: 14, flexWrap: 'wrap' } }, ui.routes.map((r) => (React.createElement("span", { key: r.kind, style: { fontFamily: MONO, fontSize: FS_MIN, color: KCOL[r.kind], fontWeight: live && live.kind === r.kind ? 600 : 400,
                    textDecoration: live && live.kind === r.kind ? 'underline' : 'none' } }, r.rhyme))))) : null)));""",
        """            showRhyme && passive ? React.createElement("div", { "data-rhyme-scope": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK } }, ui.rhymeScope) : null,
            showRhyme && !passive ? React.createElement("div", { "data-no-passive": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, fontWeight: 600, color: INK } }, ui.noPassive) : null,
            showRhyme ? (React.createElement("div", { "data-rhyme": "1", style: { display: 'flex', columnGap: 14, rowGap: 0, flexWrap: 'wrap' } }, ui.routes.map((r) => (React.createElement("span", { key: r.kind, style: { fontFamily: MONO, fontSize: FS_MIN, color: KCOL[r.kind], fontWeight: mark(r) ? 600 : 400,
                    textDecoration: mark(r) ? 'underline' : 'none', whiteSpace: 'nowrap' } }, r.roots + ' ↔ ' + (r.short || r.rhyme)))))) : null)));""")
s = rep(s, """    const showRoute = !!live || !!b.route, showRhyme = !!live || !!b.rhyme;""",
        """    const showRoute = !!live || !!b.route, showRhyme = !!live || !!b.rhyme;
    // a passive RLC needs b > 0 and c > 0; otherwise no damping case is marked (PPR-AT-027-1)
    const passive = !live || isPassive(live), mark = (r) => !!live && passive && live.kind === r.kind;""")
s = rep(s, "// number to 2 decimals (integers shown whole), with a true minus sign",
        "// true when s² + bs + c can be a passive RLC characteristic polynomial: b = R/L > 0 and c = 1/(LC) > 0 (PPR-AT-027-1)\n"
        "const isPassive = (m) => m.b > 0 && m.c > 0;\n"
        "// number to 2 decimals (integers shown whole), with a true minus sign")
s = rep(s, "                stat('RLC', ui.routes.find((r) => r.kind === s.kind).rhyme, KCOL[s.kind]),",
        "                isPassive(s) ? stat('RLC', ui.routes.find((r) => r.kind === s.kind).rhyme, KCOL[s.kind]) : stat('passive RLC', 'none', INK),")

# ═══ AT-027-6: series label ═══
s = rep(s, "        series: 'ECE 2003 · Inverse Laplace · before you start',", "        series: 'ECE 2003 · Laplace & the s-Domain · Lecture 4',")
s = rep(s, "        kicker: 'LAPLACE · BEFORE YOU START',", "        kicker: 'ECE 2003 · LAPLACE · LECTURE 4',")

# ═══ AT-027-4: route links are 24 px targets at 125 % (28 px on the 1280 px stage) ═══
s = rep(s, """                    React.createElement("a", { href: r.href, style: { fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: KCOL[r.kind] } }, r.text)));""",
        """                    React.createElement("a", { href: r.href, style: { display: 'inline-block', lineHeight: LINK_H + 'px', fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: KCOL[r.kind] } }, r.text)));""")
s = rep(s, "const NUMBERS_H = 112; // px: height of the numbers panel",
        "const NUMBERS_H = 112; // px: height of the numbers panel\n"
        "const LINK_H = 26; // px on the stage: a route link's line box; rows 31 px apart = 26.4 CSS px at 1366×768 / 125 %, so 24 px circles do not meet (SC 2.5.8)\n"
        "const STEP_SETTLE = 0.4; // s: a step by hand puts the playhead this far into the beat (caption faded in; AT-027-3)")
s = rep(s, "        React.createElement(\"div\", { style: { borderTop: `1px solid ${showRoute ? LINE : 'transparent'}`, paddingTop: 6, display: 'flex', flexDirection: 'column', gap: 3, minHeight: 100 } },",
        "        React.createElement(\"div\", { style: { borderTop: `1px solid ${showRoute ? LINE : 'transparent'}`, paddingTop: 6, display: 'flex', flexDirection: 'column', gap: 0, minHeight: 100 } },")

# ═══ AT-027-2, -3, -5: Start card first; stepping / exploring moves the playhead into the beat ═══
s = rep(s, """    const { time, playing, setPlaying } = useTimeline();
    const TL = useTL();
    const yt = useYourTurn();
    const reduced = useReducedMotion();
    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives
    const [liveQuad, setLiveQuad] = useState(null); // quadratic set by hand; null while a beat is shown""",
        """    const { time, playing, setPlaying, setTime } = useTimeline();
    const TL = useTL();
    const yt = useYourTurn();
    const reduced = useReducedMotion();
    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives
    const [liveQuad, setLiveQuad] = useState(null); // quadratic set by hand; null while a beat is shown""")
s = rep(s, """    const goBeat = (i) => { takeOver(); setLiveQuad(null); setHand(i); };
    const setQuad = (q) => { takeOver(); setHand(clamp(shown, IX.disc, LAST)); setLiveQuad(q); };""",
        """    // step by hand: pause, show beat i, and move the playhead into that beat (header, title card, caption, readout)
    const goBeat = (i) => { takeOver(); setLiveQuad(null); setTime(beatStart(TL, i) + STEP_SETTLE); setHand(i); };
    // explore: the beat behind the live quadratic; the playhead moves forward to it only if it is still before it
    const setQuad = (q) => { takeOver(); const i = clamp(shown, IX.disc, LAST); if (time < beatStart(TL, i) + STEP_SETTLE)
        setTime(beatStart(TL, i) + STEP_SETTLE); setHand(i); setLiveQuad(q); };""")
s = rep(s, "        React.createElement(KNav, { cur: clamp(bi, 0, LAST), total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 290 }),",
        "        React.createElement(KNav, { cur: clamp(bi, 0, LAST), total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 290, before: bi < 0, exploring: !!live }),")
s = rep(s, """    const s = live || EXAMPLES[b.ex];
    return (React.createElement(React.Fragment, null,
        React.createElement(TitleCard, { ui: ui }),""",
        """    const s = live || EXAMPLES[b.ex];
    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-027-2)
    return (React.createElement(React.Fragment, null,
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement("div", { "data-behind-card": "1", inert: cardOn ? '' : undefined, "aria-hidden": cardOn ? 'true' : undefined },
        React.createElement(TitleCard, { ui: ui }),""")
s = rep(s, """        React.createElement(ReplayPill, null),
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement(SrSummary, { text: ui.srSummary + (live ? 'Denominator '""",
        """        React.createElement(ReplayPill, null),
        React.createElement(SrSummary, { text: ui.srSummary + (live ? 'Denominator '""")
s = rep(s, """                    (yt.shown ? ' Solution: ' + YT.map((q) => q.tag + ' ' + q.disc + ', ' + q.result).join('; ') + '.' : '') : '') })));
}""",
        """                    (yt.shown ? ' Solution: ' + YT.map((q) => q.tag + ' ' + q.disc + ', ' + q.result).join('; ') + '.' : '') : '') }))));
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
