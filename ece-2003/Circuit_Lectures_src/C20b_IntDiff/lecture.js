// ── EQUATION PIECES, SIDE LINES AND THE SCRIPT ───────────────────────────────────────────────────
/* The played page's equation pieces, the lines beside the picture (D), and the script: one entry per spoken sentence (S). */
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces: voltages blue, currents red, impedances in the text color ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`,dn=h=>`<sub>${h}</sub>`;
const sp=c=>h=>`<span class="${c}">${h}</span>`,b=sp('b'),r=sp('r'),g=sp('gr');
const mx=(...R)=>`<span class="mx${R.length>2?' m3':''}">${R.map(w=>`<span>${w.map(q=>`<b>${q}</b>`).join('')}</span>`).join('')}</span>`;
/* the bracket of a node line: everything that multiplies one voltage */
const bk=h=>`<span class="bb">[</span>${h}<span class="bb">]</span>`;

const t_=i('t'),j=i('j'),w_=i('ω'),C_=i('C'),lo=(a,q)=>i(a)+dn(q),vs=b(lo('v','s')),vo=b(lo('v','o')),vn=b(lo('v','n')),vp=b(lo('v','p')),vC=b(lo('v','C')),VCC=b(lo('V','CC')),Ri=lo('R','in'),Rf=lo('R','f'),I1=r(i('i')),IF=r(lo('i','f')),VA=b(lo('V','A')),VN=b(lo('V','N')),VO=b(lo('V','o')),N_='<span class="v">N</span>',RC=Ri+C_,RfC=Rf+C_,dd=q=>fr('<i>d</i>'+q,'<i>dt</i>');
/* captions use {names}; the voice reads them as words */
const TOK={vs:[vs,'the source voltage'],vo:[vo,'the output voltage'],vn:[vn,'its voltage'],vC:[vC,'the capacitor voltage'],i:[I1,'the input current'],if:[IF,'the feedback current'],Ri:[Ri,'the input resistor'],Rf:[Rf,'the feedback resistor'],C:[C_,'C'],RC:[RC,'R in times C'],RfC:[RfC,'R F times C'],VA:[VA,'vee Ay'],VN:[VN,'vee en'],VO:[VO,'vee oh'],N:[N_,'N'],A:['A','Ay'],w:[w_,'omega'],t:[t_,'tee'],j:[j,'jay']};
/* spoken only: the spellings that the recorded lectures use, so the voice says these words right */
const spell=t=>[['phasor','fayzer'],['cosine','cosign'],['sine','sign'],['theta','thayta'],['voltage','voltidge'],['mho','moh'],['KVL','Kay vee el'],['KCL','Kay see el'],['op-amp','op amp']].reduce((u,[a,b0])=>u.replace(new RegExp('\\b'+a+'(s?)\\b','g'),(m,q)=>b0+q).replace(new RegExp('\\b'+a[0].toUpperCase()+a.slice(1)+'(s?)\\b','g'),(m,q)=>b0[0].toUpperCase()+b0.slice(1)+q),t);
const cap=t=>t.replace(/\{(\w+)\}/g,(m,q)=>TOK[q][0]),say=t=>t.replace(/(\d)\{/g,'$1 {').replace(/\{(\w+)\}/g,(m,q)=>TOK[q][1]).replace(/\b0\b(?!\.\d)/g,'zero').replace(/40,000/g,'40 thousand').replace(/1,000/g,'1 thousand').replace(/2,000/g,'2 thousand').replace(/ +/g,' ').replace(/ ([.,:?])/g,'$1').replace(/:/g,'.').replace(/’/g,"'").replace(/(^|\. )([a-z])/g,(m,a,c)=>a+c.toUpperCase());
/* the equations that come back */
const slope=`${dd(vo)} = −${fr(vs,RC)}`,INT=`${vo}(${t_}) = ${vo}(0) − ${fr('1',RC)} <span class="int">∫</span><span class="lim"><b>${t_}</b><b>0</b></span> ${vs} <i>dt</i>`,DIF=`${vo} = −${RfC} ${dd(vs)}`,zc=fr('1',`−${j}10`),t10=fr('1','10'),t50=fr('1','50');
const LN=`${VN}${bk(`${t10} + ${zc}`)} − ${VA}${bk(t10)} − ${VO}${bk(zc)} = 0`,LR=`${VN}${bk(`${t10} + ${t50} + ${zc}`)} − ${VA}${bk(t10)} − ${VO}${bk(`${t50} + ${zc}`)} = 0`;
/* ---------- the lines that stay beside the picture. [part, id, line, step] ---------- */
const D=[
[1,'a1',`${vp} = 0`,1],[1,'a2',`${vn} = ${vp} = 0`,2],[1,'a3',`${I1} = ${fr(vs,Ri)}`,3],[1,'a4',`${IF} = −${C_} ${dd(vo)}`,3],[1,'a5',slope,4],[1,'a6',INT,4],[1,'a7',`−${VCC} &lt; ${vo} &lt; ${VCC}`,5],
[2,'b0',`${vs} = 2 V, constant`],[2,'b1',`${RC} = 1 ms`],[2,'b2',`${vn} = ${vp} = 0`,2],[2,'b3',`${I1} = 0.2 mA`,3],[2,'b4',`slope = −2 V per ms`,4],[2,'b5',`${vo} = −2${t_} V, ${t_} in ms`,4],[2,'b6','stops at −12 V, at 6 ms',5],
[3,'c0',`${vs}: +2 V, then −2 V`],[3,'c1',`${vo}(0) = 2 V`],[3,'c2','+2 V in: −2 V per ms',4],[3,'c3',`${vo}: 2 V to −2 V`,4],[3,'c4','−2 V in: +2 V per ms',4],[3,'c5',`${vo}: −2 V to 2 V`,4],[3,'c6','−12 V &lt; ±2 V &lt; 12 V',5],
[4,'d0',`${vs} = 2 cos(1000${t_}) V`],[4,'d1',`${vo} = −${fr('1',RC)} <span class="int">∫</span> ${vs} <i>dt</i>`,4],[4,'d2',`<span class="int">∫</span> ${vs} <i>dt</i> = ${fr(`2 sin(1000${t_})`,'1000')}`,4],[4,'d3',`${vo} = −2 sin(1000${t_}) V`,4],
[4,'d4','−12 V &lt; ±2 V &lt; 12 V',5],
[5,'e1',`nodes: ${VA}, ${VN}, ${VO}`,1],[5,'e2','ground: 0 V',2],[5,'e3',`${VA} = 2∠0° V`,3],[5,'e4',`${VN} = 0`,3],[5,'e5',LN.replace(' − '+VA,'<br>&ensp;− '+VA),3],[5,'e6',`−${fr(VA,'10')} − ${fr(VO,`−${j}10`)} = 0`,4],[5,'e7',`${VO} = ${j}${VA}`,6],[5,'e8',`${VO} = 2∠90° V`,6],[5,'e9',`${w_} = 2000: ${VO} = 1∠90° V`,6],
[6,'f1','1 mV too much: −1 V every second'],[6,'f2',`parallel to ${C_}: ${Rf} = 50 kΩ`],[6,'f3',`constant signal: gain = −5`],[6,'f4',LR.replace(' − '+VA,'<br>&ensp;− '+VA),3],[6,'f5',`−5${VA} − (1 + ${j}5)${VO} = 0`,4],[6,'f6',`${VO} = −${fr('5'+VA,`1 + ${j}5`)}`,6],[6,'f7',`${VO} = 1.96∠101.3° V`,6],
[7,'g1',`${vp} = 0`,1],[7,'g2',`${vn} = ${vp} = 0`,2],[7,'g3',`${I1} = ${C_} ${dd(vs)}`,3],[7,'g4',`${IF} = −${fr(vo,Rf)}`,3],[7,'g5',`−${fr(vo,Rf)} = ${C_} ${dd(vs)}`,4],[7,'g6',DIF,4],[7,'g7',`−${VCC} &lt; ${vo} &lt; ${VCC}`,5],
[8,'h0',`${RfC} = 1 ms`],[8,'h1','falls: −2 V per ms',3],[8,'h2',`${vo} = +2 V`,4],[8,'h3','rises: +2 V per ms',3],[8,'h4',`${vo} = −2 V`,4],[8,'h7','−12 V &lt; ±2 V &lt; 12 V',5],[8,'h5','ripple: 0.05 V in, 2 V out'],[8,'h6',`gain = −${j+w_+RfC}`]];

/* ---------- the script: one entry = one spoken sentence, one step, one picture ---------- */
/* co circuit; cf capacitor in the feedback, ci capacitor at the input, rf second feedback resistor; lm labels (0 letters, 1 values, 2 impedances); hi hf hx yellow on the input part, the feedback part, the second resistor; hp hn yellow on the two terminals; z0 zeros at the terminals; li lo loops; i1 i2 currents, iv their value; sg charge on the capacitor; pz the lower picture, kd (1 plot, 2 a line of tiles), ex which plot, ct time, ar area, op2 second curve; g1.. tiles; nA node A; nr ground; fz turning arrows; sm sr table */
const Z={co:1,cf:0,ci:0,rf:0,lm:0,hi:0,hf:0,hx:0,hp:0,hn:0,z0:0,li:0,lo:0,i1:0,i2:0,iv:0,sg:0,pz:0,kd:1,ex:1,ct:0,ar:0,op2:0,g1:0,g2:0,g3:0,e1:0,e2:0,e3:0,en:0,nA:0,nr:0,fz:0,sm:0,sr:0};
const IG={cf:1},G0={...IG,z0:1},GI={...G0,i1:1,i2:1},P1={...GI,lm:1,pz:1,ex:1},P2={...GI,lm:1,pz:1,ex:2},P3={...GI,lm:1,pz:1,ex:3},PH={...IG,lm:2,nA:1,nr:1},T1={...PH,z0:1,pz:1,kd:2},T1a={...T1,g1:1,g2:1},T1b={...T1a,e1:1,e2:1,en:1},RL={...G0,rf:1},T2={...RL,lm:2,nA:1,nr:1,pz:1,kd:3},T2a={...T2,g1:1,g2:1,g3:1},T2b={...T2a,e1:1,e2:1,e3:1,en:1},DF={ci:1},D0={...DF,z0:1},DI={...D0,i1:1,i2:1},P5={...DI,lm:1,pz:1,ex:5};
const PARTS=['Swap one part','The equation','Constant input','Square wave','Sine wave','With phasors','Real integrator','Differentiator','Triangle wave','Which one?'],SIT=[[0,1,'Integrator'],[2,3,'Two inputs'],[4,5,'A sine wave'],[6,6,'Real one'],[7,8,'Differentiator'],[9,9,'Choose']],HEAD={1:'Integrator',2:'Example 1: constant input',3:'Example 2: square wave',4:'Example 3: sine wave',5:'Example 3, with phasors',6:'With a feedback resistor',7:'Differentiator',8:'Example 4: triangle wave'},RED=(pt,w)=>w===3;
const n=(k0,h=0)=>({n:k0,h}),nq=(k0,h=0)=>({n:k0,h,q:1});
const s=(pt,c0,eq,lit,ln,pic,an,fr0,ex)=>[pt,cap(c0),(ex&&ex.n&&!ex.q?'Step '+ex.n+'. ':'')+spell((ex&&ex.v)||say(c0)),eq,lit,ln,pic,an||null,fr0||null,ex||{}];
const S=[
s(0,'This is the inverting op-amp circuit. Two resistors set its gain.',[`${vo} = −`+p('a','',fr(Rf,Ri))+` ${vs}`],'a','',{i1:1,i2:1}),
s(0,'It can only multiply. Change one part, and the same circuit does calculus.',[p('a','','one part')],'a','',{},null,null,{h:300}),
s(0,'Put a capacitor in the feedback, in place of {Rf}. Now it is an integrator.',[p('a','','integrator')],'a','',{...IG,hf:1},{cf:[1500,1600],hf:[3200,500]},null,{h:500}),
s(0,'Put the capacitor at the input instead. Now it is a differentiator.',[p('a','','differentiator')],'a','',{...DF,hi:1},{cf:[400,1200],ci:[1200,1600],hf:[200,400],hi:[2800,500]},null,{h:500}),
s(0,'The method is the one you know: the same five steps as for the inverting circuit.',[p('a','','five steps')],'a','',{...IG},{cf:[300,1200],ci:[300,1200]}),
s(0,'Only one line is new. The current in a capacitor is {C} times the slope of its voltage.',[`${r(lo('i','C'))} = `+p('a','',`${C_} ${dd(vC)}`)],'a','',{...IG,hf:1},null,null,{h:700}),

s(1,'Start with the integrator. Find the voltage at the non-inverting terminal: it goes to ground, so it is 0.',[p('a','',`${vp} = 0`)],'a','a1',{...IG,hp:1},{hp:[3000,600]},null,n(1,200)),
s(1,'The feedback goes to the inverting terminal, so node {N} has the same voltage: 0.',[`${vn} = ${vp} = `+p('a','','0')],'a','a2',{...G0,hn:1},{z0:[3200,700],hn:[1500,600]},null,n(2,200)),
s(1,'Write the current in each part, by KVL. First the input loop: up through the source, through {Ri} to node {N}, and down to ground.',[p('a','',`${I1+Ri} = ${vs} − 0`)],'a','',{...G0,li:1},{li:[2400,4200,1]},null,n(3,300)),
s(1,'Node {N} is at 0, so all of {vs} is across {Ri}. Divide, and you have {i}.',[`${I1} = `+p('a','',fr(vs,Ri))],'a','a3',{...G0,li:1,i1:1,hi:1},{i1:[3000,700]},null,nq(3,500)),
s(1,'Now the output loop: up to node {N}, through the capacitor to the output, and down to ground.',[`${vC} = `+p('a','',`0 − ${vo}`)],'a','',{...G0,i1:1,lo:1},{lo:[900,4600,1]},null,nq(3,300)),
s(1,'So {vC}, with its plus at node {N}, is minus {vo}.',[`${vC} = `+p('a','',`−${vo}`)],'a','',{...G0,i1:1,lo:1,sg:.75},{sg:[800,800]},null,nq(3,500)),
s(1,'{if} is {C} times the slope of that voltage: minus {C}, times the slope of {vo}.',[`${IF} = ${C_} ${dd(vC)} = `+p('a','',`−${C_} ${dd(vo)}`)],'a','a4',{...GI,hf:1,sg:.75},{i2:[600,700]},null,nq(3,800)),
s(1,'KCL at node {N}: no current goes into the terminal, so the two currents are equal.',[p('a','',`${I1} = ${IF}`)],'a','',{...GI,hn:1},null,null,n(4,300)),
s(1,'Put them in.',[p('a','',`${fr(vs,Ri)} = −${C_} ${dd(vo)}`)],'a','',{...GI},null,null,nq(4,900)),
s(1,'Divide by minus {C}. This is the slope of the output.',[`${dd(vo)} = `+p('a','',`−${fr(vs,RC)}`)],'a','a5',{...GI},null,null,nq(4,900)),
s(1,'Read it slowly: the input does not set where the output is. It sets how fast the output moves.',[p('a','',dd(vo))+` = −${fr(vs,RC)}`],'a','a5',{...GI},null,null,nq(4,700)),
s(1,'To get the output itself, add up the slope from time 0. That is an integral.',[`${vo}(${t_}) = ${vo}(0) − `+p('a','',`${fr('1',RC)} <span class="int">∫</span><span class="lim"><b>${t_}</b><b>0</b></span> ${vs} <i>dt</i>`)],'a','a6',{...GI},null,null,nq(4,1100)),
s(1,'The first term is where the output starts. The charge that is already on the capacitor sets it.',[`${vo}(${t_}) = `+p('a','',`${vo}(0)`)+` − ${fr('1',RC)} <span class="int">∫</span><span class="lim"><b>${t_}</b><b>0</b></span> ${vs} <i>dt</i>`],'a','a6',{...GI,sg:.75},null,null,nq(4,700)),
s(1,'Check that the output is between the supplies. If it is not, it stops at the supply.',[p('a','',`−${VCC} &lt; ${vo} &lt; ${VCC}`)],'a','a7',{...GI},null,null,n(5,500)),

s(2,'Example 1. The input is constant, 2 volts, and the capacitor starts empty.',[`${vs} = `+p('a','','2 V'),`${vo}(0) = `+p('b','','0')],'a b','b0',{...IG,lm:1,pz:1,ex:1},{pz:[1200,900]}),
s(2,'{Ri} is 10 kilohms, and {C} is 0.1 microfarads. Multiply them, and you get a time: 1 millisecond.',[`${RC} = (10 kΩ)(0.1 μF) = `+p('a','','1 ms')],'a','b1',{...IG,lm:1,pz:1,ex:1,hi:1,hf:1},null,null,{h:600}),
s(2,'Steps 1 and 2 are the same as before: node {N} is at 0.',[p('a','',`${vn} = ${vp} = 0`)],'a','b2',{...G0,lm:1,pz:1,ex:1,hn:1,hp:1},null,null,nq(2)),
s(2,'2 volts across 10 kilohms is 0.2 milliamps.',[`${I1} = ${fr('2 V','10 kΩ')} = `+p('a','r','0.2 mA')],'a','b3',{...P1,iv:1},{i1:[1200,700],i2:[3000,700]},null,n(3,400)),
s(2,'All of it goes on into the capacitor, so the slope is minus 2 volts over 1 millisecond. So the output goes down 2 volts in every millisecond.',[`${dd(vo)} = −${fr('2 V','1 ms')} = `+p('a','','−2 V per ms')],'a','b4',{...P1,iv:1},null,null,n(4,600)),
s(2,'Watch it: a constant input gives a straight line. We call it a ramp.',[`${vo} = `+p('a','',`−2${t_} V`),`${t_} in ms`],'a','b5',{...P1,ct:3,ar:1,sg:.4},{ct:[900,3600,1],sg:[900,3600,1],ar:[0,300]},{ct:0},nq(4,600)),
s(2,'The yellow area under the input is the integral. After 3 milliseconds it is 6. Divide by 1 millisecond, change the sign, and the output is minus 6 volts.',['(2 V)(3 ms) = '+p('a','','6 V·ms'),`${vo} = `+p('b','b','−6 V')],'a b','b5',{...P1,ct:3,ar:1,sg:.4},null,null,nq(4,800)),
s(2,'The supplies are 12 volts. The ramp gets to minus 12 after 6 milliseconds, and it stops there.',[`${vo} = `+p('a','b','−12 V')+' at 6 ms'],'a','b6',{...P1,ct:9,ar:1,sg:1},{ct:[1800,4200,1],sg:[1800,2100,1]},{ct:3},n(5,600)),
s(2,'So with a constant input, the output always ends at a supply. A useful input has as much area above 0 as below it.',[p('a','','constant input: ends at a supply')],'a','b6',{...P1,ct:9,ar:1,sg:1},null,null,nq(5,700)),

s(3,'Example 2. The same circuit, and now a square wave. It is plus 2 volts for 2 milliseconds, then minus 2 volts for 2 milliseconds.',[`${vs} = `+p('a','','±2 V')],'a','c0',{...P2}),
s(3,'This time the capacitor is not empty. The output starts at 2 volts.',[`${vo}(0) = `+p('a','b','2 V')],'a','c1',{...P2,ct:.02,sg:-.5},null,null,{h:300}),
s(3,'While the input is plus 2, the slope is minus 2 volts per millisecond, as before.',[`${dd(vo)} = −${fr('2 V','1 ms')} = `+p('a','','−2 V per ms')],'a','c2',{...P2,ct:.02,sg:-.5},null,null,nq(4,300)),
s(3,'In 2 milliseconds the output goes down 4 volts, from 2 to minus 2.',['2 V − (2 V per ms)(2 ms) = '+p('a','b','−2 V')],'a','c3',{...P2,ct:2,ar:1,sg:.5},{ct:[700,3000,1],sg:[700,3000,1]},{ct:.02},nq(4,500)),
s(3,'Then the input is minus 2. The current turns around, and the slope is plus 2 volts per millisecond.',[`${dd(vo)} = −${fr('−2 V','1 ms')} = `+p('a','','+2 V per ms')],'a','c4',{...P2,ct:2.05,ar:1,sg:.5},null,null,nq(4,300)),
s(3,'The output goes back up, from minus 2 to 2.',['−2 V + (2 V per ms)(2 ms) = '+p('a','b','2 V')],'a','c5',{...P2,ct:4,ar:1,sg:-.5},{ct:[500,3000,1],sg:[500,3000,1]},{ct:2.05},nq(4,500)),
s(3,'Keep going. A square wave goes in, and a triangle wave comes out.',[p('a','','square in'),p('b','b','triangle out')],'a b','c5',{...P2,ct:8,ar:1,sg:-.5},{ct:[300,5200,1]},{ct:4},nq(4,600)),
s(3,'It stays between plus and minus 12 volts, so the answer stands.',[p('a','','−12 V &lt; ±2 V &lt; 12 V')],'a','c6',{...P2,ct:8,ar:1,sg:-.5},null,null,n(5,300)),

s(4,'Example 3. The input is a sinusoid: 2 cosine of 1,000 {t}.',[`${vs} = `+p('a','',`2 cos(1000${t_}) V`)],'a','d0',{...P3}),
s(4,'The integrator is the same, so go straight to its integral. The output starts at 0.',[p('a','',`${vo} = −${fr('1',RC)} <span class="int">∫</span> ${vs} <i>dt</i>`)],'a','d1',{...P3},null,null,n(4,500)),
s(4,'The integral of cosine is sine, divided by the 1,000.',[`<span class="int">∫</span> 2 cos(1000${t_}) <i>dt</i> = `+p('a','',fr(`2 sin(1000${t_})`,'1000'))],'a','d2',{...P3},null,null,nq(4,600)),
s(4,'Divide by 1 millisecond, which is 0.001 seconds. The 1,000 and the 0.001 cancel, and the minus stays.',[`${vo} = `+p('a','b',`−2 sin(1000${t_}) V`)],'a','d3',{...P3},null,null,nq(4,800)),
s(4,'A sine wave goes in, and a sine wave comes out. It has the same frequency, and each of its peaks comes a quarter of a cycle earlier.',[p('a','','cos'),'→',p('b','b','−sin')],'a b','d3',{...P3,ct:12.566,ar:1},{ct:[700,6500,1]},{ct:0},nq(4,500)),

s(4,'It stays between the supplies, so the answer stands.',[p('a','','−12 V &lt; ±2 V &lt; 12 V')],'a','d4',{...P3,ct:12.566,ar:1},null,null,n(5,300)),

s(5,'Phasors give that answer with no integral. Use the steps of node voltage. Identify the nodes: {A} at the source, {N}, and the output.',[p('a','',VA),p('b','',VN),p('c','',VO)],'a b c','e1',{...IG,lm:2,nA:1},{nA:[4200,600]},null,n(1,300)),
s(5,'Locate the ground node. The capacitor is now an impedance: minus {j} 10 kilohms.',[fr('1',j+w_+C_)+' = '+p('a','',`−${j}10 kΩ`)],'a','e2',{...PH,hf:1},{nr:[900,700],hf:[2600,600]},null,n(2,400)),
s(5,'Write the node voltage equations. The source sets {VA}: 2 at 0 degrees.',[`${VA} = `+p('a','','2∠0° V')],'a','e3',{...PH},null,null,n(3,300)),
s(5,'The op-amp sets {VN}: it holds node {N} at 0.',[`${VN} = `+p('a','','0')],'a','e4',{...PH,z0:1,hn:1},null,null,nq(3,300)),
s(5,'Now one line at node {N}. First {VN}, times the sum of 1 over each impedance that touches it, in kilohms.',[p('a','',`${VN}${bk(`${t10} + ${zc}`)}`)],'a','',{...T1a},{pz:[300,700],g1:[2600,1300],g2:[4300,1300]},{g1:0,g2:0},nq(3,400)),
s(5,'Then minus each neighbor, times 1 over the impedance between them. No current source feeds node {N}, so the sum is 0.',[p('a','',LN)],'a','e5',{...T1b},{e1:[900,1300],e2:[2600,1300],en:[5200,700]},{e1:0,e2:0,en:0},nq(3,900)),
s(5,'Do not write a line at the output node. The op-amp sends its own current in there, and you do not know it.',[p('a','',`no line at ${VO}`)],'a','e5',{...T1b},null,null,nq(3,700)),
s(5,'{VN} is 0, so its term goes away.',[p('a','',`−${fr(VA,'10')} − ${fr(VO,`−${j}10`)} = 0`)],'a','e6',{...T1b,g1:.001,g2:.001},{g1:[500,900],g2:[500,900]},null,n(4,600)),
s(5,'Only {VO} is unknown, so you need no matrix. Multiply by minus {j} 10, and solve.',[`${VO} = −${fr(`−${j}10`,'10')} ${VA} = `+p('a','',j+VA)],'a','e7',{...T1b,g1:.001,g2:.001},null,null,n(6,700)),
s(5,'{j} turns a phasor by 90 degrees. So the output is 2 at 90 degrees.',[`${VO} = ${j}(2∠0°) = `+p('a','b','2∠90° V')],'a','e8',{...PH,z0:1,pz:1,kd:1,ex:3,ct:6.283,fz:1},{ct:[1600,4600,1]},{ct:0},nq(6,500)),
s(5,'It is the same answer: 2 cosine of 1,000 {t} plus 90 degrees is minus 2 sine of 1,000 {t}.',[`2 cos(1000${t_} + 90°) = `+p('a','b',`−2 sin(1000${t_})`)],'a','e8',{...PH,z0:1,pz:1,kd:1,ex:3,ct:12.566,fz:1},{ct:[600,5200,1]},{ct:6.283},nq(6,500)),
s(5,'Now double the frequency. The impedance of the capacitor is half as big, and so is the output.',[`${w_} = 2000: ${VO} = `+p('a','b','1∠90° V')],'a','e9',{...IG,lm:3,nA:1,nr:1,z0:1,pz:1,kd:1,ex:4,ct:12.566,fz:1},{ct:[1200,5000,1]},{ct:0},nq(6,500)),
s(5,'For an integrator, the faster the signal, the smaller the output.',[fr('|'+VO+'|','|'+VA+'|')+' = '+p('a','',fr('1',w_+RC))],'a','e9',{...IG,lm:3,nA:1,nr:1,z0:1,pz:1,kd:1,ex:4,ct:12.566,fz:1},null,null,nq(6,800)),

s(6,'A real source is never perfect. Say that it has 1 millivolt too much, all the time.',[`${vs}: `+p('a','','1 mV too much')],'a','',{...GI,lm:1,pz:1,ex:7}),
s(6,'The integrator adds that up: 1 millivolt per millisecond, so the output falls 1 volt every second. After 12 seconds it is at the minus 12 volt supply.',['−'+fr('1 mV','1 ms')+' = '+p('a','','−1 V per second')],'a','f1',{...GI,lm:1,pz:1,ex:7,ct:16,sg:1},{ct:[2600,5200,1],sg:[2600,4000,1]},{ct:0},{h:500}),
s(6,'The cure is a large resistor in parallel with the capacitor. Here {Rf} is 50 kilohms.',[`${Rf} = `+p('a','','50 kΩ')],'a','f2',{...RL,lm:1,hx:1,pz:0},{rf:[1200,1200],hx:[2600,600]},null,{h:400}),
s(6,'For a constant signal the capacitor is open. What is left is the inverting circuit, with a gain of minus 5.',['−'+fr(Rf,Ri)+' = −'+fr('50','10')+' = '+p('a','','−5')],'a','f3',{...RL,lm:1,pz:1,ex:7,ct:16,op2:0,hx:1,hi:1},{pz:[600,700]},null,{h:500}),
s(6,'So 1 millivolt gives only minus 5 millivolts. The output no longer runs away.',[`(−5)(1 mV) = `+p('a','b','−5 mV')],'a','f3',{...RL,lm:1,pz:1,ex:7,ct:16,op2:1},{op2:[900,3200,1]},null,{h:500}),
s(6,'What does it do to the sine wave? Write the line at node {N} again, now with three impedances.',[p('a','',`${VN}${bk(`${t10} + ${t50} + ${zc}`)}`)],'a','',{...T2a},{g1:[1800,1100],g2:[3000,1100],g3:[4200,1100]},{g1:0,g2:0,g3:0},n(3,400)),
s(6,'Then minus {VA} times 1 over 10. And minus {VO}, times the sum of the two in the feedback.',[p('a','',LR)],'a','f4',{...T2b},{e1:[600,1200],e2:[2400,1200],e3:[3400,1200],en:[5200,700]},{e1:0,e2:0,e3:0,en:0},nq(3,900)),
s(6,'{VN} is 0 again. Multiply what is left by 50.',[p('a','',`−5${VA} − (1 + ${j}5)${VO} = 0`)],'a','f5',{...T2b,g1:.001,g2:.001,g3:.001},null,null,n(4,900)),
s(6,'Only {VO} is unknown, so solve for it.',[`${VO} = `+p('a','',`−${fr('5'+VA,`1 + ${j}5`)}`)],'a','f6',{...T2b,g1:.001,g2:.001,g3:.001},null,null,n(6,900)),
s(6,'Put in 2 at 0 degrees for {VA}, and your calculator gives 1.96 volts at 101.3 degrees.',[`${VO} = −${fr('5(2∠0°)',`1 + ${j}5`)} = `+p('a','b','1.96∠101.3° V')],'a','f7',{...RL,lm:2,nA:1,nr:1,pz:1,kd:1,ex:6,ct:12.566,op2:1},{ct:[1500,4600,1]},{ct:0},nq(6,600)),
s(6,'The ideal circuit gave 2 at 90 degrees. So it is still close to an integrator, and it does not run away.',['1.96∠101.3°',p('a','','ideal: 2∠90°')],'a','f7',{...RL,lm:2,nA:1,nr:1,pz:1,kd:1,ex:6,ct:12.566,op2:1},null,null,{h:600}),

s(7,'Now the differentiator: the capacitor is at the input, and the resistor is in the feedback.',[p('a','','differentiator')],'a','',{...DF,hi:1},{rf:[0,300],cf:[300,1200],ci:[1200,1300],hi:[2600,500]},null,{h:300}),
s(7,'The non-inverting terminal goes to ground: 0.',[p('a','',`${vp} = 0`)],'a','g1',{...DF,hp:1},null,null,n(1,200)),
s(7,'So node {N} is at 0 too.',[`${vn} = ${vp} = `+p('a','','0')],'a','g2',{...D0,hn:1},null,null,n(2,300)),
s(7,'The input loop: node {N} is at 0, so all of {vs} is across the capacitor.',[p('a','',`${vC} = ${vs} − 0`)],'a','',{...D0,li:1},{li:[600,3600,1]},null,n(3,300)),
s(7,'So {i} is {C} times the slope of {vs}.',[`${I1} = `+p('a','',`${C_} ${dd(vs)}`)],'a','g3',{...D0,li:1,i1:1,hi:1},null,null,nq(3,700)),
s(7,'The output loop is the one from the inverting circuit: {if} is minus {vo} over {Rf}.',[`${IF} = `+p('a','',`−${fr(vo,Rf)}`)],'a','g4',{...DI,lo:1,hf:1},{lo:[500,3600,1],i2:[3400,700]},null,nq(3,700)),
s(7,'KCL at node {N}: the two currents are equal.',[p('a','',`−${fr(vo,Rf)} = ${C_} ${dd(vs)}`)],'a','g5',{...DI,hn:1},null,null,n(4,700)),
s(7,'Multiply by minus {Rf}. The output is the slope of the input, times minus {RfC}.',[`${vo} = `+p('a','',`−${RfC} ${dd(vs)}`)],'a','g6',{...DI},null,null,nq(4,1000)),
s(7,'Check the supplies. If the input jumps, its slope is huge for a moment, and the output hits a supply.',[p('a','',`−${VCC} &lt; ${vo} &lt; ${VCC}`)],'a','g7',{...DI},null,null,n(5,600)),

s(8,'Example 4. The input is the triangle wave that the integrator made, and {RfC} is again 1 millisecond.',[`${RfC} = (10 kΩ)(0.1 μF) = `+p('a','','1 ms')],'a','h0',{...P5},null,null,{h:300}),
s(8,'First it falls 4 volts in 2 milliseconds. That is a slope of minus 2 volts per millisecond.',[`${dd(vs)} = ${fr('−4 V','2 ms')} = `+p('a','','−2 V per ms')],'a','h1',{...P5,ct:.02},null,null,nq(3,500)),
s(8,'Times minus 1 millisecond, the output is plus 2 volts. It stays there as long as the slope stays.',[`${vo} = −(1 ms)(−2 V per ms) = `+p('a','b','2 V')],'a','h2',{...P5,ct:1.97},{ct:[1500,3000,1]},{ct:.02},nq(4,500)),
s(8,'Then the input rises. Its slope is plus 2 volts per millisecond.',[`${dd(vs)} = ${fr('4 V','2 ms')} = `+p('a','','+2 V per ms')],'a','h3',{...P5,ct:2.03},null,null,nq(3,300)),
s(8,'The output is minus 2 volts.',[`${vo} = −(1 ms)(2 V per ms) = `+p('a','b','−2 V')],'a','h4',{...P5,ct:3.97},{ct:[500,2800,1]},{ct:2.03},nq(4,400)),
s(8,'Both are between the supplies.',[p('a','','−12 V &lt; ±2 V &lt; 12 V')],'a','h7',{...P5,ct:3.97},null,null,n(5,300)),
s(8,'A triangle wave goes in, and a square wave comes out. It is the square wave from example 2, because both times are 1 millisecond. One circuit undoes the other.',[p('a','','triangle in'),p('b','b','square out')],'a b','h4',{...P5,ct:8},{ct:[300,4600,1]},{ct:3.97},{h:700}),
s(8,'Now add a ripple to the input. It is only 0.05 volts, and you can hardly see it. But it is fast: 40,000 radians per second.',[p('a','',`0.05 sin(40 000${t_}) V`)],'a','h4',{...P5,ex:8,ct:0},null,{ct:0},{h:400}),
s(8,'A fast ripple has a steep slope. At the output it is 2 volts, as big as the signal.',['(1 ms)(40 000)(0.05 V) = '+p('a','b','2 V')],'a','h5',{...P5,ex:8,ct:8},{ct:[900,5000,1]},{ct:0},{h:700}),
s(8,'With phasors you see why. The gain is {Rf} over the impedance of the capacitor, and that impedance gets smaller as the frequency goes up.',['−'+fr(Rf,'1/('+j+w_+C_+')')+' = '+p('a','',`−${j+w_+RfC}`)],'a','h6',{...P5,ex:8,ct:8},null,null,{h:700}),
s(8,'So a differentiator makes fast noise bigger. In practice, a small resistor in series with the capacitor limits it.',[`gain: `+p('a','',w_+RfC)],'a','h6',{...P5,ex:8,ct:8},null,null,{h:700}),

s(9,'So which one do you have? Look for the capacitor. In the feedback, it is an integrator. At the input, it is a differentiator.',[p('a','','where is the capacitor?')],'a','',{co:0,sm:1,sr:1},{sr:[2600,900]},{sr:0}),
s(9,'The integrator adds up its input. The differentiator gives the slope of its input. Both turn the sign around.',[p('a','','area'),p('b','','slope')],'a b','',{co:0,sm:1,sr:2},{sr:[900,900]}),
s(9,'Square to triangle, and triangle to square.',[p('a','','one undoes the other')],'a','',{co:0,sm:1,sr:3},{sr:[700,900]},null,{h:400}),
s(9,'The faster the signal, the smaller the output of the integrator, and the bigger the output of the differentiator.',[p('a','',fr('1',w_+RC)),p('b','',w_+RfC)],'a b','',{co:0,sm:1,sr:4},{sr:[900,900]},null,{h:300}),
s(9,'And each one has a weak point: a constant input for the integrator, and fast noise for the differentiator.',[p('a','','constant input'),p('b','','fast noise')],'a b','',{co:0,sm:1,sr:5},{sr:[900,900]},null,{h:300}),
s(9,'Now it is your turn. Below, draw any signal with your finger or the mouse, and watch what each circuit makes of it.',[p('a','','draw a signal')],'a','',{co:0,sm:1,sr:5})
];
// ── END EQUATION PIECES, SIDE LINES AND THE SCRIPT ───────────────────────────────────────────────
// ── DRAWING KITS AND THE LECTURE PICTURE ─────────────────────────────────────────────────────────
/* The played page's drawing kits (kit for plots, okit for the approved op-amp schematics), the op-amp circuit oa(), the node-N line, the plots and graph(). */
/* ---------- the picture, drawn from numbers ---------- */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',ye:'#ffd400',on:'#fff',tile:'#101418',box:'#eef1f5',dim:'#5a6572'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',red:'#ff5a5a',vio:'#d08cff',gr:'#3cc87d',ye:'#ffd400',on:'#0c1016',tile:'#f4f6f8',box:'#1a212b',dim:'#aab4c0'}};
const cl=t=>Math.max(0,Math.min(1,t)),L=(a,b0,t)=>a+(b0-a)*t,mn=v0=>(v0<0?'−':'')+Math.abs(v0),nf=(v0,d=2)=>{const r0=Math.round(v0*10**d)/10**d;return (r0<0?'−':'')+Math.abs(r0)};
/* complex numbers as [re, im] */
const cm=(a,b0)=>[a[0]*b0[0]-a[1]*b0[1],a[0]*b0[1]+a[1]*b0[0]],ca=(a,b0)=>[a[0]+b0[0],a[1]+b0[1]],cs=(a,b0)=>[a[0]-b0[0],a[1]-b0[1]],cd=(a,b0)=>{const m=b0[0]**2+b0[1]**2;return[(a[0]*b0[0]+a[1]*b0[1])/m,(a[1]*b0[0]-a[0]*b0[1])/m]};
const cf=(c0,d=2)=>{const R=Math.round(c0[0]*10**d)/10**d,I=Math.round(c0[1]*10**d)/10**d,m=Math.abs(I),t=m===1?'j':'j'+m;return I===0?mn(R):R===0?(I<0?'−':'')+t:mn(R)+(I<0?' − ':' + ')+t};
/* drawing tools for one picture of size W by H */
const kit=(W,H,th,fs)=>{const c=PAL[th],n=v0=>v0.toFixed(1),op=k0=>`opacity="${cl(k0).toFixed(3)}"`,Q={c,n,fs,
 tx:(X0,Y0,s0,{z=1,f=c.ink,an='middle',op:o0=1,halo=0,m=0}={})=>{if(o0<=.01)return'';const Z0=fs*z,t=`x="${n(X0)}" y="${n(Y0)}" font-family="${m?"STIX Two Text,Liberation Serif,Times New Roman,serif":'Inter,Segoe UI,Arial,sans-serif'}" ${m?'font-style="italic"':''} font-size="${n(Z0)}" font-weight="700" text-anchor="${an}"`;return `<g ${op(o0)}>${halo?`<text ${t} aria-hidden="true" stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}">${s0}</text>`:''}<text ${t} fill="${f}">${s0}</text></g>`},
 ln:(x1,y1,x2,y2,f,w0,o0=1,d='')=>o0>.01?`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${w0}" stroke-linecap="${d?'butt':'round'}" ${d?`stroke-dasharray="${d}"`:''} ${op(o0)}/>`:'',
 rc:(X0,Y0,w0,h0,f,o0=1,st='none',sw=0,rx=0)=>o0>.01&&w0>0&&h0>0?`<rect x="${n(X0)}" y="${n(Y0)}" width="${n(w0)}" height="${n(h0)}" rx="${rx}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${op(o0)}/>`:'',
 dt:(X0,Y0,r0,f,o0=1,st='none',sw=4)=>o0>.01?`<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(r0)}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${op(o0)}/>`:'',
 pa:(d,f,o0=1,st='none',sw=0)=>o0>.01?`<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" ${op(o0)}/>`:'',
 /* an arrow with a solid head */
 ar:(x1,y1,x2,y2,f,w0,o0=1)=>{const l0=Math.hypot(x2-x1,y2-y1);if(l0<2||o0<=.01)return'';const q0=Math.min(l0*.55,w0*3.1),ux=(x2-x1)/l0,uy=(y2-y1)/l0,bx=x2-ux*q0,by=y2-uy*q0,h0=w0*1.55;return Q.ln(x1,y1,bx,by,f,w0,o0)+Q.pa(`M${n(x2)} ${n(y2)}L${n(bx-uy*h0)} ${n(by+ux*h0)}L${n(bx+uy*h0)} ${n(by-ux*h0)}Z`,f,o0)},
 br:(X0,Y0,w0,h0,o0=1)=>{const t=Math.min(12,w0*.16);return Q.pa(`M${n(X0+t)} ${n(Y0)}H${n(X0)}V${n(Y0+h0)}H${n(X0+t)}M${n(X0+w0-t)} ${n(Y0)}H${n(X0+w0)}V${n(Y0+h0)}H${n(X0+w0-t)}`,'none',o0,c.ink,4.5)},
 w:s0=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${s0}</svg>`};return Q};

const sbs=(Q,X0,Y0,B0,S0,o0={})=>{const z=(o0.z||1)*Q.fs;return Q.tx(X0,Y0,`${B0}<tspan dy="${(z*.24).toFixed(1)}" font-size="${(z*.68).toFixed(1)}">${S0}</tspan>`,o0)};
/* the drawing kit of the approved op-amp schematics */
function okit(th,fs0=23){
 const c={...PAL[th],tri:th==='dark'?'#18233a':'#eef2ff'},n=v=>v.toFixed(1),cl=v=>Math.max(0,Math.min(1,v)),a=k=>`opacity="${cl(k).toFixed(3)}"`,K={dim:1,fs:fs0};
 const tx=(x,y,str,{z=1,f=c.ink,an='start',op=1,wt=700,halo=1}={})=>{op=cl(op)*K.dim;if(op<=.01)return'';const q=K.fs*z,sub=str.replace(/_\{([^}]*)\}/g,(m,v)=>`<tspan dy="${n(q*.22)}" font-size="${n(q*.72)}">${v}</tspan><tspan dy="${n(-q*.22)}" font-size="${n(q)}">\u200b</tspan>`),t=`x="${n(x)}" y="${n(y)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${n(q)}" font-weight="${wt}" text-anchor="${an}"`;return `<g ${a(op)}>${halo?`<text ${t} aria-hidden="true" stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}">${sub}</text>`:''}<text ${t} fill="${f}">${sub}</text></g>`};
 const len=q=>q.slice(1).reduce((t,v,j)=>t+Math.hypot(v[0]-q[j][0],v[1]-q[j][1]),0);
 const cut=(q,u)=>{let L=len(q)*cl(u);const z=[q[0]];for(let j=1;j<q.length;j++){const d=Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1]);if(d>=L){const t=d?L/d:0;z.push([q[j-1][0]+(q[j][0]-q[j-1][0])*t,q[j-1][1]+(q[j][1]-q[j-1][1])*t]);break}z.push(q[j]);L-=d}return z};
 const pd=q=>q.map((v,j)=>(j?'L':'M')+n(v[0])+' '+n(v[1])).join('');
 const wire=(q,u=1,col=c.ink,k=5,op=1,ds='')=>u<=.004||op<=.01?'':`<path d="${pd(cut(q,u))}" fill="none" stroke="${col}" stroke-width="${k}" stroke-linecap="${ds?'butt':'round'}" stroke-linejoin="round" ${ds?`stroke-dasharray="${ds}"`:''} ${a(op)}/>`;
 const dot=(x,y,rd,f,op=1,st='')=>op>.01?`<circle cx="${n(x)}" cy="${n(y)}" r="${n(rd)}" fill="${f}" ${st?`stroke="${st}" stroke-width="5"`:''} ${a(op)}/>`:'';
 const arrow=(x1,y1,x2,y2,col,u=1,k=7,op=1)=>{if(u<=.02||op<=.01)return'';const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L,l=L*cl(u),h=Math.min(18,l*.8),X=x1+ux*l,Y=y1+uy*l,bx=X-ux*h,by=Y-uy*h,g=h*.62;return `<g ${a(op)}><path d="M${n(x1)} ${n(y1)}L${n(bx)} ${n(by)}" fill="none" stroke="${col}" stroke-width="${k}" stroke-linecap="round"/><path d="M${n(bx-uy*g)} ${n(by+ux*g)}L${n(bx+uy*g)} ${n(by-ux*g)}L${n(X)} ${n(Y)}Z" fill="${col}"/></g>`};
 const hl=(x,y,k)=>k>.01?`<circle cx="${n(x)}" cy="${n(y)}" r="21" fill="#ffd400" ${a(k)}/>`:'';
 /* a resistor on a horizontal wire: the points of its zigzag */
 const zig=(x1,x2,y)=>{const q=[[x1,y]],m=6,d=(x2-x1)/m;for(let j=0;j<m;j++)q.push([x1+d*(j+.5),y+(j%2?15:-15)]);q.push([x2,y]);return q};
 const flow=(q,u,op=1)=>u<=.01?'':`<path class="flow" d="${pd(cut(q,u))}" fill="none" stroke="${c.red}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 40" data-delay="-${(performance.now()%1300)|0}ms" ${a(op)}/>`;
 const gnd=(x,y,op=1)=>op<=.01?'':`<g ${a(op)}>`+wire([[x-24,y],[x+24,y]])+wire([[x-15,y+10],[x+15,y+10]])+wire([[x-6,y+20],[x+6,y+20]])+'</g>';
 const tri=(x,y,wd,h,op)=>op<=.01?'':`<path d="M${n(x)} ${n(y-h/2)}L${n(x)} ${n(y+h/2)}L${n(x+wd)} ${n(y)}Z" fill="${c.tri}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round" ${a(op)}/>`;
 const wrap=(q,W,H)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${q}</svg>`;
 return Object.assign(K,{c,n,cl,a,tx,wire,dot,arrow,hl,zig,flow,gnd,tri,cut,pd,wrap})}

