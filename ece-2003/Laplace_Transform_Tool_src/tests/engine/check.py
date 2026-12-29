"""Independent check of laplace_engine.js. Right answers come from mpmath (numerical contour residues and direct integration) and sympy, never from the engine."""
import json,random,subprocess,sys,os,re,math
import mpmath as mp, sympy as sp
mp.mp.dps=40; seed=int(sys.argv[1]) if len(sys.argv)>1 else 1; N=int(sys.argv[2]) if len(sys.argv)>2 else 30
random.seed(seed); R=random.randint; H=os.path.dirname(os.path.abspath(__file__))
run=lambda c: json.loads(subprocess.run(['node',H+'/eval.js'],input=json.dumps(c),capture_output=True,text=True,check=True).stdout)
S=sp.symbols('s')
# ---- inverse ----
def lin(r): return 's' if r==0 else '(s+%s)'%r if r>0 else '(s-%s)'%-r
def quad(a,w): return ('(s^2+%s*s+%s)'%(2*a,a*a+w*w) if a>0 else '(s^2%s*s+%s)'%(2*a,a*a+w*w) if a<0 else '(s^2+%s)'%(w*w))
G={'simple':lambda:[lin(r) for r in random.sample(range(0,12),R(1,5))],
 'repeat 2-6':lambda:(lambda a,b:[lin(a)+'^%d'%R(2,6),lin(b)])(*random.sample(range(0,9),2)),
 'pair':lambda:[quad(R(-1,5),R(1,9)),lin(R(1,9))],
 'two pairs':lambda:[quad(R(0,4),R(1,6)),quad(R(5,8),R(1,6))],
 'repeated pair':lambda:[quad(R(0,4),R(1,6))+'^%d'%R(2,4),lin(R(1,5))],
 'decimals':lambda:['(s+%s)'%round(random.uniform(.1,9),2) for _ in range(3)],
 'kHz poles':lambda:['(s+%d)'%(R(1,9)*1000+R(0,9)),'(s+%d)'%(R(11,19)*1000),'s'],
 'fast RLC':lambda:['s','(s^2+%de3*s+%de9)'%(R(1,20),R(1,9))],
 'irrational':lambda:['(s^2+%d*s+%d)'%(R(5,9),R(1,3)),'(s^3+%d*s^2+%d*s+%d)'%(R(2,6),R(1,9),R(1,9))]}
cases=[]
for k,g in G.items():
    for _ in range(N):
        d=g();dD=sp.degree(sp.expand(sp.sympify('*'.join(d).replace('^','**'),rational=True)),S); nd=R(0,min(dD,3))
        num='+'.join('%d*s^%d'%(R(1,20),i) if i else str(R(1,30)) for i in range(nd,-1,-1)); dl=random.choice([0,0,0,R(1,3)])
        cases.append(dict(kind=k,tab='inv',delay=dl,**{'in':('e^(-%d*s)*'%dl if dl else '')+'('+num+')/('+'*'.join(d)+')'}))
def exact(c):
    F=sp.sympify(re.sub(r'e\^\(-\d+\*s\)\*','',c['in']).replace('^','**'),rational=True); n,d=sp.fraction(sp.cancel(F)); P,Nn=sp.Poly(d,S),sp.Poly(n,S); q,r=sp.div(Nn,P)
    f=lambda x:mp.mpf(x.p)/x.q; rc=[f(x) for x in r.all_coeffs()]; L=f(P.LC()); T=[]
    for g,m in sp.sqf_list(P)[1]:
        for z in mp.polyroots([f(x) for x in g.all_coeffs()],maxsteps=800,extraprec=500): T.append((z,m))
    def y(t):
        tot=mp.mpc(0)
        for i,(p,m) in enumerate(T): tot+=mp.taylor(lambda z:mp.polyval(rc,z)/L/mp.fprod((z-u)**k for j,(u,k) in enumerate(T) if j!=i)*mp.exp(z*t),p,m-1)[m-1] if m>1 else mp.polyval(rc,p)/L/mp.fprod((p-u)**k for j,(u,k) in enumerate(T) if j!=i)*mp.exp(p*t)
        return tot.real
    return y,float(f(q.LC())) if not q.is_zero else 0.0,max([abs(z) for z,_ in T]+[mp.mpf('0.5')]),F
ex=[]
for c in cases:
    y,imp,big,F=exact(c); ex.append((y,imp,F)); c['t']=[c['delay']+float(6/big*i/10) for i in range(1,11)]
bad=0; tally={}
for c,(y,imp,F),o in zip(cases,ex,run(cases)):
    e='err' in o and o['err']; w=None
    if not e:
        Y=[y(mp.mpf(t)-c['delay']) for t in c['t']]; pk=max(map(abs,Y)) or 1; w=float(max(abs(a-b) for a,b in zip(o['y'],Y))/pk)
        i=sum(d for _,d in o['d']); e=not w<1e-6 or abs(i-imp)>1e-9*max(1,abs(imp))
        if not c['delay'] and o['th'][0] is not None and not imp: e=e or abs(o['th'][0]-float(sp.limit(S*F,S,sp.oo)))>1e-9*max(1,abs(o['th'][0]))
    t=tally.setdefault(c['kind'],[0,0,0.,0.]); t[0]+=1; t[1]+=bool(e); t[2]=max(t[2],w or 0); t[3]=max(t[3],o['ms'])
    if e and bad<8: bad+=1; print('  FAIL',c['in'],o.get('err'),w)
