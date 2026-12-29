import json,re,cmath,math
from collections import Counter
from rectlib import rect
from mpmath import mp,mpc,mpf
mp.dps=60
def val(s):
    s=s.replace('−','-').replace('10k||4.7k','(1/(1/10000+1/4700))').replace('47k','47000').replace('°','')
    if s=='(1/(1/10000+1/4700))':return 1/(1/mpf(10000)+1/mpf(4700))
    m=re.fullmatch(r'([\d.]+)∠(-?[\d.]+)',s)
    if m: return mpf(m[1])*mp.expjpi(mpf(m[2])/180)
    if s=='1/(4+j3)':return 1/mpc(4,3)
    m=re.fullmatch(r'(-?[\d.]+(?:e-?\d+)?)?\s*([+-]?)\s*(?:j([\d.]+))?',s);im=mpf(m[3] or 0)*(-1 if m[2]=='-' else 1)
    return mpc(mpf(m[1] or 0),im)
class P:   # infix ∥ through | with python precedence is wrong, so formulas are written by hand
    pass
par=lambda *z: mpf(0) if any(x==0 for x in z) else (None if abs(sum(1/x for x in z))<mpf(10)**-20*max(abs(1/x) for x in z) else 1/sum(1/x for x in z))
F={'(A+B)||C':lambda A,B,C:par(A+B,C),'A∥B+C':lambda A,B,C:par(A,B)+C,'A*B/(A+B)':lambda A,B,C:A*B/(A+B),'1/(1/A+1/B+1/C)':lambda A,B,C:1/(1/A+1/B+1/C),'A − B∥C':lambda A,B,C:A-par(B,C),'-A∥B':lambda A,B,C:par(-A,B),'-(A+B)∥C':lambda A,B,C:par(-A-B,C),'A*(-B||C)':lambda A,B,C:A*par(-B,C),'A--B':lambda A,B,C:A+B,'-A':lambda A,B,C:-A,'1/-A':lambda A,B,C:-1/A,'((A-B)||1)*1∠30':lambda A,B,C:par(A-B,1)*mp.expjpi(mpf(1)/6),'A/B/C':lambda A,B,C:A/B/C,'A*B-C*A':lambda A,B,C:A*B-C*A,'(A+j2)*(B-3)':lambda A,B,C:(A+2j)*(B-3),'2*A+C/2':lambda A,B,C:2*A+C/2,'A∥(B+C∥A)':lambda A,B,C:par(A,B+par(C,A)),'((A))':lambda A,B,C:A,'A∥B∥C':lambda A,B,C:par(A,B,C),'a+b*c':lambda A,B,C:A+B*C,'A - A':lambda A,B,C:mpf(0),'5∠30*A':lambda A,B,C:5*mp.expjpi(mpf(1)/6)*A}
ok=0;w=0;stops=Counter();odd=0;errs={}
for r in [x for c in '23456' for x in json.load(open(f'n{c}.json'))]:
    Z=[val(x) for x in r['v']]
    try:
        if r['k']=='form':
            if r['f'] not in F: errs.setdefault(r['f'],Counter())[r['t'][:90]]+=1;continue
            R=F[r['f']](*Z[:3]);big=max(abs(z) for z in Z[:3])
        else:
            big=max(abs(z) for z in Z)
            R=Z[0]
            if r['k']=='par':R=par(*Z)
            else:
                for z in Z[1:]:R={'add':lambda:R+z,'sub':lambda:R-z,'mul':lambda:R*z,'div':lambda:R/z}[r['k']]()
    except (ZeroDivisionError,TypeError): R=None
    if not r['big']:
        why='large' if 'large' in r['t'] else 'small' if 'small' in r['t'] else 'zero' if 'divide' in r['t'] else 'open' if 'open' in r['t'] else r['t']
        good=(R is None and why in('zero','open')) or (R is not None and ((why=='large' and abs(R)>mpf(10)**300) or (why=='small' and abs(R)<mpf(10)**-300)))
        stops[(why,good)]+=1
        if not good:
            odd+=1
            if odd<14:print('ODD stop',r['v'],r['k'],r.get('f'),r['t'],None if R is None else mp.nstr(R,6))
        continue
    if R is None: print('SHOWN but none',r['v'],r['k'],r.get('f'),r['big']);continue
    s=mpc(rect(r['big'][0])); 
    scale=abs(R) if r['k'] not in('add','sub') and r['k']!='form' else max(abs(R),big*mpf(10)**-10)
    e=abs(s-R)/scale if scale else abs(s)
    if e>1.0e-4:
        odd+=1
        if odd<25:print('DIFF',r['v'],r['k'],r.get('f'),r['big'],mp.nstr(R,8),float(e))
    else: ok+=1;w=max(w,e)
print('agree',ok,'worst',float(w),'odd',odd,dict(stops))
for f,c in errs.items():print(repr(f),c.most_common(3))