/* ---------- the op-amp circuit, drawn like the approved inverting one. two places can hold a resistor or a capacitor ---------- */
const OW=760,capS=(K,x,y,x1,x2,op)=>op<=.01?'':K.wire([[x1,y],[x-11,y]],1,K.c.ink,5,op)+K.wire([[x+11,y],[x2,y]],1,K.c.ink,5,op)+K.wire([[x-11,y-27],[x-11,y+27]],1,K.c.ink,7,op)+K.wire([[x+11,y-27],[x+11,y+27]],1,K.c.ink,7,op);
const LAB={0:{r:'R_{in}',c:'C',f:'R_{f}',v:'v_{s}',o:'v_{o}'},1:{r:'R_{in} = 10 kΩ',c:'C = 0.1 μF',f:'R_{f} = 10 kΩ',v:'v_{s}',o:'v_{o}'},2:{r:'10 kΩ',c:'−j10 kΩ',f:'10 kΩ',v:'2∠0° V',o:'V_{o}'},3:{r:'10 kΩ',c:'−j5 kΩ',f:'10 kΩ',v:'2∠0° V',o:'V_{o}'}};
const ota=(q)=>L(10,-82,cl(q.rf));
/* q: the scene. live: numbers to show at the source and the output */
const oa=(K,q,live,th)=>{const {c,tx,wire,dot,arrow,zig,gnd,tri,flow,a}=K,N=q.lab||LAB[Math.round(q.lm)],W5=(p0,op=1)=>wire(p0,1,c.ink,5,op),yN=250,yf=112,y2=22,xN=330,xO=628,B=470,ye=(x,y,w,h,k)=>k>.01?`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="12" fill="#ffd400" ${a(k*.75)}/>`:'';let O='';
 const cf=cl(q.cf),ci=cl(q.ci),rf=cl(q.rf),up=k=>-46*(1-k);
 O+=ye(215,yN,150,76,q.hi)+ye(480,yf,164,76,q.hf)+ye(480,y2,164,70,q.hx)+ye(82,365,1,1,0);
 const loop=(p0,u)=>wire(p0,u,'#ffd400',20,th==='dark'?.5:.8);
 O+=loop([[82,B],[82,yN],[xN,yN],[xN,B]],q.li)+loop([[xN,B],[xN,yf],[xO,yf],[xO,B]],q.lo);
 if(q.li>.7)O+=wire([[xN,yN+14],[xN,B]],1,c.blue,4,cl(q.li*3-2),'8 8');if(q.lo>.7)O+=wire([[xN,yN+14],[xN,B]],1,c.blue,4,cl(q.lo*3-2),'8 8')+wire([[xO,314],[xO,B]],1,c.blue,4,cl(q.lo*3-2),'8 8');
 /* wires, then the two parts */
 O+=W5([[82,329],[82,yN],[160,yN]])+W5([[270,yN],[424,yN]])+W5([[xN,yN],[xN,yf],[420,yf]])+W5([[540,yf],[xO,yf],[xO,300]]);
 if(rf>.01)O+=`<g transform="translate(0 ${up(rf).toFixed(1)})">`+W5([[xN,yf],[xN,y2],...zig(420,540,y2),[xO,y2],[xO,yf]],rf)+tx(480,y2-32,N.x||(q.lm>.5?(q.lm>1.5?'50 kΩ':'R_{f} = 50 kΩ'):'R_{f}'),{an:'middle',z:1.15,op:rf})+dot(xN,yf,8,c.ink,rf)+dot(xO,yf,8,c.ink,rf)+'</g>';
 const put=(k,s0)=>k>.01?`<g transform="translate(0 ${up(k).toFixed(1)})">${s0}</g>`:'';
 const in9=k=>cl(2*k-1),ou=k=>cl(1-2*k);O+=put(ou(ci),wire(zig(160,270,yN),1,c.ink,5,ou(ci)))+put(in9(ci),capS(K,215,yN,160,270,in9(ci)))+put(ou(cf),wire(zig(420,540,yf),1,c.ink,5,ou(cf)))+put(in9(cf),capS(K,480,yf,420,540,in9(cf)));
 O+=tx(q.iv>.5?242:230,212,N.r,{an:'middle',z:q.lm>.5&&q.lm<1.5?1.02:1.15,op:ou(ci)})+tx(230,206,N.c,{an:'middle',z:1.15,op:in9(ci)})+tx(q.lm>.5&&q.lm<1.5?505:480,rf>.01?yf+56:72,N.c,{an:'middle',z:1.15,op:in9(cf)})+tx(q.lm>.5&&q.lm<1.5?505:480,72,N.f,{an:'middle',z:1.15,op:ou(cf)*(1-rf)});
 /* the source, the ground, the op-amp */
 O+=`<circle cx="82" cy="365" r="36" fill="${c.bg}" stroke="${c.ink}" stroke-width="6"/>`+tx(82,358,'+',{an:'middle',z:1.05,halo:0})+tx(82,390,'−',{an:'middle',z:1.05,halo:0})+W5([[82,401],[82,452]])+gnd(82,452)+W5([[424,350],[350,350],[350,430]])+gnd(350,430);
 O+=W5([[504,254],[504,194]])+W5([[504,346],[504,406]])+tx(515,rf>.01&&cf>.5?204:190,'+'+(N.s||(q.lm>.5?'12 V':'V_{CC}')),{f:c.blue})+tx(515,432,'−'+(N.s||(q.lm>.5?'12 V':'V_{CC}')),{f:c.blue});
 O+=ye(447,yN,34,44,q.hn)+tri(424,300,162,190,1)+(q.hp>.01?`<circle cx="446" cy="351" r="19" fill="#ffd400" ${a(q.hp)}/>`:'')+(q.hn>.01?`<circle cx="446" cy="251" r="19" fill="#ffd400" ${a(q.hn)}/>`:'')+tx(438,260,'−',{z:1.5,halo:0,f:q.hn>.5?'#101418':c.ink})+tx(438,360,'+',{z:1.5,halo:0,f:q.hp>.5?'#101418':c.ink})+tx(504,309,'A',{z:1.35,an:'middle',halo:0});
 O+=W5([[586,300],[670,300]])+dot(xO,300,8,c.ink)+`<circle cx="677" cy="300" r="7" fill="${c.bg}" stroke="${c.ink}" stroke-width="5"/>`+tx(642,340,live?live[1]:N.o,{f:c.blue,z:1.15});
 O+=tx(130,406,live?live[0]:N.v,{f:c.blue,z:1.15})+dot(xN,yN,11,c.vio)+(q.nA>.5?tx(xN+11,yN+31,'V_{N}',{z:1.3,f:c.vio}):tx(xN+11,yN+31,'N',{z:1.3,f:c.vio}));
 if(q.nA>.01)O+=dot(82,yN,11,c.blue,q.nA)+tx(70,yN-18,'V_{A}',{z:1.3,f:c.blue,op:q.nA,an:'middle'})+dot(xO,300,11,c.blue,q.nA);
 if(q.z0>.01)O+=tx(300,q.i1>.01?292:292,q.nA>.5?'0 V':'v_{n} = 0',{an:'end',z:1.15,f:c.blue,op:q.z0})+(q.nA>.5?'':tx(338,372,'v_{p} = 0',{an:'end',z:1.15,f:c.blue,op:q.z0*(1-cl(Math.max(q.li,q.lo)*3))}));else if(q.hp>.01)O+=tx(338,372,'v_{p} = 0',{an:'end',z:1.15,f:c.blue,op:q.hp});
 if(q.nr>.01)O+=gnd(82,452).replaceAll(c.ink,c.gr)+gnd(350,430).replaceAll(c.ink,c.gr)+tx(116,470,'0 V',{f:c.gr,z:1.1,op:q.nr});
 /* moving charge, and the two currents; dr is the direction */
 const dr=q.dr===undefined?1:q.dr,fl=(p0,o0)=>o0>.01&&dr?flow(dr>0?p0:p0.slice().reverse(),1,o0):'';
 O+=fl([[82,325],[82,yN],[152,yN]],q.i1)+fl([[278,yN],[xN-12,yN]],q.i1)+fl([[xN,yN-14],[xN,yf],[412,yf]],q.i2)+fl([[548,yf],[xO,yf],[xO,288]],q.i2);
 const ay=q.nA>.5?0:1,av=(x1,y,x2,o0)=>dr?(dr>0?arrow(x1,y,x2,y,c.red,o0,8):arrow(x2,y,x1,y,c.red,o0,8)):'';
 O+=av(98,222,142,q.i1*ay)+tx(q.iv>.5?146:121,q.iv>.5?196:206,q.iv>.5?'0.2 mA':'i',{f:c.red,z:1.15,an:q.iv>.5?'end':'middle',op:q.i1*ay*(dr?1:0)})+av(348,88,392,q.i2*(1-rf)*ay)+tx(q.iv>.5?352:369,72,q.iv>.5?'0.2 mA':'i_{f}',{f:c.red,z:1.15,an:'middle',op:q.i2*(1-rf)*ay*(dr?1:0)});
 /* the voltage on the capacitor: bigger signs for more charge */
 if(cf>.9&&Math.abs(q.sg)>.02){const k=Math.abs(q.sg),z=.8+k*.55,l=q.sg>0?'+':'−',r0=q.sg>0?'−':'+';for(const dy of k>.6?[-17,21]:[8])O+=tx(449,yf+dy+(k>.6?0:20),l,{an:'middle',z,f:c.blue,op:cl(k*3)})+tx(511,yf+dy+(k>.6?0:20),r0,{an:'middle',z,f:c.blue,op:cl(k*3)})}
 return O};
