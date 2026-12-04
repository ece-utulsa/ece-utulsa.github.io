#!/usr/bin/env python3
"""Exact-replacement edit for Lecture 7 · Inverse Laplace — Complex Poles v1.2.1 -> v1.3.0 (REWORK, AT-030).

Purpose: reproduce PR "Laplace L7 Complex Poles v1.3.0 — AT-030 rework".
Briefing: Queue/2026-11-28_ClaudeCode_briefing_Laplace-L7-ComplexPoles_v1.3.0.md (STANDING GO 2026-11-28).
Rulings: Queue/2026-11-28_Director_ruling_AT-030_flag-and-rerender.md (Doug 15:31: AT-030-1 = flag the model limit,
not clamp; PPR-AT-030-J1 = B, re-render l13 without "always").
Work list: Queue/2026-11-28_Triage_handoff_AT-029_AT-030.md, the AT-030 conditional list items 1-10 with item 4
replaced by the J1 = B re-render; PPR_AT-030_2026-11-28.md and triage_inverse-complex-poles_2026-11-28.md for detail.
Usage (from the repo root): python3 -I scripts/edits/2026-11-28_laplace_l7_v1.3.0.py
The input is checked against its pre-edit SHA-256; every replacement is asserted to match the stated number of
times; clip pfe3_line13.mp3 is replaced by the re-rendered clip committed beside this script (edge-tts
en-GB-SoniaNeural, rate -4 %, the series settings); the other 14 clips are kept byte for byte; the CSP script and
style hashes are recomputed; v1.3.0 is written beside v1.2.1 (v1.2.1 is removed at publish only).
"""
import base64, hashlib, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Complex_Poles_v1.2.1.html')
DST = os.path.join(ROOT, 'ece-2003', 'Inverse_Laplace_Complex_Poles_v1.3.0.html')
CLIP13 = os.path.join(HERE, '2026-11-28_laplace_l7_v1.3.0_pfe3_line13.mp3')
PRE_SHA = 'e1a7a48ccd8392ca47d5471f7dbfb4f6b6d97424d578a50c13a7cd6386bd1a8a'  # v1.2.1, PR #143 (live)
CLIP13_SHA = None  # filled in below from the committed clip and printed for the handoff


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:90], n)
    return s.replace(old, new)


def csp_hash(body):
    """CSP sha256 source for an inline element body."""
    return "'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'"


raw = open(SRC, 'rb').read()
assert hashlib.sha256(raw).hexdigest() == PRE_SHA, 'v1.2.1 is not the build the briefing names'
s = raw.decode('utf-8')

# ═══ version stamp (header comment, meta, title, banner, VERSION constant; badge and card read VERSION) ═══
s = rep(s, '  Lecture 7 · Inverse Laplace — Complex Poles (ECE 2003, Inverse Laplace 3 of 3)\n  Version: v1.2.1\n  Released: 2026-11-22\n',
        '  Lecture 7 · Inverse Laplace — Complex Poles (ECE 2003, Laplace & the s-Domain, Lecture 7)\n  Version: v1.3.0\n  Released: 2026-11-28\n')
s = rep(s, '  Changelog: v1.2.1 —',
        '  Changelog: v1.3.0 — REWORK AT-030 (briefing 2026-11-28; rulings Doug 2026-11-28 15:31). Explore at b = c + 1\n'
        '  (1 − b + c = 0, the determinant of the 3×3 system): the page states the model limit — the quadratic has a root at\n'
        '  s = −1, so F(s) has a repeated pole, see Lecture 6 — and shows no A, B, C, no expansion, no α, β, A₁, B₁ (AT-030-1);\n'
        '  the screen-reader summary names only quantities defined in the state (AT-030-2); Δ > 0 and Δ = 0 are told apart\n'
        '  and point to Lectures 5 and 6 by name (PPR-AT-030-2, -8); narration line 13 re-rendered without "always" and the\n'
        '  scope (α > 0 decays; α = 0 is a steady sinusoid) on the card, caption, note and through-line (PPR-AT-030-3, J1 = B);\n'
        '  cover-up still gives A (-4); the pair is stated at s = −α ± jβ (-5); exponents raised, zero terms omitted, unit\n'
        '  coefficients dropped, two decimals from unrounded values (-6, AT-030-3); A₁ = B stated (-7); u(t) note (-9);\n'
        '  bracketed title-card denominator (-10); upcoming rail labels ≥ 4.5:1 (AT-030-4); Start card first, lecture inert\n'
        '  beneath it (-5); stepping moves the playhead into the beat (header, rail, caption; readout follows) and the counter\n'
        '  reads "step n of 33" (-6, -9); Explore term rows never cut (-7); sliders ≥ 24 px at 125 % zoom (-8); series label\n'
        '  (-10); end links name the lectures (-11). Clips 1-12 and 14-15 unchanged.\n'
        '  Changelog: v1.2.1 —')
s = rep(s, '<meta name="version" content="v1.2.1">', '<meta name="version" content="v1.3.0">')
s = rep(s, '<title>Lecture 7 · Inverse Laplace — Complex Poles v1.2.1</title>', '<title>Lecture 7 · Inverse Laplace — Complex Poles v1.3.0</title>')
s = rep(s, '/* Lecture 7 · Inverse Laplace — Complex Poles v1.2.1 — application script', '/* Lecture 7 · Inverse Laplace — Complex Poles v1.3.0 — application script')
s = rep(s, "const VERSION = 'v1.2.1'; // set by the build script", "const VERSION = 'v1.3.0'; // set by the build script")

# ═══ PPR-AT-030-3 (J1 = B): clip l13 re-rendered; text, fallback duration ═══
m = re.search(r'(<script type="application/json" id="clip-data">)(.*?)(</script>)', s, re.S)
clips = json.loads(m.group(2))
assert list(clips) == ['pfe3_line%d.mp3' % i for i in range(1, 16)]
new13 = open(CLIP13, 'rb').read()
CLIP13_SHA = hashlib.sha256(new13).hexdigest()
old13 = base64.b64decode(clips['pfe3_line13.mp3'].split(',', 1)[1])
assert hashlib.sha256(old13).hexdigest().startswith('652d2ae864c1')
# rebuild the JSON with only the l13 value changed (same key order, same separators as v1.2.1)
old_val = json.dumps(clips['pfe3_line13.mp3'])
new_val = json.dumps('data:audio/mpeg;base64,' + base64.b64encode(new13).decode())
body = rep(m.group(2), old_val, new_val)
s = s[:m.start(2)] + body + s[m.end(2):]
L13_DUR = 9.168  # s, ffprobe of the re-rendered clip
s = rep(s, "durs: [17.784, 13.152, 12.024, 7.488, 8.64, 11.784, 12.504, 9.096, 11.688, 11.04, 10.848, 9.696, 13.008, 11.52, 15.504],",
        "durs: [17.784, 13.152, 12.024, 7.488, 8.64, 11.784, 12.504, 9.096, 11.688, 11.04, 10.848, 9.696, %s, 11.52, 15.504]," % L13_DUR)
