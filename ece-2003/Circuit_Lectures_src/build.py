#!/usr/bin/env python3
"""Build the ECE 2003 Circuit Analysis lectures from this folder.

Usage: python3 build.py C1 [C2 ...]    (or: python3 build.py all)
Each lecture folder Cn/ holds meta.json (name, version, header text), lecture.js (the slides), notes.json (speaker-note
segments per slide = the narration text, standard N-3) and clips/s<slide>_<segment>.mp3 (one clip per segment).
Shared parts: shell/shell.html, shell/shell.css, shell/shell.js (lecture shell) and core/circuit_core.js (circuit core);
a lecture may name extra modules in meta.json "modules" (e.g. core/ac_core.js for Week 2 on), inserted after the core.
Shell v0.2 (meta.json "shell": "v02", C3a and C3b only): shell/v02/ replaces shell/; notes.json may also hold "branches"
(key → text of a branch clip for a listed wrong answer, clip clips/b_<key>.mp3); the script then also gets LECTURE_VERSION,
BRANCH_NOTES and BRANCH_CLIPS. Shell v0.3 ("shell": "v03", C3a from v3.1.0) is read from shell/v03/ the same way.
Shell v0.4 ("shell": "v04", C3b from v3.3.0) is a scrolling page: meta.json "body" names the lecture's static page markup
(e.g. "body.html"), which replaces __BODY__ in the shell's page before the other placeholders.
Lectures without "shell" build exactly as before.
Shell v0.5 ("shell": "v05", C3a and C3b from v3.5.0) also names its own core in meta.json "core" (core/v2/circuit_core.js;
default core/circuit_core.js, so the released pages rebuild byte for byte) and sets "toc": true: the script then opens with
a numbered table of contents of its "// ── NAME" section delimiters, and the injected NOTES/CLIPS block gets its own
delimiters with closing markers (Code Quality standard §2.2-§2.3).
Shell v0.6 ("shell": "v06", C3a and C3b from v3.6.0) is read from shell/v06/; for v06 and later the TOC names the module
of each section (Code Quality CQ-C3A-023, CQ-C3B-017), the startLecture() call sits in its own delimited section, and
LECTURE_VERSION/BRANCH_NOTES/BRANCH_CLIPS are written only when notes.json has branches (CQ-C3B-008). Earlier shells
build exactly as before.
Shell v0.7 ("shell": "v07", C1, C2 and C4–C14 from the Weeks 1–4 fix pass of 29 Dec 2026) is read from shell/v07/; the
script also gets LECTURE_ID, LECTURE_TITLE, LECTURE_VERSION (meta.json id, title, version) and WORKSHEET_KEY (the
lecture's own localStorage key, ece2003-<id>-worksheet, written out so it can be found in the file; C6 and C7 also use the
two keys of their worksheet move, named in their WS_MOVE) on every build,
for the shell's worksheet (key, file name, export heading); BRANCH_NOTES/BRANCH_CLIPS only when notes.json has branches.
Own page layout (meta.json "page", C25b from v2.0.0, C26b from v2.0.0, C15 and C16 from v2.0.0, C16b and C18b from v1.0.0, C27b from v1.0.0, C32b from v1.0.0, C4b from v1.0.0): the lecture is built from its own approved page file,
not from a shell; see build_page(). The shell lectures build exactly as before.
--verify rebuilds every lecture in memory and compares it byte for byte with the shipped file (nothing is written).
Shell v0.7.1 (30 Dec 2026): with "shell" v07 the assembled script goes through a dead-code pass (prune_dead): top-level
functions and one-line constants that nothing else in the page names are left out, so the shared shell and core can
carry the helpers some lectures use without every page shipping them (SH-CQ-003, SH-CQ-007). The shell generation is
compared as a number (SH-CQ-012). These lectures use core/v3 (core/v2 stays as it is for the pages built on it).
Output: ../Circuit_Lectures/Week_<NN>/<stem>_<version>.html (week from meta.json). --draft (layout work only, never shipped) builds with missing clips left empty. The build is deterministic: the same inputs give the same bytes. The CSP hashes are
recomputed from the final style and script text on every build and printed. A missing clip stops the build.
"""
import base64
import hashlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
LECTURES = ['C1', 'C2', 'C4', 'C4b_Signals', 'C3a', 'C3b', 'C5_Phasors', 'C6_Impedance', 'C7_Elements', 'C8_Series', 'C9_Parallel', 'C10_WyeDelta', 'C11_VoltageDivision', 'C12_CurrentDivision', 'C13_Superposition', 'C14_SourceTransformation', 'C15_TheveninNorton', 'C16_TheveninNortonHarder', 'C16b_SimultaneousEquations', 'C17_NodeVoltage', 'C18_MeshCurrent', 'C18b_ACTwoWays', 'C20_OpAmp', 'C20b_IntDiff', 'C21_ComplexPower', 'C22_MaxPower', 'C23_PowerFactor', 'C24_MaxPowerAC', 'C25_FirstOrder', 'C25b_FirstOrderDE', 'C26_SecondOrder', 'C26b_SecondOrderDE', 'C27_Laplace', 'C27b_CompletingSquare', 'C28_InverseLaplace', 'C29_SElements', 'C30_SAnalysis', 'C31_SMesh', 'C32_SNode', 'C32b_EasierWay']   # C3 v1.0.0 and Week 2 C5, C6, C7 v1.0.0 retired 28 Dec 2026 (Doug: "Retire the old Week 1 and Week 2 files too"); Week 2 order from v2.2.0: C5 Phasors, C6 Impedance, C7 R, L and C (31 Dec 2026, Doug: impedance first; as from 22 Dec 2026, before the D2 renumber of 29 Dec 2026 gave C6 R, L and C, C7 Impedance); Week 3: C8 Series, C9 Parallel, C10 Wye–Delta, C11 Voltage Division, C12 Current Division (22 Dec 2026); Week 4: C13 Linearity and Superposition, C14 Source Transformation (23 Dec 2026); Week 5: C15 Thévenin and Norton (23 Dec 2026); Week 7: C18 Mesh-Current Analysis; Week 8: C20 Op-Amp Circuits (25 Dec 2026); Week 10: C21 Effective Values and Complex Power (25 Dec 2026), C22 Maximum Power Transfer (25 Dec 2026); Week 11: C23 Power Factor (23 Dec 2026), C24 Maximum Power Transfer in AC Circuits (25 Dec 2026); Week 12: C25 First-Order RC and RL Circuits (25 Dec 2026), C26 Second-Order RLC Circuits (25 Dec 2026); Week 13: C27 The Laplace Transform and Its Table, C28 Inverse Laplace by Partial Fractions; Week 14: C29 Circuit Elements in the s-Domain, C30 s-Domain Circuit Analysis; Week 15: C31 Mesh Analysis in the s-Domain, C32 Node-Voltage Analysis in the s-Domain (26 Dec 2026); Week 12 additions: C25b, C26b (29 Dec 2026); Week 7 addition: C18b, after C18 (30 Dec 2026); Week 8 addition: C20b, after C20 (30 Dec 2026); Week 13 addition: C27b, after C27 (30 Dec 2026); Week 15 addition: C32b, after C32 (31 Dec 2026); Week 2 addition: C4b Signals, first in Week 2, before C5 (1 Jan 2027)
SERIES_DIR = 'Circuit_Lectures'                 # shipped lectures live in ece-2003/Circuit_Lectures/
WEEK_DIR = 'Week_%02d'                           # one sub-folder per course week, e.g. Week_01
SHELL_RE = re.compile(r"const SHELL_VERSION = '([0-9.]+)'")
CORE_RE = re.compile(r"const CORE_VERSION = '([0-9.]+)'")
MODULE_RE = re.compile(r"const ([A-Z]+)_VERSION = '([0-9.]+)'")   # optional extra modules, e.g. core/ac_core.js (AC_VERSION)