/* where a tile starts, in the units of the drawing */
const OP={i:[215,250],f:[480,112],x:[480,22]};
const LINES={2:{own:[[['1','10'],'i'],[['1','−j10'],'f']],nb:[[['V','A'],['1','10'],'i'],[['V','o'],['1','−j10'],'f']]},3:{own:[[['1','10'],'i'],[['1','50'],'x'],[['1','−j10'],'f']],nb:[[['V','A'],['1','10'],'i'],[['V','o'],['1','50'],'x'],[null,['1','−j10'],'f']]}};
/* the line of node N: tiles fly from the circuit. first row the own bracket, second row the neighbors */
const build=(Q,B0,at,e0,q,o0)=>{const {c,fs,tx,n,pa}=Q,nt=e0.own.length,f1=fs*1.25,tw=Math.min((B0.w-f1*9)/4,B0.h*.3,fs*4.6),th0=Math.min(tw*1.05,B0.h*.33),y1=B0.y+fs*2+th0/2,y2=y1+th0*1.3,G=[q.g1,q.g2,q.g3],E=[q.e1,q.e2,q.e3];
 const wd=(k0)=>k0*tw+(k0-1)*f1*1.5,w1=f1*2.4+wd(nt)+f1*1.2,nb3=e0.nb.length===3,w2=f1*3.2+tw+f1*3.6+(nb3?wd(2)+f1:tw)+f1*2.6,x1=B0.x+(B0.w-Math.max(w1,w2))/2,x2=x1;let O=tx(x1,B0.y+fs*1.15,'the line of node N',{an:'start',z:1.05,op:o0}),T='';
 const fly=(k0,a0,X1,Y1,t0,fl,tc)=>{if(k0<=.005)return;const v0=cl(k0),p0=at(OP[a0]),X=L(p0[0],X1,v0),Y=L(p0[1],Y1,v0)-Math.sin(Math.PI*v0)*fs*2;T+=tile(Q,X,Y,tw,th0,t0,fl,tc,o0*cl(k0*8),L(.7,1,v0))};
 const bw=(X0,Y0,d0,o1)=>pa(`M${n(X0+d0*fs*.5)} ${n(Y0-th0*.56)}H${n(X0)}V${n(Y0+th0*.56)}H${n(X0+d0*fs*.5)}`,'none',o1,c.ink,4);
 const gone=q.g1<.01&&q.e1>.5?.18:1;O+=sbs(Q,x1+f1,y1+fs*.5,'V','N',{f:q.g1>.01?c.vio:c.dim,z:1.6,op:o0});let X=x1+f1*2.9;O+=bw(X-f1*.35,y1,1,o0*cl(q.g1*3-2));e0.own.forEach(([t0,a0],k0)=>{const xc=X+tw/2+k0*(tw+f1*1.5);if(k0)O+=tx(xc-tw/2-f1*.75,y1+fs*.45,'+',{z:1.4,op:o0*cl(G[k0]*3-2)});fly(G[k0],a0,xc,y1,t0,c.tile,c.bg)});O+=bw(X+wd(nt)+f1*.35,y1,-1,o0*cl(G[nt-1]*3-2));
 if(q.g1<.01&&q.e1>.5)O+=tx(X+f1*.4,y1+fs*.5,'V<tspan dy="4" font-size="70%">N</tspan><tspan dy="-4"> = 0, so this term is gone</tspan>',{an:'start',z:1.15,f:c.vio,op:o0});
 X=x2;const mi=(k0)=>{O+=tx(X+f1*.3,y2+fs*.5,'−',{z:1.7,op:o0*cl(k0*2)});X+=f1*.9};mi(E[0]);O+=sbs(Q,X+f1*.9,y2+fs*.5,'V','A',{f:c.blue,z:1.6,op:o0*cl(E[0]*2)});X+=f1*2.3;fly(E[0],'i',X+tw/2,y2,e0.nb[0][1],c.ye,'#101418');X+=tw+f1*.8;mi(E[1]);O+=sbs(Q,X+f1*.9,y2+fs*.5,'V','o',{f:c.blue,z:1.6,op:o0*cl(E[1]*2)});X+=f1*2.4;if(nb3){O+=bw(X-f1*.2,y2,1,o0*cl(E[1]*3-2));X+=f1*.2}
 e0.nb.slice(1).forEach(([,t0,a0],k0)=>{if(k0){O+=tx(X+f1*.4,y2+fs*.45,'+',{z:1.4,op:o0*cl(E[2]*3-2)});X+=f1*1.2}fly(E[k0+1],a0,X+tw/2,y2,t0,c.ye,'#101418');X+=tw+f1*.35});if(nb3){O+=bw(X+f1*.1,y2,-1,o0*cl(E[2]*3-2));X+=f1*.4}O+=tx(X+f1*.4,y2+fs*.55,'= 0',{an:'start',z:1.7,op:o0*q.en});return O+T};