s = rep(s, "        'A complex pair always gives a decaying sinusoid: e-to-the-minus-alpha-t times cosine and sine of beta t. Alpha sets how fast it decays, beta how fast it rings — the underdamped response, in the s-domain.',",
        "        'When alpha is positive, as it is for the poles of any passive circuit, a complex pair gives a decaying sinusoid: the underdamped response.',")
s = rep(s, "        'e⁻ᵅᵗ(cos βt, sin βt) — underdamped: α decays, β rings',",
        "        'α > 0, as for the poles of any passive circuit: e⁻ᵅᵗ(cos βt, sin βt) decays — the underdamped response · α = 0: a steady sinusoid',")
s = rep(s, r"""cap: 'e\u207b\u1d45\u1d57(cos \u03b2t, sin \u03b2t) \u2014 underdamped: \u03b1 decays, \u03b2 rings' },""",
        r"""cap: '\u03b1 > 0, as for the poles of any passive circuit: e\u207b\u1d45\u1d57(cos \u03b2t, sin \u03b2t) decays \u2014 the underdamped response \u00b7 \u03b1 = 0: a steady sinusoid' },""")
s = rep(s, r"""        case 'through': return React.createElement("span", { style: { color: C_SQ, fontWeight: 600 } }, 'e\u207b\u1d45\u1d57(cos \u03b2t, sin \u03b2t): \u03b1 decays, \u03b2 rings');""",
        r"""        case 'through': return React.createElement("span", { style: { color: C_SQ, fontWeight: 600 } }, 'e\u207b\u1d45\u1d57(cos \u03b2t, sin \u03b2t): decays if \u03b1 > 0');""")
s = rep(s, "        able: 'Expand any F(s) with a complex pole pair and write f(t) as a decaying sinusoid. Then try one yourself.',",
        "        able: 'Expand any F(s) with a complex pole pair and write f(t) as e⁻ᵅᵗ(cos βt, sin βt): a decaying sinusoid when α\u00a0>\u00a00, as for the poles of any passive circuit. Then try one yourself.',")
s = rep(s, "        through: 'e⁻ᵅᵗ(cos βt, sin βt) — the underdamped signature',\n        throughSub: 'α sets the decay envelope · β sets the ringing frequency',",
        "        through: 'α > 0 (passive circuit): e⁻ᵅᵗ(cos βt, sin βt) decays',\n        throughSub: 'α = 0: a steady sinusoid · α sets decay, β ringing',")
s = rep(s, "            'a decaying sinusoid — the payoff',\n            'α decays it, β rings it',",
        "            'a decaying sinusoid, because α = 2 > 0 — the payoff',\n            'α > 0 decays it, β rings it; α = 0 would ring steadily',")

# ═══ PPR-AT-030-4: cover-up still gives A; B and C would need complex arithmetic ═══
s = rep(s, "        'STEP 2\u2003algebra, not cover-up: 60 = A(s²+4s+13) + B(s²+s) + C(s+1)',",
        "        'STEP 2\u2003cover-up gives A; B, C would need complex arithmetic → algebra: 60 = A(s²+4s+13) + B(s²+s) + C(s+1)',")
s = rep(s, r"""cap: 'STEP 2\u2003cover-up would need complex arithmetic \u2014 use algebra' },""",
        r"""cap: 'STEP 2\u2003cover-up still gives A; B and C would need complex arithmetic \u2014 use algebra' },""")
s = rep(s, r"""        case 'why': return prose('cover-up needs complex arithmetic \u2192 use algebra', C_ALG);""",
        r"""        case 'why': return prose('cover-up gives A; B, C need complex arithmetic \u2192 algebra', C_ALG);""")
s = rep(s, "        whyAlg: 'cover-up here would force complex arithmetic — use algebra',\n", "")  # unused string (no dead code)
s = rep(s, "            'clear the denominator — algebra, not cover-up',",
        "            'clear the denominator — algebra for all three (cover-up would give A alone)',")

# ═══ PPR-AT-030-10: title-card denominator in brackets; AT-030-10: series label ═══
s = rep(s, "        sub: 'F(s) = 60 / (s+1)(s²+4s+13)',", "        sub: 'F(s) = 60 / [(s+1)(s²+4s+13)]',")
s = rep(s, "        series: 'ECE 2003 · Inverse Laplace · 3 of 3',", "        series: 'ECE 2003 · Laplace & the s-Domain · Lecture 7',")
s = rep(s, "        kicker: 'PARTIAL FRACTIONS · COMPLEX POLES',", "        kicker: 'ECE 2003 · LAPLACE · LECTURE 7',")

# ═══ PPR-AT-030-5: the pair is at s = −α ± jβ; PPR-AT-030-7: A₁ = B stated ═══
s = rep(s, "            'α and β read straight off the completed square',",
        "            'α and β read straight off the completed square: the pair is at s = −α ± jβ',")
s = rep(s, "        ['square', 's² + 2s + 10 = (s+1)² + 9\u2003→\u2003α = 1, β = 3'],",
        "        ['square', 's² + 2s + 10 = (s+1)² + 9\u2003→\u2003α = 1, β = 3: poles at s = −1 ± j3'],")
s = rep(s, "        ['', '\\u2192\\u2002cos coefficient \\u22122, sin coefficient 2/3'],",
        "        ['', '\\u2192\\u2002cos coefficient \\u22122 (= B), sin coefficient 2/3'],")

# ═══ PPR-AT-030-9: u(t) convention, once, in the rail footer ═══
s = rep(s, "        pairLabel: 'transform pairs',",
        "        pairLabel: 'transform pairs',\n        utNote: 'each time function is zero for t < 0, so f(t) carries u(t)',")
s = rep(s, r"""                React.createElement("div", { style: Object.assign({ color: C_FT }, pairStyle) }, '\u03b2/[(s+\u03b1)\u00b2+\u03b2\u00b2] \u27fa e\u207b\u1d45\u1d57sin \u03b2t')) }),""",
        r"""                React.createElement("div", { style: Object.assign({ color: C_FT }, pairStyle) }, '\u03b2/[(s+\u03b1)\u00b2+\u03b2\u00b2] \u27fa e\u207b\u1d45\u1d57sin \u03b2t'),
                React.createElement("div", { "data-ut-note": "1", style: { fontFamily: HEAD, fontSize: FS_MIN, color: INK, lineHeight: 1.3 } }, ui.utNote)) }),""")