def read(*parts):
    """Text of a file under this folder."""
    with open(os.path.join(HERE, *parts), encoding='utf-8') as f:
        return f.read()


def clip(lec, name):
    """One mp3 clip as a data URI; stops the build if it is missing (a --draft build embeds nothing instead)."""
    path = os.path.join(HERE, lec, 'clips', name + '.mp3')
    if DRAFT and not os.path.exists(path):
        return ''
    if not os.path.exists(path):
        sys.exit('missing clip %s/clips/%s.mp3 (run render_clips.py %s)' % (lec, name, lec))
    with open(path, 'rb') as f:
        return 'data:audio/mpeg;base64,' + base64.b64encode(f.read()).decode('ascii')


def sha256_b64(text):
    """CSP hash source value (base64 of the SHA-256 of the UTF-8 text)."""
    return base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode('ascii')


DELIM_W = 100                                    # characters in a section delimiter line
SECTION_RE = re.compile(r'^// ── (?!END )(.+?) ─+$', re.M)


def delim(name):
    """A section delimiter line of the Code Quality standard §2.3: // ── NAME ───…"""
    line = '// ── %s ' % name
    return line + '─' * (DELIM_W - len(line))


def toc(js, parts=None):
    """The numbered table of contents (§2.2) of every section delimiter in the script, in order; with parts (a list of
    (module label, text)) each entry names its module (shell v06 on)."""
    names = SECTION_RE.findall(js) if parts is None else ['%s — %s' % (lab, n) for lab, t in parts for n in SECTION_RE.findall(t)]
    return ('/* ' + '=' * (DELIM_W - 3) + '\n   TABLE OF CONTENTS (generated by build.py from the section delimiters)\n'
            + ''.join('   %d. %s\n' % (k + 1, n) for k, n in enumerate(names)) + '   ' + '=' * (DELIM_W - 6) + ' */\n')


