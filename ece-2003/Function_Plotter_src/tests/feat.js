// known-answer checks of the sampler, surfaces, data and fit
const E=require('../approved/src/engine.js');let ok=0,bad=[];const t=(n,c)=>c?ok++:bad.push(n);
const S=(e,a,b,p={},o={})=>E.sample(E.compile(e),a,b,p,o);const gaps=r=>r.x.filter((_,i)=>r.y[i]!==r.y[i]);
let r=S('tan(x)',-10,10),g=gaps(r);t('tan poles',g.length===6&&g.every(v=>Math.abs(Math.cos(v))<1e-9));
r=S('tan(x)',0,360,{},{deg:true});t('tan deg poles',gaps(r).every(v=>Math.abs((v%180)-90)<1e-6)&&gaps(r).length>=2);
r=S('1/(x-0.123)^2',-3,3);t('even pole',gaps(r).length===1&&Math.abs(gaps(r)[0]-.123)<1e-6);
r=S('exp(-(x-1)^2/0.02)*50',-3,3);t('peak is not a pole',gaps(r).length===0&&Math.max(...r.y)>49.9);
r=S('u(t-1.2345)',0,3);{const i=r.x.findIndex((v,k)=>r.y[k]===1);t('step place',Math.abs(r.x[i]-1.2345)<1e-9&&r.x[i]-r.x[i-1]<1e-9)}
r=S('pulse(t,1,2)',0,3);t('pulse',r.y.filter((v,i)=>i&&v!==r.y[i-1]).length===2);
r=S('ln(x)',-1,1);t('ln edge',Math.min(...r.x.filter((_,i)=>r.y[i]===r.y[i]))<1e-9);
r=S('170cos(377t)',0,.05);t('60 Hz peak',Math.abs(Math.max(...r.y)-170)<1e-6&&Math.abs(Math.min(...r.y)+170)<.05&&Math.abs(r.cycles-3)<.01&&!r.msg);
r=S('170cos(377x)',-10,10);t('60 Hz wide warns',/1,200 cycles/.test(r.msg)&&Math.abs(r.zoom-.05)<1e-4&&Math.min(...r.y)<-169);
for(const [a,b] of [[1e3,1e-6],[4700,1e-5],[10,2.2e-7]]){const T=a*b;r=S('5(1-exp(-t/(R*C)))',0,5*T,{R:a,C:b});let w=0;r.x.forEach((v,i)=>w=Math.max(w,Math.abs(r.y[i]-5*(1-Math.exp(-v/T)))));t('RC '+a,w<1e-12)}
for(const [k,f,ax] of [['saddle',(x,y)=>x*x-y*y],['ripple',(x,y)=>2*Math.sin(2*x)*Math.cos(2*y)],['spiral',(x,y)=>Math.atan2(y,x)+.3*Math.hypot(x,y)],['torus',(x,y)=>Math.sqrt(1-(Math.hypot(x,y)-3)**2)],['paraboloid',(x,y)=>.5*(x*x+y*y)],['gaussian',(x,y)=>5*Math.exp(-(x*x+y*y)/8)],['sinr',(x,y)=>3*Math.sin(Math.hypot(x,y))],['hemisphere',(x,y)=>Math.sqrt(16-x*x-y*y)],['cone',(x,y)=>Math.hypot(x,y)]]){
 const d=E.SURFACES[k],p=Object.fromEntries(Object.entries(d.params).map(([n,q])=>[n,q[0]]));const z=E.surface(d.text,p,[-5,5],[-4,4],41);let w=0,m=0;z.y.forEach((y,i)=>z.x.forEach((x,j)=>{const T=f(x,y),q=z.z[i][j];if((T!==T)!==(q!==q))m++;else if(T===T)w=Math.max(w,Math.abs(T-q))}));t('surface '+k+' '+w+' '+m,w<1e-12&&m===0)}
t('own surface sliders',E.surface('a*x^2+k*y',{a:2,k:3},[0,1],[0,1],3).z[2][0]===3&&E.surface('a*x^2+k*y',{a:2,k:3},[0,1],[0,1],3).params.join()==='a,k');
const p1=E.mergeParams(['a','R'],{a:{value:7,min:0,max:9}});t('sliders keep',p1.a.value===7&&p1.R.value===1);
const c=E.readCSV('a,b\n1,"1,200"\n2,2026-01-02\n3,7 V\n4,5\n');const q=E.pick(c,0,1);t('data',q.y.join()==='1200,5'&&q.unread===2);
const L=E.fitLine([1,2,3],[2,4,6.6]);t('fit',Math.abs(L.m-2.3)<1e-12&&Math.abs(L.b+.4)<1e-12);
for(const s of ['1','4.7k','10u','220n','3.3M','15m'])t('eng '+s,E.formatEng(E.parseEng(s)).replace('µ','u')===s);
for(const s of ['alert(1)','x;alert(1)','constructor(x)','this','window.x','x=>x','`x`','a[0]','__proto__(x)']){let v;try{v=E.compile(s);v=v.run({x:1,a:1},{why:{}})}catch(e){v='refused'}t('hostile '+s,v==='refused'||typeof v==='number'||v===undefined)}
console.log('passed',ok,'failed',bad)
