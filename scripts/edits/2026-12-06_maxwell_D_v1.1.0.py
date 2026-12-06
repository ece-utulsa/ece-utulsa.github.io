#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell D "The consequence" v1.1.0 (Animation Rubric §6.4).

Purpose: reproduce the draft PR "Maxwell D — The consequence v1.1.0 — QUICK FIX AT-041".
Briefing: Queue/2026-12-06_ClaudeCode_briefing_Maxwell-D-consequence_QUICKFIX.md (STANDING GO 2026-11-15).
Fix list: 10 Tools/Animation_Triage/maxwell-D/triage_maxwell-D_2026-12-06.md §11 (governs) and
PPR_triage_maxwell-D_2026-12-06.md. Items: PPR-AT-041-1, -3, -5, -6, -9, -12 (S9) and AT-041-1 … -11.
HELD, not touched: PPR-AT-041-2 (J3: criterion value and wording), -4 (J2), -7 and -8 (J1: S8/S9 history
wording), -10 (PPR-AT-040-J1), -11 (series player timing); S8 sr(); narration and clips; CSP; CX_GATE;
file name; the player constants LEAD/GAP/TAIL and the live-lock rule.

Input: the rev E build from Dropbox 20 Courses/Animations/Maxwell Equations revE (en)/maxwell_D_consequence_en.html
(3,408,431 B, SHA-256 670298c4…d1c6), committed byte for byte at ece-4123/maxwell_D_consequence_en.html in the
first commit of the PR. Its maxwell-scene.jsx, rf-segment-player.jsx, circuits-common.jsx and animations.jsx are
byte-identical to the rev E C build's, so the shared fixes below reuse the Maxwell C v1.1.0/v1.1.1 strings.
Usage (from the repo root):
  python3 -I scripts/edits/2026-12-06_maxwell_D_v1.1.0.py
The input is checked against PRE_SHA, round-tripped unchanged through scripts/design_bundle.py, edited by
exact string replacements (each asserted to match the stated number of times), repacked and written in place.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_D_consequence_en.html'
PRE_SHA = '670298c4dc7271d27b37684d188f0ffb173e49eb356adf40f753d75b2e43d1c6'   # rev E, Dropbox, 3,408,431 B
SCENE = 'ad057b78-aeb6-4bb3-bd0c-6ed6247d43ac'     # maxwell-scene.jsx
PLAYER = '08b46fa6-1f7e-4271-84b3-0b7d96148553'    # rf-segment-player.jsx
KIT = '83514b91-7391-4390-81f9-81854ffd5c33'       # circuits-common.jsx
ANIM = '7b0c0eb9-efc3-4d0f-8e3b-69913e2be47e'      # animations.jsx (Stage + playback bar)
VERSION = 'v1.1.0'
TITLE = 'Maxwell’s Equations D — The consequence'
DATE = '2026-12-06'

# ═══ layout constants, px in the 1280 × 720 stage ═══
EXPLAIN_H = 462     # tool panel height while narration plays (rev E value, now named): bottom at 536, clear of the four-line S9 captions
S9_SIDE_W = 300     # S9 readout card width (kit default 246) — AT-041-3
S9_SIDE_GAP = 4     # S9 readout row gap (kit default 12) — AT-041-3


