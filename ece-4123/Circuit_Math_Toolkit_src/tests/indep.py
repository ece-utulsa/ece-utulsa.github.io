import json,re,cmath,math,numpy as np
SUP=str.maketrans('⁻⁰¹²³⁴⁵⁶⁷⁸⁹','-0123456789');PRE={'p':1e-12,'n':1e-9,'µ':1e-6,'m':1e-3,'':1,'k':1e3,'M':1e6,'G':1e9}
def rect(t,unit=''):
    t=t.replace('−','-').replace('\u00a0',' ').strip();k=1
    t=re.sub(r'(?<=j)([\d.]+)×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?=\))',lambda m:m[1]+'e'+m[2].translate(SUP),t)
    if unit:
        m=re.search(r' ([pnµmkMG]?)'+unit+'$',t);k=PRE[m[1]];t=t[:m.start()]
    m=re.search(r'×10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)$',t)
    if m:k=10.0**int(m[1].translate(SUP));t=t[:m.start()]
    t=t.strip('()').replace(' ','');m=re.fullmatch(r'(-?[\d.]+(?:e-?\d+)?)?(?:([+-]?)j([\d.]+(?:e-?\d+)?))?',t)
    return complex(float(m[1] or 0),(-1 if m[2]=='-' else 1)*float(m[3] or 0))*k
def safe(b,t):
    try: return rect(b)
    except TypeError: print('unread',repr(b),t); return 0
def val(s,u):
    s=s.replace('−','-');s=re.sub(r'([\d.]+)∠(-?[\d.]+)',lambda m:repr(cmath.rect(float(m[1]),float(m[2])*(math.pi/180 if u=='deg' else 1))),s).replace('47k','47000')
    s=re.sub(r'(?<![\d.)])j([\d.]+)',r'\1j',s);return complex(eval(s))
w=0;n=0;skip=0
for u,a,b,o,k,t in json.load(open('ui_deg.json'))+json.load(open('ui_rad.json')):
    if 'no answer' in t or o in('abs','arg','roots'):skip+=1;continue
    A,B=val(a,u),val(b,u);N=eval(k.replace('−','-')) if o=='pow' else 0
    R={'add':lambda:A+B,'sub':lambda:A-B,'mul':lambda:A*B,'div':lambda:A/B,'par':lambda:0 if A*B==0 else 1/(1/A+1/B),'conj':lambda:A.conjugate(),'recip':lambda:1/A,'pow':lambda:0 if A==0 else cmath.exp(N*cmath.log(A))}[o]()
    name={'add':'A + B','sub':'A − B','mul':'A × B','div':'A ÷ B','par':'A ∥ B','conj':'Conjugate of A','recip':'1 / A'}.get(o) or re.match(r'A to the power ',t)[0]
    body=t[len(name):].split('=')[0]
    if o=='pow':
        lab=t[len(name):];cand=None
        nt={'2':'2','−1':'−1','0.5':'0.5','3':'3','1/3':'0.3333333333','0':'0','7':'7','25':'25','1.5':'1.5'}[k];body=re.split('=|This|A power',lab[len(nt):])[0]
    z=0 if re.match(r'0(?![.\d])',body) else safe(body,t);
    if A.imag==0 and A.real<0 and o=='pow': pass
    e=abs(z-R)/max(abs(R),1e-9 if abs(R)<1e-12 else abs(R));n+=1
    if e>1e-4:print(u,a,b,o,k,t,R)
    w=max(w,e)
print(n,'calculator answers, worst relative difference',w,'(5 digits shown)')
w=0
for M,b,rows,tail in json.load(open('solve_ui.json')):
    x=np.linalg.solve(np.array([[complex(*z) for z in r] for r in M]),np.array([complex(*z) for z in b]))
    unit=rows[0][1][-1]
    for r,z in zip(rows,x): 
        e=abs(rect(r[2],unit)-z)/abs(z);w=max(w,e)
        if e>2e-4:print(r,z)
    assert '✓' in tail or 'differ' in tail,tail
print('solver answers through the page, worst',w)
Y=np.array([[.5-.2j,-.2,-.1],[-.2,.45+.1j,-.25],[-.1,-.25,.6-.15j]]);P=lambda r,a:cmath.rect(r,math.radians(a))
for v in np.linalg.solve(Y,[P(2,0),0,P(1,-45)]):print(abs(v),math.degrees(cmath.phase(v)))
