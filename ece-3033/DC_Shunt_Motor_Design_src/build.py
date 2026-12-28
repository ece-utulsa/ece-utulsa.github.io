#!/usr/bin/env python3
"""Build ece-3033/DC_Shunt_Motor_Design_v<version>.html from this folder.

Usage: python3 build.py            (writes ../DC_Shunt_Motor_Design_v<VERSION>.html)
Inputs: ui/page.html (shell), ui/page.css, engine/*.js (in filename order), ui/views.js, ui/motor_sizes.js,
        vendor/three.min.js (three.js r160, unmodified; its SHA-256 is checked) with vendor/three.LICENSE,
        ui/motor3d.js, ui/stage3d.js, ui/tour.js and ui/music.js (approved, each in its own function), ui/voice.js,
        ui/intro.js, ui/stepscreen.js with ui/steps.json (approved; the screen's part of it, as STEP_DATA), ui/app.js.
The engine files and the page script are joined into one script inside a strict-mode function,
so nothing is left on window. The build is deterministic: the same inputs give the same bytes.
The CSP hashes are recomputed from the final style and script text on every build and printed.
"""
import base64
import glob
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = 'v0.9.0'
DELIM_WIDTH = 100     # characters in a section delimiter line
DELIM_MIN_RULE = 3    # shortest rule after a long name
OUT = os.path.join(HERE, '..', 'DC_Shunt_Motor_Design_%s.html' % VERSION)
THREE_SHA256 = '170c6789f43217c96b3170f4b42fafe135de7f7cd48497a4218f9757ee1d49fa'   # three.min.js r160 as approved (briefing §12)


def read(name):
    """Text of a file in this folder."""
    with open(os.path.join(HERE, name), encoding='utf-8') as f:
        return f.read()


def sha256_b64(text):
    """CSP hash source value (base64 of the SHA-256 of the UTF-8 text)."""
    return base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode('ascii')


def delimiter(name):
    """Section delimiter in the code-standard form (code_quality_standards_v1 §2.3), padded to DELIM_WIDTH."""
    head = '// \u2500\u2500 ' + name + ' '
    return head + '\u2500' * max(DELIM_MIN_RULE, DELIM_WIDTH - len(head))


def wrap(name, text):
    """A source file inside an opening and a closing delimiter."""
    return delimiter(name) + '\n' + text.rstrip('\n') + '\n' + delimiter('END ' + name)


def library():
    """three.js r160 inside its own function (THREE stays in the tool's scope), with its full MIT licence as a comment."""
    with open(os.path.join(HERE, 'vendor', 'three.min.js'), 'rb') as f:
        raw = f.read()
    got = hashlib.sha256(raw).hexdigest()
    if got != THREE_SHA256:
        raise SystemExit('vendor/three.min.js is not the approved r160 file (sha256 %s)' % got)
    licence = read('vendor/three.LICENSE').rstrip('\n')
    assert '*/' not in licence
    return ('/* three.js r160 (https://threejs.org), used unmodified under this licence:\n\n' + licence + '\n*/\n'
            'const THREE = (function () { const exports = {}, module = { exports }; ' + raw.decode('utf-8') +
            '\nreturn module.exports; }).call({});')


STEP_KEEP = ('step', 'title', 'choice', 'main_view', 'first_impact_view', 'second_impact_view', 'readings')   # steps.json keys the screen reads
VIEW_KEEP = ('heading', 'heading_before', 'heading_after', 'caption_before', 'caption_after', 'by_last_choice_touched')


def step_data():
    """The step screen's part of the approved ui/steps.json, as one constant (pictures' paths and example numbers left out)."""
    steps = json.loads(read('ui/steps.json'))['steps']
    out = []
    for st in steps:
        o = {k: st[k] for k in STEP_KEEP if k in st}
        for k in ('main_view', 'first_impact_view', 'second_impact_view'):
            if o.get(k):
                v = o[k]
                o[k] = dict({q: v[q] for q in VIEW_KEEP if q in v}, after={q: v['after'][q] for q in ('kind', 'view') if q in v['after']})
        o['readings'] = [{q: r[q] for q in ('name', 'unit', 'decimals', 'bar_end', 'color', 'words_under') if q in r} for r in o['readings']]
        out.append(o)
    text = json.dumps(out, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    assert '</' not in text
    return 'const STEP_DATA = Object.freeze(' + text + ');'


def main():
    """Assemble the page, compute the CSP hashes and write the output file."""
    engine = sorted(glob.glob(os.path.join(HERE, 'engine', '*.js')))
    parts = [wrap('ENGINE: ' + os.path.basename(p), read(os.path.relpath(p, HERE))) for p in engine]
    parts.append(wrap('PAGE: views.js', read('ui/views.js')))
    parts.append(wrap('PAGE: motor_sizes.js', read('ui/motor_sizes.js')))
    parts.append(wrap('LIBRARY: three.min.js', library()))
    parts.append(wrap('PAGE: motor3d.js', 'const Motor3D = (function () {\n' + read('ui/motor3d.js') + '\nreturn { Motor, PART, INK }; })();'))
    parts.append(wrap('PAGE: stage3d.js', read('ui/stage3d.js')))
    parts.append(wrap('PAGE: tour.js', 'const Tour = (function () {\n' + read('ui/tour.js') + '\nreturn { HOME, SECTION, STOPS, INTRO, CARRY }; })();'))
    parts.append(wrap('PAGE: music.js', 'const Music = (function () {\n' + read('ui/music.js') + '\nreturn Music; })();'))
    parts.append(wrap('PAGE: voice.js', read('ui/voice.js')))
    parts.append(wrap('PAGE: intro.js', read('ui/intro.js')))
    parts.append(wrap('PAGE: steps.json', step_data()))
    parts.append(wrap('PAGE: stepscreen.js', read('ui/stepscreen.js')))
    parts.append(wrap('PAGE: app.js', read('ui/app.js')))
    js = '\n(function () {\n\'use strict\';\n' + '\n'.join(parts) + '\n})();\n'
    css = read('ui/page.css')
    html = read('ui/page.html')
    assert html.count(VERSION) >= 4, 'version must appear in the header, meta, title and badge'
    assert '</script' not in js.lower() and '</style' not in css.lower()
    html = (html.replace('__SCRIPT_HASH__', sha256_b64(js)).replace('__STYLE_HASH__', sha256_b64(css))
            .replace('__CSS__', css).replace('__JS__', js))
    data = html.encode('utf-8')
    with open(OUT, 'wb') as f:
        f.write(data)
    print('wrote %s: %d bytes, sha256 %s' % (os.path.basename(OUT), len(data), hashlib.sha256(data).hexdigest()))
    print("script-src 'sha256-%s'" % sha256_b64(js))
    print("style-src 'sha256-%s'" % sha256_b64(css))


if __name__ == '__main__':
    main()
