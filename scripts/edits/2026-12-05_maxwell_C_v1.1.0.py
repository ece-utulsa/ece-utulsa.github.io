#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell C "The gap" v1.1.0 (Animation Rubric §6.4).

Purpose: reproduce PR "Maxwell C — The gap v1.1.0 — QUICK FIX AT-040".
Briefing: Queue/2026-12-05_ClaudeCode_briefing_Maxwell-C-gap_QUICKFIX.md (STANDING GO 2026-11-15).
Fix list: 10 Tools/Animation_Triage/maxwell-B-C/triage_maxwell-B-C_2026-12-05.md §11 (governs).
Items: AT-040-1, -2, -3, -4, -5, -6, -7, -8, -9 and PPR-AT-040-1, -3, -4, -5. Nothing else.
HELD, not touched: PPR-AT-040-2 / PPR-AT-040-J1 (principal's call) and PPR-AT-040-6. No narration change.

Input: the rev E build from Dropbox 20 Courses/Animations/Maxwell Equations revE (en)/maxwell_C_gap_en.html
(2,663,953 B, SHA-256 83e94f30…fb5d), committed byte for byte at ece-4123/maxwell_C_gap_en.html
in the first commit of the PR. Usage (from the repo root):
  python3 -I scripts/edits/2026-12-05_maxwell_C_v1.1.0.py
The input is checked against PRE_SHA, round-tripped unchanged through scripts/design_bundle.py,
edited by exact string replacements (each asserted to match the stated number of times),
repacked, and written in place. Re-running on the edited file stops at the hash check.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_C_gap_en.html'
PRE_SHA = '83e94f30693c8da330ac9ff60f19bddadac9048a4d4dbb5068723b05650ffb5d'   # rev E, Dropbox, 2,663,953 B
SCENE = '77c59195-f71f-4f8d-94c6-3ca9d59c72e1'     # maxwell-scene.jsx
PLAYER = 'f87decee-684a-474f-a21a-c99eee20f3e7'    # rf-segment-player.jsx
KIT = '33bd1d3e-3121-42cf-9060-e2d1ce6cfead'       # circuits-common.jsx
ANIM = 'bbee7333-6689-4267-956a-ab0d61d80e49'      # animations.jsx (Stage + playback bar)
VERSION = 'v1.1.0'
TITLE = 'Maxwell’s Equations C — The gap and its closure'
DATE = '2026-12-05'

# ═══ layout constants for S6/S7 (AT-040-2), px in the 1280 × 720 stage ═══
SIDE_W = 320        # readout card width (was the kit default 246)
SIDE_GAP = 4        # gap between readout rows (kit default 12)
EXPLAIN_H = 486     # tool panel height while narration plays (was 462): bottom at 560, clear of a three-line caption (top ≥ 571)


def sha(path):
    """SHA-256 of a file, hex."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:80], n)
    return s.replace(old, new)


# ═══ maxwell-scene.jsx ═══
def scene(js):
    """S6/S7 tools: tokens, label placement, readout fit, precision, peak labels, validity, scope, S7 L4 cue."""
    # version stamp (AT-040-7) in the header comment
    js = rep(js, "//   Attention is a HALO (ink ring), never a hue.\n",
             "//   Attention is a HALO (ink ring), never a hue.\n"
             "//\n"
             "//   Version " + VERSION + " (" + DATE + ") · group C build · revision author: Claude Code.\n"
             "//   From rev E (Design export, no stamp). QUICK FIX AT-040 only (triage 2026-12-05 §11):\n"
             "//   AT-040-1 contrast tokens · -2 S6 readout fits its card · -3 focus rings · -4 stage labels\n"
             "//   placed clear of the surface, plates and title · -5 light surround · -6 playback-button names\n"
             "//   · -7 version stamp · -8 readout precision (≤ 4 significant figures, ≤ 2 decimals) and\n"
             "//   spoken unit names · -9 stage title 13 px · PPR-AT-040-1 'pk' on amplitudes · -3 S7 line 4\n"
             "//   cue · -4 parallel-plate validity stated · -5 the broken-law line scoped.\n")
    # AT-040-8: readout formatter — ε₀ is carried to four figures, so no readout claims more;
    # at most two decimals (CRF 05 §5). Screen-reader values use spoken unit names, not "µamps".
    js = rep(js, "const g1 = (n) => (+n).toFixed(1);\n",
             "const g1 = (n) => (+n).toFixed(1);\n"
             "// readout value: SI prefix, mantissa to ≤ 4 significant figures and ≤ 2 decimals\n"
             "// (ε₀ = 8.854×10⁻¹² F/m is four figures; CRF 05 §5). Returns [mantissa text, prefix].\n"
             "const ENG_P = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, '\\u00b5'], [1e-9, 'n'], [1e-12, 'p'], [1e-15, 'f']];\n"
             "const MANT_DP3 = 100;                            // mantissa ≥ 100 → 1 decimal, else 2\n"
             "function engParts(x) {\n"
             "  const a = Math.abs(x);\n"
             "  for (let i = 0; i < ENG_P.length; i++) {\n"
             "    if (a < ENG_P[i][0] * 0.99995) continue;\n"
             "    const m = a / ENG_P[i][0], dp = m >= MANT_DP3 ? 1 : 2;\n"
             "    const r = Math.round(m * Math.pow(10, dp)) / Math.pow(10, dp);\n"
             "    if (r >= 1000 && i > 0) return engParts(Math.sign(x) * ENG_P[i - 1][0]);   // 999.96 k → 1.00 M\n"
             "    return [(x < 0 ? MINUS : '') + r.toFixed(dp), ENG_P[i][1]];\n"
             "  }\n"
             "  return [(x < 0 ? MINUS : '') + sci(a, 2), ''];\n"
             "}\n"
             "const engR = (x, unit) => (!isFinite(x) ? '\\u2014' : x === 0 ? '0 ' + unit : engParts(x).join(' ') + unit);\n"
             "const SPOKEN_P = { G: 'giga', M: 'mega', k: 'kilo', '': '', m: 'milli', '\\u00b5': 'micro', n: 'nano', p: 'pico', f: 'femto' };\n"
             "// the same value for the screen reader, with the prefix spoken in full (\"5.56 microamps\")\n"
             "const engSpoken = (x, unitWord) => (x === 0 ? 'zero ' + unitWord : engParts(x)[0] + ' ' + SPOKEN_P[engParts(x)[1]] + unitWord);\n"
             "// sinusoidal amplitude: the source is 1 V pk, so every amplitude shown is a peak (PPR-AT-040-1)\n"
             "const pk = (txt, x) => (x === 0 ? txt : txt + ' pk');\n")
    # AT-040-1: the switched-off term stays readable; the dashed border alone marks it as broken
    js = rep(js, "function Term({ on, broken, children }) {\n",
             "// AT-040-1: a broken (switched-off) term is marked by its dashed border only, not faded below 4.5:1\n"
             "function Term({ on, broken, children }) {\n")
    js = rep(js, "      opacity: broken ? 0.62 : 1, transition: 'background 150ms, box-shadow 150ms, opacity 150ms' }}>{children}</span>\n",
             "      transition: 'background 150ms, box-shadow 150ms' }}>{children}</span>\n")

    # ═══ CapStage (AT-040-4, AT-040-9, PPR-AT-040-4) ═══
    js = rep(js, "const S5W = 660, S5H = 292;\n",
             "const S5W = 660, S5H = 292;\n"
             "// label rows below the return wire (wireY + 74), clear of the bagged surface (lowest point ≈ wireY + 92), px\n"
             "const LBL_PLATE_DY = 110, LBL_VALID_DY = 129, LBL_NONE_DY = 156;\n"
             "const LBL_S2_X = 418, LBL_S2_Y1 = 37, LBL_S2_Y2 = 56;   // surface-2 label, right of the balloon, two lines\n"
             "const LBL_C_DX = 34, LBL_C_DY = 48;                       // contour label, left of the loop\n")
    js = rep(js, "      <Lbl x={14} y={16} c={MUTE} size={11.5} weight={600}\n        t={'ONE LOOP, ONE CIRCUIT",
             "      <Lbl x={14} y={16} c={MUTE} size={13} weight={600}\n        t={'ONE LOOP, ONE CIRCUIT")
    js = rep(js, "        <Lbl x={(plate1 + plate2) / 2} y={wireY + 50} t={'A = 1 cm\\u00b2 \\u00b7 d = ' + num(d * 1000, 2) + ' mm'} c={GEO} anchor=\"middle\" size={13} weight={600} />\n",
             "        <Lbl x={(plate1 + plate2) / 2} y={wireY + LBL_PLATE_DY} t={'A = 1 cm\\u00b2 \\u00b7 d = ' + num(d * 1000, 2) + ' mm'} c={GEO} anchor=\"middle\" size={13} weight={600} />\n"
             "        {/* PPR-AT-040-4: the model's scope, stated beside the plates (C = ε₀A/d, D = ε₀v/d) */}\n"
             "        <Lbl x={(plate1 + plate2) / 2} y={wireY + LBL_VALID_DY} t={'ideal parallel plates: d \\u226a plate size, no fringing'} c={MUTE} anchor=\"middle\" size={13} />\n")
    js = rep(js, "      <Lbl x={loopX} y={wireY - 70} t={'contour C \\u2014 fixed'} c={GEO} anchor=\"middle\" size={13} weight={600} />\n",
             "      <Lbl x={loopX - LBL_C_DX} y={wireY - LBL_C_DY} t={'contour C \\u2014 fixed'} c={GEO} anchor=\"end\" size={13} weight={600} />\n")
    js = rep(js, "          <Lbl x={loopX + 120} y={wireY - 96} t={'surface 2 \\u2014 balloons between the plates'} c={GEO} size={13} weight={600} />\n",
             "          <Lbl x={LBL_S2_X} y={LBL_S2_Y1} t={'surface 2 \\u2014'} c={GEO} size={13} weight={600} />\n"
             "          <Lbl x={LBL_S2_X} y={LBL_S2_Y2} t={'balloons between the plates'} c={GEO} size={13} weight={600} />\n")
    js = rep(js, "        <Lbl x={(plate1 + plate2) / 2 + 96} y={wireY + 118} t={'nothing conducting passes through \\u2014 I_enc = 0'} c={MUTE} anchor=\"end\" size={13} weight={600} />\n",
             "        <Lbl x={(plate1 + plate2) / 2 + 96} y={wireY + LBL_NONE_DY} t={'nothing conducting passes through \\u2014 I_enc = 0'} c={MUTE} anchor=\"end\" size={13} weight={600} />\n")

    # ═══ readouts (AT-040-8, PPR-AT-040-1, PPR-AT-040-5) ═══
    js = rep(js, "      <FluxSlot label={'THROUGH SURFACE 1 (CUTS THE WIRE)'} value={eng(i1, 'A')} color={SRC} sub={'i = C dv/dt, computed from C = \\u03b5\\u2080A/d'} />\n"
                 "      <FluxSlot label={'THROUGH SURFACE 2 (IN THE GAP)'} value={eng(i2, 'A')} color={term ? TW.elec : MUTE}\n",
             "      <FluxSlot label={'THROUGH SURFACE 1 (CUTS THE WIRE)'} value={pk(engR(i1, 'A'), i1)} color={SRC} sub={'i = C dv/dt, computed from C = \\u03b5\\u2080A/d'} />\n"
             "      <FluxSlot label={'THROUGH SURFACE 2 (IN THE GAP)'} value={pk(engR(i2, 'A'), i2)} color={term ? TW.elec : MUTE}\n")
    js = rep(js, "          : 'one law, one loop, two different answers \\u2014 that is the law being wrong.'}\n",
             "          : 'one law, one loop, two different answers \\u2014 for a changing current, the law as it stood is incomplete.'}\n")
    js = rep(js, "          <Row label={'C = \\u03b5\\u2080A/d'} value={eng(capC(S5.A, s.d), 'F')} color={INK} size={17} />\n",
             "          <Row label={'C = \\u03b5\\u2080A/d'} value={engR(capC(S5.A, s.d), 'F')} color={INK} size={17} />\n")
    js = rep(js, "          <Row label={'D in the gap'} value={eng(dGap(S5.V, s.d), 'C/m\\u00b2')} color={TW.elec} size={17} />\n",
             "          <Row label={'D in the gap'} value={pk(engR(dGap(S5.V, s.d), 'C/m\\u00b2'), 1)} color={TW.elec} size={17} />\n")
    # AT-040-2: wider, tighter readout card in S6 and S7 so its notes stay inside it at L and Z
    for row in ("          <Row label={'C = \\u03b5\\u2080A/d'}", "          <Row label={'D in the gap'}"):
        js = rep(js, "        <SidePanel>\n          {ZONE('READOUT')}\n" + row,
                 "        <SidePanel width={SIDE_W} gap={SIDE_GAP}>\n          {ZONE('READOUT')}\n" + row)
    js = rep(js, "const MORPH = [\n",
             "const SIDE_W = " + str(SIDE_W) + ", SIDE_GAP = " + str(SIDE_GAP) + ";   // S6/S7 readout card width and row gap, px (AT-040-2)\n"
             "const MORPH = [\n")

    # PPR-AT-040-3: S7 line 4 holds 1 MHz, 1 mm through "Five and a half microamps. The same answer the wire
    # gave. And it is not a coincidence at one setting." and sweeps f, then d, as each is named.
    # Fractions of s7_04_en.mp3 (13.224 s): "As the frequency changes" starts 7.42 s, "and as the plate
    # spacing changes" 9.18 s (ffmpeg silencedetect, -35 dB, 0.18 s). Each sweep returns to the nominal value.
    js = rep(js, "function Seg6Tool({ beat, frac, live, value, setValue }) {\n",
             "const L4_F_ON = 0.56, L4_D_ON = 0.69;          // fraction of S7 line 4 where f, then d, are named\n"
             "const L4_F_DEC = 1.5, L4_D_DEC = 0.5;          // sweep half-span, decades (f 31.6 kHz–31.6 MHz; d 0.32–3.16 mm)\n"
             "// S7 line 4 cue: f and d as functions of the line fraction (one full sine excursion each, back to nominal)\n"
             "function l4Sweep(frac) {\n"
             "  const fU = clamp((frac - L4_F_ON) / (L4_D_ON - L4_F_ON), 0, 1);\n"
             "  const dU = clamp((frac - L4_D_ON) / (1 - L4_D_ON), 0, 1);\n"
             "  return { f: S5.f * Math.pow(10, L4_F_DEC * Math.sin(2 * Math.PI * fU)),\n"
             "    d: S5.d * Math.pow(10, L4_D_DEC * Math.sin(2 * Math.PI * dU)) };\n"
             "}\n"
             "function Seg6Tool({ beat, frac, live, value, setValue }) {\n")
    js = rep(js, "    : beat === 3 ? { term: true, f: S5.f * Math.pow(10, 1.5 * Math.sin(frac * 6)), d: S5.d, step: 0 }\n",
             "    : beat === 3 ? Object.assign({ term: true, step: 0 }, l4Sweep(frac))\n")

    # screen-reader sentences (AT-040-8 spoken unit names; PPR-AT-040-1 peak)
    js = rep(js, "    sr: (v) => 'With the displacement term switched off, the flat surface reports ' + eng(iCond(S5.A, v.d, S5.V, v.f), 'amps') +\n",
             "    sr: (v) => 'With the displacement term switched off, the flat surface reports ' + engSpoken(iCond(S5.A, v.d, S5.V, v.f), 'amps') + ' peak' +\n")
    js = rep(js, "      eng(iCond(S5.A, v.d, S5.V, v.f), 'amps') + ' and the gap surface gives ' +\n"
                 "      eng(v.term ? iDisp(S5.A, v.d, S5.V, v.f) : 0, 'amps') + '.' },\n",
             "      engSpoken(iCond(S5.A, v.d, S5.V, v.f), 'amps') + ' peak and the gap surface gives ' +\n"
             "      (v.term ? engSpoken(iDisp(S5.A, v.d, S5.V, v.f), 'amps') + ' peak' : 'zero amps') + '.' },\n")
    # visible version badge (AT-040-7)
    js = rep(js, "  persist: 'mx_eqs',\n", "  persist: 'mx_eqs',\n  version: '" + VERSION + "',\n")
    return js


# ═══ rf-segment-player.jsx ═══
def player(js):
    """Focus ring hook on sliders, readout-card gap prop, visible version badge."""
    # AT-040-3: the range input is transparent, so its focus ring is drawn on the track wrapper (CSS in the template)
    js = rep(js, "      <div style={{ position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>\n",
             "      <div className=\"rfp-knob\" style={{ position: 'relative', height: 18, display: 'flex', alignItems: 'center' }}>\n")
    js = rep(js, "const SidePanel = ({ width, children }) => (\n  <div style={{ width: width || 246, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12,\n",
             "const SidePanel = ({ width, gap, children }) => (\n  <div style={{ width: width || 246, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: gap || 12,\n")
    # AT-040-2: the tool panel uses the free band above the caption while narration plays
    js = rep(js, "// ═══ the player ══════════════════════════════════════════════════════════════\n",
             "// ═══ the player ══════════════════════════════════════════════════════════════\n"
             "const EXPLAIN_H = " + str(EXPLAIN_H) + ";   // tool panel height during explain, px; bottom 560 < caption top (\u2265 571 at three lines) \u2014 AT-040-2\n")
    js = rep(js, "height: quiet ? (live ? 556 : 462) : 462,", "height: quiet ? (live ? 556 : EXPLAIN_H) : 462,")
    # AT-040-7: visible version badge, top left of the stage
    js = rep(js, "      <Header header={cfg.header} title={cfg.title} seg={seg} />\n",
             "      <Header header={cfg.header} title={cfg.title} seg={seg} />\n"
             "      {cfg.version ? (\n"
             "        <div style={{ position: 'absolute', left: 20, top: 20, fontFamily: MONO, fontSize: 13, fontWeight: 600,\n"
             "          color: MUTE, border: '1px solid ' + LINE, borderRadius: 4, padding: '1px 6px', background: CARD }}>{cfg.version}</div>\n"
             "      ) : null}\n")
    return js


# ═══ circuits-common.jsx ═══
def kit(js):
    """AT-040-1: tertiary text and the green tag/verdict meet 4.5:1 on every light surface used."""
    js = rep(js, "CX.FAINT  = '#9AA0AB';   // tertiary / disabled\n",
             "CX.FAINT  = '#666B75';   // tertiary text — AT-040-1: ≥ 4.6:1 on #FFF, #FCFBF8, #FAFAF7, #EFEEEC (was #9AA0AB, 2.5:1)\n")
    js = rep(js, "CX.GREEN  = 'oklch(0.62 0.09 150)';\n",
             "CX.GREEN  = '#3B7048';   // AT-040-1: ≥ 5.0:1 on the light surfaces (was oklch(0.62 0.09 150), 3.3:1)\n")
    return js


# ═══ animations.jsx (Stage + playback bar) ═══
def anim(js):
    """AT-040-5 light surround and playback bar; AT-040-6 accessible names on the playback buttons."""
    js = rep(js, "        background: '#0a0a0a',\n", "        background: '#F2F1EC',   // AT-040-5: light surround (V-M13)\n")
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
FOCUS_CSS = ("    /* AT-040-3: visible keyboard focus on every control (3:1 or better against the light card) */\n"
             "    [role=\"button\"]:focus-visible, [role=\"slider\"]:focus-visible, button:focus-visible {\n"
             "      outline: 2px solid #23262E; outline-offset: 2px; }\n"
             "    .rfp-knob:focus-within { outline: 2px solid #23262E; outline-offset: 3px; border-radius: 4px; }\n")


def template(t):
    """Inner title and version meta (AT-040-7), light surround (AT-040-5), focus styles (AT-040-3)."""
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
            ' · revision author: Claude Code (QUICK FIX AT-040, from rev E) -->\n')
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