/* one number tile, a fraction or a whole number. fl fill, tc text color */
const tile=(Q,X0,Y0,w1,h1,t0,fl,tc,o0=1,z0=1)=>{const f=Q.fs,w2=w1*z0,h2=h1*z0;let O=Q.rc(X0-w2/2,Y0-h2/2,w2,h2,fl,o0,'none',0,9);if(t0.length>1){const z=Math.min(h2*.36/f,w2*.36/f);O+=Q.tx(X0,Y0-h2*.1,t0[0],{z,f:tc,op:o0})+Q.ln(X0-w2*.3,Y0,X0+w2*.3,Y0,tc,2.6,o0)+Q.tx(X0,Y0+h2*.38,t0[1],{z,f:tc,op:o0})}else{const z=Math.min(h2*.4/f,w2/(Math.max(2.4,t0[0].length*.68)*f));O+=Q.tx(X0,Y0+f*z*.36,t0[0],{z,f:tc,op:o0})}return O};

/* ---------- the plots. time in ms, voltages in volts ---------- */
const sq=(t,T,A)=>((t%T)+T)%T<T/2?A:-A,tr=(t,T,A)=>{const u=((t%T)+T)%T/T;return u<.5?A-4*A*u:-A+4*A*(u-.5)};
const RP=101.31*Math.PI/180;
const EX={1:{T:9,y0:-13.5,y1:4,sy:4,sx:1,vs:()=>2,vo:t=>Math.max(-12,-2*t),lim:1,ar:1},
 2:{T:8,y0:-3,y1:3,sy:1,sx:1,vs:t=>sq(t,4,2),vo:t=>tr(t,4,2),ar:1},
 3:{T:12.566,y0:-3,y1:3,sy:1,sx:2,vs:t=>2*Math.cos(t),vo:t=>-2*Math.sin(t),ar:1,ph:[[2,0],[2,90]],w:1},
 4:{T:12.566,y0:-3,y1:3,sy:1,sx:2,vs:t=>2*Math.cos(2*t),vo:t=>-Math.sin(2*t),ph:[[2,0],[1,90]],w:2},
 5:{T:8,y0:-3,y1:3,sy:1,sx:1,vs:t=>tr(t,4,2),vo:t=>sq(t,4,2)},
 6:{T:12.566,y0:-3,y1:3,sy:1,sx:2,vs:t=>2*Math.cos(t),vo:t=>1.961*Math.cos(t+RP),v2:t=>-2*Math.sin(t),g:'ideal',ph:[[2,0],[1.961,101.3]],w:1},
 7:{T:16,y0:-13.5,y1:3,sy:4,sx:2,un:'t, seconds',vs:()=>.001,vo:t=>Math.max(-12,-t),v2:()=>-.005,g:'with the 50 kΩ resistor: −5 mV',lim:1,hs:1},
 8:{T:8,y0:-5,y1:5,sy:1,sx:1,vs:t=>tr(t,4,2)+.05*Math.sin(40*t),vo:t=>sq(t,4,2)-2*Math.cos(40*t),N:1600,top:1}};