# ═══ PPR-AT-030-2, -8 and AT-030-1: Δ > 0, Δ = 0 and the singular state, with lectures named ═══
s = rep(s, "        realNote: 'Δ ≥ 0 — real roots now: this leaves the complex case (see SD-2a)',\n",
        "        realNote: (m) => m.singular\n"
        "            ? '⚠ 1 − b + c = 0: s = −1 is also a root of the quadratic, so F(s) has a repeated pole (see Lecture 6 · Repeated Poles)'\n"
        "            : m.disc > 0 ? 'Δ = ' + num(m.disc) + ' > 0: two distinct real roots, not a complex pair (see Lecture 4 · Factoring the Denominator)'\n"
        "                : 'Δ = 0: one repeated real root, not a complex pair (see Lecture 4 · Factoring the Denominator)',\n"
        "        // focus line when Δ ≥ 0, from STEP 3 on (Δ > 0: Lecture 5; Δ = 0: Lecture 6)\n"
        "        realFocus: (m) => m.disc > 0\n"
        "            ? 'Δ = ' + num(m.disc) + ' > 0: two more real poles, not a complex pair — distinct exponentials (Lecture 5)'\n"
        "            : 'Δ = 0: a repeated pole at s = −' + num(m.alpha) + ' — e⁻ᵅᵗ and t·e⁻ᵅᵗ terms (Lecture 6)',\n"
        "        // f(t) panel when Δ ≥ 0: f(t) still has the e⁻ᵗ term of the real pole\n"
        "        realFt: (m) => m.singular\n"
        "            ? 'f(t): s = −1 is a repeated pole here, so there are no A, B, C — see Lecture 6 · Repeated Poles'\n"
        "            : m.disc > 0 ? 'f(t) = ' + coef(m.A) + 'e^{−t} + two more real exponentials (distinct poles): see Lecture 5 · Simple Poles'\n"
        "                : 'f(t) = ' + coef(m.A) + 'e^{−t} + e⁻ᵅᵗ and t·e⁻ᵅᵗ terms (repeated pole at s = −' + num(m.alpha) + '): see Lecture 6 · Repeated Poles',\n"
        "        // the model limit at b = c + 1 (AT-030-1): shown in place of every line from the form on\n"
        "        singularHead: 'Here 1 − b + c = 0: the quadratic has a root at s = −1, so F(s) has a repeated pole — see Lecture 6.',\n"
        "        singularSub: 'The form A/(s+1) + (Bs + C)/(s² + bs + c) does not exist for this F(s): there are no A, B, C, α, β to find.',\n"
        "        singularSr: 'Here 1 minus b plus c is 0: the quadratic has a root at s = minus 1, so F of s has a repeated pole and there are no A, B and C to find. See Lecture 6, Repeated Poles. ',\n"
        "        realSr: (m) => 'The discriminant is not negative, so the quadratic has real roots and this is not a complex pair: ' +\n"
        "            (m.disc > 0 ? 'two more real poles, see Lecture 5. ' : 'a repeated pole, see Lecture 6. '),\n")

# ═══ AT-030-3, PPR-AT-030-6: two decimals from unrounded values; unit coefficients dropped; zero terms omitted ═══
s = rep(s, r"""const MINUS = '−';
/* ═══ 2 LIVE MODEL ════════════════════════════════════════════════════════ */
// number to 3 decimals with a true minus sign
const num = (x) => {
    const r = Math.round(x * 1000) / 1000;
    return (r < 0 ? MINUS : '') + String(Math.abs(r));
};
// "+ 3" / "− 3" for a signed term
const signed = (x) => (x < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(x));
// round to 3 decimals
const r3 = (x) => Math.round(x * 1000) / 1000;
""", r"""const MINUS = '−';
const DISP = 100; // shown values are rounded to 1/DISP: two decimals, the course precision (CRF 05 §5; AT-030-3)
const SINGULAR_EPS = 1e-9; // |1 − b + c| below this: s = −1 is a root of the quadratic (b, c move in steps of 0.5)
/* ═══ 2 LIVE MODEL ════════════════════════════════════════════════════════ */
// round an unrounded value to the shown precision, halves away from zero (so A = 3.125 and B = −3.125 read 3.13, −3.13)
const rd = (x) => Math.sign(x) * Math.round(Math.abs(x) * DISP) / DISP;
// number to two decimals with a true minus sign
const num = (x) => {
    const r = rd(x);
    return (r < 0 ? MINUS : '') + String(Math.abs(r));
};
// "+ 3" / "− 3" for a signed term
const signed = (x) => (rd(x) < 0 ? MINUS + ' ' : '+ ') + num(Math.abs(x));
// true when x shows as 0: that term is left out (PPR-AT-030-6)
const isZero = (x) => rd(x) === 0;
// coefficient written in front of a symbol: "" for 1, "−" for −1, else the number (unit coefficients dropped)
const coef = (x) => (rd(x) === 1 ? '' : rd(x) === -1 ? MINUS : num(x));
// coefficient in front of a bracket, with the multiplication dot when a number is written
const mulCoef = (x) => (rd(x) === 1 ? '' : rd(x) === -1 ? MINUS : num(x) + '\u00b7');
// "+ 3x" / "− x" for a signed term in front of a symbol
const signedCoef = (x) => (rd(x) < 0 ? MINUS + ' ' : '+ ') + coef(Math.abs(x));
// exponent of e for a decay rate a > 0: "−2t", "−t" (written e^{…} and drawn raised by Tx)
const expo = (a) => MINUS + (rd(a) === 1 ? '' : num(a)) + 't';
// "3t" / "t" inside cos and sin
const omegaT = (w) => (rd(w) === 1 ? 't' : num(w) + 't');
""")
s = rep(s, r"""// solve F(s) = K/((s+1)(s²+bs+c)) = A/(s+1) + (Bs+C)/(s²+bs+c); α = b/2, β = √(c − α²) when Δ = b² − 4c < 0
function solve(b, c) {
    const disc = b * b - 4 * c;
    const A = K_NUM / (POLE * POLE - b * POLE + c); // the quadratic evaluated at s = −1
    const B = -A, C = A * (1 - b);
    const alpha = b / 2;
    const beta = disc < 0 ? Math.sqrt(c - (b * b) / 4) : 0;
    const A1 = B; // cosine coefficient
    const B1 = beta > 0 ? (C - A1 * alpha) / beta : 0; // sine coefficient
    return { b, c, disc, A, B, C, alpha, beta, A1, B1, p: POLE, complex: disc < 0 };
}""", r"""// solve F(s) = K/((s+1)(s²+bs+c)) = A/(s+1) + (Bs+C)/(s²+bs+c); α = b/2, β = √(c − α²) when Δ = b² − 4c < 0.
// The quadratic at s = −1, 1 − b + c, is also the determinant of the 3×3 system: where it is 0 (b = c + 1) s = −1 is a
// root of the quadratic, F(s) has a repeated pole and this form does not exist — `singular`, and no A, B, C (AT-030-1).
function solve(b, c) {
    const disc = b * b - 4 * c;
    const det = POLE * POLE - b * POLE + c; // the quadratic evaluated at s = −1
    const singular = Math.abs(det) < SINGULAR_EPS;
    const A = singular ? NaN : K_NUM / det;
    const B = -A, C = A * (1 - b);
    const alpha = b / 2;
    const beta = disc < 0 ? Math.sqrt(c - (b * b) / 4) : 0;
    const A1 = B; // cosine coefficient (always equal to B)
    const B1 = beta > 0 ? (C - A1 * alpha) / beta : 0; // sine coefficient
    return { b, c, disc, A, B, C, alpha, beta, A1, B1, p: POLE, complex: disc < 0, singular };
}""")
s = rep(s, r"""const quadStr = (m) => 's² + ' + num(m.b) + 's + ' + num(m.c);
const alpha2 = (m) => r3(m.alpha * m.alpha); // shown α²
const beta2 = (m) => r3(m.c - alpha2(m)); // shown β², from the shown α²
const betaS = (m) => r3(Math.sqrt(beta2(m))); // shown β, from the shown β²
""", r"""const quadStr = (m) => 's² + ' + coef(m.b) + 's + ' + num(m.c);
const beta2 = (m) => rd(m.c - m.alpha * m.alpha); // shown β², rounded from the unrounded value
const betaS = (m) => rd(m.beta); // shown β, rounded from the unrounded value
const poleStr = (m) => 's = ' + MINUS + num(m.alpha) + ' ± j' + (rd(m.beta) === 1 ? '' : num(m.beta)); // the complex pair (PPR-AT-030-5)
""")
# exponent rendering: "e^{−2t}" drawn as e with a raised exponent (PPR-AT-030-6)
s = rep(s, r"""// stacked fraction
function Frac(""", r"""// Tx: text in which "e^{…}" is drawn as e with the exponent raised (PPR-AT-030-6: exponents read as exponents)
const EXP_RE = /e\^\{([^}]*)\}/g;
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
// stacked fraction
function Frac(""")

