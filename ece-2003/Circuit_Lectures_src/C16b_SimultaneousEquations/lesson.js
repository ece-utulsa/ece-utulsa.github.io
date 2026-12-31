// ── THE PAGE ─────────────────────────────────────────────────────────────────────────────────────
/* Doug's page "Two equations at once: solving equations with matrices" (artifact version 1798659938-67fe, 30 Dec 2026), its script
   as played, in one block: the Lecture (84 sentences in ten parts, played straight through), Build it, Slide it and Your turn.
   Changed from the page only where marked "changed from the page" and in these places: mk() in place of the browser's markup parser,
   recorded clips (sayClip/hushClip) in place of the browser's voice, the theme kept (keepTheme), the off-screen sentence
   counter (#lpos) for screen readers and lecture_check, data-q in place of data-p on the three answer buttons of
   Your turn 2 (lecture_check's walker reads data-p as the name of a narrated player), no test object (the page's TT) and no global test handle. */
{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces: row 1 blue, row 2 red, row 3 black; x violet, y orange, the known numbers green ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`,dn=h=>`<sub>${h}</sub>`;
const sp=c=>h=>`<span class="${c}">${h}</span>`,o=sp('o'),b=sp('b'),r=sp('r'),g=sp('gr'),v=sp('v');
const mx=(...R)=>`<span class="mx${R.length>2?' m3':''}">${R.map(w=>`<span>${w.map(q=>`<b>${q}</b>`).join('')}</span>`).join('')}</span>`,bk=h=>`<span class="bb">[</span>${h}<span class="bb">]</span>`;
const x=v(i('x')),y=o(i('y')),j=i('j'),A=i('A'),X=i('X'),K=g(i('K')),AI=A+up('−1'),VA=b(i('V')+dn('A')),VB=b(i('V')+dn('B')),VC=b(i('V')+dn('C')),I1=r(i('I')+dn('1')),I2=r(i('I')+dn('2'));
/* captions use {names}; the voice reads them as words */
const TOK={x:[i('x'),'ex'],y:[i('y'),'why'],A:[i('A'),'Ay'],X:[i('X'),'capital ex'],K:[i('K'),'kay'],AX:[i('A')+' '+i('X'),'Ay ex'],AI:[i('A')+up('−1'),'Ay inverse'],VA:[VA,'vee Ay'],VB:[VB,'vee B'],VC:[VC,'vee C'],j:[j,'jay '],B:[i('B'),'B']};
const spell=t=>[['phasor','fayzer'],['voltage','voltidge']].reduce((u,[a,b0])=>u.replace(new RegExp('\\b'+a+'(s?)\\b','gi'),(m,z)=>(m[0]===m[0].toUpperCase()?b0[0].toUpperCase()+b0.slice(1):b0)+z),t);
const cap=t=>t.replace(/(\d)\{(x|y)\}/g,(m,d,q)=>d+TOK[q][0]).replace(/\{(\w+)\}/g,(m,q)=>TOK[q][0]),say=t=>t.replace(/(\d)\{(x|y)\}/g,'$1 {$2}').replace(/\{(\w+)\}/g,(m,q)=>TOK[q][1]).replace(/\b0\b/g,'zero').replace(/2,000/g,'2 thousand').replace(/1850/g,'18 50').replace(/1858/g,'18 58').replace(/ +/g,' ').replace(/ ([.,:?])/g,'$1').replace(/:/g,'.').replace(/’/g,"'").replace(/\. ([a-z])/g,(m,c)=>'. '+c.toUpperCase());
/* the equations that come back */
const XY=mx([x],[y]),NA=mx([b('3'),b('1')],[r('1'),r('2')]),NK=mx([g('9')],[g('8')]),NI=mx(['2','−1'],['−1','3']),V3=mx([VA],[VB],[VC]);
const E1=`3${x} + ${y} = ${g('9')}`,E2s=`2${y} = ${g('8')} − ${x}`,E2=`${x} + 2${y} = ${g('8')}`,F1=`4${x} − ${y} = ${g('10')}`,F2s=`3${y} = 2${x}`,F2=`−2${x} + 3${y} = ${g('0')}`;
const NN=mx([b('4'),b('−1')],[r('−2'),r('3')]),NNK=mx([g('10')],[g('0')]),ZA=mx([b('1'),b('2')],[r('2'),r('4')]);
const h1=fr('1','2'),h2=fr('1','1'),LB=`${VB}${bk(`${h1} + ${h1} + ${h2}`)} − ${VA}${bk(h1)} − ${VC}${bk(h2)} = 0`,LC=`${VC}${bk(`${h2} + ${h2}`)} − ${VB}${bk(h2)} = 0`;
const R1=`${VA} = ${g('12')}`,R2s=`4${VB} − ${VA} − 2${VC} = 0`,R3s=`2${VC} − ${VB} = 0`,R2=`−${VA} + 4${VB} − 2${VC} = ${g('0')}`,R3=`−${VB} + 2${VC} = ${g('0')}`,A3=mx([b('1'),b('0'),b('0')],[r('−1'),r('4'),r('−2')],['0','−1','2']),K3=mx([g('12')],[g('0')],[g('0')]);
const C1=`(1 + ${j}2)${x} − ${j+y} = ${g('6∠0°')}`,C2=`−${j+x} + (1 + ${j})${y} = ${g('0')}`,CA=mx([b(`1 + ${j}2`),b('−'+j)],[r('−'+j),r(`1 + ${j}`)]);
/* ---------- the lines that stay beside the picture. [part, id, line, step] ---------- */
const four=pt=>[[pt,'q1','Line up the unknowns.',1],[pt,'q2',`Write ${A}, ${X} and ${K}.`,2],[pt,'q3',`Solve: ${X} = ${AI} ${K}.`,3],[pt,'q4','Check both equations.',4]];
const D=[...four(0),
[1,'w0',`${E1},&ensp;${E2s}`],[1,'w1',E1,1],[1,'w2',E2,1],[1,'w3',`${A} = ${NA}`,2],[1,'w4',`${X} = ${XY}`,2],[1,'w5',`${K} = ${NK}`,2],[1,'w6',`${A} ${X} = ${K}`,2],
[2,'h0',`${X} = ${AI} ${K}`,3],[2,'h1','determinant = 6 − 1 = 5',3],[2,'h2',`swap: ${mx(['2','1'],['1','3'])}`,3],[2,'h3',`signs: ${NI}`,3],[2,'h4',`${AI} = ${fr('1','5')} ${NI}`,3],[2,'h5',`${x} = (18 − 8)/5 = 2`,3],[2,'h6',`${y} = (−9 + 24)/5 = 3`,3],[2,'h7','3(2) + 3 = 9',4],[2,'h8','2(3) = 8 − 2',4],
[3,'c1',`${A} = ${NA}, 2 × 2`,3],[3,'c2',`${K} = ${NK}, 2 × 1`,3],[3,'c3',`enter ${AI} × ${K}`,3],[3,'c4',`${XY} = ${mx(['2'],['3'])}`,3],[3,'c5','3(2) + 3 = 9',4],[3,'c6','2(3) = 8 − 2',4],
[4,'m0',`${F1},&ensp;${F2s}`],[4,'m1',F2,1],[4,'m2',`${A} = ${NN}`,2],[4,'m3',`${K} = ${NNK}`,2],[4,'m4',`${x} = 3,&ensp;${y} = 2`,3],[4,'m5','4(3) − 2 = 10',4],[4,'m6','3(2) = 2(3)',4],
[5,'z0',`${x} + 2${y} = ${g('8')}`],[5,'z1',`2${x} + 4${y} = ${g('10')}`],[5,'z2',`${A} = ${ZA}`],[5,'z3','determinant = 4 − 4 = 0'],[5,'z4',`no ${AI}, no single answer`],
[6,'v0',R1,1],[6,'v1',R2,1],[6,'v2',R3,1],[6,'v3',`${A} = ${A3}`,2],[6,'v4',`${K} = ${K3}`,2],[6,'v5',`${VA} = 12 V, ${VB} = 4 V, ${VC} = 2 V`,3],[6,'v8','−12 + 4(4) − 2(2) = 0',4],[6,'v9','−4 + 2(2) = 0',4],[6,'v10',`source 24 V: 24 V, 8 V, 4 V`],
[7,'k0',`${C1}<br>${C2}`,1],[7,'k1',`${A} = ${CA}`,2],[7,'k2',`${K} = ${mx([g('6∠0°')],[g('0')])}`,2],[7,'k3',`${x} = 2.83∠−45°`,3],[7,'k4',`${y} = 2∠0°`,3],[7,'k5',`(−2 − ${j}2) + (2 + ${j}2) = 0`,4],
...four(9)];

/* ---------- the script: one entry = one spoken sentence, one step, one picture. n: step number, h: extra hold ---------- */
/* em equations and boxes (en which set, al lined up, co columns, f1 f2 f3 rows flying, fx fk X and K, hr lit equation, sv sr a row times the column, rs answers, kv source doubled), ca calculator (cA cK cc cr filled, ce error, ky lit key), ck circuit with its voltages cv, iv and ml the 2 by 2 by hand, gx lines, bd counting board, sm summary */
const Z={em:0,en:1,bx:0,zo:0,al:0,co:0,f1:0,f2:0,f3:0,fx:0,fk:0,hr:0,sv:0,sr:0,rs:0,kv:0,ca:0,cA:0,cK:0,cc:0,cr:0,ce:0,ky:0,ck:0,cv:0,iv:0,cs:2,rt:0,sg:0,sn:0,d1:0,d2:0,dt:0,dv:0,id:0,ml:0,ms:2,m1:0,m2:0,gx:0,l1:0,l2:0,cr2:0,dr:0,l3:0,l4:0,a3:1,b3:2,e3:8,a4:3,b4:1,e4:9,a1:3,b1:1,e1:9,a2:1,b2:2,e2:8,run:0,rn:0,bd:0,st1:0,st2:0,nm:0,sm:0,k1:0,k2:0,k3:0,k4:0};
const E=(en,q)=>({em:1,en,...(q.f1?{bx:1}:{}),...(q.co||q.f1?{zo:1}:{}),...q}),AL={al:1},FA={al:1,f1:1,f2:1,f3:1},FF={...FA,fx:1,fk:1},DD={d1:1,d2:1,dt:1},V={iv:1,cs:2},VV={...DD,rt:1,sg:1,sn:1,dv:1},G={gx:1,l1:1,l2:1,cr2:1,dr:1},ZM={iv:1,cs:5},ZZ={gx:1,l1:1,l2:1,a1:1,b1:2,e1:8,a2:2,b2:4,e2:10},C=(en,q)=>({ca:1,en,...q}),CF={cA:1,cK:1};
const PARTS=['See it once','Write the matrix','Solve by hand','Solve by calculator','Minus signs','No answer','Three unknowns','AC numbers','History','Summary'],SIT=[[0,1,'Write the matrix'],[2,3,'Solve it'],[4,7,'More examples'],[8,9,'Wrap up']],HEAD={0:'The matrix method',1:'Write the matrix',2:'Solve by hand',3:'Solve by calculator',4:'Example 2: minus signs',5:'Example 3: no answer',6:'Example 4: three node voltages',7:'Example 5: AC numbers',9:'The matrix method'};
const n=(k0,h=0)=>({n:k0,h}),nq=(k0,h=0)=>({n:k0,h,q:1});
const s=(pt,c0,eq,lit,ln,pic,an,fr0,ex)=>[pt,cap(c0),(ex&&ex.n&&!ex.q?'Step '+ex.n+'. ':'')+spell((ex&&ex.v)||say(c0)),eq,lit,ln,pic,an||null,fr0||null,ex||{}];
const S=[
s(0,'Here are two equations with two unknowns, {x} and {y}. One pair of numbers makes both of them true.',[p('a','',E1),p('b','',E2s)],'a b','',E(1,{})),
s(0,'A matrix finds that pair. Watch the whole method once: line up, fill the boxes, and solve.',[`${A} ${X} = ${K}`,p('a','',`${x} = 2,&ensp;${y} = 3`)],'a','q1 q2 q3',E(1,{...FF,rs:1}),{al:[2600,900],f1:[3700,900],f2:[4200,900],fx:[4700,700],fk:[4900,700],rs:[6300,900]},{al:0,f1:0,f2:0,fx:0,fk:0,rs:0},{h:900}),
s(0,'There are four steps. Line up the unknowns. Write the matrix equation. Solve it. And check the answer.',[p('a','','line up'),p('b','','write'),p('c','','solve'),p('d','','check')],'a b c d','q1 q2 q3 q4',E(1,{...FF,rs:1})),
s(0,'Now we do it slowly, one step at a time, first by hand and then on the calculator.',[p('a','',E1),p('b','',E2s)],'a b','',E(1,{})),

s(1,'Line up the unknowns. In every equation, {x} comes first, then {y}, and the plain number goes alone on the right side.',[p('a','',`${x} , ${y} = number`)],'a','w0',E(1,{}),null,null,n(1)),
s(1,'The first equation is already in that order: 3{x}, plus {y}, equals 9.',[p('a','',E1)],'a','w1',E(1,{hr:1}),null,null,nq(1)),
s(1,'The second one is not. Its {x} is on the right side, with a minus sign.',[`2${y} = ${g('8')} `+p('a','',`− ${x}`)],'a','w0',E(1,{hr:2}),null,null,nq(1)),
s(1,'So add {x} to both sides. Now it reads {x} plus 2{y} equals 8.',[p('a','',E2)],'a','w2',E(1,{al:1,hr:2}),{al:[1300,1600]},{al:0},nq(1,600)),
s(1,'Now every column has one job. There is a column for {x}, a column for {y}, and a column for the plain numbers.',[p('a','',E1),p('b','',E2)],'a b','w1 w2',E(1,{al:1,co:1}),{co:[2300,3600,1]},{co:0},nq(1,700)),
s(1,'Write the matrix {A}. It holds only the numbers that multiply {x} and {y}. It is a box with two rows and two columns.',[`${A} = `+p('a','',mx(['&ensp;','&ensp;'],['&ensp;','&ensp;']))],'a','',E(1,{al:1,f1:.001}),null,null,n(2)),
s(1,'The first equation gives the first row. The number on {x} is 3. A {y} with nothing in front of it means 1{y}, so the second number is 1.',[`${A} = `+p('a','',mx([b('3'),b('1')],['&ensp;','&ensp;']))],'a','w1',E(1,{al:1,f1:1,hr:1}),{f1:[2300,3900,1]},{f1:0},nq(2,500)),
s(1,'The second equation gives the second row: 1, and 2.',[`${A} = `+p('a','',NA)],'a','w2 w3',E(1,{...FA,hr:2}),{f2:[1900,2200,1]},{f2:0},nq(2,500)),
s(1,'The two unknowns go in a column, called {X}: {x} on top, and {y} below it.',[`${X} = `+p('a','',XY)],'a','w4',E(1,{...FA,fx:1}),{fx:[2300,1300]},{fx:0},nq(2)),
s(1,'The numbers on the right side go in a column, called {K}: 9, and 8.',[`${K} = `+p('a','',NK)],'a','w5',E(1,{...FF}),{fk:[2300,1400]},{fk:0},nq(2)),
s(1,'So the two equations are now one matrix equation: {AX} equals {K}.',[p('a','',`${A} ${X} = ${K}`),`${NA} ${XY} = ${NK}`],'a','w6',E(1,{...FF}),null,null,nq(2,700)),
s(1,'Test it by multiplying. Go across the first row of {A}, and down {X}: 3 times {x}, plus 1 times {y}, equals 9. That is the first equation.',[p('a','',`3 · ${x} + 1 · ${y} = ${g('9')}`)],'a','w1',E(1,{...FF,sr:1,sv:1}),{sv:[1500,6200,1]},{sv:0},nq(2,300)),
s(1,'Across the second row, and down {X}: 1 times {x}, plus 2 times {y}, equals 8. That is the second equation. Nothing was lost.',[p('a','',`1 · ${x} + 2 · ${y} = ${g('8')}`)],'a','w2',E(1,{...FF,sr:2,sv:1}),{sv:[300,5600,1]},{sv:0},nq(2,1200)),

s(2,'Solve. With plain numbers, 5{x} equals 10, you divide both sides by 5. That is the same as multiplying by 1 over 5.',[p('a','',`${fr('1','5')} · 5${x} = ${fr('1','5')} · 10`)],'a','',E(1,{...FF}),null,null,n(3)),
s(2,'There is no division by a matrix. But a matrix can have an inverse, and multiplying by the inverse does the same job.',[`${A} ${X} = ${K}`,p('a','',AI)],'a','',E(1,{...FF}),null,null,{...nq(3),v:'There is no division by a matrix. But a matrix can have an inverse, written Ay with a small negative 1. Multiplying by the inverse does the same job.'}),
s(2,'Why? The inverse times {A} gives 1, 0, 0, 1. That box changes nothing, just like the number 1, so {X} is left alone.',[`${AI} ${A} = `+p('a','',mx(['1','0'],['0','1'])),`${AI} ${A} ${X} = `+p('b','',X)],'a b','',E(1,{...FF}),null,null,nq(3,500)),
s(2,'Multiply both sides by the inverse, and {X} equals the inverse of {A}, times {K}. The order matters: the inverse goes first.',[p('a','',`${X} = ${AI} ${K}`)],'a','h0',E(1,{...FF}),null,null,nq(3,700)),
s(2,'For a 2 by 2 matrix, you can find the inverse by hand. Start with the main diagonal, and multiply: 3 times 2 is 6.',[`${A} = ${NA}`,p('a','','3 × 2 = 6')],'a','',{...V,d1:1},{d1:[4300,1000]},{d1:0},nq(3)),
s(2,'Multiply the other diagonal: 1 times 1 is 1.',[`${A} = ${NA}`,p('a','','1 × 1 = 1')],'a','',{...V,d1:1,d2:1},{d2:[900,1000]},{d2:0},nq(3)),
s(2,'Subtract the second from the first: 6 minus 1 is 5. This number is called the determinant.',[p('a','','determinant = 6 − 1 = 5')],'a','h1',{...V,...DD},{dt:[1900,800]},{dt:0},nq(3,500)),
s(2,'Now build the inverse. Swap the two numbers on the main diagonal: the 3 and the 2 trade places.',[p('a','',mx(['2','1'],['1','3']))],'a','h2',{...V,...DD,rt:1,sg:1},{rt:[200,700],sg:[3200,2000]},{sg:0,rt:0},nq(3)),
s(2,'Change the signs of the other two. They stay where they are, and each 1 becomes negative 1.',[p('a','',NI)],'a','h3',{...V,...DD,rt:1,sg:1,sn:1},{sn:[3000,1500]},{sn:0},nq(3)),
s(2,'Divide by the determinant: put 1 over 5 in front. That is the inverse of {A}.',[`${AI} = `+p('a','',fr('1','5'))+' '+NI],'a','h4',{...V,...VV},{dv:[1700,800]},{dv:0},nq(3,600)),
s(2,'Multiply the inverse by {K}. Go across the top row: 2 times 9 is 18, and negative 1 times 8 is negative 8.',[`${XY} = ${fr('1','5')} ${NI} ${NK}`,p('a','','18 − 8')],'a','h4',{ml:1,m1:.6},{m1:[2200,5200,1]},{m1:0},nq(3)),
s(2,'18 minus 8 is 10, and 10 over 5 is 2. So {x} is 2.',[p('a','',`${x} = (18 − 8)/5 = 2`)],'a','h5',{ml:1,m1:1},{m1:[900,2400,1]},{m1:.6},nq(3,400)),
s(2,'Go across the bottom row: negative 1 times 9 is negative 9, and 3 times 8 is 24.',[`${XY} = ${fr('1','5')} ${NI} ${NK}`,p('a','','−9 + 24')],'a','h4',{ml:1,m1:1,m2:.6},{m2:[1700,4400,1]},{m2:0},nq(3)),
s(2,'Negative 9 plus 24 is 15, and 15 over 5 is 3. So {y} is 3.',[p('a','',`${y} = (−9 + 24)/5 = 3`)],'a','h6',{ml:1,m1:1,m2:1},{m2:[900,2600,1]},{m2:.6},nq(3,600)),
s(2,'Check, with the equations as they were given. In the first one, 3 times 2, plus 3, is 9.',[E1,p('a','','3(2) + 3 = 9')],'a','h7',E(1,{rs:1,hr:1}),{rs:[300,600]},{rs:0},n(4)),
s(2,'In the second one, 2 times 3 is 6, and 8 minus 2 is 6. Both are true, so the answer is right.',[E2s,p('a','','2(3) = 8 − 2')],'a','h8',E(1,{rs:1,hr:2}),null,null,nq(4,500)),
s(2,'Here is the same answer on a graph. Each equation is a straight line, and the matrix found the one point where the two lines cross: 2 and 3.',[p('a','',`${x} = 2`),p('b','',`${y} = 3`)],'a b','h5 h6',{...G},{l1:[900,1300],l2:[1900,1300],cr2:[6200,700],dr:[7400,1000]},{l1:0,l2:0,cr2:0,dr:0},nq(4,1400)),

s(3,'Now solve the same two equations with your calculator. Steps 1 and 2 do not change. You still line up, and you still write {A} and {K} yourself.',[`${A} = `+p('a','',NA),`${K} = `+p('b','',NK)],'a b','',E(1,{...FF})),
s(3,'Open the matrix menu, and make {A} a 2 by 2 matrix. Type it row by row: 3, 1, then 1, 2.',[`${A} = `+p('a','',NA)],'a','c1',C(1,{cA:1,ky:1}),{cA:[4000,3600,1]},{cA:0},n(3)),
s(3,'Make a second matrix for {K}. It has 2 rows and 1 column: 9, and 8. On your calculator, its name may be {B}.',[`${K} = `+p('a','',NK)],'a','c2',C(1,{...CF,ky:1}),{cK:[3400,1800,1]},{cK:0},nq(3)),
s(3,'Now enter the inverse of {A}, times {K}. The inverse is the key marked {x} with a small negative 1.',[p('a','',`${AI} × ${K}`)],'a','c3',C(1,{...CF,cc:1,ky:2}),{cc:[900,2200,1]},{cc:0},{...nq(3),v:'Now enter the inverse of Ay, times kay. The inverse is the key marked ex, with a small negative 1.'}),
s(3,'Press enter, and there is the answer: 2, and 3. The top number is {x}, and the bottom one is {y}.',[`${XY} = `+p('a','',mx([v('2')],[o('3')]))],'a','c4',C(1,{...CF,cc:1,cr:1,ky:4}),{cr:[700,700]},{cr:0},nq(3,500)),
s(3,'The calculator did the determinant, the swap, and the signs. The setup is your job, and one number in the wrong place gives a wrong answer.',[p('a','','setup: you'),p('b','','arithmetic: calculator')],'a b','c1 c2',C(1,{...CF,cc:1,cr:1,ky:4}),null,null,nq(3)),
s(3,'So always check. Put 2 and 3 back into the equations you were given.',[p('a','','3(2) + 3 = 9'),p('b','','2(3) = 8 − 2')],'a b','c5 c6',E(1,{rs:1}),null,null,n(4,500)),
s(3,'Some calculators have an equation solver instead. It asks for the same numbers: each row of {A}, and then its number from {K}.',[p('a','',`${b('3')}&ensp;${b('1')}&ensp;${g('9')}`),p('b','',`${r('1')}&ensp;${r('2')}&ensp;${g('8')}`)],'a b','c1 c2',E(1,{...FF}),null,null,{h:1000}),

s(4,'Example 2 has minus signs. 4{x} minus {y} equals 10, and 3{y} equals 2{x}. Pause here, and write {A} and {K} yourself.',[p('a','',F1),p('b','',F2s)],'a b','m0',E(2,{}),null,null,{h:3200}),
s(4,'Line up. The second equation has 2{x} on the right side. Subtract 2{x} from both sides, and it reads negative 2{x}, plus 3{y}, equals 0.',[p('a','',F2)],'a','m1',E(2,{al:1,hr:2}),{al:[4300,1700]},{al:0},n(1,400)),
s(4,'Write the matrix. Every number keeps its sign, and minus {y} means negative 1. So the first row is 4, and negative 1.',[`${A} = `+p('a','',mx([b('4'),b('−1')],['&ensp;','&ensp;']))],'a','',E(2,{al:1,f1:1,hr:1}),{f1:[4700,2600,1]},{f1:0},n(2)),
s(4,'The second row is negative 2, and 3.',[`${A} = `+p('a','',NN)],'a','m2',E(2,{...FA,hr:2}),{f2:[700,2000,1]},{f2:0},nq(2)),
s(4,'{K} is 10, and 0. Nothing was left on the right side of the second equation, so its number is 0.',[`${K} = `+p('a','',NNK)],'a','m3',E(2,{...FF}),{fx:[100,700],fk:[500,1500]},{fk:0,fx:0},nq(2,400)),
s(4,'Solve on the calculator. For negative 1 and negative 2, use the negative key, not the minus key. It gives {x} equals 3, and {y} equals 2.',[`${XY} = ${AI} ${K} = `+p('a','',mx([v('3')],[o('2')]))],'a','m4',C(2,{...CF,cc:1,cr:1,ky:4}),{cA:[1300,2600,1],cK:[4100,900,1],cc:[5200,1200,1],cr:[6700,700]},{cA:0,cK:0,cc:0,cr:0},n(3,500)),
s(4,'Check. 4 times 3, minus 2, is 10. And 3 times 2 equals 2 times 3. Both are true.',[p('a','','4(3) − 2 = 10'),p('b','','3(2) = 2(3)')],'a b','m5 m6',E(2,{rs:1}),null,null,n(4,1300)),

s(5,'Example 3 shows what can go wrong: {x} plus 2{y} equals 8, and 2{x} plus 4{y} equals 10.',[p('a','',`${x} + 2${y} = ${g('8')}`),p('b','',`2${x} + 4${y} = ${g('10')}`)],'a b','z0 z1 z2',E(3,{...FF}),{f1:[4200,1400],f2:[4900,1400],fx:[5400,800],fk:[5700,900]},{f1:0,f2:0,fx:0,fk:0},{h:300}),
s(5,'Enter it, and the calculator gives an error. Many of them call it a singular matrix.',[p('a','r','ERROR: singular matrix')],'a','z2',C(3,{...CF,cc:1,ce:1,ky:4}),{cA:[100,700,1],cK:[500,500,1],cc:[1000,700,1],ce:[2000,500]},{cA:0,cK:0,cc:0,ce:0}),
s(5,'Look at the determinant. 1 times 4 is 4, 2 times 2 is 4, and 4 minus 4 is 0. The inverse would divide by 0, so there is no inverse.',[p('a','r','determinant = 4 − 4 = 0')],'a','z3',{...ZM,...DD},{d1:[1500,900],d2:[2900,900],dt:[4300,800]},{d1:0,d2:0,dt:0},{h:400}),
s(5,'The graph shows why. The two lines have the same direction, so they never cross. No pair of numbers makes both equations true.',[p('a','',`${x} + 2${y} = ${g('8')}`),p('b','',`2${x} + 4${y} = ${g('10')}`)],'a b','z4',{...ZZ}),
s(5,'If the 10 were 16, the second line would lie on the first, and every point on it would work. That is no single answer either.',[`${x} + 2${y} = ${g('8')}`,`2${x} + 4${y} = `+p('a','',g('16'))],'a','z4',{...ZZ,e2:16},{e2:[600,3000]},{e2:10}),
s(5,'In a circuit problem, this error usually means that one of your equations is wrong, or that you wrote the same one twice. Go back to step 1.',[p('a','','error → check your equations')],'a','z4',C(3,{...CF,cc:1,ce:1}),null,null,{h:1200}),

s(6,'Now a circuit. It has three node voltages, {VA}, {VB} and {VC}, so it needs three equations. By hand that is slow, but the matrix takes the same four steps.',[p('a','',VA),p('b','',VB),p('c','',VC)],'a b c','',{ck:1}),
s(6,'You will learn to write these three equations in the next lecture. Today we take them as given, and we solve them.',[p('a','',R1),p('b','sm9',LB),p('c','sm9',LC)],'a b c','',{ck:1},null,null,{h:300}),
s(6,'Multiply the second equation by 2 to clear its fractions. In the third, 1 plus 1 is 2. So these are the three equations.',[p('a','',R1),p('b','',R2s),p('c','',R3s)],'a b c','',E(4,{}),null,null,{h:500}),
s(6,'Line up: {VA} first, then {VB}, then {VC}, in every equation.',[p('a','',R2),p('b','',R3)],'a b','v0 v1 v2',E(4,{al:1}),{al:[1500,1900]},{al:0},n(1,500)),
s(6,'The first equation has no {VB} and no {VC}. An unknown that is missing gets a 0. The third equation has no {VA}, so it starts with a 0.',[`${VA} + `+p('a','','0')+VB+' + '+p('b','','0')+VC+' = 12',p('c','','0')+VA+` − ${VB} + 2${VC} = 0`],'a b c','v0 v2',E(4,{al:1,co:1}),{co:[300,2600]},{co:0},nq(1,500)),
s(6,'Write the matrix. The first row is 1, 0, 0. This is the row of the voltage source, and it stays in the matrix.',[`${A} = `+p('a','',mx([b('1'),b('0'),b('0')],['&ensp;','&ensp;','&ensp;'],['&ensp;','&ensp;','&ensp;']))],'a','v0',E(4,{al:1,f1:1,hr:1}),{f1:[2300,2600,1]},{f1:0},n(2)),
s(6,'The second row is negative 1, 4, negative 2.',[`${A} = `+p('a','',mx([b('1'),b('0'),b('0')],[r('−1'),r('4'),r('−2')],['&ensp;','&ensp;','&ensp;']))],'a','v1',E(4,{al:1,f1:1,f2:1,hr:2}),{f2:[900,2600,1]},{f2:0},nq(2)),
s(6,'The third row is 0, negative 1, 2.',[`${A} = `+p('a','',A3)],'a','v2 v3',E(4,{...FA,hr:3}),{f3:[900,2600,1]},{f3:0},nq(2)),
s(6,'{K} is 12, 0, 0. The 12 is the source voltage.',[`${K} = `+p('a','',K3)],'a','v4',E(4,{...FF}),{fx:[100,800],fk:[500,1600]},{fx:0,fk:0},nq(2,600)),
s(6,'Solve. The swap only works for a 2 by 2, so for three unknowns, use the calculator. {A} is 3 by 3, and {K} is 3 by 1.',[`${V3} = `+p('a','',`${AI} ${K}`)],'a','v3 v4',C(4,{...CF,cc:1,ky:2}),{cA:[3900,2600,1],cK:[6600,1000,1],cc:[8000,900,1]},{cA:0,cK:0,cc:0},n(3)),
s(6,'Press enter: 12, 4, and 2.',[`${V3} = `+p('a','',mx(['12'],['4'],['2']))],'a','v5',C(4,{...CF,cc:1,cr:1,ky:4}),{cr:[700,700]},{cr:0},nq(3,500)),
s(6,'So {VA} is 12 volts, as it has to be, {VB} is 4 volts, and {VC} is 2 volts.',[p('a','',`${VA} = 12 V`),p('b','',`${VB} = 4 V`),p('c','',`${VC} = 2 V`)],'a b c','v5',{ck:1,cv:1},{cv:[300,700]},{cv:0},nq(3,500)),
s(6,'Check the other two equations. Negative 12, plus 4 times 4, minus 2 times 2, is 0. And negative 4, plus 2 times 2, is 0.',[p('a','','−12 + 16 − 4 = 0'),p('b','','−4 + 4 = 0')],'a b','v8 v9',E(4,{...FF,rs:1}),null,null,n(4,500)),
s(6,'Here is a bonus. Change the source from 12 to 24 volts. Only {K} changes, because {A} holds the resistors. Enter the new {K}, and every voltage doubles.',[`${K} = `+p('a','',mx([g('24')],[g('0')],[g('0')])),`${V3} = `+p('b','',mx(['24'],['8'],['4']))],'a b','v10',E(4,{...FF,rs:1,kv:1}),{kv:[5200,2200,1]},{kv:0},{h:1500}),

s(7,'In an AC circuit the numbers are complex, but the four steps are the same. These two equations are already lined up.',[p('a','',C1),p('b','',C2)],'a b','k0',E(5,{al:1}),null,null,nq(1)),
s(7,'Write the matrix. The first row is 1 plus {j}2, and negative {j}. The second row is negative {j}, and 1 plus {j}.',[`${A} = `+p('a','',CA)],'a','k1',E(5,{...FA}),{f1:[2300,2400,1],f2:[5300,2400,1]},{f1:0,f2:0},{...n(2),v:'Write the matrix. The first row is 1 plus jay 2, and negative jay. The second row is negative jay, and 1 plus jay.'}),
s(7,'{K} is 6 at 0 degrees, and 0.',[`${K} = `+p('a','',mx([g('6∠0°')],[g('0')]))],'a','k2',E(5,{...FF}),{fx:[100,800],fk:[500,1500]},{fx:0,fk:0},nq(2,300)),
s(7,'Solve. Set the calculator to complex mode, and to degrees. Then it is the same line: the inverse of {A}, times {K}.',[p('a','','complex, degrees'),p('b','',`${AI} × ${K}`)],'a b','k1 k2',C(5,{...CF,cc:1,ky:2}),{cA:[1200,2600,1],cK:[3900,900,1],cc:[5200,1400,1]},{cA:0,cK:0,cc:0},n(3)),
s(7,'{x} is 2.83 at negative 45 degrees, and {y} is 2 at 0 degrees.',[p('a','',`${x} = 2.83∠−45°`),p('b','',`${y} = 2∠0°`)],'a b','k3 k4',C(5,{...CF,cc:1,cr:1,ky:4}),{cr:[300,700]},{cr:0},nq(3)),
s(7,'Your calculator may show 2 minus {j}2 for {x}. That is the same number, so switch it to magnitude and phase.',[`${x} = 2 − ${j}2 = `+p('a','','2.83∠−45°')],'a','k3',C(5,{...CF,cc:1,cr:1,ky:4}),null,null,{...nq(3),v:'Your calculator may show 2 minus jay 2 for ex. That is the same number, so switch it to magnitude and phase.'}),
s(7,'Check the second equation, with {x} as 2 minus {j}2. The first product is negative 2 minus {j}2, the second is 2 plus {j}2, and the sum is 0.',[`−${j}(2 − ${j}2) + (1 + ${j})(2) = `+p('a','','0')],'a','k5',E(5,{al:1,hr:2}),null,null,{...n(4,500),v:'Check the second equation, with ex as 2 minus jay 2. The first product is negative 2 minus jay 2, the second is 2 plus jay 2, and the sum is zero.'}),
s(7,'Not every calculator takes complex numbers in a matrix. Try this example on yours before you need it.',[p('a','','try it on yours')],'a','k1 k2',C(5,{...CF,cc:1,cr:1}),null,null,{h:1300}),

s(8,'This idea is about 2,000 years old. A Chinese book, the Nine Chapters, solved three equations with rods on a counting board. Only the numbers were on the board, not the unknowns.',[p('a','','3'),p('b','','2'),p('c','','1'),p('d','','39')],'a b c d','',{bd:1}),
s(8,'In 1850 a box of numbers got the name matrix. In 1858 Arthur Cayley gave the rules for working with the whole box, and the inverse is one of them.',[p('a','','matrix, 1850'),p('b','','Cayley, 1858')],'a b','',{bd:1,nm:1},{nm:[600,6500,1]},{nm:0},{h:900}),

s(9,'So here is the whole method. Line up the unknowns, and give a missing one a 0.',[p('a','','line up')],'a','q1',{sm:1,k1:1},null,null,n(1)),
s(9,'Write {A}, {X} and {K}, and keep every sign.',[p('a','',`${A} ${X} = ${K}`)],'a','q2',{sm:1,k1:1,k2:1},null,null,n(2)),
s(9,'Solve: {X} equals the inverse of {A}, times {K}. A 2 by 2 can be done by hand. For anything larger, use the calculator.',[p('a','',`${X} = ${AI} ${K}`)],'a','q3',{sm:1,k1:1,k2:1,k3:1},null,null,n(3)),
s(9,'Check the answer in the equations you were given.',[p('a','','check')],'a','q4',{sm:1,k1:1,k2:1,k3:1,k4:1},null,null,n(4,700)),
s(9,'Now it is your turn. Below, you get the equations, and you fill in the matrix.',[p('a','',`${A} ${X} = ${K}`)],'a','q1 q2 q3 q4',{sm:1,k1:1,k2:1,k3:1,k4:1})
];
/* ---------- the picture, drawn from numbers ---------- */
/* changed from the page: ot, the orange for text and for the orange tiles with white text (light #c94700, as the page's text orange is darkened; dark as the page), and aria-hidden on the halo copies in tx(); cb, the fill of the lit columns (light #f7f8fa, as the page's #eef1f5 gives 4.43:1 under red and green text; dark as the page) */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#e05a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',ye:'#ffd400',on:'#fff',tile:'#101418',box:'#eef1f5',cb:'#f7f8fa'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',ot:'#ff8c1a',red:'#ff5a5a',vio:'#d08cff',gr:'#3cc87d',ye:'#ffd400',on:'#0c1016',tile:'#f4f6f8',box:'#1a212b',cb:'#1a212b'}};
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
/* a counting-rod numeral: upright rods for ones, flat rods for tens, five as one rod across */
const rods=(Q,X0,Y0,v0,s0,o0)=>{const {ln,c}=Q,t=Math.floor(v0/10),o1=v0%10;let O='';const one=(x,d,flat)=>{if(!d)return;const five=d>5,k0=five?d-5:d,g0=s0*.19;for(let q=0;q<k0;q++){const e0=(q-(k0-1)/2)*g0;O+=flat?ln(x-s0*.4,Y0+e0+(five?s0*.16:0),x+s0*.4,Y0+e0+(five?s0*.16:0),c.red,5,o0):ln(x+e0,Y0-s0*(five?.2:.42),x+e0,Y0+s0*.42,c.red,5,o0)}if(five)O+=flat?ln(x,Y0-s0*.5,x,Y0+s0*.16-(k0-1)*g0/2,c.red,5,o0):ln(x-s0*.42,Y0-s0*.36,x+s0*.42,Y0-s0*.36,c.red,5,o0)};
 if(t){one(X0-s0*.55,t,1);one(X0+s0*.5,o1,0)}else one(X0,o1,0);return O};
/* ---------- equations and the boxes they fill. One set: rows of terms (text and place as given, text when lined up, number for the box), the right side, the answers, the checks ---------- */
const NM={x:['x','','vio'],y:['y','','or'],z:['z','','red'],P:['V','A','blue'],Q:['V','B','blue'],R:['V','C','blue'],S:['I','1','red'],T:['I','2','red']};
const SE={
1:{nm:'xy',cx:[.25,.47],eq:.62,kx:.77,R:[{t:[['3x',.25,'3x','3'],['+ y',.47,'+ y','1']],e:.62,k:['9',.77,'9']},{t:[['− x',.66,'x','1'],['2y',.25,'+ 2y','2']],e:.4,k:['8',.52,'8']}],K:['9','8'],X:['2','3'],ck:['3(2) + 3 = 9','2(3) = 8 − 2']},
2:{nm:'xy',cx:[.25,.47],eq:.62,kx:.77,R:[{t:[['4x',.25,'4x','4'],['− y',.47,'− y','−1']],e:.62,k:['10',.77,'10']},{t:[['2x',.55,'−2x','−2'],['3y',.25,'+ 3y','3']],e:.4,k:['',.77,'0']}],K:['10','0'],X:['3','2'],ck:['4(3) − 2 = 10','3(2) = 2(3)']},
3:{nm:'xy',cx:[.25,.47],eq:.62,kx:.77,R:[{t:[['x',.25,'x','1'],['+ 2y',.47,'+ 2y','2']],e:.62,k:['8',.77,'8']},{t:[['2x',.25,'2x','2'],['+ 4y',.47,'+ 4y','4']],e:.62,k:['10',.77,'10']}],K:['8','10'],X:['?','?'],ck:['','']},
4:{nm:'PQR',cx:[.16,.38,.61],eq:.76,kx:.88,R:[{t:[['P',.16,'P','1'],['',.38,'+ 0Q','0'],['',.61,'+ 0R','0']],e:.3,k:['12',.42,'12']},{t:[['− P',.38,'−P','−1'],['4Q',.16,'+ 4Q','4'],['− 2R',.61,'− 2R','−2']],e:.76,k:['0',.88,'0']},{t:[['',.16,'0P','0'],['− Q',.38,'− Q','−1'],['2R',.16,'+ 2R','2']],e:.52,k:['0',.64,'0']}],K:['12','0','0'],X:['12','4','2'],ck:['','−12 + 16 − 4 = 0','−4 + 4 = 0']},
5:{nm:'xy',cx:[.23,.53],eq:.75,kx:.88,wd:1.75,R:[{t:[['(1 + j2)x',.23,'(1 + j2)x','1 + j2'],['− jy',.53,'− jy','−j']],e:.75,k:['6∠0°',.88,'6∠0°']},{t:[['−jx',.23,'−jx','−j'],['+ (1 + j)y',.53,'+ (1 + j)y','1 + j']],e:.75,k:['0',.88,'0']}],K:['6∠0°','0'],X:['2.83∠−45°','2∠0°'],ck:['','']}};
/* a term as text: numbers in the color of its row, each unknown in its own color */
/* changed from the page: an orange unknown (y) is drawn in the text orange ot */
const ft=(Q,s0,z,f)=>s0.replace(/[xyzPQRST]/g,m=>{const [a,b0,k0]=NM[m],e0=Q.fs*z,k1=k0==='or'?'ot':k0;return`<tspan font-family="STIX Two Text,Liberation Serif,serif" font-style="italic" font-size="${Q.n(e0*1.16)}" fill="${f||Q.c[k1]}">${a}</tspan>${b0?`<tspan font-size="${Q.n(e0*.62)}" dy="${Q.n(e0*.24)}" fill="${f||Q.c[k1]}">${b0}</tspan>`:''}`}).replace(/j/g,`<tspan font-family="STIX Two Text,Liberation Serif,serif" font-style="italic">j</tspan>`);
const rowc=(c,e0)=>[c.blue,c.red,c.ink][e0],so=u=>u*u*(3-2*u);
function boxes(Q,W,H,q){const {c,fs,tx,ln,rc,br,n}=Q,k0=q.em,d=SE[Math.round(q.en)],N=d.nm.length,M=d.R.length,al=so(cl(q.al)),bx=so(cl(q.bx)),fits=N===3||d.wd?.047:.066,zb=Math.min(H*.1,W*fits)/fs,zs=Math.min(H*.066,W*fits)/fs,z=L(zb,zs,bx);let O='';
 const ry=e0=>L(H*(M===3?.24:.3)+e0*H*(M===3?.22:.27),H*(M===3?.075:.09)+e0*H*(M===3?.12:.14),bx),t0=Math.min(H*(M===3?.105:.13),W*(M===3?.085:d.wd?.075:.1)),tw=t0*(d.wd||1),gx=tw+t0*.16,gy=t0*1.14,wX=N===3?t0*1.1:d.wd&&q.rs>.01?t0*2.6:t0,wK=d.wd?t0*1.75:t0,g0=t0*.72,tot=gx*N+wX+wK+g0*3.1,x0=(W-tot)/2,ax=e0=>x0+gx*(e0+.5),xX=x0+gx*N+g0*.9+wX/2,xq=xX+wX/2+g0*.75,xK=xq+g0*.75+wK/2,yc=H*(M===3?.695:.7),my=e0=>yc+(e0-(M-1)/2)*gy,f=[q.f1,q.f2,q.f3];
 /* the columns light up one after the other */
 if(q.co>.01)[...d.cx,d.kx].forEach((X0,e0)=>{const o0=cl(q.co*(N+1)-e0),hw=W*(N===3?.092:d.wd?.13:.088),top=ry(0)-fs*z*(M===3?1.25:1.45),bot=ry(M-1)+fs*z*.85;O+=rc(W*X0-hw,top,hw*2,bot-top,c.cb,k0*o0,e0===N?c.gr:c[NM[d.nm[e0]][2]],5,12)+tx(W*X0,bot+fs*1.5,e0===N?'numbers':ft(Q,d.nm[e0],1.3),{z:e0===N?1.05:1.3,f:c.gr,op:k0*o0})});
 if(q.hr>.01){const e0=Math.round(q.hr)-1;O+=rc(W*.06,ry(e0)-fs*z*.8,W*.88,fs*z*1.7,c.ye,k0*cl(q.hr*4),'none',0,10)}
 d.R.forEach((R0,e0)=>{const lit=q.hr>.01&&Math.round(q.hr)-1===e0,col=lit?'#101418':rowc(c,e0),Y=ry(e0)+fs*z*.1;
  R0.t.forEach(([s0,p0,s1],w0)=>{const X0=W*L(p0,d.cx[w0],al),o1=s0?1:0,o2=s0?1:cl(q.zo),same=s0===s1,arc=same&&p0===d.cx[w0]?0:Math.sin(Math.PI*al)*(s0?1:0)*(p0>d.cx[w0]?-1:.0)*fs*z*1.6;
   if(same)O+=tx(X0,Y+arc+fs*z*.25,ft(Q,s0,z,lit?'#101418':0),{z,f:col,op:k0});else{O+=tx(X0,Y+arc+fs*z*.25,ft(Q,s0||' ',z,lit?'#101418':0),{z,f:col,op:k0*o1*cl(4-al*5)});O+=tx(X0,Y+arc+fs*z*.25,ft(Q,s1,z,lit?'#101418':0),{z,f:col,op:k0*o2*cl(al*5-3)})}});
  O+=tx(W*L(R0.e,d.eq,al),Y+fs*z*.25,'=',{z,op:k0,f:lit?'#101418':c.ink});const kt=e0===0&&q.kv>.001?nf(+d.K[0]*(1+q.kv),0):null;O+=tx(W*L(R0.k[1],d.kx,al),Y+fs*z*.25,kt||R0.k[0]||R0.k[2],{z,f:lit?'#101418':c.gr,op:k0*(R0.k[0]?1:cl(al*2-1))});
  if(q.rs>.01&&bx<.5&&d.ck[e0]&&(q.hr<.01||e0<=Math.round(q.hr)-1))O+=tx(W/2,Y+fs*z*1.75,d.ck[e0]+'  ✓',{z:z*.82,f:c.gr,op:k0*q.rs})});
 if(bx>.01){const kb=k0*cl(bx*2-1),ho=e0=>rc(ax(0)-tw/2-5,my(e0)-t0/2-5,gx*(N-1)+tw+10,t0+10,c.ye,kb,'none',0,10);
  if(q.sv>.01){const e0=Math.round(q.sr)-1,u=cl(q.sv*2.2),d0=cl(q.sv*2.2-1);O+=rc(ax(0)-tw/2-6,my(e0)-t0/2-6,(gx*(N-1)+tw+12)*u,t0+12,c.ye,kb,'none',0,10)+rc(xX-wX/2-6,my(0)-t0/2-6,wX+12,(gy*(M-1)+t0+12)*d0,c.ye,kb,'none',0,10)+rc(xK-wK/2-6,my(e0)-t0/2-6,wK+12,t0+12,c.ye,kb*cl(q.sv*6-4.5),'none',0,10)}
  const bh=gy*(M-1)+t0*1.3,frame=(X0,w0,o0)=>br(X0-w0/2-t0*.14,yc-bh/2,w0+t0*.28,bh,kb*o0),oX=cl(q.fx*2),oK=cl(q.fk*4);
  O+=frame(x0+gx*N/2,gx*N-t0*.16,1)+frame(xX,wX,oX)+frame(xK,wK,oK)+tx(xq,yc+t0*.18,'=',{z:t0/fs*.6,op:kb*oK});
  const lb=(X0,s0,o0,col)=>tx(X0,yc+bh/2+t0*.62,s0,{z:t0/fs*.58,m:1,f:col||c.ink,op:kb*o0});O+=lb(x0+gx*N/2,'A',1)+lb(xX,'X',oX)+lb(xK,'K',oK,c.gr);
  const tile=(X0,Y0,w0,s0,fl,o0=1,tc=c.on,zz=.46)=>{const zt=t0/fs*Math.min(zz,w0/t0*1.5/Math.max(1,s0.length));return rc(X0-w0/2,Y0-t0/2,w0,t0,fl,kb*o0,'none',0,8)+tx(X0,Y0+fs*zt*.36,ft(Q,s0,zt,tc),{z:zt,f:tc,op:kb*o0})};
  for(let e0=0;e0<M;e0++){for(let w0=0;w0<N;w0++){const u=cl(f[e0]*(N+.25)-w0-.1),v0=so(u);O+=rc(ax(w0)-tw/2,my(e0)-t0/2,tw,t0,'none',kb*(1-u),c.ink,2.5,8);if(u>.01)O+=tile(L(W*d.cx[w0],ax(w0),v0),L(ry(e0),my(e0),v0),tw,d.R[e0].t[w0][3],rowc(c,e0),cl(u*5),e0===2?c.bg:c.on)}
   const u=cl(q.fk*(M+.25)-e0-.1),v0=so(u);if(oK>.01)O+=rc(xK-wK/2,my(e0)-t0/2,wK,t0,'none',kb*(1-u)*oK,c.ink,2.5,8);if(u>.01)O+=tile(L(W*d.kx,xK,v0),L(ry(e0),my(e0),v0),wK,e0===0&&q.kv>.001?nf(+d.K[0]*(1+q.kv),0):d.K[e0],c.gr,cl(u*5));
   /* changed from the page: a letter of X the yellow column bar covers is drawn dark, as every lit item on the page is (.p.lit); an orange answer tile is the text orange ot (white on the page's #e05a00 is 3.73:1) */
   if(q.fx>.01){const o0=oX*(1-cl(q.rs*2)),zx=t0/fs*.62,lit0=q.sv>.01&&cl(q.sv*2.2-1)*(gy*(M-1)+t0+12)>gy*e0+t0*.62,k9=NM[d.nm[e0]]?NM[d.nm[e0]][2]:'';if(e0<N){O+=tx(xX,my(e0)+fs*zx*.32,ft(Q,d.nm[e0],zx,lit0?'#101418':0),{z:zx,op:kb*o0});if(q.rs>.01)O+=tile(xX,my(e0),wX,q.kv>.001?nf(+d.X[e0]*(1+q.kv),0):d.X[e0],c[k9==='or'?'ot':k9],oX*cl(q.rs*2-1),c.on)}}}
  if(q.rs>.01&&q.fx>.5&&N===2&&!d.wd)O+=''}
 return O}
/* ---------- a calculator that shows only what every calculator shows: two boxes of numbers, one line, one answer ---------- */
function calc(Q,W,H,d,q){const {c,fs,tx,rc,br,n}=Q,k0=q.ca,N=d.nm.length,M=d.R.length;let O='';const bw=Math.min(W-8,H*1.75),X0=(W-bw)/2,kh=Math.max(34,H*.13),sy=H*.045,sh=H-kh-H*.13,sx=X0+bw*.03,sw=bw*.94;
 O+=rc(X0,3,bw,H-6,c.box,k0,c.ink,5,26)+rc(sx,sy,sw,sh,c.bg,k0,c.ink,4,12);
 const long=!!d.wd,cw=[...Array(N)].map(()=>long?sw*.15:sw*(N===3?.115:.13)),wA=cw.reduce((a,b0)=>a+b0,0),wK=sw*(long?.15:.12),wX=sw*(long?.25:.13),gap=(sw-wA-wK-wX)/4,xA=sx+gap,xK=xA+wA+gap,xR=xK+wK+gap,rh=Math.min(sh*.53/M,sh*.2),yt=sy+sh*.2,z=Math.min(rh/fs*.52,cw[0]/fs/(long?3.6:2)),
 mat=(x9,ws,rows,col,o0,fill)=>{const w9=ws.reduce((a,b0)=>a+b0,0);let s0=br(x9-4,yt-4,w9+8,rh*M+8,k0*o0),q0=0,T=rows.length*ws.length;rows.forEach((r0,e0)=>{let xx=x9;r0.forEach((t,w0)=>{const u=cl(fill*(T+.2)-q0);if(u>0&&u<1)s0+=rc(xx+3,yt+rh*e0+3,ws[w0]-6,rh-6,c.ye,k0*o0,'none',0,6);const zz=Math.min(z,ws[w0]/fs/Math.max(1,t.length)*1.55);s0+=tx(xx+ws[w0]/2,yt+rh*(e0+.5)+fs*zz*.35,ft(Q,t,zz,u>0&&u<1?'#101418':0),{z:zz,f:u>0&&u<1?'#101418':typeof col==='function'?col(e0):col,op:k0*o0*cl(u*3)});q0++;xx+=ws[w0]})});return s0},
 hd=(xm,s0,s1,o0,col)=>tx(xm,sy+sh*.115,`<tspan font-family="STIX Two Text,Liberation Serif,serif" font-style="italic" font-size="${n(fs*1.5)}">${s0}</tspan><tspan>&#160; ${s1}</tspan>`,{z:Math.min(1.05,sw/fs/36),f:col,op:k0*o0});
 const oA=cl(q.cA*20),oK=cl(q.cK*20);O+=hd(xA+wA/2,'A',`${M} × ${N}`,oA,c.ink)+mat(xA,cw,d.R.map(r0=>r0.t.map(t=>t[3])),e0=>rowc(c,e0),oA,q.cA)+hd(xK+wK/2,'K',`${M} × 1`,oK,c.gr)+mat(xK,[wK],d.K.map(t=>[t]),c.gr,oK,q.cK);
 if(q.cr>.01)O+=hd(xR+wX/2,'','answer',q.cr,c.ink)+mat(xR,[wX],d.X.map(t=>[t]),e0=>c[NM[d.nm[e0]][2]],q.cr,1);
 if(q.ce>.01)O+=rc(xR-gap*.6,yt+rh*M/2-fs*1.7,wX+gap*1.2,fs*3.2,c.red,k0*q.ce,'none',0,10)+tx(xR+wX/2,yt+rh*M/2+fs*.32,'ERROR',{z:Math.min(1.35,(wX+gap)/fs/4.4),f:c.on,op:k0*q.ce});
 /* the command line, typed in three pieces */
 const yl=sy+sh*.9,zl=Math.min(2,sh/fs*.075,sw/fs/16),up9=`<tspan font-size="${n(fs*zl*.62)}" dy="${n(-fs*zl*.4)}">−1</tspan>`,typed=['A',`A${up9}`,`A${up9}<tspan dy="${n(fs*zl*.4)}"> × </tspan>`,`A${up9}<tspan dy="${n(fs*zl*.4)}"> × K</tspan>`][Math.min(3,Math.floor(q.cc*3.99))];
 if(q.cc>.01)O+=Q.ln(sx+10,sy+sh*.79,sx+sw-10,sy+sh*.79,c.ink,2.5,k0)+tx(sx+gap*.9,yl+fs*zl*.1,typed,{z:zl,an:'start',op:k0})+(q.ce>.01?tx(sx+sw-gap*.6,yl+fs*zl*.1,'singular matrix',{z:zl*.72,an:'end',f:c.red,op:k0*q.ce}):'');
 const ks=['MATRIX','x⁻¹','×','ENTER'],kw=sw/4.4,yk=H-kh-H*.04;ks.forEach((s0,e0)=>{const on=q.ky>.5&&Math.round(q.ky)===e0+1,x9=sx+sw*(e0+.5)/4-kw/2;O+=rc(x9,yk,kw,kh,on?c.ye:c.tile,k0,on?c.ink:'none',on?4:0,10)+tx(x9+kw/2,yk+kh/2+fs*.38,s0==='x⁻¹'?`<tspan font-family="STIX Two Text,Liberation Serif,serif" font-style="italic" font-size="${n(fs*1.5)}">x</tspan><tspan font-size="${n(fs*.8)}" dy="${n(-fs*.5)}">−1</tspan>`:s0,{z:Math.min(1.05,kw/fs/5.2),f:on?'#101418':c.bg,op:k0})});
 return O}
