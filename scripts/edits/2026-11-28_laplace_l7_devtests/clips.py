#!/usr/bin/env python3
"""Developer check: clips of v1.3.0 vs v1.2.1 (14 byte-identical, l13 replaced by the committed re-render).
Usage: python3 -I clips.py <v1.2.1.html> <v1.3.0.html> <new_l13.mp3>"""
import base64, hashlib, json, re, sys


def clips(p):
    """name -> decoded bytes of the embedded clips"""
    s = open(p, encoding='utf-8').read()
    d = json.loads(re.search(r'<script type="application/json" id="clip-data">(.*?)</script>', s, re.S).group(1))
    return {k: base64.b64decode(v.split(',', 1)[1]) for k, v in d.items()}


old, new = clips(sys.argv[1]), clips(sys.argv[2])
l13 = open(sys.argv[3], 'rb').read()
same = [k for k in old if old[k] == new[k]]
print('identical clips', len(same), 'of', len(old))
print('changed', [k for k in old if old[k] != new[k]])
print('l13 old', len(old['pfe3_line13.mp3']), hashlib.sha256(old['pfe3_line13.mp3']).hexdigest())
print('l13 new', len(new['pfe3_line13.mp3']), hashlib.sha256(new['pfe3_line13.mp3']).hexdigest(), 'matches committed render:', new['pfe3_line13.mp3'] == l13)
