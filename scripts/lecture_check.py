#!/usr/bin/env python3
"""Automated pre-publish check for an interactive lecture (Interactive Lecture Standard v1.0 §11).

Usage: python3 scripts/lecture_check.py <lecture.html> [--spec <spec.md>] [--index <index.html>] [--ban WORD ...]
Exits non-zero on any failure; a failing check blocks the merge (standard §10 step 5).

Checks
  1  JavaScript syntax of every inline script (node --check)
  2  CSP: every inline script and style has its sha256 in the CSP, and no stale hash is listed; no inline handlers or
     style attributes (the CSP would block them)
  3  no external URLs (XML namespace identifiers are not requests and are allowed)
  4  banned strings: textbook and author names, "homework", "HW", per-course terms ("governor"), plus --ban words
  5  statements hidden after // in JavaScript, and any // in CSS
  6  version agreement: file name, <title>, <meta name="version">, header comment, footer stamp, badge, index card
  7  no speechSynthesis
  8  headless load with zero console errors and no network request, light and dark view   (scripts/lecture_check_browser.js)
  9  at 1366×768: no sideways scroll (slide decks: no scroll at all) and no clipped or overflowing box, on every slide, or
     on a scrolling page at every stage of every player, before and after the check controls are pressed
 10  text contrast ≥ 4.5:1 for every rendered text run (SVG text against the shapes painted behind it)
     Checks 8–10 FAIL when the headless walk could not run: a check that examined nothing never passes (CQ-C3A-018).
 11  the spec's key numbers appear in the file (--spec: the "## Key numbers" table, first column in backticks)
Data URIs (embedded clips) are removed before the text scans.
"""
import argparse
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
BANNED = ['textbook', 'Alexander', 'Sadiku', 'Nilsson', 'Riedel', 'Hayt', 'Kemmerly', 'Irwin', 'Desoer', 'Kuh', 'Ludwig',
          'Bretchko', 'homework', 'HW', 'governor']
NAMESPACES = ['http://www.w3.org/2000/svg', 'http://www.w3.org/1998/Math/MathML', 'http://www.w3.org/1999/xhtml']
VERSION_RE = re.compile(r'_v(\d+\.\d+\.\d+)\.html$')
DATA_URI_RE = re.compile(r'data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+')
SCRIPT_RE = re.compile(r'<script([^>]*)>(.*?)</script>', re.S | re.I)
STYLE_RE = re.compile(r'<style[^>]*>(.*?)</style>', re.S | re.I)
STRING_RE = re.compile(r"'(?:\\.|[^'\\\n])*'|\"(?:\\.|[^\"\\\n])*\"|`(?:\\.|[^`\\])*`|/(?![*/])(?:\\.|\[[^\]\n]*\]|[^/\\\n])+/[gimsuy]*")
CODE_AFTER_COMMENT = [re.compile(p) for p in (r'[;{}]\s*$', r'^\s*(const|let|var|if|for|while|return|function|else)\b',
                                                r'^\s*[\w$.\[\]]+\s*\(.*\)\s*;?\s*$', r'^\s*[\w$.\[\]]+\s*[-+*/]?=[^=]')]


class Report:
    """Collects pass/fail lines for each numbered check."""

    def __init__(self):
        self.fails = 0

    def check(self, num, name, problems):
        """Print the check result; problems is a list of strings (empty = pass)."""
        if problems:
            self.fails += 1
            print('FAIL %2d %s' % (num, name))
            for p in problems[:25]:
                print('        - ' + p)
            if len(problems) > 25:
                print('        … %d more' % (len(problems) - 25))
        else:
            print('pass %2d %s' % (num, name))


def sha(text):
    """CSP hash source of a block's text."""
    return base64.b64encode(hashlib.sha256(text.encode('utf-8')).digest()).decode('ascii')


def executable_scripts(html):
    """Inline scripts the browser runs (no src, JavaScript type)."""
    out = []
    for attrs, body in SCRIPT_RE.findall(html):
        typ = re.search(r'type\s*=\s*["\']([^"\']+)', attrs)
        if 'src=' in attrs or (typ and typ.group(1).lower() not in ('text/javascript', 'module', 'application/javascript')):
            continue
        out.append(body)
    return out