/* ---------- the circuit with nodes A, B and C ---------- */
function ckt(Q,B0,lb,vs,o0=1,ov=1){const {c,fs,n,tx,ln,dt,pa}=Q,w5=Math.max(3.2,Math.min(5,B0.w/110)),xs=B0.x+B0.w*.16,xb=B0.x+B0.w*.5,xc=B0.x+B0.w*.83,yt=B0.y+B0.h*.27,yb=B0.y+B0.h*.86,ym=(yt+yb)/2,u=Math.min((xb-xs)*.4,(yb-yt)*.5,90);let O='';
 const zig=(X0,Y0,v0)=>{let d='';for(let k0=0;k0<=6;k0++){const q0=k0===0||k0===6?0:(k0%2?-1:1)*u*.16,t=-u/2+u*k0/6;d+=(k0?'L':'M')+(v0?`${n(X0+q0)} ${n(Y0+t)}`:`${n(X0+t)} ${n(Y0+q0)}`)}return pa(d,'none',o0,c.ink,w5)},w=(a,b0,c0,d0)=>ln(a,b0,c0,d0,c.ink,w5,o0),m1=(xs+xb)/2,m2=(xb+xc)/2,z=Math.min(1.35,B0.w/fs/24);
 O+=w(xs,yt,m1-u/2,yt)+w(m1+u/2,yt,m2-u/2,yt)+w(m2+u/2,yt,xc,yt)+zig(m1,yt,0)+zig(m2,yt,0)+w(xs,yt,xs,ym-u*.42)+w(xs,ym+u*.42,xs,yb)+pa(`M${n(xs-u*.42)} ${n(ym)}a${n(u*.42)} ${n(u*.42)} 0 1 0 ${n(u*.84)} 0a${n(u*.42)} ${n(u*.42)} 0 1 0 ${n(-u*.84)} 0`,'none',o0,c.ink,w5)+tx(xs,ym-u*.08,'+',{z:z*1.05,op:o0})+tx(xs,ym+u*.32,'−',{z:z*1.05,op:o0});
 for(const X0 of[xb,xc])O+=w(X0,yt,X0,ym-u/2)+zig(X0,ym,1)+w(X0,ym+u/2,X0,yb);O+=ln(xs,yb,xc,yb,c.gr,w5*1.5,o0);
 O+=tx(m1,yt+u*.16+fs*z*1.25,lb[1],{z,op:o0})+tx(m2,yt+u*.16+fs*z*1.25,lb[3],{z,op:o0})+tx(xs-u*.42-fs*.5,ym+fs*.4,lb[0],{z,an:'end',f:c.blue,op:o0})+tx(xb+u*.16+fs*.6,ym+fs*.4,lb[2],{z,an:'start',op:o0})+tx(xc+u*.16+fs*.6,ym+fs*.4,lb[4],{z,an:'start',op:o0})+tx((xb+xc)/2,yb-fs*.7,'0 V',{z:z*.9,f:c.gr,op:o0});
 [[xs,'P'],[xb,'Q'],[xc,'R']].forEach(([X0,s0],e0)=>{O+=dt(X0,yt,w5*2,c.blue,o0)+tx(X0,yt-fs*.95,ft(Q,s0,z*1.15)+'​',{z:z*1.15,op:o0});if(vs)O+=tx(X0,yt-fs*(1.2+z*1.35),vs[e0],{z:z*1.35,f:c.blue,op:o0*ov})});
 return O}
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
  if(S0&&q.cr2>.01){const px=X(S0[0]),py=Y(S0[1]);O+=dt(px,py,L(26,13,cl(q.cr2)),c.ink,q.cr2,c.bg)+(q.dr>.4?tx(px+fs*1.1,py+(q.b1<0?fs*1.9:S0[1]<1.6?-fs*2.3:-fs*.9),`(${nf(S0[0])}, ${nf(S0[1])})`,{an:'start',z:sm?1.1:1.5,halo:1,op:q.dr*2-.8}):'')}
  if(q.run>.01){const p0=par?[0,4]:[0,9],p1=par?[6,1]:[3,0],P0=[L(p0[0],p1[0],q.rn),L(p0[1],p1[1],q.rn)];O+=dt(X(P0[0]),Y(P0[1]),13,c.ye,q.run,c.ink)+(par?tx(X(P0[0])+fs*1.2,Y(P0[1])-fs*1.6,`(${nf(P0[0],1)}, ${nf(P0[1],1)})`,{an:'start',z:sm?1:1.25,halo:1,op:q.run}):tx(X(P0[0])+fs*1.3,Y(P0[1])+fs*(sm?1.2:.4),sm?`3(${nf(P0[0],1)}) + ${nf(P0[1],1)} = 9`:`3(${nf(P0[0],1)}) + ${nf(9-3*Math.round(P0[0]*10)/10,1)} = 9`,{an:'start',z:sm?1:1.35,halo:1,op:q.run}))}}
 if(q.em>.01)O+=boxes(Q,W,H,q);
 if(q.ca>.01)O+=calc(Q,W,H,SE[Math.round(q.en)],q);
 if(q.ck>.01)O+=ckt(Q,{x:4,y:0,w:W-8,h:H},['12 V','2 Ω','2 Ω','1 Ω','1 Ω'],q.cv?['12 V','4 V','2 V']:null,q.ck,q.cv);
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
 /* ---- summary ---- */
 if(q.sm>.01){const rows=[['1. Line up','x first, then y, the number alone on the right',c.blue],['2. Write','A X = K,  a missing unknown gets 0',c.gr],['3. Solve','X = A⁻¹ K,  by hand or by calculator',c.vio],['4. Check','put the answer back into the equations',c.red]],rh=(H-10)/4;
  rows.forEach((t,e0)=>{const o0=q.sm*[q.k1,q.k2,q.k3,q.k4][e0],Y0=5+rh*e0,w0=sm?W*.27:W*.22,X1=L(-w0,4,cl(o0*1.2));O+=rc(X1,Y0+5,w0,rh-10,t[2],o0,'none',0,10)+tx(X1+w0/2,Y0+rh/2+fs*.5,t[0],{z:sm?.85:1.5,f:c.on,op:o0});
   if(sm){const ws=t[1].split(' '),h0=Math.ceil(ws.length/2),l=[ws.slice(0,h0).join(' '),ws.slice(h0).join(' ')];l.forEach((s0,j0)=>O+=tx(w0+16,Y0+rh/2+fs*(j0*1.3-.2),s0,{an:'start',z:.85,op:o0}))}else O+=tx(w0+28,Y0+rh/2+fs*.5,t[1],{an:'start',z:1.3,op:o0})})}
 return Q.w(O)}
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,cs:to.cs,ms:to.ms,en:to.en,sr:to.sr,ky:to.ky};const snap=(on,ks)=>{if(on)for(const q of ks.split(' '))if(!an[q])from[q]=to[q]},off=q=>cur[q]<.01,ne=cur.en!==to.en;snap(off('gx'),'a1 b1 e1 a2 b2 e2 a3 b3 e3 l1 l2 dr cr2 run');snap(off('iv'),'rt sg sn d1 d2 dt dv id');snap(off('ml'),'m1 m2');snap(off('em')||ne,'al bx zo co f1 f2 f3 fx fk hr sv rs kv');snap(off('ca')||ne,'cA cK cc cr ce');snap(off('ck'),'cv');Object.assign(from,b[8]||{});cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length)return;
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<16&&q>15&&(d.scrollHeight>d.clientHeight+1&&!small||[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1));j++){q-=1;d.style.setProperty('--ds',q+'px')}}
/* Play runs straight through, from the first sentence to the last */
function sitEnd(){return k===S.length-1}
/* changed from the page: the recorded clip of this sentence plays through the one shared audio element (ONE VOICE) */
const ME={yield:()=>{if(playing){stop();playing=false;label()}}};
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js) */
function stop(){tok++;clearTimeout(timer);hushClip(ME);uiStop(UI)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1&&!sitEnd()){k++;step()}else{playing=false;label()}},Math.max(1400+((b[9]||{}).h||0),min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[0][k],ME,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*430+900);timer=setTimeout(fin,n*430+900)}}
const label=()=>{$('play').textContent=playing?'Pause':sitEnd()?'Play again':'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(sitEnd()){k=0;cur={...Z}}else if(k===0)cur={...Z};playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),SIT.map((q,j)=>`<div class="st s${j}"><b>${j+1}. ${q[2]}</b><span>${PARTS.slice(q[0],q[1]+1).map(x=>`<button>${x}</button>`).join('')}</span></div>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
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
/* ---------- build the matrix from the equations ---------- */
const br_=(own,...q)=>own+q.join(''),BQ=[
{t:'Warm up',nm:'xy',e:[`2${x} + ${y} = 7`,`${x} + 3${y} = 6`],A:[[2,1],[1,3]],K:[7,6],X:[3,1],h:'A letter with nothing in front of it means 1.',c:['2(3) + 1 = 7','3 + 3(1) = 6']},
{t:'Out of order',nm:'xy',e:[`5${x} = 6 + 2${y}`,`3${y} + ${x} = 8`],A:[[5,-2],[1,3]],K:[6,8],X:[2,2],h:'Line up first. Subtract 2<i>y</i> from both sides of the first equation, and put <i>x</i> first in the second.',c:['5(2) = 6 + 2(2)','3(2) + 2 = 8']},
{t:'Minus signs',nm:'xy',e:[`2${y} = 3${x}`,`${x} − ${y} = −2`],A:[[-3,2],[1,-1]],K:[0,-2],X:[4,6],h:'Move 3<i>x</i> to the left side: −3<i>x</i> + 2<i>y</i> = 0.',c:['2(6) = 3(4)','4 − 6 = −2']},
{t:'A missing unknown',nm:'xyz',e:[`${x} + ${y} + ${r(i('z'))} = 6`,`2${x} + ${r(i('z'))} = 5`,`3${y} = 2${r(i('z'))}`],A:[[1,1,1],[2,0,1],[0,3,-2]],K:[6,5,0],X:[1,2,3],h:'The second equation has no <i>y</i>, so its middle number is 0. In the third, move 2<i>z</i> to the left side.',c:['1 + 2 + 3 = 6','2(1) + 3 = 5','3(2) = 2(3)']},
{t:'Node voltages',nm:'PQR',u:' V',e:[`${VA} = 20`,`3${VB} − ${VA} − ${VC} = 0`,`2${VC} − ${VB} = 0`],A:[[1,0,0],[-1,3,-1],[0,-1,2]],K:[20,0,0],X:[20,8,4],h:'The columns are <i>V</i><sub>A</sub>, <i>V</i><sub>B</sub>, <i>V</i><sub>C</sub>. The first row is the source: 1, 0, 0.',c:['20 = 20','3(8) − 20 − 4 = 0','2(4) − 8 = 0']},
{t:'Mesh currents',nm:'ST',u:' A',e:[`${I1}(5) − ${I2}(2) − 16 = 0`,`${I2}(4) − ${I1}(2) = 0`],A:[[5,-2],[-2,4]],K:[16,0],X:[4,2],h:'The columns are <i>I</i><sub>1</sub> and <i>I</i><sub>2</sub>. The source, 16, moves to the right side.',c:['4(5) − 2(2) − 16 = 0','2(4) − 4(2) = 0']}];
let bq=0,run4=0,fin4=0;const TX=BQ.map(()=>[]),nmh={x,y,z:r(i('z')),P:VA,Q:VB,R:VC,S:I1,T:I2},num=t=>{t=String(t).replace(/\s/g,'').replace(/[−–]/g,'-');if(!/^[-+]?(\d+\.?\d*|\.\d+)(\/\d+\.?\d*)?$/.test(t))return null;const [a,b0]=t.split('/');return b0===undefined?+a:+b0?+a/+b0:null};
/* a row is right when it is the given equation, or that equation times any number except 0 */
const rowOK=(q,e0,v0)=>{const w=[...q.A[e0],q.K[e0]];if(v0.some(t=>t===null))return null;let f=0;for(let k0=0;k0<w.length;k0++)if(w[k0]){f=v0[k0]/w[k0];break}return Math.abs(f)>1e-9&&w.every((t,k0)=>Math.abs(v0[k0]-f*t)<1e-6)};
const vals=()=>{const q=BQ[bq],N=q.nm.length;return q.A.map((_,e0)=>[...Array(N+1)].map((__,w0)=>num((TX[bq][e0*(N+1)+w0])||'')))};
function pose(){const q=BQ[bq],N=q.nm.length,T=TX[bq],inp=(e0,w0)=>`<input data-c="${e0*(N+1)+w0}" inputmode="text" autocomplete="off" aria-label="${w0<N?`A, row ${e0+1}, column ${w0+1}`:`K, row ${e0+1}`}">`;
 mk($('ex4'),BQ.map((t,e0)=>`<button data-q="${e0}" aria-pressed="${e0===bq}"${e0===bq?' class="on"':''}>${t.t}${t.ok?' ✓':''}</button>`).join(''));$('ex4').querySelectorAll('button').forEach(e0=>e0.onclick=()=>{bq=+e0.dataset.q;pose()});
 mk($('gv'),q.e.map(t=>`<p>${t}</p>`).join(''));/* changed from the page: the boxes' style attribute becomes data-g, set after mk() (the CSP blocks style attributes) */
 mk($('bx'),`<div><div class="bm" data-g="${N}">${q.A.map((_,e0)=>q.nm.split('').map((__,w0)=>inp(e0,w0)).join('')).join('')}</div><span class="cb">${A}</span></div><div><div class="bm nm">${q.nm.split('').map(t=>`<span><b class="ii">${nmh[t]}</b></span>`).join('')}</div><span class="cb">${X}</span></div><span>=</span><div><div class="bm">${q.A.map((_,e0)=>inp(e0,N)).join('')}</div><span class="cb">${K}</span></div>`);$('bx').querySelectorAll('[data-g]').forEach(e0=>{const g0=+e0.dataset.g;e0.style.gridTemplateColumns=`repeat(${g0},var(--cw))`;e0.style.width=`calc(${g0}*var(--cw) + ${7*(g0-1)}px)`});
 const I=[...$('bx').querySelectorAll('input')];I.forEach(e0=>{const c0=+e0.dataset.c;e0.value=T[c0]||'';e0.oninput=()=>{T[c0]=e0.value;judge(1)};e0.onkeydown=e1=>{if(e1.key==='Enter'){const o0=I.slice().sort((a,b0)=>a.dataset.c-b0.dataset.c),nx=o0[o0.indexOf(e0)+1];if(nx)nx.focus()}}});judge(0)}
function judge(mv){const q=BQ[bq],N=q.nm.length,V0=vals(),st0=V0.map((t,e0)=>rowOK(q,e0,t)),win=st0.every(t=>t===true);
 $('bx').querySelectorAll('input').forEach(e0=>{const r0=Math.floor(+e0.dataset.c/(N+1));e0.className=st0[r0]===true?'y':st0[r0]===false?'w':''});
 const no=st0.findIndex(t=>t===false),swap=no>=0&&V0.length&&q.A.some((_,e0)=>e0!==no&&rowOK(q,e0,V0[no])===true);let t0;
 if(win)t0=`<span><b class="gr">Right.</b> ${q.nm.split('').map((t,e0)=>`${nmh[t]} = ${nf(q.X[e0])}${q.u||''}`).join(',&ensp;')}. Check: ${q.c.join(',&ensp;')}.</span>`;
 else if(no>=0){const w=[...q.A[no],q.K[no]],neg=V0[no].every((t,k0)=>Math.abs(Math.abs(t)-Math.abs(w[k0]))<1e-6);t0=`<span><b class="r">Row ${no+1}</b> ${swap?'belongs to another equation. Keep the rows in the order of the equations.':neg?'has the right numbers. Look at the signs.':'does not match its equation yet. Line up that equation first.'}</span>`}
 else{const d0=st0.filter(t=>t===true).length;t0=d0?`<span>${d0===1?'One row is right.':d0+' rows are right.'} Go on.</span>`:'<span>Type the numbers from each equation into its row. A row turns green when it is right.</span>'}
 mk($('live4'),t0);if(win&&!q.ok){q.ok=1;const b0=$('ex4').querySelectorAll('button')[bq];if(b0)b0.textContent=q.t+' ✓'}
 cancelAnimationFrame(run4);if(win&&mv&&!calm){const t1=performance.now(),f=t=>{fin4=clip((t-t1)/2200,0,1);drawBuild();if(fin4<1)run4=requestAnimationFrame(f)};fin4=0;run4=requestAnimationFrame(f)}else fin4=win?1:0;drawBuild();save()}
function drawBuild(){const G0=$('gb');if(!G0||!G0.clientWidth)return;const W=G0.clientWidth,H=G0.clientHeight,q=BQ[bq],N=q.nm.length,Q=kit(W,H,theme(),Math.max(13,Math.min(20,W/30))),V0=vals(),sh=(t,e0,w0)=>(TX[bq][e0*(N+1)+w0]||'').trim()&&t!==null?String(nf(t,3)):' ',d={nm:q.nm,R:q.A.map((_,e0)=>({t:q.nm.split('').map((__,w0)=>['',0,'',sh(V0[e0][w0],e0,w0)])})),K:q.A.map((_,e0)=>sh(V0[e0][N],e0,N)),X:q.X.map(t=>nf(t))};mk(G0,Q.w(calc(Q,W,H,d,{ca:1,cA:1,cK:1,cc:cl(fin4*1.7),cr:cl(fin4*4-3),ce:0,ky:fin4>.7?4:fin4>.02?2:0})))}
$('bh').onclick=()=>{mk($('live4'),`<span>Hint: ${BQ[bq].h}</span>`)};$('bs').onclick=()=>{const q=BQ[bq],N=q.nm.length;q.A.forEach((r0,e0)=>[...r0,q.K[e0]].forEach((t,w0)=>TX[bq][e0*(N+1)+w0]=mn(t)));pose();judge(1)};$('bc').onclick=()=>{TX[bq]=[];pose()};$('bn').onclick=()=>{bq=(bq+1)%BQ.length;pose()};
/* ---------- the student's three ---------- */
/* changed from the page: the width goes in data-w and is set after mk() (the CSP blocks style attributes) */
const box=(id,l0,w0)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" data-w="${w0}">`;
const PK=['cross at one point','never cross','are the same line'],q6=fr('1','6'),q3=fr('1','3'),q2=fr('1','2');
const TQ=[
{e:[`4${x} + ${y} = 9`,`3${y} = 2${x} + 13`],m:[4,1,-2,3,9,13],t:'By hand. Line up, then find the determinant, <i>x</i> and <i>y</i>.',f:[['determinant','',14],[x,'',1],[y,'',5]],h:['The second equation lines up as −2<i>x</i> + 3<i>y</i> = 13.','The determinant is 4(3) − (1)(−2). Then swap the 4 and the 3, and change the signs of 1 and −2.'],s:[`${A} = ${mx(['4','1'],['−2','3'])},&ensp;${K} = ${mx(['9'],['13'])}`,'determinant = 12 − (−2) = 14',`${AI} = ${fr('1','14')} ${mx(['3','−1'],['2','4'])}`,`${x} = (27 − 13)/14 = 1`,`${y} = (18 + 52)/14 = 5`]},
{e:[`2${x} − 3${y} = 6`,`−4${x} + 6${y} = 9`],m:[2,-3,-4,6,6,9],pk:1,t:'Find the determinant. Then say what the two lines do.',f:[['determinant','',0]],h:['2(6) − (−3)(−4).','Multiply the first equation by −2. The left side becomes the left side of the second. What about the right side?'],s:['determinant = 12 − 12 = 0',`first equation times −2:&ensp;−4${x} + 6${y} = −12`,`but the second one says&ensp;−4${x} + 6${y} = 9`,'the lines never cross: no solution']},
{ck:['14 V','2 Ω','6 Ω','3 Ω','6 Ω'],e:[`${VA} = 14`,`${VB}${bk(`${q2} + ${q6} + ${q3}`)} − ${VA}${bk(q2)} − ${VC}${bk(q3)} = 0`,`${VC}${bk(`${q3} + ${q6}`)} − ${VB}${bk(q3)} = 0`],t:'With your calculator. Write the 3 by 3 matrix, and find the two node voltages.',f:[[VB,' V',9],[VC,' V',6]],h:['Multiply the last two equations by 6 to clear the fractions. The first one becomes −3<i>V</i><sub>A</sub> + 6<i>V</i><sub>B</sub> − 2<i>V</i><sub>C</sub> = 0.','The rows are 1, 0, 0, then −3, 6, −2, then 0, −2, 3. The column <i>K</i> is 14, 0, 0.'],s:[`times 6:&ensp;−3${VA} + 6${VB} − 2${VC} = 0`,`−2${VB} + 3${VC} = 0`,`${mx(['1','0','0'],['−3','6','−2'],['0','−2','3'])} ${V3} = ${mx(['14'],['0'],['0'])}`,`${VA} = 14 V,&ensp;${VB} = 9 V,&ensp;${VC} = 6 V`,'check: −42 + 54 − 12 = 0,&ensp;−18 + 18 = 0']}];
mk($('qs'),TQ.map((q,k0)=>`<div class="q" id="q${k0}"><p class="m big${q.ck?' ck':''}">${q.e.join('<br>')}</p><p class="ask">${q.t}</p><div class="pg"></div><div class="m in">${q.f.map((t,e0)=>`<span>${t[0]} = ${box(`i${k0}${e0}`,t[0].replace(/<[^>]*>/g,''),3.4)}${t[1]}</span>${e0===0&&q.f.length===3?'<br>':''}`).join('')}</div>${q.pk?`<div class="bt pk" role="group" aria-label="The two lines">${PK.map((s0,e0)=>`<button data-q="${e0}">${s0}</button>`).join('')}</div>`:''}<div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));$('qs').querySelectorAll('input[data-w]').forEach(e0=>e0.style.width=e0.dataset.w+'em');
const ok=[0,0,0],hn=[0,0,0];let pkd=-1;
function small(k0,W,H,th){const q=TQ[k0],fs=Math.max(13,Math.min(17,W/26)),Q=kit(W,H,th,fs);if(q.ck)return Q.w(ckt(Q,{x:0,y:0,w:W,h:H},q.ck,ok[k0]?['14 V','9 V','6 V']:null));
 const m=q.m,R0={x0:-4.4,x1:8.4,y0:-2.4,y1:6.4},A0=axes(Q,{x:2,y:2,w:W-4,h:H-4},R0),{X,Y}=A0;if(!ok[k0])return Q.w(A0.O+A0.T);const id='t'+k0,l1=(a,b0,e0,col)=>{const g0=seg(R0,a,b0,e0);return`<g clip-path="url(#${id})">${Q.ln(X(g0[0][0]),Y(g0[0][1]),X(g0[1][0]),Y(g0[1][1]),col,6)}</g>`};
 let O=A0.O+`<clipPath id="${id}"><rect x="2" y="2" width="${W-4}" height="${H-4}"/></clipPath>`+l1(m[2],m[3],m[5],Q.c.red)+l1(m[0],m[1],m[4],Q.c.blue)+A0.T;const S0=solve(...m);if(S0)O+=Q.dt(X(S0[0]),Y(S0[1]),11,Q.c.ink,1,Q.c.bg)+Q.tx(X(S0[0])+fs,Y(S0[1])+fs*1.4,`(${nf(S0[0])}, ${nf(S0[1])})`,{an:'start',z:1.2,halo:1});return Q.w(O)}
const pics=()=>TQ.forEach((q,k0)=>{const e0=$('q'+k0).querySelector('.pg');if(e0.clientWidth)mk(e0,small(k0,e0.clientWidth,e0.clientHeight,theme()))}),mark=()=>$('q1').querySelectorAll('[data-q]').forEach(e0=>e0.classList.toggle('on',+e0.dataset.q===pkd));
TQ.forEach((q,k0)=>{const R0=$('q'+k0),fb=R0.querySelector('.fb'),say=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)},yes=t=>{say(t,'ok');ok[k0]=1;pics()};R0.querySelectorAll('input').forEach(e0=>{e0.addEventListener('input',()=>{say('');save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const D9=e0.target.dataset||{};if(D9.q!==undefined){pkd=+D9.q;mark();say('');save();return}if(!D9.a)return;
  if(D9.a==='h'){say('Hint: '+q.h[Math.min(hn[k0]++,1)]);return}
  if(D9.a==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));if(!d0.hidden){ok[k0]=1;pics()}return}
  const V0=q.f.map((_,e1)=>num($(`i${k0}${e1}`).value)),hit=e1=>V0[e1]!==null&&Math.abs(V0[e1]-q.f[e1][2])<.015;
  if(k0<2){const d9=q.f[0][2];if(V0[0]===null){say('Type the determinant first.','no');return}if(!hit(0)){const [a,b0,c0,d0]=q.m;say(`The determinant is not ${nf(V0[0])}. ${Math.abs(V0[0]-(a*d0+b0*c0))<.01?'Subtract the second product, and watch its sign.':k0===0&&Math.abs(V0[0]+14)<.01?'Subtract the other diagonal from the main one, not the other way round.':'Multiply the main diagonal, then subtract the product of the other two.'}`,'no');return}}
  if(q.pk){if(pkd<0){say('The determinant is right. Now pick what the lines do.','no');return}if(pkd===1)yes('Yes. Same direction, but 9 is not −2 times 6, so they never cross: no solution.');else say(pkd===0?'A zero determinant means the lines have the same direction. Can they still cross at one point?':'Multiply the first equation by −2 and compare the right sides.','no');return}
  if(k0===0){if(V0[1]===null||V0[2]===null){say('The determinant is right. Now fill in <i>x</i> and <i>y</i>.','no');return}if(hit(1)&&hit(2)){yes('Yes. 4(1) + 5 = 9, and 3(5) = 2(1) + 13.');return}const l1=4*V0[1]+V0[2];say(Math.abs(V0[1]-5)<.02&&Math.abs(V0[2]-1)<.02?'You have the two answers the wrong way round.':`Put them back. The first equation gives ${nf(l1)}${Math.abs(l1-9)<.02?', which is right, but the second one gives':', not 9. The second one gives'} ${nf(3*V0[2])} on the left and ${nf(2*V0[1]+13)} on the right.`,'no');return}
  if(V0.some(t=>t===null)){say('Fill in both node voltages.','no');return}if(hit(0)&&hit(1)){yes('Yes. Both lines come to 0 with 14, 9 and 6 volts.');return}
  const lb=V0[0]-7-V0[1]/3,lc=V0[1]/2-V0[0]/3;say(Math.abs(V0[0]-6)<.02&&Math.abs(V0[1]-9)<.02?'You have the two answers the wrong way round.':`Put them back. The line of <i>V</i><sub>B</sub> comes to ${nf(lb)}, and the line of <i>V</i><sub>C</sub> comes to ${nf(lc)}. Both must be 0.`,'no')}});
/* ---- keep the work in this browser ---- */
/* changed from the page: the key names this lecture (the page used mx2); not v1.0.x's ece2003-c16b-work, whose fields differ */
const WORK_KEY='ece2003-c16b-v2-work';
let ready=false;function save(){if(!ready)return;try{localStorage.setItem(WORK_KEY,JSON.stringify({s:Object.values(st).map(Math.round),p:pkd,q:bq,t:TX,i:[...document.querySelectorAll('#qs input')].map(e0=>e0.value)}))}catch(_){}}
Object.assign(st,{a:3,b:1,c:1,d:2,e:9,f:8});try{const v0=JSON.parse(localStorage.getItem(WORK_KEY)||'null');if(v0){'abcdef'.split('').forEach((q,k0)=>{const m=k0>3?60:5,w=+v0.s[k0];if(isFinite(w))st[q]=clip(w,-m,m)});pkd=[0,1,2].includes(v0.p)?v0.p:-1;if(BQ[v0.q])bq=v0.q;(v0.t||[]).forEach((t,k0)=>{if(TX[k0]&&Array.isArray(t))TX[k0]=t.map(w=>w==null?'':String(w).slice(0,9))});document.querySelectorAll('#qs input').forEach((e0,k0)=>e0.value=String((v0.i||[])[k0]||''))}}catch(_){}mark();pose();ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e0=>e0.value='');pkd=-1;mark();TQ.forEach((q,k0)=>{ok[k0]=hn[k0]=0;const R0=$('q'+k0);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();save()};
const all=()=>{drawBuild();drawMove();pics()};document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','build','move','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();

}
// ── END THE PAGE ─────────────────────────────────────────────────────────────────────────────────
