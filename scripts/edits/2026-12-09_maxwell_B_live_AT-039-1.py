#!/usr/bin/env python3
"""Deterministic unpack -> edit -> repack for Maxwell's Equations B (live lineage) v1.0.1, AT-039-1 only.

Purpose: reproduce PR "Maxwell B — What Maxwell Inherited v1.0.1 — AT-039-1 bar-magnet field direction".
Briefing: Queue/2026-12-09_ClaudeCode_briefing_Maxwell-B-live_AT-039-1_fix.md (STANDING GO 2026-11-15;
principal ruling 2026-12-09 08:19).
Usage (from the repo root, on the pre-edit file):
  python3 -I scripts/edits/2026-12-09_maxwell_B_live_AT-039-1.py
The input is checked against its pre-edit SHA-256, round-tripped unchanged through
scripts/design_bundle.py, edited by exact string replacements (each asserted to match the
stated number of times), repacked, and written in place. Re-running on the edited file stops
at the hash check.
"""
import hashlib, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'scripts', 'design_bundle.py')
PAGE = 'ece-4123/maxwell_B_inherited_en.html'
PRE_SHA = '935abc07509f8049bb3d17672fb80fe08c3f4ae5a7f6211f542d4b1774254d6b'   # live main e62f7a3
SCENE = 'e10dd1df-7848-415d-8f68-fa129b417814'                                  # maxwell-scene.jsx (115,054 B)
VERSION = 'v1.0.1'                                                               # first stamp, live lineage
TITLE = "Maxwell's Equations B — What Maxwell Inherited"
DATE = '2026-12-09'


def sha(path):
    """SHA-256 of a file, hex."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def rep(s, old, new, count=1):
    """Replace old with new; assert it occurs exactly `count` times."""
    n = s.count(old)
    assert n == count, 'expected %d x %r, found %d' % (count, old[:70], n)
    return s.replace(old, new)


# ═══ AT-039-1: S3 "his lines of force" — B runs N→S outside, S→N inside, every line closed ═══
OLD_LINES = """                {[1, 2, 3, 4, 5].map((k) => [1, -1].map((sg) => {
                  const x0 = 310 + 48, x1 = 310 - 48, cyv = 132 + sg * (26 * k);
                  const d = 'M ' + x0 + ' 132 C ' + (x0 + 40 * k) + ' ' + cyv + ' ' + (x1 - 40 * k) + ' ' + cyv + ' ' + x1 + ' 132';
                  const mx = (x0 + 3 * (x0 + 40 * k) + 3 * (x1 - 40 * k) + x1) / 8;
                  const my = (132 + 3 * cyv + 3 * cyv + 132) / 8;
                  return (
                    <g key={k + '' + sg}>
                      <path d={d} fill="none" stroke={TW.mag} strokeWidth="1.5" opacity={0.72 - k * 0.07} />
                      <Arrow x1={mx + 9} y1={my} x2={mx - 9} y2={my} color={TW.mag} w={1.5} head={7} />
                    </g>
                  );
                }))}
                <rect x="262" y="117" width="48" height="30" fill={TW.mag} />
                <rect x="310" y="117" width="48" height="30" fill={GEO} />
                <Lbl x={286} y={137} t="N" c="#fff" anchor="middle" size={15} weight={700} />
                <Lbl x={334} y={137} t="S" c="#fff" anchor="middle" size={15} weight={700} />
"""

NEW_LINES = """                {LOF_K.map((k) => [1, -1].map((sg) => {
                  // one closed line: out of the N face, round the outside to the S face, back through the body
                  const xN = LOF.cx - LOF.half, xS = LOF.cx + LOF.half;          // N face (left), S face (right)
                  const yf = LOF.cy + sg * LOF.faceStep * k;                       // where this line crosses both faces
                  const cyv = LOF.cy + sg * (LOF.bulgeY * k);
                  const d = 'M ' + xN + ' ' + yf + ' C ' + (xN - LOF.bulgeX * k) + ' ' + cyv + ' ' + (xS + LOF.bulgeX * k) + ' ' + cyv
                    + ' ' + xS + ' ' + yf + ' L ' + xN + ' ' + yf + ' Z';
                  const mx = (xN + 3 * (xN - LOF.bulgeX * k) + 3 * (xS + LOF.bulgeX * k) + xS) / 8;
                  const my = (yf + 3 * cyv + 3 * cyv + yf) / 8;
                  return (
                    <g key={k + '' + sg}>
                      <path d={d} fill="none" stroke={TW.mag} strokeWidth="1.5" opacity={0.72 - k * 0.07} />
                      <Arrow x1={mx - LOF.arrowHalf} y1={my} x2={mx + LOF.arrowHalf} y2={my} color={TW.mag} w={1.5} head={7} />
                    </g>
                  );
                }))}
                <rect x={LOF.cx - LOF.half} y={LOF.cy - LOF.halfH} width={LOF.half} height={2 * LOF.halfH} fill={TW.mag} />
                <rect x={LOF.cx} y={LOF.cy - LOF.halfH} width={LOF.half} height={2 * LOF.halfH} fill={GEO} />
                {/* the same ten lines, inside the body: S face → N face (B inside a bar magnet runs S→N) */}
                {LOF_K.map((k) => [1, -1].map((sg) => {
                  const yf = LOF.cy + sg * LOF.faceStep * k;
                  return <line key={'in' + k + sg} x1={LOF.cx + LOF.half} y1={yf} x2={LOF.cx - LOF.half} y2={yf}
                    stroke="#fff" strokeWidth="1" opacity={LOF.insideOpacity} />;
                }))}
                <Arrow x1={LOF.cx + LOF.arrowHalf} y1={LOF.cy} x2={LOF.cx - LOF.arrowHalf} y2={LOF.cy} color="#fff" w={1.5} head={7} />
                <text x={LOF.cx - LOF.half / 2} y={137} textAnchor="middle" fontFamily={MONO} fontSize={15} fontWeight={700}
                  fill="#fff" stroke={TW.mag} strokeWidth="3" paintOrder="stroke">N</text>
                <text x={LOF.cx + LOF.half / 2} y={137} textAnchor="middle" fontFamily={MONO} fontSize={15} fontWeight={700}
                  fill="#fff" stroke={GEO} strokeWidth="3" paintOrder="stroke">S</text>