for(const q in EX){const e=EX[q],N=e.N||400,at=f=>[...Array(N+1).keys()].map(k0=>{const t=e.T*k0/N;return[t,f(t)]});e.P={vs:at(e.vs),vo:at(e.vo),v2:e.v2&&at(e.v2)}}
const nv=v0=>nf(v0,Math.abs(v0)<10?1:0);
const scope=(Q,B0,e,q,o0)=>{const {c,fs,tx,ln,pa,n,dt}=Q,x0=B0.x+fs*2.6,x1=B0.x+B0.w-fs*1.4,y0=B0.y+fs*2,y1=B0.y+B0.h-fs*.6,X=t=>x0+(x1-x0)*t/e.T,Y=v0=>y1-(y1-y0)*(v0-e.y0)/(e.y1-e.y0),ct=Math.min(e.T,q.ct);let O='';
 for(let t=e.sx;t<=e.T+1e-9;t+=e.sx)O+=ln(X(t),y0,X(t),y1,c.grid,1.5,o0);for(let v0=Math.ceil(e.y0/e.sy)*e.sy;v0<=e.y1+1e-9;v0+=e.sy)O+=ln(x0,Y(v0),x1,Y(v0),c.grid,1.5,o0)+tx(x0-fs*.5,Y(v0)+fs*.35,mn(v0),{z:.9,an:'end',op:o0});
 const line=(P,u0,f,w0,o1=1,ds='')=>{const m=[];for(const p0 of P){if(p0[0]>u0+1e-9)break;m.push(p0)}if(m.length<2)return'';const d=m.map(([t,v0],k0)=>(k0?'L':'M')+n(X(t))+' '+n(Y(Math.max(e.y0,Math.min(e.y1,v0))))).join('');return `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w0}" stroke-linejoin="round" stroke-linecap="round" ${ds?`stroke-dasharray="${ds}"`:''} opacity="${(o0*o1).toFixed(3)}"/>`};
 if(e.ar&&q.ar>.01&&ct>.03){let d=`M${n(X(0))} ${n(Y(0))}`;for(const [t,v0] of e.P.vs){if(t>ct)break;d+=`L${n(X(t))} ${n(Y(v0))}`}O+=pa(d+`L${n(X(ct))} ${n(Y(0))}Z`,c.ye,.75*o0*q.ar)}
 if(e.lim)O+=ln(x0,Y(-12),x1,Y(-12),c.red,4,o0,'12 8')+tx(x1-fs*.4,Y(-12)+fs*1.2,'the supply: −12 V',{an:'end',f:c.red,z:.95,op:o0,halo:1});
 O+=ln(x0,Y(0),x1+fs*.7,Y(0),c.ink,4,o0)+ln(x0,y1,x0,y0-fs*.3,c.ink,4,o0);let AX='';const lx=Math.max(1,Math.round(e.T/e.sx/4))*e.sx;for(let t=lx;t<e.T*(e.un?.8:.9);t+=lx)AX+=tx(X(t),Y(0)+fs*1.25,mn(t),{z:.9,halo:1,op:o0});AX+=tx(x1+fs*.7,Y(0)+fs*1.25,e.un||'t, ms',{an:'end',z:1,halo:1,op:o0});
 if(!e.hs&&!e.top)O+=line(e.P.vs,e.T,c.or,5);if(e.v2&&q.op2>.01){const w0=Math.round(q.ex)===7;O+=line(e.P.v2,w0?e.T*q.op2:e.T,w0?c.gr:c.vio,w0?8:4,w0?1:q.op2,w0?'':'9 7')+tx(w0?X(e.T*.98):X(e.T*.36),w0?Y(0)-fs*2:Y(-2)+fs*1.5,e.g,{an:w0?'end':'middle',f:w0?c.gr:c.vio,z:1,halo:1,op:o0*cl(q.op2*3-2)})}
 O+=line(e.P.vo,ct,c.blue,e.top?4:7);if(e.top)O+=line(e.P.vs,e.T,c.or,6);if(ct>.03)O+=dt(X(ct),Y(Math.max(e.y0,Math.min(e.y1,e.vo(ct)))),9,c.blue,o0,c.bg,3);
 O+=AX;
 /* names */
 const yl=B0.y+fs*1.1;O+=(e.hs?'':sbs(Q,x0+fs*.2,yl,'v','s',{f:c.or,z:1.3,an:'start',op:o0})+tx(x0+fs*2.2,yl,'input',{f:c.or,z:1,an:'start',op:o0}))+sbs(Q,x0+fs*(e.hs?.2:7.2),yl,'v','o',{f:c.blue,z:1.3,an:'start',op:o0})+tx(x0+fs*(e.hs?2.2:9.2),yl,'output, in volts',{f:c.blue,z:1,an:'start',op:o0});
 return O};
