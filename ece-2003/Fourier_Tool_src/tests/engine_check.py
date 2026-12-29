"""Independent check of the mockup's engine with numpy; no code shared."""
import json,sys,math,cmath
import numpy as np
o=json.load(open(sys.argv[1]));pi=math.pi;sq=np.sign
def wave(k,t):
    s=np.sin(2*pi*5*t);f=np.mod(5*t,1)
    return {'square':np.where(f<.5,1,-1),'triangle':2/pi*np.arcsin(s),'sawtooth':2*(5*t-np.floor(5*t+.5)),'pulseTrain':(f<.25)*1.,'halfRectified':np.maximum(s,0),'fullRectified':abs(s),'sine':s,'cosine':np.cos(2*pi*5*t),
     'am':(1+.5*np.sin(4*pi*t))*np.sin(40*pi*t),'pwm':np.where(f<.3+.2*np.sin(2*pi*t),1,-1),'impulseTrain':(np.mod(10*t,1)<.05)*1.}[k]
W=0
for k,s in o['series'].items():
    M=2000000;t=(np.arange(M)+.5)*s['T']/M;x=wave(k,t);A=[x.mean()];P=[None];
    X=np.fft.rfft(x)[:51]/M*np.exp(-1j*pi*np.arange(51)/M)
    amp=np.r_[X[0].real,2*abs(X[1:])];e=np.abs(amp-np.array(s['A'])).max()
    ph=max([abs(cmath.exp(1j*cmath.phase(X[n]))-cmath.exp(1j*s['phi'][n])) for n in range(1,51) if s['phi'][n] is not None and amp[n]>1e-3])
    rms=abs(math.sqrt((x**2).mean())-s['rms']);y=[X[0].real+2*sum((X[n]*cmath.exp(2j*pi*n*tt/s['T'])).real for n in range(1,8)) for tt in(.013,.047,.081)]
    se=max(abs(a-b) for a,b in zip(y,s['sum7']));wv=np.abs(wave(k,(np.arange(1000)+.5)*s['T']/1000)-np.array(s['v'])).max()
    H=1/(1+2j*pi*np.arange(51)/s['T']*1e4*1e-6);fe=max(abs(X[n]*(2 if n else 1)*H[n]-s['fA'][n]*cmath.exp(1j*(s['fphi'][n] or 0))) for n in range(51))
    print(f"{k:14s} amp {e:.1e} phase {ph:.1e} rms {rms:.1e} sum {se:.1e} wave {wv:.1e} filter {fe:.1e}")
cf={'rect':lambda f:.2*np.sinc(.2*f)*np.exp(-1j*pi*f),'gaussian':lambda f:math.sqrt(pi/50)*np.exp(-pi**2*f*f/50)*np.exp(-1j*pi*f),'trianglePulse':lambda f:.1*np.sinc(.1*f)**2*np.exp(-1j*pi*f),
 'exponential':lambda f:np.exp(-2j*pi*f*.2)*(1-np.exp(-.8*(10+2j*pi*f)))/(10+2j*pi*f),'step':lambda f:.5*np.sinc(.5*f)*np.exp(-2j*pi*f*.75),
 'damped':lambda f:np.exp(-2j*pi*f*.1)*20*pi/((5+2j*pi*f)**2+(20*pi)**2)}
for k,F in cf.items():
    s=o['single'][k];f=np.arange(len(s['mag']))*s['df'];X=np.array(s['mag'])*np.exp(1j*np.array(s['ph']));print(k,'transform worst error to',round(f[-1]),'Hz',f"{abs(X-F(f)).max():.1e}",'of',round(max(s['mag']),4))
for k,s in o['single'].items():
    x=np.array(s['x']);N=20000;X=np.fft.fft(x,N);fr=abs(np.fft.fftfreq(N,1/2000));y=np.fft.ifft(np.where(fr<=30+1e-9,X,0)).real[:2000];print(k,'band-limit',f"{abs(y-np.array(s['band30'])).max():.1e}",'full',f"{s['full']:.1e}",end='; ')
t=np.arange(200000)/200000;ph=2*pi*20*t+10/3*(1-np.cos(6*pi*t));fi=np.gradient(ph,t)/2/pi;print('\nFM',fi.min(),fi.max())
print('peaks',[(round(a,2),round(b,4)) for a,b in o['peaks']]);print('lines',o['lines'][0],[ (i,round(v,3)) for i,v in enumerate(o['lines'][1]) if v>.05])
for k,v in o['eq'].items():print(k,v)
print(o['bad'])