IDENT_RE = re.compile(r'[A-Za-z_$][\w$]*')
REGEX_AFTER = set('(,=:[!&|?{};+-*%<>~^') | {'return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', ''}


def identifiers(js):
    """Positions of the identifier tokens of script js, skipping comments, strings and regular-expression literals (the
    lectures use no template literals; the build refuses a script with one). Returns a list of (name, offset)."""
    assert '`' not in js, 'template literals are not supported by the dead-code pass'
    out, i, n, prev = [], 0, len(js), ''
    while i < n:
        c = js[i]
        if c in ' \t\r\n':
            i += 1
        elif js.startswith('//', i):
            i = js.find('\n', i) if '\n' in js[i:] else n
        elif js.startswith('/*', i):
            i = js.index('*/', i + 2) + 2
        elif c in '\'"':
            j = i + 1
            while js[j] != c:
                j += 2 if js[j] == '\\' else 1
            i, prev = j + 1, 'str'
        elif c == '/' and prev in REGEX_AFTER:
            j, cls = i + 1, False
            while cls or js[j] != '/':
                if js[j] == '\\':
                    j += 1
                elif js[j] == '[':
                    cls = True
                elif js[j] == ']':
                    cls = False
                j += 1
            j += 1
            while j < n and (js[j].isalnum()):
                j += 1
            i, prev = j, 're'
        elif c.isalpha() or c in '_$':
            m = IDENT_RE.match(js, i)
            key = prev in '{,' and js[m.end():m.end() + 2].lstrip()[:1] == ':'
            if prev != '.' and not key:                                # o.sum and { sum: 1 } do not name sum
                out.append((m.group(0), i))
            i, prev = m.end(), m.group(0)
        elif c.isdigit() or (c == '.' and i + 1 < n and js[i + 1].isdigit()):
            m = re.compile(r'[0-9A-Fa-fxX._eE]+([+-][0-9]+)?').match(js, i)
            i, prev = m.end(), 'num'
        else:
            i, prev = i + 1, c
    return out


DECL_RE = re.compile(r'^(?:function ([A-Za-z_$][\w$]*)\(|const ([A-Za-z_$][\w$]*) = [^\n]*;[^\n]*$|class ([A-Za-z_$][\w$]*) extends [\w$]+ \{\}$)', re.M)


