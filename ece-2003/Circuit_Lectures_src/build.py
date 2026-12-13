#!/usr/bin/env python3
"""Build the ECE 2003 Circuit Analysis lectures from this folder.

Usage: python3 build.py C1 [C2 ...]    (or: python3 build.py all)
Each lecture folder Cn/ holds meta.json (name, version, header text), lecture.js (the slides), notes.json (speaker-note
segments per slide = the narration text, standard N-3) and clips/s<slide>_<segment>.mp3 (one clip per segment).
Shared parts: shell/shell.html, shell/shell.css, shell/shell.js (lecture shell) and core/circuit_core.js (circuit core);
a lecture may name extra modules in meta.json "modules" (e.g. core/ac_core.js for Week 2 on), inserted after the core.
A lecture may name another shell folder in meta.json "shell" (C3a and C3b: "shell2", lecture shell v0.2); default "shell".
notes.json may also hold "branches" {key: text}: wrong-answer branch clips (shell v0.2), clips/b_<key>.mp3, embedded as
BRANCHES and BCLIPS. Lectures without "shell" or "branches" build exactly as before.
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
LECTURES = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C3a', 'C3b']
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


def build(lec):
    """Assemble one lecture page and write it beside the course index."""
    meta = json.loads(read(lec, 'meta.json'))
    notes = json.loads(read(lec, 'notes.json'))['slides']
    clips = [[clip(lec, 's%d_%d' % (s + 1, k + 1)) for k in range(len(seg))] for s, seg in enumerate(notes)]
    dumps = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    shell_dir = meta.get('shell', 'shell')          # lecture shell folder; C1–C7 use shell/ (v0.1)
    core, shell, lecture = read('core', 'circuit_core.js'), read(shell_dir, 'shell.js'), read(lec, 'lecture.js')
    shell_v, core_v = SHELL_RE.search(shell).group(1), CORE_RE.search(core).group(1)
    mods = [read(*m.split('/')) for m in meta.get('modules', [])]   # inserted after the core; C1–C4 name none
    mod_note = ''.join(', %s module v%s' % (m.split('/')[-1], MODULE_RE.search(t).group(2))
                       for m, t in zip(meta.get('modules', []), mods))
    branches = json.loads(read(lec, 'notes.json')).get('branches')   # wrong-answer branch clips (shell v0.2 only)
    extra = ''
    if branches is not None:
        extra = ('const BRANCHES = ' + dumps(branches) + ';\nconst BCLIPS = '
                 + dumps({k: clip(lec, 'b_' + k) for k in branches}) + ';\n')
    js = ("(function () {\n'use strict';\n" + core + '\n' + ''.join(t + '\n' for t in mods) + shell + '\n'
          + 'const NOTES = ' + dumps(notes) + ';\nconst CLIPS = ' + dumps(clips) + ';\n' + extra
          + lecture + '\nstartLecture();\n})();\n')
    css = read(shell_dir, 'shell.css') + ''.join('\n' + read(*c.split('/')) for c in meta.get('styles', []))   # extra styles after the shell's
    assert '</script' not in js.lower() and '</style' not in css.lower()
    header = '\n'.join(['  ' + line if line else '' for line in [
        '%s · %s (ECE 2003 Circuit Analysis Lectures)' % (meta['id'], meta['title']),
        'Version: %s' % meta['version'],
        'Released: %s' % meta['released'],
        'Author: Claude Code. Owner: Douglas Jussaume, University of Tulsa ECE.',
        'Built from ece-2003/Circuit_Lectures_src/ with build.py: lecture shell v%s, circuit core v%s%s.' % (shell_v, core_v, mod_note),
    ] + ['Changelog: ' + c for c in meta['changelog']] + ['Model: ' + m for m in meta['model']] + [
        'Narration: en-GB-SoniaNeural, rate -4 %, one mp3 clip per note segment (mono, 24 kHz, 32 kbit/s), embedded as data.',
    ]])
    html = read(shell_dir, 'shell.html')
    for key, val in [('__HEADER__', header), ('__SCRIPT_HASH__', sha256_b64(js)), ('__STYLE_HASH__', sha256_b64(css)),
                     ('__VERSION__', meta['version']), ('__TITLE__', meta['id'] + ' · ' + meta['title']),
                     ('__SHORT__', meta['id']), ('__NSLIDES__', str(len(notes))), ('__SHELL__', shell_v), ('__CORE__', core_v),
                     ('__CSS__', css), ('__JS__', js)]:
        html = html.replace(key, val)
    data = html.encode('utf-8')
    week_dir = os.path.join(HERE, '..', SERIES_DIR, WEEK_DIR % meta['week'])   # one sub-folder per course week
    os.makedirs(week_dir, exist_ok=True)
    out = os.path.join(week_dir, '%s_%s.html' % (meta['stem'], meta['version']))
    with open(out, 'wb') as f:
        f.write(data)
    print('wrote %s: %d bytes, sha256 %s' % (os.path.basename(out), len(data), hashlib.sha256(data).hexdigest()))
    nclips = sum(len(c) for c in clips) + len(branches or {})
    print("  clips %d · script-src 'sha256-%s' · style-src 'sha256-%s'" % (nclips, sha256_b64(js), sha256_b64(css)))


DRAFT = '--draft' in sys.argv

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a != '--draft'] or ['all']
    for name in (LECTURES if names == ['all'] else names):
        build(name)