s = rep(s, r"""const quadTight = (m) => 's\u00b2+' + num(m.b) + 's+' + num(m.c); // quadratic without spaces, for long lines
const remOf = (m) => r3(m.C - m.A1 * m.alpha); // what is left of the numerator after A₁(s+α): equals B₁·β""",
        r"""const quadTight = (m) => 's\u00b2+' + coef(m.b) + 's+' + num(m.c); // quadratic without spaces, for long lines
const remOf = (m) => m.C - m.A1 * m.alpha; // what is left of the numerator after A₁(s+α): equals B₁·β (unrounded)""")
s = rep(s, r"""const identTokens = (m) => [[String(K_NUM), 0], ' = A(', ['s\u00b2', 2], '+', [num(m.b) + 's', 1], '+', [num(m.c), 0], ') + B(', ['s\u00b2', 2], '+', ['s', 1], ') + C(', ['s', 1], '+', ['1', 0], ')'];
const systemOf = (m) => [['s\u00b2', 'A + B = 0'], ['s\u00b9', num(m.b) + 'A + B + C = 0'], ['s\u2070', num(m.c) + 'A + C = ' + K_NUM]];
const numerStr = (m) => num(m.B) + 's ' + signed(m.C); // the quadratic's numerator Bs + C with its numbers
const fsExpanded = (m) => 'F(s) = ' + num(m.A) + '/(s+1) ' + MINUS + ' (' + num(-m.B) + 's ' + signed(-m.C) + ')/(' + quadTight(m) + ')';
const termsOf = (m) => [
    [num(m.A) + '/(s+1)', num(m.A) + 'e\u207b\u1d57', C_FT],
    [num(m.A1) + '(s+' + num(m.alpha) + ')/[' + denSq(m) + ']', num(m.A1) + 'e\u207b' + num(m.alpha) + '\u1d57cos ' + num(betaS(m)) + 't', C_COS],
    [num(m.B1) + '\u00b7[' + num(betaS(m)) + '/(' + denSq(m) + ')]', num(m.B1) + 'e\u207b' + num(m.alpha) + '\u1d57sin ' + num(betaS(m)) + 't', C_FT],
];
const ftParts = (m) => ['( ' + num(m.A) + 'e\u207b\u1d57 ' + signed(m.A1) + 'e\u207b' + num(m.alpha) + '\u1d57cos ' + num(betaS(m)) + 't', signed(m.B1) + 'e\u207b' + num(m.alpha) + '\u1d57sin ' + num(betaS(m)) + 't ) u(t)'];""",
        r"""const identTokens = (m) => [[String(K_NUM), 0], ' = A(', ['s\u00b2', 2], '+', [coef(m.b) + 's', 1], '+', [num(m.c), 0], ') + B(', ['s\u00b2', 2], '+', ['s', 1], ') + C(', ['s', 1], '+', ['1', 0], ')'];
const systemOf = (m) => [['s\u00b2', 'A + B = 0'], ['s\u00b9', coef(m.b) + 'A + B + C = 0'], ['s\u2070', coef(m.c) + 'A + C = ' + K_NUM]];
const numerStr = (m) => coef(m.B) + 's' + (isZero(m.C) ? '' : ' ' + signed(m.C)); // the quadratic's numerator Bs + C with its numbers
// F(s) expanded with the sign of B taken out in front of the quadratic's term
const fsExpanded = (m) => {
    const neg = rd(m.B) < 0, nb = neg ? -m.B : m.B, nc = neg ? -m.C : m.C;
    const top = isZero(nc) ? coef(nb) + 's' : '(' + coef(nb) + 's ' + signed(nc) + ')';
    return 'F(s) = ' + num(m.A) + '/(s+1) ' + (neg ? MINUS : '+') + ' ' + top + '/(' + quadTight(m) + ')';
};
// the split of the numerator: A₁(s + α) and what is left (left out when it is 0)
const splitStr = (m) => coef(m.A1) + '(s + ' + num(m.alpha) + ')' + (isZero(remOf(m)) ? '' : ' ' + signed(remOf(m)));
// the inverse pairs term by term [F(s) term, f(t) term, colour]; a zero sine term is left out (PPR-AT-030-6)
const termsOf = (m) => {
    const den = denSq(m), ex = 'e^{' + expo(m.alpha) + '}', wt = omegaT(betaS(m));
    const out = [
        [num(m.A) + '/(s+1)', coef(m.A) + 'e^{' + expo(m.p) + '}', C_FT],
        [coef(m.A1) + '(s+' + num(m.alpha) + ')/[' + den + ']', coef(m.A1) + ex + 'cos ' + wt, C_COS],
    ];
    if (!isZero(m.B1))
        out.push([mulCoef(m.B1) + '[' + num(betaS(m)) + '/(' + den + ')]', coef(m.B1) + ex + 'sin ' + wt, C_FT]);
    return out;
};
const ftParts = (m) => {
    const ex = 'e^{' + expo(m.alpha) + '}', wt = omegaT(betaS(m));
    const sin = isZero(m.B1) ? '' : signedCoef(m.B1) + ex + 'sin ' + wt + ' ';
    return ['( ' + coef(m.A) + 'e^{' + expo(m.p) + '} ' + signedCoef(m.A1) + ex + 'cos ' + wt, sin + ') u(t)'];
};""")