def const_names(line):
    """The names a one-line const declaration declares (const A = 1, B = { x: 2 };), or None if the line is not one whole
    declaration (brackets unbalanced, or no ';' closing it before its comment)."""
    names, depth, i, n, start = [], 0, len('const '), len(line), len('const ')
    while i < n:
        c = line[i]
        if c in '\'"':
            j = i + 1
            while line[j] != c:
                j += 2 if line[j] == '\\' else 1
            i = j + 1
            continue
        if line.startswith('/*', i) or line.startswith('//', i):
            return None
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        elif depth == 0 and c in ',;':
            m = re.match(r'\s*([A-Za-z_$][\w$]*) = ', line[start:i])
            if not m:
                return None
            names.append(m.group(1))
            start = i + 1
            if c == ';':
                rest = line[i + 1:].strip()
                return names if (not rest or rest.startswith('/*') and rest.endswith('*/')) else None
        i += 1
    return None


def declarations(text):
    """Top-level function declarations, one-line constants and one-line error classes of a script part: (names, start,
    end) with start at its doc comment (/** … */ just above) and end after its last line; a const line may declare
    several names, and goes only when none of them is used."""
    out = []
    for m in DECL_RE.finditer(text):
        names, start = [m.group(1) or m.group(3)], m.start()
        line_end = text.find('\n', start)
        line = text[start:line_end]
        if m.group(1) and not (line.rstrip().endswith('}') and line.count('{') == line.count('}')):
            line_end = text.index('\n}\n', start) + 2                 # a function body closes with "}" at column 0
        elif m.group(2):
            names = const_names(line)
            if not names:
                continue
        before = text[:start]
        if before.endswith('*/\n'):                                    # its doc comment, if it is a /** … */ block
            c = before.rfind('/*', 0, len(before) - 3)
            if before.startswith('/**', c) and (c == 0 or before[c - 1] == '\n'):
                start = c
        out.append((names, start, line_end + 1))
    return out


def prune_dead(parts):
    """Drop, from every script part, the top-level functions, one-line constants and classes that nothing else in the whole script
    names (SH-CQ-007): the shared shell and core carry helpers that only some lectures use, and a page ships only what it
    uses. Repeats until nothing more goes; then drops any section left with comments only. Deterministic."""
    while True:
        js = ''.join(parts)
        offs = [0]
        for p in parts:
            offs.append(offs[-1] + len(p))
        names = {}
        for nm, at in identifiers(js):
            names.setdefault(nm, []).append(at)
        cut = []
        for k, p in enumerate(parts):
            for decl, s, e in declarations(p):
                a, b = offs[k] + s, offs[k] + e
                if not any(x < a or x >= b for name in decl for x in names.get(name, [])):
                    cut.append((k, s, e))
        if not cut:
            break
        for k, s, e in sorted(cut, reverse=True):
            parts[k] = parts[k][:s] + parts[k][e:]
    sec = re.compile(r'^// ── (?!END )(.+?) ─+\n((?:(?:\s*|\s*//[^\n]*|/\*(?:(?!\*/).)*\*/)\n)*?)// ── END \1 ─+\n', re.M | re.S)
    return [sec.sub('', p) for p in parts]


def shell_gen(meta):
    """The shell generation of a lecture as a number (meta.json \"shell\": \"v07\" → 7; none → 0), so v10 sorts after v07 (SH-CQ-012)."""
    s = meta.get('shell', '')
    return int(s[1:]) if s else 0


def data_uri(rel, mime):
    """A file under this folder (path with /) as a base64 data URI."""
    with open(os.path.join(HERE, *rel.split('/')), 'rb') as f:
        return 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode('ascii'))


def page_const(meta, k, v):
    """A meta.json page constant as built: LECTURE_VERSION always follows meta.json version (the worksheet export header
    names it), so a version bump can never leave it behind; every other constant as written."""
    return meta['version'] if k == 'LECTURE_VERSION' else v