def check_syntax(scripts):
    """1: node --check on each inline script."""
    problems = []
    for k, body in enumerate(scripts):
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
            f.write(body)
        r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
        os.unlink(f.name)
        if r.returncode:
            problems.append('script %d: %s' % (k + 1, r.stderr.strip().splitlines()[-1] if r.stderr.strip() else 'syntax error'))
    return problems


def check_csp(html, scripts, styles):
    """2: CSP hashes match the inline blocks exactly; no inline handlers or style attributes."""
    m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)"', html)
    if not m:
        return ['no Content-Security-Policy meta']
    csp = m.group(1)
    problems = []
    for directive, blocks in (('script-src', scripts), ('style-src', styles)):
        d = re.search(directive + r'([^;]*)', csp)
        listed = set(re.findall(r"'sha256-([A-Za-z0-9+/=]+)'", d.group(1))) if d else set()
        want = set(sha(b) for b in blocks)
        for h in want - listed:
            problems.append('%s is missing the hash of an inline block (sha256-%s)' % (directive, h))
        for h in listed - want:
            problems.append('%s lists a stale hash sha256-%s' % (directive, h))
        if d and ("'unsafe-inline'" in d.group(1) or "'unsafe-eval'" in d.group(1)):
            problems.append(directive + ' allows unsafe-inline or unsafe-eval')
    body = SCRIPT_RE.sub('', STYLE_RE.sub('', html))
    if re.search(r'<[^>]+\son[a-z]+\s*=', body, re.I):
        problems.append('inline event handler attribute (blocked by the CSP)')
    if re.search(r'<[^>]+\sstyle\s*=', body, re.I):
        problems.append('style attribute in the markup (blocked by the CSP)')
    return problems


def check_urls(text):
    """3: no external URL anywhere outside the XML namespace identifiers."""
    t = text
    for ns in NAMESPACES:
        t = t.replace(ns, '')
    return ['external URL: ' + u for u in sorted(set(re.findall(r'(?:https?:)?//[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+[^\s"\'<>)]*', t)))]


def check_banned(text, extra):
    """4: banned words, whole words, case-insensitive (HW is case-sensitive)."""
    problems = []
    for w in BANNED + extra:
        flags = 0 if w == 'HW' else re.I
        for m in re.finditer(r'\b' + re.escape(w) + r'\b', text, flags):
            problems.append('"%s" near: %s' % (w, text[max(0, m.start() - 40):m.end() + 40].replace('\n', ' ')))
    return problems


def check_hidden(scripts, styles):
    """5: code hidden after // on a JavaScript line; any // in CSS."""
    problems = []
    for body in scripts:
        for n, line in enumerate(body.splitlines(), 1):
            bare = STRING_RE.sub('""', line)
            bare = re.sub(r'/\*.*?\*/', '', bare)
            k = bare.find('//')
            if k < 0:
                continue
            after = bare[k + 2:]
            if any(p.search(after) for p in CODE_AFTER_COMMENT):
                problems.append('script line %d: code after //: %s' % (n, line.strip()[:100]))
    for body in styles:
        if '//' in re.sub(r'url\([^)]*\)', '', body):
            problems.append('CSS contains // (rules after it are dead)')
    return problems


def check_version(path, html, index):
    """6: the version stamp agrees in every place it appears."""
    m = VERSION_RE.search(os.path.basename(path))
    if not m:
        return ['file name does not end in _vX.Y.Z.html']
    v = 'v' + m.group(1)
    problems = []
    title = re.search(r'<title>(.*?)</title>', html, re.S)
    if not title or not title.group(1).strip().endswith(v):
        problems.append('<title> does not end with ' + v)
    if '<meta name="version" content="%s">' % v not in html:
        problems.append('<meta name="version"> is not ' + v)
    if not re.search(r'Version:\s*' + re.escape(v) + r'\b', html):
        problems.append('header comment Version: is not ' + v)
    ver = re.search(r'<span id="ver">([^<]*)</span>', html)
    if not ver or not ver.group(1).startswith(v):
        problems.append('footer stamp does not start with ' + v)
    badge = re.search(r'<span class="badge"[^>]*>([^<]*)</span>', html)
    if not badge or not badge.group(1).strip().endswith(v):
        problems.append('visible badge does not end with ' + v)
    if index:
        idx = open(index, encoding='utf-8').read()
        name = os.path.basename(path)
        if name not in idx:
            problems.append('index card does not link ' + name)
    for other in sorted(set(re.findall(r'v\d+\.\d+\.\d+', title.group(1) if title else ''))):
        if other != v:
            problems.append('title carries another version ' + other)
    return problems


