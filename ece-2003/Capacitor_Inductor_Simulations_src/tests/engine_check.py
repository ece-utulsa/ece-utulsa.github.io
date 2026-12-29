"""Independent check of engine.js: numerical integration of the circuit equations, written from KVL and the element laws only."""
import json,sys,numpy as np
from scipy.integrate import solve_ivp,quad
D=json.load(open(sys.argv[1])); worst={}
def note(k,a,b,scale):
    e=abs(a-b)/max(scale,1e-30); worst[k]=max(worst.get(k,0),e)
def wave(c,t):
    T=c['T'];ph=(t%T)/T;e=c['edge']/T if c['drive']=='x' else 0;d=c['duty'];s=c['shape'];P=c['peak']
    if s=='sine': return P*np.sin(2*np.pi*t/T)
    if s=='triangle': return P*np.interp(ph,[0,.25,.75,1],[0,1,-1,0])
    if s=='ramp': return P*np.interp(ph,[0,.25,.5,.75,1],[0,1,1,0,0])
    if s=='square': return P*(np.interp(ph,[0,e,.5,.5+e,1],[-1,1,1,-1,-1]) if e else (1. if ph<.5 else -1.))
    if s=='pulse': return P*(np.interp(ph,[0,e,d,d+e,1],[0,1,1,0,0]) if e else (1. if ph<d else 0.))
    if s=='sawtooth': return P*(np.interp(ph,[0,1-e,1],[-1,1,-1]) if e else 2*ph-1)
def brk(c,t):
    T=c['T'];e=c['edge']/T if c['drive']=='x' else 0;d=c['duty']
    f={'sine':[0],'triangle':[0,.25,.75],'ramp':[0,.25,.5,.75],'square':[0,e,.5,.5+e],'pulse':[0,e,d,d+e],'sawtooth':[0,1-e]}[c['shape']]
    return sorted({(n+q)*T for n in range(7) for q in f if 0<(n+q)*T<t})
for r in D:
    c=r['c'];k=c['k']
    if r['type']=='sw':
        C=c['kind']=='C'; ev=c['events']
        def seg(pos):
            on=pos=='A';R=c['r']+(0 if on else c['rb']);vs=c['vs'] if on else 0
            # states: x, charge passed, source energy, heat in R
            if C: return lambda t,z:[(vs-z[0])/(R*k),(vs-z[0])/R,vs*(vs-z[0])/R,(vs-z[0])**2/R]
            return lambda t,z:[(vs-R*z[0])/k,z[0],vs*z[0],R*z[0]**2]
        X=max(c['vs'] if C else c['vs']/c['r'],abs(c['x0']))
        for p in r['pts']:
            z=[c['x0'],0,0,0];y=None
            for n,e in enumerate(ev):
                if e['t']>p['t']: break
                t1=min(p['t'],ev[n+1]['t'] if n+1<len(ev) else 3); f=seg(e['pos'])
                if t1>e['t']:
                    z=solve_ivp(f,(e['t'],t1),z,rtol=1e-10,atol=1e-13,method='DOP853').y[:,-1]
                y=k*f(0,z)[0]
            Y=k*max(abs(X)*2/(c['r']*k) if C else X*2*(c['r']+c['rb'])/k,1e-30);W=k*X*X/2
            for key,a,s in(('x',z[0],X),('y',y,Y),('s',k*z[0],k*X),('p',z[0]*y,X*Y),('w',k*z[0]**2/2,W),('q',z[1],k*X if C else X),('src',z[2],2*W),('heat',z[3],2*W)): note('switched '+key,p[key],a,s)
    else:
        P=c['peak'];T=c['T']
        for p in r['pts']:
            t=p['t'];b=brk(c,t)
            if any(abs(t-q)<2e-7 for q in b+[0]): continue
            if c['drive']=='x':
                h=1e-8;x=wave(c,t);y=k*(wave(c,t+h)-wave(c,t-h))/(2*h);X=P;Y=k*P/min(T/4,c['edge']); 
            else:
                q=[0]+b+[t];x=sum(quad(lambda s:wave(c,s),a+1e-15,bb-1e-15,epsabs=1e-13)[0] for a,bb in zip(q,q[1:]))/k;y=wave(c,t);X=P*T/k;Y=P
            for key,a,s in(('x',x,X),('y',y,Y),('s',k*x,k*X),('p',x*y,X*Y),('w',k*x*x/2,k*X*X/2)): note('shaped '+c['drive']+' '+key,p[key],a,s)
for k,v in worst.items(): print(f'{k:20s} {v:.1e}')
print('ALL GOOD' if max(worst.values())<2e-5 else 'PROBLEM')
