// ── THE PAGE ─────────────────────────────────────────────────────────────────────────────────────
/* Doug's page "Choosing the easier way: circuits in the s-domain" (artifact version 1798642299-e00e, 31 Dec 2026), its script as
   played, in one block: the Lecture (110 sentences in nine parts, played in six sittings), Count, Sources, Slide k and Your turn.
   Changed from the page only where marked "changed from the page" and in these places: mk() in place of the browser's markup parser,
   recorded clips (sayClip/hushClip) in place of the browser's voice, the theme kept (keepTheme), the off-screen sentence counter (#lpos)
   for screen readers and lecture_check, the answer-box widths set from data-w, the storage key, no test handles (the page's TT object
   and the utterance it set on window), and u(t) on the final time-domain answers (Doug's ruling of 30 Dec 2026: "in circuits we work
   with one-sided functions"): v_o of the second circuit and of the dependent source, the Slide k answer and the solution of Your turn 2,
   on screen, and two captions that say "The whole answer is times u of t". */
{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces: voltages blue, currents red, impedances in the text color ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`,dn=h=>`<sub>${h}</sub>`;
const sp=c=>h=>`<span class="${c}">${h}</span>`,b=sp('b'),r=sp('r'),g=sp('gr');
const mx=(...R)=>`<span class="mx${R.length>2?' m3':''}">${R.map(w=>`<span>${w.map(q=>`<b>${q}</b>`).join('')}</span>`).join('')}</span>`;
/* the bracket of a node line: everything that multiplies one voltage */
const bk=h=>`<span class="bb">[</span>${h}<span class="bb">]</span>`;
const z=i('s'),z2=z+up('2'),t_=i('t'),k_=i('k'),Vn=(l,q)=>b(i(l)+dn(q)),In=q=>r(i('I')+dn(q)),VA=Vn('V','A'),VB=Vn('V','B'),VC=Vn('V','C'),VO=Vn('V','o'),vo=Vn('v','o'),I1=In('1'),I2=In('2'),IO=In('o'),I=r(i('I'));
/* captions use {names}; the voice reads them as words */
const TOK={VA:[VA,'vee Ay'],VB:[VB,'vee B'],VC:[VC,'vee C'],VO:[VO,'vee oh'],I1:[I1,'eye one'],I2:[I2,'eye two'],IO:[IO,'eye oh'],I:[I,'eye'],s:[z,'ess'],ss:[z2,'ess squared'],t:[t_,'tee'],k:[k_,'kay'],e:[i('e'),'ee'],u:[`${i('u')}(${t_})`,'you of tee'],A:['A','Ay'],B:['B','B'],Cn:['C','C']};
/* spoken only: the spellings that the recorded lectures use, so the voice says these words right */
const spell=t=>[['phasor','fayzer'],['cosine','cosign'],['sine','sign'],['theta','thayta'],['voltage','voltidge'],['mho','moh']].reduce((u,[a,b0])=>u.replace(new RegExp('\\b'+a+'(s?)\\b','gi'),(m,q)=>(m[0]===m[0].toUpperCase()?b0[0].toUpperCase()+b0.slice(1):b0)+q),t);
const cap=t=>t.replace(/\{(\w+)\}/g,(m,q)=>TOK[q][0]),say=t=>t.replace(/(\d)\{/g,'$1 {').replace(/\{(\w+)\}/g,(m,q)=>TOK[q][1]).replace(/\b0\b/g,'zero').replace(/s-domain/g,'ess domain').replace(/over ess plus (\d)/g,'over, ess plus $1,').replace(/ +/g,' ').replace(/,([.,:?])/g,'$1').replace(/ ([.,:?])/g,'$1').replace(/:/g,'.').replace(/’/g,"'").replace(/\. ([a-z])/g,(m,c)=>'. '+c.toUpperCase());
/* the equations that come back */
const s1=z+' + 1',S1=fr('4',z+' + 2'),S3=fr('2',s1),D1=`20${z2} + 6${z} + 15`,D2=`40${z2} + 12${z} + 30`,yC=fr(z,'3'),yR=fr('1','10'),yL=fr('1','4'+z),b31=bk(`${yC} + ${yR} + ${yL}`),
L31=`${VB}${b31} − ${VA}${bk(yC)} − ${VC}${bk(yL)} = 0`,F2=`−20${z2+VA} + (${D1})${VB} − 15${VC} = 0`,G2=`(${D1})${VB} = 20${z2+VA} + 15${VC}`,A1=`${IO} = ${fr(z,D1)} [${fr('8'+z+' + 20',z+' + 2')} + ${fr('10',s1)}]`,X31=`${mx(['1','0','0'],[`−20${z2}`,D1,'−15'],['0','0','1'])} ${mx([VA],[VB],[VC])} = ${mx([`4/(${z} + 2)`],['0'],[`−2/(${s1})`])}`;
const yX=fr('1',s1),b32=bk(`1 + ${z} + ${yX}`),L32=`${VA}${b32} − ${VC}${bk(yX)} = 2`,Q32=`(${s1})${up('2')} + 1`,P32=`${VA}[${Q32}] − ${VC} = 2(${s1})`,X32=`${mx([Q32,'−1'],['0','1'])} ${mx([VA],[VC])} = ${mx([`2(${s1})`],['−1'])}`;
const bD=bk(`1 + ${fr(z,'2')} + 1`),LD=`${VB}${bD} − ${VA}${bk('1')} = 2${I}`,XD=`${mx(['1','0'],['−6',z+' + 8'])} ${mx([VA],[VB])} = ${mx([`12/${z}`],['0'])}`;
const MA=`${I1}(${fr('3',z)} + 10) − ${I2}(10) − ${S1} = 0`,MB=`${I2}(10 + 4${z}) − ${I1}(10) − ${S3} = 0`,inv31=mx([`4${z} + 10`,`10${z}`],['10',`10${z} + 3`]);
/* ---------- the lines that stay beside the picture. [part, id, line, step] ---------- */
const D=[
[1,'a0',`nodes: ${VA}, ${VB}, ${VC}`,1],[1,'ag','ground: 0 V',2],[1,'a1',`${VA} = ${S1}&ensp; ${VC} = −${S3}`,3],[1,'a3',`${VB}${b31}<br>&ensp;− ${VA}${bk(yC)} − ${VC}${bk(yL)} = 0`,3],[1,'a4',F2,4],[1,'a5',G2,5],
[2,'b0',`${VB} = ${fr(`20${z2+VA} + 15${VC}`,D1)}`,6],[2,'b1',`${VA} − ${VB} = ${fr(`(6${z} + 15)${VA} − 15${VC}`,D1)}`,6],[2,'b2',`${IO} = ${fr(`${z}[(2${z} + 5)${VA} − 5${VC}]`,D1)}`,6],[2,'b3',A1,6],
[3,'c0',`nodes: ${VA}, ${VB}, ${VC}`,1],[3,'cg','ground: 0 V',2],[3,'c1',`${z} + 1 is one branch: no ${VB}`,2],[3,'c2',`${VC} = −1`,3],[3,'c3',L32,3],[3,'c4',P32,4],[3,'c5',X32,5],
[4,'d5',`[${Q32}]${VA} = 2${z} + 1`,6],[4,'d0',`${VA} = ${fr('2'+z+' + 1',Q32)}`,6],[4,'d1',`${VO} = ${VA}`,6],[4,'d2',`${vo} = ${i('e')}${up('−'+t_)}(2 cos ${t_} − sin ${t_}) ${i('u')}(${t_}) V`,6],
[5,'e0',`mesh currents: ${I1}, ${I2}`,1],[5,'e1',MA,2],[5,'e2',MB,2],
[7,'g0',`nodes: ${VA}, ${VB}`,1],[7,'gg','ground: 0 V',2],[7,'g1',`${VA} = ${fr('12',z)}`,3],[7,'g3',LD,3],[7,'g2',`${I} = ${VA} − ${VB}`,3],[7,'g4',`−6${VA} + (${z} + 8)${VB} = 0`,4],[7,'g5',`${VB} = ${fr('72',`${z}(${z} + 8)`)}`,6],[7,'g6',`${VO} = ${VB} = ${fr('9',z)} − ${fr('9',z+' + 8')}`,6],[7,'g7',`${vo} = (9 − 9${i('e')}${up('−8'+t_)}) ${i('u')}(${t_}) V`,6]];

/* ---------- the script: one entry = one spoken sentence, one step, one picture ---------- */
/* co, ck circuit; nr ground; n1..n3 nodes; a1 output or control current; m1 m2 mesh loops; hl lit part, hb lit parts as bits (1 a, 2 c, 4 r, 8 l, 16 b, 32 x, 64 v, 128 d); mg merged branch; vo output; pl, kd right-hand picture (1 count, 2 curve cv drawn to ct, 3 to 7 a line built from tiles: g1 g2 g3 own terms, e1 e2 neighbors or source, en its right side); mo matrix, rs row times s, d1 d2 dt determinant, sw swap, bs new source; sm, sr table */
const Z={co:1,ck:1,nr:0,n1:0,n2:0,n3:0,a1:0,m1:0,m2:0,hl:0,hb:0,mg:0,vo:0,pl:0,kd:1,b1:0,b2:0,kn:0,g1:0,g2:0,g3:0,e1:0,e2:0,en:0,cv:1,ct:0,rf:1,mo:0,rs:0,d1:0,d2:0,dt:0,sw:0,sg:0,bs:0,sm:0,sr:0};
const N1={nr:1,n1:1,n2:1,n3:1},T1={...N1,pl:1,kd:3},T1a={...T1,g1:1,g2:1,g3:1},T1b={...T1a,e1:1,e2:1,en:1},B2={ck:2,vo:1},BN={...B2,nr:1,n1:1,n3:1,mg:1},T2={...BN,pl:1,kd:4},T2a={...T2,g1:1,g2:1,g3:1},T2b={...T2a,e1:1,en:1},K={ck:3,vo:1,nr:1,n1:1,n2:1},KI={...K,a1:1},T3={...KI,pl:1,kd:5},T3a={...T3,g1:1,g2:1,g3:1},T3b={...T3a,e1:1,en:1},MM={m1:1,m2:1},TA={...MM,m2:.35,pl:1,kd:6},TB={...MM,m1:.35,pl:1,kd:7},M={co:0,mo:1},M1={...M,rs:1},M3={...M1,d1:1,d2:1,dt:1};
const PARTS=['Count','The equation','The current','One branch','Back to time','Easy inverse','New sources','Dependent source','Which way?'],SIT=[[0,0,'Count'],[1,2,'One equation'],[3,4,'One branch'],[5,6,'Two unknowns'],[7,7,'Dependent source'],[8,8,'Choose']],HEAD={1:'One node equation',2:'From node B to the current',3:'One branch',4:'Solve, and back to time',5:'Mesh current',7:'Dependent source'},RED=(pt,w)=>w===(pt===5?2:3);
const n=(k0,h=0)=>({n:k0,h}),nq=(k0,h=0)=>({n:k0,h,q:1});
const s=(pt,c0,eq,lit,ln,pic,an,fr0,ex)=>[pt,cap(c0),(ex&&ex.n&&!ex.q?'Step '+ex.n+'. ':'')+spell((ex&&ex.v)||say(c0)),eq,lit,ln,pic,an||null,fr0||null,ex||{}];
const S=[
s(0,'With mesh current you can solve these circuits with a two by two matrix. Often one equation is enough.',[p('a','','two equations → one')],'a','',{}),
s(0,'The trick is to count the unknowns before you write anything.',[p('a','','count first')],'a','',{},null,null,{h:300}),
s(0,'Here is a circuit that is already in the s-domain. The left source is 4 over the bracket {s} plus 2.',[p('a','b',S1)],'a','',{hl:1}),
s(0,'The right source is 2 over the bracket {s} plus 1. Look at its signs: the minus is on top.',[p('a','b',S3)],'a','',{hl:5},null,null,{h:400}),
s(0,'With mesh current there are two windows. That means two unknown currents, and two equations.',[p('a','',I1),p('b','',I2)],'a b','',{m1:1,m2:1,pl:1,kd:1,b1:1},{m1:[2000,700],m2:[2600,700],b1:[3600,800]}),
s(0,'Now count node voltages. There are three: {VA} at the left source, {VB} in the middle, and {VC} at the right source.',[p('a','',VA),p('b','',VB),p('c','',VC)],'a b c','',{...N1,pl:1,kd:1,b1:1,b2:1},{nr:[1200,700],n1:[3400,700],n2:[5200,700],n3:[7000,700],b2:[1200,800]}),
s(0,'Three sounds worse than two. But a source sets {VA}, and a source sets {VC}. You know them before you start.',[`${VA} = `+p('a','',S1),`${VC} = −`+p('b','',S3)],'a b','',{...N1,pl:1,kd:1,b1:1,b2:1,kn:1},{kn:[3600,3000]},null,{h:500}),
s(0,'Only {VB} is unknown. So node voltage leaves one equation to solve, and mesh current leaves two.',[p('a','',`only ${VB}`)],'a','',{...N1,pl:1,kd:1,b1:1,b2:1,kn:1},null,null,{h:600}),
s(0,'Every node still has its equation. The sources just give you two of the three.',[p('a','','3 nodes − 2 known = 1')],'a','',{...N1,pl:1,kd:1,b1:1,b2:1,kn:1},null,null,{h:900}),

s(1,'Solve it that way. We want {IO}, the current that comes out of the left source.',[`${IO} = `+p('a','','?')],'a','',{a1:1},{a1:[2600,700]}),
s(1,'Identify the nodes, from left to right: {A}, {B} and {Cn}.',[p('a','',VA),p('b','',VB),p('c','',VC)],'a b c','a0',{a1:1,n1:1,n2:1,n3:1},{n1:[3300,500],n2:[3900,500],n3:[4600,500]},null,n(1)),
s(1,'Locate the ground node: the bottom wire. It is 0 volts.',[p('a','gr','ground: 0 V')],'a','ag',{...N1,a1:1},{nr:[1900,800]},null,n(2)),
s(1,'Write the node voltage equations. Node {A}: the source has its plus on top, so {VA} is 4 over the bracket {s} plus 2.',[`${VA} = `+p('a','',S1)],'a','a1',{...N1,n2:.3,n3:.3,hl:1},null,null,n(3,300)),
s(1,'Node {Cn}: this source has its minus on top, so {VC} is negative 2 over the bracket {s} plus 1.',[`${VC} = `+p('a','',`−${S3}`)],'a','a1',{...N1,n1:.3,n2:.3,hl:5},null,null,nq(3,300)),
s(1,'Node {B} is not connected to a voltage source, so it gets its own line. Three parts touch it.',[p('a','','3/'+z),p('b','','10'),p('c','','4'+z)],'a b c','',{...T1,n1:.35,n3:.35,hb:14},null,null,nq(3,300)),
s(1,'Start with {VB}, times the sum of 1 over each impedance. The capacitor is 3 over {s}, so 1 over it is {s} over 3.',[`${fr('1','3/'+z)} = `+p('a','',yC)],'a','',{...T1,g1:1,n1:.35,n3:.35,hb:2},{g1:[6400,1100]},{g1:0},nq(3,400)),
s(1,'For the resistor, 1 over 10. For the inductor, 1 over 4{s}.',[p('a','',VB+b31)],'a','',{...T1a,n1:.35,n3:.35,hb:12},{g2:[1500,1100],g3:[3700,1100]},{g2:0,g3:0},nq(3,400)),
s(1,'Then subtract the neighbors. The capacitor leads to node {A}: subtract {VA} times {s} over 3.',[`${VB}${b31} `+p('a','',`− ${VA}${bk(yC)}`)],'a','',{...T1a,e1:1,n3:.35,hb:2},{e1:[4400,1200]},{e1:0},nq(3,400)),
s(1,'The inductor leads to node {Cn}: subtract {VC} times 1 over 4{s}.',[`${VB}${b31} − ${VA}${bk(yC)} `+p('a','',`− ${VC}${bk(yL)}`)],'a','',{...T1a,e1:1,e2:1,n1:.35,hb:8},{e2:[2600,1200]},{e2:0},nq(3,400)),
s(1,'The resistor leads to ground, and no current source feeds this node. So the line equals 0.',[p('a','',L31)],'a','a3',{...T1b,hb:4},{en:[4000,700]},{en:0},nq(3,900)),
s(1,'Simplify. 3, 10 and 4{s} all go into 60{s}, so multiply every term by 60{s}.',[p('a','','× 60'+z)],'a','a3',{...T1b},null,null,n(4)),
s(1,'60{s} times {s} over 3 is 20{ss}.',[`60${z} · ${yC} = `+p('a','','20'+z2)],'a','a3',{...T1b,hl:2},null,null,nq(4)),
s(1,'60{s} over 10 is 6{s}.',[`${fr('60'+z,'10')} = `+p('a','','6'+z)],'a','a3',{...T1b,hl:3},null,null,nq(4)),
s(1,'60{s} over 4{s} is 15.',[`${fr('60'+z,'4'+z)} = `+p('a','','15')],'a','a3',{...T1b,hl:4},null,null,nq(4)),
s(1,'So the bracket of {VB} is 20{ss}, plus 6{s}, plus 15. {VA} has negative 20{ss}, and {VC} has negative 15.',[p('a','',F2)],'a','a4',{...T1b},null,null,nq(4,900)),
s(1,'In matrix format, the first row and the last row are the sources. They are solved already. Only the middle row is left.',[p('a','',X31)],'a','a4',{...N1},null,null,n(5,700)),
s(1,'So move the two known voltages to the right side of that row.',[p('a','',G2)],'a','a5',{...N1},null,null,nq(5,500)),
s(1,'What multiplies {VB} is only the circuit. The sources are only on the right side.',[p('a','',`(${D1})${VB}`)+' = '+p('b','',`20${z2+VA} + 15${VC}`)],'a b','a5',{...N1},null,null,nq(5,900)),

s(2,'Solve. Divide by the bracket, and {VB} is done. What is left is only algebra, to get to the current.',[`${VB} = `+p('a','',fr(`20${z2+VA} + 15${VC}`,D1))],'a','b0',{...N1},null,null,n(6,500)),
s(2,'Now what was asked. {IO} goes from {A} to {B} through the capacitor. So it is {VA} minus {VB}, divided by 3 over {s}. That is the same as times {s} over 3.',[p('a','',`${IO} = ${yC}(${VA} − ${VB})`)],'a','b0',{...N1,a1:1,hl:2},null,null,nq(6,300)),
s(2,'Do {VA} minus {VB} first. {VA} needs the same bottom, so multiply and divide it by the bracket.',[`${VA} = `+p('a','',fr(`(${D1})${VA}`,D1))],'a','b0',{...N1,a1:1,hl:2},null,null,nq(6,400)),
s(2,'Now subtract the two tops.',[`${VA} − ${VB} = `+p('a','',fr(`(${D1})${VA} − 20${z2+VA} − 15${VC}`,D1))],'a','b0',{...N1,a1:1,hl:2},null,null,nq(6,700)),
s(2,'20{ss} {VA} cancels. {VA} keeps 6{s} plus 15.',[`${VA} − ${VB} = `+p('a','',fr(`(6${z} + 15)${VA} − 15${VC}`,D1))],'a','b1',{...N1,a1:1,hl:2},null,null,nq(6,500)),
s(2,'Multiply by {s} over 3. The {s} stays in front, and 6, 15 and 15 all divide by 3.',[`${IO} = `+p('a','',fr(`${z}[(2${z} + 5)${VA} − 5${VC}]`,D1))],'a','b2',{...N1,a1:1,hl:2},null,null,nq(6,500)),
s(2,'Only now put in the sources. The bracket 2{s} plus 5, times 4, is 8{s} plus 20. It stays over {s} plus 2.',[`(2${z} + 5)${VA} = `+p('a','',fr('8'+z+' + 20',z+' + 2'))],'a','b2',{...N1,a1:1,hl:1},null,null,nq(6)),
s(2,'Negative 5 times {VC}: two minus signs make a plus, so that is 10 over {s} plus 1.',[`−5${VC} = `+p('a','',fr('10',s1))],'a','b2',{...N1,a1:1,hl:5},null,null,nq(6)),
s(2,'That is the whole answer in the s-domain. We solved one equation, and we needed no inverse.',[p('a','',A1)],'a','b3',{...N1,a1:1},null,null,nq(6,700)),
s(2,'Back in time, it draws the red curve. The yellow one is the answer from mesh current, which we work out later. They are the same.',[p('a','','one equation')+' = '+p('b','','the inverse')],'a b','b3',{...N1,a1:1,pl:1,kd:2,cv:1,ct:1},{ct:[2600,5200,1]},{ct:0},nq(6,1500)),

s(3,'The second circuit is in the s-domain too. The current source is 2: 1 from an impulse, and 1 from the starting charge of the capacitor.',['1 + 1 = '+p('a','r','2')],'a','',{ck:2,hl:1}),
s(3,'The inductor had a starting current. That is the small source in series with it: 1, with its minus on top.',[p('a','b','1')],'a','',{ck:2,hl:7},null,null,{h:300}),
s(3,'We want {VO}, the voltage across the capacitor.',[`${VO} = `+p('a','','?')],'a','',{...B2},{vo:[900,800]}),
s(3,'Identify the nodes. {A} is the top wire, {B} is between the resistor and the inductor, and {Cn} is on top of the small source.',[p('a','',VA),p('b','',VB),p('c','',VC)],'a b c','c0',{...B2,n1:1,n2:1,n3:1},{n1:[2900,600],n2:[4700,600],n3:[8000,600]},null,n(1,300)),
s(3,'Locate the ground node: the bottom wire again.',[p('a','gr','ground: 0 V')],'a','cg',{...B2,...N1},{nr:[1900,700]},null,n(2)),
s(3,'The small source sets {VC}. That leaves two unknowns, {VA} and {VB}.',[p('a','',VA),p('b','',VB)],'a b','c0',{...B2,...N1,n3:.4},null,null,nq(2)),
s(3,'But the same current goes through the right resistor and the inductor. They are in series, so add 1 ohm and {s}: that is {s} plus 1.',[p('a','',s1)],'a','c1',{...BN},{mg:[4800,1200],n2:[6200,900]},null,nq(2,500)),
s(3,'Now they are one branch. Node {B} is inside it, and we do not need its voltage. One unknown is left.',[p('a','',`only ${VA}`)],'a','c1',{...BN},null,null,nq(2,600)),
s(3,'Write the equations. Node {Cn}: the source has its minus on top, so {VC} is negative 1.',[p('a','',`${VC} = −1`)],'a','c2',{...BN,n1:.35,hl:7},null,null,n(3)),
s(3,'Node {A}. Three branches touch it: the left resistor of 1 ohm, the capacitor of 1 over {s}, and the new branch.',[p('a','','1'),p('b','','1/'+z),p('c','',s1)],'a b c','',{...T2,n3:.35,hb:6},null,null,nq(3)),
s(3,'So {VA} is multiplied by the sum of 1 over each one. That is 1, plus {s}, plus 1 over the branch.',[p('a','',VA+b32)],'a','',{...T2a,n3:.35,hb:6},{g1:[5000,1100],g2:[5900,1100],g3:[7000,1100]},{g1:0,g2:0,g3:0},nq(3,500)),
s(3,'The branch leads to node {Cn}. So subtract {VC} times 1 over the branch.',[`${VA}${b32} `+p('a','',`− ${VC}${bk(yX)}`)],'a','',{...T2a,e1:1},{e1:[2700,1200]},{e1:0},nq(3,500)),
s(3,'This time a current source sends 2 into the node. So the right side is 2, not 0.',[p('a','',L32)],'a','c3',{...T2b,hl:1},{en:[3000,900]},{en:0},nq(3,900)),
s(3,'Simplify. Clear the fraction: multiply every term by the branch, {s} plus 1.',[p('a','',`${VA}[(${s1}) + ${z}(${s1}) + 1] − ${VC} = 2(${s1})`)],'a','c3',{...T2b},null,null,n(4,700)),
s(3,'The first two terms of the bracket have {s} plus 1 in common. Together they are the square of {s} plus 1.',[`(1 + ${z})(${s1}) = `+p('a','',`(${s1})${up('2')}`)],'a','c3',{...T2b},null,null,nq(4,500)),
s(3,'So this is the line of node {A}, with no fractions.',[p('a','',P32)],'a','c4',{...T2b},null,null,nq(4,500)),
s(3,'In matrix format, the second row is the source, and it is solved already.',[p('a','',X32)],'a','c5',{...BN},null,null,n(5,1200)),

s(4,'Solve. Put in {VC}: minus negative 1 is plus 1.',[p('a','',`[${Q32}]${VA} + 1 = 2(${s1})`)],'a','',{...BN},null,null,n(6,400)),
s(4,'Move that 1 to the right side. 2{s} plus 2, minus 1, is 2{s} plus 1.',[`[${Q32}]${VA} = `+p('a','','2'+z+' + 1')],'a','d5',{...BN},null,null,nq(6,400)),
s(4,'Divide, and {VA} is done.',[`${VA} = `+p('a','',fr('2'+z+' + 1',Q32))],'a','d0',{...BN},null,null,nq(6,300)),
s(4,'Now what was asked. {VO} is from node {A} down to ground, so it is {VA}.',[p('a','',`${VO} = ${VA}`)],'a','d1',{...BN,hl:2},null,null,nq(6)),
s(4,'The square on the bottom is complete already. So write the top with {s} plus 1 as well: 2 times the bracket {s} plus 1, minus 1.',[`2${z} + 1 = `+p('a','',`2(${s1}) − 1`)],'a','d1',{...BN},null,null,nq(6,400)),
s(4,'Split it into two fractions.',[`${VO} = `+p('a','',`2${fr(s1,Q32)} − ${fr('1',Q32)}`)],'a','d1',{...BN},null,null,nq(6,700)),
s(4,'The first one is a cosine and the second one is a sine. The {s} plus 1 gives both of them {e} to the minus {t}. The whole answer is times {u}.',[`${vo} = `+p('a','',`${i('e')}${up('−'+t_)}(2 cos ${t_} − sin ${t_}) ${i('u')}(${t_}) V`)],'a','d2',{...BN},null,null,nq(6,700)),
s(4,'It starts at 2 volts, dips below 0, and dies out.',[`${vo}(0${up('+')}) = `+p('a','','2 V')],'a','d2',{...BN,pl:1,kd:2,cv:2,ct:1},{ct:[300,4200,1]},{ct:0},nq(6,1500)),

s(5,'Sometimes two unknowns are left, whatever you do. Then you need a two by two inverse. Here is an easy way to get it.',[p('a','','two unknowns')],'a','',{}),
s(5,'We use the first circuit, because we know its answer. Its mesh currents are {I1} on the left and {I2} on the right, both clockwise.',[p('a','',I1),p('b','',I2)],'a b','e0',{...MM},{m1:[4300,700],m2:[6000,700]},null,n(1)),
s(5,'Mesh 1: {I1} times the sum of its impedances, minus {I2} times the shared 10, minus the source, equals 0.',[p('a','',MA)],'a','e1',{...TA,g1:1,g2:1,e1:1,e2:1,en:1},{g1:[1700,900],g2:[2500,900],e1:[4600,900],e2:[6800,900],en:[8000,600]},{g1:0,g2:0,e1:0,e2:0,en:0},n(2,700)),
s(5,'Mesh 2 the same way: {I2} times the sum of 10 and 4{s}, minus {I1} times the shared 10, minus its source, equals 0.',[p('a','',MB)],'a','e2',{...TB,g1:1,g2:1,e1:1,e2:1,en:1},{g1:[1700,900],g2:[2600,900],e1:[4300,900],e2:[6500,900],en:[7400,600]},{g1:0,g2:0,e1:0,e2:0,en:0},nq(2,700)),
s(5,'Both sources are minus, because each mesh current leaves its source at the plus side. On the right, the plus is at the bottom.',[p('a','','leaves + : subtract')],'a','e1 e2',{...MM,hb:17},null,null,nq(2,500)),
s(5,'Move the sources to the right side, and write the matrix.',[`${mx([`3/${z} + 10`,'−10'],['−10',`4${z} + 10`])} ${mx([I1],[I2])} = `+p('a','',mx([`4/(${z} + 2)`],[`2/(${s1})`]))],'a','',{...M},null,null,n(3,500)),
s(5,'Clear the fractions first. The matrix has only one, 3 over {s}. So multiply the whole first row by {s}.',[`${z}(${fr('3',z)} + 10) = `+p('a','',`10${z} + 3`)],'a','',{...M1},{rs:[6200,900]},null,nq(3,500)),
s(5,'Multiply negative 10 by {s} too, and the source beside it.',[`${z}(−10) = `+p('a','',`−10${z}`),`${z} · ${S1} = `+p('b','',fr('4'+z,z+' + 2'))],'a b','',{...M1},null,null,nq(3,500)),
s(5,'Now the determinant. Main diagonal: 10{s} plus 3, times 4{s} plus 10.',[p('a','',`(10${z} + 3)(4${z} + 10)`)],'a','',{...M1,d1:1},{d1:[1900,900]},null,n(4)),
s(5,'That is 40{ss}, plus 100{s}, plus 12{s}, plus 30.',[p('a','',`40${z2} + 100${z} + 12${z} + 30`)],'a','',{...M1,d1:1},null,null,nq(4,500)),
s(5,'Other diagonal: negative 10{s} times negative 10 is 100{s}.',[`(−10${z})(−10) = `+p('a','','100'+z)],'a','',{...M1,d1:1,d2:1},{d2:[700,900]},null,nq(4)),
s(5,'Subtract. The 100{s} cancels, and the determinant is 40{ss}, plus 12{s}, plus 30.',[p('a','',D2)],'a','',{...M3},{dt:[2600,800]},null,nq(4,500)),
s(5,'For the inverse, swap the main diagonal.',[`4${z} + 10`,p('a','',' ⇄ '),`10${z} + 3`],'a','',{...M3,sw:1},{sw:[1100,1900]},{sw:0},nq(4)),
s(5,'Change the sign of the other two. Then divide by the determinant.',[`${fr('1',D2)} `+p('a','',inv31)],'a','',{...M3,sw:1,sg:1},{sg:[1500,700]},null,nq(4,700)),
s(5,'{I1} is the top row times the sources: the bracket 4{s} plus 10 times the first one, plus 10{s} times the second one.',[`${I1} = ${fr('1',D2)} `+p('a','',`[(4${z} + 10)${fr('4'+z,z+' + 2')} + 10${z} · ${S3}]`)],'a','',{...M3,sw:1,sg:1},null,null,n(5,900)),
s(5,'Take 2{s} out of the top. Then the 2 cancels, because every number in the determinant divides by 2.',[`${I1} = ${fr('2'+z,`2(${D1})`)} `+p('a','',`[${fr(`8${z} + 20`,z+' + 2')} + ${fr('10',s1)}]`)],'a','',{...M3,sw:1,sg:1},null,null,nq(5,900)),
s(5,'{I1} is the current out of the left source, so it is {IO}. It is the same answer that one node equation gave.',[p('a','',A1)],'a','',{...M3,sw:1,sg:1},null,null,nq(5,1100)),

s(6,'The inverse holds only the circuit. The sources are not in it, so you can reuse it when the sources change.',[p('a','',`${fr('1',D2)} ${inv31}`)],'a','',{...M3,sw:1,sg:1}),
s(6,'Make the left source a step of 4 volts, which is 4 over {s}, and switch the right one off.',[p('a','b',fr('4',z)),p('b','b','0')],'a b','',{...M3,sw:1,sg:1,bs:1},{bs:[4600,900]},null,{h:400}),
s(6,'The first row was multiplied by {s}, so its source is {s} times 4 over {s}, which is 4.',[`${z} · ${fr('4',z)} = `+p('a','','4')],'a','',{...M3,sw:1,sg:1,bs:1}),
s(6,'The inverse does not change. One multiplication gives the new current.',[`${I1} = `+p('a','',fr(`4(4${z} + 10)`,D2))],'a','',{...M3,sw:1,sg:1,bs:1,pl:1,kd:2,cv:3,ct:1},{ct:[2400,4600,1]},{ct:0},{h:700}),
s(6,'The node answer can do this too. Keep it in letters, and put the new {VA} and {VC} in at the end.',[p('a','',`${IO} = ${fr(`${z}[(2${z} + 5)${VA} − 5${VC}]`,D1)}`)],'a','',{...M3,sw:1,sg:1,bs:1,pl:1,kd:2,cv:3,ct:1},null,null,{h:1300}),

s(7,'Last, a dependent source. It sends 2 times {I} into the top wire, and {I} is the current that comes from the left source.',[p('a','r','2'+I)],'a','',{ck:3,a1:1,hl:8},{a1:[5000,700]}),
s(7,'Identify the nodes: {A} at the source, and {B}, which is the rest of the top wire. The source sets {VA}, so one unknown is left.',[p('a','',VA),p('b','',VB)],'a b','g0',{ck:3,a1:1,n1:1,n2:1},{n1:[2500,600],n2:[4200,600]},null,n(1)),
s(7,'The bottom wire is ground. The output {VO} is across the last resistor.',[p('a','gr','ground: 0 V'),p('b','',VO)],'a b','gg',{...KI},{nr:[800,600],vo:[3300,700]},{vo:0},n(2)),
s(7,'Node {A}: the source is a step of 12 volts, so {VA} is 12 over {s}.',[p('a','',`${VA} = ${fr('12',z)}`)],'a','g1',{...KI,hl:1},null,null,n(3)),
s(7,'Node {B}: two resistors of 1 ohm and the capacitor, 2 over {s}, touch it. So {VB} is multiplied by the sum of 1, {s} over 2, and 1.',[p('a','',VB+bD)],'a','',{...T3a,n1:.35,hb:38},{g1:[6400,1000],g2:[7300,1000],g3:[8500,1000]},{g1:0,g2:0,g3:0},nq(3,400)),
s(7,'The first resistor leads to node {A}, so subtract {VA} times 1.',[`${VB}${bD} `+p('a','',`− ${VA}${bk('1')}`)],'a','',{...T3a,e1:1,hb:32},{e1:[3000,1200]},{e1:0},nq(3,400)),
s(7,'The dependent source sends 2{I} into the node, so 2{I} stands on the right side.',[p('a','',LD)],'a','g3',{...T3b,hl:8},{en:[3000,900]},{en:0},nq(3,700)),
s(7,'A dependent source needs one more line. Say what controls it, in node voltages: {I} is {VA} minus {VB}, over 1.',[p('a','',`${I} = ${fr(`${VA} − ${VB}`,'1')}`)],'a','g2',{...T3b,hl:6},null,null,nq(3,600)),
s(7,'Simplify. Put the control line in: 2{I} is 2{VA} minus 2{VB}.',[`${VB}${bD} − ${VA} = `+p('a','',`2${VA} − 2${VB}`)],'a','g3 g2',{...T3b},null,null,n(4,500)),
s(7,'Move them to the left side. {VA} is then multiplied by negative 3, and {VB} by {s} over 2, plus 4.',[p('a','',`−3${VA} + (${fr(z,'2')} + 4)${VB} = 0`)],'a','g3',{...T3b},null,null,nq(4,500)),
s(7,'Multiply by 2, to clear the fraction.',[p('a','',`−6${VA} + (${z} + 8)${VB} = 0`)],'a','g4',{...T3b},null,null,nq(4,500)),
s(7,'In matrix format, the first row is the source, solved already.',[p('a','',XD)],'a','g4',{...KI},null,null,n(5,500)),
s(7,'Solve the second row. 6 times 12 over {s} is 72 over {s}. Divide it by {s} plus 8.',[p('a','',`${VB} = ${fr('72',`${z}(${z} + 8)`)}`)],'a','g5',{...KI},null,null,n(6,400)),
s(7,'{VO} is from node {B} down to ground, so it is {VB}. Split it: at {s} equal to 0, 72 over 8 is 9, and at {s} equal to negative 8 it is negative 9.',[`${VO} = ${VB} = `+p('a','',`${fr('9',z)} − ${fr('9',z+' + 8')}`)],'a','g6',{...KI},null,null,nq(6,500)),
s(7,'Back in time, it goes to 9 volts, and the exponent is negative 8{t}. The whole answer is times {u}.',[p('a','',`${vo} = (9 − 9${i('e')}${up('−8'+t_)}) ${i('u')}(${t_}) V`)],'a','g7',{...KI,pl:1,kd:2,cv:4,ct:1},{ct:[400,3600,1]},{ct:0},nq(6,600)),
s(7,'That negative 8 is a pole: a value of {s} that makes the bottom of the answer 0.',[`${z} + 8 = 0: ${z} = `+p('a','','−8')],'a','g7',{...KI,pl:1,kd:2,cv:4,ct:1},null,null,nq(6,400)),
s(7,'Without the dependent source, the bracket of {VB} is {s} over 2, plus 2. That is a pole at negative 4: half as fast, and only 6 volts.',[`without 2${I}: `+p('a','',`${VB}(${fr(z,'2')} + 2) − ${VA} = 0`)],'a','g7',{...KI,pl:1,kd:2,cv:4,ct:1},null,null,nq(6,900)),
s(7,'Check the end. Nothing changes any more, so the capacitor is open. {I} is 12 minus 9, which is 3 amps.',[`${I} = 12 − 9 = `+p('a','','3 A')],'a','g7',{...KI,pl:1,kd:2,cv:4,ct:1}),
s(7,'{I} and 2{I} together are 9 amps. They go through 1 ohm, and that is 9 volts.',[`3(3)(1) = `+p('a','','9 V')],'a','g7',{...KI,pl:1,kd:2,cv:4,ct:1},null,null,{h:1500}),

s(8,'So look before you solve. A voltage source to ground makes its node known.',[p('a','','known node')],'a','',{co:0,sm:1,sr:1},{sr:[2600,900]},{sr:0}),
s(8,'Parts in series become one branch, and you do not need the node between them.',[p('a','','one node less')],'a','',{co:0,sm:1,sr:2},{sr:[900,900]}),
s(8,'If one unknown is left, solve one line.',[p('a','','one line')],'a','',{co:0,sm:1,sr:3},{sr:[900,900]}),
s(8,'If two are left, clear the fractions, and use the easy inverse. You can reuse it when the sources change.',[p('a','','swap'),p('b','','change signs'),p('c','','divide')],'a b c','',{co:0,sm:1,sr:4},{sr:[900,900]}),
s(8,'And with a dependent source, add a line that says what controls it.',[p('a','','control line')],'a','',{co:0,sm:1,sr:5},{sr:[900,900]},null,{h:600}),
s(8,'Now you count. Below, tap the nodes that are still unknown.',[p('a','','your turn to count')],'a','',{...N1,pl:1,kd:1,b1:1,b2:1,kn:1})
];
/* ---------- the picture, drawn from numbers ---------- */
/* changed from the page: ot, the orange for text in the drawings (light #c94700, 4.79:1 on white, in place of #e05a00, 3.73:1; dark as the page), and soft, the page's soft grey (its --soft), for dimmed labels */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#e05a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',ye:'#ffd400',on:'#fff',tile:'#101418',box:'#eef1f5',soft:'#5a6572',hz:'#ffd400'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',ot:'#ff8c1a',red:'#ff5a5a',vio:'#d08cff',gr:'#3cc87d',ye:'#ffd400',on:'#0c1016',tile:'#f4f6f8',box:'#1a212b',soft:'#aab4c0',hz:'#846900'}};
/* changed from the page (dark view only, contrast): hz, the yellow of the lit parts and of the merged branch in the circuit, is #846900 in the dark view (the dark lit yellow of C17, C18 and C31), so the light labels on it keep 4.5:1 (on the page's #ffd400 they gave 3.15:1 and 3.32:1); the light view is the page's #ffd400 */
const cl=t=>Math.max(0,Math.min(1,t)),L=(a,b0,t)=>a+(b0-a)*t,mn=v0=>(v0<0?'−':'')+Math.abs(v0),nf=(v0,d=2)=>{const r0=Math.round(v0*10**d)/10**d;return (r0<0?'−':'')+Math.abs(r0)};
/* complex numbers as [re, im] */
const cm=(a,b0)=>[a[0]*b0[0]-a[1]*b0[1],a[0]*b0[1]+a[1]*b0[0]],ca=(a,b0)=>[a[0]+b0[0],a[1]+b0[1]],cs=(a,b0)=>[a[0]-b0[0],a[1]-b0[1]],cd=(a,b0)=>{const m=b0[0]**2+b0[1]**2;return[(a[0]*b0[0]+a[1]*b0[1])/m,(a[1]*b0[0]-a[0]*b0[1])/m]};
const cf=(c0,d=2)=>{const R=Math.round(c0[0]*10**d)/10**d,I=Math.round(c0[1]*10**d)/10**d,m=Math.abs(I),t=m===1?'j':'j'+m;return I===0?mn(R):R===0?(I<0?'−':'')+t:mn(R)+(I<0?' − ':' + ')+t};
/* drawing tools for one picture of size W by H */
const kit=(W,H,th,fs)=>{const c=PAL[th],n=v0=>v0.toFixed(1),op=k0=>`opacity="${cl(k0).toFixed(3)}"`,Q={c,n,fs,
 /* changed from the page: under a haloed label, a small patch of the background colour inside the label's halo (hidden by the halo and the label), so lecture_check, which measures text against shapes but not against text halos, sees the background the halo paints there; the halo copy carries aria-hidden, so a screen reader reads each label once; orange text is drawn in ot */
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

const sbs=(Q,X0,Y0,B0,S0,o0={})=>{const z=(o0.z||1)*Q.fs;return Q.tx(X0,Y0,`${B0}<tspan dy="${(z*.24).toFixed(1)}" font-size="${(z*.68).toFixed(1)}">${S0}</tspan>`,o0)};
/* ---------- a circuit from a short list: columns, parts on the top wire, parts going down ---------- */
const CK={
 1:{x:[.12,.5,.88],gn:1,top:[[0,1,'C','3/s','c'],[1,2,'L','4s','l']],dn:[[0,'V','4/(s + 2)','a',1],[1,'R','10','r'],[2,'V','2/(s + 1)','b',-1]],nd:[[0,'A'],[1,'B'],[2,'C']]},
 2:{x:[.09,.29,.5,.88],gn:1,top:[[0,1,'w'],[1,2,'w'],[2,3,'R','1','x']],dn:[[0,'I','2','a'],[1,'R','1','r'],[2,'C','1/s','c'],[3,'LV','s','l','1']],nd:[[2,'A'],[3,'B'],[3,'C',1]],br:'s + 1',out:[2,'o',1]},
 3:{x:[.1,.42,.66,.9],gn:1,top:[[0,1,'R','1','x'],[1,2,'w'],[2,3,'w']],dn:[[0,'V','12/s','a',1],[1,'C','2/s','c'],[2,'R','1','r'],[3,'D','2I','d']],nd:[[0,'A'],[1,'B']],out:[2,'o']},
 4:{x:[.09,.36,.62,.88],gn:1,top:[[0,1,'R','2','x'],[1,2,'R','1','y'],[2,3,'L','2s','l']],dn:[[0,'V','10/s','a',1],[1,'C','1/s','c'],[2,'C','4/s','c'],[3,'R','3','r']],nd:[[0,'A'],[1,'B'],[2,'C'],[3,'D']]},
 5:{x:[.11,.46,.86],gn:1,top:[[0,1,'R','2','x'],[1,2,'R','2','y']],dn:[[0,'V','12/s','a',1],[1,'C','4/s','c'],[2,'L','s','l']],nd:[[0,'A'],[1,'B'],[2,'C']]},
 6:{x:[.12,.5,.86],gn:1,top:[[0,1,'C','2/s','c'],[1,2,'L','s','l']],dn:[[0,'V','10/s','a',1],[1,'R','2','r'],[2,'R','4','y']],nd:[[0,'A'],[1,'B'],[2,'C']]}};
/* s0: what is shown. returns the drawing and where the nodes are */
const sch=(Q,B0,C,s0)=>{const {c,fs,n,tx,ln,rc,dt,pa,ar}=Q,w5=Math.max(3.2,Math.min(5,B0.w/110)),X=C.x.map(v=>B0.x+B0.w*v),yt=B0.y+B0.h*.25,yb=B0.y+B0.h*.85,ym=(yt+yb)/2,gp=Math.min(...X.slice(1).map((v,j)=>v-X[j])),u=Math.min(gp*.5,(yb-yt)*.42,82),rs=Math.min(u*.42,28),O=[],hl=['','a','c','r','l','b','x','v','d'][Math.round(s0.hl||0)],hb=id=>(s0.hb||0)>>('acrlbxvd'.indexOf(id))&1;
 const W=(a,b0,c0,d0,o0=1)=>O.push(ln(a,b0,c0,d0,c.ink,w5,o0)),hh=(a,b0,w0,h0)=>O.push(rc(a-w0/2,b0-h0/2,w0,h0,c.hz,.6,'none',0,10));
 const zig=(X0,Y0,v0)=>{let d='';for(let k0=0;k0<=6;k0++){const q0=k0===0||k0===6?0:(k0%2?-1:1)*u*.15,t=-u/2+u*k0/6;d+=(k0?'L':'M')+(v0?`${n(X0+q0)} ${n(Y0+t)}`:`${n(X0+t)} ${n(Y0+q0)}`)}O.push(pa(d,'none',1,c.ink,w5))};
 const coil=(X0,Y0,v0,l0=u)=>{let d=v0?`M${n(X0)} ${n(Y0-l0/2)}`:`M${n(X0-l0/2)} ${n(Y0)}`;for(let k0=0;k0<4;k0++)d+=v0?`a${n(l0/8)} ${n(l0/8)} 0 0 1 0 ${n(l0/4)}`:`a${n(l0/8)} ${n(l0/8)} 0 0 1 ${n(l0/4)} 0`;O.push(pa(d,'none',1,c.ink,w5))};
 const lab=(X0,Y0,s1,an='middle',f=c.ink,z=1.15,o0=1)=>O.push(tx(X0,Y0,s1.replace(/I/g,'<tspan font-style="italic">I</tspan>'),{an,f,z,op:o0}));
 const src=(X0,Y0,up)=>{O.push(dt(X0,Y0,rs,c.bg,1,c.ink,w5));const p=(y)=>O.push(ln(X0-rs*.26,y,X0+rs*.26,y,c.ink,3.2),ln(X0,y-rs*.26,X0,y+rs*.26,c.ink,3.2)),m=y=>O.push(ln(X0-rs*.26,y,X0+rs*.26,y,c.ink,3.2));up>0?(p(Y0-rs*.42),m(Y0+rs*.48)):(m(Y0-rs*.45),p(Y0+rs*.45))};
 const last=X.length-1;
 /* changed from the page: a dimmed node or mesh label is drawn at full strength in the page's soft grey, its dot or loop still dimmed as on the page, so that the label keeps 4.5:1 (as C18b) */
 const DIM=(f,o0)=>o0>=.3&&o0<.999?{f:c.soft,op:1}:{f,op:o0<.3?o0/.3:o0};
 /* the branch that becomes one part */
 if(C.br&&s0.mg>.01){const a=X[last-1],b0=X[last],g0=(a+b0)/2;O.push(pa(`M${n(a+u*.28)} ${n(yt-u*.36)}H${n(b0+u*.4)}V${n(ym+u*.05)}H${n(b0-u*.4)}V${n(yt+u*.36)}H${n(a+u*.28)}Z`,c.hz,.62*s0.mg));lab(g0-u*.02,yt+u*.36+fs*1.55,C.br,'middle',c.ink,1.45,cl(s0.mg*2-1))}
 /* top wire */
 for(const [a,b0,k0,l0,id] of C.top){const m=(X[a]+X[b0])/2;if(k0==='w'){W(X[a],yt,X[b0],yt);continue}if(hl===id||hb(id))hh(m,yt,u*1.3,u*.72);const g0=k0==='C'?u*.1:u/2;W(X[a],yt,m-g0,yt);W(m+g0,yt,X[b0],yt);if(k0==='R')zig(m,yt,0);if(k0==='L')coil(m,yt,0);if(k0==='C')O.push(ln(m-g0,yt-u*.3,m-g0,yt+u*.3,c.ink,w5+1.5),ln(m+g0,yt-u*.3,m+g0,yt+u*.3,c.ink,w5+1.5));lab(m,yt-u*.3-fs*.75,l0)}
 /* parts going down */
 for(const [a,k0,l0,id,ex] of C.dn){const x=X[a],on=hl===id||hb(id);if(k0==='LV'){const l9=u*.86,yl=yt+(yb-yt)*.31,yv=yb-rs-(yb-yt)*.1;if(on)hh(x,yl,u*.8,l9*1.25);if(hl==='v'||hb('v'))hh(x,yv,rs*2.9,rs*2.9);W(x,yt,x,yl-l9/2);coil(x,yl,1,l9);W(x,yl+l9/2,x,yv-rs);W(x,yv+rs,x,yb);src(x,yv,-1);lab(x+u*.32,yl+fs*.4,l0,'start');lab(x+rs+fs*.5,yv+fs*.4,ex,'start',c.blue);C._3=(yl+l9/2+yv-rs)/2;continue}
  if(on)k0==='R'||k0==='C'?hh(x,ym,u*.8,u*1.25):hh(x,ym,rs*3,rs*3);
  if(k0==='R'){W(x,yt,x,ym-u/2);zig(x,ym,1);W(x,ym+u/2,x,yb)}
  if(k0==='L'){W(x,yt,x,ym-u/2);coil(x,ym,1);W(x,ym+u/2,x,yb);lab(x-u*.3,ym+fs*.4,l0,'end')}
  if(k0==='C'){W(x,yt,x,ym-u*.1);W(x,ym+u*.1,x,yb);O.push(ln(x-u*.3,ym-u*.1,x+u*.3,ym-u*.1,c.ink,w5+1.5),ln(x-u*.3,ym+u*.1,x+u*.3,ym+u*.1,c.ink,w5+1.5))}
  if(k0==='V'||k0==='I'){W(x,yt,x,ym-rs);W(x,ym+rs,x,yb);if(k0==='V')src(x,ym,ex);else O.push(dt(x,ym,rs,c.bg,1,c.ink,w5),ar(x,ym+rs*.55,x,ym-rs*.62,c.red,5))}
  if(k0==='D'){W(x,yt,x,ym-rs*1.25);W(x,ym+rs*1.25,x,yb);O.push(pa(`M${n(x)} ${n(ym-rs*1.25)}L${n(x+rs*1.05)} ${n(ym)}L${n(x)} ${n(ym+rs*1.25)}L${n(x-rs*1.05)} ${n(ym)}Z`,c.bg,1,c.ink,w5),ar(x,ym+rs*.6,x,ym-rs*.7,c.red,5))}
  if(k0==='R'||k0==='C')lab(x-u*(k0==='C'?.42:.3),ym+fs*.4,l0,'end');
  if(k0==='V')a===last?lab(x-fs*.6,yb-fs*.8,l0,'end',c.blue):lab(x+fs*.6,yb-fs*.8,l0,'start',c.blue);
  if(k0==='I')lab(x+fs*.6,yb-fs*.8,l0,'start',c.red);if(k0==='D')lab(x+rs*1.05+fs*.3,ym+fs*.4,s0.dl||l0,'start',c.red,1.2)}
 W(X[0],yb,X[last],yb);
 if(s0.nr>.01){const xg=X[C.gn];O.push(ln(X[0],yb,X[last],yb,c.gr,w5+3,s0.nr),ln(xg,yb,xg,yb+u*.18,c.gr,w5,s0.nr));for(let k0=0;k0<3;k0++)O.push(ln(xg-u*(.22-k0*.07),yb+u*(.18+k0*.09),xg+u*(.22-k0*.07),yb+u*(.18+k0*.09),c.gr,4,s0.nr));O.push(tx(X[last],yb+fs*1.5,'0 V',{f:c.gr,z:1.15,an:'middle',op:s0.nr}))}
 /* the output voltage */
 if(C.out&&s0.vo>.01){const x=X[C.out[0]],right=C.out[2],xo=x+(right?u*.3+fs*1.4:u*.36+fs*1.2);for(const [y,t] of[[ym-u*.42,'+'],[ym+u*.62,'−']])O.push(tx(xo,y,t,{f:c.blue,z:1.25,op:s0.vo}));O.push(sbs(Q,xo,ym+fs*.35,'V',C.out[1],{f:c.blue,z:1.25,op:s0.vo}))}
 /* nodes */
 const N=[];C.nd.forEach(([a,nm,mid],j)=>{const o9=s0['n'+(j+1)]??0,x=X[a],y=mid?C._3:yt;N.push([x,y]);if(o9>.01)O.push(dt(x,y,9,c.blue,o9,c.bg,2),mid?sbs(Q,x-fs*1.5-(s0.up||0)*.8,y+fs*.4,'V',nm,{...DIM(c.blue,o9),z:1.35}):sbs(Q,x,y-fs*1.05-(s0.up||0),'V',nm,{...DIM(c.blue,o9),z:1.35}))});
 /* currents: beside the top wire, or on the wire above a part */
 const across=(a,b0,nm,o0)=>{if(!(o0>.01))return;const x1=(X[a]+X[b0])/2+u*.5,x2=Math.min(X[b0]-fs*.4,x1+Math.max(34,(X[b0]-x1)*.8)),y=yt+u*.34;O.push(ar(x1,y,x2,y,c.red,7,o0),sbs(Q,(x1+x2)/2,y+fs*1.75,nm?'I':'<tspan font-style="italic">I</tspan>',nm,{f:c.red,z:1.3,op:o0}))},down=(a,nm,o0)=>{if(!(o0>.01))return;const x=X[a];O.push(ar(x,yt+u*.12,x,ym-u*.5+(C.dn[a][1]==='C'?u*.3:0),c.red,8,o0),sbs(Q,x+fs*1.45,yt+(ym-u*.5-yt)*.62+fs*.4+(C.dn[a][1]==='C'?u*.1:0),'I',nm,{f:c.red,z:1.3,op:o0}))};
 if(C===CK[1])across(0,1,'o',s0.a1);if(C===CK[3])across(0,1,'',s0.a1);
 /* mesh loops */
 const lp=(j,nm,o0)=>{if(!(o0>.01))return;const X0=(X[j]+X[j+1])/2+(j?0:rs*.3-fs*.5),R0=Math.min((yb-yt)*.2,(X[j+1]-X[j])*.18),a0=-2.5,a1=2.05,P=t=>[X0+R0*Math.cos(t),ym+R0*Math.sin(t)],s1=P(a0),e1=P(a1),tn=[-Math.sin(a1),Math.cos(a1)];O.push(pa(`M${n(s1[0])} ${n(s1[1])}A${n(R0)} ${n(R0)} 0 1 1 ${n(e1[0])} ${n(e1[1])}`,'none',o0,c.red,7),pa(`M${n(e1[0]+tn[0]*20)} ${n(e1[1]+tn[1]*20)}L${n(e1[0]+Math.cos(a1)*12)} ${n(e1[1]+Math.sin(a1)*12)}L${n(e1[0]-Math.cos(a1)*12)} ${n(e1[1]-Math.sin(a1)*12)}Z`,c.red,o0),sbs(Q,X0,ym+fs*.5,'I',nm,{...DIM(c.red,o0),z:1.5}))};
 lp(0,'1',s0.m1);if(X.length>2)lp(1,'2',s0.m2);
 return{O:O.join(''),N,u}};
/* one number tile, a fraction or a whole number. fl fill, tc text color */
const tile=(Q,X0,Y0,w1,h1,t0,fl,tc,o0=1,z0=1)=>{const f=Q.fs,w2=w1*z0,h2=h1*z0;let O=Q.rc(X0-w2/2,Y0-h2/2,w2,h2,fl,o0,'none',0,9);if(t0.length>1){const z=Math.min(h2*.36/f,w2*.36/f);O+=Q.tx(X0,Y0-h2*.1,t0[0],{z,f:tc,op:o0})+Q.ln(X0-w2*.3,Y0,X0+w2*.3,Y0,tc,2.6,o0)+Q.tx(X0,Y0+h2*.38,t0[1],{z,f:tc,op:o0})}else{const z=Math.min(h2*.4/f,w2/(Math.max(2.4,t0[0].length*.68)*f));O+=Q.tx(X0,Y0+f*z*.36,t0[0],{z,f:tc,op:o0})}return O};
/* where each part of a circuit stands, so that a tile can start there: t0, t1.. on the top wire, d0, d1.. going down */
const kpos=(B0,C)=>{const X=C.x.map(v=>B0.x+B0.w*v),yt=B0.y+B0.h*.25,yb=B0.y+B0.h*.85,P={};C.top.forEach((t,j)=>P['t'+j]=[(X[t[0]]+X[t[1]])/2,yt]);C.dn.forEach((t,j)=>P['d'+j]=[X[t[0]],(yt+yb)/2]);return P};
/* a node or mesh line, built from tiles that fly out of the circuit */
const LINES={3:{c:1,tt:'the line of node B',nm:['V','B'],own:[[['s','3'],'t0'],[['1','10'],'d1'],[['1','4s'],'t1']],nb:[[['V','A'],['s','3'],'t0'],[['V','C'],['1','4s'],'t1']]},
 4:{c:2,tt:'the line of node A',nm:['V','A'],own:[[['1'],'d1'],[['s'],'d2'],[['1','s + 1'],'t2']],nb:[[['V','C'],['1','s + 1'],'t2']],end:'= 2'},
 5:{c:3,tt:'the line of node B',nm:['V','B'],own:[[['1'],'t0'],[['s','2'],'d1'],[['1'],'d2']],nb:[[['V','A'],['1'],'t0']],end:'= 2<tspan font-style="italic">I</tspan>'},
 6:{c:1,me:1,tt:'the line of mesh 1',nm:['I','1'],own:[[['3','s'],'t0'],[['10'],'d1']],nb:[[['I','2'],['10'],'d1'],[null,['4','s + 2'],'d0']]},
 7:{c:1,me:1,tt:'the line of mesh 2',nm:['I','2'],own:[[['10'],'d1'],[['4s'],'t1']],nb:[[['I','1'],['10'],'d1'],[null,['2','s + 1'],'d2']]}};
const build=(Q,B0,P0,e0,q,o0)=>{const {c,fs,tx,ln}=Q,col=e0.me?c.red:c.blue,N=3,nw=fs*2.5,pw=fs*1.35,tw=Math.min((B0.w-nw-fs*1.6-(N-1)*pw)/N,fs*(B0.h<fs*13?3.6:4.4)),sh0=B0.h<fs*13,rows=sh0?2:e0.nb.length+2,th0=Math.min(tw*1.12,(B0.h-fs*3)/rows*.8),rg=Math.min(th0*1.32,(B0.h-fs*2.4)/rows),y0=B0.y+fs*2.6+th0/2,x0=B0.x+fs*1.1,xt=x0+nw+tw/2+fs*.35;let O=tx(B0.x+B0.w/2,B0.y+fs*1.05,e0.tt,{z:1.05,op:o0});
 const G=[q.g1,q.g2,q.g3],E=[q.e1,q.e2],fly=(k0,a0,X1,Y1,t0,fl,tc)=>{if(k0<=.005)return'';const v0=cl(k0),Xq=L(a0[0],X1,v0),Yq=L(a0[1],Y1,v0)-Math.sin(Math.PI*v0)*fs*2.2;return tile(Q,Xq,Yq,tw,th0,t0,fl,tc,o0*cl(k0*8),L(.8,1,v0))};
 let Tl='';O+=sbs(Q,x0+nw*.42,y0+fs*.5,e0.nm[0],e0.nm[1],{f:col,z:1.5,op:o0});const nT=e0.own.length;
 const seen=cl(q.g1*3-2);const bw=(X0,d0,o1)=>Q.pa(e0.me?`M${Q.n(X0+d0*fs*.35)} ${Q.n(y0-th0*.56)}Q${Q.n(X0-d0*fs*.3)} ${Q.n(y0)} ${Q.n(X0+d0*fs*.35)} ${Q.n(y0+th0*.56)}`:`M${Q.n(X0+d0*fs*.5)} ${Q.n(y0-th0*.56)}H${Q.n(X0)}V${Q.n(y0+th0*.56)}H${Q.n(X0+d0*fs*.5)}`,'none',o1,c.ink,4);O+=bw(xt-tw/2-fs*.4,1,o0*seen);
 e0.own.forEach(([t0,a0],k0)=>{const X1=xt+k0*(tw+pw);if(k0)O+=tx(X1-tw/2-pw/2,y0+fs*.45,'+',{z:1.35,op:o0*cl(G[k0]*3-2)});Tl+=fly(G[k0],P0[a0],X1,y0,t0,c.tile,c.bg)});
 O+=bw(xt+(nT-1)*(tw+pw)+tw/2+fs*.4,-1,o0*cl(G[nT-1]*3-2));
 e0.nb.forEach(([nm,t0,a0],k0)=>{const xo=sh0?k0*(nw+tw+fs*.9):0,Y1=y0+rg*(sh0?1:k0+1),v0=cl(E[k0]*2);O+=tx(x0-fs*.35+xo,Y1+fs*.5,'−',{z:1.6,op:o0*v0});if(nm)O+=sbs(Q,x0+nw*.52+xo,Y1+fs*.5,nm[0],nm[1],{f:col,z:1.5,op:o0*v0});Tl+=fly(E[k0],P0[a0],xt+xo-(nm||!sh0?0:nw*.7),Y1,t0,nm?c.ye:c.gr,nm?'#101418':c.on)});
 O+=tx(sh0?xt+(e0.nb.length-1)*(nw+tw+fs*.9)+tw/2+fs*.5-(e0.nb[e0.nb.length-1][0]?0:nw*.7):xt-tw/2,sh0?y0+rg+fs*.55:y0+rg*(e0.nb.length+1)-rg*.12+fs*.3,e0.end||'= 0',{z:1.7,an:'start',op:o0*q.en,f:e0.end?c.red:c.ink});return O+Tl};
/* ---------- time curves: the s-domain answer turned back to time by numbers ---------- */
const pz=(co,s0)=>co.reduce((a,v)=>ca(cm(a,s0),[v,0]),[0,0]),over=(a,b0)=>cd(a,b0);
const inv=(F,t)=>{const M=22,r0=2*M/(5*t),ex=z=>{const m=Math.exp(z[0]);return[m*Math.cos(z[1]),m*Math.sin(z[1])]};let y=.5*Math.exp(r0*t)*F([r0,0])[0];for(let k0=1;k0<M;k0++){const th=k0*Math.PI/M,ct=1/Math.tan(th),sg=th+(th*ct-1)*ct;y+=cm(cm(ex([t*r0*th*ct,t*r0*th]),F([r0*th*ct,r0*th])),[1,sg])[0]}return y*r0/M};
/* C31 with the shared resistor R: one node equation, or the inverse matrix. va, vb are the two sources in s */
const SR={decay:s0=>over([4,0],ca(s0,[2,0])),step:s0=>over([4,0],s0),imp:()=>[4,0],off:()=>[0,0],decb:s0=>over([2,0],ca(s0,[1,0])),stepb:s0=>over([2,0],s0)};
const byNode=(R,va,vb)=>s0=>{const V1=va(s0),V3=cs([0,0],vb(s0)),z=cd(s0,[3,0]),y=cd([1,0],cm([4,0],s0)),V2=cd(ca(cm(z,V1),cm(y,V3)),ca(ca(z,[1/R,0]),y));return{i1:cm(z,cs(V1,V2)),i2:cm(y,cs(V2,V3)),v2:V2}};
const byInv=(R,va,vb)=>s0=>{const D9=pz([4*R,12,3*R],s0),b1=cm(s0,va(s0)),b2=vb(s0);return{i1:cd(ca(cm(pz([4,R],s0),b1),cm(pz([R,0],s0),b2)),D9),i2:cd(ca(cm([R,0],b1),cm(pz([R,3],s0),b2)),D9)}};
const depV=k0=>s0=>cd([24*(1+k0),0],cm(s0,ca(s0,[4+2*k0,0])));
const memo={},curve=(key,F,T,N=150)=>memo[key]||(memo[key]=[...Array(N+1).keys()].map(j=>{const t=Math.max(T*j/N,T*1e-4);return[t,inv(F,t)]}));
const CV={1:{T:14,y0:-.6,y1:.6,sy:.2,sx:2,nm:'i_o in amps',F:s0=>byNode(10,SR.decay,SR.decb)(s0).i1,R:s0=>byInv(10,SR.decay,SR.decb)(s0).i1},
 2:{T:5,y0:-.5,y1:2.4,sy:.5,sx:1,nm:'v_o in volts',F:s0=>cd(pz([2,1],s0),pz([1,2,2],s0))},
 3:{T:14,y0:-.6,y1:.6,sy:.2,sx:2,nm:'i_o in amps',F:s0=>byInv(10,SR.step,SR.off)(s0).i1},
 4:{T:1.2,y0:0,y1:11,sy:2,sx:.2,nm:'v_o in volts',F:depV(2),G:depV(0),g:'without 2I'}};
const plot=(Q,B0,o,ct,o0=1,rf=1)=>{const {c,fs,tx,ln,pa,n,rc}=Q,x0=B0.x+fs*2.4,x1=B0.x+B0.w-fs*1.2,y0=B0.y+fs*2.2,y1=B0.y+B0.h-fs*2.2,X=t=>x0+(x1-x0)*t/o.T,Y=v0=>y1-(y1-y0)*(v0-o.y0)/(o.y1-o.y0),fmt=v0=>mn(+v0.toFixed(2));let O='';
 for(let t=o.sx;t<=o.T+1e-9;t+=o.sx)O+=ln(X(t),y0,X(t),y1,c.grid,1.5,o0);for(let v0=Math.ceil(o.y0/o.sy-1e-9)*o.sy;v0<=o.y1+1e-9;v0+=o.sy){O+=ln(x0,Y(v0),x1,Y(v0),c.grid,1.5,o0);O+=tx(x0-fs*.5,Y(v0)+fs*.35,fmt(Math.abs(v0)<1e-9?0:v0),{z:.85,an:'end',op:o0})}
 const lx=Math.ceil(o.T/o.sx/4)*o.sx;for(let t=lx;t<o.T-1e-9;t+=lx)O+=tx(X(t),Y(Math.max(0,o.y0))+fs*1.2,fmt(t),{z:.85,halo:1,op:o0});
 O+=ln(x0,Y(0),x1+fs*.6,Y(0),c.ink,4,o0)+ln(x0,y1,x0,y0-fs*.4,c.ink,4,o0)+tx(x1+fs*.4,Y(0)-fs*.6,'t, s',{z:.95,an:'end',halo:1,op:o0});
 const nm=o.nm.split('_');O+=nm.length>1?tx(x0-fs*.6,y0-fs*.9,`${nm[0]}<tspan dy="${n(fs*.25)}" font-size="${n(fs*.75)}">${nm[1][0]}</tspan><tspan dy="${n(-fs*.25)}">${nm[1].slice(1)}</tspan>`,{an:'start',z:1.05,f:o.nm[0]==='i'?c.red:c.blue,op:o0}):tx(x0-fs*.6,y0-fs*.9,o.nm,{an:'start',z:1.05,f:c.red,op:o0});
 const col=o.nm[0]==='v'?c.blue:c.red,dr=(P,u0,f,w0)=>{const m=Math.max(2,Math.ceil(P.length*u0));let d='';P.slice(0,m).forEach(([t,v0],j)=>d+=(j?'L':'M')+n(X(t))+' '+n(Y(Math.max(o.y0,Math.min(o.y1,v0)))));return u0>.01?pa(d,'none',o0,f,w0):''};
 if(o.R&&rf)O+=dr(o.pR||curve('R'+o.id,o.R,o.T),1,c.ye,15);if(o.G)O+=dr(o.pG||curve('G'+o.id,o.G,o.T),1,c.or,4)+tx(X(o.T*.6),Y((o.gv??6))+fs*1.5,o.g,{f:c.or,z:.95,halo:1,op:o0});
 O+=dr(o.pF||curve('F'+o.id,o.F,o.T),ct,col,6);return O};
for(const q in CV)CV[q].id=q;
/* ---------- the matrix: tiles that change, ring and swap ---------- */
const mat=(Q,B0,q,T,sm)=>{const {c,fs,tx,rc,n}=Q,w1=Math.min(B0.w*.22,B0.h*.3),h1=Math.min(w1*.62,B0.h*.2),gx=w1*1.12,gy=h1*1.24,wd=gx+w1+w1*.62+w1*1.24,x0=B0.x+(B0.w-wd)/2+w1*.55,y0=B0.y+B0.h*.24,xk=x0+gx+w1*1.28,z=Math.min(1.7,w1*.2/fs),sw=q.sw,sg=q.sg,O=[];
 const til=(X0,Y0,s0,fl,tc,o0=1)=>O.push(rc(X0-w1/2,Y0-h1/2,w1,h1,fl,o0,'none',0,9),tx(X0,Y0+fs*z*.36,s0,{z,f:tc,op:o0})),mix=(X0,Y0,a,b0,k0,fl,tc)=>{if(k0<.5)til(X0,Y0,a,fl,tc);else til(X0,Y0,b0,fl,tc)};
 O.push(Q.br(x0-w1*.6,y0-h1*.66,gx+w1*1.2,gy+h1*1.32),Q.br(xk-w1*.6,y0-h1*.66,w1*1.2,gy+h1*1.32));
 const a=ease9(sw),dx=gx*a,dy=gy*a,arc=Math.sin(Math.PI*a)*h1*.55;
 mix(x0+gx,y0,q.rs<.5?T.b0:T.b,T.nb,sg,c.ye,'#101418');mix(x0,y0+gy,T.c,T.nc,sg,c.ye,'#101418');
 mix(x0+dx,y0+dy-arc,T.a0,T.a,q.rs,c.tile,c.bg);mix(x0+gx-dx,y0+gy-dy+arc,T.d,T.d,0,c.tile,c.bg);
 mix(xk,y0,q.rs<.5?T.u0:T.u,T.u2,q.bs,c.gr,c.on);mix(xk,y0+gy,T.v,T.v2,q.bs,c.gr,c.on);
 const rg=(X0,Y0,col,k0)=>O.push(rc(X0-w1/2-1,Y0-h1/2-1,w1+2,h1+2,'none',k0,col,7,10));rg(x0,y0,c.blue,cl(q.d1*2));rg(x0+gx,y0+gy,c.blue,cl(q.d1*2-1));rg(x0+gx,y0,c.red,cl(q.d2*2));rg(x0,y0+gy,c.red,cl(q.d2*2-1));
 O.push(tx(x0+gx/2,y0-h1*.66-fs*.8,sg>.5?'the inverse, before dividing':'the circuit',{z:1.05,op:1}),tx(xk,y0-h1*.66-fs*.8,'the sources',{z:1.05,f:c.gr}));
 const yq=y0+gy+h1*.66+fs*2.2,xl=x0-w1*.5;if(q.d1>.5)O.push(tx(xl,yq,'main diagonal:  '+T.p1,{an:'start',z:1.1,f:c.blue,op:cl(q.d1*2-1)}));if(q.d2>.5)O.push(tx(xl,yq+fs*1.8,'other diagonal:  '+T.p2,{an:'start',z:1.1,f:c.red,op:cl(q.d2*2-1)}));O.push(tx(xl,q.d1>.5?yq+fs*3.9:yq+fs*.6,'determinant = '+T.dt,{an:'start',z:1.3,op:q.dt}));return O.join('')};
const ease9=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
const T31={a0:'3/s + 10',a:'10s + 3',b0:'−10',b:'−10s',nb:'10s',c:'−10',nc:'10',d:'4s + 10',u0:'4/(s + 2)',u:'4s/(s + 2)',u2:'4',v:'2/(s + 1)',v2:'0',p1:'40s² + 112s + 30',p2:'100s',dt:'40s² + 12s + 30'};
/* how many unknowns: tiles for the node voltages and the mesh currents */
const board=(Q,B0,q,o0)=>{const {c,fs,tx,rc}=Q,w1=Math.min(B0.w*.27,120),g0=w1*1.13,x0=B0.x+B0.w/2-g0,h1=Math.min(w1*.66,B0.h*.17);let O='';const til=(x,y,B1,S1,kn,f,o1)=>{O+=rc(x-w1/2,y-h1/2,w1,h1,kn>.5?c.gr:f,o1,'none',0,10)+sbs(Q,x,y+fs*.5,B1,S1,{f:kn>.5?c.on:c.on,z:1.6,op:o1})};
 const y1=B0.y+B0.h*.2,y2=B0.y+B0.h*.66;O+=tx(B0.x+B0.w/2,y1-h1*.5-fs*.9,'mesh current',{z:1.15,f:c.red,op:o0*q.b1});til(x0+g0*.5,y1,'I','1',0,c.red,o0*q.b1);til(x0+g0*1.5,y1,'I','2',0,c.red,o0*q.b1);O+=tx(B0.x+B0.w/2,y1+h1*.5+fs*1.9,'2 left to solve',{z:1.25,op:o0*q.b1});
 O+=tx(B0.x+B0.w/2,y2-h1*.5-fs*.9,'node voltage',{z:1.15,f:c.blue,op:o0*q.b2});const kn=[cl(q.kn*2),0,cl(q.kn*2-1)];for(let j=0;j<3;j++){til(x0+g0*j,y2,'V','ABC'[j],kn[j],c.blue,o0*q.b2);O+=tx(x0+g0*j,y2+h1*.5+fs*1.2,'source',{z:.95,f:c.gr,op:o0*q.b2*cl(kn[j]*2-1)})}
 O+=tx(B0.x+B0.w/2,y2+h1*.5+fs*2.9,q.kn>.95?'1 left to solve':'3 node voltages',{z:1.25,op:o0*q.b2});return O};
/* the lecture's picture */
function graph(q,W,H,th){const fs=Math.max(12.5,Math.min(20,Math.min(W/44,H/19))),sm=W<520,Q=kit(W,H,th,sm?13:fs),{tx,rc,dt,c}=Q;let O='';const a9=cl(q.pl),ck=Math.round(q.ck);
 const BC=sm?{x:2,y:L(H*.08,0,a9),w:W-4,h:H*L(.72,.5,a9)}:{x:2,y:H*L(.05,.08,a9),w:W*L(.97,.58,a9),h:H*L(.9,.82,a9)},BP=sm?{x:4,y:H*.53,w:W-8,h:H*.46}:{x:W*.61,y:H*.04,w:W*.39-4,h:H*.88};
 if(q.co>.01)O+=`<g opacity="${cl(q.co).toFixed(3)}">${sch(Q,BC,CK[ck],q).O}</g>`;
 if(q.mo>.01)O+=`<g opacity="${cl(q.mo).toFixed(3)}">${mat(Q,sm?{x:4,y:0,w:W-8,h:H*L(.9,.5,a9)}:{x:2,y:0,w:W*L(.97,.58,a9),h:H},q,T31,sm)}</g>`;
 if(q.pl>.01){const kd=Math.round(q.kd);if(kd===1)O+=board(Q,BP,q,a9);else if(LINES[kd])O+=build(Q,BP,kpos(BC,CK[LINES[kd].c]),LINES[kd],q,a9);else O+=plot(Q,BP,CV[Math.round(q.cv)],q.ct,a9,q.rf)}
 if(q.sm>.01){const R=[['a voltage source to ground','that node is known'],['parts in series','add them: one node less'],['one unknown left','solve one line'],['two unknowns left','clear fractions, then the inverse'],['a dependent source','add a line for its control']],rh=(H-6)/6,cw=(W-10)/2;O+=tx(cw/2,rh*.62,'you see',{z:sm?1.1:1.4,f:c.blue,op:q.sm})+tx(cw*1.5+10,rh*.62,'you do',{z:sm?1.1:1.4,f:c.gr,op:q.sm});R.forEach((r0,j)=>{const k0=cl(q.sr-j)*q.sm;if(k0<=.01)return;const y=rh*(j+.95);O+=rc(0,y+4,cw,rh-10,c.box,k0,'none',0,9)+rc(cw+10,y+4,cw,rh-10,c.gr,k0,'none',0,9)+tx(cw/2,y+rh*.5+fs*.35,r0[0],{z:sm?.78:1.15,op:k0})+tx(cw*1.5+10,y+rh*.5+fs*.35,r0[1],{z:sm?.78:1.15,f:c.on,op:k0})})}
 return Q.w(O)}
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,kd:to.kd,hl:to.hl,hb:to.hb,ck:to.ck,cv:to.cv,rf:to.rf};const snap=(on,ks)=>{if(cur[on]<.01)for(const q of ks.split(' '))if(!an[q])from[q]=to[q]};snap('pl','b1 b2 kn ct g1 g2 g3 e1 e2 en');snap('mo','rs sw sg d1 d2 dt bs');snap('sm','sr');snap('co','nr n1 n2 n3 a1 m1 m2 mg vo');if(to.kd!==cur.kd||to.cv!==cur.cv)for(const q of 'ct b1 b2 kn g1 g2 g3 e1 e2 en'.split(' '))if(!an[q])from[q]=to[q];if(to.ck!==cur.ck)for(const q of 'nr n1 n2 n3 a1 m1 m2 mg vo'.split(' '))if(!an[q])from[q]=to[q];Object.assign(from,b[8]||{});cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${RED(b[0],w0)?' four':''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h;fitEq()}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* a long or tall equation gets smaller type, so that all of it stays on the screen */
function fitEq(){const e0=$('eq');e0.style.fontSize='';let q=parseFloat(getComputedStyle(e0).fontSize)||30;for(let j=0;j<14&&q>13&&(e0.scrollWidth>e0.clientWidth+1||[...e0.children].some(c0=>c0.offsetHeight>e0.clientHeight-2&&e0.children.length<3));j++){q-=1.5;e0.style.fontSize=q+'px'}}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length){mk(d,'');return}
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}${RED(l[0],l[3])?' four':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<16&&q>15&&(d.scrollHeight>d.clientHeight+1&&!small||[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1));j++){q-=1;d.style.setProperty('--ds',q+'px')}}
/* the lecture is played in four sittings; Play stops at the end of each */
function sitEnd(){return k===S.length-1}   /* fix 31 Dec 2026: one Play runs straight through every part (as C16b); the part buttons only jump */
/* changed from the page: the recorded clip of this sentence plays through the one shared audio element (ONE VOICE) */
const ME={yield:()=>{if(playing){stop();playing=false;label()}}};
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js); the first Play fades the opening circuit in (co 0 to 1), as its sentence-1 picture is Z itself */
function stop(){tok++;clearTimeout(timer);hushClip(ME);uiStop(UI)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1&&!sitEnd()){k++;step()}else{playing=false;label()}},Math.max(1400+((b[9]||{}).h||0),min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[0][k],ME,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*430+900);timer=setTimeout(fin,n*430+900)}}
const label=()=>{$('play').textContent=playing?'Pause':sitEnd()?'Play again':'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(sitEnd()){k=0;cur={...Z}}else if(k===0)cur={...Z,co:0};playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),SIT.map((q,j)=>`<div class="st s${j}"><b>${j+1}. ${q[2]}</b><span>${PARTS.slice(q[0],q[1]+1).map(x=>`<button>${x}</button>`).join('')}</span></div>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(/INPUT|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fitEq();fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
/* ---------- count: tap the nodes that need an equation ---------- */
const clip=(v0,a,b0)=>Math.max(a,Math.min(b0,v0)),pics2=(id,f)=>{const e0=$(id),W=e0.clientWidth,H=e0.clientHeight;if(W&&H)mk(e0,f(W,H))},qk=(W,H)=>kit(W,H,theme(),Math.max(12,Math.min(18,W/31)));
/* what each node is: k known from a source, s between parts in series, u unknown. m: equations left by mesh current */
const CNT={1:{t:'kuk',m:2,w:'two windows'},2:{t:'usk',m:2,w:'three windows, and the current source gives one'},3:{t:'ku',m:2,w:'three windows, and the dependent source gives one'},4:{t:'kuus',m:3,w:'three windows'}};
const co={c:1,on:[],msg:''};let NP=[];
const sub=j=>Vn('V','ABCD'[j]),need=()=>[...CNT[co.c].t].map((v,j)=>v==='u'?j:-1).filter(j=>j>=0),done=()=>need().every(j=>co.on.includes(j));
function drawCount(){if(!$('ga'))return;const T=CNT[co.c],nn=T.t.length,d9=done();
 pics2('ga',(W,H)=>{const Q=qk(W,H),B0={x:2,y:2,w:W-4,h:H-4},C=CK[co.c],o={hl:0,up:12,nr:1,n1:1,n2:1,n3:1,n4:1,vo:0,a1:co.c===3?1:0,dl:'2I',mg:co.c===2&&d9?1:0},R=sch(Q,B0,C,o);NP=R.N;let O=R.O;R.N.forEach(([x,y],j)=>{const on=co.on.includes(j);O+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="17" fill="none" stroke="${on?Q.c.red:Q.c.blue}" stroke-width="${on?6:2.5}" ${on?'':'stroke-dasharray="5 5"'}/>`+(on?Q.dt(x,y,10,Q.c.red):'')});return Q.w(O)});
 pics2('gb',(W,H)=>{const Q=qk(W,H),{c,tx,rc}=Q,f=Q.fs,w1=Math.min(W*.2,86),h1=w1*.62,x0=W/2-(nn-1)*w1*.58,y1=H*.3;let O=tx(W/2,y1-h1*.5-f*1,'node voltage',{z:1.25,f:c.blue});[...T.t].forEach((v,j)=>{const x=x0+j*w1*1.16,k0=d9||v==='u'&&co.on.includes(j),col=!k0?c.blue:v==='k'?c.gr:v==='s'?c.box:c.red;O+=rc(x-w1/2,y1-h1/2,w1,h1,col,1,'none',0,9)+sbs(Q,x,y1+f*.5,'V','ABCD'[j],{f:k0&&v==='s'?c.ink:c.on,z:1.55});if(k0)O+=tx(x,y1+h1*.5+f*1.25,v==='k'?'source':v==='s'?'series':'own line',{z:.95,f:v==='k'?c.gr:v==='s'?c.ink:c.red})});
  O+=tx(W/2,y1+h1*.5+f*3.1,d9?need().length+' to solve':co.on.length+' marked so far',{z:1.35});const y2=H*.76;/* changed from the page: before the count is done, "mesh current" and "?" are in the soft grey at full strength in place of 0.35 opacity (1.93:1 and 2.26:1) */
  O+=tx(W/2,y2-f*1.5,'mesh current',{z:1.25,f:d9?c.red:c.soft})+tx(W/2,y2+f*.4,d9?T.m+' to solve':'?',{z:1.35,f:d9?c.ink:c.soft})+(d9?tx(W/2,y2+f*2,W<330?'':T.w,{z:W<420?.8:.95}):'');return Q.w(O)});
 mk($('eq2'),`<span>${nn} node voltages</span><span>${d9?`<b>${need().length} unknown</b>`:'how many unknown?'}</span>`);
 mk($('live'),`<span>${co.msg||'Tap every node whose voltage is still unknown. The bottom wire is ground.'}</span>`);
 mk($('nb'),[...T.t].map((v,j)=>`<button data-n="${j}" class="${co.on.includes(j)?'on':''}" aria-pressed="${co.on.includes(j)}">Node ${'ABCD'[j]}</button>`).join(''));$('nb').querySelectorAll('button').forEach(e0=>e0.onclick=()=>{tap(+e0.dataset.n);const b1=$('nb').querySelector(`[data-n="${e0.dataset.n}"]`);if(b1)b1.focus()});
 $('ex').querySelectorAll('[data-c]').forEach(e0=>e0.classList.toggle('on',+e0.dataset.c===co.c))}
function tap(j){const v=CNT[co.c].t[j];if(v==='k')co.msg=`Not that one: a voltage source goes from node ${'ABCD'[j]} to ground, so you know ${sub(j)} already.`;else if(v==='s')co.msg=`Not that one: node ${'ABCD'[j]} is between two parts in series. Add them, and you do not need its voltage.`;
 else if(co.on.includes(j)){co.on=co.on.filter(x=>x!==j);co.msg=''}else{co.on.push(j);co.msg=done()?verdict():`Yes, node ${'ABCD'[j]} is unknown, so it needs its own line. There is another one.`}drawCount()}
const verdict=()=>{const a=need().length,m=CNT[co.c].m;return`<b class="gr">That is all.</b> Node voltage leaves ${a===1?'one unknown':'two unknowns'}, and mesh current leaves ${m===2?'two':'three'}. ${a===1?'Use node voltage, and solve one line.':'Use node voltage, with a 2 by 2 inverse.'}`};
$('ex').querySelectorAll('[data-c]').forEach(e0=>e0.onclick=()=>{co.c=+e0.dataset.c;co.on=[];co.msg='';drawCount()});$('again').onclick=()=>{co.on=[];co.msg='';drawCount()};$('show').onclick=()=>{co.on=need();co.msg=verdict();drawCount()};
$('ga').onpointerdown=e0=>{const q0=$('ga').getBoundingClientRect(),x=e0.clientX-q0.left,y=e0.clientY-q0.top;let b0=-1,m=46;NP.forEach((p0,j)=>{const d0=Math.hypot(p0[0]-x,p0[1]-y);if(d0<m){m=d0;b0=j}});if(b0>=0)tap(b0)};
/* ---------- sources: the inverse holds only the circuit ---------- */
const src9={R:10,l:'decay',r:'decb',msg:''},SN={decay:['4s/(s + 2)',fr('4',z+' + 2')],step:['4',fr('4',z)],off:['0','0'],decb:['2/(s + 1)',fr('2',z+' + 1')],stepb:['2/s',fr('2',z)]};
function drawSrc(){if(!$('p0'))return;const {R}=src9,va=SR[src9.l],vb=SR[src9.r],key=R+src9.l+src9.r,T=14,A9=byInv(R,va,vb),B9=byNode(R,va,vb),pR=curve('m'+key,s0=>A9(s0).i1,T,110),pF=curve('n'+key,s0=>B9(s0).i1,T,110),top9=Math.max(.1,...pR.map(q=>Math.abs(q[1]))),st9=[.05,.1,.2,.5,1,2].find(v=>top9/v<=3.6)||2,Y1=Math.ceil(top9*1.05/st9)*st9;
 const TT9={a:'',a0:'4s + '+R,b:'',nb:R+'s',c:'',nc:''+R,d:R+'s + 3',u:SN[src9.l][0],v:SN[src9.r][0],dt:`${4*R}s² + 12s + ${3*R}`};
 pics2('p0',(W,H)=>{const Q=qk(W,H);return Q.w(mat(Q,{x:2,y:0,w:W-4,h:H},{rs:1,sw:0,sg:1,bs:0,d1:0,d2:0,dt:1},{...TT9,a:TT9.a0,b:TT9.nb,c:TT9.nc},W<520))});
 pics2('p1',(W,H)=>{const Q=qk(W,H);return Q.w(plot(Q,{x:0,y:0,w:W,h:H},{T,y0:-Y1,y1:Y1,sy:st9,sx:2,nm:'i_o in amps',R:1,pR,pF,id:'x'},1))});
 mk($('eq3'),`<span>${IO} = ${fr('1',`${4*R}${z2} + 12${z} + ${3*R}`)} [(4${z} + ${R}) ${src9.l==='decay'?fr('4'+z,z+' + 2'):src9.l==='step'?'4':'0'} + ${R}${z} · ${SN[src9.r][1]}]</span>`);
 mk($('live3'),`<span>${src9.msg||'Yellow: from the inverse. Red: from one node line. Change a source, and watch what stays.'}</span>`);
 $('sR').value=R;$('oR').textContent=R;$('ex3').querySelectorAll('[data-l]').forEach(e0=>e0.classList.toggle('on',e0.dataset.l===src9.l));$('ex3').querySelectorAll('[data-r]').forEach(e0=>e0.classList.toggle('on',e0.dataset.r===src9.r))}
$('sR').oninput=e0=>{src9.R=+e0.target.value;src9.msg='You changed the circuit, so the inverse and its determinant changed. The two ways still agree.';drawSrc()};
$('ex3').querySelectorAll('button').forEach(e0=>e0.onclick=()=>{const l=e0.dataset.l,r0=e0.dataset.r;if(l)src9.l=l;if(r0)src9.r=r0;src9.msg=src9.l==='off'&&src9.r==='off'?'With both sources off there is no current. The inverse is still the same.':'You changed a source. Only the green column changed. The inverse is the same, so one multiplication gives the new current.';drawSrc()});
/* ---------- slide k ---------- */
const dk={k:2};let an4=0;
function drawDep(){if(!$('q8'))return;const k0=dk.k,po=4+2*k0,F9=12*(1+k0)/(2+k0),kt=mn(k0),nn=v0=>mn(+v0.toFixed(2));
 pics2('q8',(W,H)=>{const Q=qk(W,H);return Q.w(sch(Q,{x:2,y:2,w:W-4,h:H-4},CK[3],{hl:0,nr:1,n1:1,n2:1,n3:0,a1:1,vo:1,mg:0,dl:kt+'I'}).O)});
 pics2('q9',(W,H)=>{const Q=qk(W,H),{c,ln,tx,n:nu}=Q,f=Q.fs,h1=H*.72,P9=[...Array(111).keys()].map(j=>{const t=1.2*j/110;return[t,F9*(1-Math.exp(-po*t))]}),G9=P9.map(([t])=>[t,6*(1-Math.exp(-4*t))]);let O=plot(Q,{x:0,y:0,w:W,h:h1},{T:1.2,y0:0,y1:11,sy:2,sx:.2,nm:'v_o in volts',G:1,pG:G9,pF:P9,g:'k = 0',id:'k'},1);
  const y=h1+(H-h1)*.52,x0=f*2.4,x1=W-f*1.4,X=v0=>x1+(x1-x0)*v0/10.6;O+=ln(x0,y,x1+f,y,c.ink,4);for(let v0=-10;v0<=0;v0+=2)O+=ln(X(v0),y-7,X(v0),y+7,c.ink,4)+tx(X(v0),y+f*1.7,mn(v0),{z:.9});const xp=X(-po);O+=ln(xp-10,y-10,xp+10,y+10,c.red,6)+ln(xp-10,y+10,xp+10,y-10,c.red,6)+tx(xp,y-f*1.15,'pole',{f:c.red,z:1.05,halo:1});return Q.w(O)});
 mk($('eq4'),`<span>${VO} = ${F9?fr(nn(24*(1+k0)),`${z}(${z} + ${nn(po)})`):'0'}</span><span>${vo} = ${F9?`${nn(F9)}(1 − ${i('e')}${up('−'+nn(po)+t_)}) ${i('u')}(${t_})`:'0'} V</span>`);
 mk($('live4'),`<span>${k0===-1?`At ${k_} = −1 the source takes away all of ${I}, so the output stays at 0.`:k0===0?'At '+k_+' = 0 there is no dependent source: 6 volts, with the pole at −4.':`The output goes to ${nn(F9)} V. The pole is at −${nn(po)}: ${po>4?'faster':'slower'} than without the source.`}</span>`);$('sk').value=k0;$('ok4').textContent=kt}
$('sk').oninput=e0=>{cancelAnimationFrame(an4);dk.k=+e0.target.value;drawDep()};$('ex4').querySelectorAll('[data-k]').forEach(e0=>e0.onclick=()=>{cancelAnimationFrame(an4);dk.k=+e0.dataset.k;drawDep()});
$('swk').onclick=()=>{cancelAnimationFrame(an4);if(calm){dk.k=3;drawDep();return}const t0=performance.now(),f=t1=>{const u=clip((t1-t0)/6000,0,1);dk.k=Math.round((-1+4*u)*20)/20;drawDep();if(u<1)an4=requestAnimationFrame(f)};an4=requestAnimationFrame(f)};
/* ---------- the student's two ---------- */
const num=s0=>{const v0=String(s0).replace(/\s|V|A/g,'').replace(/[−–]/g,'-');return/^[-+]?(\d+\.?\d*|\.\d+)$/.test(v0)?+v0:null},box=(id,l0,w0)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" data-w="${w0}">`,sq=(b1,b2)=>`(${z2} + ${b1}${z} + ${b2})`;
const TQ=[
 {c:5,s0:{nr:1,n1:1,n2:1,n3:1},t:'Find <i>V</i><sub>B</sub> with one node line.',b:[['a','first number',2],['b','middle coefficient',4],['c','last coefficient',8],['d','final value in volts',6]],
  f:x=>`<span>${VB} = 24(${z} + ${x(0)}) over ${z}(${z2} + ${x(1)}${z} + ${x(2)})</span><br><span>${Vn('v','B')} settles at ${x(3)} V</span>`,
  h:[`Node C is between two parts in series, so the right branch is ${z} + 2. ${VA} = 12/${z}.`,`Node B: ${VB}${bk(fr('1','2')+' + '+fr(z,'4')+' + '+fr('1',z+' + 2'))} − ${VA}${bk(fr('1','2'))} = 0. Multiply every term by 4(${z} + 2).`],
  w:['Look at the top: what is left there after you multiply by 4('+z+' + 2)?','Look at the middle coefficient: 2'+z+' comes from the capacitor, and 2'+z+' from the first resistor.','Look at the last number: 4 from the branch and 4 from the first resistor.','At the end the capacitor is open and the inductor is a wire. That leaves a voltage divider.'],
  s:[`nodes ${VA}, ${VB}; ground: bottom wire; branch: ${z} + 2`,`${VA} = 12/${z}`,`${VB}${bk(fr('1','2')+' + '+fr(z,'4')+' + '+fr('1',z+' + 2'))} − ${VA}${bk(fr('1','2'))} = 0`,`× 4(${z} + 2): ${VB}[2(${z} + 2) + ${z}(${z} + 2) + 4] − 2(${z} + 2)${VA} = 0`,`${mx(['1','0'],[`−2(${z} + 2)`,`${z2} + 4${z} + 8`])} ${mx([VA],[VB])} = ${mx([`12/${z}`],['0'])}`,`(${z2} + 4${z} + 8)${VB} = 24(${z} + 2)/${z}`,`${VB} = 24(${z} + 2)/[${z}(${z2} + 4${z} + 8)]`,`at the end: 12 · 2/(2 + 2) = 6 V`],
  p:{T:4,y0:0,y1:8,sy:2,sx:.5,nm:'v_B in volts',F:s0=>cd(pz([24,48],s0),pz([1,4,8,0],s0)),id:'P0'},y:'Yes. One line, and no inverse.'},
 {c:6,s0:{m1:1,m2:1},t:'Find <i>I</i><sub>2</sub> with mesh current. Clear the fraction first.',b:[['a','middle coefficient',5],['b','last coefficient',6],['c','top number',10]],
  f:x=>`<span>determinant = 2(${z2} + ${x(0)}${z} + ${x(1)})</span><br><span>${I2} = ${x(2)} over the same (${z2} + …)</span>`,
  h:[`Mesh 1: ${I1}(2/${z} + 2) − ${I2}(2) − 10/${z} = 0. Mesh 2: ${I2}(2 + ${z} + 4) − ${I1}(2) = 0. Multiply the whole first line by ${z}, the source too.`,`After that the first row is 2${z} + 2 and −2${z}, with 10 beside it. The determinant is (2${z} + 2)(${z} + 6) − 4${z}. Take out a 2.`],
  w:[`Look at the middle coefficient: (2${z} + 2)(${z} + 6) has 14${z}, and the other diagonal takes away 4${z}.`,'Look at the last number: 2 times 6 is 12, and then take out the 2.',`Look at the top: the bottom row of the inverse is 2 and 2${z} + 2. Multiply it by 10 and 0, and divide by the 2 that you took out.`],
  s:[`${I1}(2/${z} + 2) − ${I2}(2) − 10/${z} = 0`,`${I2}(2 + ${z} + 4) − ${I1}(2) = 0`,`first line × ${z}: (2${z} + 2)${I1} − 2${z+I2} = 10`,`${mx([`2${z} + 2`,`−2${z}`],['−2',`${z} + 6`])} ${mx([I1],[I2])} = ${mx(['10'],['0'])}`,`determinant = (2${z} + 2)(${z} + 6) − 4${z} = 2${z2} + 10${z} + 12`,`= 2(${z2} + 5${z} + 6) = 2(${z} + 2)(${z} + 3)`,`${I2} = [2 · 10 + (2${z} + 2) · 0] / 2(${z2} + 5${z} + 6)`,`${I2} = 10/[(${z} + 2)(${z} + 3)]`,`${r(i('i')+dn('2'))} = 10(${i('e')}${up('−2'+t_)} − ${i('e')}${up('−3'+t_)}) ${i('u')}(${t_}) A`],
  p:{T:3,y0:0,y1:2,sy:.5,sx:.5,nm:'i_2 in amps',F:s0=>cd([10,0],pz([1,5,6],s0)),id:'P1'},y:'Yes. If the source changes now, only the 10 changes.'}];
mk($('qs'),TQ.map((q,j)=>`<div class="q" id="q${j}"><p class="ask">${q.t}</p><div class="pg"></div><div class="m in">${q.f(e0=>box('i'+j+q.b[e0][0],q.b[e0][1],2.8))}</div><div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));
/* changed from the page: the answer boxes' widths, a style attribute on the page, are set here from data-w */
document.querySelectorAll('#qs input[data-w]').forEach(e0=>{e0.style.width=e0.dataset.w+'em'});
const ok=[0,0],hn=[0,0];
function pics(){TQ.forEach((q,j)=>{const e0=$('q'+j).querySelector('.pg'),W=e0.clientWidth,H=e0.clientHeight;if(!W||!H)return;const Q=qk(W,H),w9=ok[j]&&W>380?W*.58:W;mk(e0,Q.w((ok[j]&&W<=380?'':sch(kit(w9,H,theme(),Math.max(11,Math.min(16,w9/28))),{x:0,y:0,w:w9-2,h:H-2},CK[q.c],{hl:0,...q.s0}).O)+(ok[j]?plot(Q,{x:W<=380?0:w9,y:0,w:W<=380?W:W-w9,h:H-4},q.p,1):'')))})}
TQ.forEach((q,j)=>{const R0=$('q'+j),fb=R0.querySelector('.fb'),tell=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)};R0.querySelectorAll('input').forEach(e0=>{e0.addEventListener('input',()=>{tell('');if(ok[j]){ok[j]=0;pics()}save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const D9=e0.target.dataset||{};if(!D9.a)return;if(D9.a==='h'){tell('Hint: '+q.h[Math.min(hn[j]++,1)]);return}
  if(D9.a==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));return}
  const v0=q.b.map(b1=>num($('i'+j+b1[0]).value));if(v0.some(x=>x===null)){tell('Fill in every box with a number first.','no');return}const e1=q.b.findIndex((b1,e2)=>Math.abs(v0[e2]-b1[2])>.05);if(e1>=0){tell(q.w[e1],'no');return}tell(q.y,'ok');ok[j]=1;pics()}});
/* ---- keep the work in this browser ---- */
/* changed from the page: the key names this lecture (the page used its own short key) */
const WORK_KEY='ece2003-c32b-work';
/* changed from the page: stored answers fill the boxes only from a list, each as text of at most 12 characters (the page would spread a stored string over the boxes letter by letter) */
let ready=false;function save(){if(!ready)return;try{localStorage.setItem(WORK_KEY,JSON.stringify([...document.querySelectorAll('#qs input')].map(e0=>e0.value)))}catch(_){}}
try{const v0=JSON.parse(localStorage.getItem(WORK_KEY)||'null');if(Array.isArray(v0))document.querySelectorAll('#qs input').forEach((e0,j)=>e0.value=String(v0[j]??'').slice(0,12))}catch(_){}ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e0=>e0.value='');TQ.forEach((q,j)=>{ok[j]=hn[j]=0;const R0=$('q'+j);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();save()};
const all=()=>{drawCount();drawSrc();drawDep();pics()};
document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','move','aim','dep','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();

}
// ── END THE PAGE ─────────────────────────────────────────────────────────────────────────────────
