// stdin: JSON cases; stdout: engine values, for the independent Python check
const E=require('../laplace_engine.js');const C=JSON.parse(require('fs').readFileSync(0));
const at=(F,s)=>F.reduce((y,r)=>y+Math.exp(-r.t0.num()*s)*r.N.reduceRight((a,c)=>a*s+c.num(),0)/r.D.reduceRight((a,c)=>a*s+c.num(),0),0);
console.log(JSON.stringify(C.map(c=>{const t0=process.hrtime.bigint();let o;try{
 if(c.tab==='inv'){const r=E.inverse(E.readF(c.in));const th=E.theorems(E.readF(c.in));o={y:c.t.map(r.f),d:r.blocks.map(b=>[b.t0.num(),b.impulse.num()]),th:[th.initial?th.initial.num():null,th.final?th.final.num():null],span:E.span(r.poles,r.blocks.map(b=>b.t0.num()))};}
 else if(c.tab==='fwd'){const T=E.readf(c.in),R=E.transform(T),b=E.inverse(R.F).f,f=E.timeFn(T);o={F:c.s.map(s=>at(R.F,s)),f:c.t.map(f),b:c.t.map(b)};}
 else {const p=E.readPoly(c.in),f=E.factor(p);let q=[f.lead];for(const x of f.factors)for(let i=0;i<x.m;i++)q=E.poly.pmul(q,x.f);o={ok:q.length===p.length&&q.every((x,i)=>x.eq(p[i])),n:f.factors.map(x=>[E.poly.deg(x.f),x.m])};}
 }catch(e){o={err:e instanceof E.ReadError?e.message:'CRASH '+e.stack.slice(0,200)}}
 o.ms=Number(process.hrtime.bigint()-t0)/1e6;return o;})));