"""

OLD_CONST = "const S2W = 620, S2H = 286;\n"
NEW_CONST = """const S2W = 620, S2H = 286;
// AT-039-1 — Faraday's lines of force round a bar magnet (schematic, not to scale; SVG px in the 620×286 box).
// Outside the magnet B runs N→S; inside it runs S→N; every line closes through the body (∇·B = 0).
const LOF = {
  cx: 310, cy: 132,       // magnet centre (px); N half on the left, S half on the right
  half: 48, halfH: 15,    // half-length = one pole block width; half-height of the body (px)
  faceStep: 2.6,          // spacing of the lines where they cross the pole faces (px per line index)
  bulgeX: 40, bulgeY: 26, // control-point reach of the outside arcs (px per line index)
  arrowHalf: 9,           // half-length of each direction arrow (px)
  insideOpacity: 0.6,     // the in-body return lines are drawn white over the magnet
};
const LOF_K = [1, 2, 3, 4, 5];   // line index; × 2 sides = 10 lines
"""

HDR_OLD = "// maxwell-scene.jsx — Maxwell's Equations (ECE-4123/6423, University of Tulsa)\n"
HDR_NEW = (HDR_OLD +
           "// Version " + VERSION + " (" + DATE + ", live lineage). Author of this revision: Claude Code — AT-039-1 only:\n"
           "//   S3 'his lines of force': B runs N→S outside the magnet and S→N inside; all 10 lines close\n"
           "//   through the body.\n")


def scene(js):
    """AT-039-1 edit plus the scene header stamp."""
    js = rep(js, HDR_OLD, HDR_NEW)
    js = rep(js, OLD_CONST, NEW_CONST)
    js = rep(js, OLD_LINES, NEW_LINES)
    return js


def template(t):
    """Inner page title and version meta."""
    return rep(t, '<meta name="viewport" content="width=device-width, initial-scale=1">\n',
               '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
               '<title>' + TITLE + ' · ' + VERSION + '</title>\n<meta name="version" content="' + VERSION + '">\n')


def outer(s):
    """Outer wrapper: header comment, title and version meta (shown while the bundle unpacks)."""
    s = rep(s, '<!DOCTYPE html>\n',
            '<!DOCTYPE html>\n<!-- ' + TITLE + ' · ' + VERSION + ' · ' + DATE
            + ' · author of this revision: Claude Code (AT-039-1) -->\n')
    return rep(s, '<title>Bundled Page</title>',
               '<title>' + TITLE + ' · ' + VERSION + '</title>\n  <meta name="version" content="' + VERSION + '">')


def main():
    """Verify input, edit through design_bundle.py, write in place."""
    path = os.path.join(ROOT, PAGE)
    got = sha(path)
    if got != PRE_SHA:
        sys.exit('%s: SHA-256 %s is not the pre-edit %s (already edited?)' % (PAGE, got[:12], PRE_SHA[:12]))
    subprocess.run([sys.executable, '-I', TOOL, 'roundtrip', path], check=True)
    with tempfile.TemporaryDirectory() as d:
        subprocess.run([sys.executable, '-I', TOOL, 'unpack', path, d], check=True)
        jp = os.path.join(d, 'res', SCENE + '.js')
        js = scene(open(jp, encoding='utf-8').read())   # read before the write handle truncates the file
        open(jp, 'w', encoding='utf-8').write(js)
        tp = os.path.join(d, 'template.html')
        t = template(open(tp, encoding='utf-8').read())
        open(tp, 'w', encoding='utf-8').write(t)
        out = os.path.join(d, 'out.html')
        subprocess.run([sys.executable, '-I', TOOL, 'repack', path, d, out], check=True)
        s = outer(open(out, encoding='utf-8').read())
    open(path, 'w', encoding='utf-8', newline='').write(s)
    print('wrote', PAGE, sha(path))


if __name__ == '__main__':
    main()
