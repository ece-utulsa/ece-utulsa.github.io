import sympy as sp
t=sp.symbols('t'); E=sp.exp; R=sp.Rational; n=0
def ok(a,b=0):
    global n; assert sp.simplify(sp.sympify(a)-sp.sympify(b))==0,(a,b); n+=1
def ode(x,c1,c0,f,x0,v0,x1=None,x2=None):
    ok(sp.diff(x,t,2)+c1*sp.diff(x,t)+c0*x,f); ok(x.subs(t,0),x0); ok(sp.diff(x,t).subs(t,0),v0)
    if x1 is not None: ok(sp.diff(x,t),x1); ok(sp.diff(x,t,2),x2)
a=2+4*E(-t)-E(-4*t); ode(a,5,4,8,5,0,-4*E(-t)+4*E(-4*t),4*E(-t)-16*E(-4*t)); ok(5*sp.diff(a,t),-20*E(-t)+20*E(-4*t)); ok(4*a,8+16*E(-t)-4*E(-4*t)); ok(4-20+16); ok(-16+20-4); ok(sp.sqrt(R(25,4)-4),R(3,2))
K1,K2=sp.symbols('K1 K2'); s=sp.solve([K1+K2-3,-K1-4*K2],[K1,K2]); ok(s[K1],4); ok(s[K2],-1)
b=3-(2+3*t)*E(-2*t); ode(b,4,4,12,1,1,(1+6*t)*E(-2*t),(4-12*t)*E(-2*t)); ok(4*sp.diff(b,t),(4+24*t)*E(-2*t)); ok(4*b,12-(8+12*t)*E(-2*t)); ok(4+4-8); ok(-12+24-12)
g=(K1+K2*t)*E(-2*t); ok(sp.diff(g,t),K2*E(-2*t)-2*(K1+K2*t)*E(-2*t)); ok(sp.diff(g,t).subs(t,0),K2-2*K1)
ode(3-4*E(-2*t)+2*E(-4*t),6,8,24,1,0); ode(1+(3+9*t)*E(-3*t),6,9,9,4,0); ode(2+E(-2*t)*(-2*sp.cos(4*t)+sp.sin(4*t)),4,20,40,0,8)
for f,v in ((3-4*E(-1)+2*E(-2),1.80),(1+R(15,2)*E(-R(3,2)),2.67),(2+E(-1)*(-2*sp.cos(2)+sp.sin(2)),2.64),(2*sp.sqrt(20),8.94)): assert abs(float(f)-v)<.005; n+=1
assert all(float(sp.diff(b,t).subs(t,k/10))>0 for k in range(60)) and all(float(a.subs(t,k/10))>2 for k in range(60)); n+=2
assert float(E(-4))<.02; n+=1
print('new math checks hold:',n)
