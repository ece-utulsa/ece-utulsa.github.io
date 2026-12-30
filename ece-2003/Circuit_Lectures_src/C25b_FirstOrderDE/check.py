import sympy as sp
t,T,F,A=sp.symbols('t T F A',positive=True); n=0
def ok(a,b=True):
    global n; assert sp.simplify(sp.sympify(a)-sp.sympify(b))==0,(a,b); n+=1
def near(a,b,d=.005): 
    global n; assert abs(float(a)-b)<=d+1e-9,(float(a),b); n+=1
def case(a,b,c,x0,sol,at,val):
    ok(sp.diff(sol,t)*a+b*sol,c); ok(sol.subs(t,0),x0); near(sol.subs(t,at),val)
E=sp.exp; R=sp.Rational
case(2,8,12,R(7,2),R(3,2)+2*E(-4*t),R(1,4),2.24); case(R(1,5),1,4,1,4-3*E(-5*t),R(2,5),3.59); case(3,6,6,4,1+3*E(-2*t),R(1,4),2.82); case(R(2,5),1,3,-1,3-4*E(-R(5,2)*t),R(4,5),2.46)
x2=R(3,2)+2*E(-4*t); ok(sp.diff(x2,t),-8*E(-4*t)); ok(R(1,4)*sp.diff(x2,t)+x2,R(3,2)); near((3-4*E(-R(5,2)*t)).subs(t,R(2,5)),1.53); near(1-E(-1).evalf(),.63); near(-1+.632*4,1.53); near(E(-1).evalf(),.37); near(E(-1).evalf(),.368)
g=F+(A-F)*E(-t/T); ok(T*sp.diff(g,t)+g,F); ok(sp.log(g-F),0) if 0 else ok(sp.expand_log(sp.log(E(-t/T)),force=True),-t/T); ok(sp.diff(sp.log(A-F)-t/T,t),-1/T)
u=sp.symbols('u'); ok(sp.diff(sp.log(u-F),u),1/(u-F))
print('math checks hold:',n)