/* two arrows that turn together */
const spin2=(Q,B0,e,ct,o0)=>{const {c,fs,ar,ln,n,tx,pa}=Q,R=Math.min(B0.w,B0.h)*.42,x0=B0.x+B0.w/2,y0=B0.y+B0.h/2;let O=pa(`M${n(x0+R)} ${n(y0)}A${n(R)} ${n(R)} 0 1 0 ${n(x0-R)} ${n(y0)}A${n(R)} ${n(R)} 0 1 0 ${n(x0+R)} ${n(y0)}Z`,'none',o0,c.grid,2)+ln(x0-R*1.08,y0,x0+R*1.08,y0,c.ink,3,o0)+ln(x0,y0-R*1.08,x0,y0+R*1.08,c.ink,3,o0);
 e.ph.forEach(([m,d0],k0)=>{const a0=d0*Math.PI/180+e.w*ct,l0=R*m/2,cx=x0+l0*Math.cos(a0),cy=y0-l0*Math.sin(a0),f=k0?c.blue:c.or;O+=ar(x0,y0,cx,cy,f,8,o0)+sbs(Q,x0+(l0+fs*1.2)*Math.cos(a0),y0-(l0+fs*1.2)*Math.sin(a0)+fs*.4,'V',k0?'o':'A',{f,z:1.2,halo:1,op:o0})});return O};
/* the lecture's picture */
function graph(q,W,H,th){const fs=Math.max(12.5,Math.min(19,Math.min(W/44,H/24))),sm=W<520,Q=kit(W,H,th,sm?12.5:fs),{tx,rc,c}=Q;let O='';const a9=cl(q.pz),e=EX[Math.round(q.ex)],kd=Math.round(q.kd),on=a9>.01&&kd===1&&q.ct>.015;
 const hT=ota(q),hh=486-hT,BH=H*L(.98,.5,a9),S0=Math.min((W-4)/OW,BH/hh),ox=(W-OW*S0)/2,oy=(BH-hh*S0)/2-hT*S0;
 if(q.co>.01){const K=okit(th,sm?25:L(23,26,a9)),t=Math.min(e.T,q.ct),vi=e.vs(t);let live=null;if(on&&q.lm<1.5)live=[Math.round(q.ex)===7?'1 mV':nv(e.vs(Math.max(0,t-.001)))+' V',nv(e.vo(Math.max(0,t-.001)))+' V'];else if(q.lm>.5&&q.lm<1.5&&a9>.5)live=[Math.round(q.ex)===7?'1 mV':Math.round(q.ex)===3?'2 cos(1000t) V':nv(vi)+' V','v_{o}'];if(live&&q.op2>.5&&Math.round(q.ex)===7)live[1]='−5 mV';
  /* direction of the current: with the input for an integrator, with its slope for a differentiator */
  let dr=1;if(a9>.5&&kd===1&&q.lm<1.5){const h=.02,t9=Math.max(0,t-.001),sl=q.ci>.5?(e.vs(t9)-e.vs(Math.max(0,t9-h))):e.vs(t9);dr=Math.abs(sl)<1e-9?0:sl>0?1:-1;if(q.ci>.5&&t<.03)dr=-1;if(e.lim&&e.vo(t)<=-12&&Math.round(q.ex)===1)dr=0}
  O+=`<g opacity="${cl(q.co).toFixed(3)}"><g transform="translate(${ox.toFixed(1)} ${oy.toFixed(1)}) scale(${S0.toFixed(4)})">${oa(K,{...q,dr},live,th)}</g></g>`}
 if(a9>.01){const B0={x:3,y:H*.515,w:W-6,h:H*.48};if(kd===1){const f0=cl(q.fz),w0=f0>.01?B0.h*(sm?.72:1):0;if(f0>.01)O+=spin2(Q,{x:B0.x,y:B0.y,w:w0,h:B0.h},e,Math.min(e.T,q.ct),a9*f0);O+=scope(Q,{x:B0.x+w0,y:B0.y,w:B0.w-w0,h:B0.h},e,q,a9)}else O+=build(Q,B0,p0=>[ox+p0[0]*S0,oy+p0[1]*S0],LINES[kd],q,a9)}
 if(q.sm>.01){const R=[['capacitor in the feedback','capacitor at the input'],['adds up the input: area','slope of the input'],['square → triangle','triangle → square'],['fast signals: smaller','fast signals: bigger'],['weak point: constant input','weak point: fast noise']],rh=(H-6)/6,cw=(W-10)/2;O+=tx(cw/2,rh*.62,'integrator',{z:sm?1.2:1.6,f:c.blue,op:q.sm})+tx(cw*1.5+10,rh*.62,'differentiator',{z:sm?1.2:1.6,f:c.red,op:q.sm});R.forEach((r0,k)=>{const k0=cl(q.sr-k)*q.sm;if(k0<=.01)return;const y=rh*(k+.95),last=k===4;for(const s0 of[0,1])O+=rc(s0*(cw+10),y+4,cw,rh-10,last?c.red:c.box,k0,'none',0,9)+tx(s0*(cw+10)+cw/2,y+rh*.5+Q.fs*.35,r0[s0],{z:sm?.84:1.3,f:last?c.on:c.ink,op:k0})})}
 return Q.w(O)}