# focus lines: model limit at b = c + 1, Δ ≥ 0 texts, the split, A₁ = B, a missing sine term, raised exponents
s = rep(s, r"""// focus content for beat b with the live model m: the one line the voice is speaking
function focusOf(b, m) {
    const prose = (t, color) => React.createElement("span", { style: { fontFamily: HEAD, color: color || INK } }, t);
    if (!m.complex && IX[b.id] >= SQUARE_FROM) {
        return React.createElement("span", { style: { color: C_SQ } }, '\u0394 = ' + num(m.disc) + ' \u2265 0: real roots, not a complex pair');
    }""", r"""// focus content for beat b with the live model m: the one line the voice is speaking
function focusOf(b, m, ui) {
    const prose = (t, color) => React.createElement("span", { style: { fontFamily: HEAD, color: color || INK } }, t);
    if (m.singular && IX[b.id] >= IX.form) { // the model limit, in warning colour, in place of every line from the form on
        return (React.createElement("span", { "data-model-limit": "1", role: "note", style: { fontFamily: HEAD, color: CORAL, display: 'block' } },
            React.createElement("span", { style: { fontWeight: 600 } }, '\u26a0 ' + ui.singularHead),
            React.createElement("span", { style: { display: 'block', fontSize: SMALL_FS, color: INK, marginTop: 6 } }, ui.singularSub)));
    }
    if (!m.complex && IX[b.id] >= SQUARE_FROM) {
        return React.createElement("span", { style: { color: C_SQ, fontFamily: HEAD } }, ui.realFocus(m));
    }""")
s = rep(s, r"""        case 'split2': return React.createElement("span", null,
            numerStr(m) + ' = ',
            React.createElement("span", { style: { color: C_COS, fontWeight: 600 } }, num(m.A1) + '(s + ' + num(m.alpha) + ')'),
            ' ' + signed(remOf(m)));""", r"""        case 'split2': return React.createElement("span", null,
            numerStr(m) + ' = ',
            React.createElement("span", { style: { color: C_COS, fontWeight: 600 } }, coef(m.A1) + '(s + ' + num(m.alpha) + ')'),
            isZero(remOf(m)) ? '' : ' ' + signed(remOf(m)));""")
s = rep(s, r"""        case 'A1-val': return React.createElement("span", null,
            React.createElement(KUnk, { k: 'A\u2081', color: C_COS }),
            '\u2002(cos)',""", r"""        case 'A1-val': return React.createElement("span", null,
            React.createElement(KUnk, { k: 'A\u2081', color: C_COS }),
            '\u2002(cos) = B',""")
s = rep(s, r"""            const t = tm[b.terms - 1];
            return React.createElement("span", { style: { fontSize: FOCUS_FS } },
                React.createElement("span", { style: { color: C_FS } }, t[0]),
                React.createElement("br", null),
                '\u2003\u27fa\u2002',
                React.createElement("span", { style: { color: t[2], fontWeight: 600 } }, t[1]));""",
        r"""            const t = tm[b.terms - 1];
            if (!t) // B₁ = 0: there is no sine term
                return prose('B\u2081 = 0: no sine term', C_FT);
            return React.createElement("span", { style: { fontSize: FOCUS_FS } },
                React.createElement("span", { style: { color: C_FS } }, t[0]),
                React.createElement("br", null),
                '\u2003\u27fa\u2002',
                React.createElement("span", { style: { color: t[2], fontWeight: 600 } }, React.createElement(Tx, { text: t[1] })));""")
s = rep(s, r"""            return React.createElement("span", { style: { color: C_FT, fontWeight: 600 } },
                'f(t) = ' + p[0],
                React.createElement("br", null),
                '\u2003\u2003' + p[1]);""", r"""            return React.createElement("span", { style: { color: C_FT, fontWeight: 600 } },
                React.createElement(Tx, { text: 'f(t) = ' + p[0] }),
                React.createElement("br", null),
                React.createElement(Tx, { text: '\u2003\u2003' + p[1] }));""")

# finished rows
s = rep(s, r"""    const rows = [], add = (key, node, color, size) => rows.push({ key, node, color, size, wrap: true });
    const sys = systemOf(m),""", r"""    const rows = [], add = (key, node, color, size) => rows.push({ key, node, color, size, wrap: true });
    if (m.singular)
        return rows; // b = c + 1: no form, no coefficients (AT-030-1); the focus line states the limit
    const sys = systemOf(m),""")
s = rep(s, r"""        if (i > IX['al-val'])
            add('al', React.createElement("span", null, 'match s:\u20022\u03b1 = ' + num(m.b) + ' \u2192 \u03b1 = ' + num(m.alpha)));
        return rows;""", r"""        if (i > IX['al-val'])
            add('al', React.createElement("span", null, 'match s:\u20022\u03b1 = ' + num(m.b) + ' \u2192 \u03b1 = ' + num(m.alpha)));
        if (i > IX['be-val'])
            add('be', React.createElement("span", null, 'match s\u2070:\u2002\u03b1\u00b2 + \u03b2\u00b2 = ' + num(m.c) + ' \u2192 \u03b2 = ' + num(betaS(m)) + '; the pair is at ' + poleStr(m)), C_SQ);
        return rows;""")
