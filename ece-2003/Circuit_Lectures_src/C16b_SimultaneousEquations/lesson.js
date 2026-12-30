// ── THE PAGE ─────────────────────────────────────────────────────────────────────────────────────
/* Doug's page "Two equations at once" (artifact version 1798632978-7ecb, 30 Dec 2026), its script as played, in one block:
   the Lecture (148 sentences in eleven parts, played in three sittings and an extra part), Slide it, Aim it and Your turn.
   Changed from the page only where marked "changed from the page" and in these places: mk() in place of the browser's markup parser,
   recorded clips (sayClip/hushClip) in place of the browser's voice, the theme kept (keepTheme), the off-screen sentence
   counter (#lpos) for screen readers and lecture_check, data-q in place of data-p on the three answer buttons of
   Your turn 2 (lecture_check's walker reads data-p as the name of a narrated player), no test object (the page's TT) and no global test handle. */
{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces: row 1 blue, row 2 red, x violet, y orange, the known numbers green ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`;
const sp=c=>h=>`<span class="${c}">${h}</span>`,o=sp('o'),b=sp('b'),r=sp('r'),g=sp('gr'),v=sp('v');
const mx=(...R)=>`<span class="mx">${R.map(w=>`<span>${w.map(q=>`<b>${q}</b>`).join('')}</span>`).join('')}</span>`;
const x=v(i('x')),y=o(i('y')),z=i('z'),j=i('j'),A=i('A'),X=i('X'),K=g(i('K')),AI=A+up('−1'),a_=i('a'),b_=i('b'),c_=i('c'),d_=i('d'),e_=g(i('e')),f_=g(i('f'));
const XY=mx([x],[y]),NA=mx([b('3'),b('1')],[r('1'),r('2')]),NK=mx([g('9')],[g('8')]),NI=mx(['2','−1'],['−1','3']),LA=mx([a_,b_],[c_,d_]),LI=mx([d_,'−'+b_],['−'+c_,a_]),DT=`${a_+d_} − ${b_+c_}`;
const E1=`${b('3')}${x} + ${y} = ${g('9')}`,E2=`${x} + ${r('2')}${y} = ${g('8')}`,F1=`4${x} − ${y} = ${g('10')}`,F2=`−2${x} + 3${y} = ${g('0')}`;
const C1=`(1 + ${j}2)${x} − ${j+y} = ${g('6')}`,C2=`−${j+x} + (1 + ${j})${y} = ${g('0')}`,CA=mx([`1 + ${j}2`,'−'+j],['−'+j,`1 + ${j}`]),CI=mx([`1 + ${j}`,j],[j,`1 + ${j}2`]);


const M2=(q,w)=>mx([b(q[0]),b(q[1])],[r(q[2]),r(q[3])]),IA=(d0,...q)=>`${AI} = ${fr('1',d0)} ${mx([q[0],q[1]],[q[2],q[3]])}`,T_='determinant';
/* ---------- the lines that stay beside the picture. [part, id, line, step] ---------- */
const D=[
[1,'l1',E1],[1,'l2',E2],[1,'l3',`${x} = 2,&ensp;${y} = 3`],[1,'l4',`check:&ensp;3(2) + 3 = 9`],[1,'l5',`check:&ensp;2 + 2(3) = 8`],
[2,'e1',E1],[2,'e2',E2],[2,'e3',`6${x} + 2${y} = 18`],[2,'e4',`5${x} = 10`],[2,'e5',`${x} = 2`],[2,'e6',`2 + 2${y} = 8`],[2,'e7',`2${y} = 6`],[2,'e8',`${y} = 3`],
[4,'v0',`${A} ${X} = ${K}`],[4,'v1',`${X} = ${AI} ${K}`],[4,'v2',a_+d_,2],[4,'v3',b_+c_,3],[4,'v4',`${T_} = ${DT}`,4],[4,'v5',`swap ${a_} and ${d_}`,5],[4,'v6',`−${b_} and −${c_}`,6],[4,'v7',`${AI} = ${fr('1',DT)} ${LI}`,7],
[5,'x0',`${E1},&ensp;${E2}`],[5,'x1',`${A} = ${NA},&ensp;${K} = ${NK}`,1],[5,'x2',`3 × 2 = 6`,2],[5,'x3',`1 × 1 = 1`,3],[5,'x4',`${T_} = 6 − 1 = 5`,4],[5,'x5',`swap 3 and 2`,5],[5,'x6',`1 and 1 become −1 and −1`,6],[5,'x7',IA('5','2','−1','−1','3'),7],[5,'x8',`${x} = (18 − 8)/5 = 2`,8],[5,'x9',`${y} = (−9 + 24)/5 = 3`,8],
[6,'s0',`${F1},&ensp;${F2}`],[6,'s1',`${A} = ${mx([b('4'),b('−1')],[r('−2'),r('3')])},&ensp;${K} = ${mx([g('10')],[g('0')])}`,1],[6,'s2',`4 × 3 = 12`,2],[6,'s3',`(−1)(−2) = 2`,3],[6,'s4',`${T_} = 12 − 2 = 10`,4],[6,'s5',`swap 4 and 3`,5],[6,'s6',`−1 and −2 become 1 and 2`,6],[6,'s7',IA('10','3','1','2','4'),7],[6,'s8',`${x} = (30 + 0)/10 = 3`,8],[6,'s9',`${y} = (20 + 0)/10 = 2`,8],
[7,'z0',`${x} + 2${y} = 8,&ensp;2${x} + 4${y} = 10`],[7,'z1',`${A} = ${mx([b('1'),b('2')],[r('2'),r('4')])}`,1],[7,'z2','1 × 4 = 4',2],[7,'z3','2 × 2 = 4',3],[7,'z4',`${T_} = 4 − 4 = 0: stop`,4],[7,'z5','parallel lines: no solution'],[7,'z6',`first one doubled:&ensp;2${x} + 4${y} = 16`],[7,'z7','with 16: the same line, any point'],
[8,'c0',`${C1}<br>${C2}`],[8,'c1',`${A} = ${CA},&ensp;${K} = ${mx([g('6')],[g('0')])}`,1],[8,'c2',`(1 + ${j}2)(1 + ${j}) = −1 + ${j}3`,2],[8,'c3',`(−${j})(−${j}) = −1`,3],[8,'c4',`${T_} = ${j}3`,4],[8,'c5',`swap 1 + ${j}2 and 1 + ${j}`,5],[8,'c6',`−${j} and −${j} become ${j} and ${j}`,6],[8,'c7',`${AI} = ${fr('1',j+'3')} ${CI}`,7],[8,'c8',`${x} = 2 − ${j}2`,8],[8,'c9',`${y} = 2`,8]];

/* ---------- the script: one entry = one spoken sentence, one step, one picture. n: step number, h: extra hold ---------- */
const Z={bd:0,st1:0,st2:0,nm:0,gx:0,l1:0,l2:0,a1:3,b1:1,e1:9,a2:1,b2:2,e2:8,run:0,rn:0,cr:0,dr:0,l3:0,a3:1,b3:2,e3:8,l4:0,a4:3,b4:1,e4:9,mb:0,fl:0,sw:0,sq:0,ax:0,iv:0,cs:1,rt:0,sg:0,sn:0,d1:0,d2:0,dt:0,dv:0,id:0,ml:0,ms:2,m1:0,m2:0,cx:0,ar:0,xr:2,xi:0,yr:1,yi:0,sm:0,k1:0,k2:0,k3:0,k4:0};
const G={gx:1,l1:1,l2:1,cr:1},MB={mb:1,fl:1},V={iv:1,cs:1},VN={iv:1,cs:2},SG={iv:1,cs:3},DD={d1:1,d2:1,dt:1},VV={...DD,rt:1,sg:1,sn:1,dv:1},ZZ={gx:1,l1:1,l2:1,a1:1,b1:2,e1:8,a2:2,b2:4,e2:10},ZM={iv:1,cs:5},CV={iv:1,cs:4},CX={cx:1},SM={sm:1},X5={l3:1,a3:5,b3:0,e3:10},GS={...G,a1:4,b1:-1,e1:10,a2:-2,b2:3,e2:0};
const PARTS=['History','Lines','Elimination','Matrix','Inverse','Example 1','Example 2','Example 3','Example 4','Summary','Why it works'],SIT=[[0,2,'Two lines'],[3,7,'The matrix'],[8,9,'Complex numbers'],[10,10,'Extra']],HEAD={4:'The inverse, in letters',5:'Example 1: the same two lines',6:'Example 2: minus signs',7:'Example 3: zero determinant',8:'Example 4: complex numbers'};
const n=(k0,h=0)=>({n:k0,h}),q1=(...a)=>a;
/* one sentence: s(part, caption, equations, lit, lines, picture, animation, from, extra); the voice text comes from the caption unless it is given */
const say=t=>t.replace(/(\d)<i>/g,'$1 <i>').replace(/\b0\b/g,'zero').replace(/<i>A X<\/i>/g,'Ay ex').replace(/<i>x<\/i>/g,'ex').replace(/<i>y<\/i>/g,'why').replace(/<i>z<\/i>/g,'zee').replace(/<i>a<\/i>/g,'ay').replace(/<i>b<\/i>/g,'bee').replace(/<i>c<\/i>/g,'see').replace(/<i>d<\/i>/g,'dee').replace(/<i>e<\/i>/g,'ee').replace(/<i>f<\/i>/g,'eff').replace(/<i>j<\/i>/g,'jay ').replace(/<i>A<\/i>/g,'Ay').replace(/<i>X<\/i>/g,'ex').replace(/<i>K<\/i>/g,'kay').replace(/ +/g,' ').replace(/ ([.,:?])/g,'$1').replace(/:/g,'.').replace(/2,000/g,'2 thousand').replace(/1850/g,'18 50').replace(/1858/g,'18 58').replace(/’/g,"'").replace(/\. ([a-z])/g,(m,c)=>'. '+c.toUpperCase());
const s=(pt,cap,eq,lit,ln,pic,an,fr0,ex)=>[pt,cap,(ex&&ex.n&&!ex.q?'Step '+ex.n+'. ':'')+((ex&&ex.v)||say(cap)),eq,lit,ln,pic,an||null,fr0||null,ex||{}];
const nq=(k0,h=0)=>({n:k0,h,q:1});
const xx=i('x'),yy=i('y'),DA=p('a','',`${b(a_)}${x} + ${b(b_)}${y} = ${e_}`),DB=p('b','',`${r(c_)}${x} + ${r(d_)}${y} = ${f_}`);
const S=[
s(0,'About 2,000 years ago, a Chinese book, the Nine Chapters, solved three equations in three unknowns on a counting board.',[p('a','',`3${xx} + 2${yy} + ${z} = 39`),p('b','',`2${xx} + 3${yy} + ${z} = 34`),p('c','',`${xx} + 2${yy} + 3${z} = 26`)],'a b c','',{bd:1}),
s(0,'Each column of the board is one equation. It holds only the numbers, and the unknowns are not written.',[p('a','','3'),p('b','','2'),p('c','','1'),p('d','','39')],'a b c d','',{bd:1}),
s(0,'Take 3 times equation 2, minus 2 times equation 1, and the first number becomes zero.',[p('a','','3(2) − 2(3) = 0'),p('b','',`5${yy} + ${z} = 24`)],'a b','',{bd:1,st1:1},{st1:[2600,1700]}),
s(0,'They went on like this, column by column, until one column had a single unknown left. We will do every step ourselves, with two unknowns.',[p('a','',`36${z} = 99`)],'a','',{bd:1,st1:1,st2:1},{st2:[500,1700]}),
s(0,'In 1850 a box of numbers like this was named a matrix.',[p('a','','matrix, 1850')],'a','',{bd:1,st1:1,st2:1,nm:.5}),
s(0,'And in 1858 Arthur Cayley gave the rules for working with the whole box at once.',[p('a','','Cayley, 1858')],'a','',{bd:1,st1:1,st2:1,nm:1},null,null,{h:1200}),

s(1,'We start with two equations in two unknowns, <i>x</i> and <i>y</i>. The other six letters stand for numbers.',[DA,DB],'a b','',{gx:1}),
s(1,'Here is the first equation: 3<i>x</i> plus <i>y</i> equals 9.',[p('a','',E1)],'a','l1',{gx:1}),
s(1,'If <i>x</i> is 0, then <i>y</i> must be 9. If <i>x</i> is 3, then <i>y</i> must be 0.',[p('a','','3(0) + 9 = 9'),p('b','','3(3) + 0 = 9')],'a b','l1',{gx:1,run:1,rn:1},{rn:[3600,1300]}),
s(1,'All the points that make it true form a straight line.',[p('a','',E1)],'a','l1',{gx:1,l1:1,run:1,rn:0},{l1:[400,1800],rn:[600,3000]}),
s(1,'The 3 and the 1 in front of <i>x</i> and <i>y</i> are the coefficients. They set the direction of the line.',[p('a','',b('3'))+x+' + '+p('b','',b('1'))+y+` = ${g('9')}`],'a b','l1',{gx:1,l1:1}),
s(1,'Change the 9 on the right side, and the line slides, but its direction stays the same.',[`${b('3')}${x} + ${y} = `+p('a','',g('9'))],'a','l1',{gx:1,l1:1,e1:9},{e1:[600,5200,1]},{e1:-3}),
s(1,'The second equation, <i>x</i> plus 2<i>y</i> equals 8, is a second line.',[p('a','',E2)],'a','l2',{gx:1,l1:1,l2:1,e2:-2},{l2:[600,900]},{e2:-2}),
s(1,'Slide it in, and the two lines cross.',[`${x} + ${r('2')}${y} = `+p('a','',g('8'))],'a','l2',{gx:1,l1:1,l2:1,e2:8,cr:1},{e2:[300,3600],cr:[3900,600]}),
s(1,'Only the crossing is on both lines, so only the crossing makes both equations true.',[p('a','',E1),p('b','',E2)],'a b','l1 l2',{...G}),
s(1,'Read it from the axes: <i>x</i> is 2, and <i>y</i> is 3. That is the solution.',[p('a','',`${x} = 2`),p('b','',`${y} = 3`)],'a b','l3',{...G,dr:1},{dr:[900,1300]}),
s(1,'Check the first equation: 3 times 2 is 6, and 6 plus 3 is 9.',[p('a','','3(2) + 3 = 6 + 3 = 9')],'a','l4',{...G,dr:1}),
s(1,'Check the second one: 2 plus 2 times 3 is 8. Both are true.',[p('a','','2 + 2(3) = 2 + 6 = 8')],'a','l5',{...G,dr:1},null,null,{h:2200}),

s(2,'A graph is not always at hand, and it is not exact. So find the same crossing with algebra.',[p('a','',E1),p('b','',E2)],'a b','e1 e2',{...G}),
s(2,'The idea is to get rid of one unknown. That is called elimination. We will get rid of <i>y</i>.',[`3${x} + `+p('a','',y)+' = 9',`${x} + `+p('b','','2'+y)+' = 8'],'a b','e1 e2',{...G}),
s(2,'The second equation has 2<i>y</i>, so multiply every term of the first one by 2. That gives 2<i>y</i> there too.',[p('a','',`6${x} + 2${y} = 18`)],'a','e3',{...G}),
s(2,'The line has not moved. Both sides were doubled, so the same points make it true.',[`3${x} + ${y} = 9`,p('a','',`6${x} + 2${y} = 18`)],'a','e3',{...G}),
s(2,'Now we may subtract the second equation from this one. At the crossing both are true, so we take equal amounts from both sides.',[p('a','',`6${x} + 2${y} = 18`)+' minus '+p('b','',`${x} + 2${y} = 8`)],'a b','e3 e2',{...G}),
s(2,'Term by term: 6<i>x</i> minus <i>x</i> is 5<i>x</i>.',[p('a','',`6${x} − ${x} = 5${x}`)],'a','e3 e2',{...G}),
s(2,'2<i>y</i> minus 2<i>y</i> is zero, so <i>y</i> is gone.',[p('a','',`2${y} − 2${y} = 0`)],'a','e3 e2',{...G}),
s(2,'And 18 minus 8 is 10. What is left is 5<i>x</i> equals 10.',[p('a','','18 − 8 = 10'),p('b','',`5${x} = 10`)],'a b','e4',{...G,...X5,a3:1,b3:2,e3:8}),
s(2,'The new equation is a new line, and it goes through the same crossing. Watch the red line turn until <i>y</i> is gone. It stands straight up.',[p('a','',`5${x} = 10`)],'a','e4',{...G,...X5},{a3:[4300,3800],b3:[4300,3800],e3:[4300,3800]},{l3:1,a3:1,b3:2,e3:8}),
s(2,'Divide both sides by 5, and <i>x</i> is 2.',[p('a','',`${x} = 10/5 = 2`)],'a','e5',{...G,...X5}),
s(2,'Put that 2 into the second equation, in place of <i>x</i>.',[p('a','',`2 + 2${y} = 8`)],'a','e6',{...G,...X5}),
s(2,'Subtract 2 from both sides: 2<i>y</i> is 6.',[p('a','',`2${y} = 8 − 2 = 6`)],'a','e7',{...G,...X5}),
s(2,'Divide by 2, and <i>y</i> is 3. It is the same crossing that we saw on the graph.',[p('a','',`${y} = 6/2 = 3`)],'a','e8',{...G,...X5,l4:1,a4:0,b4:5,e4:15,dr:1},{l4:[1200,300],a4:[1500,2400],b4:[1500,2400],e4:[1500,2400]}),
s(2,'Remember the 5 in 5<i>x</i> equals 10. It will come back.',[p('a','','5')+`${x} = 10`],'a','e4',{...G,...X5,l4:1,a4:0,b4:5,e4:15,dr:1},null,null,{h:2200}),

s(3,'Look back at that work. We only used the numbers. The letters <i>x</i> and <i>y</i> just marked the columns.',[p('a','',E1),p('b','',E2)],'a b','',{mb:1}),
s(3,'So put the four coefficients in a box. The old board used a column for each equation. Today we use a row. This is the matrix <i>A</i>.',[`${A} = `+p('a','',NA)],'a','',{...MB},{fl:[600,2800]}),
s(3,'The two unknowns go in a column, called <i>X</i>.',[`${X} = `+p('a','',XY)],'a','',{...MB},null,null,{v:'The two unknowns go in a column, called capital ex.'}),
s(3,'The known numbers, 9 and 8, go in a column <i>K</i>.',[`${K} = `+p('a','',NK)],'a','',{...MB}),
s(3,'Now read it back. To multiply, go across a row of <i>A</i> and down the column <i>X</i>.',[p('a','',NA)+' '+p('b','',XY)+' = '+NK],'a b','',{...MB,sw:.45},{sw:[1500,2600,1]},null,{v:'Now read it back. To multiply, go across a row of Ay, and down the column of unknowns.'}),
s(3,'Row 1: 3 times <i>x</i>, plus 1 times <i>y</i>, equals 9. That is the first equation again.',[p('a','',`${b('3')} · ${x} + ${b('1')} · ${y} = ${g('9')}`)],'a','',{...MB,sw:1},{sw:[600,2600,1]}),
s(3,'Row 2: 1 times <i>x</i>, plus 2 times <i>y</i>, equals 8. That is the second one.',[p('a','',`${r('1')} · ${x} + ${r('2')} · ${y} = ${g('8')}`)],'a','',{...MB,sq:1},{sq:[600,3000,1]}),
s(3,'So the two equations are now one short equation: <i>A X</i> equals <i>K</i>.',[p('a','',`${A} ${X} = ${K}`)],'a','',{...MB,ax:1},null,null,{h:1800}),

s(4,'How do you solve <i>A X</i> equals <i>K</i>? With plain numbers, 5<i>x</i> equals 10, you multiply both sides by 1 over 5.',[p('a','',`${fr('1','5')} · 5${x} = ${fr('1','5')} · 10`)],'a','v0',{...MB,ax:1}),
s(4,'1 over 5 times 5 is 1, and <i>x</i> stands alone.',[p('a','',`1 · ${x} = 2`)],'a','v0',{...MB,ax:1}),
s(4,'A matrix has a partner that does the same job. It is called the inverse, and it is written <i>A</i> with a small negative 1.',[p('a','',AI)],'a','v0',{...V}),
s(4,'Multiply both sides by the inverse, and <i>X</i> stands alone. The order matters: the inverse goes in front of <i>K</i>.',[p('a','',`${X} = ${AI} ${K}`)],'a','v1',{...V},null,null,{v:'Multiply both sides by the inverse, and the unknowns stand alone. The order matters. The inverse goes in front of kay.',h:600}),
s(4,'For a 2 by 2 matrix there is a short recipe. Here it is in letters first. Step 1 is to write down the matrix.',[`${A} = `+p('a','',LA)],'a','v1',{...V},null,null,nq(1)),
s(4,'Multiply the two numbers on the main diagonal, <i>a</i> and <i>d</i>.',[p('a','',`${a_} × ${d_}`)],'a','v2',{...V,d1:1},{d1:[2200,900]},null,n(2)),
s(4,'Multiply the two numbers on the other diagonal, <i>b</i> and <i>c</i>.',[p('a','',`${b_} × ${c_}`)],'a','v3',{...V,d1:1,d2:1},{d2:[2200,900]},null,n(3)),
s(4,'Subtract the second product from the first. This number is called the determinant.',[p('a','',`${a_+d_} − ${b_+c_}`)],'a','v4',{...V,...DD},{dt:[1200,800]},null,n(4,600)),
s(4,'Now build the inverse. Swap <i>a</i> and <i>d</i>, the two numbers on the main diagonal.',[p('a','',mx([d_,b_],[c_,a_]))],'a','v5',{...V,...DD,rt:1,sg:1},{rt:[200,700],sg:[2600,1900]},null,n(5)),
s(4,'Change the signs of the other two, <i>b</i> and <i>c</i>. They stay where they are.',[p('a','',LI)],'a','v6',{...V,...DD,rt:1,sg:1,sn:1},{sn:[1600,1500]},null,n(6)),
s(4,'Put 1 over the determinant in front. It divides every number in the box, and we can leave that division for the end.',[`${AI} = `+p('a','',fr('1',DT))+' '+LI],'a','v7',{...V,...VV},{dv:[1300,800]},null,n(7)),
s(4,'Multiply by <i>K</i>, the column <i>e</i> and <i>f</i>. Go across the top row: <i>d</i> times <i>e</i>, minus <i>b</i> times <i>f</i>. That gives <i>x</i>.',[`${LI} ${mx([e_],[f_])}`,p('a','',`${x} = ${fr(`${d_+e_} − ${b_+f_}`,DT)}`)],'a','v1',{...V,...VV},null,null,n(8,600)),
s(4,'Go across the bottom row: negative <i>c</i> times <i>e</i>, plus <i>a</i> times <i>f</i>. That gives <i>y</i>.',[`${LI} ${mx([e_],[f_])}`,p('a','',`${y} = ${fr(`−${c_+e_} + ${a_+f_}`,DT)}`)],'a','v1',{...V,...VV},null,null,nq(8,1800)),

s(5,'Example 1 is the same two equations, so we already know the answer: 2 and 3.',[p('a','',E1),p('b','',E2)],'a b','x0',{...G,dr:1}),
s(5,'Write the coefficients in <i>A</i>, and the known numbers in <i>K</i>.',[`${A} = `+p('a','',NA),`${K} = `+p('b','',NK)],'a b','x1',{...VN},null,null,n(1)),
s(5,'Multiply the main diagonal: 3 times 2 is 6.',[p('a','','3 × 2 = 6')],'a','x2',{...VN,d1:1},{d1:[900,900]},null,n(2)),
s(5,'Multiply the other diagonal: 1 times 1 is 1.',[p('a','','1 × 1 = 1')],'a','x3',{...VN,d1:1,d2:1},{d2:[900,900]},null,n(3)),
s(5,'Subtract: 6 minus 1 is 5. The determinant is 5.',[p('a','','6 − 1 = 5')],'a','x4',{...VN,...DD},{dt:[900,800]},null,n(4)),
s(5,'And there is the 5 from elimination, in 5<i>x</i> equals 10.',[p('a','','5')+`${x} = 10`],'a','x4',{...VN,...DD},null,null,nq(4)),
s(5,'Swap the 3 and the 2.',[p('a','',mx(['2','1'],['1','3']))],'a','x5',{...VN,...DD,rt:1,sg:1},{rt:[100,600],sg:[900,1900]},null,n(5)),
s(5,'Change the signs of the other two. Both 1s become negative 1.',[p('a','',NI)],'a','x6',{...VN,...DD,rt:1,sg:1,sn:1},{sn:[1500,1500]},null,{n:6,v:'Change the signs of the other two. Both ones become negative 1.'}),
s(5,'Put 1 over 5 in front. That is the inverse.',[`${AI} = `+p('a','',fr('1','5'))+' '+NI],'a','x7',{...VN,...VV},{dv:[900,800]},null,n(7,600)),
s(5,'Now multiply the inverse by <i>K</i>. For <i>x</i>, go across the top row. 2 times 9 is 18.',[`${XY} = ${fr('1','5')} ${NI} ${NK}`,p('a','','2 · 9 = 18')],'a','x7',{ml:1,m1:.3},{m1:[3200,900,1]},null,n(8)),
s(5,'Negative 1 times 8 is negative 8.',[`${XY} = ${fr('1','5')} ${NI} ${NK}`,p('a','','−1 · 8 = −8')],'a','x7',{ml:1,m1:.6},{m1:[500,900,1]},null,nq(8)),
s(5,'18 minus 8 is 10, and 10 over 5 is 2. So <i>x</i> is 2.',[p('a','',`${x} = (18 − 8)/5 = 10/5 = 2`)],'a','x8',{ml:1,m1:1},{m1:[900,2200,1]},null,nq(8)),
s(5,'For <i>y</i>, go across the bottom row. Negative 1 times 9 is negative 9.',[`${XY} = ${fr('1','5')} ${NI} ${NK}`,p('a','','−1 · 9 = −9')],'a','x8',{ml:1,m1:1,m2:.3},{m2:[2600,900,1]},null,nq(8)),
s(5,'3 times 8 is 24.',[`${XY} = ${fr('1','5')} ${NI} ${NK}`,p('a','','3 · 8 = 24')],'a','x8',{ml:1,m1:1,m2:.6},{m2:[300,900,1]},null,nq(8)),
s(5,'Negative 9 plus 24 is 15, and 15 over 5 is 3. So <i>y</i> is 3.',[p('a','',`${y} = (−9 + 24)/5 = 15/5 = 3`)],'a','x9',{ml:1,m1:1,m2:1},{m2:[900,2400,1]},null,nq(8)),
s(5,'This is the same crossing, 2 and 3, that we had from the graph and from elimination.',[p('a','',`${x} = 2`),p('b','',`${y} = 3`)],'a b','x8 x9',{...G,dr:1},null,null,{h:1600}),
s(5,'Why bother with an inverse? In a circuit, <i>K</i> holds the sources, and <i>K</i> is not in the inverse.',[`${X} = `+p('a','',`${fr('1','5')} ${NI}`)+' '+NK],'a','x7',{...G,dr:1}),
s(5,'So change <i>K</i> to 4 and 3. The lines slide, but the inverse stays the same.',[`${X} = ${fr('1','5')} ${NI} `+p('a','',mx([g('4')],[g('3')]))],'a','x7',{...G,dr:1,e1:4,e2:3},{e1:[2200,2800],e2:[2200,2800]},{e1:9,e2:8}),
s(5,'Only step 8 is done again: 8 minus 3 is 5, and 5 over 5 is 1. So <i>x</i> is 1.',[p('a','',`${x} = (2 · 4 − 1 · 3)/5 = 1`)],'a','x7',{...G,dr:1,e1:4,e2:3},null,null,nq(8)),
s(5,'And negative 4 plus 9 is 5, over 5 is 1. So <i>y</i> is 1 too.',[p('a','',`${y} = (−1 · 4 + 3 · 3)/5 = 1`)],'a','x7',{...G,dr:1,e1:4,e2:3},null,null,nq(8,2200)),

s(6,'Example 2 has minus signs: 4<i>x</i> minus <i>y</i> equals 10, and negative 2<i>x</i> plus 3<i>y</i> equals 0.',[p('a','',F1),p('b','',F2)],'a b','s0',{gx:1,l1:1,l2:1,a1:4,b1:-1,e1:10,a2:-2,b2:3,e2:0}),
s(6,'Write <i>A</i> and <i>K</i>. Keep every sign with its number. Minus <i>y</i> means negative 1.',[`${A} = `+p('a','',mx([b('4'),b('−1')],[r('−2'),r('3')])),`${K} = `+p('b','',mx([g('10')],[g('0')]))],'a b','s1',{...SG},null,null,n(1)),
s(6,'Main diagonal: 4 times 3 is 12.',[p('a','','4 × 3 = 12')],'a','s2',{...SG,d1:1},{d1:[600,900]},null,n(2)),
s(6,'Other diagonal: negative 1 times negative 2 is positive 2.',[p('a','','(−1)(−2) = +2')],'a','s3',{...SG,d1:1,d2:1},{d2:[600,900]},null,n(3)),
s(6,'Subtract: 12 minus 2 is 10. We always subtract, whatever the signs were.',[p('a','','12 − 2 = 10')],'a','s4',{...SG,...DD},{dt:[700,800]},null,n(4)),
s(6,'Swap the 4 and the 3.',[p('a','',mx(['3','−1'],['−2','4']))],'a','s5',{...SG,...DD,rt:1,sg:1},{rt:[100,600],sg:[900,1900]},null,n(5)),
s(6,'Change the signs of the other two. Negative 1 becomes 1, and negative 2 becomes 2.',[p('a','',mx(['3','1'],['2','4']))],'a','s6',{...SG,...DD,rt:1,sg:1,sn:1},{sn:[1500,1500]},null,n(6)),
s(6,'Put 1 over 10 in front.',[`${AI} = `+p('a','',fr('1','10'))+' '+mx(['3','1'],['2','4'])],'a','s7',{...SG,...VV},{dv:[700,800]},null,n(7)),
s(6,'Multiply by <i>K</i>. Top row: 3 times 10 is 30, and 1 times 0 is 0.',[`3 · 10 + 1 · 0 = `+p('a','','30')],'a','s7',{ml:1,ms:3,m1:.6},{m1:[2200,2600,1]},null,n(8)),
s(6,'30 over 10 is 3, so <i>x</i> is 3.',[p('a','',`${x} = 30/10 = 3`)],'a','s8',{ml:1,ms:3,m1:1},{m1:[500,1400,1]},null,nq(8)),
s(6,'Bottom row: 2 times 10 is 20, and 4 times 0 is 0.',[`2 · 10 + 4 · 0 = `+p('a','','20')],'a','s8',{ml:1,ms:3,m1:1,m2:.6},{m2:[1200,2600,1]},null,nq(8)),
s(6,'20 over 10 is 2, so <i>y</i> is 2.',[p('a','',`${y} = 20/10 = 2`)],'a','s9',{ml:1,ms:3,m1:1,m2:1},{m2:[500,1400,1]},null,nq(8)),
s(6,'Check both: 12 minus 2 is 10, and negative 6 plus 6 is 0. The lines cross at 3 and 2.',[p('a','','4(3) − 2 = 10'),p('b','','−2(3) + 3(2) = 0')],'a b','s8 s9',{...GS,dr:1},{dr:[3000,900]},null,{h:2600}),

s(7,'Example 3: <i>x</i> plus 2<i>y</i> equals 8, and 2<i>x</i> plus 4<i>y</i> equals 10.',[p('a','',`${x} + 2${y} = ${g('8')}`),p('b','',`2${x} + 4${y} = ${g('10')}`)],'a b','z0',{...ZM}),
s(7,'Write the matrix: 1, 2 in the first row, and 2, 4 in the second.',[`${A} = `+p('a','',mx([b('1'),b('2')],[r('2'),r('4')]))],'a','z1',{...ZM},null,null,n(1)),
s(7,'Main diagonal: 1 times 4 is 4.',[p('a','','1 × 4 = 4')],'a','z2',{...ZM,d1:1},{d1:[600,900]},null,n(2)),
s(7,'Other diagonal: 2 times 2 is also 4.',[p('a','','2 × 2 = 4')],'a','z3',{...ZM,d1:1,d2:1},{d2:[600,900]},null,n(3)),
s(7,'Subtract: 4 minus 4 is 0. The determinant is zero, and this is where we stop.',[p('a','','4 − 4 = 0')],'a','z4',{...ZM,...DD},{dt:[700,800]},null,n(4,600)),
s(7,'The next steps would divide by zero, which is not possible. This matrix has no inverse.',[p('a','r',`${AI} = ${fr('1','0')} ?`)],'a','z4',{...ZM,...DD},null,null,nq(4)),
s(7,'The picture shows why. The two lines have the same direction, so they never cross. There is no solution.',[p('a','',`${x} + 2${y} = ${g('8')}`),p('b','',`2${x} + 4${y} = ${g('10')}`)],'a b','z5',{...ZZ}),
s(7,'You can see it without a graph too. Double the first equation: 2<i>x</i> plus 4<i>y</i> is 16.',[p('a','',`2${x} + 4${y} = 16`)],'a','z6',{...ZZ}),
s(7,'But the second equation says that 2<i>x</i> plus 4<i>y</i> is 10. Both cannot be true.',[p('a','r','16 is not 10')],'a','z6',{...ZZ}),
s(7,'Now change that 10 to 16, and the second line slides until it lies on the first.',[`${x} + 2${y} = ${g('8')}`,`2${x} + 4${y} = `+p('a','',g('16'))],'a','z7',{...ZZ,e2:16},{e2:[900,3400]}),
s(7,'The second equation is only the first one doubled, so every point on the line makes both true. There is no single answer.',[p('a','',`${x} + 2${y} = 8,&ensp;any point`)],'a','z7',{...ZZ,e2:16,run:1,rn:1},{run:[300,300],rn:[700,5200]}),
s(7,'So look at the determinant first. If it is zero, there is no single answer, and the recipe stops.',[p('a','',`${DT} = 0`)],'a','z4',{...ZZ,e2:16},null,null,{h:600}),
s(7,'Then multiply one equation, as we just did, to see which it is: parallel lines, or the same line.',[p('a','','no solution'),p('b','','any point on the line')],'a b','z5 z7',{...ZZ,e2:16},null,null,{h:2600}),

s(8,'Example 4 is the kind that an AC circuit gives. <i>x</i> and <i>y</i> can be two currents, <i>A</i> holds the impedances, and <i>K</i> holds the sources.',[p('a','',C1),p('b','',C2)],'a b','c0',{...CX}),
s(8,'We cannot draw lines for complex numbers. Instead, every product is an arrow, and the two arrows add from tip to tail.',[p('a','',`(1 + ${j}2)${x} + (−${j})${y}`)+' = '+g('6')],'a','c0',{...CX,ar:1},{ar:[3600,3400,1]}),
s(8,'In each equation, the last tip must land on the known number: 6 in the first, and 0 in the second.',[p('a','',g('6')),p('b','',g('0'))],'a b','c0',{...CX,ar:1}),
s(8,'The arrows you see are only a guess: <i>x</i> is 2, and <i>y</i> is 1.',[p('a','',`${x} = 2`),p('b','',`${y} = 1`)],'a b','c0',{...CX,ar:1}),
s(8,'Look where the arrows end. Equation 1 ends at 2 plus <i>j</i>3, not at 6. Equation 2 ends at 1 minus <i>j</i>, not at 0.',[p('a','r',`2 + ${j}3`)+' is not '+g('6'),p('b','r',`1 − ${j}`)+' is not '+g('0')],'a b','c0',{...CX,ar:1}),
s(8,'Guessing could take all night. The same eight steps will find it.',[p('a','',`${A} ${X} = ${K}`)],'a','c0',{...CX,ar:1},null,null,{h:600}),
s(8,'Write <i>A</i> and <i>K</i>.',[`${A} = `+p('a','',CA),`${K} = `+p('b','',mx([g('6')],[g('0')]))],'a b','c1',{...CV},null,null,n(1)),
s(8,'Main diagonal: 1 plus <i>j</i>2, times 1 plus <i>j</i>. Multiply out all four products.',[p('a','',`(1 + ${j}2)(1 + ${j})`)+` = `+p('b','',`1 + ${j} + ${j}2 + ${j}${up('2')}2`)],'a b','c1',{...CV,d1:.4},{d1:[600,900]},null,n(2)),
s(8,'<i>j</i> squared is negative 1, so <i>j</i> squared times 2 is negative 2.',[`1 + ${j} + ${j}2 `+p('a','','− 2')],'a','c1',{...CV,d1:.4},null,null,nq(2)),
s(8,'1 minus 2 is negative 1, and <i>j</i> plus <i>j</i>2 is <i>j</i>3. So the product is negative 1 plus <i>j</i>3.',[p('a','',`−1 + ${j}3`)],'a','c2',{...CV,d1:1},{d1:[3800,900]},null,nq(2)),
s(8,'Other diagonal: negative <i>j</i> times negative <i>j</i> is <i>j</i> squared, and that is negative 1.',[p('a','',`(−${j})(−${j}) = ${j}${up('2')} = −1`)],'a','c3',{...CV,d1:1,d2:1},{d2:[2800,900]},null,n(3)),
s(8,'Subtract: taking away negative 1 is the same as adding 1.',[`−1 + ${j}3 − (−1) = −1 + ${j}3 `+p('a','','+ 1')],'a','c3',{...CV,d1:1,d2:1},null,null,n(4)),
s(8,'Negative 1 plus 1 is zero, so the determinant is <i>j</i>3. It is not zero, and we can go on.',[p('a','',`${T_} = ${j}3`)],'a','c4',{...CV,...DD},{dt:[1500,800]},null,nq(4)),
s(8,'Swap the two numbers on the main diagonal.',[p('a','',mx([`1 + ${j}`,'−'+j],['−'+j,`1 + ${j}2`]))],'a','c5',{...CV,...DD,rt:1,sg:1},{rt:[100,600],sg:[900,1900]},null,n(5)),
s(8,'Change the signs of the other two. Both negative <i>j</i> become plus <i>j</i>.',[p('a','',CI)],'a','c6',{...CV,...DD,rt:1,sg:1,sn:1},{sn:[1500,1500]},null,n(6)),
s(8,'Put 1 over <i>j</i>3 in front.',[`${AI} = `+p('a','',fr('1',j+'3'))+' '+CI],'a','c7',{...CV,...VV},{dv:[700,800]},null,n(7)),
s(8,'Multiply by <i>K</i>. Top row: 1 plus <i>j</i>, times 6, is 6 plus <i>j</i>6. The 0 adds nothing.',[p('a','',`(1 + ${j}) · 6 + ${j} · 0 = 6 + ${j}6`)],'a','c7',{ml:1,ms:4,m1:.6},{m1:[2200,3000,1]},null,n(8)),
s(8,'Now divide by <i>j</i>3, one part at a time.',[p('a','',`${x} = ${fr(`6 + ${j}6`,j+'3')} = ${fr('6',j+'3')} + ${fr(j+'6',j+'3')}`)],'a','c7',{ml:1,ms:4,m1:.8},null,null,nq(8)),
s(8,'6 over 3 is 2, so 6 over <i>j</i>3 is 2 over <i>j</i>.',[p('a','',`${fr('6',j+'3')} = ${fr('2',j)}`)],'a','c7',{ml:1,ms:4,m1:.8},null,null,nq(8)),
s(8,'In the other part, <i>j</i> over <i>j</i> is 1, and 6 over 3 is 2. So that part is 2.',[p('a','',`${fr(j+'6',j+'3')} = 2`)],'a','c7',{ml:1,ms:4,m1:.8},null,null,nq(8)),
s(8,'What is 1 over <i>j</i>? Multiply the top and the bottom by <i>j</i>: <i>j</i> over negative 1, which is negative <i>j</i>.',[p('a','',`${fr('1',j)} = ${fr(j,j+up('2'))} = ${fr(j,'−1')} = −${j}`)],'a','c7',{ml:1,ms:4,m1:.8},null,null,nq(8)),
s(8,'So 2 over <i>j</i> is negative <i>j</i>2, and <i>x</i> is 2 minus <i>j</i>2.',[p('a','',`${x} = 2 − ${j}2`)],'a','c8',{ml:1,ms:4,m1:1},{m1:[2600,900,1]},null,nq(8)),
s(8,'Bottom row: <i>j</i> times 6 is <i>j</i>6, and the 0 adds nothing again.',[p('a','',`${j} · 6 + (1 + ${j}2) · 0 = ${j}6`)],'a','c8',{ml:1,ms:4,m1:1,m2:.6},{m2:[600,2600,1]},null,nq(8)),
s(8,'<i>j</i>6 over <i>j</i>3 is 2, so <i>y</i> is 2.',[p('a','',`${y} = ${fr(j+'6',j+'3')} = 2`)],'a','c9',{ml:1,ms:4,m1:1,m2:1},{m2:[600,1400,1]},null,nq(8)),
s(8,'Now put them in, and watch both pairs of arrows land on the known numbers, 6 and 0.',[p('a','',`${x} = 2 − ${j}2`),p('b','',`${y} = 2`)],'a b','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0},{xr:[1500,3200],xi:[1500,3200],yr:[1500,3200],yi:[1500,3200]}),
s(8,'Check the first equation. 1 plus <i>j</i>2, times 2 minus <i>j</i>2, has four products.',[`(1 + ${j}2)(2 − ${j}2) = `+p('a','',`2 − ${j}2 + ${j}4 − ${j}${up('2')}4`)],'a','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0}),
s(8,'<i>j</i> squared is negative 1, so the last one is positive 4. That gives 6 plus <i>j</i>2, the tip of the first arrow.',[`2 − ${j}2 + ${j}4 + 4 = `+p('a','',`6 + ${j}2`)],'a','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0}),
s(8,'Negative <i>j</i> times 2 is negative <i>j</i>2, and the sum is 6.',[`6 + ${j}2 − ${j}2 = `+p('a','','6')],'a','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0}),
s(8,'Now the second equation. Negative <i>j</i> times 2 is negative <i>j</i>2.',[`−${j}(2 − ${j}2): `+p('a','',`−${j} · 2 = −${j}2`)],'a','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0}),
s(8,'Negative <i>j</i> times negative <i>j</i>2 is <i>j</i> squared times 2, and that is negative 2. So the first arrow is negative 2 minus <i>j</i>2.',[p('a','',`(−${j})(−${j}2) = ${j}${up('2')}2 = −2`),`−2 − ${j}2`],'a','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0}),
s(8,'1 plus <i>j</i>, times 2, is 2 plus <i>j</i>2. The two arrows are equal and opposite, and the sum is 0.',[`(−2 − ${j}2) + (2 + ${j}2) = `+p('a','','0')],'a','c8 c9',{...CX,ar:1,xr:2,xi:-2,yr:2,yi:0},null,null,{h:2600}),

s(9,'So here is the whole lecture. The coefficients set the directions of the lines, and the known numbers slide them.',[DA,DB],'a b','',{...SM,k1:1}),
s(9,'Two equations are one matrix equation, and the inverse solves it.',[p('a','',`${A} ${X} = ${K}`),p('b','',`${X} = ${AI} ${K}`)],'a b','',{...SM,k1:1,k2:1}),
s(9,'For a 2 by 2: find the determinant, swap, change the signs, and divide. If the determinant is zero, stop.',[`${AI} = `+p('a','',`${fr('1',DT)} ${LI}`)],'a','',{...SM,k1:1,k2:1,k3:1}),
s(9,'With three unknowns, <i>A</i> is 3 by 3, and this recipe does not fit. Use elimination, as on the counting board, or let your calculator find the inverse.',[p('a','',`${A} ${X} = ${K}`)],'a','',{...SM,k1:1,k2:1,k3:1,k4:1},null,null,{h:1000}),
s(9,'Now grab the lines, and slide them yourself.',[p('a','',`${X} = ${AI} ${K}`)],'a','',{...SM,k1:1,k2:1,k3:1,k4:1}),
s(10,'This extra part shows why the recipe works. Do the elimination once more, but in letters.',[DA,DB],'a b','',{...V}),
s(10,'Multiply the first equation by <i>d</i>, and the second by <i>b</i>.',[p('a','',`${a_+d_+x} + ${b_+d_+y} = ${d_+e_}`),p('b','',`${b_+c_+x} + ${b_+d_+y} = ${b_+f_}`)],'a b','',{...V,...DD},null,null,{h:900}),
s(10,'Both have the same <i>y</i> term, so subtract, and <i>y</i> is gone.',[p('a','',`${a_+d_+x} − ${b_+c_+x}`)+` = ${d_+e_} − ${b_+f_}`],'a','',{...V,...DD},null,null,{h:900}),
s(10,'Take <i>x</i> out in front. The number that multiplies it is the determinant.',[p('a','',`(${DT})${x}`)+` = ${d_+e_} − ${b_+f_}`],'a','',{...V,...DD},null,null,{h:900}),
s(10,'Divide by it, and you have <i>x</i>. Look at <i>d</i> and negative <i>b</i>: they are the top row of the inverse.',[p('a','',`${x} = ${fr(`${d_+e_} − ${b_+f_}`,DT)}`)],'a','',{...V,...VV},null,null,{h:900}),
s(10,'For <i>y</i>, get rid of <i>x</i> instead: take <i>a</i> times the second equation, minus <i>c</i> times the first.',[p('a','',`(${DT})${y}`)+` = −${c_+e_} + ${a_+f_}`],'a','',{...V,...VV},null,null,{h:900}),
s(10,'Divide again, and you have <i>y</i>. Negative <i>c</i> and <i>a</i> are the bottom row.',[p('a','',`${y} = ${fr(`−${c_+e_} + ${a_+f_}`,DT)}`)],'a','',{...V,...VV},null,null,{h:900}),
s(10,'Written as two fractions like this, it is called Cramer’s rule.',[p('a','',`${x} = ${fr(`${d_+e_} − ${b_+f_}`,DT)}`),p('b','',`${y} = ${fr(`−${c_+e_} + ${a_+f_}`,DT)}`)],'a b','',{...V,...VV},null,null,{h:1800}),
s(10,'You can also check an inverse. Take the one from Example 1, and multiply it by <i>A</i>, one column of <i>A</i> at a time. The 1 over 5 waits until the end.',[`${NI} `+p('a','',NA)],'a','',{...VN,...VV},null,null),
s(10,'The first column is 3 and 1. Top row: 2 times 3 is 6, minus 1 is 5.',[`${NI} ${mx([b('3')],[r('1')])}: `+p('a','','2(3) − 1(1) = 5')],'a','',{...VN,...VV},null,null),
s(10,'Bottom row: negative 1 times 3 is negative 3, plus 3 is 0.',[`${NI} ${mx([b('3')],[r('1')])}: `+p('a','','−1(3) + 3(1) = 0')],'a','',{...VN,...VV},null,null),
s(10,'The second column is 1 and 2. Top row: 2 minus 2 is 0. Bottom row: negative 1 plus 6 is 5.',[`${NI} ${mx([b('1')],[r('2')])} = `+p('a','',mx(['2 − 2'],['−1 + 6']))+' = '+mx(['0'],['5'])],'a','',{...VN,...VV},null,null),
s(10,'Divide by 5, and you have 1, 0, 0, 1. This is the identity matrix. It changes nothing, just like the number 1, so the inverse is right.',[`${fr('1','5')} ${NI} ${NA} = `+p('a','',mx(['1','0'],['0','1']))],'a','',{...VN,...VV,id:1},{id:[1600,900]},null,{h:2600})
];
/* ---------- the picture, drawn from numbers ---------- */
/* changed from the page: ot, the orange for text and for the y tile of step 8 (light #c94700, as the page's text orange is darkened; dark as the page), and aria-hidden on the halo copies in tx() */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#e05a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',ye:'#ffd400',on:'#fff',tile:'#101418',box:'#eef1f5'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',ot:'#ff8c1a',red:'#ff5a5a',vio:'#d08cff',gr:'#3cc87d',ye:'#ffd400',on:'#0c1016',tile:'#f4f6f8',box:'#1a212b'}};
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
/* a pair of axes with room for x0..x1 and y0..y1 */
const axes=(Q,B0,R0,o0=1,step=2)=>{const {c,fs,ln,tx,pa,n}=Q,X=v0=>B0.x+B0.w*(v0-R0.x0)/(R0.x1-R0.x0),Y=v0=>B0.y+B0.h*(R0.y1-v0)/(R0.y1-R0.y0);let O='';
 for(let v0=Math.ceil(R0.x0/step)*step;v0<=R0.x1;v0+=step)O+=ln(X(v0),B0.y,X(v0),B0.y+B0.h,c.grid,1.5,o0);for(let v0=Math.ceil(R0.y0/step)*step;v0<=R0.y1;v0+=step)O+=ln(B0.x,Y(v0),B0.x+B0.w,Y(v0),c.grid,1.5,o0);
 const T=(s0=>{for(let v0=Math.ceil(R0.x0/step)*step;v0<R0.x1-.4;v0+=step)if(v0)s0+=tx(X(v0),Y(0)+fs*1.25,mn(v0),{z:.82,op:o0,halo:1});for(let v0=Math.ceil(R0.y0/step)*step;v0<R0.y1-.4;v0+=step)if(v0)s0+=tx(X(0)-fs*.5,Y(v0)+fs*.32,mn(v0),{z:.82,an:'end',op:o0,halo:1});return s0})('');
 O+=ln(B0.x,Y(0),B0.x+B0.w-14,Y(0),c.ink,4,o0)+ln(X(0),B0.y+B0.h,X(0),B0.y+14,c.ink,4,o0)+pa(`M${n(B0.x+B0.w)} ${n(Y(0))}l-18 -8v16ZM${n(X(0))} ${n(B0.y)}l-8 18h16Z`,c.ink,o0);return{X,Y,O,T}};
/* the piece of a x + b y = e that shows inside the axes */
const seg=(R0,a,b0,e0)=>{const P=[],E=1e-9,ok=(x,y)=>x>=R0.x0-1e-6&&x<=R0.x1+1e-6&&y>=R0.y0-1e-6&&y<=R0.y1+1e-6;if(Math.abs(b0)>E)for(const x of[R0.x0,R0.x1]){const y=(e0-a*x)/b0;if(ok(x,y))P.push([x,y])}if(Math.abs(a)>E)for(const y of[R0.y0,R0.y1]){const x=(e0-b0*y)/a;if(ok(x,y))P.push([x,y])}if(P.length<2)return null;let m=[P[0],P[1]],d=-1;for(const p0 of P)for(const q0 of P){const h=(p0[0]-q0[0])**2+(p0[1]-q0[1])**2;if(h>d){d=h;m=[p0,q0]}}return m};
const solve=(a,b0,c0,d0,e0,f0)=>{const D0=a*d0-b0*c0;return Math.abs(D0)<1e-9?null:[(d0*e0-b0*f0)/D0,(a*f0-c0*e0)/D0]};
const eqn=(a,b0,e0,d=2)=>{const t=(k0,s0,first)=>{const m=Math.abs(k0),r0=Math.round(m*100)/100;if(r0===0)return'';return (first?(k0<0?'−':''):(k0<0?' − ':' + '))+(r0===1?'':nf(m,d))+s0};let s0=t(a,'x',1);s0+=t(b0,'y',!s0);return (s0||'0')+' = '+nf(e0,d)};
/* two complex sums side by side: in each plane the x arrow, then the y arrow, aimed at the known number */
const SETS=[{a:[1,2],b:[0,-1],c:[0,-1],d:[1,1],e:[6,0],f:[0,0]},{a:[2,1],b:[-1,0],c:[-1,0],d:[2,-1],e:[4,0],f:[4,0]},{a:[2,2],b:[-2,0],c:[-2,0],d:[2,-2],e:[2,0],f:[4,0]}];
const csol=q=>{const D0=cs(cm(q.a,q.d),cm(q.b,q.c));return[cd(cs(cm(q.d,q.e),cm(q.b,q.f)),D0),cd(cs(cm(q.a,q.f),cm(q.c,q.e)),D0),D0]};
const cplane=(Q,B0,R0,ax0,by0,K0,name,col,g0,o0=1)=>{const {c,fs,tx,ln,dt,ar,pa,n}=Q,u=Math.min(B0.w/(R0.x1-R0.x0),(B0.h-fs*1.8)/(R0.y1-R0.y0)),w0=u*(R0.x1-R0.x0),h0=u*(R0.y1-R0.y0),bx={x:B0.x+(B0.w-w0)/2,y:B0.y+fs*1.8+(B0.h-fs*1.8-h0)/2,w:w0,h:h0},A0=axes({...Q,tx:()=>''},bx,R0,o0,1),X=A0.X,Y=A0.Y;let O=A0.O;
 O+=tx(B0.x+B0.w/2,B0.y+fs*1.05,name,{f:col,z:1.12,op:o0});for(let v0=Math.ceil(R0.x0/2)*2;v0<R0.x1-.6;v0+=2)if(v0)O+=tx(X(v0),Y(0)+fs*1.2,mn(v0),{z:.75,halo:1,op:o0});for(let v0=Math.ceil(R0.y0/2)*2;v0<R0.y1-.6;v0+=2)if(v0)O+=tx(X(0)-fs*.45,Y(v0)+fs*.3,(v0<0?'−':'')+'j'+Math.abs(v0),{z:.75,an:'end',halo:1,op:o0});
 const g1=cl(g0*2),g2=cl(g0*2-1),p1=[ax0[0]*g1,ax0[1]*g1],p2=[ax0[0]+by0[0]*g2,ax0[1]+by0[1]*g2],hit=g0>.99&&Math.hypot(p2[0]-K0[0],p2[1]-K0[1])<.02,tr=Math.max(12,Math.min(19,u*.42));
 O+=dt(X(K0[0]),Y(K0[1]),tr,hit?c.gr:'none',o0,c.gr,6);
 if(g1>.01)O+=ar(X(0),Y(0),X(p1[0]),Y(p1[1]),c.vio,7,o0);if(g2>.01)O+=ar(X(ax0[0]),Y(ax0[1]),X(p2[0]),Y(p2[1]),c.or,7,o0);
 if(g2>.98&&!hit)O+=dt(X(p2[0]),Y(p2[1]),7,c.red,o0,c.bg,2)+ln(X(p2[0]),Y(p2[1]),X(K0[0]),Y(K0[1]),c.red,4,o0,'9 7');
 O+=tx(X(K0[0])+(K0[0]===0?-tr*1.5:0),Y(K0[1])+(K0[0]===0?-tr*1.1:-tr*1.5),cf(K0),{z:1.15,f:c.gr,halo:1,op:o0});return{O,hit,X,Y,u}};
/* a counting-rod numeral: upright rods for ones, flat rods for tens, five as one rod across */
const rods=(Q,X0,Y0,v0,s0,o0)=>{const {ln,c}=Q,t=Math.floor(v0/10),o1=v0%10;let O='';const one=(x,d,flat)=>{if(!d)return;const five=d>5,k0=five?d-5:d,g0=s0*.19;for(let q=0;q<k0;q++){const e0=(q-(k0-1)/2)*g0;O+=flat?ln(x-s0*.4,Y0+e0+(five?s0*.16:0),x+s0*.4,Y0+e0+(five?s0*.16:0),c.red,5,o0):ln(x+e0,Y0-s0*(five?.2:.42),x+e0,Y0+s0*.42,c.red,5,o0)}if(five)O+=flat?ln(x,Y0-s0*.5,x,Y0+s0*.16-(k0-1)*g0/2,c.red,5,o0):ln(x-s0*.42,Y0-s0*.36,x+s0*.42,Y0-s0*.36,c.red,5,o0)};
 if(t){one(X0-s0*.55,t,1);one(X0+s0*.5,o1,0)}else one(X0,o1,0);return O};
function graph(q,W,H,th){
 const fs=Math.max(14,Math.min(21,W/38)),sm=W<460,Q=kit(W,H,th,fs),{c,n,tx,ln,rc,dt,pa,ar,br}=Q;let O='';
 /* ---- history: the counting board ---- */
 if(q.bd>.01){const k0=q.bd,lw=fs*(sm?3:6),rm=sm?W-lw-8:Math.min(W*.5,H*.95),cw=rm/3,top=fs*2.3,rh=(H-top-8)/4,T=[[[1,2,3,26],[2,3,2,34],[3,2,1,39]],[[0,4,8,39],[0,5,1,24],[3,2,1,39]],[[0,0,36,99],[0,5,1,24],[3,2,1,39]]];
  O+=rc(lw,top,rm,rh*4,c.box,k0,c.ink,4);for(const e0 of[1,2])O+=ln(lw+cw*e0,top,lw+cw*e0,top+rh*4,c.ink,2.5,k0);for(const e0 of[1,2,3])O+=ln(lw,top+rh*e0,lw+rm,top+rh*e0,c.ink,e0===3?4:2.5,k0);
  ['equation 3','equation 2','equation 1'].forEach((s0,e0)=>O+=tx(lw+cw*(e0+.5),top-fs*.7,sm?'eq. '+(3-e0):s0,{z:sm?.8:1,op:k0}));['x','y','z','total'].forEach((s0,e0)=>O+=tx(lw-fs*.7,top+rh*(e0+.5)+fs*.4,s0,{an:'end',z:sm?.8:1.1,op:k0,f:[c.vio,c.or,c.blue,c.gr][e0]}));
  for(let e0=0;e0<3;e0++)for(let w0=0;w0<4;w0++){const V0=[T[0][e0][w0],T[1][e0][w0],T[2][e0][w0]],Xc=lw+cw*(e0+.5),Yc=top+rh*(w0+.5),s0=Math.min(rh*.62,cw*.33),put=(v0,o0)=>{if(o0>.01&&v0)O+=rods(Q,Xc-(sm?0:cw*.13),Yc,v0,s0,k0*o0)+(sm?'':tx(lw+cw*(e0+1)-fs*.5,top+rh*(w0+1)-fs*.5,String(v0),{an:'end',z:.95,op:k0*o0}));if(o0>.01&&!v0)O+=tx(lw+cw*(e0+1)-fs*.5,top+rh*(w0+1)-fs*.5,'0',{an:'end',z:.95,op:k0*o0,f:c.blue})},s1=q.st1,s2=q.st2,o1=V0[0]===V0[1]?0:s1,o2=V0[1]===V0[2]?0:s2;
   if(o1<.5)put(V0[0],1-2*o1);else if(o2<.5)put(V0[1],Math.min(1,(o1-.5)*2)*(1-2*o2));else put(V0[2],(o2-.5)*2)}
  if(q.st2>.01)O+=rc(lw+3,top+3,cw-6,rh*4-6,'none',k0*cl(q.st2*3-2),c.blue,6);
  if(!sm){const X0=lw+rm+(W-lw-rm)/2,sx=k1=>k0*k1;O+=tx(X0,top+rh*.55,'about 2,000 years ago',{z:1.15,f:c.red,op:sx(1)})+tx(X0,top+rh*.55+fs*1.5,'the Nine Chapters',{op:sx(1)})+tx(X0,top+rh*1.75,'1850',{z:1.7,f:c.blue,op:sx(cl(q.nm*2))})+tx(X0,top+rh*1.75+fs*1.5,'the name “matrix”',{op:sx(cl(q.nm*2))})+tx(X0,top+rh*2.95,'1858',{z:1.7,f:c.blue,op:sx(cl(q.nm*2-1))})+tx(X0,top+rh*2.95+fs*1.5,'Cayley’s rules',{op:sx(cl(q.nm*2-1))})}}
 /* ---- two straight lines ---- */
 if(q.gx>.01){const R0={x0:-1.4,x1:10.4,y0:-1.4,y1:10.4},A0=axes(Q,{x:4,y:fs*.4,w:W-8,h:H-fs*.8},R0,q.gx),{X,Y}=A0;O+=A0.O+tx(W-fs*.9,Y(0)-fs*.9,'x',{z:1.5,m:1,f:c.vio,op:q.gx})+tx(X(0)+fs*1.1,fs*1.5,'y',{z:1.5,m:1,f:c.or,op:q.gx});
  const id=`w${Math.round(W)}`;O+=`<clipPath id="${id}"><rect x="4" y="${n(fs*.4)}" width="${n(W-8)}" height="${n(H-fs*.8)}"/></clipPath>`;
  const line=(a,b0,e0,col,o0,w0=7,dr=1)=>{const s0=seg(R0,a,b0,e0);if(!s0||o0<.01)return'';const [p0,p1]=s0[0][1]>=s0[1][1]?s0:[s0[1],s0[0]];return `<g clip-path="url(#${id})">`+ln(X(p0[0]),Y(p0[1]),X(L(p0[0],p1[0],dr)),Y(L(p0[1],p1[1],dr)),col,w0,o0)+'</g>'};
  const lab=(a,b0,e0,col,o0,at,x9=8,dn=0)=>{if(o0<.05)return'';const y0=at,x0=(e0-b0*y0)/a;let P0;if(Math.abs(a)>Math.abs(b0)*1.2&&x0>R0.x0&&x0<R0.x1)P0=[x0,y0];else{const x1=Math.abs(a)>Math.abs(b0)*1.2?x0:x9;P0=[x1,(e0-a*x1)/b0]}if(P0[1]<R0.y0||P0[1]>R0.y1||P0[0]<R0.x0||P0[0]>R0.x1)return'';const rt=P0[0]<6.4;return tx(X(P0[0])+(Math.abs(a)>Math.abs(b0)*1.2?fs*1.1:0),Y(P0[1])-(Math.abs(a)>Math.abs(b0)*1.2?0:dn?-fs*2.1:fs*1.1),eqn(a,b0,e0,0),{an:Math.abs(a)>Math.abs(b0)*1.2?'start':'middle',z:sm?1:1.25,f:col,halo:1,op:o0})};
  const S0=solve(q.a1,q.b1,q.a2,q.b2,q.e1,q.e2),par=!S0;
  O+=line(q.a2,q.b2,q.e2,c.red,q.l2,par?12:7)+line(q.a1,q.b1,q.e1,c.blue,q.l1,7,q.l1);
  if(q.dr>.01&&S0)O+=ln(X(S0[0]),Y(S0[1]),X(S0[0]),L(Y(S0[1]),Y(0),q.dr),c.vio,5,q.dr,'10 7')+ln(X(S0[0]),Y(S0[1]),L(X(S0[0]),X(0),q.dr),Y(S0[1]),c.or,5,q.dr,'10 7');
  O+=line(q.a4,q.b4,q.e4,c.or,q.l4,8)+line(q.a3,q.b3,q.e3,c.vio,q.l3,8)+A0.T;
  O+=lab(q.a1,q.b1,q.e1,c.blue,q.l1*cl(q.l1*4-3)*cl(1-q.l3*2)*(par?1:1-q.run),q.b1<0?7:Math.max(1.4,q.e1-.6),8.7)+lab(q.a1,q.b1,q.e1,c.blue,cl(q.l3*2-1),.9)+(par?lab(q.a2,q.b2,q.e2,c.red,q.l2,0,1.9,1):lab(q.a2,q.b2,q.e2,c.red,q.l2,8,q.a2>0?Math.min(8,q.e2-.7):7.2));
  if(q.l3>.5&&Math.abs(q.b3)<.02)O+=tx(X(q.e3/q.a3)+fs*.8,Y(6.6),'x = 2',{an:'start',z:sm?1.1:1.5,f:c.vio,halo:1});if(q.l4>.5&&Math.abs(q.a4)<.02)O+=tx(X(5.4),Y(q.e4/q.b4)-fs*.8,'y = 3',{z:sm?1.1:1.5,f:c.or,halo:1});
  if(S0&&q.cr>.01){const px=X(S0[0]),py=Y(S0[1]);O+=dt(px,py,L(26,13,cl(q.cr)),c.ink,q.cr,c.bg)+(q.dr>.4?tx(px+fs*1.1,py+(q.b1<0?fs*1.9:S0[1]<1.6?-fs*2.3:-fs*.9),`(${nf(S0[0])}, ${nf(S0[1])})`,{an:'start',z:sm?1.1:1.5,halo:1,op:q.dr*2-.8}):'')}
  if(q.run>.01){const p0=par?[0,4]:[0,9],p1=par?[6,1]:[3,0],P0=[L(p0[0],p1[0],q.rn),L(p0[1],p1[1],q.rn)];O+=dt(X(P0[0]),Y(P0[1]),13,c.ye,q.run,c.ink)+(par?tx(X(P0[0])+fs*1.2,Y(P0[1])-fs*1.6,`(${nf(P0[0],1)}, ${nf(P0[1],1)})`,{an:'start',z:sm?1:1.25,halo:1,op:q.run}):tx(X(P0[0])+fs*1.3,Y(P0[1])+fs*(sm?1.2:.4),sm?`3(${nf(P0[0],1)}) + ${nf(P0[1],1)} = 9`:`3(${nf(P0[0],1)}) + ${nf(9-3*Math.round(P0[0]*10)/10,1)} = 9`,{an:'start',z:sm?1:1.35,halo:1,op:q.run}))}}
 /* ---- the numbers fly into the matrix ---- */
 if(q.mb>.01){const k0=q.mb,t0=Math.min(H*.2,W*.105),z=t0/fs*.62,cy=H*.46,gp=t0*1.3,f0=q.fl,tile=(X0,Y0,s0,f,o0=1,tc=c.on)=>rc(X0-t0/2,Y0-t0/2,t0,t0,f,k0*o0,'none',0,8)+tx(X0,Y0+fs*z*.36,s0,{z,f:tc,op:k0*o0}),
   ex=[W*.2,W*.36,W*.5,W*.66,W*.82],ey=[cy-gp*.5,cy+gp*.5],x0=W*.5-gp*2.62,mxp=[x0,x0+gp],xc=x0+gp*2.45,kc=x0+gp*4.95+0,num=[[ '3','1'],['1','2']],K0=['9','8'],e1=(a,b0,d0)=>{const u=cl(f0*1.5-d0),v0=u*u*(3-2*u);return[L(a[0],b0[0],v0),L(a[1],b0[1],v0)-Math.sin(Math.PI*v0)*t0*.5]};
  const sR=q.sq>.01?1:0,sv=q.sq>.01?q.sq:q.sw;
  /* changed from the page: a letter of X the yellow column bar covers is drawn dark, as every lit item on the page is (.p.lit) */
  const cv=sv>.01?(gp+t0*1.24)*cl(sv*2.4-1.1):0,xk=cv>t0*.62?'#101418':c.vio,yk=cv>gp+t0*.62?'#101418':c.or;
  if(f0>.98){const bo=cl(f0*50-49);O+=br(mxp[0]-t0*.72,ey[0]-t0*.68,gp+t0*1.44,gp+t0*1.36,k0*bo)+br(xc-t0*.72,ey[0]-t0*.68,t0*1.44,gp+t0*1.36,k0*bo)+br(kc-t0*.72,ey[0]-t0*.68,t0*1.44,gp+t0*1.36,k0*bo)}
  if(sv>.01){const u=cl(sv*2.4),d0=cl(sv*2.4-1.1),yR=ey[sR];O+=rc(mxp[0]-t0*.62,yR-t0*.62,(gp+t0*1.24)*u,t0*1.24,c.ye,k0,'none',0,10)+rc(xc-t0*.62,ey[0]-t0*.62,t0*1.24,(gp+t0*1.24)*d0,c.ye,k0,'none',0,10)+rc(kc-t0*.62,yR-t0*.62,t0*1.24,t0*1.24,c.ye,k0*cl(sv*5-4),'none',0,10)}
  for(const e0 of[0,1]){const col=e0?c.red:c.blue;num[e0].forEach((s0,w0)=>{const P0=e1([ex[w0?2:0],ey[e0]],[mxp[w0],ey[e0]],(e0*2+w0)*.12);O+=tile(P0[0],P0[1],s0,col)});
   O+=tx(L(ex[1],xc,cl(f0*1.5-.5)),L(ey[e0],ey[0],cl(f0*1.5-.5))+fs*z*.36,'x',{z:z*1.35,m:1,f:xk,op:k0*(e0?1-cl(f0*3-1.5):1)})+tx(L(ex[3]-t0*.25,xc,cl(f0*1.5-.5)),L(ey[e0],ey[1],cl(f0*1.5-.5))+fs*z*.36,'y',{z:z*1.35,m:1,f:yk,op:k0*(e0?1:1-cl(f0*3-1.5))})+tx((ex[1]+ex[2])/2,ey[e0]+fs*z*.36,'+',{z,op:k0*cl(1-f0*4)})+tx((ex[3]+ex[4])/2-t0*.12,ey[e0]+fs*z*.36,'=',{z:z*1.1,op:k0*cl(1-f0*4)});
   const P1=e1([ex[4],ey[e0]],[kc,ey[e0]],.4);O+=tile(P1[0],P1[1],K0[e0],c.gr)}
  O+=tx((xc+kc)/2,cy+fs*z*.36,'=',{z:z*1.5,op:k0*cl(f0*8-7)})+tx(mxp[0]+gp/2,ey[1]+t0*1.75,'A',{z:z*1.5,m:1,op:k0*cl(f0*8-7)})+tx(xc,ey[1]+t0*1.75,'X',{z:z*1.5,m:1,op:k0*cl(f0*8-7)})+tx(kc,ey[1]+t0*1.75,'K',{z:z*1.5,m:1,f:c.gr,op:k0*cl(f0*8-7)});
  if(q.ax>.01){const w0=Math.max(xc,kc)-mxp[0]+gp;O+=rc(mxp[0]-t0*.9,ey[1]+t0*.95,kc-mxp[0]+t0*1.8,t0*1.05,'none',k0*q.ax,c.ink,5,10)}
  if(sv>.3){const s0=sR?'1 · x + 2 · y = 8':'3 · x + 1 · y = 9';O+=tx(W/2,ey[0]-t0*1.15,s0,{z:z*.95,f:sR?c.red:c.blue,op:k0*cl(sv*4-2.2)})}}
 /* ---- the inverse in three steps ---- */
 if(q.iv>.01){const k0=q.iv,N=Math.round(q.cs),SS=[0,['a','b','c','d','−b','−c','ad','bc','ad − bc'],['3','1','1','2','−1','−1','6','1','5'],['4','−1','−2','3','1','2','12','2','10'],['1 + j2','−j','−j','1 + j','j','j','−1 + j3','−1','j3'],['1','2','2','4','','','4','4','0']][N],cx=N===4,only=N===5,ht=H<470,w1=Math.min(H*(ht?.195:.22),W*(sm?.115:.1))*(cx?1.25:1),h1=cx?w1*.72:w1,gx=w1*1.16,gy=h1*1.2,z=(cx?.23:N===1?.6:.52)*w1/fs*(cx?1.0:1),cy=H*(ht?.29:.33),xL=only?W*.5-gx/2:W*(cx?.15:.17),xR=W*(cx?.66:.68),m=N===1?1:0;
  const til=(X0,Y0,s0,kind,o0=1,zz=1)=>rc(X0-w1/2,Y0-h1/2,w1,h1,kind?c.ye:c.tile,k0*o0,'none',0,9)+tx(X0,Y0+fs*z*zz*.36,s0,{z:z*zz,m,f:kind?'#101418':c.bg,op:k0*o0});
  const y0=cy-gy/2,y1=cy+gy/2;O+=br(xL-w1*.66,y0-h1*.66,gx+w1*1.32,gy+h1*1.32,k0)+(only?'':tx(xL+gx/2,y1+h1*(ht?1.4:1.55),'A',{z:Math.min(3,w1/fs*.6),m:1,op:k0}));
  const dg=(o0,d0,p0,p1)=>ln(xL+p0[0],p0[1],L(xL+p0[0],xL+p1[0],o0),L(p0[1],p1[1],o0),d0?c.red:c.blue,9,k0*cl(o0*3));
  O+=dg(q.d1,0,[0,y0],[gx,y1])+dg(q.d2,1,[gx,y0],[0,y1])+til(xL,y0,SS[0],0)+til(xL+gx,y0,SS[1],1)+til(xL,y1,SS[2],1)+til(xL+gx,y1,SS[3],0);{const rg=(X0,Y0,col,o0)=>rc(X0-w1/2-1,Y0-h1/2-1,w1+2,h1+2,'none',k0*o0,col,7,10);O+=rg(xL,y0,c.blue,q.d1)+rg(xL+gx,y1,c.blue,q.d1)+rg(xL+gx,y0,c.red,q.d2)+rg(xL,y1,c.red,q.d2)}
  if(!only){const g0=q.sg,bump=Math.sin(Math.PI*g0)*h1*.62,ds=q.dv,xF=xR-w1*(cx?1.45:1.55);
   const kb=k0;{const k0=kb*q.rt;O+=br(xR-w1*.66,y0-h1*.66,gx+w1*1.32,gy+h1*1.32,k0)+tx(xR+gx/2,y1+h1*(ht?1.4:1.55),`A<tspan dy="${n(-fs*Math.min(3,w1/fs*.6)*.34)}" font-size="${n(fs*Math.min(3,w1/fs*.6)*.62)}">−1</tspan>`,{z:Math.min(3,w1/fs*.6),m:1,op:k0*cl(q.dv*2-1)});
   const f1=cl(q.sn*2),sc=q.sn<.5?1+q.sn*.5:1.25-(q.sn-.5)*.5;const til=(X0,Y0,s0,kind,o0=1,zz=1)=>rc(X0-w1/2,Y0-h1/2,w1,h1,kind?c.ye:c.tile,k0*o0,'none',0,9)+tx(X0,Y0+fs*z*zz*.36,s0,{z:z*zz,m,f:kind?'#101418':c.bg,op:k0*o0});O+=til(xR+gx,y0,q.sn<.5?SS[1]:SS[4],1,1,sc)+til(xR,y1,q.sn<.5?SS[2]:SS[5],1,1,sc);
   O+=til(L(xR+gx,xR,g0)+bump,L(y1,y0,g0)-bump,SS[3],0)+til(L(xR,xR+gx,g0)-bump,L(y0,y1,g0)+bump,SS[0],0);}
   if(ds>.01){const zf=N===1?1.25:cx?1.7:2;O+=tx(xF,cy-fs*.5,'1',{z:zf*(sm?.8:1),op:k0*ds})+ln(xF-fs*(N===1?2.7:1.7)*(sm?.65:1),cy,xF+fs*(N===1?2.7:1.7)*(sm?.65:1),cy,c.ink,4.5,k0*ds)+tx(xF,cy+fs*(N===1?1.5:cx?1.9:2.1),SS[8],{z:zf*(sm?.7:1),m,op:k0*ds})}
   if(!sm&&q.dv<.99)O+=tx((xL+gx+xR)/2,cy+fs*.5,'→',{z:2.4,op:k0*q.rt*(1-q.dv)});}
  const yb=H-fs*1.1,PR=[0,['a × d','b × c','ad − bc'],['3 × 2 = 6','1 × 1 = 1','6 − 1 = 5'],['4 × 3 = 12','(−1)(−2) = 2','12 − 2 = 10'],['(1 + j2)(1 + j) = −1 + j3','(−j)(−j) = −1','−1 + j3 − (−1) = j3'],['1 × 4 = 4','2 × 2 = 4','4 − 4 = 0']][N],zz=sm?(cx?.72:.95):(cx?1.15:1.4),y3=yb-fs*(sm?1.6:2.1),o9=k0*(1-cl(q.id*2)),x1=cx?W*.31:W*.28,x2=cx?W*.76:W*.7;
  O+=tx(x1,y3,PR[0],{z:zz,f:c.blue,op:o9*cl(q.d1*2-1)})+tx(x2,y3,PR[1],{z:zz,f:c.red,op:o9*cl(q.d2*2-1)})+tx(W/2,yb,'determinant = '+PR[2],{z:zz*1.05,f:only?c.red:c.ink,op:o9*cl(q.dt*2-1)});
  if(q.id>.01){O+=tx(W*.5,yb,'A inverse times A = 1 0 0 1',{z:sm?.95:1.35,op:q.id,f:c.blue})}}
 /* ---- inverse times K ---- */
 if(q.ml>.01){const N=Math.round(q.ms),cx=N===4,MM={2:{i:['2','−1','−1','3'],k:['9','8'],d:'5',r:['2','3'],w:[['2 · 9 = 18','−1 · 8 = −8','18 − 8 = 10','10/5 = 2'],['−1 · 9 = −9','3 · 8 = 24','−9 + 24 = 15','15/5 = 3']]},3:{i:['3','1','2','4'],k:['10','0'],d:'10',r:['3','2'],w:[['3 · 10 = 30','1 · 0 = 0','30 + 0 = 30','30/10 = 3'],['2 · 10 = 20','4 · 0 = 0','20 + 0 = 20','20/10 = 2']]},4:{i:['1 + j','j','j','1 + j2'],k:['6','0'],d:'j3',r:['2 − j2','2'],w:[['6(1 + j) = 6 + j6','j · 0 = 0','','(6 + j6)/j3 = 2 − j2'],['j · 6 = j6','(1 + j2) · 0 = 0','','j6/j3 = 2']]}}[N],k0=q.ml,w1=Math.min(H*.21,W*(cx?.115:.1)),h1=cx?w1*.72:w1,gx=w1*1.16,gy=h1*1.2,z=(cx?.23:.5)*w1/fs,cy=H*.33,x0=W*(sm?.2:cx?.18:.18),xk=x0+gx*2.6,xr=xk+gx*2.05,y0=cy-gy/2,y1=cy+gy/2,sR=q.m2>.01?1:0,sv=sR?q.m2:q.m1,til=(X0,Y0,s0,f,tc,o0=1)=>rc(X0-w1/2,Y0-h1/2,w1,h1,f,k0*o0,'none',0,9)+tx(X0,Y0+fs*z*.36,s0,{z,f:tc,op:k0*o0});
  const hot=(X0,Y0,o0)=>o0?rc(X0-w1*.55,Y0-h1*.55,w1*1.1,h1*1.1,'none',k0,c.blue,7,12):'',fx=x0-w1*(sm?1.25:1.35),fz=sm?1.2:cx?1.6:2,bh=(X0,w0)=>br(X0-w1*.64,y0-h1*.66,w0+w1*1.28,gy+h1*1.32,k0);
  O+=tx(fx,cy-fs*.5,'1',{z:fz,op:k0})+ln(fx-fs*(sm?.8:1.2),cy,fx+fs*(sm?.8:1.2),cy,c.ink,4.5,k0)+tx(fx,cy+fs*(sm?1.4:2),MM.d,{z:fz,op:k0})+bh(x0,gx)+bh(xk,0)+bh(xr,0)+tx((xk+xr)/2,cy+fs*.6,'=',{z:sm?1.6:2.4,op:k0});
  O+=til(x0,y0,MM.i[0],c.tile,c.bg)+til(x0+gx,y0,MM.i[1],c.ye,'#101418')+til(x0,y1,MM.i[2],c.ye,'#101418')+til(x0+gx,y1,MM.i[3],c.tile,c.bg)+til(xk,y0,MM.k[0],c.gr,c.on)+til(xk,y1,MM.k[1],c.gr,c.on);
  if(sv>.05&&sv<.99){const Y=sR?y1:y0,s1=sv<.35,s2=sv>=.35&&sv<.65;O+=hot(x0,Y,s1)+hot(xk,y0,s1)+hot(x0+gx,Y,s2)+hot(xk,y1,s2)}
  O+=til(xr,y0,MM.r[0],c.vio,c.on,cl(q.m1*10-9))+til(xr,y1,MM.r[1],c.ot,c.on,cl(q.m2*10-9))+tx(xr+w1*.86,y0+fs*.6,'x',{z:sm?1.5:2.2,m:1,f:c.vio,an:'start',op:k0})+tx(xr+w1*.86,y1+fs*.6,'y',{z:sm?1.5:2.2,m:1,f:c.or,an:'start',op:k0});
  const yb=y1+h1*.66+fs*(sm?1.9:2.6),zz=sm?.72:cx?1.05:1.25,cw=cx?[.03,.36,.66,.66]:[.03,.27,.51,.77],row=(m0,ws,Y0,f)=>ws.map((s0,e0)=>{const o0=cl((m0-[.12,.42,.72,.9][e0])*12+.0);return s0?tx(W*cw[e0],Y0,s0,{an:'start',z:zz,f:e0===3?f:c.ink,op:k0*(m0>.99?1:o0)}):''}).join('');
  O+=tx(W*.03,yb,'top row',{an:'start',z:sm?.75:1,f:c.vio,op:k0})+row(q.m1,MM.w[0],yb+fs*1.7,c.vio)+tx(W*.03,yb+fs*4,'bottom row',{an:'start',z:sm?.75:1,f:c.or,op:k0*(sR?1:0)})+row(q.m2,MM.w[1],yb+fs*5.7,c.or)}
 /* ---- complex numbers: arrows ---- */
 if(q.cx>.01){const s0=SETS[0],X0=[q.xr,q.xi],Y0=[q.yr,q.yi],R0={x0:-2.4,x1:7.1,y0:-2.6,y1:4.5},bw=W/2-10;
  const P1=cplane(Q,{x:2,y:0,w:bw,h:H-fs*2.4},R0,cm(s0.a,X0),cm(s0.b,Y0),s0.e,'equation 1',c.blue,q.ar,q.cx),P2=cplane(Q,{x:W/2+8,y:0,w:bw,h:H-fs*2.4},R0,cm(s0.c,X0),cm(s0.d,Y0),s0.f,'equation 2',c.red,q.ar,q.cx);O+=P1.O+P2.O;
  const l1=sm?.75:1.15,lg=(xc,t)=>tx(xc-fs*.4,H-fs*.7,t[0],{an:'end',z:l1,f:c.vio,op:q.cx})+tx(xc+fs*.4,H-fs*.7,t[1],{an:'start',z:l1,f:c.or,op:q.cx});O+=lg(W*.25,['(1 + j2)x','(−j)y'])+lg(W*.75,['(−j)x','(1 + j)y'])}
 /* ---- summary ---- */
 if(q.sm>.01){const rows=[['Lines','coefficients set the direction, K slides them',c.blue],['Matrix','A X = K,  so  X = A⁻¹ K',c.gr],['2 by 2','determinant, swap, change signs, divide',c.vio],['3 or more','same equation: eliminate, or use a calculator',c.red]],rh=(H-10)/4;
  rows.forEach((t,e0)=>{const o0=q.sm*[q.k1,q.k2,q.k3,q.k4][e0],Y0=5+rh*e0,w0=sm?W*.27:W*.22,X1=L(-w0,4,cl(o0*1.2));O+=rc(X1,Y0+5,w0,rh-10,t[2],o0,'none',0,10)+tx(X1+w0/2,Y0+rh/2+fs*.5,t[0],{z:sm?.85:1.5,f:c.on,op:o0});
   if(sm){const ws=t[1].split(' '),h0=Math.ceil(ws.length/2),l=[ws.slice(0,h0).join(' '),ws.slice(h0).join(' ')];l.forEach((s0,j0)=>O+=tx(w0+16,Y0+rh/2+fs*(j0*1.3-.2),s0,{an:'start',z:.85,op:o0}))}else O+=tx(w0+28,Y0+rh/2+fs*.5,t[1],{an:'start',z:e0===1?1.6:1.3,op:o0})})}
 return Q.w(O)}
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,cs:to.cs,ms:to.ms};const snap=(on,ks)=>{if(cur[on]<.01)for(const q of ks.split(' '))if(!an[q])from[q]=to[q]};snap('gx','a1 b1 e1 a2 b2 e2 a3 b3 e3 a4 b4 e4 l1 l2 dr cr run');snap('iv','rt sg sn d1 d2 dt dv id');snap('ml','m1 m2');snap('mb','fl sw sq ax');snap('cx','ar xr xi yr yi');Object.assign(from,b[8]||{});cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${w0===4?' four':''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length)return;
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}${l[3]===4?' four':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<16&&q>15&&(d.scrollHeight>d.clientHeight+1&&!small||[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1));j++){q-=1;d.style.setProperty('--ds',q+'px')}}
/* the lecture is played in three sittings and one extra; Play stops at the end of each */
function sit(){return SIT.findIndex(q=>S[k][0]<=q[1])}
function sitEnd(){return k===S.length-1||S[k][0]===SIT[sit()][1]&&S[k+1][0]!==S[k][0]}
/* changed from the page: the recorded clip of this sentence plays through the one shared audio element (ONE VOICE) */
const ME={yield:()=>{if(playing){stop();playing=false;label()}}};
function stop(){tok++;clearTimeout(timer);hushClip(ME)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1&&!sitEnd()){k++;step()}else{playing=false;label()}},Math.max(1400+((b[9]||{}).h||0),min-(performance.now()-t0)))};
 if(voice){sayClip(CLIPS[0][k],ME,go,fin,()=>{if(me!==tok)return;go();clearTimeout(timer);timer=setTimeout(fin,n*430+900)});setTimeout(go,1200);timer=setTimeout(fin,n*850+7000)}else{go();timer=setTimeout(fin,n*430+900)}}
const label=()=>{$('play').textContent=playing?'Pause':sitEnd()?(sit()<2?'Play part '+(sit()+2):'Play again'):'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(sitEnd()){if(sit()<2)k++;else{k=sit()===3?S.findIndex(b=>b[0]===10):0;cur={...Z}}}playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),SIT.map((q,j)=>`<div class="st s${j}"><b>${j<3?`${j+1}. `:''}${q[2]}</b><span>${PARTS.slice(q[0],q[1]+1).map(x=>`<button>${x}</button>`).join('')}</span></div>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(/INPUT|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
/* ---------- slide the lines ---------- */
const st={a:3,b:1,c:1,d:2,e:9,f:8};let anim=0,hold='';const clip=(v0,a,b0)=>Math.max(a,Math.min(b0,v0));
const RM={x0:-10.4,x1:10.4,y0:-6.4,y1:6.4};
function lines(s0,W,H,th,h0=''){
 const fs=Math.max(13,Math.min(20,W/40)),Q=kit(W,H,th,fs),{c,n,tx,ln,dt}=Q,sm=W<460,R0=sm?{...RM,x0:-6.4,x1:9.4}:RM,A0=axes(Q,{x:4,y:4,w:W-8,h:H-8},R0),{X,Y}=A0,id=`m${Math.round(W)}`;let O=A0.O+tx(W-fs*.8,Y(0)-fs*.8,'x',{z:1.4,m:1,f:c.vio})+tx(X(0)+fs*1,fs*1.4,'y',{z:1.4,m:1,f:c.or})+`<clipPath id="${id}"><rect x="4" y="4" width="${n(W-8)}" height="${n(H-8)}"/></clipPath>`;
 const S0=solve(s0.a,s0.b,s0.c,s0.d,s0.e,s0.f),same=!S0&&Math.abs(s0.a*s0.f-s0.c*s0.e)<1e-6&&Math.abs(s0.b*s0.f-s0.d*s0.e)<1e-6,line=(a,b0,e0,col,w0)=>{const g0=seg(R0,a,b0,e0);return g0?`<g clip-path="url(#${id})">${ln(X(g0[0][0]),Y(g0[0][1]),X(g0[1][0]),Y(g0[1][1]),col,w0)}</g>`:''};
 O+=line(s0.c,s0.d,s0.f,c.red,(h0==='2'?11:7)+(same?7:0))+line(s0.a,s0.b,s0.e,c.blue,h0==='1'?11:7);
 const inn=S0&&S0[0]>R0.x0&&S0[0]<R0.x1&&S0[1]>R0.y0&&S0[1]<R0.y1;if(inn)O+=ln(X(S0[0]),Y(S0[1]),X(S0[0]),Y(0),c.vio,5,1,'10 7')+ln(X(S0[0]),Y(S0[1]),X(0),Y(S0[1]),c.or,5,1,'10 7');
 O+=A0.T;const y0=fs*1.6,pl=(xx,s1,col,an)=>tx(xx,y0,s1,{f:col,z:sm?1:1.25,an,halo:1});O+=pl(fs*.8,eqn(s0.a,s0.b,s0.e),c.blue,'start')+tx(fs*.8,y0+fs*1.8,eqn(s0.c,s0.d,s0.f),{f:c.red,z:sm?1:1.25,an:'start',halo:1});
 if(inn){const L0=S0[0]>R0.x1*.55;O+=dt(X(S0[0]),Y(S0[1]),h0==='3'?18:14,c.ink,1,c.bg)+tx(X(S0[0])+(L0?-1:1)*fs*1.2,Y(S0[1])-fs*1,`(${nf(S0[0])}, ${nf(S0[1])})`,{an:L0?'end':'start',z:sm?1.1:1.4,halo:1})}
 else if(S0){const m=Math.max(Math.abs(S0[0])/9.2,Math.abs(S0[1])/5.6),px=clip(X(S0[0]/m),30,W-30),py=clip(Y(S0[1]/m),30,H-30),ux=Math.sign(S0[0])*Math.min(1,Math.abs(S0[0]/m)/9),uy=-Math.sign(S0[1])*Math.min(1,Math.abs(S0[1]/m)/5.5);O+=Q.ar(px-ux*46,py-uy*46,px+ux*10,py+uy*10,c.ink,8)+tx(clip(px-ux*60,fs*5,W-fs*5),py-uy*50+fs*(uy>=0?-.4:1.6),`crossing at (${nf(S0[0],1)}, ${nf(S0[1],1)})`,{halo:1,z:1.05})}
 return Q.w(O)}
const T2=(s0,first)=>first&&Math.abs(s0)===0?'0':nf(s0);
function drawMove(){const G0=$('ga');if(!G0)return;if(G0.clientWidth)mk(G0,lines(st,G0.clientWidth,G0.clientHeight,theme(),hold));
 const {a,b:B0,c:C0,d:D1,e:E0,f:F0}=st,dt0=a*D1-B0*C0,S0=solve(a,B0,C0,D1,E0,F0),F=v0=>nf(v0);
 mk($('eq2'),S0?`<span>${XY} = ${fr('1',F(dt0))} ${mx([F(D1),F(-B0)],[F(-C0),F(a)])} ${mx([g(F(E0))],[g(F(F0))])} = ${mx([v(F(S0[0]))],[o(F(S0[1]))])}</span>`:`<span>determinant = ${F(a)}(${F(D1)}) − (${F(B0)})(${F(C0)}) = ${r('0')}</span><span class="r">no inverse</span>`);
 const none=(a===0&&B0===0)||(C0===0&&D1===0),same=Math.abs(a*F0-C0*E0)<1e-6&&Math.abs(B0*F0-D1*E0)<1e-6,par=!S0;
 mk($('live'),none?'<span>Both coefficients of one equation are zero, so it is not a line any more.</span>':S0?`<span>Determinant ${F(a*D1)} − ${B0*C0<0?'('+F(B0*C0)+')':F(B0*C0)} = <b>${F(dt0)}</b>. ${hold==='3'?'Both known numbers change as the crossing moves.':Math.abs(dt0)<.14*Math.hypot(a,B0)*Math.hypot(C0,D1)?'It is small, so the lines are nearly parallel and the crossing runs far away.':'Slide a line: the inverse stays the same, and only the green column changes.'}</span>`:same?'<span><b class="r">Zero determinant.</b> One line lies on the other, so every point on it is a solution.</span>':'<span><b class="r">Zero determinant.</b> The lines are parallel, so they never cross: there is no solution.</span>');
 for(const q of 'abcdef'){$('s'+q).value=st[q];$('o'+q).textContent=F(st[q])}save()}
function glide(to0,ms,done){cancelAnimationFrame(anim);if(calm){Object.assign(st,to0);drawMove();return}const f0={...st},t0=performance.now(),f=t1=>{const u=clip((t1-t0)/ms,0,1),e0=ease(u);for(const q in to0)st[q]=u===1?to0[q]:Math.round((f0[q]+(to0[q]-f0[q])*e0)*200)/200;drawMove();if(u<1)anim=requestAnimationFrame(f);else if(done)done()};anim=requestAnimationFrame(f)}
for(const q of 'abcdef')$('s'+q).oninput=e0=>{cancelAnimationFrame(anim);st[q]=+e0.target.value;for(const w of 'abcdef')if(w!==q)st[w]=Math.round(st[w]);drawMove()};
$('ex').querySelectorAll('[data-m]').forEach(e0=>e0.onclick=()=>{const m=e0.dataset.m.split(' ').map(Number);glide({a:m[0],b:m[1],c:m[2],d:m[3],e:m[4],f:m[5]},1100)});
/* turn line 2 until it is parallel to line 1: the determinant runs to zero and the crossing runs away */
$('par').onclick=()=>{cancelAnimationFrame(anim);const go=()=>glide({c:st.a,d:st.b},5200);if((st.a===0&&st.b===0)||Math.abs(st.a*st.d-st.b*st.c)<.5){Object.assign(st,{a:3,b:1,c:1,d:2,e:9,f:8});drawMove();setTimeout(go,500)}else{for(const w of 'abcdef')st[w]=Math.round(st[w]);go()}};
{const G0=$('ga'),at=e0=>{const q0=G0.getBoundingClientRect(),R0=G0.clientWidth<460?{...RM,x0:-6.4,x1:9.4}:RM;return[R0.x0+(e0.clientX-q0.left-4)/(q0.width-8)*(R0.x1-R0.x0),R0.y1-(e0.clientY-q0.top-4)/(q0.height-8)*(R0.y1-R0.y0),(R0.x1-R0.x0)/(q0.width-8),(R0.y1-R0.y0)/(q0.height-8)]};
 const far=(a,b0,e0,P0)=>{const v0=a*P0[0]+b0*P0[1]-e0,m=Math.hypot(a*P0[2],b0*P0[3]);return m?Math.abs(v0)/m:1e9},rd1=v0=>Math.round(v0*2)/2;
 const mv=e0=>{const P0=at(e0);if(hold==='3'){const X0=rd1(clip(P0[0],-9,9)),Y0=rd1(clip(P0[1],-6,6));st.e=clip(st.a*X0+st.b*Y0,-60,60);st.f=clip(st.c*X0+st.d*Y0,-60,60)}else if(hold==='1')st.e=Math.round(st.a*P0[0]+st.b*P0[1]);else if(hold==='2')st.f=Math.round(st.c*P0[0]+st.d*P0[1]);drawMove()};
 G0.onpointerdown=e0=>{const P0=at(e0),S0=solve(st.a,st.b,st.c,st.d,st.e,st.f),d3=S0?Math.hypot((S0[0]-P0[0])/P0[2],(S0[1]-P0[1])/P0[3]):1e9,d1=far(st.a,st.b,st.e,P0),d2=far(st.c,st.d,st.f,P0);if(Math.min(d1,d2,d3)>36)return;cancelAnimationFrame(anim);for(const q of 'abcd')st[q]=Math.round(st[q]);hold=d3<34?'3':d1<d2?'1':'2';e0.preventDefault();try{G0.setPointerCapture(e0.pointerId)}catch(_){}mv(e0)};
 G0.onpointermove=e0=>{if(hold)mv(e0)};G0.onpointerup=G0.onpointercancel=()=>{if(hold){hold='';drawMove()}}}
/* ---------- aim the arrows ---------- */
const am={n:0,x:[2,0],y:[0,2],won:0};let hx='',an2=0;const RX={x0:-4.6,x1:4.6,y0:-4.6,y1:4.6},RP={x0:-6.4,x1:8.4,y0:-6.2,y1:6.2};
const cc=q=>cf(q).replace('j',j);
const term=(q,s0)=>{const [R1,I1]=q;if(I1===0)return(R1===1?'':R1===-1?'−':mn(R1))+s0;if(R1===0)return(I1<0?'−':'')+j+(Math.abs(I1)===1?'':Math.abs(I1))+s0;return`(${cc(q)})${s0}`},ceq=(p0,q0,k0)=>{const t=term(q0,y);return`${term(p0,x)} ${t[0]==='−'?'− '+t.slice(1):'+ '+t} = ${g(cc(k0))}`};
function handles(W,H,th){const fs=Math.max(13,Math.min(19,W/24)),Q=kit(W,H,th,fs),{c,tx,dt,ar}=Q,u=Math.min((W-6)/9.2,(H-fs*2-6)/9.2),w0=u*9.2,A0=axes({...Q,tx:()=>''},{x:(W-w0)/2,y:fs*1.8+(H-fs*1.8-w0)/2,w:w0,h:w0},RX,1,1),{X,Y}=A0;let O=A0.O+tx(W/2,fs*1.05,'your x and y',{z:1.12});
 for(const v0 of[-4,-2,2,4])O+=(v0<4?tx(X(v0),Y(0)+fs*1.2,mn(v0),{z:.75,halo:1}):'')+(v0<4?tx(X(0)-fs*.45,Y(v0)+fs*.3,(v0<0?'−':'')+'j'+Math.abs(v0),{z:.75,an:'end',halo:1}):'');
 for(const [z0,col,s0] of[[am.x,c.vio,'x'],[am.y,c.or,'y']]){O+=ar(X(0),Y(0),X(z0[0]),Y(z0[1]),col,6)+dt(X(z0[0]),Y(z0[1]),hx===s0?17:13,col,1,c.bg)+tx(X(z0[0])+(z0[0]>2.4?-fs*1.1:fs*1.1),Y(z0[1])+(z0[1]>=0?-fs*.9:fs*1.7),`${s0} = ${cf(z0)}`,{an:z0[0]>2.4?'end':'start',f:col,halo:1,z:1.12})}
 return Q.w(O)}
function drawAim(){if(!$('p0'))return;const q=SETS[am.n],W=$('p1').clientWidth,H=$('p1').clientHeight,th=theme(),d0=(p0,r0,k0)=>cs(ca(cm(p0,am.x),cm(r0,am.y)),k0),m1=d0(q.a,q.b,q.e),m2=d0(q.c,q.d,q.f),D0=csol(q)[2];let w1=false,w2=false;
 if($('p0').clientWidth)mk($('p0'),handles($('p0').clientWidth,$('p0').clientHeight,th));
 if(W){for(const [id,a,b0,k0,s0,col] of[['p1',q.a,q.b,q.e,'equation 1','blue'],['p2',q.c,q.d,q.f,'equation 2','red']]){const fs=Math.max(13,Math.min(19,W/24)),Q=kit(W,H,th,fs),P0=cplane(Q,{x:2,y:0,w:W-4,h:H},RP,cm(a,am.x),cm(b0,am.y),k0,s0,PAL[th][col],1);mk($(id),Q.w(P0.O));if(id==='p1')w1=P0.hit;else w2=P0.hit}}
 mk($('eq3'),`<span>${ceq(q.a,q.b,q.e)}</span><span>${ceq(q.c,q.d,q.f)}</span>`);
 const n1=Math.hypot(...m1),n2=Math.hypot(...m2),win=n1<.02&&n2<.02;
 mk($('live3'),win?`<span><b class="gr">Both land.</b> ${am.won===2?`The inverse, ${fr('1',cc(D0))} ${mx([cc(q.d),cc(cs([0,0],q.b))],[cc(cs([0,0],q.c)),cc(q.a)])}, times the known numbers, gave it in one step.`:'You found it by hand.'} <i>x</i> = ${cc(am.x)}, <i>y</i> = ${cc(am.y)}.</span>`:`<span>Drag <b class="v"><i>x</i></b> and <b class="o"><i>y</i></b> until both sums land in the green rings. Equation 1 misses by ${n1<.02?'<b class="gr">0</b>':nf(n1)}, equation 2 by ${n2<.02?'<b class="gr">0</b>':nf(n2)}.</span>`)}
function fly(X1,Y1,ms,won){cancelAnimationFrame(an2);if(calm){am.x=X1;am.y=Y1;am.won=won;drawAim();return}const a=am.x,b0=am.y,t0=performance.now(),f=t1=>{const u=clip((t1-t0)/ms,0,1),e0=ease(u),l0=(p0,q0)=>u===1?[...q0]:[L(p0[0],q0[0],e0),L(p0[1],q0[1],e0)];am.x=l0(a,X1);am.y=l0(b0,Y1);if(u===1)am.won=won;drawAim();if(u<1)an2=requestAnimationFrame(f)};an2=requestAnimationFrame(f)}
$('useinv').onclick=()=>{const s0=csol(SETS[am.n]);fly(s0[0],s0[1],2400,2)};$('mess').onclick=()=>fly([2,0],[0,2],700,0);
$('ex3').querySelectorAll('[data-n]').forEach(e0=>e0.onclick=()=>{cancelAnimationFrame(an2);am.n=+e0.dataset.n;am.x=[2,0];am.y=[0,2];am.won=0;drawAim()});
{const G0=$('p0'),at=e0=>{const q0=G0.getBoundingClientRect(),W=q0.width,H=q0.height,fs=Math.max(13,Math.min(19,W/24)),u=Math.min((W-6)/9.2,(H-fs*2-6)/9.2),w0=u*9.2;return[(e0.clientX-q0.left-(W-w0)/2)/u-4.6,4.6-(e0.clientY-q0.top-fs*1.8-(H-fs*1.8-w0)/2)/u,u]},rd1=v0=>Math.round(clip(v0,-4.5,4.5)*2)/2;
 const mv=e0=>{const P0=at(e0);am[hx]=[rd1(P0[0]),rd1(P0[1])];am.won=1;drawAim()};
 G0.onpointerdown=e0=>{const P0=at(e0),d0=z0=>Math.hypot(z0[0]-P0[0],z0[1]-P0[1])*P0[2],dx=d0(am.x),dy=d0(am.y);if(Math.min(dx,dy)>44)return;cancelAnimationFrame(an2);hx=dx<=dy?'x':'y';e0.preventDefault();try{G0.setPointerCapture(e0.pointerId)}catch(_){}mv(e0)};
 G0.onpointermove=e0=>{if(hx)mv(e0)};G0.onpointerup=G0.onpointercancel=()=>{if(hx){hx='';drawAim()}}}
/* ---------- the student's three: complex answers in any usual form ---------- */
const rd=s0=>{s0=String(s0).replace(/\s|\*/g,'').replace(/[−–]/g,'-').replace(/i/gi,'j').replace(/J/g,'j');if(!s0||!/^[-+]?[^-+]+([-+][^-+]+)*$/.test(s0))return null;const z0=[0,0];for(const t of s0.match(/[-+]?[^-+]+/g)){const m=t.match(/^([-+]?)(j?)(\d*\.?\d*)(?:\/(\d+\.?\d*))?(j?)$/);if(!m||(m[2]&&m[5])||(!m[3]&&!m[2]&&!m[5])||m[3]==='.')return null;let v0=m[3]===''?1:+m[3];if(m[4])v0/=+m[4];if(m[1]==='-')v0=-v0;z0[m[2]||m[5]?1:0]+=v0}return z0};
/* changed from the page: the width goes in data-w and is set after mk() (the CSP blocks style attributes) */
const box=(id,l0,w0)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" data-w="${w0}">`;
const TQ=[
 {a:[5,0],b:[-2,0],c:[-2,0],d:[4,0],e:[16,0],f:[0,0],t:'Find the determinant, then <i>x</i> and <i>y</i>.',h:['Main diagonal minus the other one: 5(4) − (−2)(−2).','Swap the 5 and the 4, change the signs of both −2s, and divide by the determinant.'],s:[`determinant = 20 − 4 = 16`,`${AI} = ${fr('1','16')} ${mx(['4','2'],['2','5'])}`,`${x} = (4 · 16 + 2 · 0)/16 = 4`,`${y} = (2 · 16 + 5 · 0)/16 = 2`]},
 {a:[2,0],b:[-3,0],c:[-4,0],d:[6,0],e:[6,0],f:[9,0],pk:1,t:'Find the determinant. Then say what the two lines do.',h:['2(6) − (−3)(−4). Then compare the directions of the two lines.','Multiply the first equation by −2. The left side becomes the left side of the second. What about the right side?'],s:[`determinant = 12 − 12 = 0`,`first equation times −2:&ensp;−4${x} + 6${y} = −12`,`but the second one says&ensp;−4${x} + 6${y} = 9`,`parallel lines: no solution`]},
 {a:[2,1],b:[0,-1],c:[0,-1],d:[2,-1],e:[3,0],f:[9,0],z:1,t:'Find the determinant, then <i>x</i> and <i>y</i>. Type complex numbers like 4 − j2.',h:[`(2 + j)(2 − j) is 4 − j², which is 5. Then subtract (−j)(−j), which is −1.`,'Swap the main diagonal, change both −j to j, divide by the determinant, and multiply by 3 and 9.'],s:[`determinant = 5 − (−1) = 6`,`${AI} = ${fr('1','6')} ${mx([`2 − ${j}`,j],[j,`2 + ${j}`])}`,`${x} = [3(2 − ${j}) + 9${j}]/6 = (6 + ${j}6)/6 = 1 + ${j}`,`${y} = [3${j} + 9(2 + ${j})]/6 = (18 + ${j}12)/6 = 3 + ${j}2`]}];
const PK=['cross at one point','never cross','are the same line'];
mk($('qs'),TQ.map((q,k0)=>`<div class="q" id="q${k0}"><p class="m big">${ceq(q.a,q.b,q.e)}<br>${ceq(q.c,q.d,q.f)}</p><p class="ask">${q.t}</p><div class="pg"></div><div class="m in"><span>determinant = ${box('i'+k0+'d','determinant',3.4)}</span>${q.pk?'':`<br><span>${x} = ${box('i'+k0+'x','x',q.z?4.6:3.2)}</span><span>${y} = ${box('i'+k0+'y','y',q.z?4.6:3.2)}</span>`}</div>${q.pk?`<div class="bt pk" role="group" aria-label="The two lines">${PK.map((s0,e0)=>`<button data-q="${e0}">${s0}</button>`).join('')}</div>`:''}<div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));$('qs').querySelectorAll('input[data-w]').forEach(e0=>e0.style.width=e0.dataset.w+'em');
const ok=[0,0,0],hn=[0,0,0];let pkd=-1;
function small(k0,W,H,th){const q=TQ[k0],fs=Math.max(13,Math.min(17,W/26)),Q=kit(W,H,th,fs);if(!q.z){const s0={a:q.a[0],b:q.b[0],c:q.c[0],d:q.d[0],e:q.e[0],f:q.f[0]},R0={x0:-4.4,x1:8.4,y0:-3.4,y1:5.4},A0=axes(Q,{x:2,y:2,w:W-4,h:H-4},R0),{X,Y}=A0;let O=A0.O+A0.T;if(!ok[k0])return Q.w(O);const id='t'+k0,ln1=(a,b0,e0,col)=>{const g0=seg(R0,a,b0,e0);return`<g clip-path="url(#${id})">${Q.ln(X(g0[0][0]),Y(g0[0][1]),X(g0[1][0]),Y(g0[1][1]),col,6)}</g>`};O=A0.O+`<clipPath id="${id}"><rect x="2" y="2" width="${W-4}" height="${H-4}"/></clipPath>`+ln1(s0.c,s0.d,s0.f,Q.c.red)+ln1(s0.a,s0.b,s0.e,Q.c.blue)+A0.T;const S0=solve(s0.a,s0.b,s0.c,s0.d,s0.e,s0.f);if(S0)O+=Q.dt(X(S0[0]),Y(S0[1]),11,Q.c.ink,1,Q.c.bg)+Q.tx(X(S0[0])+fs,Y(S0[1])+fs*1.7,`(${nf(S0[0])}, ${nf(S0[1])})`,{an:'start',z:1.2,halo:1});return Q.w(O)}
 const S0=ok[k0]?csol(q):[[0,0],[0,0]],R0={x0:-1.8,x1:9.8,y0:-3.6,y1:5.6};let O='';for(const [e0,a,b0,k1,s0,col] of[[0,q.a,q.b,q.e,'equation 1','blue'],[1,q.c,q.d,q.f,'equation 2','red']])O+=cplane(Q,{x:2+e0*W/2,y:0,w:W/2-6,h:H},R0,cm(a,S0[0]),cm(b0,S0[1]),k1,s0,Q.c[col],ok[k0]).O;return Q.w(O)}
const pics=()=>TQ.forEach((q,k0)=>{const e0=$('q'+k0).querySelector('.pg');if(e0.clientWidth)mk(e0,small(k0,e0.clientWidth,e0.clientHeight,theme()))});
const same=(a,b0,t=.03)=>Math.hypot(a[0]-b0[0],a[1]-b0[1])<t,mark=()=>$('q1').querySelectorAll('[data-q]').forEach(e0=>e0.classList.toggle('on',+e0.dataset.q===pkd));
TQ.forEach((q,k0)=>{const R0=$('q'+k0),fb=R0.querySelector('.fb'),say=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)};R0.querySelectorAll('input').forEach(e0=>{e0.addEventListener('input',()=>{say('');save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const D9=e0.target.dataset||{};if(D9.q!==undefined){pkd=+D9.q;mark();say('');save();return}if(!D9.a)return;
  if(D9.a==='h'){say('Hint: '+q.h[Math.min(hn[k0]++,1)]);return}
  if(D9.a==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));if(!d0.hidden){ok[k0]=1;pics()}return}
  const S0=q.pk?null:csol(q),D0=cs(cm(q.a,q.d),cm(q.b,q.c)),d0=rd($('i'+k0+'d').value);if(!d0){say('Fill in the determinant first.','no');return}
  if(!same(d0,D0)){const plus=ca(cm(q.a,q.d),cm(q.b,q.c));say(`The determinant is not ${cc(d0)}. ${same(d0,plus)?'You added the other diagonal: subtract it.':'Multiply the main diagonal, then subtract the product of the other two.'}`,'no');return}
  if(q.pk){if(pkd<0){say('The determinant is right. Now pick what the lines do.','no');return}if(pkd===1){say('Yes. Same direction, but 9 is not −2 times 6, so they never cross: no solution.','ok');ok[k0]=1;pics()}else say(pkd===0?'A zero determinant means the lines have the same direction. Can they still cross at one point?':'Multiply the first equation by −2 and compare the right sides.','no');return}
  const x0=rd($('i'+k0+'x').value),y0=rd($('i'+k0+'y').value);if(!x0||!y0){say('The determinant is right. Now fill in <i>x</i> and <i>y</i>.','no');return}
  const l1=ca(cm(q.a,x0),cm(q.b,y0)),l2=ca(cm(q.c,x0),cm(q.d,y0));if(same(x0,S0[0])&&same(y0,S0[1])){say('Yes. Both equations are true with these numbers.','ok');ok[k0]=1;pics()}else say(same(x0,S0[1])&&same(y0,S0[0])?'You have the two answers the wrong way round.':`Put them back: ${same(l1,q.e)?'the first equation works, but ':`the first equation gives ${cc(l1)}, not ${cc(q.e)}${same(l2,q.f)?'.':', and '}`}${same(l2,q.f)?(same(l1,q.e)?'':' The second one works.'):`the second gives ${cc(l2)}, not ${cc(q.f)}.`}`,'no')}});
/* ---- keep the work in this browser ---- */
/* changed from the page: the key names this lecture (the page used mx1) */
const WORK_KEY='ece2003-c16b-work';
let ready=false;function save(){if(!ready)return;try{localStorage.setItem(WORK_KEY,JSON.stringify({s:Object.values(st).map(Math.round),p:pkd,i:[...document.querySelectorAll('#qs input')].map(e0=>e0.value)}))}catch(_){}}
Object.assign(st,{a:3,b:1,c:1,d:2,e:9,f:8});try{const v0=JSON.parse(localStorage.getItem(WORK_KEY)||'null');if(v0){'abcdef'.split('').forEach((q,k0)=>{const m=k0>3?60:5,w=+v0.s[k0];if(isFinite(w))st[q]=clip(w,-m,m)});pkd=[0,1,2].includes(v0.p)?v0.p:-1;document.querySelectorAll('#qs input').forEach((e0,k0)=>e0.value=(v0.i||[])[k0]||'')}}catch(_){}mark();ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e0=>e0.value='');pkd=-1;mark();TQ.forEach((q,k0)=>{ok[k0]=hn[k0]=0;const R0=$('q'+k0);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();save()};
const all=()=>{drawMove();drawAim();pics()};document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','move','aim','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();
}
// ── END THE PAGE ─────────────────────────────────────────────────────────────────────────────────