// ── END DRAWING KITS AND THE LECTURE PICTURE ─────────────────────────────────────────────────────
// ── PLAYER ───────────────────────────────────────────────────────────────────────────────────────
/* The played page's player, with recorded clips (one per sentence, through shared.js) in place of live speech; four sittings; the off-screen counter. */
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,kd:to.kd,lm:to.lm,ex:to.ex,iv:to.iv};const snap=(on,ks)=>{if(on)for(const q of ks.split(' '))if(!an[q])from[q]=to[q]};snap(cur.pz<.01||to.kd!==cur.kd||to.ex!==cur.ex,'ct ar op2 g1 g2 g3 e1 e2 e3 en fz');snap(cur.sm<.01,'sr');snap(cur.co<.01,'cf ci rf nA nr z0 i1 i2 sg');Object.assign(from,b[8]||{});cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${RED(b[0],w0)?' four':''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h;fitEq()}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('lpos').textContent='Sentence '+(k+1)+' of '+S.length;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* a long or tall equation gets smaller type, so that all of it stays on the screen */
function fitEq(){const e0=$('eq');e0.style.fontSize='';let q=parseFloat(getComputedStyle(e0).fontSize)||30;for(let j=0;j<14&&q>13&&(e0.scrollWidth>e0.clientWidth+1||[...e0.children].some(c0=>c0.offsetHeight>e0.clientHeight-2&&e0.children.length<3));j++){q-=1.5;e0.style.fontSize=q+'px'}}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length){d.replaceChildren();return}
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}${RED(l[0],l[3])?' four':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<16&&q>15&&(d.scrollHeight>d.clientHeight+1&&!small||[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1));j++){q-=1;d.style.setProperty('--ds',q+'px')}}
/* the lecture is played in four sittings; Play stops at the end of each */
function sit(){return SIT.findIndex(q=>S[k][0]<=q[1])}
function sitEnd(){return k===S.length-1||S[k][0]===SIT[sit()][1]&&S[k+1][0]!==S[k][0]}
/* site: one recorded clip per sentence (CLIPS, from build.py: one list per part, in order); IX is each sentence's place in its part */
const IX=S.map((b0,j)=>j-S.findIndex(x=>x[0]===b0[0])),OWNER={yield(){}};
if(CLIPS.length!==PARTS.length||CLIPS.reduce((t,x)=>t+x.length,0)!==S.length||S.some((b0,j)=>typeof (CLIPS[b0[0]]||[])[IX[j]]!=='string'))throw new Error('C20b: the clips do not match the sentences');
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js) */
function stop(){tok++;clearTimeout(timer);hushClip(OWNER);uiStop(UI)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1&&!sitEnd()){k++;step()}else{playing=false;label()}},Math.max(1400+((b[9]||{}).h||0),min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[b[0]][IX[k]],OWNER,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*430+900);timer=setTimeout(fin,n*430+900)}}
const label=()=>{$('play').textContent=playing?'Pause':sitEnd()?(sit()<SIT.length-1?'Play part '+(sit()+2):'Play again'):'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(sitEnd()){if(sit()<SIT.length-1)k++;else{k=0;cur={...Z}}}else if(k===0)cur={...Z};playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(d?'dark':'light');sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),SIT.map((q,j)=>`<div class="st s${j}"><b>${j+1}. ${q[2]}</b><span>${PARTS.slice(q[0],q[1]+1).map(x=>`<button>${x}</button>`).join('')}</span></div>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(/INPUT|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fitEq();fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
// ── END PLAYER ───────────────────────────────────────────────────────────────────────────────────
// ── DRAW A SIGNAL ────────────────────────────────────────────────────────────────────────────────
/* The played page's Draw section: draw an input, choose integrator or differentiator, R C slider, Run it. */
/* ---------- draw a signal ---------- */
const clip=(v0,a,b0)=>Math.max(a,Math.min(b0,v0)),pics2=(id,f)=>{const e0=$(id),W=e0.clientWidth,H=e0.clientHeight;if(W&&H)mk(e0,f(W,H))},qk=(W,H)=>kit(W,H,theme(),Math.max(12,Math.min(18,W/38)));
const DN=320,DT=8,dr={c:'i',s:'square',rc:1,u:[],ct:DT,free:0};let run=0,pen=null;
const WAVE={const:()=>2,square:t=>sq(t,4,2),tri:t=>tr(t,4,2),sine:t=>2*Math.sin(Math.PI*t/2),zero:()=>0};
const setW=w=>{dr.s=w;dr.free=0;dr.u=[...Array(DN+1).keys()].map(k0=>WAVE[w](DT*k0/DN))};
/* what each circuit does: add up the area, or take the slope. both stop at the supplies */
const work=(u,rc,c0,free)=>{const h=DT/DN;if(c0==='i'){const v=[0];for(let k0=1;k0<=DN;k0++)v.push(clip(v[k0-1]-(u[k0-1]+u[k0])/2*h/rc,-12,12));return v}
 const m=free?6:1,at=k0=>u[clip(k0,0,DN)];let g=u.map((_,k0)=>(at(k0+m)-at(k0-m))/((Math.min(DN,k0+m)-Math.max(0,k0-m))*h));if(!free)g=u.map((_,k0)=>(at(Math.min(DN,k0+1))-at(Math.min(DN,k0+1)-1))/h);return g.map(x=>clip(-rc*x,-12,12))};
const pad=(Q,W,H)=>{const f=Q.fs;return{x0:f*2.6,x1:W-f*1.6,y0:f*1.9,y1:H-f*.5}};
function wave(W,H,v,M,sy,o){const Q=qk(W,H),{c,fs,ln,tx,n}=Q,P=pad(Q,W,H),X=t=>P.x0+(P.x1-P.x0)*t/DT,Y=a=>(P.y0+P.y1)/2-(P.y1-P.y0)/2*a/M,ct=dr.ct,K0=Math.round(DN*ct/DT);let O='';
 for(let t=1;t<=DT;t++)O+=ln(X(t),P.y0,X(t),P.y1,c.grid,1.5);for(let a=-Math.floor(M/sy)*sy;a<=M;a+=sy)O+=ln(P.x0,Y(a),P.x1,Y(a),c.grid,1.5)+tx(P.x0-fs*.5,Y(a)+fs*.35,mn(a),{z:.9,an:'end'});
 if(o.area){let d=`M${n(X(0))} ${n(Y(0))}`;for(let k0=0;k0<=K0;k0++)d+=`L${n(X(DT*k0/DN))} ${n(Y(v[k0]))}`;O+=Q.pa(d+`L${n(X(ct))} ${n(Y(0))}Z`,c.ye,.75)}
 if(M>12)for(const a of[-12,12])O+=ln(P.x0,Y(a),P.x1,Y(a),c.red,4,1,'12 8');
 O+=ln(P.x0,Y(0),P.x1+fs*.8,Y(0),c.ink,4)+ln(P.x0,P.y1,P.x0,P.y0-fs*.3,c.ink,4)+tx(P.x1+fs*.8,Y(0)-fs*.6,'t, ms',{an:'end',halo:1});for(const t of[2,4,6])O+=tx(X(t),Y(0)+fs*1.2,t,{z:.9,halo:1});
 const last=o.out?K0:DN;let d='';for(let k0=0;k0<=last;k0++)d+=(k0?'L':'M')+n(X(DT*k0/DN))+' '+n(Y(v[k0]));O+=Q.pa(d,'none',1,o.f,6)+sbs(Q,P.x0+fs*.2,fs*1.1,'v',o.nm,{f:o.f,z:1.3,an:'start'})+tx(P.x0+fs*2.2,fs*1.1,o.t,{f:o.f,an:'start'});
 if(o.out&&ct<DT)O+=Q.dt(X(ct),Y(v[K0]),9,o.f,1,c.bg,3);return Q.w(O)}
function drawMove(){if(!$('ga'))return;const v=work(dr.u,dr.rc,dr.c,dr.free),mx0=Math.max(...v.map(Math.abs)),M=mx0<=4.2?4.6:mx0<=8.2?8.8:13.5,I=dr.c==='i',C=PAL[theme()],hit=mx0>=11.99;
 pics2('ga',(W,H)=>wave(W,H,dr.u,4.6,2,{f:C.or,nm:'s',t:'input, in volts: draw here',area:I}));pics2('gb',(W,H)=>wave(W,H,v,M,M>12?4:2,{f:C.blue,nm:'o',t:'output, in volts',out:1}));
 mk($('eq2'),I?`<span>${vo} = −${fr('1',RC)} <span class="int">∫</span> ${vs} <i>dt</i></span><span>${RC} = ${nf(dr.rc,1)} ms</span>`:`<span>${DIF}</span><span>${RfC} = ${nf(dr.rc,1)} ms</span>`);
 const T0={i:{const:'A constant input: the output is a ramp.',square:'Square in, triangle out.',tri:'Each half of the triangle adds up to a curve, a parabola.',sine:'Sine in, minus the integral of sine out: a cosine, moved down or up by where it starts.',zero:'Nothing in, so the output stays where it is. Now draw something.'},d:{const:'A constant input has no slope, so the output is 0.',square:'A square wave is flat, with jumps. Each jump sends the output to a supply for a moment.',tri:'Triangle in, square out.',sine:'Sine in, minus cosine out.',zero:'No slope, no output. Now draw something.'}}[dr.c];
 mk($('live'),`<span>${dr.free?(I?'The output goes down while your input is positive, and up while it is negative.':'The output shows how steep your drawing is, with the sign turned around.'):T0[dr.s]}${hit&&!(dr.c==='d'&&dr.s==='square')?' It stops at the supply.':''}</span>`);
 mk($('nT'),I?`${RC}, ms`:`${RfC}, ms`);$('sT').value=dr.rc;$('oT').textContent=nf(dr.rc,1);$('ex').querySelectorAll('[data-c]').forEach(e0=>e0.classList.toggle('on',e0.dataset.c===dr.c));$('ex').querySelectorAll('[data-s]').forEach(e0=>e0.classList.toggle('on',!dr.free&&e0.dataset.s===dr.s))}
setW('square');const halt=()=>{cancelAnimationFrame(run);dr.ct=DT};
$('sT').oninput=e0=>{halt();dr.rc=+e0.target.value;drawMove()};$('ex').querySelectorAll('[data-c]').forEach(e0=>e0.onclick=()=>{halt();dr.c=e0.dataset.c;drawMove()});$('ex').querySelectorAll('[data-s]').forEach(e0=>e0.onclick=()=>{halt();setW(e0.dataset.s);drawMove()});
$('run').onclick=()=>{halt();if(calm){drawMove();return}const t0=performance.now(),f=t1=>{dr.ct=clip((t1-t0)/6000,0,1)*DT;drawMove();if(dr.ct<DT)run=requestAnimationFrame(f)};run=requestAnimationFrame(f)};
{const G0=$('ga'),at=e0=>{const q0=G0.getBoundingClientRect(),P=pad({fs:Math.max(12,Math.min(18,q0.width/38))},q0.width,q0.height);return[clip((e0.clientX-q0.left-P.x0)/(P.x1-P.x0),0,1)*DN,clip(((P.y0+P.y1)/2-(e0.clientY-q0.top))/((P.y1-P.y0)/2)*4.6,-4.5,4.5)]};
 const put=p1=>{const [k1,v1]=p1,[k0,v0]=pen||p1,a=Math.round(Math.min(k0,k1)),b0=Math.round(Math.max(k0,k1));for(let q=a;q<=b0;q++){const u=k1===k0?1:(q-k0)/(k1-k0);dr.u[q]=v0+(v1-v0)*clip(u,0,1)}pen=p1;drawMove()};
 G0.onpointerdown=e0=>{halt();dr.free=1;pen=null;e0.preventDefault();try{G0.setPointerCapture(e0.pointerId)}catch(_){}put(at(e0))};G0.onpointermove=e0=>{if(pen)put(at(e0))};G0.onpointerup=G0.onpointercancel=()=>{pen=null}}
// ── END DRAW A SIGNAL ────────────────────────────────────────────────────────────────────────────
// ── TURN THE FREQUENCY ───────────────────────────────────────────────────────────────────────────
/* The played page's Frequency section: one sine wave in and out, gain against frequency, the sweep. */
/* ---------- turn the frequency: R = 10 k, C = 0.1 uF, so RC = 1 ms ---------- */
const fq={c:'i',w:1000};let an3=0;
const GN={i:w=>[1000/w,90],d:w=>[w/1000,-90],r:w=>[5/Math.hypot(1,w/200),180-Math.atan(w/200)*180/Math.PI]},rnd=w=>{const p0=10**Math.floor(Math.log10(w)-1);return Math.round(w/p0)*p0};
function drawAim(){if(!$('p0'))return;const {c:cc,w}=fq,[G,ph]=GN[cc](w),T=4*Math.PI/w*1000,mx0=Math.max(1,G)*1.25,sy=[.5,1,2,4,5].find(v=>mx0/v<=4)||5,sx=[.1,.2,.5,1,2,5,10,20].find(v=>T/v<=9)||20,N=160,P=f=>[...Array(N+1).keys()].map(k0=>[T*k0/N,f(T*k0/N)]);
 const F1=t=>Math.cos(w*t/1000),F2=t=>G*Math.cos(w*t/1000+ph*Math.PI/180),e={T,y0:-mx0,y1:mx0,sy,sx,vs:F1,vo:F2,P:{vs:P(F1),vo:P(F2)}};
 pics2('p0',(W,H)=>{const Q=qk(W,H);return Q.w(scope(Q,{x:0,y:0,w:W,h:H-Q.fs*.4},e,{ct:T,ar:0,op2:0,ex:1},1))});
 pics2('p1',(W,H)=>{const Q=qk(W,H),{c,fs,ln,tx,n,pa,dt}=Q,x0=fs*2.4,x1=W-fs*1.6,y0=fs*2,y1=H-fs*2.4,X=v=>x0+(x1-x0)*Math.log10(v/100)/2,Y=v=>y1-(y1-y0)*v/10.4;let O='';for(let v=0;v<=10;v+=2)O+=ln(x0,Y(v),x1,Y(v),c.grid,1.5)+tx(x0-fs*.5,Y(v)+fs*.35,v,{z:.9,an:'end'});for(const p0 of[100,1000])for(let m=1;m<=9;m++)O+=ln(X(p0*m),y0,X(p0*m),y1,c.grid,m===1?2.5:1.2);
  O+=ln(x0,y1,x1+fs*.6,y1,c.ink,4)+ln(x0,y1,x0,y0-fs*.4,c.ink,4)+tx(x0-fs*.6,fs*1.1,'gain',{an:'start',z:1.05});for(const v of[100,1000,10000])O+=tx(X(v),y1+fs*1.2,v===10000?'10 000':v,{z:.9,an:v===10000?'end':'middle'});O+=tx((x0+x1)/2,y1+fs*2.2,'rad/s',{z:.95});
  for(const k0 of['i','d','r']){if(k0==='r'&&cc!=='r')continue;let d='';for(let j0=0;j0<=80;j0++){const v=100*10**(j0/40);d+=(j0?'L':'M')+n(X(v))+' '+n(Y(GN[k0](v)[0]))}O+=pa(d,'none',k0===cc?1:.3,k0==='d'?c.red:k0==='r'?c.vio:c.blue,k0===cc?7:4)}
  O+=ln(X(w),y1,X(w),Y(G),c.ink,3,1,'8 6')+dt(X(w),Y(G),10,cc==='d'?c.red:cc==='r'?c.vio:c.blue,1,c.bg,3);return Q.w(O)});
 const pz9=Math.round(ph*10)/10,g3=G>=10?nf(G,0):nf(G,2);mk($('eq3'),`<span>${fr('|'+VO+'|','|'+VA+'|')} = ${cc==='i'?fr('1',w_+RC):cc==='d'?w_+RfC:fr('5',`√(1 + (${w_}/200)${up('2')})`)} = ${g3}</span><span>${VO} = ${g3}∠${mn(pz9)}° V</span>`);
 mk($('live3'),`<span>1 volt goes in. At ${w.toLocaleString('en-US')} radians per second, ${g3==='1'?'1 volt comes':g3+' volts come'} out. ${cc==='i'?(w<=250?'Slow signals come out big, and a constant one would run to the supply.':w>=3000?'Fast signals almost disappear.':'Turn it faster, and the output gets smaller.'):cc==='d'?(w>=3000?'Fast signals come out big, and so does noise.':w<=250?'Slow signals almost disappear.':'Turn it faster, and the output gets bigger.'):(w<=250?'The resistor holds the gain below 5, so nothing runs away.':'Up here it works like the ideal integrator.')}</span>`);
 $('sw').value=Math.log10(w/100)*50;$('ow').textContent=w.toLocaleString('en-US').replace(',',' ');$('ex3').querySelectorAll('[data-c]').forEach(e0=>e0.classList.toggle('on',e0.dataset.c===cc))}
$('sw').oninput=e0=>{cancelAnimationFrame(an3);fq.w=rnd(100*10**(+e0.target.value/50));drawAim()};$('ex3').querySelectorAll('[data-c]').forEach(e0=>e0.onclick=()=>{fq.c=e0.dataset.c;drawAim()});
$('swp').onclick=()=>{cancelAnimationFrame(an3);if(calm){fq.w=10000;drawAim();return}const t0=performance.now(),f=t1=>{const u=clip((t1-t0)/7000,0,1);fq.w=u===1?10000:Math.round(100*10**(2*u));drawAim();if(u<1)an3=requestAnimationFrame(f)};an3=requestAnimationFrame(f)};
// ── END TURN THE FREQUENCY ───────────────────────────────────────────────────────────────────────
// ── YOUR TURN AND THE BAR ────────────────────────────────────────────────────────────────────────
/* The played page's three problems, the work kept in this browser (key ig1, the page's own), Back to the lecture and the bar. */
/* ---------- the student's three ---------- */
const num=s0=>{const v0=String(s0).replace(/\s|V|°/g,'').replace(/[−–]/g,'-');return/^[-+]?(\d+\.?\d*|\.\d+)$/.test(v0)?+v0:null},rd=s0=>{s0=String(s0).replace(/\s|\*/g,'').replace(/[−–]/g,'-').replace(/i/gi,'j').replace(/J/g,'j');const m=s0.match(/^([-+]?\d+\.?\d*)([-+])(?:j(\d+\.?\d*)|(\d+\.?\d*)j)$/);return m?[+m[1],(m[2]==='-'?-1:1)*+(m[3]??m[4])]:null},box=(id,l0,w0)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" class="${w0>4?'w42':'w32'}">`;
const TQ=[
 {q:{cf:1,lab:{r:'R_{in} = 20 kΩ',c:'C = 0.1 μF',v:'3 V',o:'v_{o}',s:'15 V'}},t:'Integrator. The input is constant, 3 volts. The output starts at 0, and the supplies are ±15 V.',b:[['a','slope in volts per millisecond',-1.5],['b','output at 4 milliseconds',-6],['c','time to reach the supply in milliseconds',10]],
  f:x=>`<span>slope = ${x(0)} V per ms</span><span>${vo} at 4 ms = ${x(1)} V</span><span>at the supply: ${x(2)} ms</span>`,
  h:[`${RC} = (20 kΩ)(0.1 μF) = 2 ms.`,`The slope of ${vo} is −${fr(vs,RC)}. Then multiply the slope by the time.`],w:[`Look at the slope: 3 volts, over ${RC} in milliseconds, with a minus.`,'Look at the output at 4 ms: the slope times 4, from a start of 0.','Look at the time: how long until the ramp has gone 15 volts?'],
  s:[`${vn} = ${vp} = 0`,`${I1} = 3 V/20 kΩ = 0.15 mA = ${IF}`,`${RC} = 2 ms`,`${dd(vo)} = −${fr('3 V','2 ms')} = −1.5 V per ms`,`${vo}(4 ms) = −1.5(4) = −6 V`,`−1.5${t_} = −15: ${t_} = 10 ms`],
  e:{T:12,y0:-17,y1:4,sy:5,sx:2,vs:()=>3,vo:t=>Math.max(-15,-1.5*t)},y:'Yes. After 10 milliseconds it stays at the supply.'},
 {q:{ci:1,lab:{c:'C = 0.1 μF',f:'R_{f} = 50 kΩ',v:'v_{s}',o:'v_{o}',s:'12 V'}},t:'Differentiator. The input rises from 0 to 1 volt in 2 ms, and then falls back to 0 in 4 ms.',b:[['a','R f times C in milliseconds',5],['b','output while the input rises',-2.5],['c','output while the input falls',1.25]],
  f:x=>`<span>${RfC} = ${x(0)} ms</span><span>rises: ${vo} = ${x(1)} V</span><span>falls: ${vo} = ${x(2)} V</span>`,
  h:[`${RfC} = (50 kΩ)(0.1 μF). Kilohms times microfarads gives milliseconds.`,'The slopes are 1 volt over 2 ms, and minus 1 volt over 4 ms.'],w:[`Look at ${RfC}: 50 times 0.1.`,`Look at the rise: its slope is 0.5 V per ms. Multiply by −${RfC}.`,`Look at the fall: its slope is −0.25 V per ms. Multiply by −${RfC}.`],
  s:[`${vn} = ${vp} = 0`,`${I1} = ${C_} ${dd(vs)},&ensp; ${IF} = −${fr(vo,Rf)}`,DIF,`${RfC} = 5 ms`,`rises: −(5)(0.5) = −2.5 V`,`falls: −(5)(−0.25) = 1.25 V`],
  e:{T:6,y0:-3,y1:2,sy:1,sx:1,vs:t=>t<2?t/2:1-(t-2)/4,vo:t=>t<2?-2.5:1.25},y:'Yes. Twice as steep gives twice the output.'},
 {q:{cf:1,rf:1,nA:1,nr:1,z0:1,lm:2,lab:{r:'2 kΩ',c:'−j3 kΩ',x:'4 kΩ',v:'5∠0° V',o:'V_{o}'}},t:'With phasors. Write the line at node N, multiply it by 12, and let your calculator solve it.',b:[['a','bracket of V o, a complex number',[3,4]],['b','magnitude of V o',6],['c','phase of V o in degrees',126.87]],
  f:x=>`<span>−6${VA} − (${x(0)})${VO} = 0</span><span>${VO} = ${x(1)} ∠ ${x(2)}° V</span>`,
  h:[`${VN}${bk('…')} − ${VA}${bk(fr('1','2'))} − ${VO}${bk(`${fr('1','4')} + ${fr('1',`−${j}3`)}`)} = 0, and ${VN} is 0.`,`12 times 1 over 4 is 3. 12 over −${j}3 is ${j}4.`],w:[`Look at the bracket of ${VO}: 12 times 1 over 4, plus 12 over −${j}3. Type it like 2 + j5.`,`Look at the magnitude: 6 times 5, over the magnitude of the bracket.`,'Look at the phase. Is your calculator in degrees? Does the minus sign turn the arrow around?'],
  s:[`${VA} = 5∠0° V,&ensp; ${VN} = 0`,`${VN}${bk(`${fr('1','2')} + ${fr('1','4')} + ${fr('1',`−${j}3`)}`)} − ${VA}${bk(fr('1','2'))}`,`&ensp;− ${VO}${bk(`${fr('1','4')} + ${fr('1',`−${j}3`)}`)} = 0`,`× 12: −6${VA} − (3 + ${j}4)${VO} = 0`,`${VO} = −${fr(`6(5∠0°)`,`3 + ${j}4`)}`,`calculator: ${VO} = 6∠126.9° V`],
  e:{ph:[[2,0],[2.4,126.87]],w:1},y:'Yes. The output leads the source by 126.9°.'}];
TQ.forEach(q=>{const e=q.e;if(e.vs){const at=f=>[...Array(241).keys()].map(k0=>[e.T*k0/240,f(e.T*k0/240)]);e.P={vs:at(e.vs),vo:at(e.vo)}}});
mk($('qs'),TQ.map((q,k0)=>`<div class="q" id="q${k0}"><p class="ask">${q.t}</p><div class="pg"></div><div class="m in ans">${q.f(e0=>box('i'+k0+q.b[e0][0],q.b[e0][1],Array.isArray(q.b[e0][2])?4.2:3.2))}</div><div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));
const ok=[0,0,0],hn=[0,0,0];
function pics(){TQ.forEach((q,k0)=>{const e0=$('q'+k0).querySelector('.pg'),W=e0.clientWidth,H=e0.clientHeight;if(!W||!H)return;const Q=kit(W,H,theme(),Math.max(12,Math.min(16,W/32)));if(ok[k0]){mk(e0,Q.w(q.e.ph?spin2(Q,{x:0,y:4,w:W,h:H-8},q.e,0,1):scope(Q,{x:0,y:0,w:W,h:H-6},q.e,{ct:q.e.T,ar:0,op2:0,ex:1},1)));return}
 const hT=q.q.rf?-62:22,hh=492-hT,S0=Math.min(W/OW,H/hh),K=okit(theme(),24);mk(e0,Q.w(`<g transform="translate(${((W-OW*S0)/2).toFixed(1)} ${(-hT*S0).toFixed(1)}) scale(${S0.toFixed(4)})">${oa(K,{...Z,lm:1,...q.q},null,theme())}</g>`))})}
const good=(v0,t0,q)=>Array.isArray(t0)?Math.hypot(v0[0]-t0[0],v0[1]-t0[1])<.02:q.indexOf('phase')===0?Math.abs(((v0-t0)%360+540)%360-180)<.6:Math.abs(v0-t0)<.03;
TQ.forEach((q,k0)=>{const R0=$('q'+k0),fb=R0.querySelector('.fb'),tell=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)};R0.querySelectorAll('input').forEach(e0=>{e0.addEventListener('input',()=>{tell('');if(ok[k0]){ok[k0]=0;pics()}save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const D9=e0.target.dataset||{};if(!D9.a)return;if(D9.a==='h'){tell('Hint: '+q.h[Math.min(hn[k0]++,1)]);return}
  if(D9.a==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));return}
  const v0=q.b.map(b1=>{const x=$('i'+k0+b1[0]).value;return Array.isArray(b1[2])?rd(x):num(x)}),em=v0.findIndex(x=>x===null);if(em>=0){tell(Array.isArray(q.b[em][2])&&$('i'+k0+q.b[em][0]).value?q.w[em]:'Fill in every box first.','no');return}const e1=q.b.findIndex((b1,e2)=>!good(v0[e2],b1[2],b1[1]));if(e1>=0){tell(q.w[e1],'no');return}tell(q.y,'ok');ok[k0]=1;pics()}});
/* ---- keep the work in this browser ---- */
let ready=false;function save(){if(!ready)return;try{localStorage.setItem('ig1',JSON.stringify([...document.querySelectorAll('#qs input')].map(e0=>e0.value)))}catch(_){}}
try{const v0=JSON.parse(localStorage.getItem('ig1')||'null');if(v0)document.querySelectorAll('#qs input').forEach((e0,k0)=>e0.value=v0[k0]||'')}catch(_){}ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e0=>e0.value='');TQ.forEach((q,k0)=>{ok[k0]=hn[k0]=0;const R0=$('q'+k0);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();save()};
const all=()=>{drawMove();drawAim();pics()};
document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','move','aim','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();
// ── END YOUR TURN AND THE BAR ────────────────────────────────────────────────────────────────────
