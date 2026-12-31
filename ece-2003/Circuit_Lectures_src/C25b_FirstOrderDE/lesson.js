// ── LECTURE PART ─────────────────────────────────────────────────────────────────────────────────
/* The Lecture part as approved (29 Dec 2026): 47 sentences, each with its own equation and picture. Changed from the approved
   page only where marked: recorded clips in place of the browser's voice, mk() in place of the browser's markup parser, the theme kept. */
{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces ---------- */
const i=s=>`<i>${s}</i>`,sb=(a,b)=>`<i>${a}</i><sub>${b}</sub>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`;
const TC=i('T')+'<sub>C</sub>',XF=sb('x','final'),XH=sb('x','h'),XP=sb('x','p'),X0=i('x')+'(0)',dt=i('dt'),DX=fr(i('dx'),dt),DH=fr(i('dx')+'<sub>h</sub>',dt),DP=fr(i('dx')+'<sub>p</sub>',dt);
const st=`<sup>${i('st')}</sup>`,KS=i('Ke')+st,eT=i('e')+`<sup>−${i('t')}/${i('T')}<small>C</small></sup>`,KT=i('K')+eT,m2=`<sup>−2${i('t')}</sup>`,E2=i('e')+m2;
const o=h=>`<span class="o">${h}</span>`,b=h=>`<span class="b">${h}</span>`,r=h=>`<span class="r">${h}</span>`;
const GEN=p('all','',p('tc','',TC)+' '+p('dx','',DX)+' + '+p('x','',i('x'))+' = '+p('f','o',XF));
const SOL=p('s','',i('x')+'('+i('t')+') = '+p('f','o',XF)+' + '+p('k','b',`[${X0} − ${XF}]`)+' '+p('e','',eT));
/* ---------- the derivation: lines that stay beside the graph. [part, id, line] ---------- */
const D=[
[1,'q1',`${TC} ${DX} + ${i('x')} = ${o(XF)}`],[1,'q0',`${TC} = ${i('a')}/${i('b')},&ensp;${o(XF)} = ${i('c')}/${i('b')}`],[1,'q2',`${i('x')} starts at ${r(X0)}`],[1,'q3',`${i('x')} = ${b(XH)} + ${o(XP)}`],[1,'q4',`${TC} ${DP} + ${XP} = ${o(XF)}`],[1,'q5',`${TC} ${DH} + ${XH} = 0`],
[2,'h1',`${TC} ${DH} + ${XH} = 0`],[2,'h2',`try ${XH} = ${b(KS)}`],[2,'h3',`${DH} = ${i('s')} ${b(KS)}`],[2,'h4',`${TC} ${i('s')} ${b(KS)} + ${b(KS)} = 0`],[2,'h5',`(${TC} ${i('s')} + 1) ${b(KS)} = 0`],[2,'h6',`${TC} ${i('s')} + 1 = 0`],[2,'h7',`${i('s')} = −1/${TC}`],[2,'h8',`${XH} = ${b(KT)}`],
[3,'p1',`${TC} ${DP} + ${XP} = ${o(XF)}`],[3,'p2',`try ${XP} = ${i('A')}`],[3,'p3',`${DP} = 0`],[3,'p4',`${TC} · 0 + ${i('A')} = ${o(XF)}`],[3,'p5',`${XP} = ${o(XF)}`],[3,'p6',`${i('x')} = ${o(XF)} + ${b(KT)}`],
[4,'s1',`${i('x')} = ${o(XF)} + ${b(KT)}`],[4,'s2',`at ${i('t')} = 0:&ensp;${i('e')}<sup>0</sup> = 1`],[4,'s3',`${r(X0)} = ${o(XF)} + ${b(i('K'))}`],[4,'s4',`${b(i('K'))} = ${r(X0)} − ${o(XF)}`],[4,'s5',`${i('x')}(${i('t')}) = ${o(XF)} + ${b(`[${X0} − ${XF}]`)} ${eT}`],
[5,'n1',`${TC} = 0.5 s,&ensp;${o(XF)} = 3,&ensp;${r(X0)} = 1`],[5,'n2',`${i('s')} = −1/0.5 = −2`],[5,'n3',`${b(i('K'))} = 1 − 3 = −2`],[5,'n4',`${i('x')} = [3 − 2${E2}] ${i('u')}(${i('t')})`],[5,'n5',`check:&ensp;${DX} = 4${E2}`],[5,'n6',`0.5(4${E2}) + 3 − 2${E2} = 3`]];
/* ---------- the script: one entry = one spoken sentence, one equation, one graph ---------- */
const K0=[2,1,-1,-2],Z={tl:0,pic:0,y0:0,y1:0,y2:0,y3:0,big:0,sep:0,fmly:0,alg:0,es0:0,ax:0,lt:0,tt:0,tk:0,fl:0,fy:3,yf:0,ys:0,dot:0,two:0,twt:0,q:0,g3:0,g0:0,l0:0,awn:0,aw1:0,aw2:0,a1:0,one:0,ont:0,de:0,es:0,e2:0,m1:0,m2:0,m5:0,fam:0,sp:0,kl:0,end:0,lift:0,al:0,ay:4.2,gap:0,gk:0,ours:0,sol:0,run:0,rop:0,ck:0,r63:0};
const H={tl:1,pic:1},Q={ax:1,lt:1,fl:1,yf:1,dot:1,ys:1},N={ax:1,lt:1,tt:1},C={...N,one:1,ont:1},F={...C,fam:1,sp:1,kl:1},G={...N,fl:1,yf:1,dot:1,ys:1,lift:3,ours:1,fam:.16,one:.16,sp:1,ont:1},X={ax:1,tk:1,fl:1,dot:1};
const PARTS=['History','The question','Homogeneous part','Particular part','The start','Example'];
const S=[
[0,'The method in this lesson comes from Euler.','The method in this lesson comes from Oiler.',[p('x','',i('x')),p('d','',DX)],'x d','',{...H}],
[0,'Before him, in 1691, Leibniz solved some equations by separating the variables and integrating.','Before him, in 16 91, Leibniz solved some equations by separating the variables and integrating.',[p('a','','∫ '+i('f')+'('+i('x')+') '+i('dx')+' = ∫ '+i('g')+'('+i('t')+') '+dt)],'a','',{...H,y0:1,sep:1}],
[0,'Euler learned from Bernoulli in Basel, and he wanted one way for a whole family of equations.','Oiler learned from Bernoulli in Basel, and he wanted one way for a whole family of equations.',[p('x','',i('a')+' '+DX+' + '+i('b')+i('x')+' = 0'),p('y','',i('a')+' '+fr(i('d')+'<sup>2</sup>'+i('x'),i('dt')+'<sup>2</sup>')+' + '+i('b')+' '+DX+' + '+i('c')+i('x')+' = 0')],'x y','',{...H,y0:1,fmly:1}],
[0,'In 1731, in a letter, he used <i>e</i> for the number 2.718, and we still do.','In 17 31, in a letter, he used the letter ee for the number 2.718, and we still do.',[p('e','',i('e')+' = 2.718…')],'e','',{...H,y0:1,y1:1,big:1}],
[0,'In 1739 he wrote to Bernoulli with his idea: put an exponential into the equation.','In 17 39 he wrote to Bernoulli with his idea. Put an exponential into the equation.',[p('e','',i('x')+' = '+i('e')+st)],'e','',{...H,y0:1,y1:1,y2:1,es0:1}],
[0,'The derivative of an exponential is itself, times a number, so calculus turns into algebra.','The derivative of an exponential is itself, times a number, so calculus turns into algebra.',[p('e','',fr(i('d'),dt)+i('e')+st+' = '+i('s')+' '+i('e')+st)],'e','',{...H,y0:1,y1:1,y2:1,alg:1},{alg:[2600,900]}],
[0,'It was in print by 1743, and we still solve circuits this way.','It was in print by 17 43, and we still solve circuits this way.',[p('e','',i('x')+' = '+i('e')+st)],'e','',{...H,y0:1,y1:1,y2:1,y3:1,alg:1}],
[1,'This is a first-order differential equation.','This is a first order differential equation.',[GEN],'all','q1',{ax:1,lt:1}],
[1,'When <i>x</i> stops changing, its derivative is zero, and <i>x</i> equals the right side: the final value.','When ex stops changing, its derivative is zero, and ex equals the right side, the final value.',[p('q','',TC+' · '+p('d','','0')+' + '+i('x')+' = '+p('f','o',XF))],'d f','q1',{ax:1,lt:1,fl:1,yf:1},{fl:[2600,900],yf:[3000,700]}],
[1,'The number in front of the derivative, with <i>x</i> standing alone, is the time constant.','The number in front of the derivative, with ex standing alone, is the time constant.',[GEN],'tc','q1',{ax:1,lt:1,fl:1,yf:1}],
[1,'If <i>x</i> has a number in front, first divide every term by it.','If ex has a number in front, first divide every term by it.',[p('g','',i('a')+' '+DX+' + '+i('b')+i('x')+' = '+i('c')),p('h','',fr(i('a'),i('b'))+' '+DX+' + '+i('x')+' = '+fr(i('c'),i('b')))],'g h','q0',{ax:1,lt:1,fl:1,yf:1}],
[1,'The time constant is a time: seconds, times <i>x</i> per second, gives the units of <i>x</i>.','The time constant is a time. Seconds, times ex per second, gives the units of ex.',[p('tc','',TC+' '+DX),p('u','','seconds × '+fr(i('x'),'second')+' = '+i('x'))],'tc u','q1',{ax:1,lt:1,fl:1,yf:1}],
[1,'It sets how quickly <i>x</i> changes: a small one is quick, and a large one is slow.','It sets how quickly ex changes. A small one is quick, and a large one is slow.',[GEN],'tc','q1',{ax:1,lt:1,fl:1,yf:1,two:1,twt:1},{twt:[1400,4600,1]},{twt:0}],
[1,'We know where <i>x</i> starts, and we want <i>x</i> at every time after that.','We know where ex starts, and we want ex at every time after that.',[p('i','r',X0),p('q','',i('x')+'('+i('t')+') = ?')],'i q','q2',{...Q,q:1},{two:[0,500],q:[2300,800]}],
[1,'We build <i>x</i> from two parts: a particular part that fits the right side, and a homogeneous part that lets us match the start.','We build ex from two parts. A particular part that fits the right side, and a homogeneous part that lets us match the start.',[p('t','',i('x')+' = '+b(XH)+' + '+o(XP))],'t','q3',{...Q}],
[1,'On the left side, the particular part gives the final value, and the homogeneous part gives zero.','On the left side, the particular part gives the final value, and the homogeneous part gives zero.',[p('a','',TC+' '+DP+' + '+XP+' = '+o(XF)),p('b','',TC+' '+DH+' + '+XH+' = 0')],'a b','q4 q5',{...Q,g3:1,g0:1},{g3:[1300,600],g0:[3900,600]}],
[1,'The derivative of a sum is the sum of the derivatives, so the two add, and together they give the final value.','The derivative of a sum is the sum of the derivatives, so the two add, and together they give the final value.',[p('t','',TC+' ('+DP+' + '+DH+') + '+XP+' + '+XH+' = '+o(XF)+' + 0')],'t','q3 q4 q5',{...Q,g3:1,g0:1}],
[2,'First the homogeneous part: with zero on the right, only <i>x</i><sub>h</sub> and its own derivative are left.','First, the homogeneous part. With zero on the right, only ex aitch and its own derivative are left.',[p('h','',TC+' '+DH+' + '+XH+' = '+p('z','','0'))],'h','h1',{...N,fl:1,fy:0,l0:1},{fy:[900,1700],l0:[2900,600]}],
[2,'Move <i>x</i><sub>h</sub> across: the derivative has the opposite sign, so <i>x</i><sub>h</sub> always heads back to zero.','Move ex aitch across. The derivative has the opposite sign, so ex aitch always heads back to zero.',[p('m','',TC+' '+DH+' = −'+XH)],'m','h1',{...N,awn:1,aw1:1},{aw1:[2400,900],awn:[3000,900]}],
[2,'And the speed follows the size: at half the size, it falls half as fast. That is a decaying exponential.','And the speed follows the size. At half the size, it falls half as fast. That is a decaying exponential.',[p('m','',TC+' '+DH+' = −'+XH)],'m','h1',{...C,aw1:1,aw2:1,a1:1,de:1},{ont:[300,2300],aw2:[2400,700],a1:[2500,700],de:[5300,800]},{ont:0}],
[2,'So try <i>K</i> times <i>e</i> to the <i>st</i>, and find the numbers <i>K</i> and <i>s</i>.','So try kay, times ee to the ess tee, and find the numbers kay and ess.',[p('x','b',XH+' = '+KS)],'x','h2',{...C,es:1}],
[2,'Its derivative is itself, times <i>s</i>.','Its derivative is itself, times ess.',[p('x','',DH+' = '+i('s')+' '+b(KS))],'x','h3',{...C,es:1}],
[2,'Put both into the equation.','Put both into the equation.',[p('x','',TC+' '+i('s')+' '+b(KS)+' + '+b(KS)+' = 0')],'x','h4',{...C,es:1}],
[2,'<i>Ke</i><sup><i>st</i></sup> is in both terms, so take it out.','Kay, ee to the ess tee is in both terms, so take it out.',[p('x','','('+TC+' '+i('s')+' + 1) '+p('k','b',KS)+' = 0')],'k','h5',{...C,es:1}],
[2,'The exponential is never zero, and <i>K</i> = 0 gives only zero, so the bracket is zero: the characteristic equation.','The exponential is never zero, and kay equal to zero gives only zero, so the bracket is zero. This is the characteristic equation.',[p('x','',TC+' '+i('s')+' + 1 = 0')],'x','h6',{...C,es:1}],
[2,'So <i>s</i> is negative 1 over the time constant.','So ess is negative 1 over the time constant.',[p('x','',i('s')+' = −'+fr('1',TC))],'x','h7',{...C,es:1}],
[2,'That gives the homogeneous part, and it dies away.','That gives the homogeneous part, and it dies away.',[p('x','',XH+' = '+b(KT))],'x','h8',{...C,e2:1}],
[2,'After one time constant, 37 percent of it is left; after two, 14 percent; after five, less than 1.','After one time constant, 37 percent of it is left. After two, 14 percent. After five, less than 1.',[p('a','',i('e')+'<sup>−1</sup> = 0.37'),p('b','',i('e')+'<sup>−2</sup> = 0.14'),p('c','',i('e')+'<sup>−5</sup> = 0.007')],'a b c','h8',{...C,e2:1,m1:1,m2:1,m5:1},{m1:[700,700],m2:[3400,700],m5:[5400,700]}],
[2,'<i>K</i> can be any number, so this is a whole family of curves, and every one dies to zero.','Kay can be any number, so this is a whole family of curves, and every one dies to zero.',[p('x','',XH+' = '+p('k','b',i('K'))+' '+eT)],'k','h8',{...F,end:1},{sp:[700,2300],kl:[2800,700],fam:[700,500],end:[4600,700]}],
[3,'Now the particular part: bring back the right side.','Now the particular part. Bring back the right side.',[p('x','',TC+' '+DP+' + '+XP+' = '+p('f','o',XF))],'f','p1',{...F,fl:1,yf:1},{fy:[900,1500]},{fy:0}],
[3,'The right side is a constant, so try a constant, <i>A</i>.','The right side is a constant, so try a constant, A.',[p('x','',XP+' = '+i('A'))],'x','p2',{...F,fl:1,yf:1,al:1},{al:[1500,700]}],
[3,'The derivative of a constant is zero.','The derivative of a constant is zero.',[p('x','',DP+' = 0')],'x','p3',{...F,fl:1,yf:1,al:1}],
[3,'So <i>A</i> has to be the final value.','So A has to be the final value.',[p('x','',TC+' · 0 + '+i('A')+' = '+p('f','o',XF)),p('y','o',XP+' = '+XF)],'x y','p4 p5',{...F,fl:1,yf:1,al:1,ay:3},{ay:[500,1300]}],
[3,'Add the two parts, and every curve slides up onto the final value.','Add the two parts, and every curve slides up onto the final value.',[p('t','',i('x')+' = '+o(XF)+' + '+b(KT))],'t','p6',{...F,fl:1,yf:1,lift:3,end:1},{lift:[1000,2300],end:[3300,500]}],
[4,'All of these curves solve the equation, but only one has our start.','All of these curves solve the equation, but only one has our start.',[p('t','',i('x')+' = '+o(XF)+' + '+b(KT)),p('i','r',X0)],'i','s1',{...G},{dot:[2400,600],ys:[2400,600],fam:[2400,800],one:[2400,800]}],
[4,'At time zero, the exponential is 1.','At time zero, the exponential is 1.',[p('e','',i('e')+'<sup>0</sup> = 1')],'e','s2',{...G}],
[4,'So <i>x</i>(0) is the final value plus <i>K</i>.','So ex of zero is the final value, plus kay.',[p('k','',r(X0)+' = '+o(XF)+' + '+b(i('K')))],'k','s3',{...G,gap:1},{gap:[900,1200]}],
[4,'That makes <i>K</i> the start minus the final value: the gap between them.','That makes kay the start, minus the final value, the gap between them.',[p('k','',b(i('K'))+' = '+r(X0)+' − '+o(XF))],'k','s4',{...G,gap:1,gk:1}],
[4,'Put <i>K</i> in, and this is the general solution: any time constant, any final value, any start.','Put kay in, and this is the general solution. Any time constant, any final value, any start.',[SOL],'s','s5',{...G,fam:0,one:0,gap:1,gk:1,sol:1},{sol:[900,3000]},{sol:0}],
[4,'It ends at the final value, the exponential starts as the gap, and the time constant sets how fast the gap closes.','It ends at the final value, the exponential starts as the gap, and the time constant sets how fast the gap closes.',[SOL],'f k e','s5',{...G,fam:0,one:0,ours:0,gap:1,sol:1,run:1,rop:1},{run:[2600,3800,1]},{run:0}],
[5,'Now an example: a time constant of 0.5 seconds, a final value of 3, and a start of 1.','Now an example. A time constant of 0.5 seconds, a final value of 3, and a start of 1.',[p('all','','0.5 '+DX+' + '+i('x')+' = '+o('3')),p('i','r',X0+' = 1')],'all i','n1',{...X}],
[5,'<i>s</i> is negative 1 over 0.5, which is negative 2.','Ess is negative 1 over 0.5, which is negative 2.',[p('x','',i('s')+' = −'+fr('1','0.5')+' = −2')],'x','n2',{...X}],
[5,'<i>K</i> is 1 minus 3, which here is negative 2 as well.','Kay is 1 minus 3, which here is negative 2 as well.',[p('x','b',i('K')+' = 1 − 3 = −2')],'x','n3',{...X,gap:1}],
[5,'So <i>x</i> is [3 − 2<i>e</i><sup>−2<i>t</i></sup>] <i>u</i>(<i>t</i>).','So ex is 3, minus 2, ee to the negative 2 tee, all times you of tee.',[p('x','r',i('x')+' = [3 − 2'+E2+'] '+i('u')+'('+i('t')+')')],'x','n4',{...X,gap:1,sol:1},{sol:[600,3000]},{sol:0}],
[5,'To check it, take the derivative: 4<i>e</i><sup>−2<i>t</i></sup>.','To check it, take the derivative. 4, ee to the negative 2 tee.',[p('x','',DX+' = (−2)(−2)'+E2+' = 4'+E2)],'x','n5',{...X,sol:1}],
[5,'Put it back: the exponentials cancel, and 3 is left, the right side.','Put it back. The exponentials cancel, and 3 is left, the right side.',[p('x','','2'+E2+' + 3 − 2'+E2+' = '+o('3'))],'x','n6',{...X,sol:1,ck:1},{ck:[700,1500]}],
[5,'After one time constant, 37 percent of the gap is left, so <i>x</i> has covered 63 percent and is 2.26.','After one time constant, 37 percent of the gap is left, so ex has covered 63 percent, and is 2.26.',[p('v','',i('x')+'(0.5) = 3 − 2'+i('e')+'<sup>−1</sup> = 2.26')],'v','n4',{...X,sol:1,r63:1}]
];
/* ---------- the graph, drawn from numbers ---------- */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#ff6a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6ea2ff',or:'#ff8c1a',ot:'#ffa650',red:'#ff5a5a',vio:'#d08cff',gr:'#4fd08a'}};
function graph(s,W,H,th,live){
 const c=PAL[th],fs=Math.max(14,Math.min(21,W/(s.tl>.5?50:38))),L=fs*3.1,R=W-20,T=fs*1.5,B=H-fs*2.1,X=t=>L+(R-L)*t/2.6,Y=v=>B-(B-T)*(v+2.5)/7.75,E=Math.exp,w=Math.max(4.5,Math.min(7,W/130)),sm=W<460;
 let o='';const n=v=>v.toFixed(1),a=k=>`opacity="${Math.max(0,Math.min(1,k)).toFixed(3)}"`;
 const tx=(x,y,str,{z=1,f=c.ink,an='start',op=1,wt=700,halo=1}={})=>{if(op<=.01)return'';const q=fs*z,sub=str.replace(/([\^_])\{([^}]*)\}/g,(m,k,v)=>`<tspan dy="${n(k==='^'?-q*.36:q*.2)}" font-size="${n(q*.72)}">${v}</tspan><tspan dy="${n(k==='^'?q*.36:-q*.2)}" font-size="${n(q)}">\u200b</tspan>`),t=`x="${n(x)}" y="${n(y)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${n(q)}" font-weight="${wt}" text-anchor="${an}"`;return `<g ${a(op)}>${halo?`<text ${t} stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}" aria-hidden="true">${sub}</text>`:''}<text ${t} fill="${f}">${sub}</text></g>`};
 const ln=(x1,y1,x2,y2,f,k,op=1,d='')=>op>.01?`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${k}" stroke-linecap="${d?'butt':'round'}" ${d?`stroke-dasharray="${d}"`:''} ${a(op)}/>`:'';
 const dt=(x,y,r,f,op=1)=>op>.01?`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${a(op)}/>`:'';
 const cv=(f,t1,col,k,op=1)=>{if(op<=.01||t1<=.004)return'';let d='';for(let j=0;j<=90;j++){const t=t1*j/90;d+=(j?'L':'M')+n(X(t))+' '+n(Y(f(t)))}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(k)}" stroke-linecap="round" stroke-linejoin="round" ${a(op)}/>`};
 const ar=(x,y1,y2,col,op)=>{if(op<=.01)return'';const y=y1+(y2-y1)*op,q=Math.sign(y2-y1),h=w*2.3;return ln(x,y1,x,y-q*h,col,w)+`<path d="M${n(x-h*.8)} ${n(y-q*h)}H${n(x+h*.8)}L${n(x)} ${n(y)}Z" fill="${col}"/>`};
 /* history: Euler's portrait and a line of dates */
 if(s.tl>.01){const ph=Math.min(H-fs*4.2,sm?H*.36:H*.86),pw=ph*.7735,px=sm?(W-pw)/2:12,py=T*.6,lx=sm?14:px+pw+fs*2,ly=sm?H*.76:Y(-.35),cx=(lx+R)/2,xs=[.1,.37,.64,.91].map(u=>lx+(R-lx)*u),yr=(k,q,y,l1,l2,col)=>dt(xs[q],ly,fs*.55,col,k*s.tl)+tx(xs[q],ly-fs*1.1,y,{z:sm?1.05:1.75,an:'middle',op:k*s.tl,f:col})+tx(xs[q],ly+fs*1.75,l1,{an:'middle',op:k*s.tl,z:sm?.72:.92})+tx(xs[q],ly+fs*2.95,l2,{an:'middle',op:k*s.tl,z:sm?.72:.92});
  if(s.pic>.01){const k=s.pic*s.tl;o+=`<g ${a(k)}>`+(PORTRAIT?(graph.box={x:px,y:py,w:pw,h:ph,k},live)?'':`<image href="${PORTRAIT}" x="${n(px)}" y="${n(py)}" width="${n(pw)}" height="${n(ph)}" preserveAspectRatio="xMidYMid slice"/>`:`<rect x="${n(px)}" y="${n(py)}" width="${n(pw)}" height="${n(ph)}" fill="none" stroke="${c.ink}" stroke-width="3" stroke-dasharray="10 8"/>`)+'</g>'+(PORTRAIT?'':tx(px+pw/2,py+ph/2-fs*.5,'Portrait of Euler',{an:'middle',op:k,z:sm?.72:1})+tx(px+pw/2,py+ph/2+fs*.9,'is loading…',{an:'middle',op:k,z:sm?.72:1}))+(sm?tx(px+pw+8,py+fs*1.1,'Euler',{op:k,z:.95,wt:700})+tx(px+pw+8,py+fs*2.5,'by J. E. Handmann,',{op:k,z:.8,wt:600})+tx(px+pw+8,py+fs*3.8,'1753, Kunstmuseum',{op:k,z:.8,wt:600})+tx(px+pw+8,py+fs*5.1,'Basel',{op:k,z:.8,wt:600}):tx(px,py+ph+fs*1.3,'Euler, by J. E. Handmann, 1753',{op:k,z:.95,wt:600})+tx(px,py+ph+fs*2.6,'Kunstmuseum Basel',{op:k,z:.95,wt:600}))}
  o+=ln(lx,ly,R,ly,c.ink,4,s.tl)+yr(s.y0,0,'1691','Leibniz','separates',c.vio)+yr(s.y1,1,'1731','Euler','writes e',c.gr)+yr(s.y2,2,'1739','his letter to','Bernoulli',c.blue)+yr(s.y3,3,'1743','in','print',c.red);
  const by=sm?H*.59:Y(3.1),bz=sm?1.5:3.4;o+=tx(cx,by,'x side = t side',{z:sm?1.3:2.4,an:'middle',f:c.vio,op:s.sep*s.tl})+tx(cx,by,'one method, many equations',{z:sm?1:1.6,an:'middle',f:c.blue,op:s.fmly*s.tl})+tx(cx,by,'e = 2.718…',{z:sm?1.4:2.8,an:'middle',f:c.gr,op:s.big*s.tl})+tx(cx,by,'x = e^{st}',{z:bz,an:'middle',f:c.blue,op:s.es0*s.tl});
  const g=s.alg*s.tl,u=(R-lx),z=sm?1.05:1.75;o+=tx(cx-u*.09,by,'calculus',{z,an:'end',op:g,f:c.vio})+tx(cx+u*.11,by,'algebra',{z,op:g,f:c.blue});if(g>.01){const y=by-fs*.6,x1=cx-u*.065,x2=x1+u*.15*g,h=w*2.2;o+=ln(x1,y,x2-h,y,c.ink,w,g)+`<path d="M${n(x2-h)} ${n(y-h*.8)}V${n(y+h*.8)}L${n(x2)} ${n(y)}Z" fill="${c.ink}" ${a(g)}/>`}}
 /* axes: letters first, numbers in the example */
 if(s.tk>.01)for(let v=-2;v<=5;v++)o+=(v?ln(L,Y(v),R,Y(v),c.grid,1.5,s.tk):'')+(v?tx(L-fs*.8,Y(v)+fs*.35,(v<0?'−':'')+Math.abs(v),{an:'end',op:s.tk,wt:600,halo:0}):'');
 const tq=Math.max(s.tk,s.tt);for(let j=1;j<=5;j++)o+=ln(X(j/2),T,X(j/2),B,c.grid,1.5,tq);
 if(s.ax>.01){o+=ln(L,Y(0),R,Y(0),c.ink,3.5,s.ax)+ln(L,B,L,T-fs*.5,c.ink,3.5,s.ax)+tx(L+fs*.6,T-fs*.2,'x',{op:s.ax})+tx(L-fs*.8,Y(0)+fs*.35,'0',{an:'end',op:s.ax,wt:600,halo:0})+tx(R,Y(0)+fs*1.35,'t',{an:'end',op:s.ax*(1-s.tk)})+tx(R,Y(0)+fs*1.35,'t, seconds',{an:'end',op:s.tk});
  for(let j=1;j<=5;j++)o+=ln(X(j/2),Y(0)-6,X(j/2),Y(0)+6,c.ink,3,tq)+tx(X(j/2),B+fs*1.45,(j/2).toFixed(1),{an:'middle',op:s.tk,wt:600,halo:0})+tx(X(j/2),B+fs*1.45,(j>1?j+' ':'')+'T_{C}',{an:'middle',op:s.tt,wt:600,halo:0})}
 const ly=Y(s.fy);
 o+=ln(L,ly,R,ly,c.or,w,s.fl)+tx(L-fs*.45,Y(3)+fs*.3,'x_{final}',{an:'end',f:c.ot,op:s.yf*s.lt*(s.fy>2.9?1:0),halo:0})+tx(L-fs*.75,Y(1)+fs*.3,'x(0)',{an:'end',f:c.red,op:s.ys*s.lt,halo:0});
 if(s.l0>.01)o+=tx(R-6,Y(0)-fs*.7,'zero on the right',{an:'end',f:c.ot,op:s.l0});
 o+=tx(X(.5),Y(3)-fs*.6,'left side gives x_{final}',{f:c.ot,op:s.g3})+tx(X(.5),Y(0)-fs*.6,'left side gives 0',{f:c.blue,op:s.g0});
 /* two time constants */
 if(s.two>.01){const q=s.twt*2.5,A=t=>3-2*E(-t/.22),D=t=>3-2*E(-t/1.1);o+=cv(D,q,c.vio,w,s.two)+cv(A,q,c.blue,w,s.two)+dt(X(q),Y(D(q)),w*1.5,c.vio,s.two)+dt(X(q),Y(A(q)),w*1.5,c.blue,s.two)+tx(X(.45),Y(3)-fs*.6,'small T_{C}: quick',{f:c.blue,op:s.two*Math.min(1,s.twt*4)})+tx(X(1.12),Y(D(1.12))+fs*2,'large T_{C}: slow',{f:c.vio,op:s.two*Math.min(1,Math.max(0,s.twt*4-1.6))})}
 /* a constant, A */
 const ay=Y(s.ay);o+=ln(L,ay,R,ay,c.gr,w,s.al,'16 9')+tx(X(1.9),ay-fs*.6,s.ay<3.02?'A = x_{final}':'x_{p} = A',{f:c.gr,op:s.al,z:1.15});
 /* K e^(-t/T), lifted */
 K0.forEach((k,j)=>{const K=j?2+(k-2)*s.sp:2,op=j===3?Math.max(s.fam,s.ours*(1-s.sol)):j?s.fam:s.one,f=t=>s.lift+K*E(-2*t);o+=cv(f,j?2.5:2.5*s.ont,c.blue,w,op)+dt(X(2.5),Y(f(2.5)),w*1.35,c.blue,s.end*op);
  if(Math.abs(k)===2)o+=tx(X(.2),k>0?Y(f(.2))-fs*.55:Y(f(.2))+fs*1.25,k>0?'K above 0':'K below 0',{f:c.blue,op:s.kl})});
 /* pull back to zero */
 o+=ar(L+w*2.2,Y(2),Y(0)-2,c.vio,s.aw1)+ar(L+w*2.2,Y(-2),Y(0)+2,c.vio,s.awn);const t2=Math.log(2)/2;o+=ar(X(t2),Y(1),Y(0)-2,c.vio,s.aw2);
 o+=dt(L,Y(2),w*1.6,c.blue,s.aw1)+dt(L,Y(-2),w*1.6,c.blue,s.awn)+dt(X(t2),Y(1),w*1.6,c.blue,s.aw2);
 o+=tx(X(.17),Y(2)+fs*.2,'full size: full speed',{f:c.vio,op:s.a1})+tx(X(t2)+fs*.9,Y(1)-fs*.1,'half the size: half the speed',{f:c.vio,op:s.a1});
 o+=tx(X(.5),Y(3),'decaying exponential',{z:sm?1.05:1.3,f:c.blue,op:s.de})+tx(X(.5),Y(1.45),'Ke^{st}',{z:1.6,f:c.blue,op:s.es});
 if(s.e2>.01)o+=tx(X(.3),Y(2.2),'x_{h}, dying away',{z:1.15,f:c.blue,op:s.e2});
 for(const [k,t,l,an] of [[s.m1,.5,'37 %','start'],[s.m2,1,'14 %','start'],[s.m5,2.5,'under 1 %','end']]){const v=2*E(-2*t),yt=Y(t<.6?1.35:.95);o+=ln(X(t),Y(0),X(t),yt+4,c.red,3.5,k,'3 6')+dt(X(t),Y(v),w*1.45,c.red,k)+tx(X(t)+(an==='end'?6:-4),yt-fs*.35,l,{f:c.red,op:k,an,z:1.1})}
 /* our curve, the gap, the check */
 const G=t=>3-2*E(-2*t),tr=2.5*s.run;o+=cv(t=>2*E(-2*t),2.5*s.ck,c.vio,w,Math.min(1,s.ck*3))+tx(X(1.05),Y(.55)-fs*.2,'0.5 dx/dt',{f:c.vio,op:s.ck})+tx(X(1.05),Y(2.3),'x',{f:c.red,op:s.ck,z:1.2})+tx(X(1.35),Y(3)-fs*.6,'their sum: 3',{f:c.ot,op:s.ck});
 o+=cv(G,2.5*s.sol,c.red,w*1.25);
 if(s.gap>.01){const y1=Y(3),y2=Y(3)+(Y(G(tr))-Y(3))*s.gap;o+=ln(X(tr),y1,X(tr),y2,c.blue,w*1.6)+tx(X(tr)+fs*.8,s.tk>.5?(y1+y2)/2+fs*.1:Y(1)+fs*1.1,s.tk>.5?'K = −2':'the gap, K',{f:c.blue,op:Math.max(s.gk,s.tk)*(1-s.sol),z:1.15})}
 o+=dt(X(tr),Y(G(tr)),w*1.9,c.red,s.rop);
 if(s.r63>.01)o+=ln(X(.5),Y(1),X(.5),Y(3),c.ink,3,s.r63,'3 6')+ln(X(.5),Y(1),X(.5),Y(1)+(Y(G(.5))-Y(1))*s.r63,c.red,w*1.4)+ln(L,Y(1),X(.5),Y(1),c.ink,3,s.r63,'3 6')+dt(X(.5),Y(G(.5)),w*1.8,c.red,s.r63)+tx(X(.5)+fs*.8,Y(G(.5))+fs*1.6,'x = 2.26',{op:s.r63,z:1.1})+tx(X(.5)+fs*.8,Y(G(.5))+fs*3.1,'63 % of the way',{f:c.red,op:s.r63,z:1.1});
 o+=dt(L,Y(1),w*1.9,c.red,s.dot)+tx(X(1.25),Y(1.7),'?',{z:4.5,an:'middle',f:c.red,op:s.q});
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${o}</svg>`}
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
mk($('g'),'<img id="pic" alt="Portrait of Euler by J. E. Handmann, 1753"><div id="gs"></div>');
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(!W||!H)return;graph.box=null;mk($('gs'),graph(cur,W,H,theme(),1));const q=graph.box,m=$('pic').style;m.opacity=q?q.k:0;if(q){m.left=q.x+'px';m.top=q.y+'px';m.width=q.w+'px';m.height=q.h+'px'}};
/* site: the portrait arrives after the script (build.py, page_start/start.js); until then its frame says it is loading */
whenData('page-portrait',u=>{PORTRAIT=u;$('pic').src=u;paint()});
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,...(b[8]||{})};cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],h=b[3].join('');if(h!==last){mk($('eq'),b[3].map(x=>`<span>${x}</span>`).join(''));last=h}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length)return;
 mk(d,`<h2>${PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}"><span>${l[2]}</span></div>`).join(''));fit()}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(16,Math.min(27,(h-26)/8/2.1));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<12&&q>14&&[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1);j++){q-=1;d.style.setProperty('--ds',q+'px')}}
const ME={yield:()=>{if(playing){stop();playing=false;label()}}};
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js) */
function stop(){tok++;clearTimeout(timer);hushClip(ME);uiStop(UI)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1){k++;step()}else{playing=false;label()}},Math.max(450,min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[0][k],ME,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*380+700);timer=setTimeout(fin,n*380+700)}}
const label=()=>{$('play').textContent=playing?'Pause':k===S.length-1?'Play again':'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(k===S.length-1){k=0;cur={...Z}}else if(k===0)cur={...Z};playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),PARTS.map(x=>`<button>${x}</button>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&e.key===' ')return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
}
// ── END LECTURE PART ─────────────────────────────────────────────────────────────────────────────
