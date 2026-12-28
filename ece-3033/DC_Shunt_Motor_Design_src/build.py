#!/usr/bin/env python3
"""Build ece-3033/DC_Shunt_Motor_Design_v<version>.html from this folder.

Usage: python3 build.py            (writes ../DC_Shunt_Motor_Design_v<VERSION>.html)
Inputs: ui/page.html (shell), ui/page.css, engine/*.js (in filename order), ui/views.js, ui/motor_sizes.js, ui/app.js.
The engine files and the page script are joined into one script inside a strict-mode function,
so nothing is left on window. The build is deterministic: the same inputs give the same bytes.
The CSP hashes are recomputed from the final style and script text on every build and printed.
"""
import base64
import glob
import hashlib
import os

HERE = os.path.dirname(os.path.abspath(__file__))
VERSION = 'v0.9.0'
DELIM_WIDTH = 100     # characters in a section delimiter line
DELIM_MIN_RULE = 3    # shortest rule after a long name
OUT = os.path.join(HERE, '..', 'DC_Shunt_Motor_Design_%s.html' % VERSION)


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


def main():
    """Assemble the page, compute the CSP hashes and write the output file."""
    engine = sorted(glob.glob(os.path.join(HERE, 'engine', '*.js')))
    parts = [wrap('ENGINE: ' + os.path.basename(p), read(os.path.relpath(p, HERE))) for p in engine]
    parts.append(wrap('PAGE: views.js', read('ui/views.js')))
    parts.append(wrap('PAGE: motor_sizes.js', read('ui/motor_sizes.js')))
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
