// Test's reference oracle ref.js, copied unchanged from Dropbox 10 Tools/Op-Amp Suite/acceptance_suite_OpAmp_v4.1.0_additions.md
// (section C; Test's session-file SHA-256 f133b1248d114119253b7da4bf26939e71633ba95cfbc762d70d8d1526829c59). Used by longrun.js only.
// Sources: saw 2*frac(ft)-1; pulse +1 for duty else -1; netlists from the suite s2.
const frac=x=>x-Math.floor(x);
function wv(s,t){ if(s.wave==='dc')return s.amp; const p=frac(s.f*t);
 const u={sine:()=>Math.sin(2*Math.PI*p),square:()=>p<.5?1:-1,tri:()=>p<.5?-1+4*p:3-4*p,sawtooth:()=>2*p-1,pulse:()=>p<s.duty/100?1:-1}[s.wave]();
 return s.off+s.amp*u; }
function nodes(c,q,x,vo,vc){ const P=q.p;
 switch(c){case'inv':return[0,(x.vs/P.Rin+vo/P.Rf)/(1/P.Rin+1/P.Rf)];
 case'ninv':return[x.vs*P.R2/(P.R1+P.R2),vo*P.Rin/(P.Rin+P.Rf)];
 case'buf':return[x.vs,vo];
 case'sum':return[0,(x.va/P.Ra+x.vb/P.Rb+x.vc/P.Rc+vo/P.Rf)/(1/P.Ra+1/P.Rb+1/P.Rc+1/P.Rf)];
 case'diff':return[x.vb*P.R4/(P.R3+P.R4),(x.va/P.R1+vo/P.R2)/(1/P.R1+1/P.R2)];
 case'cmp':return[x.vs,x.vr];
 case'sch':return[(vo/P.R1+x.vr/P.R2)/(1/P.R1+1/P.R2),x.vs];
 case'int':return[0,vo+vc];
 case'dif':return[0,((x.vs-vc)/P.Rs+vo/P.Rf)/(1/P.Rs+1/P.Rf)];}}
function dvc(c,q,x,vn,vc){const P=q.p; if(c==='int')return((x.vs-vn)/P.Rin-vc/P.Rf)/P.C; return (x.vs-vc-vn)/(P.Rs*P.C);}
// current out of op-amp output; vcNew, dv = vc(vo)
function io(c,q,x,vo,vc,dvcdt){const P=q.p,[vp,vn]=nodes(c,q,x,vo,vc);let i=vo/q.RL;
 if(c==='inv'||c==='sum'||c==='ninv'||c==='dif')i+=(vo-vn)/P.Rf; if(c==='diff')i+=(vo-vn)/P.R2; if(c==='sch')i+=(vo-vp)/P.R1;
 if(c==='int')i+=-(vc/P.Rf+P.C*dvcdt); return i;}
function simulate(c,q,mode,oa,tEnd,dt,sampleTimes){
 const vs=mode==='ideal'?q.vcc:q.vcc-1.2, cap=c==='int'||c==='dif';
 let t=0,vo=0,vc=0; const out=[]; let k=0;
 const src=t=>{const x={};for(const n in q.s)x[n]=wv(q.s[n],t);return x;};
 const A=oa.aol,wp=2*Math.PI*oa.gbw/A;
 let prev=[t,vo,vc];
 while(k<sampleTimes.length){
  if(sampleTimes[k]<=t+1e-15){ // interpolate
   const [t0,v0,c0]=prev; const a=t>t0?(sampleTimes[k]-t0)/(t-t0):1;
   out.push({vo:v0+a*(vo-v0),vc:c0+a*(vc-c0)}); k++; continue; }
  prev=[t,vo,vc]; const t1=t+dt, x=src(t1), xm=src(t+dt/2);
  // vc update as affine in end vo (backward Euler on midpoint source)
  const vcOf=v=>{ if(!cap)return 0; const [,n0]=nodes(c,q,xm,v,0); const f0=dvc(c,q,xm,n0,0); const [,n1]=nodes(c,q,xm,v,1); const f1=dvc(c,q,xm,n1,1)-f0; return (vc+dt*f0)/(1-dt*f1);};
  const g=v=>{const w=vcOf(v);const [p,n]=nodes(c,q,x,v,w);return p-n;};
  const g0=g(0),g1=g(1)-g0;  // vp-vn = g0 + g1 v
  let v;
  if(mode==='ideal'){
   if(c==='cmp'){const d=x.vs-x.vr; v=d>0?vs:d<0?-vs:vo;}
   else if(c==='sch'){const d=g0+g1*vo; v=d>0?vs:d<0?-vs:vo;}
   else v=Math.max(-vs,Math.min(vs,-g0/g1));
  } else {
   v=(vo+dt*wp*A*g0)/(1+dt*wp*(1-A*g1));
   const iof=u=>{const w=vcOf(u);return io(c,q,x,u,w,cap?(w-vc)/dt:0);};
   const i0=iof(0),i1=iof(1)-i0;
   if(Math.abs(i0+i1*v)>oa.ilim&&i1){const a=(-oa.ilim-i0)/i1,b=(oa.ilim-i0)/i1;v=Math.max(Math.min(a,b),Math.min(Math.max(a,b),v));}
   const dm=oa.sr*dt; if(Math.abs(v-vo)>dm)v=vo+Math.sign(v-vo)*dm;
   v=Math.max(-vs,Math.min(vs,v));
  }
  vc=vcOf(v); vo=v; t=t1;
 }
 return out;
}
module.exports={simulate,wv,nodes};