def check_spec(spec, text):
    """11: every key number in the spec's Key numbers table appears in the file."""
    src = open(spec, encoding='utf-8').read()
    sec = re.search(r'^## Key numbers\s*$(.*?)(?=^## |\Z)', src, re.M | re.S)
    if not sec:
        return ['spec has no "## Key numbers" section']
    keys = re.findall(r'^\|\s*`([^`]+)`', sec.group(1), re.M)
    if not keys:
        return ['spec Key numbers table lists nothing']
    return ['key number `%s` not found in the file' % k for k in keys if k not in text]


def browser(path):
    """8-10: run the headless walk and turn its report into problem lists (load, layout, contrast, what was walked).
    If the walk did not run, or walked nothing, all three lists carry that failure: checks 9 and 10 never pass unexamined."""
    try:
        r = subprocess.run(['node', os.path.join(HERE, 'lecture_check_browser.js'), path], capture_output=True, text=True, timeout=900)
        out = r.stdout.strip().splitlines()
        rep = json.loads(out[-1]) if out else {'fatal': r.stderr.strip()[-300:] or 'no output'}
    except (ValueError, subprocess.TimeoutExpired) as e:
        rep = {'fatal': str(e)[:300]}
    if 'fatal' not in rep and not rep.get('steps'):
        rep = {'fatal': 'the walk audited nothing'}
    if 'fatal' in rep:
        why = 'NOT RUN: headless walk failed: ' + rep['fatal']
        return [why], [why], [why], 'not run'
    load, layout, contrast = list(rep['errors']), [], []
    for s in rep['steps']:
        a = s['a']
        if a['scroll']:
            layout.append('%s: page scrolls (%s)' % (s['label'], a['scroll']))
        layout += ['%s: clipped %s' % (s['label'], c) for c in a['clipped']]
        contrast += ['%s: %s' % (s['label'], c) for c in a['contrast']]
    return load, layout, contrast, '%s, %d audits' % (rep['units'], len(rep['steps']))


def main():
    """Run every check and exit non-zero on any failure."""
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument('file')
    ap.add_argument('--spec')
    ap.add_argument('--index')
    ap.add_argument('--ban', nargs='*', default=[])
    a = ap.parse_args()
    html = open(a.file, encoding='utf-8').read()
    text = DATA_URI_RE.sub('data:', html)
    scripts, styles = executable_scripts(html), STYLE_RE.findall(html)
    print('lecture_check: ' + os.path.basename(a.file))
    rep = Report()
    rep.check(1, 'JavaScript syntax', check_syntax(scripts))
    rep.check(2, 'CSP hashes', check_csp(html, scripts, styles))
    rep.check(3, 'no external URLs', check_urls(text))
    rep.check(4, 'banned strings', check_banned(text, a.ban))
    rep.check(5, 'nothing hidden after //', check_hidden(executable_scripts(text), STYLE_RE.findall(text)))
    rep.check(6, 'version stamp agrees', check_version(a.file, html, a.index))
    rep.check(7, 'no speechSynthesis', ['speechSynthesis found'] if 'speechSynthesis' in text else [])
    load, layout, contrast, n = browser(a.file)
    rep.check(8, 'headless load, zero console errors (%s)' % n, load)
    rep.check(9, 'no sideways scroll or clipping at 1366×768', layout)
    rep.check(10, 'text contrast ≥ 4.5:1', contrast)
    rep.check(11, 'spec key numbers present', check_spec(a.spec, text) if a.spec else ['no --spec given'])
    print('RESULT: %s (%d failing check%s)' % ('PASS' if not rep.fails else 'FAIL', rep.fails, '' if rep.fails == 1 else 's'))
    sys.exit(1 if rep.fails else 0)


if __name__ == '__main__':
    main()