def build_page(lec, meta, write=True):
    """A lecture built from its own approved page layout (meta.json "page"; C25b from v2.0.0, Doug's page of 29 Dec 2026;
    C26b from v2.0.0, his page of 30 Dec 2026; C15 from v2.0.0, his page of 30 Dec 2026), not from the shared shell, whose header, player and styles would change
    what he approved. The page file holds the approved markup with the placeholders below; build.py adds the header
    comment, the CSP hashes, the embedded fonts (meta.json "fonts", before the page's styles; a font's optional 5th entry
    names its unicode range in meta.json "font_ranges", else "font_range"; meta.json "fonts_note_css" and "data_note" word
    the two generated comments), the styles (meta.json "styles", in order), the clips (one per notes.json sentence), the
    portrait (meta.json "portrait", if any; C16b has none) and the scripts (meta.json "scripts", in order, in one strict-mode script with a
    generated table of contents). C16b, C18b, C20, C20b, C25b and C26b (31 Dec 2026, Doug's slow-start ruling), and C27b and C32b (31 Dec 2026, his ruling on the check fixes), and C4b (1 Jan 2027), also
    read page_start/start.js first, page_start/ready.js last and page_start/start.css after their own styles. No shell or circuit core is read. Other lectures never take this path.
    With meta.json "players" (C15 from v2.0.0) notes.json's slides are the stages of the page's players and the data block
    holds NOTES (one caption per stage), CLIPS (per stage, one clip per sentence) and meta.json "page_consts"; there is no
    portrait, and its "scripts" may name a shared file (core/v2/circuit_core.js, read unchanged). C16 from v2.0.0 takes the
    same path with the page's own circuit core among its scripts; the header comment names the shared core only when a
    script under core/ is read."""
    notes = json.loads(read(lec, 'notes.json'))['slides']
    clips = [[clip(lec, 's%d_%d' % (s + 1, k + 1)) for k in range(len(seg))] for s, seg in enumerate(notes)]
    dumps = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    data_note = meta.get('data_note', 'one recorded clip per sentence (Lecture, Example 2, Summary) and the portrait of Euler')
    after = any(x.startswith('page_start/') for x in meta['scripts'])   # script first, sound after (31 Dec 2026): see below
    tail = ''
    if after:   # the lectures with the shared start-up helper (page_start/): the clips and the portrait go after the script, each
        # in an inert <template> whose data-src is the same data URI, first clip first, then the portrait, then the rest in
        # order, so the controls work once the script is in; CLIPS holds the element ids (page_start/start.js reads them)
        ids = [['clip-%d-%d' % (s, k) for k in range(len(seg))] for s, seg in enumerate(notes)]
        items = [(i, u) for row_i, row_u in zip(ids, clips) for i, u in zip(row_i, row_u)]
        order = items[:1] + ([('page-portrait', data_uri(meta['portrait'], 'image/jpeg'))] if meta.get('portrait') else []) + items[1:]
        tail = ''.join('<template id="%s" data-src="%s"></template>\n' % (i, u) for i, u in order)
        clips = ids
        data_note += '; each clip is the id of its <template> after the script (page_start/start.js, pageData)'
    if meta.get('players'):   # C15 from v2.0.0: notes.json slides are the stages of its players in order (meta "players":
        # stages per player); a stage's caption is its sentences joined by a space, and it plays its clips in order
        cut = [sum(meta['players'][:k]) for k in range(len(meta['players']) + 1)]
        assert cut[-1] == len(notes), 'meta.json players does not add up to the notes.json stages'
        group = lambda xs: [xs[cut[k]:cut[k + 1]] for k in range(len(meta['players']))]
        data = (delim('PAGE DATA') + '\n/* Built by build.py: %s. */\n' % data_note
                + 'const NOTES = ' + dumps(group([' '.join(seg) for seg in notes])) + ';\nconst CLIPS = ' + dumps(group(clips)) + ';\n'
                + ''.join('const %s = %s;\n' % (k, dumps(page_const(meta, k, v))) for k, v in meta['page_consts'])
                + delim('END PAGE DATA') + '\n')
    else:
        data = (delim('PAGE DATA') + '\n/* Built by build.py: %s. */\n' % data_note
                + 'const CLIPS = ' + dumps(clips) + ';\n'
                + (('let PORTRAIT = \'\';   // the portrait arrives after the script (<template id="page-portrait">): the page sets it\n' if after else
                    'const PORTRAIT = ' + dumps(data_uri(meta['portrait'], 'image/jpeg')) + ';\n') if meta.get('portrait') else '')   # C16b has no portrait
                + delim('END PAGE DATA') + '\n')
    parts = [('build.py', data)] + [(s, read(*s.split('/'))) for s in meta['scripts']]
    body = ''.join(t for _, t in parts)
    js = "(function () {\n'use strict';\n" + toc(body, parts) + body + '})();\n'
    rng = lambda f: meta['font_ranges'][f[4]] if len(f) > 4 else meta['font_range']   # a 5th entry names its subset's range (C26b)
    fonts = ''.join("@font-face{font-family:'%s';font-style:%s;font-weight:%s;font-display:swap;src:url(%s) format('woff2');unicode-range:%s}\n"
                    % (f[0], f[1], f[2], data_uri(f[3], 'font/woff2'), rng(f)) for f in meta['fonts'])
    css = ('/* EMBEDDED FONTS (build.py, meta.json "fonts"): %s. */\n' % meta.get('fonts_note_css', 'the latin subsets the approved page loaded from Google Fonts')
           + fonts + ''.join(read(*c.split('/')) for c in meta['styles']))
    assert '</script' not in js.lower() and '</style' not in css.lower()
    header = '\n'.join(['  ' + line if line else '' for line in [
        '%s · %s (ECE 2003 Circuit Analysis Lectures)' % (meta['id'], meta['title']),
        'Version: %s' % meta['version'],
        'Released: %s' % meta['released'],
        'Owner Claude: Claude Code (author). Owner: Douglas Jussaume, University of Tulsa ECE.',
        ('Built from ece-2003/Circuit_Lectures_src/ with build.py: own page layout (%s/%s)%s, no shared lecture shell or circuit core.' % (lec, meta['page'],
         ' and the shared start-up and voice-wait helper (page_start/)' if any(x.startswith('page_start/') for x in meta['scripts']) else '')   # 31 Dec 2026 slow-start fix
         if not any(x.startswith('core/') for x in meta['scripts']) else 'Built from ece-2003/Circuit_Lectures_src/ with build.py: own page layout (%s/%s) and circuit core v%s '
         '(core/v2/circuit_core.js, unchanged), no shared lecture shell.' % (lec, meta['page'], CORE_RE.search(read('core', 'v2', 'circuit_core.js')).group(1))),
    ] + ['Changelog: ' + meta['changelog'][0]] + ['Model: ' + m for m in meta['model']] + [
        'Narration: %s, rate %s, one mp3 clip per sentence (mono, 24 kHz, 32 kbit/s), embedded as data%s.' % (meta['voice'], meta.get('rate_note', '-4 %'),
            ' after the script, so the controls work before the sound has all arrived' if after else ''),   # C16b: -15 %
    ]])
    html = read(lec, meta['page'])
    if after:
        assert html.count('<script>__JS__</script>\n') == 1, 'the page must end its body with <script>__JS__</script>'
        html = html.replace('<script>__JS__</script>\n', '<script>__JS__</script>\n__DATA__')
    for key, val in [('__DATA__', tail), ('__HEADER__', header), ('__SCRIPT_HASH__', sha256_b64(js)), ('__STYLE_HASH__', sha256_b64(css)),
                     ('__VERSION__', meta['version']), ('__TITLE__', meta['title']), ('__CSS__', css), ('__JS__', js)]:   # the data first: base64 holds no placeholder
        html = html.replace(key, val)
    data = html.encode('utf-8')
    week_dir = os.path.join(HERE, '..', SERIES_DIR, WEEK_DIR % meta['week'])
    os.makedirs(week_dir, exist_ok=True)
    out = os.path.join(week_dir, '%s_%s.html' % (meta['stem'], meta['version']))
    if not write:
        return out, data
    with open(out, 'wb') as f:
        f.write(data)
    print('wrote %s: %d bytes, sha256 %s' % (os.path.basename(out), len(data), hashlib.sha256(data).hexdigest()))
    print("  clips %d · script-src 'sha256-%s' · style-src 'sha256-%s'" % (sum(len(c) for c in clips), sha256_b64(js), sha256_b64(css)))


