import random,subprocess,json,mpmath as mp,math
random.seed(11);mp.mp.dps=30
U=['sin','cos','tan','exp','ln','log','sqrt','abs','atan','sinh','tanh','cbrt','floor','sec','u','asin','cosh','sign','csc','round']
def gen(d):
    k=random.random()
    if d==0 or k<.18: return random.choice(['x','x','a',str(random.randint(1,9)),str(round(random.uniform(.1,5),2)),'pi','e'])
    if k<.5: return '%s%s(%s)'%(random.choice(['','','2','x ']),random.choice(U),gen(d-1))
    if k<.6: return '(%s)^%s'%(gen(d-1),random.choice(['2','3','0.5','(1/3)','-1']))
    if k<.66: return '-'+gen(d-1)
    return '(%s)%s(%s)'%(gen(d-1),random.choice('+-*/')if random.random()<.85 else '',gen(d-1))
import os;os.makedirs("out",exist_ok=True)
E=[(gen(3),round(random.uniform(-6,6),3),round(random.uniform(-3,3),2),random.random()<.3) for _ in range(20000)]
json.dump(E,open('out/fz.json','w'))
js='''const E=require('../approved/src/engine.js'),L=JSON.parse(require('fs').readFileSync('out/fz.json'));process.stdout.write(JSON.stringify(L.map(([e,x,a,d])=>{try{const c=E.compile(e);const y=c.run({x,a},{deg:d,why:{}});return Number.isFinite(y)?y:y===y?'inf':'nan'}catch(q){return 'ERR '+q.message}})))'''
R=json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True).stdout)
import re
def tr(e):
    e=e.replace('^','**');e=re.sub(r'(?<![\w.])(\d+\.?\d*)',r'M("\1")',e)
    e=re.sub(r'\bx (?=[a-z])','x*',e);e=re.sub(r'(M\("[\d.]+"\))(?=[a-z])',r'\1*',e);return e.replace(')(',')*(')
class Bad(Exception):pass
D2=mp.pi/180
def mk(dg):
    i=(lambda v:v*D2) if dg else (lambda v:v);o=(lambda v:v/D2) if dg else (lambda v:v)
    def z(v): 
        if abs(v)<mp.mpf(10)**-26: raise Bad
        return v
    def dom(c,f):
        if not c: raise Bad
        return f()
    pw=lambda v:v
    return dict(M=mp.mpf,sin=lambda v:mp.sin(i(v)),cos=lambda v:mp.cos(i(v)),tan=lambda v:mp.sin(i(v))/z(mp.cos(i(v))),sec=lambda v:1/z(mp.cos(i(v))),csc=lambda v:1/z(mp.sin(i(v))),exp=lambda v:dom(not isinstance(v,mp.mpc) and v<1e4,lambda:mp.exp(v)),ln=lambda v:dom(v>0,lambda:mp.log(v)),log=lambda v:dom(v>0,lambda:mp.log10(v)),sqrt=lambda v:dom(v>=0,lambda:mp.sqrt(v)),abs=lambda v:dom(not isinstance(v,mp.mpc),lambda:abs(v)),atan=lambda v:o(mp.atan(v)),asin=lambda v:dom(abs(v)<=1,lambda:o(mp.asin(v))),sinh=lambda v:dom(abs(v)<1e4,lambda:mp.sinh(v)),cosh=lambda v:dom(abs(v)<1e4,lambda:mp.cosh(v)),tanh=mp.tanh,cbrt=lambda v:mp.sign(v)*mp.cbrt(abs(v)),floor=mp.floor,u=lambda v:mp.mpf(1 if v>=0 else 0),sign=mp.sign,round=lambda v:mp.sign(v)*mp.floor(abs(v)+.5),pi=mp.pi,e=mp.e)
S=[mk(False),mk(True)];ok=nan=dif=0;bad=[]
for (e,x,a,d),y in zip(E,R):
    if isinstance(y,str) and y.startswith('ERR'): bad.append((e,y));continue
    try:
        t=eval(tr(e),{**S[d],'x':mp.mpf(str(x)),'a':mp.mpf(str(a))})
        if isinstance(t,mp.mpc) or not mp.isfinite(t): t=None
        else: t=mp.re(t)
    except (Bad,ZeroDivisionError,ValueError,OverflowError,TypeError): t=None
    if t is None or abs(t)>1e300:
        if isinstance(y,str) : nan+=1
        else: dif+=1;bad.append((e,x,a,d,'mp undefined',y))
        continue
    if isinstance(y,str): dif+=1;bad.append((e,x,a,d,mp.nstr(t,8),y));continue
    if abs(t-y)<=1e-9*max(1,abs(t)): ok+=1
    else: dif+=1;bad.append((e,x,a,d,mp.nstr(t,12),y))
print('agree',ok,'both undefined',nan,'differ',dif,'parse errors',sum(1 for b in bad if len(b)==2));
for b in bad[:25]: print(b)