print('INVERSE'); [print(f'  {k:14} {v[0]:4} tried {v[1]:3} wrong  worst error {v[2]:.1e}  slowest {v[3]:.0f} ms') for k,v in tally.items()]
# ---- forward: typed text and a Python function written side by side ----
def piece():
    a,w,n,A,T,ph=R(0,6)/2,R(1,9),R(0,3),R(1,12),R(0,2),R(0,8)*10
    tt=random.choice(['e','te','sin','cos','esin','ecos','phase','prod','t']); g=lambda t:mp.mpf(1) if t>=T else mp.mpf(0); U='u(t)' if T==0 else 'u(t-%d)'%T; ex='e^(-%st)'%a if a else ''
    X=lambda t:mp.exp(-a*t); m={'e':(ex or '1',lambda t:X(t)),'te':('t^%d%s'%(n,ex) if n else (ex or '1'),lambda t:t**n*X(t)),'sin':('sin(%dt)'%w,lambda t:mp.sin(w*t)),'cos':('cos(%d*t)'%w,lambda t:mp.cos(w*t)),
     'esin':(ex+'sin(%dt)'%w,lambda t:X(t)*mp.sin(w*t)),'ecos':('t*'+ex+'cos(%dt)'%w,lambda t:t*X(t)*mp.cos(w*t)),'phase':('cos(%dt-%d°)'%(w,ph),lambda t:mp.cos(w*t-mp.radians(ph))),'prod':('sin(%dt)*cos(3t)'%w,lambda t:mp.sin(w*t)*mp.cos(3*t)),'t':('t',lambda t:t)}[tt]
    return f'{A}*{m[0]}*{U}',(lambda t,f=m[1],A=A,g=g:A*f(t)*g(t)),T
fc=[];fe=[]
for _ in range(3*N):
    P=[piece() for _ in range(R(1,3))]; fc.append(dict(tab='fwd',s=[1.5,3.0],t=[.31,.9,1.7,2.6,4.2],**{'in':' + '.join(p[0] for p in P)})); fe.append(P)
mp.mp.dps=20; b=0; w1=w2=w3=0
for c,P,o in zip(fc,fe,run(fc)):
    if 'err' in o: b+=1; print('  FAIL',c['in'],o['err']); continue
    f=lambda t:sum(p[1](t) for p in P)
    e1=max(abs(a-f(mp.mpf(t))) for a,t in zip(o['f'],c['t'])); e2=max(abs(x-y) for x,y in zip(o['f'],o['b']))
    e3=max(abs(v-mp.quad(lambda t:f(t)*mp.exp(-s*t),[0,.5,1,1.5,2,2.5,3,4,5,6,8,10,13,17,24,40]))/max(1,abs(v)) for v,s in zip(o['F'],c['s']))
    w1,w2,w3=max(w1,e1),max(w2,e2),max(w3,e3)
    if max(e1,e2,e3)>1e-6: b+=1; print('  FAIL',c['in'],float(e1),float(e2),float(e3))
print(f'FORWARD  {len(fc)} tried {b} wrong  worst: against the integral {float(w3):.1e}, typed function {float(w1):.1e}, there and back {float(w2):.1e}')
# ---- factoring ----
pc=[];pe=[]
for _ in range(3*N):
    P=sp.Integer(R(1,4))
    for _ in range(R(1,3)): P*=random.choice([S+R(-5,9),S**2+R(-4,6)*S+R(1,20),2*S+R(1,7),S**3+R(1,4)*S+R(1,6)])**R(1,2)
    P=sp.Poly(sp.expand(P),S); pc.append(dict(tab='fac',**{'in':str(P.as_expr()).replace('**','^')})); pe.append(sorted([sp.degree(g,S),m] for g,m in sp.factor_list(P)[1]))
# products of cubics with no fraction roots stay whole: the page shows their roots as decimals
norm=lambda L:(sorted(v for v in map(list,L) if v[0]<3),sum(a*b for a,b in L if a>2))
o=run(pc); bf=[(c['in'],x.get('n'),e,x.get('err')) for c,e,x in zip(pc,pe,o) if 'degree 12' not in str(x.get('err')) and (not x.get('ok') or norm(x['n'])!=norm(e))]; print(f'FACTORING {len(pc)} tried {len(bf)} differ from sympy',bf[:4])
# ---- junk must be refused with words, never crash or hang ----
al=list('s t()+-*/^.0123456789e')+['sin(','u(','delta(','^2','(s+1)','e^(','pi','²','°','j','#','1e','--']
jc=[dict(tab=random.choice(['inv','fwd','fac']),s=[1.0],t=[1.0],**{'in':''.join(random.choice(al) for _ in range(R(1,14)))}) for _ in range(150*N)]
o=run(jc); cr=[(c['in'],x['err']) for c,x in zip(jc,o) if str(x.get('err','')).startswith('CRASH')]; slow=max(zip([x['ms'] for x in o],[c['in'] for c in jc])); print(f'JUNK {len(jc)} strings, {sum("err" in x for x in o)} refused, {len(cr)} crashes, slowest {slow[0]:.0f} ms',cr[:4],slow[1])