def build(lec, write=True):
    """Assemble one lecture page and write it beside the course index."""
    meta = json.loads(read(lec, 'meta.json'))
    if meta.get('page'):                                   # the lecture's own approved page layout (C25b, C26b, C15 and C16 from v2.0.0)
        return build_page(lec, meta, write)
    notes_all = json.loads(read(lec, 'notes.json'))
    notes = notes_all['slides']
    shell_dir = ('shell', meta['shell']) if meta.get('shell') else ('shell',)   # shell v0.2 lives in shell/v02/
    branches = notes_all.get('branches', {})
    bclips = {k: clip(lec, 'b_' + k) for k in sorted(branches)}
    clips = [[clip(lec, 's%d_%d' % (s + 1, k + 1)) for k in range(len(seg))] for s, seg in enumerate(notes)]
    dumps = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    core = read(*meta.get('core', 'core/circuit_core.js').split('/'))
    shell, lecture = read(*shell_dir, 'shell.js'), read(lec, 'lecture.js')
    shell_v, core_v = SHELL_RE.search(shell).group(1), CORE_RE.search(core).group(1)
    mods = [read(*m.split('/')) for m in meta.get('modules', [])]   # inserted after the core; C1–C4 name none
    mod_note = ''.join(', %s module v%s' % (m.split('/')[-1], MODULE_RE.search(t).group(2))
                       for m, t in zip(meta.get('modules', []), mods))
    v06 = shell_gen(meta) >= 6                            # shell v0.6 on: module TOC, delimited start, branch data only if used
    v07 = shell_gen(meta) >= 7                            # shell v0.7 on: the lecture's id, title and version always written; dead code left out
    injected = ('const NOTES = ' + dumps(notes) + ';\nconst CLIPS = ' + dumps(clips) + ';\n'
                + (('const LECTURE_VERSION = ' + dumps(meta['version']) + ';\nconst BRANCH_NOTES = ' + dumps(branches)
                    + ';\nconst BRANCH_CLIPS = ' + dumps(bclips) + ';\n') if meta.get('shell') and (branches or not v06) and not v07 else ''))
    if v07:                                               # the worksheet's key, file name and export heading come from these
        injected += ('const LECTURE_ID = ' + dumps(meta['id']) + ';\nconst LECTURE_TITLE = ' + dumps(meta['title'])
                     + ';\nconst LECTURE_VERSION = ' + dumps(meta['version'])
                     + ';\nconst WORKSHEET_KEY = ' + dumps('ece2003-%s-worksheet' % meta['id']) + ';\n'
                     + (('const BRANCH_NOTES = ' + dumps(branches) + ';\nconst BRANCH_CLIPS = ' + dumps(bclips) + ';\n') if branches else ''))
    body = core + '\n' + ''.join(t + '\n' for t in mods) + shell + '\n'
    start = '\nstartLecture();\n'
    if v06:
        start = '\n' + delim('PAGE START') + '\nstartLecture();\n' + delim('END PAGE START') + '\n'
    if meta.get('toc'):                                    # shell v0.5: delimited injected block and a generated TOC
        injected = delim('NARRATION DATA') + '\n' + injected + delim('END NARRATION DATA') + '\n'
        if v07:                                            # shell v0.7 on: each page carries only the code it uses
            pruned = prune_dead([core] + mods + [shell, injected, lecture, start])
            core, mods, (shell, injected, lecture, start) = pruned[0], pruned[1:1 + len(mods)], pruned[1 + len(mods):]
            body = core + '\n' + ''.join(t + '\n' for t in mods) + shell + '\n'
        parts = None
        if v06:
            parts = ([(meta.get('core', 'core/circuit_core.js'), core)] + list(zip(meta.get('modules', []), mods))
                     + [('shell/%s/shell.js' % meta['shell'], shell), ('build.py', injected), ('%s/lecture.js' % lec, lecture),
                        ('build.py', start)])
        body = toc(body + injected + lecture, parts) + body
    js = "(function () {\n'use strict';\n" + body + injected + lecture + start + '})();\n'

    css = read(*shell_dir, 'shell.css') + ''.join('\n' + read(*c.split('/')) for c in meta.get('styles', []))   # extra styles after the shell's
    assert '</script' not in js.lower() and '</style' not in css.lower()
    header = '\n'.join(['  ' + line if line else '' for line in [
        '%s · %s (ECE 2003 Circuit Analysis Lectures)' % (meta['id'], meta['title']),
        'Version: %s' % meta['version'],
        'Released: %s' % meta['released'],
        ('Owner Claude: Claude Code (author). Owner: Douglas Jussaume, University of Tulsa ECE.' if meta.get('toc')
         else 'Author: Claude Code. Owner: Douglas Jussaume, University of Tulsa ECE.'),   # §9 owner line (shell v0.5 builds)
        'Built from ece-2003/Circuit_Lectures_src/ with build.py: lecture shell v%s, circuit core v%s%s.' % (shell_v, core_v, mod_note),
    ] + ['Changelog: ' + c for c in (meta['changelog'][:1] if meta.get('toc') else meta['changelog'])] + ['Model: ' + m for m in meta['model']] + [
        'Narration: %s, rate -4 %%, one mp3 clip per note segment (mono, 24 kHz, 32 kbit/s), embedded as data.' % meta.get('voice', 'en-GB-SoniaNeural'),   # the voice render_clips.py used
    ]])
    html = read(*shell_dir, 'shell.html')
    if meta.get('body'):                                   # shell v0.4: the lecture's own page markup
        html = html.replace('__BODY__', read(lec, meta['body']))
    for key, val in [('__HEADER__', header), ('__SCRIPT_HASH__', sha256_b64(js)), ('__STYLE_HASH__', sha256_b64(css)),
                     ('__VERSION__', meta['version']), ('__TITLE__', (meta['id'] + ' · ' if meta.get('id_in_title', True) else '') + meta['title']),
                     ('__SHORT__', meta['id']), ('__NSLIDES__', str(len(notes))), ('__SHELL__', shell_v), ('__CORE__', core_v),
                     ('__CSS__', css), ('__JS__', js)]:
        html = html.replace(key, val)
    data = html.encode('utf-8')
    week_dir = os.path.join(HERE, '..', SERIES_DIR, WEEK_DIR % meta['week'])   # one sub-folder per course week
    os.makedirs(week_dir, exist_ok=True)
    out = os.path.join(week_dir, '%s_%s.html' % (meta['stem'], meta['version']))
    if not write:
        return out, data
    with open(out, 'wb') as f:
        f.write(data)
    print('wrote %s: %d bytes, sha256 %s' % (os.path.basename(out), len(data), hashlib.sha256(data).hexdigest()))
    print("  clips %d · branch clips %d · script-src 'sha256-%s' · style-src 'sha256-%s'" % (sum(len(c) for c in clips), len(bclips), sha256_b64(js), sha256_b64(css)))


def verify(names):
    """Rebuild each lecture in memory and compare it with the shipped file; exit 1 on any difference."""
    bad = 0
    for name in names:
        out, data = build(name, write=False)
        same = os.path.exists(out) and open(out, 'rb').read() == data
        bad += not same
        print('%s %s' % ('same     ' if same else 'DIFFERENT', os.path.basename(out)))
    sys.exit(1 if bad else 0)


DRAFT = '--draft' in sys.argv

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a not in ('--draft', '--verify')] or ['all']
    if '--verify' in sys.argv:
        verify(LECTURES if names == ['all'] else names)
    for name in (LECTURES if names == ['all'] else names):
        build(name)