def sha(path):
    """SHA-256 of a file, hex."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


# ═══ maxwell-scene.jsx ═══
FFMT_OLD = ("const fFmt = (f) => f >= 1e9 ? num(f / 1e9, f / 1e9 < 10 ? 2 : 0) + ' GHz'\n"
            "  : f >= 1e6 ? num(f / 1e6, f / 1e6 < 10 ? 2 : 0) + ' MHz'\n"
            "  : f >= 1e3 ? num(f / 1e3, 0) + ' kHz' : num(f, 0) + ' Hz';\n")
# identical to Maxwell C v1.1.1 (DEFECT-MXC-001), as the briefing asks
FFMT_NEW = ("// AT-041-9 (= DEFECT-MXC-001 in C v1.1.1): frequency label to 3 significant figures (≤ 2 decimals) at every\n"
            "// prefix, so the shown f is within 0.5 % of the f used (1.48 kHz, 31.6 kHz, 158 kHz, 1.00 MHz, 10.5 MHz).\n"
            "// A value that rounds to 1000 of one prefix is shown in the next (999.7 kHz → 1.00 MHz, never 1000 kHz).\n"
            "const F_PFX = [[1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];   // descending, Hz\n"
            "const F_DP = (m) => (m >= 100 ? 0 : m >= 10 ? 1 : 2);                // decimals for 3 significant figures\n"
            "const fRound = (m, dp) => Math.round(m * Math.pow(10, dp)) / Math.pow(10, dp);\n"
            "function fFmt(f) {\n"
            "  if (!isFinite(f) || f <= 0) return f === 0 ? '0 Hz' : '\\u2014';\n"
            "  for (let i = 0; i < F_PFX.length; i++) {\n"
            "    if (f < F_PFX[i][0] && i < F_PFX.length - 1) continue;\n"
            "    const m = f / F_PFX[i][0];\n"
            "    let r = fRound(m, F_DP(m));\n"
            "    if (r >= 1000 && i > 0) return fFmt(F_PFX[i - 1][0]);   // carried into the next prefix\n"
            "    r = fRound(m, F_DP(r));                                  // 9.996 → 10.0, 99.96 → 100: keep 3 figures\n"
            "    return r.toFixed(F_DP(r)) + ' ' + F_PFX[i][1];\n"
            "  }\n"
            "  return '\\u2014';\n"
            "}\n")
LAM_OLD = "const lamFmt = (l) => l >= 1 ? num(l, 2) + ' m' : l >= 0.01 ? num(l * 100, 2) + ' cm' : num(l * 1000, 2) + ' mm';\n"
LAM_NEW = ("// AT-041-8: wavelength to ≤ 4 significant figures and ≤ 2 decimals (ε₀ = 8.854×10⁻¹² F/m is four figures),\n"
           "// in m, cm or mm (299.8 m, 29.98 cm, 3.00 cm, 3.00 mm). l is in metres.\n"
           "const LAM_U = [[1, ' m'], [0.01, ' cm'], [0.001, ' mm']];\n"
           "function lamFmt(l) {\n"
           "  if (!isFinite(l) || l <= 0) return '\\u2014';\n"
           "  for (let i = 0; i < LAM_U.length; i++) {\n"
           "    if (l < LAM_U[i][0] * 0.99995 && i < LAM_U.length - 1) continue;\n"
           "    const m = l / LAM_U[i][0], dp = m >= 100 ? 1 : 2;\n"
           "    const r = Math.round(m * Math.pow(10, dp)) / Math.pow(10, dp);\n"
           "    return r.toFixed(r >= 100 ? 1 : 2) + LAM_U[i][1];\n"
           "  }\n"
           "  return '\\u2014';\n"
           "}\n"
           "// AT-041-8: a ratio such as l/λ to 3 significant figures (sci form, no long runs of decimals)\n"
           "const ratioFmt = (r) => (r >= 1 ? num(r, r >= 10 ? 1 : 2) : sci(r, 2));\n"
           "// AT-041-8: engineering-prefixed value, ≤ 4 significant figures and ≤ 2 decimals (as Maxwell C v1.1.0)\n"
           "const ENG_P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\\u00b5'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];\n"
           "function engParts(x) {\n"
           "  const a = Math.abs(x);\n"
           "  for (let i = 0; i < ENG_P.length; i++) {\n"
           "    if (a < ENG_P[i][0] * 0.99995) continue;\n"
           "    const m = a / ENG_P[i][0], dp = m >= 100 ? 1 : 2;\n"
           "    const r = Math.round(m * Math.pow(10, dp)) / Math.pow(10, dp);\n"
           "    if (r >= 1000 && i > 0) return engParts(Math.sign(x) * ENG_P[i - 1][0]);\n"
           "    return [(x < 0 ? MINUS : '') + r.toFixed(dp), ENG_P[i][1]];\n"
           "  }\n"
           "  return [(x < 0 ? MINUS : '') + sci(a, 2), ''];\n"
           "}\n"
           "const engR = (x, unit) => (!isFinite(x) ? '\\u2014' : x === 0 ? '0 ' + unit : engParts(x).join(' ') + unit);\n")


def scene(js):
    """S9/S10 fixes; shared formatter; version stamp."""
    js = rep(js, "//   Attention is a HALO (ink ring), never a hue.\n",
             "//   Attention is a HALO (ink ring), never a hue.\n"
             "//\n"
             "//   Version " + VERSION + " (" + DATE + ") · group D build · revision author: Claude Code.\n"
             "//   From rev E (Design export, no stamp). QUICK FIX AT-041 only (triage 2026-12-06 §11):\n"
             "//   PPR-AT-041-1 H drawn in phase with E, components and direction named · -3 P2 draws kept inside\n"
             "//   the model and the model stated · -5 phasor row scoped · -6 'excellent approximation', ends 'βl\n"
             "//   apart' · -9 P1 angle from the normal · -12 S9 screen-reader sentence follows the screen ·\n"
             "//   AT-041-1 contrast · -2 focus · -3 S9 readout fits, clear of the caption · -4 labels clear ·\n"
             "//   -5 light surround · -6 button names · -7 stamp · -8 display precision · -9 frequency label ·\n"
             "//   -10 S9 stage labels 13 px · -11 review link probes only on click.\n")
    js = rep(js, FFMT_OLD, FFMT_NEW)
    js = rep(js, LAM_OLD, LAM_NEW)

    # ═══ S9 wave view: PPR-AT-041-1 (both parts in one change, triage §5.1), AT-041-4, -10 ═══
    js = rep(js, "            <path d={pulsePath(40, 580, 172, 38, pos, true)} fill=\"none\" stroke={TW.mag} strokeWidth=\"2.6\" />\n",
             "            {/* PPR-AT-041-1: H in phase with E (H = E/\u03b7, \u03b7 real); E_y and H_z for a wave travelling +x */}\n"
             "            <path d={pulsePath(40, 580, 172, 38, pos, false)} fill=\"none\" stroke={TW.mag} strokeWidth=\"2.6\" />\n")
    js = rep(js, "            <Lbl x={24} y={88} t={'E'} c={TW.elec} anchor=\"end\" size={16} weight={700} />\n"
                 "            <Lbl x={24} y={176} t={'H'} c={TW.mag} anchor=\"end\" size={16} weight={700} />\n",
             "            <text x=\"30\" y=\"88\" textAnchor=\"end\" fontFamily={MONO} fontSize=\"16\" fontWeight=\"700\" fill={TW.elec}>E<tspan fontSize=\"13\" dy=\"4\">y</tspan></text>\n"
             "            <text x=\"30\" y=\"176\" textAnchor=\"end\" fontFamily={MONO} fontSize=\"16\" fontWeight=\"700\" fill={TW.mag}>H<tspan fontSize=\"13\" dy=\"4\">z</tspan></text>\n"
             "            <Lbl x={620} y={38} t={'travelling +x \\u2192'} c={INK} anchor=\"end\" size={13} weight={600} />\n")
    js = rep(js, "            <Lbl x={14} y={16} c={MUTE} size={11.5} weight={600} t={'SCRUB THE HANDOFF",
             "            <Lbl x={14} y={16} c={MUTE} size={13} weight={600} t={'SCRUB THE HANDOFF")
    js = rep(js, "            <Lbl x={46} y={228} t={'source'} c={SRC} size={13} weight={600} />\n",
             "            <Lbl x={46} y={248} t={'source'} c={SRC} size={13} weight={600} />\n")
    js = rep(js, "              <Lbl x={0} y={-4} t={'one wavelength'} c={MUTE} size={11.5} />\n"
                 "              <line x1=\"96\" y1=\"-8\" x2=\"520\" y2=\"-8\" stroke={LINE} strokeWidth=\"2\" />\n"
                 "              <rect x=\"96\" y=\"-13\" width={g1(clamp(ratio, 0.0005, 1) * 424)} height=\"10\"\n",
             "              <Lbl x={0} y={-4} t={'one wavelength'} c={MUTE} size={13} />\n"
             "              {/* AT-041-4: the bar starts right of the 13 px label (was 96); its length still scales 1 λ to the bar */}\n"
             "              <line x1={WL_X0} y1=\"-8\" x2={WL_X1} y2=\"-8\" stroke={LINE} strokeWidth=\"2\" />\n"
             "              <rect x={WL_X0} y=\"-13\" width={g1(clamp(ratio, 0.0005, 1) * (WL_X1 - WL_X0))} height=\"10\"\n")
    js = rep(js, "              <Lbl x={96} y={12} t={'the 1 cm part: '", "              <Lbl x={WL_X0} y={12} t={'the 1 cm part: '")
    js = rep(js, "              <Lbl x={528} y={-4} t={'\\u03bb = ' + lamFmt(lam)} c={MUTE} size={11.5} />\n",
             "              <Lbl x={526} y={-4} t={'\\u03bb = ' + lamFmt(lam)} c={MUTE} size={13} />\n")
    # Hertz view: header 13 px (AT-041-10); labels clear of the receiver loop and of each other (AT-041-4)
    js = rep(js, "                <Lbl x={14} y={16} c={MUTE} size={11.5} weight={600}\n                  t={hbeat === 5 ? 'HERTZ, 1887",
             "                <Lbl x={14} y={16} c={MUTE} size={13} weight={600}\n                  t={hbeat === 5 ? 'HERTZ, 1887")
    js = rep(js, "                    <Lbl x={330} y={112} t={'\\u03bb measured \\u00b7 speed measured \\u00b7 it came out at c'}",
             "                    <Lbl x={330} y={92} t={'\\u03bb measured \\u00b7 speed measured \\u00b7 it came out at c'}")
    js = rep(js, "                    <Lbl x={330} y={140} t={'1887 \\u00b7 no use whatsoever'} c={MUTE} anchor=\"middle\" size={16} weight={600} />\n"
                 "                    <Lbl x={330} y={166} t={'1901 \\u00b7 signals across the Atlantic'} c={INK} anchor=\"middle\" size={16} weight={600} />\n",
             "                    <Lbl x={320} y={84} t={'1887 \\u00b7 no use whatsoever'} c={MUTE} anchor=\"middle\" size={16} weight={600} />\n"
             "                    <Lbl x={320} y={106} t={'1901 \\u00b7 signals across the Atlantic'} c={INK} anchor=\"middle\" size={16} weight={600} />\n")

    # ═══ S9 readout: AT-041-8 precision, PPR-AT-041-6 wording, AT-041-3 fit ═══
    js = rep(js, "  const verdict = lumped ? 'LUMPED \\u00b7 circuits exact' : 'DISTRIBUTED \\u00b7 RF starts here';\n",
             "  // PPR-AT-041-6: lumped circuit theory is an excellent approximation, not exact; L11's point on screen\n"
             "  const verdict = lumped ? 'LUMPED \\u00b7 circuits an excellent approximation' : 'DISTRIBUTED \\u00b7 RF starts here';\n"
             "  const verdictNote = lumped ? null : 'the two ends see the signal ' + num(bl, 2) + DEG + ' apart \\u2014 the part is no longer an equipotential';\n")
    js = rep(js, "          <Row label={'\\u03b7\\u2080 = \\u221a(\\u03bc\\u2080/\\u03b5\\u2080)'} value={num(ETA0, 2) + ' \\u03a9'} color={INK} size={17} />\n",
             "          <Row label={'\\u03b7\\u2080 = \\u221a(\\u03bc\\u2080/\\u03b5\\u2080)'} value={num(ETA0, 1) + ' \\u03a9'} color={INK} size={17} />\n")
    js = rep(js, "            <Row label={'l/\\u03bb (1 cm part)'} value={num(ratio, 5)} color={INK} size={17} />\n",
             "            <Row label={'l/\\u03bb (1 cm part)'} value={ratioFmt(ratio)} color={INK} size={17} />\n")
    js = rep(js, "            background: CARD }}>{verdict}</div>\n",
             "            background: CARD }}>{verdict}\n"
             "            {verdictNote ? <div style={{ fontWeight: 400, fontSize: 13, lineHeight: 1.4, marginTop: 2 }}>{verdictNote}</div> : null}</div>\n")
    js = rep(js, "          <div style={{ marginTop: 'auto', fontFamily: MONO, fontSize: 13, lineHeight: 1.5, color: MUTE, textWrap: 'pretty' }}>\n"
                 "            {'the pulse shape does not change with",
             "          {/* AT-041-3: directly under the badge (was pinned to the panel bottom, under the narration caption) */}\n"
             "          <div style={{ fontFamily: MONO, fontSize: 13, lineHeight: 1.5, color: MUTE, textWrap: 'pretty' }}>\n"
             "            {'the pulse shape does not change with")
    js = rep(js, "        <SidePanel>\n          {ZONE('READOUT')}\n          <Row label={'1/\\u221a(\\u03bc\\u2080\\u03b5\\u2080)'}",
             "        <SidePanel width={S9_SIDE_W} gap={S9_SIDE_GAP}>\n          {ZONE('READOUT')}\n          <Row label={'1/\\u221a(\\u03bc\\u2080\\u03b5\\u2080)'}")
    js = rep(js, "const S7W = 660, S7H = 300;\n",
             "const S7W = 660, S7H = 300;\n"
             "const S9_SIDE_W = " + str(S9_SIDE_W) + ", S9_SIDE_GAP = " + str(S9_SIDE_GAP) + ";   // S9 readout card width and row gap, px (AT-041-3)\n"
             "const WL_X0 = 116, WL_X1 = 520;   // one-wavelength bar, x in the 1 cm part group (AT-041-4)\n"
             "const LUMPED_RATIO = 0.01;   // l/\u03bb below which the build calls a part lumped (rule value held: PPR-AT-041-J3)\n")
    # PPR-AT-041-12: the explain-phase state is computed once, for the tool and for the screen-reader sentence
    js = rep(js, "function Seg7Tool({ beat, frac, live, value, setValue }) {\n"
                 "  const v = value;\n"
                 "  const set = (patch) => setValue((p) => Object.assign({}, p, patch));\n"
                 "  // rev C: 12 lines. 1–5 the wave and its speed · 6–8 Hertz, 1887 · 9–11 the lumped limit · 12 hand-off.\n"
                 "  const auto = beat <= 1 ? { t: clamp(0.1 + frac * 0.5, 0, 1), er: 1, mur: 1, lf: 6 }\n"
                 "    : beat === 2 ? { t: clamp(frac, 0, 1), er: 1, mur: 1, lf: 6 }\n"
                 "    : beat <= 9 ? { t: 0.6, er: 1, mur: 1, lf: 6 }\n"
                 "    : { t: 0.6, er: 1, mur: 1, lf: 9 };\n",
             "// rev C: 12 lines. 1–5 the wave and its speed · 6–8 Hertz, 1887 · 9–11 the lumped limit · 12 hand-off.\n"
             "// S9 state while the narration drives it (beat = line index from 0, frac = fraction of the line)\n"
             "function s9Auto(beat, frac) {\n"
             "  return beat <= 1 ? { t: clamp(0.1 + frac * 0.5, 0, 1), er: 1, mur: 1, lf: 6 }\n"
             "    : beat === 2 ? { t: clamp(frac, 0, 1), er: 1, mur: 1, lf: 6 }\n"
             "    : beat <= 9 ? { t: 0.6, er: 1, mur: 1, lf: 6 }\n"
             "    : { t: 0.6, er: 1, mur: 1, lf: 9 };\n"
             "}\n"
             "function Seg7Tool({ beat, frac, live, value, setValue }) {\n"
             "  const v = value;\n"
             "  const set = (patch) => setValue((p) => Object.assign({}, p, patch));\n"
             "  const auto = s9Auto(beat, frac);\n")
    js = rep(js, "  const lumped = ratio < 0.01;\n  // PPR-AT-041-6", "  const lumped = ratio < LUMPED_RATIO;\n  // PPR-AT-041-6")
    js = rep(js, "    sr: (v) => { const f = Math.pow(10, v.lf), lam = lamOf(f, v.er, v.mur), r = S7.l / lam;\n"
                 "      return 'At ' + fFmt(f) + ' the wavelength is ' + lamFmt(lam) + ', so a 1 centimetre part is ' +\n"
                 "        num(r, 5) + ' of a wavelength: ' + num(360 * r, 2) + ' degrees, ' + (r < 0.01 ? 'still lumped' : 'distributed') + '.'; } },\n",
             "    // PPR-AT-041-12: describe what is on screen — the narration-driven state during the explain\n"
             "    sr: (v, ctx) => { const s = (ctx && !ctx.live) ? s9Auto(ctx.beat, 0) : v;\n"
             "      const f = Math.pow(10, s.lf), lam = lamOf(f, s.er, s.mur), r = S7.l / lam;\n"
             "      return 'At ' + fFmt(f) + ' the wavelength is ' + lamFmt(lam) + ', so a 1 centimetre part is ' +\n"
             "        num(100 * r, 2 + Math.max(0, -Math.floor(Math.log10(100 * r)))) + ' percent of a wavelength: ' + num(360 * r, 2) + ' degrees, ' +\n"
             "        (r < LUMPED_RATIO ? 'still lumped' : 'distributed') + '.'; } },\n")

    # PPR-AT-041-5: the phasor pair is scoped (one frequency, e^{+jωt}, source-free)
    js = rep(js, "      { k: 'fh', c: <span>{'\\u2207\\u00d7'}<H_ /> = j{'\\u03c9'}<D_ /></span> }] },\n"
                 "    { label: 'CONSEQUENCE', parts: [\n",
             "      { k: 'fh', c: <span>{'\\u2207\\u00d7'}<H_ /> = j{'\\u03c9'}<D_ /></span> }],\n"
             "      tail: 'phasor form \\u00b7 one frequency, e^(+j\\u03c9t) \\u00b7 source-free (J = 0)' },\n"
             "    { label: 'CONSEQUENCE', parts: [\n")

    # ═══ S10 ═══
    # AT-041-11: the review link probes its target only when clicked (no request at load; none from file://)
    js = rep(js, "  const [state, setState] = useState(local ? 'local' : 'unknown');\n"
                 "  useEffect(() => {\n"
                 "    if (local) return;\n"
                 "    let alive = true;\n"
                 "    fetch(file, { method: 'HEAD' })\n"
                 "      .then((r) => { if (alive) setState(r.ok ? 'ok' : 'missing'); })\n"
                 "      .catch(() => { if (alive) setState('unknown'); });   // file:// — cannot probe, so offer it\n"
                 "    return () => { alive = false; };\n"
                 "  }, [file, local]);\n",
             "  const [state, setState] = useState(local ? 'local' : 'unknown');\n")
    js = rep(js, "  const go = () => {\n"
                 "    if (local) { onReview(n); return; }\n"
                 "    window.location.href = file + '#S' + n + '/explore';\n"
                 "  };\n",
             "  const go = () => {\n"
             "    if (local) { onReview(n); return; }\n"
             "    const nav = () => { window.location.href = file + '#S' + n + '/explore'; };\n"
             "    if (window.location.protocol === 'file:') { nav(); return; }   // cannot probe from file://, so offer it\n"
             "    fetch(file, { method: 'HEAD' })            // AT-041-11: probe on click only\n"
             "      .then((r) => { if (r.ok) nav(); else setState('missing'); })\n"
             "      .catch(nav);\n"
             "  };\n")
    # PPR-AT-041-3: P2 draws stay inside the model the piece teaches (quasi-static by S9's own rule, d ≪ plate side)
    js = rep(js, "function genP2() {\n"
                 "  const A_cm2 = pick([0.5, 1, 2, 4, 5, 10]), d_mm = pick([0.1, 0.2, 0.5, 1, 2, 5]);\n"
                 "  const V = pick([0.5, 1, 2, 5, 10]), f = pick([1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9]);\n"
                 "  const A = A_cm2 * 1e-4, d = d_mm * 1e-3;\n",
             "const P2_D_SIDE_MAX = 0.2;    // d ≤ 0.2 × plate side: parallel-plate C = ε₀A/d without large fringing\n"
             "const P2_TRIES = 200;         // redraws before the fixed in-model fallback below\n"
             "// a P2 draw is inside the model if the plate side is lumped by S9's rule and d ≪ side (PPR-AT-041-3)\n"
             "const p2InModel = (A_cm2, d_mm, f) => { const side = Math.sqrt(A_cm2 * 1e-4);\n"
             "  return side / (C0 / f) < LUMPED_RATIO && d_mm * 1e-3 <= P2_D_SIDE_MAX * side; };\n"
             "function genP2() {\n"
             "  let A_cm2 = 4, d_mm = 1, V = 1, f = 1e6;   // fallback: inside the model\n"
             "  for (let k = 0; k < P2_TRIES; k++) {\n"
             "    const a = pick([0.5, 1, 2, 4, 5, 10]), dd = pick([0.1, 0.2, 0.5, 1, 2, 5]);\n"
             "    const vv = pick([0.5, 1, 2, 5, 10]), ff = pick([1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9]);\n"
             "    if (p2InModel(a, dd, ff)) { A_cm2 = a; d_mm = dd; V = vv; f = ff; break; }\n"
             "  }\n"
             "  const A = A_cm2 * 1e-4, d = d_mm * 1e-3;\n")
    js = rep(js, "      p2note: good ? '\\u2713 ' + num(want, 4) + ' \\u00b5A through BOTH surfaces",
             "      p2note: good ? '\\u2713 ' + engR(p2.cond, 'A') + ' through BOTH surfaces")
    js = rep(js, "            {'Find the peak current through a surface cutting the wire \\u2014 and confirm the gap surface agrees.'}\n",
             "            {'Find the peak current through a surface cutting the wire \\u2014 and confirm the gap surface agrees.'}<br />\n"
             "            <span style={{ color: MUTE }}>{'ideal parallel plates, quasi-static: plate size \\u226a \\u03bb, d \\u226a plate side'}</span>\n")
    js = rep(js, "', l/\\u03bb = ' + num(p3.ratio, 5) + ', \\u03b2l = '", "', l/\\u03bb = ' + ratioFmt(p3.ratio) + ', \\u03b2l = '")
    # PPR-AT-041-9: the angle is named between the surface normal and D
    js = rep(js, "            {'A flat surface of ' + num(p1.A_cm2, 0) + ' cm\\u00b2 sits in it, tilted ' + num(p1.theta, 0) + DEG + ' from face-on.'}<br />\n",
             "            {'A flat surface of ' + num(p1.A_cm2, 0) + ' cm\\u00b2 sits in it; the angle \\u03b8 between its normal n\\u0302 and D is ' + num(p1.theta, 0) + DEG + '.'}<br />\n")
    js = rep(js, "    sr: (v) => 'Problem set. One: flux through a surface tilted ' + num(v.p1.theta, 0) + ' degrees. Two:",
             "    sr: (v) => 'Problem set. One: flux through a flat surface whose normal is at ' + num(v.p1.theta, 0) + ' degrees to D. Two:")
    # visible version badge (AT-041-7)
    js = rep(js, "  persist: 'mx_eqs',\n", "  persist: 'mx_eqs',\n  version: '" + VERSION + "',\n")
    return js


# ═══ rf-segment-player.jsx (same edits as Maxwell C v1.1.0 + v1.1.1, plus the sr() context) ═══
def player(js):
    """Focus ring hook, readout-card gap prop, version badge, explain panel height, caption-clear growth,
    slider value text, sr() context."""
    js = rep(js, "      <div style={{ position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>\n",
             "      <div className=\"rfp-knob\" style={{ position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>\n")
    js = rep(js, "const SidePanel = ({ width, children }) => (\n  <div style={{ width: width || 246, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12,\n",
             "const SidePanel = ({ width, gap, children }) => (\n  <div style={{ width: width || 246, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: gap || 12,\n")
    js = rep(js, "// ═══ the player ══════════════════════════════════════════════════════════════\n",
             "// ═══ the player ══════════════════════════════════════════════════════════════\n"
             "const EXPLAIN_H = " + str(EXPLAIN_H) + ";   // tool panel height during explain, px; bottom 536, above a four-line caption \u2014 AT-041-3\n")
    js = rep(js, "      <Header header={cfg.header} title={cfg.title} seg={seg} />\n",
             "      <Header header={cfg.header} title={cfg.title} seg={seg} />\n"
             "      {cfg.version ? (\n"
             "        <div style={{ position: 'absolute', left: 20, top: 20, fontFamily: MONO, fontSize: 13, fontWeight: 600,\n"
             "          color: MUTE, border: '1px solid ' + LINE, borderRadius: 4, padding: '1px 6px', background: CARD }}>{cfg.version}</div>\n"
             "      ) : null}\n")
    js = rep(js, "function Caption({ seg, sched }) {\n",
             "const CAP_HOLD = 0.5, CAP_FADE = 0.8;   // s: last caption holds this long after the last line, then fades\n"
             "// time at which the last caption has fully gone (s, timeline)\n"
             "const capGoneAt = (sched) => {\n"
             "  const n = sched.starts.length;\n"
             "  return n ? sched.starts[n - 1] + sched.durs[n - 1] + CAP_HOLD + CAP_FADE : 0;\n"
             "};\n"
             "function Caption({ seg, sched }) {\n")
    js = rep(js, "  const endAll = sched.starts[sched.starts.length - 1] + sched.durs[sched.durs.length - 1] + 0.5;\n"
                 "  const out = time > endAll ? clamp((endAll + 0.8 - time) / 0.8, 0, 1) : 1;\n",
             "  const gone = capGoneAt(sched);\n"
             "  const out = time > gone - CAP_FADE ? clamp((gone - time) / CAP_FADE, 0, 1) : 1;\n")
    # live-lock rule unchanged (PPR-AT-041-11 held); the panel grows only once the caption strip has gone
    js = rep(js, "  const quiet = seg.silent || audio;\n  return (\n",
             "  const quiet = seg.silent || audio;\n"
             "  const capsShown = audio && (cfg.captionsOn ? cfg.captionsOn() : true);\n"
             "  const grown = live && (mode === 'explore' || !capsShown || time >= capGoneAt(sched));   // AT-041-3 (as C DEFECT-MXC-002)\n"
             "  return (\n")
    js = rep(js, "height: quiet ? (live ? 556 : 462) : 462,", "height: quiet ? (grown ? 556 : EXPLAIN_H) : 462,")
    js = rep(js, "          aria-label={label} onChange={(e) => onChange(parseFloat(e.target.value))}\n",
             "          aria-label={label} aria-valuetext={fmt(value)} onChange={(e) => onChange(parseFloat(e.target.value))}\n")
    # PPR-AT-041-12: the screen-reader sentence may describe the explain state (extra argument; other segments ignore it)
    js = rep(js, "      {seg.sr ? <SrSummary text={seg.sr(value)} /> : null}\n",
             "      {seg.sr ? <SrSummary text={seg.sr(value, { beat: beat, live: live })} /> : null}\n")
    return js


# ═══ circuits-common.jsx (same as Maxwell C v1.1.0) ═══
def kit(js):
    """AT-041-1: tertiary text and the green tag/verdict meet 4.5:1 on every light surface used."""
    js = rep(js, "CX.FAINT  = '#9AA0AB';   // tertiary / disabled\n",
             "CX.FAINT  = '#666B75';   // tertiary text — AT-041-1: ≥ 4.6:1 on #FFF, #FCFBF8, #FAFAF7, #EFEEEC (was #9AA0AB, 2.5:1)\n")
    js = rep(js, "CX.GREEN  = 'oklch(0.62 0.09 150)';\n",
             "CX.GREEN  = '#3B7048';   // AT-041-1: ≥ 5.0:1 on the light surfaces (was oklch(0.62 0.09 150), 3.3:1)\n")
    return js


# ═══ animations.jsx (same as Maxwell C v1.1.0) ═══
def anim(js):
    """AT-041-5 light surround and playback bar; AT-041-6 accessible names on the playback buttons."""
    js = rep(js, "        background: '#0a0a0a',\n", "        background: '#F2F1EC',   // AT-041-5: light surround (V-M13)\n")
    js = rep(js, "            boxShadow: '0 20px 60px rgba(0,0,0,0.4)',\n", "            boxShadow: '0 2px 12px rgba(0,0,0,0.12)',\n")
    js = rep(js, "      background: 'rgba(20,20,20,0.92)',\n      borderTop: '1px solid rgba(255,255,255,0.08)',\n",
             "      background: '#FFFFFF',\n      border: '1px solid #C9C6BC',\n")
    js = rep(js, "      color: '#f6f4ef',\n      fontFamily: 'Inter, system-ui, sans-serif',\n      userSelect: 'none',\n",
             "      color: '#23262E',\n      fontFamily: 'Inter, system-ui, sans-serif',\n      userSelect: 'none',\n")
    js = rep(js, "        color: '#f6f4ef',\n      }}>\n        {fmt(time)}\n", "        color: '#23262E',\n      }}>\n        {fmt(time)}\n")
    js = rep(js, "        color: 'rgba(246,244,239,0.55)',\n", "        color: '#4A4F5A',\n")
    js = rep(js, "          background: 'rgba(255,255,255,0.12)',\n          borderRadius: 2,\n",
             "          background: 'rgba(35,38,46,0.22)',\n          borderRadius: 2,\n")
    js = rep(js, "          background: 'oklch(72% 0.12 250)',\n", "          background: 'oklch(0.55 0.13 255)',\n")
    js = rep(js, "          background: '#fff',\n          borderRadius: 6,\n          boxShadow: '0 2px 4px rgba(0,0,0,0.4)',\n",
             "          background: '#fff',\n          border: '2px solid oklch(0.55 0.13 255)',\n          borderRadius: 6,\n          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',\n")
    js = rep(js, "      onClick={onClick}\n      title={title}\n", "      onClick={onClick}\n      title={title}\n      aria-label={title}\n")
    js = rep(js, "        background: hover ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',\n        border: '1px solid rgba(255,255,255,0.1)',\n",
             "        background: hover ? 'rgba(35,38,46,0.10)' : 'rgba(35,38,46,0.03)',\n        border: '1px solid rgba(35,38,46,0.35)',\n")
    js = rep(js, "        color: '#f6f4ef',\n        cursor: 'pointer',\n", "        color: '#23262E',\n        cursor: 'pointer',\n")
    return js


# ═══ template and outer wrapper ═══
FOCUS_CSS = ("    /* AT-041-2: visible keyboard focus on every control (3:1 or better against the light card) */\n"
             "    [role=\"button\"]:focus-visible, [role=\"slider\"]:focus-visible, button:focus-visible {\n"
             "      outline: 2px solid #23262E; outline-offset: 2px; }\n"
             "    .rfp-knob:focus-within { outline: 2px solid #23262E; outline-offset: 3px; border-radius: 4px; }\n"
             "    /* the S10 answer boxes set outline: none inline, so the focus ring needs !important */\n"
             "    input:not([type=\"range\"]):focus-visible { outline: 2px solid #23262E !important; outline-offset: 2px; }\n")


def template(t):
    """Inner title and version meta (AT-041-7), light surround (AT-041-5), focus styles (AT-041-2)."""
    t = rep(t, '<meta name="viewport" content="width=device-width, initial-scale=1">\n',
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>' + TITLE + ' · ' + VERSION + '</title>\n<meta name="version" content="' + VERSION + '">\n')
    t = rep(t, "    html, body { margin: 0; height: 100%; background: #0a0a0a; }\n",
            "    html, body { margin: 0; height: 100%; background: #F2F1EC; }\n" + FOCUS_CSS)
    return t


def outer(s):
    """Outer wrapper: stamp comment, title and version meta (shown while the bundle unpacks)."""
    s = rep(s, '<!DOCTYPE html>\n',
            '<!DOCTYPE html>\n<!-- ' + TITLE + ' · ' + VERSION + ' · ' + DATE +
            ' · revision author: Claude Code (QUICK FIX AT-041, from rev E) -->\n')
    s = rep(s, '<title>Bundled Page</title>',
            '<title>' + TITLE + ' · ' + VERSION + '</title>\n  <meta name="version" content="' + VERSION + '">')
    return s


def main():
    """Verify input, edit through design_bundle.py, write in place."""
    path = os.path.join(ROOT, PAGE)
    got = sha(path)
    if got != PRE_SHA:
        sys.exit('%s: SHA-256 %s is not the pre-edit %s (already edited?)' % (PAGE, got[:12], PRE_SHA[:12]))
    subprocess.run([sys.executable, '-I', TOOL, 'roundtrip', path], check=True)
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([sys.executable, '-I', TOOL, 'unpack', path, d], check=True)
        for uid, ext, fn in ((SCENE, 'js', scene), (PLAYER, 'js', player), (KIT, 'js', kit), (ANIM, 'bin', anim)):
            p = os.path.join(d, 'res', uid + '.' + ext)
            js = fn(open(p, encoding='utf-8').read())   # read before the write handle truncates the file
            open(p, 'w', encoding='utf-8', newline='').write(js)
        tp = os.path.join(d, 'template.html')
        t = template(open(tp, encoding='utf-8').read())
        open(tp, 'w', encoding='utf-8', newline='').write(t)
        out = os.path.join(d, 'out.html')
        subprocess.run([sys.executable, '-I', TOOL, 'repack', path, d, out], check=True)
        s = outer(open(out, encoding='utf-8').read())
    open(path, 'w', encoding='utf-8', newline='').write(s)
    print('wrote', PAGE, sha(path), os.path.getsize(path), 'B')


if __name__ == '__main__':
    main()
