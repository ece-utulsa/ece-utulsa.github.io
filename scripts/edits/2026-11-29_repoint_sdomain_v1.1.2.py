import sys,re,hashlib,base64
OLD,NEW=sys.argv[1],sys.argv[2]
def blocks(s):
    return [m.group(1) for m in re.finditer(r'<script>(.*?)</script>',s,re.S)]
def h(b): return "'sha256-"+base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode()+"'"
for f in sys.argv[3:]:
    s=open(f,encoding='utf-8',newline='').read()
    before=blocks(s); n=s.count(OLD)
    t=s.replace(OLD,NEW); after=blocks(t)
    assert len(before)==len(after)
    for b,a in zip(before,after):
        if b!=a:
            hb,ha=h(b),h(a)
            assert t.count(hb)==1, (f,'old hash not in CSP')
            t=t.replace(hb,ha); print(f, 'CSP', hb,'->',ha)
    # check every executable script hash present
    for a in after: assert h(a) in t,(f,'missing hash')
    open(f,'w',encoding='utf-8',newline='').write(t)
    print(f,'replaced',n)