s = rep(s, r"""    add('sq', React.createElement("span", null, quadTight(m) + ' = ' + sqStr(m) + ' \u2192 \u03b1 = ' + num(m.alpha) + ', \u03b2 = ' + num(betaS(m))), C_SQ);""",
        r"""    add('sq', React.createElement("span", null, quadTight(m) + ' = ' + sqStr(m) + ' \u2192 \u03b1 = ' + num(m.alpha) + ', \u03b2 = ' + num(betaS(m)) + ' \u00b7 poles ' + poleStr(m)), C_SQ);""")
s = rep(s, r"""        if (i > IX.split2)
            add('split2', React.createElement("span", null, numerStr(m) + ' = ' + num(m.A1) + '(s + ' + num(m.alpha) + ') ' + signed(remOf(m))));""",
        r"""        if (i > IX.split2)
            add('split2', React.createElement("span", null, numerStr(m) + ' = ' + splitStr(m)));""")
s = rep(s, r"""            add('a1', React.createElement("span", null, 'A\u2081 = ' + num(m.A1) + ' (cos)'), C_COS);""",
        r"""            add('a1', React.createElement("span", null, 'A\u2081 = B = ' + num(m.A1) + ' (cos)'), C_COS);""")
s = rep(s, r"""    add('ab1', React.createElement("span", null, numerStr(m) + ' = ' + num(m.A1) + '(s + ' + num(m.alpha) + ') ' + signed(m.B1) + '\u00b7' + num(betaS(m)) + ' \u2192 A\u2081 = ' + num(m.A1) + ', B\u2081 = ' + num(m.B1)));""",
        r"""    add('ab1', React.createElement("span", null, numerStr(m) + ' = ' + coef(m.A1) + '(s + ' + num(m.alpha) + ')' + (isZero(m.B1) ? '' : ' ' + signed(m.B1) + '\u00b7' + num(betaS(m))) + ' \u2192 A\u2081 = B = ' + num(m.A1) + ', B\u2081 = ' + num(m.B1)));""")
s = rep(s, r"""    termsOf(m).forEach((t, j) => { if (i > IX['t' + (j + 1)])
        add('t' + j, React.createElement("span", null, t[0] + ' \u27fa ' + t[1])); });
    if (i > IX.ft) {
        const p = ftParts(m);
        add('ftrow', React.createElement("span", null, 'f(t) = ' + p[0] + ' ' + p[1]), C_FT, 15);
    }""", r"""    termsOf(m).forEach((t, j) => { if (i > IX['t' + (j + 1)])
        add('t' + j, React.createElement(Tx, { text: t[0] + ' \u27fa ' + t[1] })); });
    if (i > IX.ft) {
        const p = ftParts(m);
        add('ftrow', React.createElement(Tx, { text: 'f(t) = ' + p[0] + ' ' + p[1] }), C_FT, 15);
    }""")
s = rep(s, "rows: doneRows(bi, m), focusId: b.id, bar: tint, opacity: bi >= 1 ? 1 : clamp((time - beatStart(TL, 0)) / 0.6, 0, 1) }, focusOf(b, m)));",
        "rows: doneRows(bi, m), focusId: b.id, bar: m.singular && bi >= IX.form ? CORAL : tint, opacity: bi >= 1 ? 1 : clamp((time - beatStart(TL, 0)) / 0.6, 0, 1) }, focusOf(b, m, ui)));")

# tape: nothing is filled at b = c + 1; A₁ is labelled as equal to B
s = rep(s, r"""        return React.createElement(KSlot, { key: k, k: k, value: needsComplex && !m.complex ? '\u2013' : tapeVal(m, k), sub: sub,""",
        r"""        return React.createElement(KSlot, { key: k, k: k, value: m.singular || (needsComplex && !m.complex) ? '\u2013' : tapeVal(m, k), sub: sub,""")
s = rep(s, r"""            slot('A\u2081', 'cos', C_COS, true),""", r"""            slot('A\u2081', 'cos (= B)', C_COS, true),""")

# ═══ AT-030-7: Explore term rows never cut (aligned grid at natural width; checked over all reachable states) ═══
s = rep(s, r"""        React.createElement("div", { style: { display: 'flex', flexDirection: 'column', minHeight: 51 } }, terms.slice(0, nTerms).map((t, i) => (React.createElement("div", { key: i, "data-term": "1", style: { display: 'flex', alignItems: 'baseline', gap: 6, fontFamily: MONO, fontSize: FS_MIN, lineHeight: '17px' } },
            React.createElement("span", { style: { color: C_FS, width: 186, flexShrink: 0, textAlign: 'right', whiteSpace: 'nowrap', overflow: 'hidden' } }, t[0]),
            React.createElement("span", { style: { color: MUTE } }, '\u27fa'),
            React.createElement("span", { style: { color: t[2], fontWeight: 600, whiteSpace: 'nowrap' } }, t[1]))))),
        React.createElement("div", { "data-ft-text": "1", style: { fontFamily: MONO, fontSize: FS_MIN, fontWeight: 600, color: ok ? C_FT : C_SQ, lineHeight: '17px', minHeight: 34 } }, showFt ? 'f(t) = ' + (yourTurn ? YT.ft : p[0] + ' ' + p[1]) : ok ? '' : 'f(t): two real exponentials (\u0394 \u2265 0); see PFE-1'),""",
        r"""        React.createElement("div", { "data-terms": "1", style: { display: 'grid', gridTemplateColumns: 'max-content max-content max-content', columnGap: 6, alignContent: 'start', minHeight: 51, fontFamily: MONO, fontSize: FS_MIN, lineHeight: '17px' } }, terms.slice(0, nTerms).map((t, i) => (React.createElement("div", { key: i, "data-term": "1", style: { display: 'contents' } },
            React.createElement("span", { style: { color: C_FS, justifySelf: 'end', whiteSpace: 'nowrap' } }, t[0]),
            React.createElement("span", { style: { color: MUTE } }, '\u27fa'),
            React.createElement("span", { style: { color: t[2], fontWeight: 600, whiteSpace: 'nowrap' } }, React.createElement(Tx, { text: t[1] })))))),
        React.createElement("div", { "data-ft-text": "1", style: { fontFamily: MONO, fontSize: FS_MIN, fontWeight: 600, color: ok ? C_FT : m.singular ? CORAL : C_SQ, lineHeight: '17px', minHeight: 34 } }, React.createElement(Tx, { text: showFt ? 'f(t) = ' + (yourTurn ? YT.ft : p[0] + ' ' + p[1]) : ok ? '' : ui.realFt(m) })),""")
