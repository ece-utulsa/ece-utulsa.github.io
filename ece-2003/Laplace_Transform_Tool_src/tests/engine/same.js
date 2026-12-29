// "Check my answer": the student's f(t) against the true F(s); and the 16 ways of typing one F(s)
const E=require('../laplace_engine.js');let bad=0;
const chk=(F,f,want)=>{const r=E.same(E.readF(F),E.transform(E.readf(f)).F);if(r!==want){bad++;console.log('FAIL',F,'|',f,r,want)}};
chk('(4s+60)/(s(s+5))','12-8e^(-5t)','exact');chk('(4s+60)/(s(s+5))','12+8e^(-5t)','no');chk('10s/((s+1)(s+2)(s+3))','-5e^(-t)+20e^(-2t)-15e^(-3t)','exact');
chk('60/((s+1)(s^2+4s+13))','6e^(-t)-6e^(-2t)cos(3t)-2e^(-2t)sin(3t)','exact');chk('-10^4/(s^2+10^4s+10^9)','-0.320e^(-5000t)sin(31225t)','close');chk('-10^4/(s^2+10^4s+10^9)','0.320e^(-5000t)sin(31225t)','no');
chk('5e^(-2s)/(s+1)','5e^(-(t-2))u(t-2)','close');chk('s^3/((s+1)(s+2)(s+3))','delta(t)-0.5e^(-t)+8e^(-2t)-13.5e^(-3t)','exact');chk('s^3/((s+1)(s+2)(s+3))','-0.5e^(-t)+8e^(-2t)-13.5e^(-3t)','no');chk('1/(s^2+4)^2','(sin(2t)-2t cos(2t))/16','exact');
const W=['(2*s+3)/((s+1)*(s+2))','(2s+3)/((s+1)(s+2))','(2s+3)/(s^2+3s+2)','(2*s+3)/(s^2+3*s+2)','(3+2s)/(2+3s+s^2)','(2s+3)/(s²+3s+2)','(s*2+3)/(s^2+s*3+2)','2*(s+1.5)/((s+1)*(s+2))','2(s+1.5)/((s+1)(s+2))','1/(s+1)+1/(s+2)','(2*s+3)/(s*s+3*s+2)','(4*s+6)/(2*(s+1)*(s+2))','(4*s+6)/(2(s+1)(s+2))','(s+3/2)/(0.5*s^2+1.5*s+1)','[2s+3]/[(s+1)(s+2)]','(2s+3) / ((s+1) (s+2))'];
let ok=0;for(const w of W){try{if(E.same(E.readF(W[0]),E.readF(w))==='exact')ok++;else console.log('wrong',w)}catch(e){console.log('refused',w,e.message)}}
console.log('check-my-answer failures',bad,'| ways right',ok,'of',W.length);
for(const x of ['0','1/s(s+2)','(s+1','e^-2t','cos 4t','t/0','1/(1-e^(-s))','s^2/(s+1)','']){try{const r=/t/.test(x)?E.readf(x):E.readF(x);console.log(JSON.stringify(x),'read',r.length&&!/t/.test(x)?E.inverse(r).blocks.length:'')}catch(e){console.log(JSON.stringify(x),'->',e.message)}}
