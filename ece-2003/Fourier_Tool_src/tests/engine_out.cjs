const E=require(require('fs').existsSync(__dirname+'/../approved')?'../approved/src/engine.js':'../mockup/src/engine.js');const o={};
o.series={};for(const k in E.PERIODIC){const S=E.series(E.PERIODIC[k]);o.series[k]={T:S.T,A:S.A,phi:S.phi,rms:S.rms,sum7:[.013,.047,.081].map(t=>E.sum(S,7,t)),v:Array.from({length:1000},(_,i)=>S.v((i+.5)*S.T/1000))};
 const F=E.filtered(S,10e3,1e-6);o.series[k].fA=F.A;o.series[k].fphi=F.phi;}
o.single={};for(const k in E.SINGLE){const x=E.sample(E.SINGLE[k],0,1,2000),X=E.transform(x,2000);o.single[k]={x:[...x],df:X.df,mag:[...X.mag].slice(0,900),ph:[...X.ph].slice(0,900),band30:[...E.bandLimit(X,30)],full:Math.max(...E.bandLimit(X,1000).map((v,i)=>Math.abs(v-x[i])))};}
o.peaks=(X=>E.peaks(X.mag,10).map(p=>[p.k*X.df,p.m]))(E.transform(E.sample(E.SINGLE.rect,0,1,2000),2000));
o.lines=(L=>[L.df,[...L.mag].slice(0,40)])(E.lines(Array.from({length:501},(_,i)=>1+Math.sin(2*Math.PI*5*i*.01+.3)),.01));
o.eq={};for(const [s,p] of [['A*sin(2*pi*f*t + phi)',{A:2,f:3,phi:.4}],['A*(t >= 0 ? 1 : 0)*exp(-a*t)',{A:2,a:3}],['2pi t^2 - 3(t+1)',{}],['-t^2',{}],['sin(20*t)/t',{}],['mod(t,0.3)*u(t-0.2)',{}],['2^-t*min(t,1)',{}]]){const q=E.equation(s,['t','T']);o.eq[s]={ok:q.ok,why:q.why,params:q.params,y:q.ok?[-.1,0,.25,.8].map(E.toFunction(q,p)):0};}
o.bad=['sin(','sin t','2*','a+b+c+d+g','foo(t)','t)','t $ 2','','constructor(t)','x.y'].map(s=>[s,E.equation(s,['t']).why]);
console.log(JSON.stringify(o));