s = rep(s, "    const p = ftParts(m);\n    const top = PANEL_TOP + TAPE_H + 10, h = PANEL_H - TAPE_H - 10;",
        "    const p = ok && !yourTurn ? ftParts(m) : ['', ''];\n    const top = PANEL_TOP + TAPE_H + 10, h = PANEL_H - TAPE_H - 10;")

s = rep(s, "const WORK_X = 206, WORK_W = 622; // px: work zone\nconst SIDE_X = 838, SIDE_W = 422; // px: tape and f(t) column",
        "const WORK_X = 206, WORK_W = 592; // px: work zone (30 px narrower in v1.3.0 so the f(t) term rows fit; AT-030-7)\nconst SIDE_X = 808, SIDE_W = 452; // px: tape and f(t) column")
s = rep(s, "gridTemplateColumns: 'max-content max-content max-content', columnGap: 6,", "gridTemplateColumns: 'max-content max-content max-content', columnGap: 4,")

# ═══ AT-030-8: slider targets ≥ 24 CSS px at 125 % zoom ═══
s = rep(s, "const TAPE_H = 176; // px: coefficient tape height",
        "const TAPE_H = 176; // px: coefficient tape height\n"
        "const SLIDER_H = 29; // px: Explore slider height: ≥ 24 CSS px at the 125 % zoom fit scale 0.85 (SC 2.5.8; AT-030-8)\n"
        "const STEP_SETTLE = 0.4; // s: a step by hand puts the playhead this far into the beat (caption faded in; AT-030-6)")
s = rep(s, """"aria-label": 'quadratic coefficient ' + label, style: { flex: 1, accentColor: C_SQ, cursor: 'pointer', margin: 0 } }),""",
        """"aria-label": 'quadratic coefficient ' + label, style: { flex: 1, height: SLIDER_H, accentColor: C_SQ, cursor: 'pointer', margin: 0 } }),""")
s = rep(s, "        React.createElement(\"div\", { style: { width: 380, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 7 } },",
        "        React.createElement(\"div\", { style: { width: 380, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 4 } },")

# through-line with Δ ≥ 0 and the model limit
s = rep(s, """                React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE, whiteSpace: 'nowrap', lineHeight: 1.3, minHeight: 17 } }, b.through ? ui.throughSub : ''),""",
        """                React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE, lineHeight: 1.3, minHeight: 17 } }, b.through ? ui.throughSub : ''),""")
s = rep(s, """React.createElement("div", { style: { fontFamily: MONO, fontSize: FS_MIN, fontWeight: 600, color: C_SQ, textWrap: 'pretty', lineHeight: 1.45 } }, ui.realNote)))));""",
        """React.createElement("div", { "data-real-note": "1", style: { fontFamily: MONO, fontSize: FS_MIN, fontWeight: 600, color: m.singular ? CORAL : C_SQ, textWrap: 'pretty', lineHeight: 1.45 } }, ui.realNote(m))))));""")

# ═══ AT-030-4: upcoming rail labels ≥ 4.5:1 ═══
s = rep(s, "const UPCOMING = '#858A94'; // rows not yet reached (>= 3:1)",
        "const UPCOMING = '#6B707A'; // rows not yet reached: 4.97:1 on CARD, 4.75:1 on BG (AT-030-4, >= 4.5:1)")

# ═══ AT-030-9: "step n of 33"; the first ▶ before step 1 shows step 1 ═══
s = rep(s, r"""// ◀ ▶ one line at a time, the line counter, the Your-turn button and the note
function KNav({ cur, total, goBeat, yt, note, width }) {
    return (React.createElement("div", { style: { width, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 } },
        React.createElement("div", { style: { display: 'flex', gap: 8, alignItems: 'center' } },
            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous line" }, '◀'),
            React.createElement("button", { type: "button", onClick: () => goBeat(Math.min(total - 1, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next line" }, '▶'),
            React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'line ' + (cur + 1) + ' of ' + total),""",
        r"""// ◀ ▶ one step at a time, the step counter, the Your-turn button and the note; `before`: no step shown yet (step 0)
function KNav({ cur, before, total, goBeat, yt, note, width }) {
    return (React.createElement("div", { style: { width, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 8 } },
        React.createElement("div", { style: { display: 'flex', gap: 8, alignItems: 'center' } },
            React.createElement("button", { type: "button", onClick: () => goBeat(Math.max(0, cur - 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "previous step" }, '◀'),
            React.createElement("button", { type: "button", onClick: () => goBeat(before ? 0 : Math.min(total - 1, cur + 1)), style: Object.assign(btnStyle(false), { fontSize: 14, padding: '4px 14px' }), "aria-label": "next step" }, '▶'),
            React.createElement("span", { "data-step": "1", style: { fontFamily: MONO, fontSize: FS_MIN, color: MUTE } }, 'step ' + (before ? 0 : cur + 1) + ' of ' + total),""")
s = rep(s, "        React.createElement(KNav, { cur: clamp(bi, 0, LAST), total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 300 }),",
        "        React.createElement(KNav, { cur: clamp(bi, 0, LAST), before: bi < 0, total: LAST + 1, goBeat: goBeat, yt: yt, note: note, width: 300 }),")
s = rep(s, "// BottomBand: the live quadratic (Explore), one-line-back / one-line-forward, and the through-line",
        "// BottomBand: the live quadratic (Explore), one-step-back / one-step-forward, and the through-line")

# Your turn stays reachable after stepping back (the playhead now moves with the stepper)
s = rep(s, r"""    const [away, setAway] = useState(false);
    const [shown, setShown] = useState(false);
    const reached = time >= TL.YOUR_TURN;
    useEffect(() => { if (playing && !reached) {
        setAway(false);
        setShown(false);
    } }, [playing, reached]);
    return { reached,""", r"""    const [away, setAway] = useState(false);
    const [shown, setShown] = useState(false);
    const [seen, setSeen] = useState(false); // the Your-turn line was reached since the last play from before it
    const atLine = time >= TL.YOUR_TURN;
    useEffect(() => { if (atLine)
        setSeen(true); }, [atLine]);
    useEffect(() => { if (playing && !atLine) {
        setAway(false);
        setShown(false);
        setSeen(false);
    } }, [playing, atLine]);
    const reached = atLine || seen;
    return { reached,""")

