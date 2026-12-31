// ── THE PAGE ─────────────────────────────────────────────────────────────────────────────────────
/* Doug's page "AC circuits, two ways" (artifact version 1798642298-6f65, 30 Dec 2026), its script as played, in one block:
   the Lecture (83 sentences in nine parts, played in four sittings), Turn it, Aim it and Your turn.
   Changed from the page only where marked "changed from the page" and in these places: mk() in place of the browser's markup parser,
   recorded clips (sayClip/hushClip) in place of the browser's voice, the theme kept (keepTheme), the off-screen sentence
   counter (#lpos) for screen readers and lecture_check, no test object (the page's TT) and no global test handle. */{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces: voltages blue, currents red, impedances in the text color ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`,dn=h=>`<sub>${h}</sub>`;
const sp=c=>h=>`<span class="${c}">${h}</span>`,b=sp('b'),r=sp('r'),g=sp('gr');
const mx=(...R)=>`<span class="mx${R.length>2?' m3':''}">${R.map(w=>`<span>${w.map(q=>`<b>${q}</b>`).join('')}</span>`).join('')}</span>`;
/* the bracket of his node and mesh lines: everything that multiplies one unknown */
const bk=h=>`<span class="bb">[</span>${h}<span class="bb">]</span>`;
const j=i('j'),w_=i('ω'),t_=i('t'),VA=b(i('V')+dn('A')),VB=b(i('V')+dn('B')),VC=b(i('V')+dn('C')),VO=b(i('V')+dn('o')),VS=b(i('V')+dn('s')),I1=r(i('I')+dn('1')),I2=r(i('I')+dn('2')),vo=b(i('v')+dn('o')),vs=b(i('v')+dn('s'));
/* captions use {names}; the voice reads them as words */
const TOK={VA:[VA,'vee Ay'],VB:[VB,'vee B'],VC:[VC,'vee C'],VO:[VO,'vee oh'],VS:[VS,'vee ess'],I1:[I1,'eye one'],I2:[I2,'eye two'],j:[j,'jay '],w:[w_,'omega'],t:[t_,'tee'],R:[i('R'),'R'],L:[i('L'),'L'],C:[i('C'),'C'],K:[i('K'),'kay'],A:['A','Ay'],B:['B','B'],Cn:['C','C']};
/* spoken only: the spellings that the recorded lectures use, so the voice says these words right */
const spell=t=>[['phasor','fayzer'],['cosine','cosign'],['sine','sign'],['theta','thayta'],['voltage','voltidge'],['mho','moh']].reduce((u,[a,b0])=>u.replace(new RegExp('\\b'+a+'(s?)\\b','gi'),(m,z)=>(m[0]===m[0].toUpperCase()?b0[0].toUpperCase()+b0.slice(1):b0)+z),t);
const cap=t=>t.replace(/\{(\w+)\}/g,(m,q)=>TOK[q][0]),say=t=>t.replace(/\{(\w+)\}/g,(m,q)=>TOK[q][1]).replace(/\b0\b/g,'zero').replace(/1893/g,'18 93').replace(/1,000/g,'1 thousand').replace(/ +/g,' ').replace(/ ([.,:?])/g,'$1').replace(/:/g,'.').replace(/’/g,"'").replace(/\. ([a-z])/g,(m,c)=>'. '+c.toUpperCase());
/* the equations that come back */
const y1=fr('1','10'),yL=fr('1',j+'10'),yC=fr('1',`−${j}5`),bB=bk(`${y1} + ${yL} + ${yC}`),bC=bk(`${yC} + ${y1}`),
NB=`${VB}${bB} − ${VA}${bk(y1)} − ${VC}${bk(yC)} = 0`,NC=`${VC}${bC} − ${VB}${bk(yC)} = 0`,P1=`−${VA} + (1 + ${j})${VB} − ${j}2${VC} = 0`,P2=`−${j}2${VB} + (1 + ${j}2)${VC} = 0`;
const M1=`${I1}(10 + ${j}10) − ${I2}(${j}10) − 60∠0° = 0`,M2=`${I2}(${j}10 − ${j}5 + 10) − ${I1}(${j}10) = 0`,Q1=`(2 + ${j}2)${I1} − ${j}2${I2} = 12∠0°`,Q2=`−${j}2${I1} + (2 + ${j})${I2} = 0`,MX3=mx(['1','0','0'],['−1',`1 + ${j}`,`−${j}2`],['0',`−${j}2`,`1 + ${j}2`]);
/* ---------- the lines that stay beside the picture. [part, id, line, step] ---------- */
const VT=`${vo} = 28.3 cos(1000${t_} + 45°) V`;
const D=[
[1,'z0',`${VS} = 60∠0° V`],[1,'z1',`${i('R')}: 10 Ω`],[1,'z2',`${i('L')}: ${j+w_+i('L')} = ${j}10 Ω`],[1,'z3',`${i('C')}: ${fr('1',j+w_+i('C'))} = −${j}5 Ω`],
[2,'k0',`nodes: ${VA}, ${VB}, ${VC}`,1],[2,'kg',`ground: 0 V`,2],[2,'k1',`${VA} = 60∠0° V`,3],[2,'k3',`${VB}${bB}<br>&ensp;− ${VA}${bk(y1)} − ${VC}${bk(yC)} = 0`,3],[2,'k4',NC,3],[2,'k5',P1,4],[2,'k6',P2,4],
[3,'s9',`${MX3} ${mx([VA],[VB],[VC])} = ${mx(['60∠0°'],['0'],['0'])}`,5],[3,'s8',`${VA} = 60∠0° V`,6],[3,'s4',`${VB} = 31.6∠18.4° V`,6],[3,'s5',`${VC} = 28.3∠45° V`,6],
[4,'t1',`${VO} = ${VC} = 28.3∠45° V`,6],[4,'t2',VT,6],
[5,'m1',`mesh currents: ${I1}, ${I2}`,1],[5,'m2',M1,2],[5,'m3',M2,2],[5,'m4',`(10 + ${j}10)${I1} − ${j}10${I2} = 60∠0°`,3],[5,'m5',`−${j}10${I1} + (10 + ${j}5)${I2} = 0`,3],[5,'m6',Q1,3],[5,'m7',Q2,3],
[6,'q0',`${mx([`2 + ${j}2`,`−${j}2`],[`−${j}2`,`2 + ${j}`])} ${mx([I1],[I2])} = ${mx(['12∠0°'],['0'])}`,4],[6,'q4',`${I1} = 3.16∠−18.4° A`,5],[6,'q5',`${I2} = 2.83∠45° A`,5],
[7,'u0',`${VO} = 10${I2}`,5],[7,'u1',`${VO} = 28.3∠45° V: the same`,5],[7,'u2',VT,5]];

/* ---------- the script: one entry = one spoken sentence, one step, one picture ---------- */
/* ck circuit, z* labels turned to impedances, n* node marks, m* mesh loops, hl lit element, hb lit elements as bits (1 source, 2 R, 4 L, 8 C, 16 last R), pl/kd the right-hand picture, g* its arrows, tiles or rows, d* neighbors or matrix rings, wv waves, ph turns, sm summary */
const Z={ck:1,zs:0,zl:0,zc:0,nr:0,n0:0,n1:0,n2:0,m1:0,m2:0,hl:0,hb:0,pl:0,kd:1,x2:20,y2:20,g1:0,g2:0,g3:0,d1:0,d2:0,dt:0,wv:0,ph:0,sm:0,sr:0,vo:0};
const ZZ={zs:1,zl:1,zc:1,vo:1},NN={...ZZ,nr:1,n0:1,n1:1,n2:1},NBx={...NN,pl:1,kd:2},NB3={...NBx,g1:1,g2:1,g3:1},NB5={...NB3,d1:1,d2:1,dt:1},NCx={...NN,pl:1,kd:3},NC5={...NCx,g1:1,g2:1,d1:1,dt:1},T3={...NN,ck:0,pl:1,kd:10,g1:1,g2:1,g3:1},VV={...NN,pl:1,kd:13,g1:1,g2:1,g3:1},WV={ck:0,wv:1},MM={...ZZ,m1:1,m2:1},MAx={...MM,m2:.35,pl:1,kd:6},MA5={...MAx,g1:1,g2:1,d1:1,d2:1,dt:1},MBx={...MM,m1:.35,pl:1,kd:9},MB5={...MBx,g1:1,g2:1,g3:1,d1:1,dt:1},II={...MM,pl:1,kd:14,g1:1,g2:1},TM={...MM,pl:1,kd:8};
const PARTS=['The circuit','Impedances','Three equations','Matrix, solve','Back to time','Two equations','Matrix, solve','Same answer','Which way?'],SIT=[[0,1,'Phasors'],[2,4,'Node voltage'],[5,7,'Mesh current'],[8,8,'Choose']],HEAD={1:'From parts to impedances',2:'Node voltage',3:'Node voltage: solve',4:'Node voltage: back to time',5:'Mesh current',6:'Mesh current: solve',7:'Mesh current: the output'},RED=(pt,w)=>w===(pt<5?3:2);
const n=(k0,h=0)=>({n:k0,h}),nq=(k0,h=0)=>({n:k0,h,q:1});
const s=(pt,c0,eq,lit,ln,pic,an,fr0,ex)=>[pt,cap(c0),(ex&&ex.n&&!ex.q?'Step '+ex.n+'. ':'')+spell((ex&&ex.v)||say(c0)),eq,lit,ln,pic,an||null,fr0||null,ex||{}];
const S=[
s(0,'In 1893 Charles Steinmetz showed engineers a way to solve AC circuits with plain algebra. The numbers just become complex.',[p('a','','AC circuit → algebra')],'a','',{}),
s(0,'So the two methods you know from DC, node voltage and mesh current, work for AC without any change.',[p('a','','node voltage'),p('b','','mesh current')],'a b','',{}),
s(0,'Here is the circuit. The source is 60 times the cosine of 1,000 {t}, in volts.',[p('a','',`${vs} = 60 cos(1000${t_}) V`)],'a','',{hl:1}),
s(0,'We want {VO}, the voltage across the last resistor. Its magnitude, and its phase.',[p('a','',`${VO} = ?`)],'a','',{hl:5,vo:1},{vo:[500,900]}),
s(0,'We will find it twice, first with node voltage, then with mesh current. The two answers must agree.',[p('a','','node voltage'),p('b','','mesh current')],'a b','',{vo:1},null,null,{h:900}),
s(1,'Replace every part by its phasor or its impedance. The source has magnitude 60 and phase 0 degrees.',[p('a','',`${VS} = 60∠0° V`)],'a','z0',{vo:1,zs:1,hl:1},{zs:[2800,900]}),
s(1,'If a source is a sine, write it as a cosine first: take 90 degrees away from its phase.',[`sin(${w_+t_}) = `+p('a','',`cos(${w_+t_} − 90°)`)],'a','',{vo:1,zs:1,hl:1}),
s(1,'A resistor does not change: 10 ohms stays 10 ohms.',[p('a','','10 Ω')],'a','z1',{vo:1,zs:1,hl:2,pl:1,kd:1,g1:1},{g1:[1500,900]}),
s(1,'An inductor becomes {j} {w} {L}. Here that is {j} times 1,000 times 10 millihenries, which is {j}10 ohms.',[`${j+w_+i('L')} = ${j}(1000)(0.010) = `+p('a','',`${j}10 Ω`)],'a','z2',{vo:1,zs:1,zl:1,hl:3,pl:1,kd:1,g1:1,g2:1},{zl:[6500,900],g2:[6500,900]}),
s(1,'A capacitor becomes 1 over {j} {w} {C}. First, {w} {C} is 1,000 times 200 microfarads, which is 0.2.',[`${w_+i('C')} = (1000)(200 × 10${up('−6')}) = `+p('a','','0.2')],'a','',{vo:1,zs:1,zl:1,hl:4,pl:1,kd:1,g1:1,g2:1},null,null,{v:'A capacitor becomes 1 over jay omega C. First, omega C is 1 thousand times 200 microfarads, which is 0.2.'}),
s(1,'1 over 0.2 is 5, and 1 over {j} is negative {j}. So the capacitor is negative {j}5 ohms.',[`${fr('1',j+'0.2')} = ${fr('5',j)} = `+p('a','',`−${j}5 Ω`)],'a','z3',{...ZZ,hl:4,pl:1,kd:1,g1:1,g2:1,g3:1},{zc:[5200,900],g3:[5200,900]},null,{v:'1 over 0.2 is 5, and 1 over jay is negative jay. So the capacitor is negative jay 5 ohms.'}),
s(1,'In the complex plane, a resistor points right, an inductor points up, and a capacitor points down.',[p('a','','10'),p('b','',j+'10'),p('c','',`−${j}5`)],'a b c','z1 z2 z3',{...ZZ,pl:1,kd:1,g1:1,g2:1,g3:1}),
s(1,'Now time is out of the problem. This works in the steady state, when every source has the same frequency.',[`every source at `+p('a','',`${w_} = 1000 rad/s`)],'a','z0',{...ZZ,pl:1,kd:1,g1:1,g2:1,g3:1}),
s(1,'So treat it like a DC circuit whose numbers happen to be complex.',[p('a','',`${VS} = 60∠0° V`)],'a','z0',{...ZZ,pl:1,kd:1,g1:1,g2:1,g3:1},null,null,{h:1600}),
s(2,'Node voltage first. Identify the nodes, from left to right: {A} at the source, {B} in the middle, and {Cn} at the last resistor.',[p('a','',VA),p('b','',VB),p('c','',VC)],'a b c','k0',{...ZZ,n0:1,n1:1,n2:1},{n0:[3600,700],n1:[5200,700],n2:[6600,700]},null,n(1)),
s(2,'Locate the ground node. Use the bottom wire, which the source and the output share. It is 0 volts.',[p('a','gr','ground: 0 V')],'a','kg',{...NN},{nr:[1900,800]},null,n(2)),
s(2,'Three node voltages need three equations, one for each node.',[p('a','','3 node voltages'),p('b','','3 equations')],'a b','k0',{...NN},null,null,n(3,400)),
s(2,'Node {A} is connected to the voltage source. The source sets it, so its equation is {VA} equals 60 at 0 degrees.',[p('a','',`${VA} = 60∠0° V`)],'a','k1',{...NN,n1:.35,n2:.35,hb:1},null,null,nq(3,700)),
s(2,'Nodes {B} and {Cn} are not connected to a voltage source. For each one we write KCL as a single line of algebra, straight from the circuit.',[p('a','',VB+' line'),p('b','',VC+' line')],'a b','k0',{...NN,n0:.35},null,null,nq(3,400)),
s(2,'Look at node {B}. Three parts touch it: the first resistor, the inductor, and the capacitor.',[p('a','','10'),p('b','',j+'10'),p('c','',`−${j}5`)],'a b c','',{...NBx,n0:.35,n2:.35,hb:14},null,null,nq(3,300)),
s(2,'So the line starts with {VB}, times the sum of three: 1 over 10, plus 1 over {j}10, plus 1 over negative {j}5.',[p('a','',VB+bB)],'a','',{...NB3,n0:.35,n2:.35,hb:14},{g1:[4300,1100],g2:[6000,1100],g3:[7900,1100]},{g1:0,g2:0,g3:0},nq(3,700)),
s(2,'Next, the neighbors. The first resistor leads to node {A}. So subtract {VA} times 1 over 10.',[`${VB}${bB} `+p('a','',`− ${VA}${bk(y1)}`)],'a','',{...NB3,d1:1,n2:.35,hb:2},{d1:[4300,1200]},{d1:0},nq(3,500)),
s(2,'The capacitor leads to node {Cn}. So subtract {VC} times 1 over negative {j}5.',[`${VB}${bB} − ${VA}${bk(y1)} `+p('a','',`− ${VC}${bk(yC)}`)],'a','',{...NB3,d1:1,d2:1,n0:.35,hb:8},{d2:[2700,1200]},{d2:0},nq(3,500)),
s(2,'The inductor leads to ground. Ground is 0 volts, so there is nothing to subtract.',[`${VB}${bB} − ${VA}${bk(y1)} − ${VC}${bk(yC)} `+p('a','','− 0')],'a','',{...NB3,d1:1,d2:1,hb:4},null,null,nq(3,300)),
s(2,'No current source feeds node {B}, so the line equals 0. That is the second equation.',[p('a','',NB)],'a','k3',{...NB5},{dt:[2600,700]},{dt:0},nq(3,900)),
s(2,'Suppose a current source sent 2 amps at 30 degrees into this node. That would replace the 0 on the right side.',[`${VB}${bk('…')} − … = `+p('a','r','2∠30° A')],'a','k3',{...NB5},null,null,nq(3,300)),
s(2,'Now node {Cn}. Two parts touch it, the capacitor and the last resistor. So the line starts with {VC}, times a sum: 1 over negative {j}5, plus 1 over 10.',[p('a','',VC+bC)],'a','',{...NCx,g1:1,g2:1,n0:.35,n1:.35,hb:24},{g1:[6400,1100],g2:[8400,1100]},{g1:0,g2:0},nq(3,500)),
s(2,'It has one neighbor. The capacitor leads to node {B}, so subtract {VB} times 1 over negative {j}5.',[`${VC}${bC} `+p('a','',`− ${VB}${bk(yC)}`)],'a','',{...NCx,g1:1,g2:1,d1:1,n0:.35,hb:8},{d1:[4200,1200]},{d1:0},nq(3,500)),
s(2,'The last resistor leads to ground, so the line ends here and equals 0. That is the third equation.',[p('a','',NC)],'a','k4',{...NC5,n0:.35,hb:16},{dt:[2800,700]},{dt:0},nq(3,900)),
s(2,'See the pattern. A node’s own voltage is plus, with every part that touches it. Each neighbor is minus, with only the part between them.',[p('a','','own voltage: +'),p('b','','each neighbor: −')],'a b','k3 k4',{...NC5},null,null,nq(3,700)),
s(2,'Simplify. First put the terms in order: {VA}, then {VB}, then {VC}.',[p('a','',`−${VA}${bk(y1)} + ${VB}${bB} − ${VC}${bk(yC)} = 0`)],'a','k3',{...NB5},null,null,n(4,500)),
s(2,'To clear the fractions, multiply every term by 10.',[p('a','','× 10')],'a','k3',{...NB5},null,null,nq(4,300)),
s(2,'10 over {j}10 is 1 over {j}, and that is negative {j}. 10 over negative {j}5 is negative 2 over {j}, and that is {j}2.',[`${fr('10',j+'10')} = `+p('a','','−'+j),`${fr('10',`−${j}5`)} = `+p('b','',j+'2')],'a b','k3',{...NB5},null,null,nq(4,500)),
s(2,'So the bracket of {VB} is 1, minus {j}, plus {j}2. That is 1 plus {j}.',[`1 − ${j} + ${j}2 = `+p('a','',`1 + ${j}`)],'a','k3',{...NB5},null,null,nq(4,400)),
s(2,'The number on {VA} is negative 1, and the number on {VC} is negative {j}2. Node {B} is done.',[p('a','',P1)],'a','k5',{...NB5},null,null,nq(4,900)),
s(2,'Node {Cn} the same way: multiply by 10. The bracket of {VC} is {j}2 plus 1, and {VB} has negative {j}2.',[p('a','',P2)],'a','k6',{...NC5},null,null,nq(4,1400)),
s(3,'Write the three equations in matrix format. Each row is one equation, and each column belongs to one node voltage.',[p('a','',MX3),mx([VA],[VB],[VC])+' = '+mx(['60∠0°'],['0'],['0'])],'a','s9',{...T3,g1:0,g2:0,g3:0},null,null,n(5)),
s(3,'The first row is node {A}, the source: 1, 0, 0, and 60 at 0 degrees on the right.',[p('a','',`1${VA} + 0${VB} + 0${VC} = 60∠0°`)],'a','s9',{...T3,g2:0,g3:0},{g1:[900,1500]},{g1:0},nq(5,400)),
s(3,'The second row is node {B}: negative 1, then 1 plus {j}, then negative {j}2, and 0 on the right.',[p('a','',P1)],'a','s9',{...T3,g3:0},{g2:[900,2600]},{g2:0},nq(5,400)),
s(3,'The third row is node {Cn}. It starts with 0, because no part joins {Cn} to {A}.',[p('a','',`0${VA} − ${j}2${VB} + (1 + ${j}2)${VC} = 0`)],'a','s9',{...T3},{g3:[900,2400]},{g3:0},nq(5,600)),
s(3,'Solve it with your calculator. Use complex mode, in degrees. Enter the matrix and the source column.',[p('a','',MX3),mx([VA],[VB],[VC])+' = '+p('b','',mx(['60∠0°'],['0'],['0']))],'a b','s9',{...T3},null,null,n(6,900)),
s(3,'The calculator gives three voltages. {VA} is 60 at 0 degrees, as it has to be.',[p('a','',`${VA} = 60∠0° V`)],'a','s8',{...VV,g2:0,g3:0},{g1:[2300,900]},{g1:0},nq(6,300)),
s(3,'{VB} is 31.6 volts at 18.4 degrees.',[p('a','',`${VB} = 31.6∠18.4° V`)],'a','s4',{...VV,g3:0},{g2:[500,900]},{g2:0},nq(6,500)),
s(3,'{VC} is 28.3 volts at 45 degrees.',[p('a','',`${VC} = 28.3∠45° V`)],'a','s5',{...VV},{g3:[500,900]},{g3:0},nq(6,500)),
s(3,'Your calculator may show 30 plus {j}10 and 20 plus {j}20. Those are the same two arrows. Switch it to magnitude and phase.',[`30 + ${j}10 = `+p('a','','31.6∠18.4°'),`20 + ${j}20 = `+p('b','','28.3∠45°')],'a b','s4 s5',{...VV},null,null,nq(6,500)),
s(3,'Now read the arrows. From node to node the voltage gets smaller, and it turns further ahead of the source.',[p('a','','0°'),'→',p('b','','18.4°'),'→',p('c','','45°')],'a b c','s8 s4 s5',{...VV},null,null,nq(6,700)),
s(4,'Now what was asked. {VO} is from node {Cn} down to ground, so {VO} is {VC}: 28.3 at 45 degrees.',[`${VO} = ${VC} = `+p('a','','28.3∠45° V')],'a','t1',{...NN,n1:.35,hl:5,pl:1,kd:4,g1:1,g3:1},{g3:[3600,900]},{g3:0},n(6,500)),
s(4,'Go back to time. Write the cosine again, with this magnitude and this phase. The frequency is still 1,000 radians per second.',[p('a','',VT)],'a','t2',{...NN,pl:1,kd:4,g1:1,g2:1,g3:1},null,null,nq(6,800)),
s(4,'Let the phasors turn. The shadow of each arrow on the real axis draws its wave.',[p('a','',`${vs} = 60 cos(1000${t_}) V`),p('b','',VT)],'a b','t2',{...WV,ph:1.25},{ph:[900,8000,1]},{ph:0},nq(6)),
s(4,'The output is smaller than the source, and it runs 45 degrees ahead: each of its peaks comes before the source’s peak.',[p('a','','28.3 V'),p('b','','45° ahead')],'a b','t2',{...WV,ph:2.25},{ph:[300,7000,1]},{ph:1.25},nq(6,2400)),
s(5,'Now the second way, mesh current. The impedances are the same ones.',[p('a','','10'),p('b','',j+'10'),p('c','',`−${j}5`)],'a b c','',{...ZZ}),
s(5,'Identify the mesh currents. Both go clockwise: {I1} on the left, and {I2} on the right.',[p('a','',I1),p('b','',I2)],'a b','m1',{...MM},{m1:[4300,800],m2:[6000,800]},null,n(1)),
s(5,'The first resistor is only in mesh 1. The capacitor and the last resistor are only in mesh 2. The inductor is in both.',[p('a','',`shared: ${j}10`)],'a','m1',{...MM,hb:4},null,null,nq(1,300)),
s(5,'Write the mesh current equations, one line for each mesh. This is KVL, and the lines look like the node lines.',[p('a','','2 mesh currents'),p('b','','2 equations')],'a b','m1',{...MM},null,null,n(2,300)),
s(5,'Mesh 1: {I1} times every impedance around its window. That is 10 plus {j}10.',[p('a','',`${I1}(10 + ${j}10)`)],'a','',{...MAx,g1:1,g2:1,hb:6},{g1:[4300,1100],g2:[5400,1100]},{g1:0,g2:0},nq(2,400)),
s(5,'The neighbor shares the inductor, so subtract {I2} times {j}10.',[`${I1}(10 + ${j}10) `+p('a','',`− ${I2}(${j}10)`)],'a','',{...MAx,m2:1,g1:1,g2:1,d1:1,hb:4},{d1:[2600,1200]},{d1:0},nq(2,400)),
s(5,'Then the source. {I1} leaves it at the plus side, so it drives {I1}. A source that drives the current is subtracted: minus 60 at 0 degrees.',[`${I1}(10 + ${j}10) − ${I2}(${j}10) `+p('a','',`− 60∠0°`)],'a','',{...MAx,g1:1,g2:1,d1:1,d2:1,hb:1},{d2:[4600,1200]},{d2:0},nq(2,400)),
s(5,'The line equals 0, and mesh 1 is done.',[p('a','',M1)],'a','m2',{...MA5},{dt:[500,700]},{dt:0},nq(2,700)),
s(5,'If the current went into the plus side, the source would oppose it, and we would add it.',[p('a','','leaves + : subtract'),p('b','','enters + : add')],'a b','m2',{...MA5,hb:1},null,null,nq(2,400)),
s(5,'Mesh 2: {I2} times the sum of its three impedances, {j}10, plus negative {j}5, plus 10.',[p('a','',`${I2}(${j}10 − ${j}5 + 10)`)],'a','',{...MBx,g1:1,g2:1,g3:1,hb:28},{g1:[4000,1100],g2:[5000,1100],g3:[6000,1100]},{g1:0,g2:0,g3:0},nq(2,400)),
s(5,'Subtract the neighbor, {I1} times {j}10. There is no source in this mesh, so the line equals 0.',[p('a','',M2)],'a','m3',{...MB5,hb:4},{d1:[1500,1200],dt:[5400,700]},{d1:0,dt:0},nq(2,900)),
s(5,'Simplify. In mesh 1, move the source to the right side.',[p('a','',`(10 + ${j}10)${I1} − ${j}10${I2} = 60∠0°`)],'a','m4',{...MA5},null,null,n(3,400)),
s(5,'In mesh 2, {j}10 minus {j}5 is {j}5. Put the {I1} term first.',[p('a','',`−${j}10${I1} + (10 + ${j}5)${I2} = 0`)],'a','m5',{...MB5},null,null,nq(3,400)),
s(5,'Every number divides by 5, so divide. The source becomes 12 at 0 degrees.',[p('a','',Q1),p('b','',Q2)],'a b','m6 m7',{...MM},null,null,nq(3,1600)),
s(6,'Write it in matrix format: two rows, and two unknown currents.',[`${mx([`2 + ${j}2`,`−${j}2`],[`−${j}2`,`2 + ${j}`])} ${mx([I1],[I2])} = `+p('a','',mx(['12∠0°'],['0']))],'a','q0',{...TM},null,null,n(4,500)),
s(6,'Solve it with your calculator, the same way.',[p('a','',mx([`2 + ${j}2`,`−${j}2`],[`−${j}2`,`2 + ${j}`])),mx([I1],[I2])+' = '+p('b','',mx(['12∠0°'],['0']))],'a b','q0',{...TM},null,null,n(5,900)),
s(6,'{I1} is 3.16 amps at negative 18.4 degrees.',[p('a','',`${I1} = 3.16∠−18.4° A`)],'a','q4',{...II,g2:0},{g1:[500,900]},{g1:0},nq(5,500)),
s(6,'{I2} is 2.83 amps at 45 degrees.',[p('a','',`${I2} = 2.83∠45° A`)],'a','q5',{...II},{g2:[500,900]},{g2:0},nq(5,1600)),
s(7,'Now what was asked. {I2} goes through the last resistor, so {VO} is 10 times {I2}.',[p('a','',`${VO} = 10${I2}`)],'a','u0',{...MM,m1:.3,hl:5},null,null,nq(5)),
s(7,'A resistor changes the magnitude and leaves the phase alone. 10 times 2.83 is 28.3, still at 45 degrees.',[`${VO} = 10(2.83∠45°) = `+p('a','','28.3∠45° V')],'a','u1',{...MM,m1:.3,hl:5},null,null,nq(5,800)),
s(7,'That is exactly what node voltage gave, so the wave is the same one too.',[p('a','',VT)],'a','u2',{...WV,ph:1},{ph:[300,5200,1]},{ph:0},nq(5,1200)),
s(8,'Put the two ways side by side. Both start with phasors and impedances.',[p('a','','node voltage'),p('b','','mesh current')],'a b','',{ck:0,sm:1,sr:1},{sr:[2600,900]},{sr:0}),
s(8,'Then name the unknowns: the node voltages, or the mesh currents.',[p('a','','unknown voltages'),p('b','','unknown currents')],'a b','',{ck:0,sm:1,sr:2},{sr:[900,900]}),
s(8,'Then one line for each. The unknown’s own bracket is plus, and each neighbor is minus.',[p('a','r','own: +'),p('b','r','neighbor: −')],'a b','',{ck:0,sm:1,sr:3},{sr:[1500,900]},null,{h:500}),
s(8,'At a node, the bracket adds 1 over each impedance. In a mesh, it adds the impedances themselves.',[p('a','',`${VB}${bB}`),p('b','',`${I2}(${j}10 − ${j}5 + 10)`)],'a b','',{ck:0,sm:1,sr:3},null,null,{h:500}),
s(8,'Simplify, write the matrix, and solve it with your calculator. Those steps are the same.',[p('a','','matrix'),p('b','','solve')],'a b','',{ck:0,sm:1,sr:5},{sr:[900,1800,1]}),
s(8,'At the end, node voltage already has the output: {VO} is {VC}. Mesh current first multiplies {I2} by 10.',[p('a','',`${VO} = ${VC}`),p('b','',`${VO} = 10${I2}`)],'a b','',{ck:0,sm:1,sr:6},{sr:[900,900]}),
s(8,'Which one should you use? For the calculator, three rows are no more work than two. So look at the question.',[p('a','','what is asked?')],'a','',{ck:0,sm:1,sr:6}),
s(8,'Here it asks for a voltage, and node voltage gives that directly. If it asked for the current in the last resistor, mesh current would.',[p('a','','a voltage: nodes'),p('b','','a current: meshes')],'a b','',{ck:0,sm:1,sr:6},null,null,{h:500}),
s(8,'One shortcut. The capacitor and the last resistor are in series, so you can add them first. Then node {Cn} goes away, and the matrix has two rows.',[p('a','',`10 + (−${j}5) = 10 − ${j}5 Ω`)],'a','',{...NN,n2:.3,hl:4}),
s(8,'But then {VO} needs one more step, a voltage divider. We kept node {Cn}, because {VO} is right there.',[p('a','',`${VO} = ${VC}`)],'a','',{...NN,hl:5}),
s(8,'Supernodes, supermeshes and dependent sources work as they do in DC. Only the numbers are complex.',[p('a','','same rules, complex numbers')],'a','',{ck:0,sm:1,sr:6},null,null,{h:800}),
s(8,'Now turn the frequency yourself, and watch the arrows move.',[p('a','',w_)],'a','',{...ZZ,pl:1,kd:4,g1:1,g2:1,g3:1})
];
/* ---------- the picture, drawn from numbers ---------- */
/* changed from the page: ot, the orange for text in the drawings (light #c94700, as the page's text orange is darkened; dark as the page), and aria-hidden on the halo copies in tx() */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#e05a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',ye:'#ffd400',on:'#fff',tile:'#101418',box:'#eef1f5',soft:'#5a6572'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',ot:'#ff8c1a',red:'#ff5a5a',vio:'#d08cff',gr:'#3cc87d',ye:'#ffd400',on:'#0c1016',tile:'#f4f6f8',box:'#1a212b',soft:'#aab4c0'}};
const cl=t=>Math.max(0,Math.min(1,t)),L=(a,b0,t)=>a+(b0-a)*t,mn=v0=>(v0<0?'−':'')+Math.abs(v0),nf=(v0,d=2)=>{const r0=Math.round(v0*10**d)/10**d;return (r0<0?'−':'')+Math.abs(r0)};
/* complex numbers as [re, im] */
const cm=(a,b0)=>[a[0]*b0[0]-a[1]*b0[1],a[0]*b0[1]+a[1]*b0[0]],ca=(a,b0)=>[a[0]+b0[0],a[1]+b0[1]],cs=(a,b0)=>[a[0]-b0[0],a[1]-b0[1]],cd=(a,b0)=>{const m=b0[0]**2+b0[1]**2;return[(a[0]*b0[0]+a[1]*b0[1])/m,(a[1]*b0[0]-a[0]*b0[1])/m]};
const cf=(c0,d=2)=>{const R=Math.round(c0[0]*10**d)/10**d,I=Math.round(c0[1]*10**d)/10**d,m=Math.abs(I),t=m===1?'j':'j'+m;return I===0?mn(R):R===0?(I<0?'−':'')+t:mn(R)+(I<0?' − ':' + ')+t};
/* drawing tools for one picture of size W by H */
const kit=(W,H,th,fs)=>{const c=PAL[th],n=v0=>v0.toFixed(1),op=k0=>`opacity="${cl(k0).toFixed(3)}"`,Q={c,n,fs,
 /* changed from the page: under a haloed label, a small patch of the background colour inside the label's halo (hidden by the halo and the label), so lecture_check, which measures text against shapes but not against text halos, sees the background the halo paints there */
 hp:(X0,Y0,s0,Z0,an)=>{const w0=String(s0).replace(/<[^>]*>/g,'').length*Z0*.55,cx=an==='middle'?X0:an==='end'?X0-w0/2:X0+w0/2,pw=Math.min(w0*.4,Z0*.4),ph=Z0*.3;return `<rect x="${n(cx-pw/2)}" y="${n(Y0-Z0*.36-ph/2)}" width="${n(pw)}" height="${n(ph)}" fill="${c.bg}" aria-hidden="true"/>`},
 tx:(X0,Y0,s0,{z=1,f=c.ink,an='middle',op:o0=1,halo=0,m=0}={})=>{if(o0<=.01)return'';const Z0=fs*z,t=`x="${n(X0)}" y="${n(Y0)}" font-family="${m?"STIX Two Text,Liberation Serif,Times New Roman,serif":'Inter,Segoe UI,Arial,sans-serif'}" ${m?'font-style="italic"':''} font-size="${n(Z0)}" font-weight="700" text-anchor="${an}"`;return `<g ${op(o0)}>${halo?Q.hp(X0,Y0,s0,Z0,an)+`<text ${t} stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}" aria-hidden="true">${s0}</text>`:''}<text ${t} fill="${f===c.or?c.ot:f}">${s0}</text></g>`},
 ln:(x1,y1,x2,y2,f,w0,o0=1,d='')=>o0>.01?`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${w0}" stroke-linecap="${d?'butt':'round'}" ${d?`stroke-dasharray="${d}"`:''} ${op(o0)}/>`:'',
 rc:(X0,Y0,w0,h0,f,o0=1,st='none',sw=0,rx=0)=>o0>.01&&w0>0&&h0>0?`<rect x="${n(X0)}" y="${n(Y0)}" width="${n(w0)}" height="${n(h0)}" rx="${rx}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${op(o0)}/>`:'',
 dt:(X0,Y0,r0,f,o0=1,st='none',sw=4)=>o0>.01?`<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(r0)}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${op(o0)}/>`:'',
 pa:(d,f,o0=1,st='none',sw=0)=>o0>.01?`<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" ${op(o0)}/>`:'',
 /* an arrow with a solid head */
 ar:(x1,y1,x2,y2,f,w0,o0=1)=>{const l0=Math.hypot(x2-x1,y2-y1);if(l0<2||o0<=.01)return'';const q0=Math.min(l0*.55,w0*3.1),ux=(x2-x1)/l0,uy=(y2-y1)/l0,bx=x2-ux*q0,by=y2-uy*q0,h0=w0*1.55;return Q.ln(x1,y1,bx,by,f,w0,o0)+Q.pa(`M${n(x2)} ${n(y2)}L${n(bx-uy*h0)} ${n(by+ux*h0)}L${n(bx+uy*h0)} ${n(by-ux*h0)}Z`,f,o0)},
 br:(X0,Y0,w0,h0,o0=1)=>{const t=Math.min(12,w0*.16);return Q.pa(`M${n(X0+t)} ${n(Y0)}H${n(X0)}V${n(Y0+h0)}H${n(X0+t)}M${n(X0+w0-t)} ${n(Y0)}H${n(X0+w0)}V${n(Y0+h0)}H${n(X0+w0-t)}`,'none',o0,c.ink,4.5)},
 w:s0=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${s0}</svg>`};return Q};

/* changed from the page: with a halo, a second small background patch under the subscript (as hp under the label), for lecture_check */
const sbs=(Q,X0,Y0,B0,S0,o0={})=>{const z=(o0.z||1)*Q.fs,an=o0.an||'middle',wb=String(B0).length*z*.62,ws=String(S0).length*z*.68*.56,x0=an==='middle'?X0-(wb+ws)/2:an==='end'?X0-wb-ws:X0,sc=x0+wb+ws/2,sy=Y0+z*.24-z*.68*.36,pw=ws*.7,ph=z*.68*.45,o9=o0.op===undefined?1:o0.op;return (o0.halo&&o9>.01?`<rect x="${Q.n(sc-pw/2)}" y="${Q.n(sy-ph/2)}" width="${Q.n(pw)}" height="${Q.n(ph)}" fill="${Q.c.bg}" opacity="${cl(o9).toFixed(3)}" aria-hidden="true"/>`:'')+Q.tx(X0,Y0,`${B0}<tspan dy="${(z*.24).toFixed(1)}" font-size="${(z*.68).toFixed(1)}">${S0}</tspan>`,o0)};
/* the middle of each part, so that a tile can start there */
const cpos=(B0)=>{const xs=B0.x+B0.w*.11,xa=B0.x+B0.w*.5,xb=B0.x+B0.w*.83,yt=B0.y+B0.h*.25,yb=B0.y+B0.h*.86,ym=(yt+yb)/2;return{vs:[xs,ym],r1:[(xs+xa)/2,yt],L:[xa,ym],C:[(xa+xb)/2,yt],r2:[xb,ym]}};
/* the circuit: source, resistor, coil down, capacitor, resistor down. s0 holds what is shown, v0 the four part labels */
const circ=(Q,B0,s0,T0)=>{const {c,fs,n,tx,ln,rc,dt,pa,ar}=Q,w5=Math.max(3.2,Math.min(5,B0.w/95)),xs=B0.x+B0.w*.11,xa=B0.x+B0.w*.5,xb=B0.x+B0.w*.83,yt=B0.y+B0.h*.25,yb=B0.y+B0.h*.86,ym=(yt+yb)/2,u=Math.min((xa-xs)*.42,(yb-yt)*.5,86),O=[],W=(a,b0,c0,d0)=>O.push(ln(a,b0,c0,d0,c.ink,w5));
 const hh=(X0,Y0,w0,h0)=>O.push(rc(X0-w0/2,Y0-h0/2,w0,h0,c.ye,.55,'none',0,10)),x1=(xs+xa)/2,x2=(xa+xb)/2,rs=u*.36,H=s0.hl;
 const on=k0=>H===k0||((s0.hb||0)>>(k0-1)&1);if(on(1))hh(xs,ym,rs*3.1,rs*3.1);if(on(2))hh(x1,yt,u*1.3,u*.62);if(on(3))hh(xa,ym,u*.62,u*1.3);if(on(4))hh(x2,yt,u*.6,u*.74);if(on(5))hh(xb,ym,u*.62,u*1.3);
 /* wires */
 W(xs,yt,x1-u/2,yt);W(x1+u/2,yt,xa,yt);W(xa,yt,x2-u*.1,yt);W(x2+u*.1,yt,xb,yt);W(xs,yt,xs,ym-rs);W(xs,ym+rs,xs,yb);W(xa,yt,xa,ym-u/2);W(xa,ym+u/2,xa,yb);W(xb,yt,xb,ym-u/2);W(xb,ym+u/2,xb,yb);W(xs,yb,xb,yb);
 const zig=(X0,Y0,v0)=>{let d='';for(let k0=0;k0<=6;k0++){const a=k0===0?-u/2:k0===6?u/2:-u/2+u*(k0-.5+(k0?0:0))/6*1.0+u/12*0,q0=k0===0||k0===6?0:(k0%2?-1:1)*u*.15,t=k0===0?-u/2:k0===6?u/2:-u/2+u*(k0)/6;d+=(k0?'L':'M')+(v0?`${n(X0+q0)} ${n(Y0+t)}`:`${n(X0+t)} ${n(Y0+q0)}`)}O.push(pa(d,'none',1,c.ink,w5))};
 zig(x1,yt,0);zig(xb,ym,1);{let d=`M${n(xa)} ${n(ym-u/2)}`;for(let k0=0;k0<4;k0++)d+=`a${n(u/8)} ${n(u/8)} 0 0 1 0 ${n(u/4)}`;O.push(pa(d,'none',1,c.ink,w5))}
 O.push(ln(x2-u*.1,yt-u*.3,x2-u*.1,yt+u*.3,c.ink,w5+1.5),ln(x2+u*.1,yt-u*.3,x2+u*.1,yt+u*.3,c.ink,w5+1.5));
 O.push(dt(xs,ym,rs,c.bg,1,c.ink,w5),tx(xs,ym-rs*.12,'+',{z:Math.min(1.3,rs/fs*.85),f:c.ink}),ln(xs-rs*.24,ym+rs*.48,xs+rs*.24,ym+rs*.48,c.ink,3));
 /* names of the parts: values at first, impedances after the change */
 const two=(X0,Y0,a,b0,k0,an,f)=>O.push(tx(X0,Y0,a,{an,op:cl(1-k0*2),f:f||c.ink,z:1.05}),tx(X0,Y0,b0,{an,op:cl(k0*2-1),f:f||c.ink,z:1.2}));
 const ly=yt-u*.42;O.push(tx(x1,ly,T0?T0[0]:'10 Ω',{z:1.15}));two(xa-u*.3,ym+fs*.4,'10 mH',T0?T0[1]:'j10 Ω',s0.zl,'end');two(x2,ly,'200 μF',T0?T0[2]:'−j5 Ω',s0.zc,'middle');O.push(tx(xb+u*.3,ym+fs*.4,T0?T0[3]:'10 Ω',{z:1.15,an:'start'}));
 const nd0=cl(s0.n0/.35);{const o9=1-cl(nd0*2);if(o9>.01)O.push(`<g opacity="${o9.toFixed(3)}">`);if(o9>.01){two(xs-rs,B0.w<560&&B0.h>200?ly-fs*1.4:ly,'60 cos 1000t V',T0&&T0[4]?T0[4]:'60∠0° V',s0.zs,'start',c.blue);O.push('</g>')}if(nd0>.5)O.push(tx(xs+w5+4,ym+rs+fs*1.5,T0&&T0[4]?T0[4]:'60∠0° V',{f:c.blue,z:1.1,an:'start',op:cl(nd0*2-1)}))}
 /* changed from the page: the Vo label has a halo, as the node labels do, where it meets the lit resistor */
 if(s0.vo>.01){const m9=cl(s0.m2*4),pm=(X0,Y2,Yp,Yq,o9,an)=>O.push(sbs(Q,X0,Y2,'V','o',{f:c.blue,z:1.25,op:o9,an,halo:1}),tx(X0,Yp,'+',{f:c.blue,z:1.2,op:o9,an}),tx(X0,Yq,'−',{f:c.blue,z:1.2,op:o9,an}));pm(xb-u*.42,ym+fs*.4,ym-u*.4,ym+u*.62,s0.vo*(1-m9),'middle');pm(xb+u*.3,ym+fs*2,ym-fs*1.1,ym+fs*3.2,s0.vo*m9,'start')}
 /* nodes */
 if(s0.nr>.01){O.push(ln(xs,yb,xb,yb,c.gr,w5+3,s0.nr),ln(xa,yb,xa,yb+u*.2,c.gr,w5,s0.nr));for(let k0=0;k0<3;k0++)O.push(ln(xa-u*(.24-k0*.08),yb+u*(.2+k0*.09),xa+u*(.24-k0*.08),yb+u*(.2+k0*.09),c.gr,4,s0.nr));O.push(tx(xb,yb+fs*1.5,'0 V',{f:c.gr,z:1.15,op:s0.nr}))}
 /* changed from the page: a dimmed node or mesh label (DIM) is drawn at full strength in the page's soft grey, its dot or loop still dimmed as on the page, so that the label keeps 4.5:1 */
 const DIM=(f,o0)=>o0>=.3&&o0<.999?{f:c.soft,op:1}:{f,op:o0<.3?o0/.3:o0};
 const nn=(X0,t0,b0,s1,o0)=>{if(o0>.01)O.push(dt(X0,yt,9,c.blue,o0,c.bg,2),b0?sbs(Q,X0,yt-fs*1.05,b0,s1,{...DIM(c.blue,o0),z:1.35}):tx(X0,yt-fs*1.05,t0,{...DIM(c.blue,o0),z:1.15}))};nn(xs,'','V','A',s0.n0);nn(xa,'','V','B',s0.n1);nn(xb,'','V','C',s0.n2);
 /* mesh loops, clockwise */
 const lp=(X0,b0,o0,sx)=>{if(o0<=.01)return;const R0=Math.min((yb-yt)*.3,sx),Y0=ym+(yb-yt)*.04,a0=-2.5,a1=2.05,P=t=>[X0+R0*Math.cos(t),Y0+R0*Math.sin(t)],s1=P(a0),e1=P(a1),tn=[-Math.sin(a1),Math.cos(a1)];O.push(pa(`M${n(s1[0])} ${n(s1[1])}A${n(R0)} ${n(R0)} 0 1 1 ${n(e1[0])} ${n(e1[1])}`,'none',o0,c.red,7),pa(`M${n(e1[0]+tn[0]*20)} ${n(e1[1]+tn[1]*20)}L${n(e1[0]+Math.cos(a1)*12)} ${n(e1[1]+Math.sin(a1)*12)}L${n(e1[0]-Math.cos(a1)*12)} ${n(e1[1]-Math.sin(a1)*12)}Z`,c.red,o0),sbs(Q,X0,Y0+fs*.5,'I',b0,{...DIM(c.red,o0),z:1.5}))};
 lp(xs+rs+(xa-xs-rs-u*.3-fs*3.2)*.5,'1',s0.m1,(xa-xs)*.17);lp((xa+xb)/2,'2',s0.m2,(xb-xa)*.27);
 return O.join('')};
/* one number tile, a fraction or a whole number. fl fill, tc text color */
const tile=(Q,X0,Y0,w1,h1,t0,fl,tc,o0=1,z0=1)=>{const f=Q.fs,w2=w1*z0,h2=h1*z0;let O=Q.rc(X0-w2/2,Y0-h2/2,w2,h2,fl,o0,'none',0,9);if(t0.length>1){const z=Math.min(h2*.36/f,w2*.36/f);O+=Q.tx(X0,Y0-h2*.1,t0[0],{z,f:tc,op:o0})+Q.ln(X0-w2*.3,Y0,X0+w2*.3,Y0,tc,2.6,o0)+Q.tx(X0,Y0+h2*.38,t0[1],{z,f:tc,op:o0})}else{const z=Math.min(h2*.4/f,w2/(Math.max(2.4,t0[0].length*.68)*f));O+=Q.tx(X0,Y0+f*z*.36,t0[0],{z,f:tc,op:o0})}return O};
/* a node or mesh line, built from tiles that fly out of the circuit. e0: own name and tiles, neighbors, source */
const LINES={2:{tt:'the line of node B',nm:['V','B'],own:[[['1','10'],'r1'],[['1','j10'],'L'],[['1','−j5'],'C']],nb:[[['V','A'],['1','10'],'r1'],[['V','C'],['1','−j5'],'C']]},3:{tt:'the line of node C',nm:['V','C'],own:[[['1','−j5'],'C'],[['1','10'],'r2']],nb:[[['V','B'],['1','−j5'],'C']]},
 6:{tt:'the line of mesh 1',me:1,nm:['I','1'],own:[[['10'],'r1'],[['j10'],'L']],nb:[[['I','2'],['j10'],'L'],[null,['60∠0°'],'vs']]},9:{tt:'the line of mesh 2',me:1,nm:['I','2'],own:[[['j10'],'L'],[['−j5'],'C'],[['10'],'r2']],nb:[[['I','1'],['j10'],'L']]}};
const build=(Q,B0,P0,e0,q,o0)=>{const {c,fs,tx,ln}=Q,col=e0.me?c.red:c.blue,N=3,nw=fs*2.5,pw=fs*1.35,tw=Math.min((B0.w-nw-fs*1.6-(N-1)*pw)/N,fs*(B0.h<fs*13?3.6:4.4)),sh0=B0.h<fs*13,rows=sh0?2:e0.nb.length+2,th0=Math.min(tw*1.12,(B0.h-fs*3)/rows*.8),rg=Math.min(th0*1.32,(B0.h-fs*2.4)/rows),y0=B0.y+fs*2.6+th0/2,x0=B0.x+fs*1.1,xt=x0+nw+tw/2+fs*.35;let O=tx(B0.x+B0.w/2,B0.y+fs*1.05,e0.tt,{z:1.05,op:o0});
 const G=[q.g1,q.g2,q.g3],E=[q.d1,q.d2],fly=(k0,a0,X1,Y1,t0,fl,tc)=>{if(k0<=.005)return'';const v0=cl(k0),Xq=L(a0[0],X1,v0),Yq=L(a0[1],Y1,v0)-Math.sin(Math.PI*v0)*fs*2.2;return tile(Q,Xq,Yq,tw,th0,t0,fl,tc,o0*cl(k0*8),L(.8,1,v0))};
 let Tl='';O+=sbs(Q,x0+nw*.42,y0+fs*.5,e0.nm[0],e0.nm[1],{f:col,z:1.5,op:o0});const nT=e0.own.length;
 const seen=cl(q.g1*3-2);const bw=(X0,d0,o1)=>Q.pa(e0.me?`M${Q.n(X0+d0*fs*.35)} ${Q.n(y0-th0*.56)}Q${Q.n(X0-d0*fs*.3)} ${Q.n(y0)} ${Q.n(X0+d0*fs*.35)} ${Q.n(y0+th0*.56)}`:`M${Q.n(X0+d0*fs*.5)} ${Q.n(y0-th0*.56)}H${Q.n(X0)}V${Q.n(y0+th0*.56)}H${Q.n(X0+d0*fs*.5)}`,'none',o1,c.ink,4);O+=bw(xt-tw/2-fs*.4,1,o0*seen);
 e0.own.forEach(([t0,a0],k0)=>{const X1=xt+k0*(tw+pw);if(k0)O+=tx(X1-tw/2-pw/2,y0+fs*.45,'+',{z:1.35,op:o0*cl(G[k0]*3-2)});Tl+=fly(G[k0],P0[a0],X1,y0,t0,c.tile,c.bg)});
 O+=bw(xt+(nT-1)*(tw+pw)+tw/2+fs*.4,-1,o0*cl(G[nT-1]*3-2));
 e0.nb.forEach(([nm,t0,a0],k0)=>{const xo=sh0?k0*(nw+tw+fs*.9):0,Y1=y0+rg*(sh0?1:k0+1),v0=cl(E[k0]*2);O+=tx(x0-fs*.35+xo,Y1+fs*.5,'−',{z:1.6,op:o0*v0});if(nm)O+=sbs(Q,x0+nw*.52+xo,Y1+fs*.5,nm[0],nm[1],{f:col,z:1.5,op:o0*v0});Tl+=fly(E[k0],P0[a0],xt+xo-(nm||!sh0?0:nw*.7),Y1,t0,nm?c.ye:c.gr,nm?'#101418':c.on)});
 O+=tx(sh0?xt+(e0.nb.length-1)*(nw+tw+fs*.9)+tw/2+fs*.5-(e0.nb[e0.nb.length-1][0]?0:nw*.7):xt-tw/2,sh0?y0+rg+fs*.55:y0+rg*(e0.nb.length+1)-rg*.12+fs*.3,'= 0',{z:1.7,an:'start',op:o0*q.dt});return O+Tl};
/* three rows and three columns, with the source row on top */
const three3=(Q,B0,q,o0)=>{const {c,fs,tx,sm}=Q,w1=Math.min(B0.w/5.6,B0.h/3.9*1.35),h1=Math.min(w1*.74,B0.h/4.6),gx=w1*1.13,gy=h1*1.2,x0=B0.x+(B0.w-gx*2-w1*1.55-w1)/2+w1/2,y0=B0.y+(B0.h-gy*2-h1-fs*2)/2+fs*2.2+h1/2,xk=x0+gx*2+w1*1.55,T0=[['1','0','0'],['−1','1 + j','−j2'],['0','−j2','1 + j2']],K0=['60∠0°','0','0'],G=[q.g1,q.g2,q.g3];
 let O=Q.br(x0-w1*.62,y0-h1*.66,gx*2+w1*1.24,gy*2+h1*1.32,o0)+Q.br(xk-w1*.62,y0-h1*.66,w1*1.24,gy*2+h1*1.32,o0)+tx((x0+gx*2+xk)/2,y0+gy+fs*.6,'=',{z:1.8,op:o0});
 ['A','B','C'].forEach((s0,k0)=>O+=sbs(Q,x0+gx*k0,y0-h1*.66-fs*.8,'V',s0,{f:c.blue,z:1.45,op:o0*(k0?1:1-cl(q.d2)*.7)}));
 T0.forEach((R0,r0)=>{const g0=cl(G[r0])*4;R0.forEach((t0,k0)=>{const dim=(r0===0||k0===0)?1-cl(q.d2)*.72:1,moved=r0===1&&k0===0;if(moved&&q.d2>.005)return;const v0=cl(g0-k0);O+=tile(Q,x0+gx*k0,y0+gy*r0,w1,h1,[t0],r0===k0?c.tile:t0==='0'?c.box:c.ye,r0===k0?c.bg:t0==='0'?c.ink:'#101418',o0*v0*dim,L(.7,1,v0))});const v0=cl(g0-3);O+=tile(Q,xk,y0+gy*r0,w1,h1,[K0[r0]],c.gr,c.on,o0*v0*(r0===0?1-cl(q.d2)*.72:1)*(r0===1&&q.d2>.9?0:1),L(.7,1,v0))});
 if(q.d1>.01)O+=Q.rc(x0-w1*.62,y0-h1*.6,xk-x0+w1*1.24,h1*1.2,'none',o0*q.d1*(1-cl(q.d2)*.6),c.blue,7,12);
 if(q.d2>.005){const v0=cl(q.d2),X1=L(x0,xk,v0),Y1=y0+gy-Math.sin(Math.PI*v0)*h1*.9;O+=tile(Q,X1,Y1,w1,h1,[v0<.25?'−1':v0<.8?'−60':'60'],v0<.8?c.ye:c.gr,v0<.8?'#101418':c.on,o0,1+Math.sin(Math.PI*v0)*.15)}
 return O};
/* a complex plane with a grid. R0 range, st0 grid step, nm title, un unit */
const plane=(Q,B0,R0,st0,nm,o0=1,lab=2)=>{const {c,fs,tx,ln,pa,n}=Q,tp=nm?fs*1.7:4,u=Math.min(B0.w/(R0.x1-R0.x0),(B0.h-tp)/(R0.y1-R0.y0)),w0=u*(R0.x1-R0.x0),h0=u*(R0.y1-R0.y0),bx={x:B0.x+(B0.w-w0)/2,y:B0.y+tp+(B0.h-tp-h0)/2},X=v0=>bx.x+u*(v0-R0.x0),Y=v0=>bx.y+u*(R0.y1-v0);let O='';
 for(let v0=Math.ceil(R0.x0/st0)*st0;v0<=R0.x1+1e-6;v0+=st0)O+=ln(X(v0),bx.y,X(v0),bx.y+h0,c.grid,1.5,o0);for(let v0=Math.ceil(R0.y0/st0)*st0;v0<=R0.y1+1e-6;v0+=st0)O+=ln(bx.x,Y(v0),bx.x+w0,Y(v0),c.grid,1.5,o0);
 O+=ln(bx.x,Y(0),bx.x+w0-14,Y(0),c.ink,4,o0)+ln(X(0),bx.y+h0,X(0),bx.y+14,c.ink,4,o0)+pa(`M${n(bx.x+w0)} ${n(Y(0))}l-18 -8v16ZM${n(X(0))} ${n(bx.y)}l-8 18h16Z`,c.ink,o0);
 const L0=st0*lab;let T='';for(let v0=Math.ceil(R0.x0/L0)*L0;v0<R0.x1-st0*.7;v0+=L0)if(v0)T+=tx(X(v0),Y(0)+fs*1.15,mn(v0),{z:.8,halo:1,op:o0});for(let v0=Math.ceil(R0.y0/L0)*L0;v0<R0.y1-st0*.7;v0+=L0)if(v0)T+=tx(X(0)-fs*.45,Y(v0)+fs*.3,(v0<0?'−':'')+'j'+Math.abs(v0),{z:.8,an:'end',halo:1,op:o0});
 if(nm)O+=tx(B0.x+B0.w/2,B0.y+fs*1.05,nm,{z:1.05,op:o0});return{O:O+T,X,Y,u}};
/* arrows a then b, tip to tail, against a target arrow t: they close or they miss */
const chain=(Q,P0,t,a,b0,nms,col,g,o0=1)=>{const {c,fs,ar,ln,dt,pa,n}=Q,{X,Y}=P0,e0=ca(a,b0),hit=g[2]>.99&&Math.hypot(e0[0]-t[0],e0[1]-t[1])<P0.tol,V=(p0,q0,w0,k0)=>{const m=[p0[0]+(q0[0]-p0[0])*k0,p0[1]+(q0[1]-p0[1])*k0];return ar(X(p0[0]),Y(p0[1]),X(m[0]),Y(m[1]),col,w0,o0)};let O='';
 if(hit)O+=pa(`M${n(X(0))} ${n(Y(0))}L${n(X(a[0]))} ${n(Y(a[1]))}L${n(X(t[0]))} ${n(Y(t[1]))}Z`,c.ye,.6*o0);
 if(g[0]>.01)O+=V([0,0],t,10,g[0]);if(g[1]>.01)O+=V([0,0],a,6,g[1]);if(g[2]>.01)O+=V(a,e0,6,g[2]);
 if(g[2]>.98&&g[0]>.98&&!hit)O+=ln(X(e0[0]),Y(e0[1]),X(t[0]),Y(t[1]),c.ink,4,o0,'9 7')+dt(X(e0[0]),Y(e0[1]),6,c.ink,o0);if(hit)O+=dt(X(t[0]),Y(t[1]),11,c.gr,o0,c.bg,3);
 /* names sit beside the middle of each arrow, on the side away from the others */
 const lb=(p0,q0,nm,k0,sd,u=.5)=>{const l0=Math.hypot(q0[0]-p0[0],q0[1]-p0[1])*P0.u;if(k0<.9||l0<fs*1.6)return'';const mx0=X(p0[0])+(X(q0[0])-X(p0[0]))*u,my=Y(p0[1])+(Y(q0[1])-Y(p0[1]))*u,nx=-(Y(q0[1])-Y(p0[1]))/l0*sd,ny=(X(q0[0])-X(p0[0]))/l0*sd;return sbs(Q,mx0+nx*fs*1.35,my+ny*fs*1.15+fs*.4,nm[0],nm[1],{f:col,z:1.2,halo:1,op:o0})};
 const cr=t[0]*a[1]-t[1]*a[0],sd=cr<0?1:-1;O+=lb([0,0],t,nms[0],g[0],-sd,.3)+lb([0,0],a,nms[1],g[1],sd)+lb(a,e0,nms[2],g[2],sd);return{O,hit}};
/* currents that follow from the two node voltages */
const FLOW=(v1,v2,q)=>({i1:cd(cs(q.vs,v1),q.z1),il:cd(v1,q.zl),i2:cd(cs(v1,v2),q.zc),ir:cd(v2,q.z2)});
const LEC={vs:[60,0],z1:[10,0],zl:[0,10],zc:[0,-5],z2:[10,0]};
const sol=q=>{const Y=z=>cd([1,0],z),a=ca(ca(Y(q.z1),Y(q.zl)),Y(q.zc)),b0=cs([0,0],Y(q.zc)),d=ca(Y(q.zc),Y(q.z2)),k=cd(q.vs,q.z1),D0=cs(cm(a,d),cm(b0,b0));return{v1:cd(cm(d,k),D0),v2:cd(cs([0,0],cm(b0,k)),D0)}};
/* turning phasors and the waves they draw */
const waves=(Q,B0,q,ph,o0=1,sm=0)=>{const {c,fs,tx,ln,dt,ar,pa,n}=Q,wp=sm?B0.w:Math.min(B0.w*.4,B0.h*1.02),hp=sm?B0.h*.5:B0.h,M=q.m,P0=plane(Q,{x:B0.x,y:B0.y,w:wp,h:hp},{x0:-M,x1:M,y0:-M,y1:M},M/3.5*1,'',o0,99),{X,Y}=P0;let O=P0.O;
 const gx=sm?B0.x+fs*.5:B0.x+wp+fs*2.4,gw=(sm?B0.w-fs:B0.w-wp-fs*2.6),gy=sm?B0.y+hp+fs*.6:B0.y,gh=sm?B0.h-hp-fs*.8:B0.h,y0=gy+gh/2,ky=(gh/2-fs*.6)/M,T=2.3,tx0=t=>gx+t/T*gw;
 for(let k0=1;k0<=4;k0++)O+=ln(tx0(k0/2),gy,tx0(k0/2),gy+gh,c.grid,1.5,o0);O+=ln(gx,y0,gx+gw-12,y0,c.ink,4,o0)+pa(`M${n(gx+gw)} ${n(y0)}l-18 -8v16Z`,c.ink,o0)+ln(gx,gy,gx,gy+gh,c.ink,4,o0)+tx(gx+gw-4,y0-fs*.8,'t',{z:1.2,m:1,an:'end',halo:1,op:o0});
 for(const [v0,col,b1,b2] of q.a){const m=Math.hypot(...v0),a0=Math.atan2(v0[1],v0[0]),an0=a0+ph*2*Math.PI,ex=[m*Math.cos(an0),m*Math.sin(an0)];
  let d='';const e0=Math.min(T-.08,ph),N=Math.max(2,Math.ceil(e0*60));for(let k0=0;k0<=N;k0++){const t=e0*k0/N;d+=(k0?'L':'M')+n(tx0(t))+' '+n(y0-ky*m*Math.cos(a0+t*2*Math.PI))}if(e0>.004)O+=pa(d,'none',o0,col,6);
  O+=ln(X(ex[0]),Y(ex[1]),X(ex[0]),Y(0),col,3.5,o0,'8 6')+ar(X(0),Y(0),X(ex[0]),Y(ex[1]),col,7,o0)+dt(X(ex[0]),Y(0),8,col,o0,c.bg,2)+(m>M*.12?sbs(Q,X(ex[0]*(1+fs*1.1/(m*P0.u))),Y(ex[1]*(1+fs*1.1/(m*P0.u)))+fs*.4,b1,b2,{f:col,z:1.2,halo:1,op:o0}):'')+(ph<T-.07?dt(tx0(e0),y0-ky*m*Math.cos(a0+e0*2*Math.PI),8,col,o0,c.bg,2):'')}
 return O};
/* the lecture's picture */
function graph(q,W,H,th){const fs=Math.max(12.5,Math.min(20,Math.min(W/44,H/19))),sm=W<520,Q=kit(W,H,th,sm?13:fs),f=Q.fs,{c,tx,ln,rc,dt,ar,n}=Q;let O='';
 const a9=cl(q.pl),BC=sm?{x:2,y:L(H*.08,0,a9),w:W-4,h:H*L(.72,.5,a9)}:{x:2,y:H*.04,w:W*L(.95,.56,a9),h:H*.92},BP=sm?{x:4,y:H*.52,w:W-8,h:H*.47}:{x:W*.6,y:2,w:W*.4-6,h:H-6};
 if(q.ck>.01)O+=`<g opacity="${cl(q.ck).toFixed(3)}">${circ(Q,BC,q)}</g>`;
 if(q.pl>.01){const o0=q.pl,kd=Math.round(q.kd),vb=[q.x2,q.y2];if(LINES[kd])O+=build(Q,BP,cpos(BC),LINES[kd],q,o0);if(kd===10)O+=three3(Q,{x:sm?6:W*.06,y:4,w:sm?W-12:W*.88,h:H-8},q,o0);
  if(kd===1){const P0=plane(Q,BP,{x0:-3.6,x1:14,y0:-8,y1:13},2,'impedance, in ohms',o0,99),{X,Y}=P0;O+=P0.O;const A=(k0,x0,y0,s0,lx,ly,an)=>{if(k0>.01)O+=ar(X(0),Y(0),X(x0*k0),Y(y0*k0),c.vio,9,o0)+tx(X(lx),Y(ly),s0,{f:c.vio,z:1.15,an,halo:1,op:o0*cl(k0*3-2)})};A(q.g1,10,0,'R: 10',9.2,1.2,'middle');A(q.g2,0,10,'L: j10',.9,9.2,'start');A(q.g3,0,-5,'C: −j5',.9,-5.3,'start')}
  if(kd===13||kd===14){const i9=kd===14,P0=i9?plane(Q,BP,{x0:-.9,x1:4.4,y0:-2,y1:3},1,'mesh currents, in amps',o0,99):plane(Q,BP,{x0:-14,x1:72,y0:-14,y1:44},10,'node voltages, in volts',o0),{X,Y}=P0;O+=P0.O;(i9?[[[3,-1],q.g1,'I1',.4,1.5],[[2,2],q.g2,'I2',.7,-.7]]:[[[60,0],q.g1,'VA',.2,-1],[[30,10],q.g2,'VB',1.3,.6],[[20,20],q.g3,'VC',.4,-.9]]).forEach(([v0,k0,nm,dx,dy])=>{if(k0>.01)O+=ar(X(0),Y(0),X(v0[0]*k0),Y(v0[1]*k0),i9?c.red:c.blue,8,o0)+sbs(Q,X(v0[0])+dx*f,Y(v0[1])+dy*f,nm[0],nm[1],{f:i9?c.red:c.blue,z:1.35,halo:1,op:o0*cl(k0*3-2)})})}
  if(kd===4){const P0=plane(Q,BP,{x0:-14,x1:72,y0:-14,y1:44},10,'voltages, in volts',o0),{X,Y}=P0;O+=P0.O;const A=(v0,k0,nm,dx,dy)=>{if(k0>.01)O+=ar(X(0),Y(0),X(v0[0]*k0),Y(v0[1]*k0),c.blue,8,o0)+sbs(Q,X(v0[0])+dx*f,Y(v0[1])+dy*f,nm[0],nm[1],{f:c.blue,z:1.25,halo:1,op:o0*cl(k0*3-2)})};A([60,0],q.g1,'Vs',.2,-1);A(vb,q.g3,'Vo',.4,-.9);if(q.g3>.99)O+=Q.pa(`M${n(X(18))} ${n(Y(0))}A${n(18*P0.u)} ${n(18*P0.u)} 0 0 0 ${n(X(12.73))} ${n(Y(12.73))}`,'none',o0,c.ink,4)+tx(X(25),Y(6),'45°',{z:1.05,halo:1,op:o0})}
  if(kd===7||kd===8){const me=kd===8,T0=me?['2 + j2','−j2','−j2','2 + j']:['1 + j','−j2','−j2','1 + j2'],K0=me?['12∠0°','0']:['60∠0°','0'],pr=me?['2 + j6','−4','6 + j6']:['−1 + j3','−4','3 + j3'],w1=Math.min(BP.w*.245,BP.h*.27),h1=w1*.74,gx=w1*1.14,gy=h1*1.2,x0=BP.x+w1*.68,y0=BP.y+BP.h*.2,xk=x0+gx*2.35,z=w1*.235/f;
   const til=(X0,Y0,s0,fl,tc)=>rc(X0-w1/2,Y0-h1/2,w1,h1,fl,o0,'none',0,9)+tx(X0,Y0+f*z*.36,s0,{z,f:tc,op:o0}),rg=(X0,Y0,col,k0)=>rc(X0-w1/2-1,Y0-h1/2-1,w1+2,h1+2,'none',k0*o0,col,7,10);
   O+=Q.br(x0-w1*.64,y0-h1*.68,gx+w1*1.28,gy+h1*1.36,o0)+Q.br(xk-w1*.6,y0-h1*.68,w1*1.2,gy+h1*1.36,o0)+til(x0,y0,T0[0],c.tile,c.bg)+til(x0+gx,y0,T0[1],c.ye,'#101418')+til(x0,y0+gy,T0[2],c.ye,'#101418')+til(x0+gx,y0+gy,T0[3],c.tile,c.bg)+til(xk,y0,K0[0],c.gr,c.on)+til(xk,y0+gy,K0[1],c.gr,c.on);
   O+=rg(x0,y0,c.blue,cl(q.d1*2))+rg(x0+gx,y0+gy,c.blue,cl(q.d1*2-1))+rg(x0+gx,y0,c.red,cl(q.d2*2))+rg(x0,y0+gy,c.red,cl(q.d2*2-1));
   const yq=y0+gy+h1*1.5+f*1.6;O+=tx(x0+gx/2,y0+gy+h1*.68+f*1.35,me?'amps':'volts',{z:.95,op:0});
   if(q.d1>.5&&(k0=>k0)(1))O+=tx(BP.x+4,yq,'main diagonal:  '+pr[0],{an:'start',z:1.1,f:c.blue,op:o0*cl(q.d1*2-1)});if(q.d2>.5)O+=tx(BP.x+4,yq+f*1.9,'other diagonal:  '+pr[1],{an:'start',z:1.1,f:c.red,op:o0*cl(q.d2*2-1)*(q.d1>.5?1:0)});O+=tx(BP.x+4,yq+f*4,'determinant = '+pr[2],{an:'start',z:1.25,op:o0*q.dt})}}
 if(q.wv>.01)O+=waves(Q,{x:4,y:4,w:W-8,h:H-8},{m:70,a:[[[60,0],c.ink,'V','s'],[[20,20],c.blue,'V','o']]},q.ph,q.wv,sm);
 if(q.sm>.01){const d9=s0=>`<tspan dy="${n(f*.2)}" font-size="72%">${s0}</tspan>`,u9=`<tspan dy="${n(-f*.2)}">`,R=[['phasors and impedances','phasors and impedances'],['nodes A, B, C and ground','mesh currents 1 and 2'],['one line for each node','one line for each mesh'],['simplify','simplify'],['3 × 3 matrix, solve','2 × 2 matrix, solve'],[`V${d9('o')}${u9} = V</tspan>${d9('C')}`,`V${d9('o')}${u9} = 10 I</tspan>${d9('2')}`]],rh=(H-8)/7,cw=W/2-6;O+=tx(cw/2,rh*.66,'node voltage',{z:sm?1.05:1.35,f:c.blue,op:q.sm})+tx(cw*1.5+8,rh*.66,'mesh current',{z:sm?1.05:1.35,f:c.red,op:q.sm});
  R.forEach((r0,e0)=>{const k0=cl(q.sr-e0)*q.sm;if(k0<=.01)return;const y=rh*(e0+1),red=e0===2;for(const s0 of[0,1])O+=rc(s0*(cw+8)+2,y+3,cw,rh-8,red?c.red:c.box,k0,'none',0,9)+tx(s0*(cw+8)+cw/2+2,y+rh*.45+f*.36,r0[s0],{z:sm?.95:1.25,f:red?c.on:c.ink,op:k0})})}
 return Q.w(O)}
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,kd:to.kd,hl:to.hl,hb:to.hb};const snap=(on,ks)=>{if(cur[on]<.01)for(const q of ks.split(' '))if(!an[q])from[q]=to[q]};snap('pl','x2 y2 g1 g2 g3 d1 d2 dt');snap('wv','ph');snap('sm','sr');if(to.kd!==cur.kd)for(const q of 'g1 g2 g3 d1 d2 dt x2 y2'.split(' '))if(!an[q])from[q]=to[q];Object.assign(from,b[8]||{});cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${RED(b[0],w0)?' four':''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h;fitEq()}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* a long or tall equation gets smaller type, so that all of it stays on the screen */
function fitEq(){const e0=$('eq');e0.style.fontSize='';let q=parseFloat(getComputedStyle(e0).fontSize)||30;for(let j=0;j<14&&q>13&&(e0.scrollWidth>e0.clientWidth+1||[...e0.children].some(c0=>c0.offsetHeight>e0.clientHeight-2&&e0.children.length<3));j++){q-=1.5;e0.style.fontSize=q+'px'}}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length)return;
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}${RED(l[0],l[3])?' four':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<16&&q>15&&(d.scrollHeight>d.clientHeight+1&&!small||[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1));j++){q-=1;d.style.setProperty('--ds',q+'px')}}
/* the lecture is played in four sittings; Play stops at the end of each */
function sitEnd(){return k===S.length-1}   /* fix 31 Dec 2026: one Play runs straight through every part (as C16b); the part buttons only jump */
/* changed from the page: the recorded clip of this sentence plays through the one shared audio element (ONE VOICE) */
const ME={yield:()=>{if(playing){stop();playing=false;label()}}};
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js) */
function stop(){tok++;clearTimeout(timer);hushClip(ME);uiStop(UI)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1&&!sitEnd()){k++;step()}else{playing=false;label()}},Math.max(1400+((b[9]||{}).h||0),min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[0][k],ME,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*430+900);timer=setTimeout(fin,n*430+900)}}
const label=()=>{$('play').textContent=playing?'Pause':sitEnd()?'Play again':'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(sitEnd()){k=0;cur={...Z}}else if(k===0)cur={...Z,ck:0};playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),SIT.map((q,j)=>`<div class="st s${j}"><b>${j+1}. ${q[2]}</b><span>${PARTS.slice(q[0],q[1]+1).map(x=>`<button>${x}</button>`).join('')}</span></div>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(/INPUT|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fitEq();fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
/* ---------- turn the frequency ---------- */
const clip=(v0,a,b0)=>Math.max(a,Math.min(b0,v0)),deg=z=>Math.atan2(z[1],z[0])*180/Math.PI,mag=z=>Math.hypot(...z);
const st={w:1000,l:10,c:200,r:10},ST0={...st},LIM={w:[200,4000,50],l:[2,40,1],c:[20,400,10],r:[2,60,1]};let anim=0,spin=0,phs=2.24;
const parts=(s0=st)=>({vs:[60,0],z1:[10,0],zl:[0,s0.w*s0.l/1000],zc:[0,-1e6/(s0.w*s0.c)],z2:[s0.r,0]}),sg3=v0=>{const m=Math.abs(v0);return mn(m>=100?Math.round(v0):m>=10?+v0.toFixed(1):+v0.toFixed(2))},pol=z=>{const m=mag(z),a=m<5e-3?0:Math.round(deg(z)*10)/10;return`${sg3(m)}∠${mn(a===-180?180:a)}°`};
const SC={...Z,vo:1,zs:1,zl:1,zc:1,n0:1,n1:1,n2:1,nr:1};
function vplane(q,W,H,th){const fs=Math.max(12.5,Math.min(19,W/26)),Q=kit(W,H,th,fs),{c,ar,pa,n}=Q,P0=plane(Q,{x:2,y:0,w:W-4,h:H-2},{x0:-66,x1:68,y0:-52,y1:52},20,'node voltages, in volts'),{X,Y}=P0,s1=sol(parts(q));let d='',O=P0.O;
 for(let k0=0;k0<=140;k0++){const v0=sol(parts({...q,w:200*Math.pow(20,k0/140)})).v2;d+=(k0?'L':'M')+n(X(v0[0]))+' '+n(Y(v0[1]))}O+=pa(d,'none',1,c.or,5);
 const A=(z,nm,dx,dy)=>ar(X(0),Y(0),X(z[0]),Y(z[1]),c.blue,nm==='VB'?6:9)+sbs(Q,X(z[0])+dx*fs,Y(z[1])+dy*fs,nm[0],nm[1],{f:c.blue,z:1.25,halo:1}),out=(z,nm)=>{const m=Math.max(mag(z),1);return A(z,nm,z[0]/m*1.3,-z[1]/m*1.3+.4)};
 return Q.w(O+A(q.vs||[60,0],'VA',.2,-.9)+out(s1.v1,'VB')+out(s1.v2,'VC'))}
function drawMove(){if(!$('ga'))return;const q=parts(),s1=sol(q),th=theme(),pic=(id,f)=>{const e0=$(id),W=e0.clientWidth,H=e0.clientHeight;if(W&&H)mk(e0,f(W,H))};
 pic('ga',(W,H)=>{const Q=kit(W,H,th,Math.max(12,Math.min(18,W/30)));return Q.w(circ(Q,{x:0,y:2,w:W-2,h:H-4},SC,['10 Ω',`j${sg3(q.zl[1])} Ω`,`−j${sg3(-q.zc[1])} Ω`,`${st.r} Ω`]))});
 pic('gb',(W,H)=>vplane(st,W,H,th));
 pic('gc',(W,H)=>{const Q=kit(W,H,th,Math.max(12,Math.min(18,W/30)));return Q.w(waves(Q,{x:2,y:2,w:W-4,h:H-4},{m:70,a:[[[60,0],Q.c.ink,'V','s'],[s1.v2,Q.c.blue,'V','o']]},phs,1,W<560))});
 const a=deg(s1.v2),lead=Math.abs(a)<.05?'in step with the source':`${mn(Math.round(Math.abs(a)*10)/10)}° ${a>0?'ahead of':'behind'} the source`,xl=q.zl[1],xc=-q.zc[1];
 mk($('eq2'),`<span>${VA} = 60∠0° V</span><span>${VB} = ${pol(s1.v1)} V</span><span>${VO} = ${VC} = ${pol(s1.v2)} V</span>`);
 mk($('live'),`<span>At ${i('ω')} = ${st.w} rad/s the output is ${sg3(mag(s1.v2))} V, ${lead}. ${st.w<=400?'Slow: the inductor is almost a wire to 0 V, so little reaches the output.':xc<xl/8&&xc<2?'Fast: the capacitor is almost a wire, and the inductor hardly matters.':'The orange line is where '+VC+' goes as the frequency changes.'}</span>`);
 for(const k0 in st){$('s'+k0).value=st[k0];$('o'+k0).textContent=st[k0]}save()}
function glide(to0,ms,done,geo){cancelAnimationFrame(anim);const set=u=>{for(const q of Object.keys(to0)){const v0=u===1?to0[q]:geo&&q==='w'?f0[q]*Math.pow(to0[q]/f0[q],u):f0[q]+(to0[q]-f0[q])*ease(u);st[q]=clip(u===1?v0:Math.round(v0),...LIM[q])}drawMove()},f0={...st};if(calm){set(1);return}const t0=performance.now(),f=t1=>{const u=clip((t1-t0)/ms,0,1);set(u);if(u<1)anim=requestAnimationFrame(f);else if(done)done()};anim=requestAnimationFrame(f)}
for(const k0 in st)$('s'+k0).oninput=e0=>{cancelAnimationFrame(anim);st[k0]=+e0.target.value;drawMove()};
$('ex').querySelectorAll('[data-w]').forEach(e0=>e0.onclick=()=>{const [w,l,c,r0]=e0.dataset.w.split(' ').map(Number);glide({w,l,c,r:r0},1000)});
$('swp').onclick=()=>{cancelAnimationFrame(anim);st.w=200;drawMove();glide({w:4000},9000,null,1)};
$('spin').onclick=()=>{cancelAnimationFrame(spin);if(calm){phs=2.24;drawMove();return}const t0=performance.now(),f=t1=>{phs=Math.min(2.24,(t1-t0)/3200);drawMove();if(phs<2.24)spin=requestAnimationFrame(f)};spin=requestAnimationFrame(f)};
/* ---------- aim VB and VC by hand until both node lines equal 0 ---------- */
const am={v1:[30,0],v2:[10,10],won:0};let hx='',an2=0;
const cc=(z,d=1)=>cf(z,d).replace('j',j);
function handles(W,H,th){const fs=Math.max(12.5,Math.min(19,W/26)),Q=kit(W,H,th,fs),{c,ar,dt}=Q,P0=plane(Q,{x:2,y:0,w:W-4,h:H-2},RH,10,'your voltages'),{X,Y}=P0;let O=P0.O+ar(X(0),Y(0),X(60),Y(0),c.ink,6)+sbs(Q,X(59),Y(0)-fs*.9,'V','A',{z:1.15,halo:1});
 for(const [z,nm] of[[am.v1,'B'],[am.v2,'C']])O+=ar(X(0),Y(0),X(z[0]),Y(z[1]),c.blue,nm==='B'?6:9)+dt(X(z[0]),Y(z[1]),hx===(nm==='B'?'v1':'v2')?17:13,c.blue,1,c.bg)+sbs(Q,X(z[0])+(z[0]>45?-1:1)*fs*1.3,Y(z[1])+(z[1]>=0?-fs*.7:fs*1.6),'V',nm,{f:c.blue,z:1.25,halo:1});return Q.w(O)}
const RH={x0:-24,x1:68,y0:-34,y1:44},RK={x0:-8.4,x1:8.4,y0:-8,y1:8};
/* the terms of each node line, as arrows: own voltage times its bracket, then minus each neighbor */
const TERMS=(v1,v2,q=LEC)=>{const Y=z=>cd([1,0],z),yb=ca(ca(Y(q.z1),Y(q.zl)),Y(q.zc)),yc=ca(Y(q.zc),Y(q.z2)),no=z=>[-z[0],-z[1]];return{B:[cm(v1,yb),no(cm(q.vs,Y(q.z1))),no(cm(v2,Y(q.zc)))],C:[cm(v2,yc),no(cm(v1,Y(q.zc)))]}},tot=A=>A.reduce(ca,[0,0]);
function loop(W,H,th,A,nms,tt,id){const Q=kit(W,H,th,Math.max(12.5,Math.min(19,W/26))),P0=plane(Q,{x:2,y:0,w:W-4,h:H-2},RK,2,tt,1,99),{X,Y}=P0,{c,ar,dt,ln,pa,n}=Q,cs9=[c.tile,c.blue,c.or],z=tot(A),ok2=mag(z)<.02;let O=P0.O,at=[0,0],d='M'+n(X(0))+' '+n(Y(0)),lb='';
 A.forEach((t,k0)=>{const e0=ca(at,t),m=mag(t),bnd=A.length===2?(k0?-1:1)*(ok2?5:0):0,off=m>.01?[t[1]/m*bnd,t[0]/m*bnd]:[0,0];O+=ar(X(at[0])+off[0],Y(at[1])+off[1],X(e0[0])+off[0],Y(e0[1])+off[1],cs9[k0],8);if(m*P0.u>Q.fs*1.8){const mx0=(X(at[0])+X(e0[0]))/2,my=(Y(at[1])+Y(e0[1]))/2,sd=k0===0?1:-1,q0=A.length===2&&k0?-1:1;lb+=Q.tx(mx0+t[1]/m*Q.fs*1.3*(A.length===2?(k0?1:1)*1:1),my+t[0]/m*Q.fs*1.3+Q.fs*.4,nms[k0],{f:cs9[k0],z:1.25,halo:1})}at=e0;d+='L'+n(X(at[0]))+' '+n(Y(at[1]))});
 if(ok2)O=P0.O+pa(d+'Z',c.ye,.6)+O.slice(P0.O.length)+dt(X(0),Y(0),12,c.gr,1,c.bg,3);else O+=ln(X(at[0]),Y(at[1]),X(0),Y(0),c.red,5,1,'9 7')+dt(X(at[0]),Y(at[1]),7,c.red)+dt(X(0),Y(0),9,c.ink,1,c.bg,3);
 return Q.w(`<clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#${id})">${O+lb}</g>`)}
const SB=(a,b0)=>`${a}<tspan dy="4" font-size="72%">${b0}</tspan>`;
function drawAim(){if(!$('p0'))return;const th=theme(),T0=TERMS(am.v1,am.v2),d1=mag(tot(T0.B)),d2=mag(tot(T0.C));
 const pic=(id,f)=>{const e0=$(id),W=e0.clientWidth,H=e0.clientHeight;if(W&&H)mk(e0,f(W,H))};pic('p0',(W,H)=>handles(W,H,th));
 pic('p1',(W,H)=>loop(W,H,th,T0.B,[SB('V','B'),SB('−V','A'),SB('−V','C')],'the terms of line B','k1'));
 pic('p2',(W,H)=>loop(W,H,th,T0.C,[SB('V','C'),SB('−V','B')],'the terms of line C','k2'));
 mk($('eq3'),`<span>${VA} = 60∠0° V</span><span>${VB} = ${pol(am.v1)} V</span><span>${VC} = ${pol(am.v2)} V</span>`);
 const win=d1<.02&&d2<.02;mk($('live3'),win?`<span><b class="gr">Both lines equal 0.</b> ${am.won===2?'The matrix finds these two voltages in one try.':'You found them by eye, without the matrix.'}</span>`:`<span>The source sets ${VA}. Drag ${VB} and ${VC} until the terms of each line come back to the start, which makes the line 0. Node B is off by ${d1<.02?'<b class="gr">0</b>':nf(d1,1)}, node C by ${d2<.02?'<b class="gr">0</b>':nf(d2,1)}.</span>`)}
function fly(a1,b1,ms,won){cancelAnimationFrame(an2);const a=am.v1,b0=am.v2,set=u=>{const l0=(p0,q0)=>u===1?[...q0]:[L(p0[0],q0[0],ease(u)),L(p0[1],q0[1],ease(u))];am.v1=l0(a,a1);am.v2=l0(b0,b1);am.won=u===1?won:0;drawAim()};if(calm){set(1);return}const t0=performance.now(),f=t1=>{const u=clip((t1-t0)/ms,0,1);set(u);if(u<1)an2=requestAnimationFrame(f)};an2=requestAnimationFrame(f)}
$('useinv').onclick=()=>fly([30,10],[20,20],2600,2);$('mess').onclick=()=>fly([30,0],[10,10],700,0);
{const G0=$('p0'),at=e0=>{const q0=G0.getBoundingClientRect(),W=q0.width,H=q0.height,fs=Math.max(12.5,Math.min(19,W/26)),tp=fs*1.7,w=RH.x1-RH.x0,h=RH.y1-RH.y0,u=Math.min((W-4)/w,(H-2-tp)/h);return[(e0.clientX-q0.left-2-(W-4-u*w)/2)/u+RH.x0,RH.y1-(e0.clientY-q0.top-tp-(H-2-tp-u*h)/2)/u,u]},rd=v0=>Math.round(v0/5)*5;
 const mv=e0=>{const P0=at(e0);am[hx]=[rd(clip(P0[0],-20,60)),rd(clip(P0[1],-30,40))];am.won=1;drawAim()};
 G0.onpointerdown=e0=>{const P0=at(e0),d0=z=>Math.hypot(z[0]-P0[0],z[1]-P0[1])*P0[2],x1=d0(am.v1),x2=d0(am.v2);if(Math.min(x1,x2)>44)return;cancelAnimationFrame(an2);hx=x1<=x2?'v1':'v2';e0.preventDefault();try{G0.setPointerCapture(e0.pointerId)}catch(_){}mv(e0)};
 G0.onpointermove=e0=>{if(hx)mv(e0)};G0.onpointerup=G0.onpointercancel=()=>{if(hx){hx='';drawAim()}}}
/* ---------- the student's two ---------- */
const rd=s0=>{s0=String(s0).replace(/\s|\*|V|A/g,'').replace(/[−–]/g,'-').replace(/i/gi,'j').replace(/J/g,'j');if(!s0||!/^[-+]?[^-+]+([-+][^-+]+)*$/.test(s0))return null;const z0=[0,0];for(const t of s0.match(/[-+]?[^-+]+/g)){const m=t.match(/^([-+]?)(j?)(\d*\.?\d*)(?:\/(\d+\.?\d*))?(j?)$/);if(!m||(m[2]&&m[5])||(!m[3]&&!m[2]&&!m[5])||m[3]==='.')return null;let v0=m[3]===''?1:+m[3];if(m[4])v0/=+m[4];if(m[1]==='-')v0=-v0;z0[m[2]||m[5]?1:0]+=v0}return z0},num=s0=>{const v0=String(s0).replace(/\s|°|V/g,'').replace(/[−–]/g,'-');return/^[-+]?(\d+\.?\d*|\.\d+)$/.test(v0)?+v0:null};
/* changed from the page: the width goes in data-w and is set after mk() (the CSP blocks style attributes); the magnitude boxes are
   3.8 em wide, not the page's 3.4 em, so a five-figure answer such as 22.36 is not cut off (fix of 31 Dec 2026); the phase boxes
   are 4.8 em wide, not 3.6 em, so a typed phase of up to seven characters with two decimals, such as −179.99, is not cut off */
const W_MAG=3.8,W_PHASE=4.8;   /* em of the input's own 19 px font: magnitude and phase box widths */
const box=(id,l0,w0)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" data-w="${w0}">`;
const o1=(...t)=>bk(t.map(q=>fr('1',q)).join(' + '));
/* mt: the matrix with two entries to fill in. mb: those entries */
const TQ=[
 {vs:[30,0],z1:[5,0],zl:[0,5],zc:[0,-10],z2:[5,0],k:['v1','v2'],un:'V',nm:[VB,VC],t:'Write the node lines and the matrix. Then let your calculator solve it.',
  mb:[[2,-1],[2,1]],mt:x=>`${mx(['1','0','0'],['−2',x(0),`−${j}`],['0',`−${j}`,x(1)])} ${mx([VA],[VB],[VC])} = ${mx(['30∠0°'],['0'],['0'])}`,mw:['that is the bracket of '+VB+', the sum of 1 over 5, '+j+'5 and −'+j+'10, times 10.','that is the bracket of '+VC+', the sum of 1 over −'+j+'10 and 5, times 10.'],
  h:[`The source sets ${VA} = 30∠0°. Node B: ${VB}${o1('5',j+'5',`−${j}10`)} − ${VA}${o1('5')} − ${VC}${o1(`−${j}10`)} = 0. Write the line of node C the same way.`,`Multiply every term by 10. Then ${fr('10',j+'5')} is −${j}2, and ${fr('10',`−${j}10`)} is ${j}. Enter the matrix and the source column in your calculator.`],
  s:[`${VA} = 30∠0° V`,`${VB}${o1('5',j+'5',`−${j}10`)} − ${VA}${o1('5')} − ${VC}${o1(`−${j}10`)} = 0`,`${VC}${o1(`−${j}10`,'5')} − ${VB}${o1(`−${j}10`)} = 0`,`× 10: −2${VA} + (2 − ${j})${VB} − ${j}${VC} = 0`,`× 10: −${j}${VB} + (2 + ${j})${VC} = 0`,`${mx(['1','0','0'],['−2',`2 − ${j}`,`−${j}`],['0',`−${j}`,`2 + ${j}`])} ${mx([VA],[VB],[VC])} = ${mx(['30∠0°'],['0'],['0'])}`,`calculator: ${VB} = 22.4∠26.6° V`,`calculator: ${VC} = 10∠90° V`,`${VO} = ${VC} = 10∠90° V`]},
 {vs:[100,0],z1:[10,0],zl:[0,5],zc:[0,-20],z2:[10,0],k:['i1','i2'],un:'A',nm:[I1,I2],t:'Write the mesh lines and the matrix. Then let your calculator solve it.',
  mb:[[2,1],[2,-3]],mt:x=>`${mx([x(0),`−${j}`],[`−${j}`,x(1)])} ${mx([I1],[I2])} = ${mx(['20∠0°'],['0'])}`,mw:['that is the sum around mesh 1, 10 and '+j+'5, divided by 5.','that is the sum around mesh 2, '+j+'5, −'+j+'20 and 10, divided by 5.'],
  h:[`Mesh 1: ${I1}(10 + ${j}5) − ${I2}(${j}5) − 100∠0° = 0. The bracket of mesh 2 has the inductor, the capacitor and the last resistor.`,`Divide both lines by 5, the source too: 100∠0° becomes 20∠0°. Enter the matrix and the source column in your calculator. ${VO} is 10 times ${I2}.`],
  s:[`${I1}(10 + ${j}5) − ${I2}(${j}5) − 100∠0° = 0`,`${I2}(${j}5 − ${j}20 + 10) − ${I1}(${j}5) = 0`,`÷ 5: (2 + ${j})${I1} − ${j}${I2} = 20∠0°`,`÷ 5: −${j}${I1} + (2 − ${j}3)${I2} = 0`,`${mx([`2 + ${j}`,`−${j}`],[`−${j}`,`2 − ${j}3`])} ${mx([I1],[I2])} = ${mx(['20∠0°'],['0'])}`,`calculator: ${I1} = 8.06∠−29.7° A`,`calculator: ${I2} = 2.24∠116.6° A`,`${VO} = 10${I2} = 22.4∠116.6° V`]}];
const ans=q=>{const s1=sol(q),F=FLOW(s1.v1,s1.v2,q);return{...s1,i1:F.i1,i2:F.i2}};
const pb=(id,nm)=>`${box(id+'m','magnitude of '+nm,W_MAG)} ∠ ${box(id+'d','phase of '+nm+' in degrees',W_PHASE)}°`;
mk($('qs'),TQ.map((q,k0)=>`<div class="q" id="q${k0}"><p class="ask">${q.t}</p><div class="pg"></div><div class="m in mt">${q.mt(e0=>box('i'+k0+'pq'[e0],'matrix entry '+(k0?['row 1, column 1','row 2, column 2']:['row B, column B','row C, column C'])[e0],3.6))}</div><div class="m in ans"><span>${q.nm[0]} = ${pb('i'+k0+'a',k0?'I 1':'V B')} ${q.un}</span><span>${q.nm[1]} = ${pb('i'+k0+'b',k0?'I 2':'V C')} ${q.un}</span><span>${VO} = ${pb('i'+k0+'o','V o')} V</span></div><div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));$('qs').querySelectorAll('input[data-w]').forEach(e0=>e0.style.width=e0.dataset.w+'em');
const ok=[0,0],hn=[0,0];
function small(k0,W,H,th){const q=TQ[k0],Q=kit(W,H,th,Math.max(12,Math.min(17,W/34))),mw=k0===1;return Q.w(circ(Q,{x:0,y:0,w:W-2,h:H-2},{...Z,zs:1,zl:1,zc:1,vo:1,...(mw?{m1:1,m2:1}:{nr:1,n0:1,n1:1,n2:1})},[`${q.z1[0]} Ω`,`j${q.zl[1]} Ω`,`−j${-q.zc[1]} Ω`,`${q.z2[0]} Ω`,`${q.vs[0]}∠0° V`]))}
const pics=()=>TQ.forEach((q,k0)=>{const e0=$('q'+k0).querySelector('.pg');if(e0.clientWidth)mk(e0,small(k0,e0.clientWidth,e0.clientHeight,theme()))});
const same=(a,b0,t=.06)=>Math.hypot(a[0]-b0[0],a[1]-b0[1])<t;
/* a phasor typed as magnitude and phase: '' right, or what is wrong */
const judge=(id,z,nm)=>{const m=num($(id+'m').value),d0=num($(id+'d').value);if(m===null||d0===null)return`Now write ${nm} as a magnitude and a phase.`;if(Math.abs(m-mag(z))>.06)return`Look at the magnitude of ${nm} again.`;const w=((d0-deg(z))%360+540)%360-180;return Math.abs(w)>.6?(Math.abs(Math.abs(w)-180)<1?`The magnitude of ${nm} is right, but the phase points the opposite way.`:`The magnitude of ${nm} is right, but the phase is not. Is your calculator in degrees?`):''};
TQ.forEach((q,k0)=>{const R0=$('q'+k0),fb=R0.querySelector('.fb'),tell=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)};R0.querySelectorAll('input').forEach(e0=>{e0.addEventListener('input',()=>{tell('');save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const D9=e0.target.dataset||{};if(!D9.a)return;
  if(D9.a==='h'){tell('Hint: '+q.h[Math.min(hn[k0]++,1)]);return}
  if(D9.a==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));return}
  for(const e1 of[0,1]){const v0=rd($('i'+k0+'pq'[e1]).value);if(!v0){tell('Fill in the two empty places of the matrix first, like 3 − j2.','no');return}if(!same(v0,q.mb[e1])){tell(`Look at the ${e1?'second':'first'} empty place: ${q.mw[e1]}`,'no');return}}
  const T0=ans(q);for(const [id,z,nm] of[['a',T0[q.k[0]],q.nm[0]],['b',T0[q.k[1]],q.nm[1]],['o',T0.v2,VO]]){const w=judge('i'+k0+id,z,nm);if(w){tell((id==='a'?'The matrix is right. ':'')+w,'no');return}}
  tell(k0?'Yes. The output is ahead of the source by 116.6°.':'Yes. The output is a quarter turn ahead of the source.','ok');ok[k0]=1}});
/* ---- keep the work in this browser ---- */
/* changed from the page: the key names this lecture (the page used ac4) */
const WORK_KEY='ece2003-c18b-work';
let ready=false;function save(){if(!ready)return;try{localStorage.setItem(WORK_KEY,JSON.stringify({s:st,i:[...document.querySelectorAll('#qs input')].map(e0=>e0.value)}))}catch(_){}}
try{const v0=JSON.parse(localStorage.getItem(WORK_KEY)||'null');if(v0){for(const k0 in LIM){const w=+(v0.s||{})[k0];if(isFinite(w)&&w)st[k0]=clip(w,...LIM[k0])}document.querySelectorAll('#qs input').forEach((e0,k0)=>e0.value=(v0.i||[])[k0]||'')}}catch(_){}ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e0=>e0.value='');TQ.forEach((q,k0)=>{ok[k0]=hn[k0]=0;const R0=$('q'+k0);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});save()};
const all=()=>{drawMove();drawAim();pics()};document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','move','aim','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();
}
// ── END THE PAGE ─────────────────────────────────────────────────────────────────────────────────
