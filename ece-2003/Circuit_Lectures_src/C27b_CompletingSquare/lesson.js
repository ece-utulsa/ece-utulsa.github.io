// ── THE PAGE ─────────────────────────────────────────────────────────────────────────────────────
/* Doug's page "Completing the square" (artifact version 1798632970-298d, 30 Dec 2026), its script as played, in one block:
   the Lecture (97 sentences in nine parts, played straight through), Sliders and Your turn.
   Changed from the page only where marked "changed from the page" and in these places: mk() in place of the browser's markup parser
   (the page's own drawing-kit maker, also called mk, is named kit here), recorded clips (sayClip/hushClip) in place of the browser's
   voice, the theme kept (keepTheme), the off-screen sentence counter (#lpos) for screen readers and lecture_check, the answer-box
   widths set from data-w, the storage key, and no global test handle (the one the page set on window for its tests). */
{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`,q2=h=>h+up('2');
const o=h=>`<span class="o">${h}</span>`,b=h=>`<span class="b">${h}</span>`,r=h=>`<span class="r">${h}</span>`,g=h=>`<span class="gr">${h}</span>`,v=h=>`<span class="v">${h}</span>`;
const s=i('s'),x=i('x'),t=i('t'),j=i('j'),B_=i('b'),C_=i('c'),A=i('A'),B=i('B'),al=o(i('α')),om=g(i('ω')),S2=b(q2(s)),BS=o(B_+s),CC=g(C_),hb=o(B_+'/2'),HB=`(${hb})`+up('2');
const pp=o(i('p')),qq=g(i('q')),FM=`(${s} + ${pp})${up('2')} + ${q2(qq)}`,no=h=>`<span class="r">${h}</span>`;
const Q=`${S2} + ${BS} + ${CC}`,SA=`(${s} + ${al})`,DEN=`${SA}${up('2')} + ${q2(om)}`,e=h=>i('e')+up(h),EA=e('−'+i('α')+t),Fs=i('F')+'('+s+')',ft=i('f')+'('+t+')',arr=' ↔ ',KK=`(${B} − ${A}${al})`;

/* ---------- the lines that stay beside the picture. [part, id, line] ---------- */
const S3=`(${s} + ${o('3')})${up('2')}`,BA=o(fr(B_,'2'+i('a'))),aa=i('a'),DS=`${q2(B_)} − 4${aa}${C_}`,G6=`${q2(s)} + 6${s}`,N9=r('+ 9'),M9=r('− 9');
const D=[
[2,'a1',`${S2} + ${BS}`],[2,'a2',`${BS} = (${hb})${s} + (${hb})${s}`],[2,'a3',`corner = ${HB}`],[2,'a4',`${S2} + ${BS} + ${r(HB)} = (${s} + ${hb})${up('2')}`],
[3,'n0',`${G6} + 13`],[3,'n1',`(${G6}) + 13`,1],[3,'n2',`6/2 = ${o('3')}`,2],[3,'n3',`${o('3')}${up('2')} = 9`,3],[3,'n4',`${G6} ${N9} ${M9} + 13`,4],[3,'n5',`${S3} ${M9} + 13`,5],[3,'n6',`${S3} + 4`,6],[3,'n7',`${S3} + ${g('2')}${up('2')}`],[3,'n8',`check:&ensp;9 + 4 = 13`],
[4,'m0',`2${q2(s)} + 12${s} + 26`],[4,'m1',`2(${G6}) + 26`,1],[4,'m2',`6/2 = ${o('3')}`,2],[4,'m3',`${o('3')}${up('2')} = 9`,3],[4,'m4',`2(${G6} ${N9} ${M9}) + 26`,4],[4,'m5',`2(${S3} ${M9}) + 26`,5],[4,'m6',`2${S3} − 18 + 26`,6],[4,'m7',`2${S3} + 8`,6],[4,'m8',`2[${S3} + ${g('2')}${up('2')}]`],[4,'m9',`check:&ensp;2(9) + 8 = 26`],
[5,'e0',`${G6} + 5 = 0`],[5,'e1',`${G6} = −5`,1],[5,'e2',`6/2 = ${o('3')}`,2],[5,'e3',`${o('3')}${up('2')} = 9`,3],[5,'e4',`${G6} ${N9} = −5 ${N9}`,4],[5,'e5',`${S3} = −5 + 9`,5],[5,'e6',`${S3} = 4`,6],[5,'e7',`${s} + 3 = ±2`,7],[5,'e8',`${s} + 3 = 2,&ensp;${s} = −1`,8],[5,'e9',`${s} + 3 = −2,&ensp;${s} = −5`,8],
[6,'f0',`${G6} + 13 = 0`],[6,'f1',`${G6} = −13`,1],[6,'f2',`6/2 = ${o('3')}`,2],[6,'f3',`${o('3')}${up('2')} = 9`,3],[6,'f4',`${G6} ${N9} = −13 ${N9}`,4],[6,'f5',`${S3} = −13 + 9`,5],[6,'f6',`${S3} = −4`,6],[6,'f7',`${s} + 3 = ±${j}2`,7],[6,'f8',`${s} = −3 ± ${j}2`,8],
[7,'q0',`${aa}${q2(s)} + ${B_}${s} + ${C_} = 0`],[7,'q1',`${q2(s)} + ${fr(B_,aa)}${s} = −${fr(C_,aa)}`,1],[7,'q2',`half of ${fr(B_,aa)} = ${BA}`,2],[7,'q3',`(${BA})${up('2')} = ${fr(q2(B_),'4'+q2(aa))}`,3],[7,'q4',`${q2(s)} + ${fr(B_,aa)}${s} + ${r(fr(q2(B_),'4'+q2(aa)))} = ${r(fr(q2(B_),'4'+q2(aa)))} − ${fr(C_,aa)}`,4],[7,'q5',`(${s} + ${BA})${up('2')} = ${fr(q2(B_),'4'+q2(aa))} − ${fr(C_,aa)}`,5],[7,'q6',`(${s} + ${BA})${up('2')} = ${fr(DS,'4'+q2(aa))}`,6],[7,'q7',`${s} + ${BA} = ± ${fr(`√(${DS})`,'2'+aa)}`,7],[7,'q8',`${s} = ${fr(`−${B_} ± √(${DS})`,'2'+aa)}`,8]];
/* ---------- the script: one entry = one spoken sentence, one step, one picture. n: the step number, h: how long the finished line stays before the next one ---------- */
const Z={tl:0,h1:0,h1m:0,h1c:0,h2:0,h2m:0,h2c:0,ar:0,s2:0,st:0,cc:0,mv:0,cd:0,cl:0,cf:0,cm:0,cam:0,out:0,left:0,two:0,tm:0,tc:0,td:0,ti:0,tn:0,wr:0,sh:0,cp:0,k0:0,k1:0,k2:0,k3:0,k4:0,ea:0,ec:0,em:0,ef:0,er:0,et:0,ed:0,pl:0,pr:0,pd:0};
const H={tl:1,h1:1},P={ar:1,s2:1,st:1},M={...P,mv:1,cam:1},N={...P,cc:1},NM={...N,mv:1,cam:1},TW={two:1,ti:1,tm:1},XA={ea:1},XC={ec:1,em:1},XD={ed:1},CP={cp:1,k0:1};
const PARTS=['History','Two jobs','The square','Example 1','Example 2','Example 3','Example 4','Formula','Summary'],HEAD={3:'Example 1: not zero',4:'Example 2: not zero, 2 in front',5:'Example 3: equals zero',6:'Example 4: equals zero'};
const n=(k0,h=0)=>({n:k0,h});
const S=[
[0,'Completing the square is more than 3,700 years old.','Completing the square is more than 3 thousand 7 hundred years old.',[p('a','','a square + a strip = a larger square')],'a','',{...H}],
[0,'A clay tablet from Babylonia gives a square plus its own side, and the total is three quarters.','A clay tablet from Babylonia gives a square, plus its own side, and the total is three quarters.',[p('a','',`${b(q2(x))} + ${o(x)} = ${fr('3','4')}`)],'a','',{...H}],
[0,'The scribe draws the side as a strip 1 wide, cuts it in half, and moves one half below the square.','The scribe draws the side as a strip 1 wide, cuts it in half, and moves one half below the square.',[p('a','',`${b(q2(x))} + ${o(fr(x,'2'))} + ${o(fr(x,'2'))} = ${fr('3','4')}`)],'a','',{...H,h1m:1},{h1m:[2800,1700]}],
[0,'Then he fills in the corner, one quarter, on both sides. It is one larger square, and its area is 1.','Then he fills in the corner, one quarter, on both sides. It is one larger square, and its area is 1.',[p('a','',`${b(q2(x))} + ${o(x)} + ${r(fr('1','4'))} = ${fr('3','4')} + ${r(fr('1','4'))}`),p('b','',`(${x} + ${fr('1','2')})${up('2')} = 1`)],'a b','',{...H,h1m:1,h1c:1},{h1c:[500,900]}],
[0,'Around 820, in Baghdad, al-Khwarizmi wrote the book that gave algebra its name.','Around 8 20, in Baghdad, al Kwarizmi wrote the book that gave algebra its name.',[p('a','',`${b(q2(x))} + ${o('10'+x)} = 39`)],'a','',{...H,h1m:1,h1c:1,h2:1}],
[0,'He used the same picture for <i>x</i> squared plus 10<i>x</i> equals 39. Half of 10 is 5.','He used the same picture for ex squared, plus 10 ex, equals 39. Half of 10 is 5.',[p('a','',`${b(q2(x))} + ${o('5'+x)} + ${o('5'+x)} = 39`)],'a','',{...H,h1m:1,h1c:1,h2:1,h2m:1},{h2m:[3800,1500]}],
[0,'5 squared, 25, fills the corner, on both sides of the equation.','5 squared, 25, fills the corner, on both sides of the equation.',[p('a','',`${b(q2(x))} + ${o('10'+x)} + ${r('25')} = 39 + ${r('25')}`),p('b','',`(${x} + 5)${up('2')} = 64`)],'a b','',{...H,h1m:1,h1c:1,h2:1,h2m:1,h2c:1},{h2c:[900,900]},null,{h:1200}],
[1,'Today, completing the square does two different jobs.','Today, completing the square does two different jobs.',[p('a','','one method, two jobs')],'a','',{...CP}],
[1,'In the first job, the quadratic is not set equal to zero. We only change its form, so its value must stay the same.','In the first job, the quadratic is not set equal to zero. We only change its form, so its value must stay the same.',[p('a','',Q)],'a','',{...CP,k1:.5}],
[1,'In the second job, the quadratic equals zero. It is an equation, and we solve it for <i>s</i>.','In the second job, the quadratic equals zero. It is an equation, and we solve it for ess.',[p('a','',Q+' = 0')],'a','',{...CP,k1:1}],
[1,'We will do the first job from start to finish, and then the second.','We will do the first job from start to finish, and then the second.',[p('a','','examples 1 and 2: not zero'),p('b','','examples 3 and 4: equals zero')],'a b','',{...CP,k1:1},null,null,{h:1200}],
[2,'Both jobs start with the same picture. The square is <i>s</i> squared.','Both jobs start with the same picture. The square is ess squared.',[p('a','',S2)],'a','',{ar:1,s2:1}],
[2,'The strip is <i>bs</i>: it is <i>b</i> wide and <i>s</i> tall.','The strip is bee ess. It is bee wide, and ess tall.',[S2+' + '+p('a','',BS)],'a','a1',{...P},{st:[200,900]}],
[2,'Cut the strip in half, and move one half below the square.','Cut the strip in half, and move one half below the square.',[p('a','',`${BS} = (${hb})${s} + (${hb})${s}`)],'a','a2',{...M},{mv:[1500,1900],cam:[1500,1900]}],
[2,'It is almost a larger square. Only one corner is missing.','It is almost a larger square. Only one corner is missing.',[p('a','',`${S2} + ${BS} = (${s} + ${hb})${up('2')} − corner`)],'a','a2',{...M,cd:1},{cd:[1900,700]}],
[2,'The corner is <i>b</i> over 2 on each side, so its area is <i>b</i> over 2, squared.','The corner is bee over 2 on each side. So its area is bee over 2, squared.',[p('a','','corner = '+HB)],'a','a3',{...M,cd:1,cl:1},{cl:[900,700]}],
[2,'Fill in the corner, and you have one square, with <i>s</i> in only one place.','Fill in the corner, and you have one square, with ess in only one place.',[p('a','',`${S2} + ${BS} + ${r(HB)}`)+' = '+p('b','',`(${s} + ${hb})${up('2')}`)],'a b','a4',{...M,cl:1,cf:1,out:1},{cf:[300,800],out:[1800,700]}],
[2,'The steps you will see now are this picture, with numbers.','The steps you will see now are this picture, with numbers.',[p('a','','halve it, square it, fill the corner')],'a','a2 a3 a4',{...M,cl:1,cf:1,out:1},null,null,{h:1500}],

[3,'Example 1: <i>s</i> squared plus 6<i>s</i> plus 13. It is not set equal to zero.','Example 1. Ess squared, plus 6 ess, plus 13. It is not set equal to zero.',[p('a','',`${b(q2(s))} + ${o('6'+s)} + ${g('13')}`)],'a','n0',{...N}],
[3,'Set the last number, 13, aside. Work only on <i>s</i> squared plus 6<i>s</i>.','Step 1. Set the last number, 13, aside. Work only on ess squared, plus 6 ess.',[p('a','',`(${G6})`)+' + 13'],'a','n1',{...N},null,null,n(1)],
[3,'Take half of the middle number. Half of 6 is 3.','Step 2. Take half of the middle number. Half of 6 is 3.',[p('a','',`6/2 = ${o('3')}`)],'a','n2',{...N},null,null,n(2)],
[3,'In the picture, that cuts the strip into two strips, each 3 wide.','In the picture, that cuts the strip into two strips, each 3 wide.',[`${b(q2(s))} + `+p('a','',`${o('3'+s)} + ${o('3'+s)}`)+' + 13'],'a','n2',{...NM},{mv:[1400,1900],cam:[1400,1900]},null,n(2)],
[3,'Square that 3. 3 squared is 9, and 9 is the size of the missing corner.','Step 3. Square that 3. 3 squared is 9, and 9 is the size of the missing corner.',[p('a','',`${o('3')}${up('2')} = 9`)],'a','n3',{...NM,cd:1,cl:1},{cd:[2600,600],cl:[3000,600]},null,n(3)],
[3,'Add 9, to fill the corner.','Step 4. Add 9, to fill the corner.',[`${G6} `+p('a','',N9)+' + 13'],'a','n3',{...NM,cd:1,cl:1},null,null,n(4)],
[3,'But adding 9 changes the value. So take 9 away again, and the value stays the same.','But adding 9 changes the value. So take 9 away again, and the value stays the same.',[`${G6} ${N9} `+p('a','',M9)+' + 13'],'a','n4',{...NM,cd:1,cl:1},null,null,n(4,600)],
[3,'In the picture, 9 of the 13 tiles move into the corner. Nothing comes in from outside.','In the picture, 9 of the 13 tiles move into the corner. Nothing comes in from outside.',[`${G6} `+p('a','',`${N9} ${M9}`)+' + 13'],'a','n4',{...NM,cl:1,cd:1,cm:1},{cm:[1200,3000,1]},null,n(4)],
[3,'<i>s</i> squared plus 6<i>s</i> plus 9 is now one square: <i>s</i> plus 3, all squared.','Step 5. Ess squared, plus 6 ess, plus 9, is now one square. Ess plus 3, all squared.',[p('a','',`${G6} + 9`)+' = '+p('b','',S3)],'a b','n5',{...NM,cm:1,out:1},{out:[2800,800]},null,n(5)],
[3,'Combine the two numbers that are left. Negative 9 plus 13 is 4.','Step 6. Combine the two numbers that are left. Negative 9, plus 13, is 4.',[`${S3} `+p('a','','− 9 + 13')+' = '+S3+' + '+p('b','','4')],'a b','n6',{...NM,cm:1,out:1,left:1},{left:[2600,700]},null,n(6)],
[3,'4 is 2 squared, so this is a sum of two squares: the shifted-square form.','4 is 2 squared, so this is a sum of two squares. The shifted square form.',[p('a','',`${S3} + ${g('2')}${up('2')}`)],'a','n7',{...NM,cm:1,left:1,out:1}],
[3,'Check it by multiplying out: <i>s</i> plus 3, squared, gives <i>s</i> squared plus 6<i>s</i> plus 9.','Check it by multiplying out. Ess plus 3, squared, gives ess squared, plus 6 ess, plus 9.',[p('a','',S3)+' = '+p('b','',`${q2(s)} + 3${s} + 3${s} + 9`)],'a b','n8',{...NM,cm:1,left:1,out:1}],
[3,'9 plus 4 gives the 13 back. The form is new, and the value is the same.','9 plus 4 gives the 13 back. The form is new, and the value is the same.',[p('a','',`${S3} + 4`)+' = '+p('b','',`${G6} + 13`)],'a b','n8',{...NM,cm:1,left:1,out:1},null,null,{h:2600}],

[4,'Example 2 has a number in front: 2<i>s</i> squared plus 12<i>s</i> plus 26. It is still not set equal to zero.','Example 2 has a number in front. 2 ess squared, plus 12 ess, plus 26. It is still not set equal to zero.',[p('a','',`2${q2(s)} + 12${s} + 26`)],'a','m0',{two:1}],
[4,'We cannot divide by 2, because that would change the value.','We cannot divide by 2, because that would change the value.',[p('a','r','not allowed:&ensp;')+`${G6} + 13`],'a','m0',{two:1}],
[4,'Set the 26 aside, and take the 2 out of the other two terms. 12 divided by 2 is 6.','Step 1. Set the 26 aside, and take the 2 out of the other two terms. 12 divided by 2 is 6.',[p('a','',`2(${G6})`)+' + 26'],'a','m1',{two:1},null,null,n(1)],
[4,'So the picture is two equal copies of <i>s</i> squared plus 6<i>s</i>.','So the picture is two equal copies, of ess squared plus 6 ess.',[p('a','',`2(${G6})`)+' + 26'],'a','m1',{two:1,ti:1},null,null,n(1)],
[4,'Take half of the middle number inside the bracket. Half of 6 is 3.','Step 2. Take half of the middle number inside the bracket. Half of 6 is 3.',[p('a','',`6/2 = ${o('3')}`)],'a','m2',{...TW},{tm:[3300,1900]},null,n(2)],
[4,'Square it: 3 squared is 9. Each copy needs a corner of 9.','Step 3. Square it. 3 squared is 9. Each copy needs a corner of 9.',[p('a','',`${o('3')}${up('2')} = 9`)],'a','m3',{...TW},null,null,n(3)],
[4,'Add 9, and take 9 away, both inside the bracket.','Step 4. Add 9, and take 9 away. Both inside the bracket.',[`2(${G6} `+p('a','',`${N9} ${M9}`)+') + 26'],'a','m4',{...TW},null,null,n(4,600)],
[4,'The first three terms in the bracket are one square, <i>s</i> plus 3, all squared.','Step 5. The first three terms in the bracket are one square. Ess plus 3, all squared.',[`2(`+p('a','',S3)+` ${M9}) + 26`],'a','m5',{...TW},null,null,n(5)],
[4,'Bring the negative 9 out of the bracket. It is multiplied by the 2 in front: 2 times negative 9 is negative 18.','Step 6. Bring the negative 9 out of the bracket. It is multiplied by the 2 in front. 2 times negative 9 is negative 18.',[`2${S3} `+p('a','','− 2(9)')+' + 26 = 2'+S3+' '+p('b','','− 18')+' + 26'],'a b','m6',{...TW},null,null,n(6)],
[4,'In the picture, 18 of the 26 tiles go into the two corners.','In the picture, 18 of the 26 tiles go into the two corners.',[`2${S3} `+p('a','','− 18 + 26')],'a','m6',{...TW,tc:1,td:1},{tc:[1000,3000,1],td:[1000,3000,1]},null,n(6)],
[4,'Negative 18 plus 26 is 8.','Negative 18, plus 26, is 8.',[p('a','',`2${S3} + 8`)],'a','m7',{...TW,tc:1,td:1},null,null,n(6)],
[4,'8 is 2 times 4, so the 2 can come out in front of both parts.','8 is 2 times 4. So the 2 can come out in front of both parts.',[`2${S3} + 2(4) = `+p('a','',`2[${S3} + 4]`)],'a','m7',{...TW,tc:1,td:1}],
[4,'And 4 is 2 squared, so inside the bracket there are two squares.','And 4 is 2 squared. So inside the bracket, there are two squares.',[p('a','',`2[${S3} + ${g('2')}${up('2')}]`)],'a','m8',{...TW,tc:1,td:1,tn:1},{tn:[1800,900]}],
[4,'Check the last number: 2 times 9 is 18, and 18 plus 8 gives the 26 back.','Check the last number. 2 times 9 is 18. And 18 plus 8 gives the 26 back.',[p('a','','2(9) + 8 = 18 + 8 = 26')],'a','m9',{...TW,tc:1,td:1,tn:1},null,null,{h:1500}],
[4,'Here is the common mistake: take 9 away only once, and one corner is not paid for.','Here is the common mistake. Take 9 away only once, and one corner is not paid for.',[p('a','r','wrong:&ensp;')+`2${S3} − 9 + 26 = 2${S3} + `+p('b','r','17')],'a b','',{...TW,tc:1,wr:1},{td:[1500,1500,1],wr:[1500,1200]}],
[4,'The check catches it: 2 times 9 plus 17 is 35, not 26.','The check catches it. 2 times 9, plus 17, is 35, not 26.',[p('a','r','2(9) + 17 = 35, not 26')],'a','m9',{...TW,tc:1,wr:1},null,null,{h:2600}],

[5,'Now the second job. Example 3: <i>s</i> squared plus 6<i>s</i> plus 5 equals zero.','Now the second job. Example 3. Ess squared, plus 6 ess, plus 5, equals zero.',[p('a','',`${G6} + 5 = 0`)],'a','e0',{...XA}],
[5,'It is an equation now. We want the values of <i>s</i> that make it true, and whatever we do, we do to both sides.','It is an equation now. We want the values of ess that make it true. And whatever we do, we do to both sides.',[p('a','',`${G6} + 5`)+' = '+p('b','','0')],'a b','e0',{...XA}],
[5,'Set the last number aside: subtract 5 from both sides, and it moves to the right as negative 5.','Step 1. Set the last number aside. Subtract 5 from both sides, and it moves to the right, as negative 5.',[`${G6} = `+p('a','','−5')],'a','e1',{...XA,er:1},{er:[2600,1700]},null,n(1)],
[5,'Take half of the middle number. Half of 6 is 3.','Step 2. Take half of the middle number. Half of 6 is 3.',[p('a','',`6/2 = ${o('3')}`)],'a','e2',{...XA,er:1,em:1},{em:[2800,1800]},null,n(2)],
[5,'Square it: 3 squared is 9. The corner is the same size as in example 1.','Step 3. Square it. 3 squared is 9. The corner is the same size as in example 1.',[p('a','',`${o('3')}${up('2')} = 9`)],'a','e3',{...XA,er:1,em:1},null,null,n(3)],
[5,'This is the step that is different. Add 9 to both sides, and take nothing away.','Step 4. This is the step that is different. Add 9 to both sides, and take nothing away.',[`${G6} `+p('a','',N9)+' = −5 '+p('b','',N9)],'a b','e4',{...XA,er:2,em:1,ef:1},{ef:[2600,800],er:[2600,1100]},null,n(4,1200)],
[5,'The left side is one square: <i>s</i> plus 3, all squared.','Step 5. The left side is one square. Ess plus 3, all squared.',[p('a','',S3)+' = −5 + 9'],'a','e5',{...XA,er:2,em:1,ef:1},null,null,n(5)],
[5,'Combine the numbers on the right. Negative 5 plus 9 is 4.','Step 6. Combine the numbers on the right. Negative 5, plus 9, is 4.',[`${S3} = `+p('a','','4')],'a','e6',{...XA,er:3,em:1,ef:1},{er:[2400,1300]},null,n(6)],
[5,'An equation has two more steps. Take the square root of both sides, and the square on the left is gone.','An equation has two more steps. Step 7. Take the square root of both sides, and the square on the left is gone.',[p('a','',`${s} + 3`)+' = ±√4'],'a','e6',{...XA,er:3,em:1,ef:1},null,null,n(7)],
[5,'The square root of 4 is 2, but negative 2 squared is also 4. So keep both signs: plus and minus 2.','The square root of 4 is 2. But negative 2, squared, is also 4. So keep both signs, plus and minus 2.',[`${s} + 3 = `+p('a','','±2')],'a','e7',{...XA,er:3,em:1,ef:1},null,null,n(7,600)],
[5,'That gives two answers. First, with plus 2: subtract 3 from both sides, and <i>s</i> is negative 1.','Step 8. That gives two answers. First, with plus 2. Subtract 3 from both sides, and ess is negative 1.',[p('a','',`${s} + 3 = 2`),p('b','',`${s} = 2 − 3 = −1`)],'a b','e8',{...XA,er:3,em:1,ef:1,et:.5},{et:[4200,700]},null,n(8)],
[5,'Then with negative 2: subtract 3 again, and <i>s</i> is negative 5.','Then with negative 2. Subtract 3 again, and ess is negative 5.',[p('a','',`${s} + 3 = −2`),p('b','',`${s} = −2 − 3 = −5`)],'a b','e9',{...XA,er:3,em:1,ef:1,et:1},{et:[2600,700]},null,n(8)],
[5,'Put negative 1 back to check: 1 minus 6 plus 5 is zero.','Put negative 1 back to check. 1, minus 6, plus 5, is zero.',[p('a','',`(−1)${up('2')} + 6(−1) + 5`)+' = '+p('b','','1 − 6 + 5 = 0')],'a b','e8',{...XA,er:3,em:1,ef:1,et:1}],
[5,'And negative 5: 25 minus 30 plus 5 is zero. Both are right.','And negative 5. 25, minus 30, plus 5, is zero. Both are right.',[p('a','',`(−5)${up('2')} + 6(−5) + 5`)+' = '+p('b','','25 − 30 + 5 = 0')],'a b','e9',{...XA,er:3,em:1,ef:1,et:1},null,null,{h:2600}],

[6,'Example 4 takes the quadratic from example 1, and sets it equal to zero.','Example 4 takes the quadratic from example 1, and sets it equal to zero.',[p('a','',`${G6} + 13 = 0`)],'a','f0',{...XD}],
[6,'Set the 13 aside: it moves to the right side as negative 13.','Step 1. Set the 13 aside. It moves to the right side, as negative 13.',[`${G6} = `+p('a','','−13')],'a','f1',{...XD,er:1},{er:[1600,1200]},null,n(1)],
[6,'Half of 6 is 3.','Step 2. Half of 6 is 3.',[p('a','',`6/2 = ${o('3')}`)],'a','f2',{...XD,er:1,em:1},{em:[900,1700]},null,n(2)],
[6,'3 squared is 9.','Step 3. 3 squared is 9.',[p('a','',`${o('3')}${up('2')} = 9`)],'a','f3',{...XD,er:1,em:1},null,null,n(3)],
[6,'This quadratic is set equal to zero, so add 9 to both sides.','Step 4. This quadratic is set equal to zero, so add 9 to both sides.',[`${G6} `+p('a','',N9)+' = −13 '+p('b','',N9)],'a b','f4',{...XD,er:2,em:1,ef:1},{er:[2600,900],ef:[2600,800]},null,n(4)],
[6,'The left side is <i>s</i> plus 3, all squared.','Step 5. The left side is ess plus 3, all squared.',[p('a','',S3)+' = −13 + 9'],'a','f5',{...XD,er:2,em:1,ef:1},null,null,n(5)],
[6,'Negative 13 plus 9 is negative 4.','Step 6. Negative 13, plus 9, is negative 4.',[`${S3} = `+p('a','','−4')],'a','f6',{...XD,er:3,em:1,ef:1},null,null,n(6)],
[6,'Take the square root of both sides. But no real number squared is negative 4.','Step 7. Take the square root of both sides. But no real number squared is negative 4.',[`${s} + 3 = `+p('a','','±√(−4)')],'a','f6',{...XD,er:3,em:1,ef:1},null,null,n(7)],
[6,'Negative 4 is 4 times negative 1. The root of 4 is 2, and the root of negative 1 is <i>j</i>, so we get <i>j</i>2.','Negative 4 is 4 times negative 1. The root of 4 is 2, and the root of negative 1 is jay. So we get jay 2.',[`√(−4) = √4 · √(−1) = `+p('a','',`${j}2`),p('b','',`${s} + 3 = ±${j}2`)],'a b','f7',{...XD,er:3,em:1,ef:1},null,null,n(7,600)],
[6,'Subtract 3, and the two roots are negative 3 plus <i>j</i>2, and negative 3 minus <i>j</i>2.','Step 8. Subtract 3, and the two roots are negative 3 plus jay 2, and negative 3 minus jay 2.',[p('a','',`${s} = −3 + ${j}2`),p('b','',`${s} = −3 − ${j}2`)],'a b','f8',{pl:1,pr:1},{pr:[2600,800]},null,n(8)],
[6,'Look at the 3 and the 2. They are the same two numbers that we found in example 1.','Look at the 3 and the 2. They are the same two numbers that we found in example 1.',[p('a','',`${s} = −${o('3')} ± ${j}${g('2')}`),p('b','',`${S3} + ${g('2')}${up('2')}`)],'a b','f8',{pl:1,pr:1,pd:1},{pd:[600,1200]}],
[6,'One more thing about example 4: the same equation can arrive with a number in front.','One more thing about example 4. The same equation can arrive with a number in front.',[p('a','',`2${q2(s)} + 12${s} + 26 = 0`)],'a','f0',{pl:1,pr:1,pd:1}],
[6,'Then divide every term by it before step 1. Zero over 2 is still zero, so nothing else changes.','Then divide every term by it, before step 1. Zero over 2 is still zero, so nothing else changes.',[p('a','',`${G6} + 13 = 0`)],'a','f0',{pl:1,pr:1,pd:1},null,null,{h:2600}],

[7,'Now do the second job with letters: <i>a</i>, <i>b</i> and <i>c</i>.','Now do the second job with letters. Ay, bee, and see.',[p('a','',`${aa}${q2(s)} + ${B_}${s} + ${C_} = 0`)],'a','q0',{ec:1}],
[7,'There is a number in front, so first divide every term by <i>a</i>.','There is a number in front. So first, divide every term by ay.',[p('a','',`${q2(s)} + ${fr(B_,aa)} ${s} + ${fr(C_,aa)} = 0`)],'a','q0',{ec:1}],
[7,'Set the last number aside: <i>c</i> over <i>a</i> moves to the right side.','Step 1. Set the last number aside. See over ay moves to the right side.',[`${q2(s)} + ${fr(B_,aa)} ${s} = `+p('a','',`−${fr(C_,aa)}`)],'a','q1',{ec:1,er:1},{er:[1800,900]},null,n(1)],
[7,'Half of <i>b</i> over <i>a</i> is <i>b</i> over 2<i>a</i>.','Step 2. Half of bee over ay, is bee over 2 ay.',[p('a','',`${fr('1','2')} · ${fr(B_,aa)} = ${BA}`)],'a','q2',{...XC,er:1},{em:[1200,1700]},null,n(2)],
[7,'Square it: <i>b</i> squared over 4<i>a</i> squared.','Step 3. Square it. Bee squared, over 4 ay squared.',[p('a','',`(${BA})${up('2')} = ${fr(q2(B_),'4'+q2(aa))}`)],'a','q3',{...XC,er:1},null,null,n(3)],
[7,'Add it to both sides.','Step 4. Add it to both sides.',[`${q2(s)} + ${fr(B_,aa)} ${s} + `+p('a','',r(fr(q2(B_),'4'+q2(aa))))+' = '+p('b','',r(fr(q2(B_),'4'+q2(aa))))+` − ${fr(C_,aa)}`],'a b','q4',{...XC,er:2,ef:1},null,null,n(4)],
[7,'The left side is one square: <i>s</i> plus <i>b</i> over 2<i>a</i>, all squared.','Step 5. The left side is one square. Ess, plus bee over 2 ay, all squared.',[p('a','',`(${s} + ${BA})${up('2')}`)+` = ${fr(q2(B_),'4'+q2(aa))} − ${fr(C_,aa)}`],'a','q5',{...XC,er:2,ef:1},null,null,n(5)],
[7,'To combine the right side, both parts need the same denominator, 4<i>a</i> squared.','Step 6. To combine the right side, both parts need the same denominator, 4 ay squared.',[`(${s} + ${BA})${up('2')} = `+p('a','',fr(q2(B_),'4'+q2(aa)))+' − '+p('b','',fr(C_,aa))],'a b','q5',{...XC,er:2,ef:1},null,null,n(6)],
[7,'So multiply the top and the bottom of <i>c</i> over <i>a</i> by 4<i>a</i>. That gives 4<i>ac</i> over 4<i>a</i> squared.','So multiply the top and the bottom of see over ay by 4 ay. That gives 4 ay see, over 4 ay squared.',[p('a','',`${fr(C_,aa)} = ${fr(C_+' · 4'+aa,aa+' · 4'+aa)} = ${fr('4'+aa+C_,'4'+q2(aa))}`)],'a','q5',{...XC,er:2,ef:1},null,null,n(6,600)],
[7,'Now there is one denominator. The top, <i>b</i> squared minus 4<i>ac</i>, is called the discriminant.','Now there is one denominator. The top, bee squared, minus 4 ay see, is called the discriminant.',[`(${s} + ${BA})${up('2')} = `+p('a','',fr(DS,'4'+q2(aa)))],'a','q6',{...XC,er:3,ef:1},null,null,n(6)],
[7,'Take the square root of both sides. For a fraction, take the root of the top and the root of the bottom.','Step 7. Take the square root of both sides. For a fraction, take the root of the top, and the root of the bottom.',[`${s} + ${BA} = ± `+p('a','',fr(`√(${DS})`,`√(4${q2(aa)})`))],'a','q6',{...XC,er:3,ef:1},null,null,n(7)],
[7,'The root of 4<i>a</i> squared is 2<i>a</i>.','The root of 4 ay squared is 2 ay.',[`${s} + ${BA} = ± `+p('a','',fr(`√(${DS})`,'2'+aa))],'a','q7',{...XC,er:3,ef:1},null,null,n(7)],
[7,'Subtract <i>b</i> over 2<i>a</i> from both sides, and <i>s</i> stands alone.','Step 8. Subtract bee over 2 ay from both sides, and ess stands alone.',[p('a','',`${s} = −${fr(B_,'2'+aa)} ± ${fr(`√(${DS})`,'2'+aa)}`)],'a','q7',{...XC,er:3,ef:1},null,null,n(8)],
[7,'Both parts are over 2<i>a</i>, so write them as one fraction. That is the quadratic formula.','Both parts are over 2 ay, so write them as one fraction. That is the quadratic formula.',[p('a','',`${s} = ${fr(`−${B_} ± √(${DS})`,'2'+aa)}`)],'a','q8',{...XC,er:3,ef:1},null,null,n(8,1200)],
[7,'The sign of the discriminant decides the roots. Positive gives two real roots.','The sign of the discriminant decides the roots. Positive gives two real roots.',[p('a','',`${DS} &gt; 0`)],'a','q8',{...XC,er:3,ef:1}],
[7,'Zero means that plus and minus nothing are the same, so there is one root, twice.','Zero means that plus and minus nothing are the same. So there is one root, twice.',[p('a','',`${DS} = 0`)],'a','q8',{...XC,er:3,ef:1}],
[7,'Negative gives a complex pair, as in example 4.','Negative gives a complex pair, as in example 4.',[p('a','',`${DS} &lt; 0`)],'a','q8',{...XC,er:3,ef:1},null,null,{h:2000}],

[8,'So first ask: is the quadratic set equal to zero?','So first ask. Is the quadratic set equal to zero?',[p('a','','= 0 ?')],'a','',{...CP,k1:1}],
[8,'With a number in front: if it is not zero, keep the number in front. If it equals zero, divide it away.','With a number in front. If it is not zero, keep the number in front. If it equals zero, divide it away.',[p('a','',`2(${G6}) + 26`),p('b','',`${G6} + 13 = 0`)],'a b','',{...CP,k1:1,k2:1},{k2:[1500,5000,1]}],
[8,'At step 4: if it is not zero, add the corner and take it away. If it equals zero, add the corner to both sides.','At step 4. If it is not zero, add the corner, and take it away. If it equals zero, add the corner to both sides.',[p('a','','+ 9 − 9'),p('b','','+ 9 on both sides')],'a b','',{...CP,k1:1,k2:1,k3:1},{k3:[1200,5000,1]},null,n(4,600)],
[8,'Not zero ends as a square plus a number. You need that form when a denominator has no real roots.','Not zero ends as a square plus a number. You need that form when a denominator has no real roots.',[p('a','',`${S3} + 4`)],'a','',{...CP,k1:1,k2:1,k3:1,k4:.5}],
[8,'Equals zero ends as the roots.','Equals zero ends as the roots.',[p('a','',`${s} = −3 ± ${j}2`)],'a','',{...CP,k1:1,k2:1,k3:1,k4:1},null,null,{h:1200}],
[8,'Now move the sliders, and then try the three problems yourself.','Now move the sliders, and then try the three problems yourself.',[p('a','','what is left over?')],'a','',{...CP,k1:1,k2:1,k3:1,k4:1}]
];
/* ---------- the picture, drawn from numbers ---------- */
/* changed from the page: under a haloed label, a small patch of the background colour inside the label's halo (hidden by the halo and the label), so lecture_check, which measures text against shapes but not against text halos, sees the background the halo paints there; the halo copy itself carries aria-hidden, so a screen reader reads each label once */
function hpatch(X0,Y0,s0,Z0,an,bg){const n=v=>v.toFixed(1),w0=String(s0).replace(/<[^>]*>/g,'').length*Z0*.55,cx=an==='middle'?X0:an==='end'?X0-w0/2:X0+w0/2,pw=Math.min(w0*.4,Z0*.4),ph=Z0*.3;return `<rect x="${n(cx-pw/2)}" y="${n(Y0-Z0*.36-ph/2)}" width="${n(pw)}" height="${n(ph)}" fill="${bg}" aria-hidden="true"/>`}
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#ff8a1f',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',on:'#fff',oo:'#101418'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',ot:'#ffa650',red:'#ff5a5a',vio:'#d08cff',gr:'#2fae6c',on:'#0c1016',oo:'#101418'}};
/* changed from the page (dark view only, contrast): blue #6c98ff in place of #3f6fff (blue text on the dark background 4.48:1, white on the blue fill 4.26:1) and on, the text on the coloured fills, #0c1016 in place of #fff (white on the red fill 3.06:1, on the green fill 2.84:1); the dark palette of C16b, C18b and C20b. The light view is the page's. */
function graph(q,W,H,th){
 const c=PAL[th],fs=Math.max(14,Math.min(21,W/38)),sm=W<460,cl=k=>Math.max(0,Math.min(1,k)),L=(a,b,k)=>a+(b-a)*k;let O='';const n=v=>v.toFixed(1),a=k=>`opacity="${cl(k).toFixed(3)}"`;
 const tx=(x,y,str,{z=1,f=c.ink,an='middle',op=1,wt=700,halo=0}={})=>{if(op<=.01)return'';const Z=fs*z,sub=str.replace(/([\^_])\{([^}]*)\}/g,(m,k,v)=>`<tspan dy="${n(k==='^'?-Z*.36:Z*.2)}" font-size="${n(Z*.72)}">${v}</tspan><tspan dy="${n(k==='^'?Z*.36:-Z*.2)}" font-size="${n(Z)}">\u200b</tspan>`),t=`x="${n(x)}" y="${n(y)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${n(Z)}" font-weight="${wt}" text-anchor="${an}"`;return `<g ${a(op)}>${halo?hpatch(x,y,str.replace(/[\^_]\{([^}]*)\}/g,'$1'),Z,an,c.bg)+`<text ${t} stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}" aria-hidden="true">${sub}</text>`:''}<text ${t} fill="${f}">${sub}</text></g>`};
 const ln=(x1,y1,x2,y2,f,k,op=1,d='')=>op>.01?`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${k}" stroke-linecap="${d?'butt':'round'}" ${d?`stroke-dasharray="${d}"`:''} ${a(op)}/>`:'';
 const rc=(x,y,w,h,f,op=1,ex='')=>op>.01&&w>0&&h>0?`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" stroke="${c.ink}" stroke-width="3" ${a(op)} ${ex}/>`:'';
 const dash=(x,y,w,h,col,op)=>op>.01?`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="13 8" ${a(op)}/>`:'';
 /* a side measured with an arrow at each end, and its name */
 const dim=(x1,y1,x2,y2,name,col,op,z=1.15)=>{if(op<=.01)return'';const V=Math.abs(x2-x1)<1,h=8,ah=(x,y,d)=>V?`M${n(x-h*.7)} ${n(y+d*h*1.4)}L${n(x)} ${n(y)}L${n(x+h*.7)} ${n(y+d*h*1.4)}Z`:`M${n(x+d*h*1.4)} ${n(y-h*.7)}L${n(x)} ${n(y)}L${n(x+d*h*1.4)} ${n(y+h*.7)}Z`;
  return ln(V?x1:x1+8,V?y1+8:y1,V?x2:x2-8,V?y2-8:y2,col,3.5,op)+`<path d="${ah(x1,y1,1)}${ah(x2,y2,-1)}" fill="${col}" ${a(op)}/>`+(V?tx(x1-fs*.55,(y1+y2)/2+fs*.4,name,{f:col,an:'end',op,z}):tx((x1+x2)/2,y1-fs*.55,name,{f:col,op,z}))};
 /* a square of side A with a strip 2h wide: the strip halves, and one half swings below. corner: fill 0..1 */
 const swing=(x,y,u,A,h,m)=>{const cx=L(A+1.5*h,A/2,m),cy=L(A/2,A+h/2,m)+Math.sin(Math.PI*m)*h*.35;return `transform="translate(${n(x+cx*u)} ${n(y+cy*u)}) rotate(${n(90*m)})"`};
 const half=(x,y,u,A,h,m,op)=>op>.01?`<g ${a(op)}><rect ${swing(x,y,u,A,h,m)} x="${n(-h*u/2)}" y="${n(-A*u/2)}" width="${n(h*u)}" height="${n(A*u)}" fill="${c.or}" stroke="${c.ink}" stroke-width="3"/></g>`:'';
 /* ---- history ---- */
 if(q.tl>.01){const ly=H-fs*4,xs=sm?[.25,.72]:[.24,.7],X=u=>W*u,top=fs*2.2,room=ly-top-fs*3.4,m=(k,j,d,l1,l2,col)=>k>.01?`<circle cx="${n(X(xs[j]))}" cy="${n(ly)}" r="${n(fs*.55)}" fill="${col}" ${a(k)}/>`+tx(X(xs[j]),ly-fs*1,d,{z:sm?1:1.6,f:col,op:k})+tx(X(xs[j]),ly+fs*1.7,l1,{op:k,z:sm?.68:.95})+tx(X(xs[j]),ly+fs*2.95,l2,{op:k,z:sm?.68:.95}):'';
  O+=ln(14,ly,W-14,ly,c.ink,4)+m(q.tl,0,'1700s BC','clay tablet, Babylonia','British Museum 13901',c.ot)+m(q.h2,1,'about 820','al-Khwarizmi, Baghdad','the book of algebra',c.blue);
  const fig=(x0,wd,A,h,mv,cf,op,N)=>{if(op<=.01)return'';const u=Math.min(room/(A+h),wd/(A+2*h)),x=x0-(A+2*h-h*mv)*u/2,y=top;const z=sm?.9:1.25;
   O+=rc(x,y,A*u,A*u,c.blue,op)+(mv<.004?rc(x+A*u,y,2*h*u,A*u,c.or,op):rc(x+A*u,y,h*u,A*u,c.or,op)+half(x,y,u,A,h,mv,op))+(cf<.99?dash(x+A*u,y+A*u,h*u,h*u,c.red,op*cl(mv*4-3)):'')+rc(x+A*u,y+A*u,h*u,h*u,c.red,op*cf);
   O+=tx(x+A*u/2,y+A*u/2+fs*.45,N[0],{f:c.on,op,z})+tx(x+(A+h)*u,y+A*u/2+fs*.45,N[1],{f:c.oo,op:op*cl(1-mv*4),z})+tx(x+(A+h/2)*u,y+A*u/2+fs*.45,N[2],{f:c.oo,op:op*cl(mv*4-3),z:z*.95})+tx(x+A*u/2,y+(A+h/2)*u+fs*.45,N[2],{f:c.oo,op:op*cl(mv*4-3),z:z*.95})+tx(x+(A+h/2)*u,y+(A+h/2)*u+fs*.45,N[3],{f:c.on,op:op*cf,z})};
  fig(X(xs[0]),W*(sm?.42:.36),1,1,q.h1m,q.h1c,q.h1*q.tl,['x²','x','x/2','1/4']);fig(X(xs[1]),W*(sm?.38:.42),3,5,q.h2m,q.h2c,q.h2*q.tl,['x²','10x','5x','25'])
 }
 /* 13 unit tiles: 9 fly into the corner, 4 stay as a 2 by 2 square */
 const tiles=(x,y,u,A,cx,m,op,big)=>{let g0='';for(let k=0;k<13;k++){let X=cx+(k<4?k%2:(k-4)%3)*u,Y=y+(k<4?Math.floor(k/2):2+Math.floor((k-4)/3))*u;if(k>=4){const n0=k-4,e0=cl(m*2.2-n0*.14),e1=e0*e0*(3-2*e0);X=L(X,x+(A+n0%3)*u,e1);Y=L(Y,y+(A+Math.floor(n0/3))*u,e1)-Math.sin(Math.PI*e1)*u*.9}g0+=`<rect x="${n(X)}" y="${n(Y)}" width="${n(u)}" height="${n(u)}" fill="${c.gr}" stroke="${c.bg}" stroke-width="2.5"/>`}
  if(m>.98)g0+=`<rect x="${n(x+A*u)}" y="${n(y+A*u)}" width="${n(3*u)}" height="${n(3*u)}" fill="none" stroke="${c.ink}" stroke-width="3"/><rect x="${n(cx)}" y="${n(y)}" width="${n(2*u)}" height="${n(2*u)}" fill="none" stroke="${c.ink}" stroke-width="3"/>`;return `<g ${a(op)}>${g0}</g>`};
 /* ---- the areas ---- */
 if(q.ar>.01){const A=4,h=3,lm=fs*2.9,tm=fs*2,cam=q.cam,u=Math.min((W-lm-14)/L(q.cc>.004?14.6:10.2,q.cc>.004?11.8:9,cam),(H-tm-fs*1.2)/7.02),x=lm,y=tm+Math.max(0,(H-tm-fs*1.2-7.02*u)/2),cx=x+L(11.2,8.4,cam)*u,cw=2*u,T1=q.cc>.004||q.cam<0?1:0,z=sm?1:1.35,op=q.ar;
  const nz=k=>k*op,num=(l,m)=>T1>.5?m:l,al=0;
  O+=rc(x,y,A*u,A*u,c.blue,nz(q.s2))+(q.mv<.004?rc(x+A*u,y,2*h*u,A*u,c.or,nz(q.st)):rc(x+A*u,y,h*u,A*u,c.or,nz(q.st))+half(x,y,u,A,h,q.mv,nz(q.st)));
  O+=tx(x+A*u/2,y+A*u/2+fs*.6,'s²',{z:z*1.35,f:c.on,op:nz(q.s2)});
  const pre=cl(1-q.mv*4),post=cl(q.mv*4-3),wn=u*3<fs*4.2?.72:1;
  O+=tx(x+(A+h)*u,y+A*u/2+fs*.6,num('bs','6s'),{z:z*1.3,f:c.oo,op:nz(q.st*pre)});
  for(const [X0,Y0] of [[x+(A+h/2)*u,y+A*u/2],[x+A*u/2,y+(A+h/2)*u]]){const Y=Y0+fs*.5;O+=T1>.5?tx(X0,Y,'3s',{z:z*1.2,f:c.oo,op:nz(q.st*post)}):tx(X0,Y,'(b/2)s',{z:z*wn,f:c.oo,op:nz(q.st*post*(1-al))})+tx(X0,Y,'αs',{z:z*1.15,f:c.oo,op:nz(q.st*post*al)})}
  /* the area c, and the piece of it that fills the corner */
  const kx=x+A*u,ky=y+A*u,sd=5*(1-q.z);
  O+=dash(kx,ky,h*u,h*u,c.red,nz(q.cd*(1-(q.cm>.98?1:0))*(1-q.cf)));
  if(T1>.5){const K=nz(q.cc);O+=tiles(x,y,u,A,cx,q.cm,K*(1-q.sh),1);if(q.sh>.01){for(let t0=0;t0<9;t0++)O+=t0<4?`<rect x="${n(kx+(t0%3)*u+3)}" y="${n(ky+Math.floor(t0/3)*u+3)}" width="${n(u-6)}" height="${n(u-6)}" fill="none" stroke="${c.red}" stroke-width="4" stroke-dasharray="9 6" ${a(K*q.sh)}/>`:`<rect x="${n(kx+(t0%3)*u)}" y="${n(ky+Math.floor(t0/3)*u)}" width="${n(u)}" height="${n(u)}" fill="${c.gr}" stroke="${c.bg}" stroke-width="2.5" ${a(K*q.sh)}/>`;O+=tx(cx+1.5*u,y+2*u,sm?'short 4':'short by 4',{z:z*1.1,f:c.red,op:K*q.sh})}
   const pill=(X,Y,s0,k)=>k>.01?`<g ${a(k)}><rect x="${n(X-fs*1.5)}" y="${n(Y-fs*1.35)}" width="${n(fs*3)}" height="${n(fs*2)}" rx="8" fill="${c.gr}"/></g>`+tx(X,Y+fs*.2,s0,{z:z*1.2,f:c.on,op:k}):'';
   O+=pill(cx+1.5*u,y+3.5*u+fs*.4,'13',K*cl(1-q.cm*5))+pill(cx+cw/2,y+cw/2+fs*.4,'4',K*q.left)+pill(kx+h*u/2,ky+h*u/2+fs*.4,'9',K*cl(q.cm*10-9)*(1-q.sh))+tx(kx+h*u/2,ky+h*u/2+fs*.6,'9',{z:z*1.3,f:c.red,op:nz(q.cl*cl(1-q.cm*6))});
   O+=dim(cx,y-fs*.5,cx+cw,y-fs*.5,'2',c.gr,nz(q.left))}
  else{O+=rc(kx,ky,h*u,h*u,c.red,nz(q.cf))+tx(kx+h*u/2,ky+h*u/2+fs*.5,'(b/2)²',{z:z*wn,f:q.cf>.5?c.on:c.red,op:nz(q.cl)})}
  /* sides */
  O+=dim(x-fs*.6,y,x-fs*.6,y+A*u,'s',c.blue,nz(q.s2))+dim(x,y-fs*.5,x+A*u,y-fs*.5,'s',c.blue,nz(q.s2));
  O+=dim(kx,y-fs*.5,kx+2*h*u,y-fs*.5,num('b','6'),c.ot,nz(q.st*pre))+dim(kx,y-fs*.5,kx+h*u,y-fs*.5,num('b/2','3'),c.ot,nz(q.st*post*(1-al)))+dim(x-fs*.6,ky,x-fs*.6,ky+h*u,num('b/2','3'),c.ot,nz(q.st*post*(1-al)),T1>.5?1.15:.95)+dim(kx,y-fs*.5,kx+h*u,y-fs*.5,'α',c.ot,nz(q.st*post*al))+dim(x-fs*.6,ky,x-fs*.6,ky+h*u,'α',c.ot,nz(q.st*post*al));
  if(q.out>.01)O+=`<rect x="${n(x)}" y="${n(y)}" width="${n(7*u)}" height="${n(7*u)}" fill="none" stroke="${c.vio}" stroke-width="8" ${a(nz(q.out))}/>`
 }
 /* ---- the roots in the complex plane ---- */
 if(q.pl>.01){const k=q.pl,u=Math.min((H-fs*3)/6.4,(W-fs*8)/7.5),ox=W/2+2.1*u,oy=H/2,hd=(x,y,d)=>`<path d="${d==='r'?`M${n(x)} ${n(y)}l-16 -8v16Z`:`M${n(x)} ${n(y)}l-8 16h16Z`}" fill="${c.ink}" ${a(k)}/>`;
  for(let g0=-4;g0<=1;g0++)O+=ln(ox+g0*u,oy-2.8*u,ox+g0*u,oy+2.8*u,c.grid,1.5,k);for(let g0=-2;g0<=2;g0++)O+=ln(ox-4.4*u,oy+g0*u,ox+1.6*u,oy+g0*u,c.grid,1.5,k);
  O+=ln(ox-5*u,oy,ox+2.1*u,oy,c.ink,4,k)+ln(ox,oy+2.9*u,ox,oy-2.7*u,c.ink,4,k)+hd(ox+2.1*u+16,oy,'r')+hd(ox,oy-2.7*u-16,'u')+tx(ox+2.1*u+24,oy+fs*.4,'σ',{an:'start',z:1.2,op:k})+tx(ox+fs*.9,oy-2.7*u-2,'jω',{an:'start',z:1.2,op:k});
  O+=ln(ox,oy,ox-3*u*q.pd,oy,c.or,8,k*cl(q.pd*3))+ln(ox-3*u,oy,ox-3*u,oy-2*u*q.pd,c.gr,8,k*cl(q.pd*3))+ln(ox-3*u,oy,ox-3*u,oy+2*u*q.pd,c.gr,8,k*cl(q.pd*3));
  O+=tx(ox-1.5*u,oy+fs*1.5,'3',{f:c.ot,z:1.6,op:k*q.pd,halo:1})+tx(ox-3*u-fs*.8,oy-1*u+fs*.5,'2',{f:c.gr,z:1.6,an:'end',op:k*q.pd,halo:1})+tx(ox-3*u-fs*.8,oy+1*u+fs*.5,'2',{f:c.gr,z:1.6,an:'end',op:k*q.pd,halo:1});
  for(const d of [-1,1]){const X=ox-3*u,Y=oy+d*2*u,z0=fs*.75;O+=ln(X-z0,Y-z0,X+z0,Y+z0,c.red,7,k*q.pr)+ln(X-z0,Y+z0,X+z0,Y-z0,c.red,7,k*q.pr)+tx(X-fs*1.5,Y+fs*.5,d<0?'−3 + j2':'−3 − j2',{f:c.red,an:'end',z:sm?.85:1.2,op:k*q.pr,halo:1})}}
 /* ---- a number in front: two copies ---- */
 if(q.two>.01){const k=q.two,A=2.5,h=3,lm=fs*3.4,top=fs*1.7,u=Math.min((W-lm-10)/12.2,(H-top-4)/11.6),x=lm+Math.max(0,(W-lm-10-12.2*u)/2),cx=x+9.2*u,z=sm?.8:1.2,pre=cl(1-q.tm*4),post=cl(q.tm*4-3);
  for(const row of [0,1]){const y=top+row*6*u,kx=x+A*u,ky=y+A*u,m=row?q.td:q.tc,bad=row?q.wr:0;
   O+=rc(x,y,A*u,A*u,c.blue,k)+(q.tm<.004?rc(kx,y,2*h*u,A*u,c.or,k):rc(kx,y,h*u,A*u,c.or,k)+half(x,y,u,A,h,q.tm,k))+dash(kx,ky,h*u,h*u,c.red,k*post*(m>.98?0:1)*(1-bad));
   O+=tx(x+A*u/2,y+A*u/2+fs*.5,'s²',{z:z*1.25,f:c.on,op:k})+tx(kx+h*u,y+A*u/2+fs*.5,'6s',{z:z*1.15,f:c.oo,op:k*pre})+tx(kx+h*u/2,y+A*u/2+fs*.5,'3s',{z:z*1.1,f:c.oo,op:k*post})+tx(x+A*u/2,ky+h*u/2+fs*.5,'3s',{z:z*1.1,f:c.oo,op:k*post})+tx(kx+h*u/2,ky+h*u/2+fs*.5,'9',{z:z*1.2,f:c.red,op:k*post*cl(1-m*6)*(1-bad)});
   O+=tiles(x,y,u,A,cx,m,k)+tx(x-fs*.6,y+A*u/2+fs*.4,'copy '+(row+1),{z:sm?.65:.95,an:'end',op:k*q.ti});
   if(row)O+=rc(kx,ky,h*u,h*u,c.red,k*bad)+tx(kx+h*u/2,ky+h*u/2,'9',{z:z*1.2,f:c.on,op:k*bad})+tx(kx+h*u/2,ky+h*u/2+fs*1.3,sm?'unpaid':'not paid for',{z:sm?.6:.9,f:c.on,op:k*bad})}
  const xm=cx+1.5*u,yb=top+5.5*u+fs*.4,lab=(s0,o0,col=c.gr)=>tx(xm,yb,s0,{z:sm?.8:1.15,f:col,op:k*o0});O+=lab('26 = 2 × 13',cl(1-Math.max(q.tc,q.td)*5))+lab('8 = 2 × 4',cl(Math.min(q.tc,q.td)*10-9)*(1-q.wr))+lab('26 − 9 = 17',q.wr*cl(q.tc*2-1),c.red)+dim(x,top-fs*.45,x+5.5*u,top-fs*.45,'s + 3',c.ot,k*cl(q.tn*2-1),sm?.8:1.05)+dim(cx,top-fs*.45,cx+2*u,top-fs*.45,'2',c.gr,k*cl(q.tn*2-1),sm?.8:1.05)}
 /* ---- an equation: the area on the left, what it equals on the right ---- */
 const near=k0=>cl(1-Math.abs(q.er-k0)*2.2),pic=(k,A,h,n0,wR,left0,side)=>{const lm=fs*2.6,tm=fs*2,u=Math.min((W-lm-10)/L(A+2*h+left0+1.4+wR,A+h+1.9+wR,q.em),(H-tm-fs*2)/(A+h+.02)),x=lm,y=tm+Math.max(0,(H-tm-fs*2-(A+h)*u)/2),kx=x+A*u,ky=y+A*u,z=sm?.95:1.3,m=q.em,pre=cl(1-m*4),post=cl(m*4-3),big=h*u>fs*2.6,xe=x+L(A+2*h+left0+.7,A+h+.95,m)*u,ye=y+A*u/2+fs*.6,xr=xe+.7*u;
  O+=rc(x,y,A*u,A*u,c.blue,k)+(m<.004?rc(kx,y,2*h*u,A*u,c.or,k):rc(kx,y,h*u,A*u,c.or,k)+half(x,y,u,A,h,m,k))+dash(kx,ky,h*u,h*u,c.red,k*cl(m*4-3)*(1-q.ef))+rc(kx,ky,h*u,h*u,c.red,k*q.ef);
  O+=tx(x+A*u/2,y+A*u/2+fs*.6,'s²',{z:z*1.35,f:c.on,op:k})+tx(kx+h*u,y+A*u/2+fs*.5,n0[0],{z:z*(big?1.2:1),f:c.oo,op:k*pre})+(big?tx(kx+h*u/2,y+A*u/2+fs*.5,n0[1],{z:z*n0[4],f:c.oo,op:k*post}):'')+tx(x+A*u/2,ky+h*u/2+fs*.4,n0[1],{z:big?z*n0[4]:sm?.75:1,f:c.oo,op:k*post});
  O+=big?tx(kx+h*u/2,ky+h*u/2+fs*.5,n0[2],{z:z*n0[4],f:q.ef>.5?c.on:c.red,op:k*post}):tx(kx+h*u/2,ky+h*u+fs*1.25,n0[2],{z:sm?.8:1,f:c.red,op:k*post});
  O+=dim(x-fs*.6,y,x-fs*.6,y+A*u,'s',c.blue,k)+dim(x,y-fs*.5,kx,y-fs*.5,'s',c.blue,k)+dim(kx,y-fs*.5,kx+2*h*u,y-fs*.5,n0[3][0],c.ot,k*pre)+dim(kx,y-fs*.5,kx+h*u,y-fs*.5,n0[3][1],c.ot,k*post,big?1.15:.95);
  O+=tx(xe,ye,'=',{z:sm?1.6:2.6,op:k});side(k,u,x,y,xr,ye,z,m,xe)};
 const sq=(X,Y,w0,col,k,d0)=>d0?dash(X+3,Y+3,w0-6,w0-6,col,k):`<rect x="${n(X)}" y="${n(Y)}" width="${n(w0)}" height="${n(w0)}" fill="${col}" stroke="${c.bg}" stroke-width="2.5" ${a(k)}/>`;
 if(q.ea>.01)pic(q.ea,4,3,['6s','3s','9',['6','3'],1.2],3.1,1.6,(k,u,x,y,xr,ye,z,m,xe)=>{const go=cl(q.er),e0=go,fx=x+10.8*u;
  O+=tx(xr+1.5*u,ye,'0',{z:z*2,op:k*cl(1-q.er*3)});
  for(let t0=0;t0<5;t0++){const X=L(fx,xr+(t0%3)*u,e0),Y=L(y+t0*.8*u,y+.5*u+Math.floor(t0/3)*u,e0),w0=L(.8,1,e0)*u;O+=sq(X,Y,w0,c.gr,k*(1-cl(go*2-1)))+(go>.5?sq(X,Y,w0,c.red,k*cl(go*2-1)*cl(3-q.er*1),1):'')}
  O+=tx(fx-.4*u,y+2.2*u,'+',{z:z*1.3,op:k*cl(1-q.er*3)})+tx(fx+.4*u,y+4*u+fs*1.4,'5',{z:z*1.1,f:c.gr,op:k*cl(1-q.er*3)});
  const ad=cl(q.er-1),dn=cl(q.er-2);for(let t0=0;t0<9;t0++){const last=t0>4,bx=xr+(t0%3)*u,by=y+.5*u+Math.floor(t0/3)*u,m0=t0-5,X=last?L(bx,xr+(.5+m0%2)*u,dn):bx,Y=last?L(by,y+(1+Math.floor(m0/2))*u,dn):by;O+=last?sq(X,Y,u,c.gr,k*ad):sq(X,Y,u,c.gr,k*ad*(1-dn)*.45)}
  const yb=y+3.5*u+fs*1.5,xm=xr+1.5*u;O+=tx(xm,yb,'−5',{z:z*1.3,f:c.red,op:k*near(1)})+tx(xm,yb,'−5 + 9',{z:z*1.3,op:k*near(2)})+tx(xm,yb,'4 = 2²',{z:z*1.3,f:c.gr,op:k*near(3)});
  O+=tx(xm,yb+fs*3,'s = −1',{z:z*1.3,f:c.red,op:k*cl(q.et*2)})+tx(xm,yb+fs*5,'s = −5',{z:z*1.3,f:c.red,op:k*cl(q.et*2-1)})});
 if(q.ed>.01)pic(q.ed,4,3,['6s','3s','9',['6','3'],1.2],3.1,1.6,(k,u,x,y,xr,ye,z)=>{const f4=k*near(3),fx=x+10.75*u;O+=tx(fx,ye,'+ 13',{z:z*1.05,f:c.gr,op:k*cl(1-q.er*3)})+tx(xr+1.5*u,ye,'0',{z:z*2,op:k*cl(1-q.er*3)})+tx(xr+1.6*u,ye,'−13',{z:z*1.7,f:c.red,op:k*near(1)})+tx(xr+1.6*u,ye,'−13 + 9',{z:z*(sm?1:1.25),f:c.red,op:k*near(2)})+dash(xr+.2*u,y+1.2*u,2*u,2*u,c.red,f4)+tx(xr+1.2*u,y+2.2*u+fs*.6,'−4',{z:z*1.8,f:c.red,op:f4})+(sm?'':tx(xr+1.2*u,y+3.2*u+fs*2,'no real length has',{z:1,op:f4})+tx(xr+1.2*u,y+3.2*u+fs*3.4,'a negative square',{z:1,op:f4}))});
 if(q.ec>.01)pic(q.ec,4,2.6,['(b/a)s',sm?'(b/2a)s':'(b/2a)s','(b/2a)²',['b/a','b/2a'],sm?.62:.85],3.8,2,(k,u,x,y,xr,ye,z)=>{const fx=x+10.3*u,w0=3.6*u,xm=xr+w0/2;
  O+=tx(fx,ye,'+ c/a',{z:z*1.1,f:c.gr,op:k*cl(1-q.er*3)})+tx(xr+.5*u,ye,'0',{z:z*1.8,op:k*cl(1-q.er*3)})+dash(xr,y+.2*u,w0,w0,c.gr,k*cl(q.er-1));
  O+=tx(xm,y+2*u+fs*.5,'− c/a',{z:z*1.3,f:c.gr,op:k*near(1)})+tx(xm,y+2*u,'(b/2a)²',{z:z*.95,f:c.red,op:k*near(2)})+tx(xm,y+2*u+fs*2,'− c/a',{z:z*.95,f:c.gr,op:k*near(2)})+tx(xm,y+2*u-fs*.2,'b² − 4ac',{z:z*.95,f:c.gr,op:k*near(3)})+ln(xm-fs*2.9*z*.8,y+2*u+fs*.5,xm+fs*2.9*z*.8,y+2*u+fs*.5,c.gr,3.5,k*near(3))+tx(xm,y+2*u+fs*2,'4a²',{z:z*.95,f:c.gr,op:k*near(3)})});
 /* ---- the two jobs, side by side ---- */
 if(q.cp>.01){const k=q.cp,X1=W*.27,X2=W*.73,rows=[['s² + bs + c','s² + bs + c = 0','its value must stay the same','solve it for s'],['a number in front stays in front','divide the number in front away','2(s² + 6s) + 26','s² + 6s + 13 = 0'],['add the corner, take it away','add the corner to both sides','+ 9 − 9','both sides + 9'],['ends as a square plus a number','ends as the roots','(s + 3)² + 4','s = −3 ± j2']],hh=fs*(sm?2.4:3),gap=(H-hh-8)/4;
  O+=`<rect x="6" y="4" width="${n(W/2-12)}" height="${n(hh)}" fill="${c.blue}" ${a(k)}/><rect x="${n(W/2+6)}" y="4" width="${n(W/2-12)}" height="${n(hh)}" fill="${c.red}" ${a(k)}/>`+tx(X1,4+hh/2+fs*.5,sm?'Not zero':'1. Not set equal to zero',{z:sm?1.1:1.5,f:c.on,op:k})+tx(X2,4+hh/2+fs*.5,sm?'Equals zero':'2. Equals zero',{z:sm?1.1:1.5,f:c.on,op:k})+ln(W/2,hh+14,W/2,H-6,c.ink,4,k);
  rows.forEach((t0,j)=>{const K=[q.k1,q.k2,q.k3,q.k4][j],y=hh+8+gap*j,l=k*cl(K*4),r0=k*cl(K*2-1)*(K>.5?1:0);if(j)O+=ln(10,y,W-10,y,c.grid,2,l);const eq=(X,s0,o0,col)=>tx(X,y+gap*.5-(sm?0:fs*.1),s0,{z:j?(sm?.72:1.15):(sm?1.05:1.9),op:o0,f:j?c.ink:col}),su=(X,s0,o0,col)=>tx(X,y+gap*.5+fs*(sm?1.5:1.8),s0,{z:j?(sm?.85:1.35):(sm?.72:1.1),op:o0,f:j?col:c.ink});O+=eq(X1,t0[0],l,c.blue)+eq(X2,t0[1],r0,c.red)+su(X1,t0[2],l,c.blue)+su(X2,t0[3],r0,c.red)})}
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${O}</svg>`}
/* ---------- player ---------- */
let k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=S[k],to={...Z,...b[6]},an=b[7]||{},from={...cur,...(b[8]||{})};cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${w0===4?' four':''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length)return;
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}${l[3]===4?' four':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<12&&q>15&&[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1);j++){q-=1;d.style.setProperty('--ds',q+'px')}}
/* changed from the page: the recorded clip of this sentence plays through the one shared audio element (ONE VOICE) */
const ME={yield:()=>{if(playing){stop();playing=false;label()}}};
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js) */
function stop(){tok++;clearTimeout(timer);hushClip(ME);uiStop(UI)}
function step(){const me=++tok,b=S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<S.length-1){k++;step()}else{playing=false;label()}},Math.max(1400+((b[9]||{}).h||0),min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[0][k],ME,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*430+900);timer=setTimeout(fin,n*430+900)}}
const label=()=>{$('play').textContent=playing?'Pause':k===S.length-1?'Play again':'Play'};
function to(j){stop();k=Math.max(0,Math.min(S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(k===S.length-1){k=0;cur={...Z}}else if(k===0)cur={...Z};playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),PARTS.map(x=>`<button>${x}</button>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(/INPUT|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
/* ---------- the sliders and the problems ---------- */
const num=(v,d=2)=>{const r0=Math.round(v*10**d)/10**d;return (r0<0?'−':'')+String(Math.abs(r0))},sg=(v,d)=>(v<0?'− ':'+ ')+num(Math.abs(v),d),bt=B0=>B0===0?'':(B0<0?'− ':'+ ')+(Math.abs(B0)===1?'':num(Math.abs(B0)));
const kit=(W,H,th)=>{const c=PAL[th],fs=Math.max(13,Math.min(20,W/28)),n=v=>v.toFixed(1);return{c,fs,n,
 t:(x,y,s0,{z=1,f=c.ink,an='middle',op=1}={})=>{const q=`x="${n(x)}" y="${n(y)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${n(fs*z)}" font-weight="700" text-anchor="${an}"`;return op>.01?`<g opacity="${op.toFixed(2)}">${hpatch(x,y,s0,fs*z,an,c.bg)}<text ${q} stroke="${c.bg}" stroke-width="6" stroke-linejoin="round" fill="${c.bg}" aria-hidden="true">${s0}</text><text ${q} fill="${f}">${s0}</text></g>`:''},
 ti:(x,y,s0,f,z=1)=>`<text x="${n(x)}" y="${n(y)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${n(fs*z)}" font-weight="700" text-anchor="middle" fill="${f}">${s0}</text>`,
 r:(x,y,w,h,f,st=c.ink,sw=3,ex='')=>w>.3&&h>.3?`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${ex}/>`:'',
 l:(x1,y1,x2,y2,f,w=3,d='')=>`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${w}" ${d?`stroke-dasharray="${d}"`:'stroke-linecap="round"'}/>`,
 d:(x,y,r0,f,st='none')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r0)}" fill="${f}" stroke="${st}" stroke-width="4"/>`,
 w:o0=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${o0}</svg>`}};
/* the area for any b and any c that is not negative: c rises in the corner, and what is left over stands beside it */
function area(B0,C0,W,H,th,solved=1){
 const k=kit(W,H,th),{c,fs,t:T,ti,r:Rc,l:Ln}=k,p0=B0/2,m=Math.abs(p0),neg=p0<0,sl=5.2,big=neg?sl:sl+m,need=m*m,fill=Math.min(C0,need),lo=C0-need,ls=Math.sqrt(Math.max(0,lo)),top=fs*2,left=fs*2.4;if(!solved){const u=Math.min((W-left-fs)/(4+6+1.2+2.6),(H-top-fs*1.5)/5),y=top,x=left,sx=x+4.35*u,w0=Math.abs(B0)*u,h0=C0/2.4*u;let O=Rc(x,y,4*u,4*u,c.blue)+ti(x+2*u,y+2*u+fs*.4,'s²',c.on,1.4)+Rc(neg?sx:x+4*u,y,w0,4*u,neg?'none':c.or,neg?c.ot:c.ink,neg?4:3,neg?'stroke-dasharray="11 7"':'')+(neg?T(sx+w0/2,y+2*u+fs*.4,'− '+num(-B0)+'s',{f:c.ot,z:1.2}):ti(x+4*u+w0/2,y+2*u+fs*.4,num(B0)+'s',c.oo,1.2));const cx=(neg?sx:x+4*u)+w0+.9*u;O+=Rc(cx,y,2.4*u,h0,c.gr)+(h0>fs*1.6?ti(cx+1.2*u,y+h0/2+fs*.4,num(C0),c.on,1.2):T(cx+1.2*u,y+h0+fs*1.4,num(C0),{f:c.gr,z:1.2}));return k.w(O)}
 const u=Math.min((W-left-fs)/(sl+4+.9+4.5),(H-top-fs*1.6)/(sl+4)),x=left,y=top,cx=x+(big+.9)*u,rx=neg?x+(sl-m)*u:x+sl*u,ry=neg?y+(sl-m)*u:y+sl*u,mu=m*u;let O='';
 if(neg)O+=Rc(x,y,sl*u,sl*u,c.or)+Rc(x,y,(sl-m)*u,(sl-m)*u,c.blue)+Rc(rx,ry,mu,mu,c.bg);
 else O+=Rc(x,y,sl*u,sl*u,c.blue)+Rc(rx,y,mu,sl*u,c.or)+Rc(x,ry,sl*u,mu,c.or);
 if(m){const h=solved?(fill/need)*mu:0;O+=Rc(rx,ry+mu-h,mu,h,c.gr,c.gr,0)+Rc(rx,ry,mu,mu,'none',solved&&fill>=need-1e-6?c.ink:c.red,4,solved&&fill>=need-1e-6?'':'stroke-dasharray="11 7"')}
 if(solved&&lo>1e-6)O+=Rc(cx,y,ls*u,ls*u,c.gr)+(ls*u>fs*2.2?ti(cx+ls*u/2,y+ls*u/2+fs*.4,num(lo),c.on,1.15):T(cx+ls*u/2,y+ls*u+fs*1.3,num(lo),{f:c.gr,z:1.1}))+T(cx+Math.max(ls*u/2,fs*2.6),y-fs*.6,'left over',{f:c.gr,z:.95});
 if(solved&&lo<-1e-6)O+=T(cx+2.1*u,y+fs*1.2,'short by '+num(-lo),{f:c.red,z:1.15});
 if(solved&&Math.abs(lo)<1e-6)O+=T(cx+2.1*u,y+fs*1.2,'nothing left',{f:c.gr,z:1.15});
 const wide=(neg?sl-m:sl)*u;O+=wide>fs*3.4&&neg&&m?ti(x+wide/2,y+wide/2+fs*.4,`(s − ${num(m)})²`,c.on,wide>fs*5.4?1.15:.72):ti(x+wide/2,y+wide/2+fs*.4,neg&&m?'':'s²',c.on,1.4);
 if(m&&mu>fs*(neg?2.6:2.1)){const y1=y+wide/2+fs*.4,lab=(neg?'−':'')+num(m)+'s';O+=ti(rx+mu/2,y1,lab,c.oo,.95)+ti(x+wide/2,ry+mu/2+fs*.4,lab,c.oo,.95)}
 if(m&&mu>fs*2){const part=solved&&fill<need-1e-6&&mu>fs*.6*(num(fill)+' of '+num(need)).length,lb=part?num(fill)+' of '+num(need):num(need);O+=solved&&fill>need*.55?ti(rx+mu/2,ry+mu*(fill<need?.75:.5)+fs*.4,lb,c.on,part?.95:1.1):T(rx+mu/2,ry+mu/2+fs*.2,lb,{f:c.red,z:part?.95:1.1})}
 if(neg&&H>300)O+=T(x,y+sl*u+fs*3.6,'b is negative: cut a strip off two sides.',{an:'start',z:.85})+T(x,y+sl*u+fs*4.8,'The corner is cut twice, so one goes back.',{an:'start',z:.85});
 const dm=(x1,x2,s0,f)=>Ln(x1+3,y-8,x2-3,y-8,f,4)+T((x1+x2)/2,y-fs*.85,s0,{f});
 O+=neg?dm(x,x+sl*u,'s',c.blue):dm(x,x+sl*u,'s',c.blue)+(m?dm(rx,rx+mu,num(m),c.ot):'');if(neg)O+=Ln(rx,y+sl*u+9,rx+mu,y+sl*u+9,c.ot,4)+T(rx+mu/2,y+sl*u+fs*1.7,num(m),{f:c.ot});
 return k.w(O)}
/* the parabola: how high the vertex stands is what is left over */
const PX={x0:-9,x1:9,y0:-17,y1:24};
function para(B0,C0,W,H,th,hold){
 const k=kit(W,H,th),{c,fs,t:T,l:Ln,d:Dt,n}=k,X=v=>10+(W-20)*(v-PX.x0)/(PX.x1-PX.x0),Y=v=>H-6-(H-12)*(v-PX.y0)/(PX.y1-PX.y0),p0=B0/2,lo=C0-p0*p0;let O='';
 for(let v=-8;v<=8;v+=2)O+=Ln(X(v),6,X(v),H-6,c.grid,1.5)+(v?T(X(v),Y(0)+fs*1.25,num(v),{z:.8}):'');for(let v=-15;v<=20;v+=5)O+=Ln(10,Y(v),W-10,Y(v),c.grid,1.5)+(v?T(X(0)+fs*.4,Y(v)+fs*.3,num(v),{z:.75,an:'start'}):'');
 O+=Ln(10,Y(0),W-24,Y(0),c.ink,4)+Ln(X(0),H-6,X(0),22,c.ink,4)+`<path d="M${n(W-8)} ${n(Y(0))}l-18 -8v16ZM${n(X(0))} 6l-8 18h16Z" fill="${c.ink}"/>`+T(W-14,Y(0)-fs*.7,'s',{z:1.1});
 let d='',on=0;for(let j=0;j<=200;j++){const s0=PX.x0+(PX.x1-PX.x0)*j/200,v=s0*s0+B0*s0+C0;if(v<=PX.y1+1){d+=(on?'L':'M')+n(X(s0))+' '+n(Y(v));on=1}else on=0}O+=`<path d="${d}" fill="none" stroke="${c.vio}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
 const vx=X(-p0),vy=Y(lo);if(Math.abs(p0)>.01)O+=Ln(X(0),Y(0),vx,Y(0),c.or,8);
 if(Math.abs(lo)>.01)O+=Ln(vx,Y(0),vx,vy,lo>0?c.gr:c.red,8);
 if(lo<=1e-6){const q0=Math.sqrt(Math.max(0,-lo));for(const e0 of q0>1e-3?[-1,1]:[0]){const z0=-p0+e0*q0;O+=Dt(X(z0),Y(0),10,c.red,c.bg)+T(X(z0)+(e0<0?-fs*.2:e0>0?fs*.2:-fs),Y(0)-fs*1.05,num(z0),{f:c.red,z:1.15,an:e0<0?'end':e0>0?'start':'end'})}}
 O+=Dt(vx,vy,hold?17:14,c.vio,c.bg)+`<circle cx="${n(vx)}" cy="${n(vy)}" r="5" fill="${c.bg}"/>`+T(vx+(p0>.01?-1.3:p0<-.01?1.3:2.4)*fs,Math.min(H-fs*.7,vy+(lo>=2.5?-fs*.1:lo>-.01?fs*(1.2+1.4*(1-lo/2.5)):fs*(lo>-4?2.6:1.2))),`(${num(-p0)}, ${num(lo)})`,{an:p0>.01?'end':'start',f:c.vio,z:Math.abs(p0*2%2)>.01&&W<340?.85:1.05});
 return k.w(O)}
/* where the two roots are: they slide along the real axis, meet, and leave it straight up and down */
function plane(B0,C0,W,H,th){
 const k=kit(W,H,th),{c,fs,t:T,l:Ln,d:Dt,n}=k,u=Math.min((W-12)/18.6,(H-8)/12.4),X=v=>W/2+u*v,Y=v=>H/2-u*v,p0=B0/2,lo=C0-p0*p0,q0=Math.sqrt(Math.abs(lo)),qm=Math.sqrt(Math.max(0,20-p0*p0));let O='';
 for(let v=-8;v<=8;v+=2)O+=Ln(X(v),Y(5.6),X(v),Y(-5.6),c.grid,1.5)+(v?T(X(v),Y(0)+fs*1.25,num(v),{z:.75}):'');for(let v=-4;v<=4;v+=2)O+=Ln(X(-9),Y(v),X(9),Y(v),c.grid,1.5)+(v?T(X(0)+fs*.4,Y(v)+fs*.3,(v<0?'−':'')+'j'+Math.abs(v),{z:.75,an:'start'}):'');
 O+=Ln(X(-9.1),Y(0),X(9)-14,Y(0),c.ink,4)+Ln(X(0),Y(-5.9),X(0),Y(5.9)+16,c.ink,4)+`<path d="M${n(X(9.2))} ${n(Y(0))}l-18 -8v16ZM${n(X(0))} ${n(Y(6.1))}l-8 18h16Z" fill="${c.ink}"/>`+T(X(9),Y(0)-fs*.9,'real',{an:'end',z:.8})+T(X(0)+fs*.9,Y(5.6)+fs*.3,'imaginary',{an:'start',z:.8});
 if(Math.abs(p0)>.01)O+=Ln(X(0),Y(0),X(-B0),Y(0),c.or,6,'12 8');O+=Ln(X(-p0),Y(-qm),X(-p0),Y(qm),c.or,6,'12 8');
 const side=p0>.01?-1:1,re=Math.abs(p0)>.01?num(-p0)+' ':'';
 const l1=re+'+ j'+num(q0),z1=Math.min(1.05,(u*9+4-Math.abs(p0)*u-fs*1.15)/(l1.length*.56*fs));
 if(lo>1e-6)for(const e0 of [1,-1])O+=Dt(X(-p0),Y(e0*q0),12,c.red,c.bg)+T(X(-p0)+side*fs*1.15,Y(e0*q0)+fs*(q0<1?(e0>0?-.5:1.3):.35),re?`${re}${e0>0?'+':'−'} j${num(q0)}`:`${e0>0?'':'−'}j${num(q0)}`,{an:side>0?'start':'end',f:c.red,z:z1});
 else for(const e0 of q0>1e-3?[-1,1]:[0])O+=Dt(X(-p0+e0*q0),Y(0),e0?12:15,c.red,c.bg)+T(X(-p0+e0*q0),Y(0)-fs*(e0&&q0<1.6?(e0<0?1.1:2.3):1.1),num(-p0+e0*q0),{f:c.red,z:1.15});
 return k.w(O)}
const st={b:6,c:13};let anim=0,hold=false;
const SQ=(p0,h=x0=>x0)=>p0===0?q2(s):`(${s} ${h((p0<0?'− ':'+ ')+num(Math.abs(p0)))})${up('2')}`;
function drawMove(){const B0=st.b,C0=st.c,p0=B0/2,lo=C0-p0*p0,G=$('ga'),P0=$('gp');if(!G)return;
 if(G.clientWidth)mk(G,area(B0,C0,G.clientWidth,G.clientHeight,theme()));if(P0.clientWidth)mk(P0,para(B0,C0,P0.clientWidth,P0.clientHeight,theme(),hold));const R0=$('gr');if(R0.clientWidth)mk(R0,plane(B0,C0,R0.clientWidth,R0.clientHeight,theme()));
 const zero=Math.abs(lo)<1e-6;mk($('eq2'),`<span>${b(q2(s))} ${B0?o(bt(B0)+s):''} ${C0?g('+ '+num(C0)):''}</span><span>=</span><span>${SQ(p0,o)} ${zero?'':lo>0?g('+ '+num(lo)):r('− '+num(-lo))}</span>`);
 const q0=Math.sqrt(Math.abs(lo)),ce=p0?num(-p0)+' ':'';mk($('live'),lo>1e-6?`<span>The corner is full and <b class="gr">${num(lo)} is left over</b>, so the lowest point of the curve is ${num(lo)} above zero. Set equal to zero, its roots leave the real axis: ${ce}± <i>j</i>${num(q0)}.</span>`:zero?`<span><b class="gr">The corner is just full, with nothing left over</b>: a perfect square. The curve only touches zero, and the two roots meet at ${num(-p0)}.</span>`:`<span><b class="r">The corner is ${num(-lo)} short</b>, so the lowest point is ${num(-lo)} below zero and the curve crosses zero twice: at ${num(-p0-q0)} and ${num(-p0+q0)}.</span>`);
 $('rb').value=B0;$('rc').value=C0;$('ob').textContent=num(B0);$('oc').textContent=num(C0);save()}
const half5=v=>Math.round(v*2)/2,clip=(v,a0,b0)=>Math.max(a0,Math.min(b0,v));
function glide(B1,C1,ms){cancelAnimationFrame(anim);if(calm){st.b=B1;st.c=C1;drawMove();return}const b0=st.b,c0=st.c,t0=performance.now();const f=t1=>{const u=clip((t1-t0)/ms,0,1),e0=ease(u);st.b=Math.round((b0+(B1-b0)*e0)*100)/100;st.c=Math.round((c0+(C1-c0)*e0)*100)/100;if(u===1){st.b=B1;st.c=C1}drawMove();if(u<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
$('rb').oninput=e0=>{cancelAnimationFrame(anim);st.b=+e0.target.value;drawMove()};$('rc').oninput=e0=>{cancelAnimationFrame(anim);st.c=+e0.target.value;drawMove()};
$('ex').querySelectorAll('button[data-b]').forEach(e0=>e0.onclick=()=>glide(+e0.dataset.b,+e0.dataset.c,1100));
$('drain').onclick=()=>{glide(st.b,20,500);clearTimeout($('drain').t0);$('drain').t0=setTimeout(()=>{const B1=st.b;cancelAnimationFrame(anim);if(calm){st.c=0;drawMove();return}const t0=performance.now(),f=t1=>{const u=clip((t1-t0)/7000,0,1);st.c=Math.round((20-20*u)*100)/100;st.b=B1;drawMove();if(u<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)},700)};
{const P0=$('gp'),mv=e0=>{const q0=P0.getBoundingClientRect(),sx=PX.x0+(e0.clientX-q0.left-10)/(q0.width-20)*(PX.x1-PX.x0),sy=PX.y0+(q0.bottom-6-e0.clientY)/(q0.height-12)*(PX.y1-PX.y0),p0=clip(-Math.round(sx*4)/4,-4,4);st.b=2*p0;st.c=clip(half5(sy+p0*p0),0,20);drawMove()};
 P0.onpointerdown=e0=>{const q0=P0.getBoundingClientRect(),vx=q0.left+10+(q0.width-20)*(-st.b/2-PX.x0)/(PX.x1-PX.x0),vy=q0.bottom-6-(q0.height-12)*(st.c-st.b*st.b/4-PX.y0)/(PX.y1-PX.y0);if(Math.hypot(e0.clientX-vx,e0.clientY-vy)>46)return;e0.preventDefault();cancelAnimationFrame(anim);hold=true;try{P0.setPointerCapture(e0.pointerId)}catch(_){}mv(e0)};
 P0.onpointermove=e0=>{if(hold)mv(e0)};P0.onpointerup=P0.onpointercancel=()=>{hold=false;drawMove()}}
/* ---- the student's three ---- */
const rd=v=>{v=String(v).replace(/\s/g,'').replace(/[−–]/g,'-').replace(/sqrt\(?([\d.]+)\)?/gi,'√$1');if(!v||!/^[-+]?(√?[\d.]+(\/[\d.]+)?)([-+]√?[\d.]+(\/[\d.]+)?)*$/.test(v))return NaN;return(v.match(/[-+]?[^-+]+/g)||[]).reduce((a0,t0)=>{const m=t0.match(/^([-+]?)(√?)([\d.]+)(?:\/([\d.]+))?$/);if(!m)return NaN;let x0=+m[3];if(m[2])x0=Math.sqrt(x0);if(m[4])x0/=+m[4];return a0+(m[1]==='-'?-x0:x0)},0)};
const near0=(a0,b0,e0=.02)=>Math.abs(a0-b0)<=e0,box=(id,l0,w0=3.7)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" data-w="${w0}">`;
const TQ=[
 {b:6,c:9,t:'Write it as a square plus a number.',f:`${q2(s)} + 6${s} + 9`,h:['Half of 6 is the side of the corner.','The corner takes 9. How much of the 9 is left?'],s:[`6/2 = 3,&ensp;3${up('2')} = 9`,`${q2(s)} + 6${s} ${r('+ 9 − 9')} + 9`,`(${s} + 3)${up('2')} + 0`,`a perfect square, nothing left over`]},
 {b:-4,c:1,z:1,t:'Solve it for <i>s</i>. Give two decimals, or type a root as sqrt(5).',f:`${q2(s)} − 4${s} + 1 = 0`,h:['Move the 1 to the right side. Half of negative 4 is negative 2, and its square is 4.',`Add 4 to both sides: (${s} − 2)${up('2')} = 3. Take the square root, and keep both signs.`],s:[`${q2(s)} − 4${s} = −1`,`${q2(s)} − 4${s} ${r('+ 4')} = −1 ${r('+ 4')}`,`(${s} − 2)${up('2')} = 3`,`${s} = 2 ± √3 = 3.73 or 0.27`]},
 {b:5,c:8,t:'Write it as a square plus a number.',f:`${q2(s)} + 5${s} + 8`,h:['5 is odd, and that is fine: half of it is 2.5.','2.5 squared is 6.25. Take that out of the 8.'],s:[`5/2 = 2.5,&ensp;2.5${up('2')} = 6.25`,`${q2(s)} + 5${s} ${r('+ 6.25 − 6.25')} + 8`,`(${s} + 2.5)${up('2')} + 1.75`]}];
mk($('qs'),TQ.map((q,j)=>`<div class="q" id="q${j}"><p class="m big">${q.f}</p><p class="ask">${q.t}</p><div class="pg"></div><div class="m in">${q.z?`<span>${s} = ${box('i'+j+'a','first root')}</span> <span>or ${s} = ${box('i'+j+'b','second root')}</span>`:`<span>(${s} + ${box('i'+j+'a','number inside the bracket')})${up('2')}</span> <span>+ ${box('i'+j+'b','number left over')}</span>`}</div><div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));$('qs').querySelectorAll('input[data-w]').forEach(e0=>e0.style.width=e0.dataset.w+'em');
const ok=[0,0,0],hn=[0,0,0];
const pics=()=>TQ.forEach((q,j)=>{const e0=$('q'+j).querySelector('.pg');if(e0.clientWidth)mk(e0,area(q.b,q.c,e0.clientWidth,e0.clientHeight,theme(),ok[j]))});
TQ.forEach((q,j)=>{const R0=$('q'+j),fb=R0.querySelector('.fb'),say=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)};R0.querySelectorAll('input').forEach(e0=>{e0.addEventListener('input',()=>{say('');save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const k0=e0.target.dataset&&e0.target.dataset.a;if(!k0)return;const u=rd($('i'+j+'a').value),w0=rd($('i'+j+'b').value);
  if(k0==='h'){say('Hint: '+q.h[Math.min(hn[j]++,1)]);return}
  if(k0==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));if(!d0.hidden){ok[j]=1;pics()}return}
  if(isNaN(u)||isNaN(w0)){say('Fill in both boxes. Numbers, fractions like 5/2, and roots like √3 all work.','no');return}
  let good;if(q.z){const val=v=>v*v+q.b*v+q.c,r1=(4+Math.sqrt(12))/2,r2=(4-Math.sqrt(12))/2;good=(near0(u,r1)&&near0(w0,r2))||(near0(u,r2)&&near0(w0,r1));const bad=near0(u,r1)||near0(u,r2)?w0:u;say(good?'Yes. Both roots give zero when you put them back.':near0(u,w0)?'Two different roots are needed: keep both signs of the square root.':`Put ${num(bad)} back: the left side is ${num(val(bad))}, not 0.`,good?'ok':'no')}
  else{const m0=2*u,k1=u*u+w0;good=near0(m0,q.b)&&near0(k1,q.c);say(good?(j?'Yes. It multiplies out to the same quadratic.':'Yes: a perfect square, with nothing left over.'):`Yours multiplies out to <span class="m">${q2(s)} ${m0?bt(m0)+s:''} ${sg(k1)}</span>. ${near0(m0,q.b)?'The middle is right, but the last number is not '+num(q.c)+'.':'The middle number should be '+num(q.b)+'.'}`,good?'ok':'no')}
  if(good){ok[j]=1;pics()}}});
/* ---- keep the work in this browser ---- */
/* changed from the page: the key names this lecture (the page used its own short key) */
const WORK_KEY='ece2003-c27b-work';
/* changed from the page: stored answers fill the boxes only from a list, each as text of at most 12 characters (the page would spread a stored string over the boxes letter by letter) */
let ready=false;function save(){if(!ready)return;try{localStorage.setItem(WORK_KEY,JSON.stringify({b:st.b,c:st.c,i:[...document.querySelectorAll('#qs input')].map(e0=>e0.value)}))}catch(_){}}
try{const v0=JSON.parse(localStorage.getItem(WORK_KEY)||'null');if(v0){st.b=clip(half5(+v0.b)||0,-8,8);st.c=clip(half5(+v0.c)||0,0,20);document.querySelectorAll('#qs input').forEach((e0,j)=>e0.value=String((Array.isArray(v0.i)?v0.i:[])[j]||'').slice(0,12))}}catch(_){}ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e0=>e0.value='');TQ.forEach((q,j)=>{ok[j]=hn[j]=0;const R0=$('q'+j);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();save()};
const all=()=>{drawMove();pics()};document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','move','aim','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();
}
// ── END THE PAGE ─────────────────────────────────────────────────────────────────────────────────