# ═══ AT-030-5, -6: Start card first, lecture inert beneath it; stepping moves the playhead into the beat ═══
s = rep(s, r"""    const { time, playing, setPlaying } = useTimeline();
    const TL = useTL();
    const yt = useYourTurn();
    const reduced = useReducedMotion();
    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives""",
        r"""    const { time, playing, setPlaying, setTime } = useTimeline();
    const TL = useTL();
    const yt = useYourTurn();
    const reduced = useReducedMotion();
    const [hand, setHand] = useState(-1); // beat chosen by hand; -1 while the tour drives""")
s = rep(s, r"""    const goBeat = useCallback((i) => { setHand(i); yt.close(); if (playing)
        setPlaying(false); }, [playing]);
    // moving a slider takes over at the line now on screen (or the last derivation line)
    const grabQuad = (patch) => { goBeat(clamp(shown, IX.form, LAST)); setQuad((q) => Object.assign({}, q, patch)); };""",
        r"""    // show beat i by hand and pause; `move`: put the playhead into that beat (header, rail, title card, caption, readout)
    const goBeat = (i, move) => { setHand(i); yt.close(); if (playing)
        setPlaying(false); if (move)
        setTime(beatStart(TL, i) + STEP_SETTLE); };
    const stepTo = (i) => goBeat(i, true); // ◀ ▶ always move the playhead (AT-030-6, -9)
    // moving a slider takes over at the line now on screen (or the last derivation line); the playhead moves only
    // when it is still before that line, so header and rail are up and the end of the tour stays where it was
    const grabQuad = (patch) => { const i = clamp(shown, IX.form, LAST); goBeat(i, time < beatStart(TL, i)); setQuad((q) => Object.assign({}, q, patch)); };""")
s = rep(s, "    const landing = shown >= 0 && b.land && !yt.open && (m.complex || shown < SQUARE_FROM) ? b.land : '';",
        "    const landing = shown >= 0 && b.land && !yt.open && !m.singular && (m.complex || shown < SQUARE_FROM) ? b.land : '';")
s = rep(s, r"""    const sr = foundAt(shown);
    const pairStyle = { fontFamily: MONO, fontSize: FS_MIN, fontWeight: 600, lineHeight: 1.35 };
    return (React.createElement(React.Fragment, null,
        React.createElement(TitleCard, { ui: ui }),""",
        r"""    // screen-reader values: only quantities defined in this state (AT-030-2): none at b = c + 1, A, B, C when Δ ≥ 0
    const sr = m.singular ? [] : foundAt(shown).filter((k) => m.complex || ['A', 'B', 'C'].indexOf(k) >= 0);
    const pairStyle = { fontFamily: MONO, fontSize: FS_MIN, fontWeight: 600, lineHeight: 1.35 };
    const cardOn = !playing && time < START_EPS; // the opening card is showing: the lecture behind it is inert (AT-030-5)
    return (React.createElement(React.Fragment, null,
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement("div", { "data-behind-card": "1", inert: cardOn ? '' : undefined, "aria-hidden": cardOn ? 'true' : undefined },
        React.createElement(TitleCard, { ui: ui }),""")
s = rep(s, "goBeat: goBeat, setB: (v) => grabQuad({ b: v }),", "goBeat: stepTo, setB: (v) => grabQuad({ b: v }),")
s = rep(s, r"""        React.createElement(ReplayPill, null),
        React.createElement(OpeningCard, { card: lang.card }),
        React.createElement(SrSummary, { text: ui.srSummary + 'F of s = 60 over (s+1)(' + quadStr(m) + '). ' + (quad.b === B0 && quad.c === C0 ? b.cap + '. ' : '') +
                (sr.length ? 'Found so far: ' + sr.map((k) => k + ' = ' + tapeVal(m, k)).join(', ') + '. ' : '') +
                (!m.complex ? 'The discriminant is not negative, so the quadratic has real roots and this is not a complex pair. ' : '') +
                (yt.open ? 'Your turn: F of s = 20 over (s+2)(s squared + 2 s + 10).' + (yt.shown ? ' Solution: f of t = ' + YT.say + '.' : '') : '') })));
}""", r"""        React.createElement(ReplayPill, null),
        React.createElement(SrSummary, { text: ui.srSummary + 'F of s = 60 over (s+1)(' + quadStr(m) + '). ' + (quad.b === B0 && quad.c === C0 ? b.cap + '. ' : '') +
                (sr.length ? 'Found so far: ' + sr.map((k) => k + ' = ' + tapeVal(m, k)).join(', ') + '. ' : '') +
                (m.singular ? ui.singularSr : !m.complex ? ui.realSr(m) : '') +
                (yt.open ? 'Your turn: F of s = 20 over (s+2)(s squared + 2 s + 10).' + (yt.shown ? ' Solution: f of t = ' + YT.say + '.' : '') : '') }))));
}""")

# ═══ series table (this page's own entry) and AT-030-11: end links show the lecture names ═══
s = rep(s, "    ['Inverse_Laplace_Complex_Poles_v1.2.1.html', 'Inverse Laplace — Complex Poles'],",
        "    ['Inverse_Laplace_Complex_Poles_v1.3.0.html', 'Inverse Laplace — Complex Poles'],")
s = rep(s, """    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, title: l.full, "aria-label": l.full, style: { fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap' } }, l.short) : null);""",
        """    // each link shows its lecture number and, under it, the lecture name (visible without hover; AT-030-11)
    const links = seriesLinks(n), link = (l) => (l ? React.createElement("a", { "data-series": l.prev ? 'prev' : 'next', href: l.href, "aria-label": l.full, style: { display: 'flex', flexDirection: 'column', alignItems: l.prev ? 'flex-start' : 'flex-end', fontFamily: HEAD, fontSize: 15, fontWeight: 600, color: ACCENT, whiteSpace: 'nowrap', lineHeight: 1.2 } }, l.short, React.createElement("span", { "data-series-name": "1", style: { fontSize: FS_MIN, fontWeight: 400 } }, SERIES[l.k - 1][1])) : null);""")
s = rep(s, "    const entry = (k, prev) => ({ href: SERIES[k - 1][0], prev, short:", "    const entry = (k, prev) => ({ k, href: SERIES[k - 1][0], prev, short:")
s = rep(s, """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""",
        """            React.createElement("span", { style: { fontFamily: HEAD, fontSize: 17, fontWeight: 600, color: INK, alignSelf: 'center' } }, ui.endTitle),
            React.createElement("span", { style: { fontFamily: MONO, fontSize: 14, color: MUTE, alignSelf: 'center' } }, ui.endSub),
            link(links.find((l) => !l.prev)))));""")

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
print('wrote', DST, len(s.encode('utf-8')), 'B')
print('clip l13', len(new13), 'B', CLIP13_SHA)
print('script-src', script_src)
print('style-src', style_src)
