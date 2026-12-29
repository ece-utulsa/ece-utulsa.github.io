const E=require('../laplace_engine.js');
const show=F=>F.map(r=>(r.t0.zero?'':`e^(-${E.sig(r.t0)}s)·`)+'['+r.N.map(x=>E.sig(x)).reverse()+']/['+r.D.map(x=>E.sig(x)).reverse()+']').join(' + ')||'0';
const sh=h=>h.type==='exp'?`${E.sig(h.c)}·t^${h.n}·e^(${E.sig(h.a)}t)`:`e^(${E.sig(h.a)}t)[${h.P.map(x=>E.sig(x))}|cos + ${h.S.map(x=>E.sig(x))}|sin](${E.sig(h.w)}t)`;
const [,,mode,...L]=process.argv;const fs=require('fs');
for(const c of JSON.parse(fs.readFileSync(L[0]))){let o;const env={a:2,w:4,n:3,A:5};
 try{ if(c.tab==='inv'){const F=E.readF(c.in),r=E.inverse(F),th=E.theorems(F);o=show(F)+'  =>  '+r.blocks.map(b=>(b.t0.zero?'':`@${E.sig(b.t0)} `)+(b.impulse.zero?'':E.sig(b.impulse)+'δ + ')+b.shapes.map(sh).join(' + ')).join(' ; ')+`  | f0 ${th.initial?E.sig(th.initial):th.initialWhy} inf ${th.final?E.sig(th.final):th.finalWhy} span ${E.span(r.poles)}`}
  else if(c.tab==='fwd'){o=show(E.transform(E.readf(c.in,env)).F)}
  else{const F=E.readF(c.in)[0];if(E.poly.deg(F.D)>0)throw new E.ReadError('not a polynomial');const f=E.factor(F.N);o=E.sig(f.lead)+' · '+f.factors.map(({f,m})=>'('+f.map(x=>E.sig(x)).reverse()+')^'+m).join('')} }
 catch(e){ if(!(e instanceof E.ReadError)) throw e; o='REFUSED: '+e.message }
 console.log(c.in,' -> ',o)}
