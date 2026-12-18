#!/usr/bin/env python3
"""Developer check: v1.1.3 against v1.1.2 — the 16 embedded clips, React, ReactDOM and the style block byte-identical;
the CSP in the file equals the hashes of its inline scripts and style (developer test, not acceptance).
Usage: python3 -I clips.py <v1.1.2.html> <v1.1.3.html>"""
import base64, hashlib, json, re, sys


def parts(p):
    """clip name -> decoded bytes; the three inline scripts; the style; the CSP string"""
    s = open(p, encoding='utf-8').read()
    d = json.loads(re.search(r'<script type="application/json" id="clip-data">(.*?)</script>', s, re.S).group(1))
    clips = {k: base64.b64decode(v.split(',', 1)[1]) for k, v in d.items()}
    scripts = re.findall(r'<script>(.*?)</script>', s, re.S)
    style = re.search(r'<style>(.*?)</style>', s, re.S).group(1)
    csp = re.search(r'http-equiv="Content-Security-Policy" content="([^"]*)"', s).group(1)
    return clips, scripts, style, csp


h = lambda b: "'sha256-" + base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode() + "'"
(oc, os_, ost, _), (nc, ns, nst, ncsp) = parts(sys.argv[1]), parts(sys.argv[2])
same = [k for k in oc if k in nc and oc[k] == nc[k]]
print('clips identical', len(same), 'of', len(oc), '; names equal:', list(oc) == list(nc))
for k in oc:
    print('  ', k, len(nc[k]), hashlib.sha256(nc[k]).hexdigest()[:16])
print('React identical:', os_[0] == ns[0], '; ReactDOM identical:', os_[1] == ns[1], '; style identical:', ost == nst)
want = [h(x) for x in ns]
print('CSP script hashes match the file:', all(w in ncsp for w in want), want)
print('CSP style hash matches:', h(nst) in ncsp)
