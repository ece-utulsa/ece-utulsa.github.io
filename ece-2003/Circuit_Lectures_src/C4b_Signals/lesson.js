// ── THE PAGE ─────────────────────────────────────────────────────────────────────────────────────
/* The approved page "Signals" (claude.ai artifact version 1798839505-3f71, SHA-256 0c76a0dc…6ae1), its script as played, in one block:
   the Lecture (114 sentences in fourteen parts, one Play from the first sentence to the last), Sliders (three sliders, one sinusoid),
   Build (six targets from steps and ramps) and Your turn (five problems).
   Changed from the page only where marked "changed from the page" and in these places: mk() in place of the browser's markup parser,
   recorded clips (sayWhole/hushClip, page_start/start.js) in place of the browser's voice, the theme kept (keepTheme), the off-screen
   sentence counter (#lpos) for screen readers and lecture_check, the answer-box widths set from data-w, the storage key, and no test
   handles (the page's window.__t object and the utterance it set on window). */
{
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces: voltages blue, currents red ---------- */
const i=s=>`<i>${s}</i>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`,up=h=>`<sup>${h}</sup>`,dn=h=>`<sub>${h}</sub>`;
const sp=c=>h=>`<span class="${c}">${h}</span>`,b=sp('b'),r=sp('r'),g=sp('gr'),o=sp('o'),vi=sp('v');
const t_=i('t'),w_=i('ω'),ph=i('φ'),T_=i('T'),f_=i('f'),Vm=b(i('V')+dn('m')),vt=b(i('v')+`(${t_})`),it=r(i('i')+`(${t_})`),U=a=>`${i('u')}(${a})`,R=a=>`${i('r')}(${a})`,DL=a=>`${i('δ')}(${a})`,W=`${w_}${t_}`,t0=i('t')+dn('0'),fn=a=>`${i('f')}(${a})`,ai=i('a'),Ki=i('K'),Ai=i('A'),tm=k=>`${t_} − ${k}`,pi2='2π',tau=i('τ'),dd=q=>fr(`<i>d</i>${q}`,'<i>dt</i>');
const INT=`<span class="int">∫</span><span class="lim"><b>${t_}</b><b>−∞</b></span>`,pw=(a,b0)=>`<span class="pw"><span class="br">{</span><span class="rows"><b>${a}</b><b>${b0}</b></span></span>`;
/* captions use {names}; the voice reads them as words */
const TOK={w:[w_,'omega'],wt:[W,'omega tee'],t:[t_,'tee'],T:[T_,'capital tee'],f:[f_,'the frequency'],ph:[ph,'phi'],Vm:[Vm,'the amplitude'],pi:['π','pi'],u:[U(t_),'you of tee'],u2:[U(tm(2)),'you, of tee minus 2,'],u1:[U(`${t_} + 1`),'you, of tee plus 1,'],r:[R(t_),'are of tee'],r2:[R(tm(2)),'are, of tee minus 2,'],d:[DL(t_),'delta of tee'],a:[i('a'),'ay'],t2:[tm(2),'tee minus 2'],t4:[tm('4 ms'),'tee minus 4 milli seconds'],tau:[tau,'tau'],t0:[t0,'tee zero'],A:[Ai,'capital ay'],K:[Ki,'kay'],ud:[U(tm(t0)),'you, of tee minus tee zero,'],ua:[U(`${t_} + ${t0}`),'you, of tee plus tee zero,'],rd:[R(tm(t0)),'are, of tee minus tee zero,'],ra:[R(`${t_} + ${t0}`),'are, of tee plus tee zero,'],dt:[DL(tm(t0)),'delta, of tee minus tee zero,'],ft:[fn(t_),'eff of tee'],fa:[fn(ai),'eff of ay'],i:[r(i('i')),'eye'],v:[b(i('v')),'vee']};
/* spoken only: the spellings that the recorded lectures use, so the voice says these words right */
const spell=t=>[['phasor','fayzer'],['cosine','cosign'],['sine','sign'],['voltage','voltidge'],['Aryabhata','Arya bhatta'],['millisecond','milli second'],['milliampere','milli ampere'],['microcoulomb','micro coulomb']].reduce((u,[a,b0])=>u.replace(new RegExp('\\b'+a+'(s?)\\b','g'),(m,q)=>b0+q).replace(new RegExp('\\b'+a[0].toUpperCase()+a.slice(1)+'(s?)\\b','g'),(m,q)=>b0[0].toUpperCase()+b0.slice(1)+q),t);
const cap=t=>t.replace(/\{(\w+)\}/g,(m,q)=>TOK[q][0]),say=t=>t.replace(/(\d)\{/g,'$1 {').replace(/\{(\w+)\}/g,(m,q)=>TOK[q][1]).replace(/\b0\b(?!\.\d)/g,'zero').replace(/1890s/g,'eighteen nineties').replace(/1927/g,'nineteen twenty-seven').replace(/1940s/g,'nineteen forties').replace(/1950/g,'nineteen fifty').replace(/ +/g,' ').replace(/ ([.,:?])/g,'$1').replace(/:/g,'.').replace(/’/g,"'").replace(/(^|\. )([a-z])/g,(m,a,c)=>a+c.toUpperCase());
/* the equations that come back */
const E3=[`2${R(t_)}`,`− 2${R(tm(2))}`,`− 2${U(tm(4))}`,`− ${R(tm(4))}`,`+ ${R(tm(6))}`],E4=[`2${U(t_)}`,`− 2${U(tm(2))}`,`− 2${DL(tm(4))}`,`− ${U(tm(4))}`,`+ ${U(tm(6))}`];
const GEN=`${vt} = ${Vm} cos(${W} + ${ph})`;
/* ---------- the lines that stay beside the picture. [part, id, line, step] ---------- */
const D=[
[1,'b1',`angle = ${W}`],[1,'b2',`${w_}${T_} = ${pi2}`],[1,'b3',`${T_} = ${fr(pi2,w_)}`],[1,'b4',`${f_} = ${fr('1',T_)}, in hertz`],[1,'b5',`${w_} = ${pi2}${f_}`],[1,'b6',`60 Hz: ${T_} = 16.7 ms`],[1,'b7',`${w_} = 377 rad/s`],
[2,'c1',`${Vm}: amplitude`],[2,'c2',`${w_}: how fast`],[2,'c3',`${ph}: phase`],[2,'c4',`+${ph}: earlier, left`],[2,'c5',`−${ph}: later, right`],[2,'c6',`how far = ${fr('|'+ph+'|','360°')} ${T_}`],[2,'c7','1 radian = 57.3°'],
[3,'d1',`${Vm} = 5 V`,1],[3,'d2',`${T_} = 14 − 2 = 12 ms`,2],[3,'d3',`${w_} = ${fr(pi2,'0.012 s')} = 524 rad/s`,2],[3,'d4','peak: 2 ms late',3],[3,'d5',`${ph} = −${fr('2','12')}(360°) = −60°`,3],[3,'d6',`${vt} = 5 cos(524${t_} − 60°) V`,4],[3,'d7',`at 2 ms: ${W} = 1.05 rad = 60°`,5],[3,'d8',`${b(i('v')+'(2 ms)')} = 5 cos(0°) = 5 V ✓`,6],
[4,'e1',`sin <i>x</i> = cos(<i>x</i> − 90°)`],[4,'e2',`−cos <i>x</i> = cos(<i>x</i> ± 180°)`],[4,'e3',`${vt} = 4 sin(${W} + 120°) V`],[4,'e4',`${it} = 3 cos(${W} − 30°) A`],[4,'e5',`${vt} = 4 cos(${W} + 30°) V`,1],[4,'e6','30° − (−30°) = 60°',2],[4,'e7','the current lags by 60°',3],
[6,'g1',`${U(t_)}: 0, then 1 at ${t_} = 0`],[6,'g2',`${Ai} ${U(t_)}: size ${Ai}`],[6,'g7',`${Ai} &lt; 0: the step goes down`],[6,'g3',`${U(tm(t0))}: delayed, on at ${t0}`],[6,'g8','argument &gt; 0: on, &lt; 0: off'],[6,'g4',`${U(`${t_} + ${t0}`)}: advanced, on at −${t0}`],[6,'g5',`5${U(tm(1))} − 5${U(tm(4))}: a pulse`],[6,'g6',`${i('f')}(${t_}) ${U(t_)}: one-sided`],
[7,'h1',`${R(t_)} = ${INT} ${U(tau)} <i>d</i>${tau}`],[7,'h2',`${R(t_)} = ${t_} ${U(t_)}`],[7,'h3',`${dd(R(t_))} = ${U(t_)}`],[7,'h4',`${Ki} ${R(t_)}: slope ${Ki}`],[7,'h5',`${R(tm(t0))}: starts at ${t0}`],[7,'h8',`${R(`${t_} + ${t0}`)}: starts at −${t0}`],[7,'h6',`${R(tm(2))} = (${tm(2)}) ${U(tm(2))}`],[7,'h7',`3${R(t_)} − 3${R(tm(2))}: stays at 6 V`],
[8,'k1',`0 s: slope 0 → 2 V/s: ${E3[0]}`],[8,'k2',`2 s: slope 2 → 0: ${E3[1]}`],[8,'k3',`4 s: jump 4 → 2 V: ${E3[2]}`],[8,'k4',`4 s: slope 0 → −1: ${E3[3]}`],[8,'k5',`6 s: slope −1 → 0: ${E3[4]}`],[8,'k6',`5 s: 10 − 6 − 2 − 1 + 0 = 1 V ✓`],
[9,'l1','width × height = 1'],[9,'l2',`${DL(t_)} = 0, except at ${t_} = 0`],[9,'l3',`<span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> ${DL(t_)} <i>dt</i> = 1`],[9,'l8',`${Ki} ${DL(tm(t0))}: strength ${Ki}, at ${t0}`],[9,'l4','(10 mA)(1 ms) = 10 μC'],[9,'l5','(100 mA)(0.1 ms) = 10 μC'],[9,'l6',`${it} = (10 μC) ${DL(t_)}`],[9,'l9',`<span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> ${fn(t_)} ${DL(tm(ai))} <i>dt</i> = ${fn(ai)}`],[9,'l7',`${DL(t_)} = ${dd(U(t_))}`],
[11,'n1',`2${R(t_)} → ${E4[0]}`],[11,'n2',`−2${R(tm(2))} → ${E4[1].replace('− ','−')}`],[11,'n4',`−${R(tm(4))} → −${U(tm(4))}`],[11,'n5',`${R(tm(6))} → ${U(tm(6))}`],[11,'n3',`−2${U(tm(4))} → −2${DL(tm(4))}`],
[13,'s1',`${GEN}`],[13,'s2',`${T_} = ${fr(pi2,w_)},&ensp; ${f_} = ${fr('1',T_)}`],[13,'s3',`sin <i>x</i> = cos(<i>x</i> − 90°)`],[13,'s4','the later peak lags (up to 180°)'],[13,'s5',`${U(t_)}: switches on at 0`],[13,'s6',`${R(t_)} = ${t_} ${U(t_)}: slope 1`],[13,'s7',`${Ki} ${DL(tm(t0))}: strength ${Ki}, at ${t0}`],[13,'s12',`<span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> ${fn(t_)} ${DL(tm(ai))} <i>dt</i> = ${fn(ai)}`],[13,'s8','slope change: a ramp'],[13,'s9','jump: a step'],[13,'s10',`${DL(t_)} <span class="up">∫→</span> ${U(t_)} <span class="up">∫→</span> ${R(t_)}`],[13,'s11',`${i('f')}(${t_}) ${U(t_)}: one-sided`]];

/* ---------- the script: one entry = one spoken sentence, one step, one picture ---------- */
/* pc picture, cv which curve (both change at once); all others move. see graph.js */
const Z={pc:'src',cv:0,hc:0,un:0,ct:1,n:0,s1:0,s2:0,pk:0,tb:0,wl:0,A:5,w:1,ph:0,A2:3,w2:1,p2:0,o2:0,rf:0,ga:0,gt:0,gp:0,c0:0,zz:0,sv:0,am:1,sh:0,pv:0,ar:0,dv:0,bx:0,a:1,im:0,fw:0,bw:0,ck:0,go:0};
const DIS=['pc','cv','hc','un'];
const PARTS=['Start','Circle','Three numbers','Example 1','Lead or lag','Switching','Step','Ramp','Example 3','Impulse','One family','Example 4','Together','Summary'],SIT=[[0,4,'Sine and cosine'],[5,6,'Switches'],[7,8,'Ramps'],[9,11,'Impulses'],[12,13,'Both']],HEAD={1:'Period and frequency',2:'What each number does',3:'Example 1: read the plot',4:'Example 2: lead or lag',6:'The unit step',7:'The unit ramp',8:'Example 3: corner by corner',9:'The unit impulse',11:'Example 4: piece by piece',13:'What we determined'};
const n=(k0,h=0)=>({n:k0,h});
const s=(pt,c0,eq,lit,ln,pic,an,fr0,ex)=>[pt,cap(c0),spell((ex&&ex.v)||say(c0)),eq,lit,ln,pic,an||null,fr0||null,ex||{}];
const sg=(cv,q)=>({pc:'sg',cv,...q}),wv=q=>({pc:'wv',...q}),lin=(d,l)=>[d,l,1];
const S=[
s(0,'A signal is a voltage or a current, written as a function of time.',[p('a','',vt),p('b','',it)],'a b','',{pc:'src',cv:0},{ct:lin(300,5200)},{ct:0},{h:200}),
s(0,'The simplest one is a battery: the same voltage at every time.',[`${vt} = `+p('a','','5 V')],'a','',{pc:'src',cv:1},{ct:lin(200,3600)},{ct:0}),
s(0,'This lecture is about signals that change. They come in two families.',[p('a','','two families')],'a','',{pc:'fam',n:0},null,null,{h:200}),
s(0,'The first family repeats: sine and cosine. You know them from trigonometry. Here they are voltages.',[p('a','','sine'),p('b','','cosine')],'a b','',{pc:'fam',n:1},{n:[300,1800,1]},{n:0}),
s(0,'The second family switches: the step, the ramp and the impulse.',[p('a','',U(t_)),p('b','',R(t_)),p('c','',DL(t_))],'a b c','',{pc:'fam',n:4},{n:[900,3600,1]},null,{h:300}),
s(0,'At the end, we put the two families together.',[p('a','','both')],'a','',{pc:'src',cv:4},{ct:lin(200,3600)},{ct:0},{h:400}),

s(1,'Sine is old. Around the year 500, Aryabhata in India made a table of it, for astronomy.',[p('a','','about 500: a table of sines')],'a','',{pc:'tl',n:1},{n:[500,900]},{n:0},{h:300}),
s(1,'It comes from a circle. Let a point go around a circle of radius 1, at a steady speed.',[p('a','','radius 1')],'a','',{pc:'ci',ct:1.125},{ct:lin(1200,5200)},{ct:0}),
s(1,'How far across the point is: that is the cosine.',[p('a','b','cosine: across')],'a','',{pc:'ci',ct:2.125,s1:1},{ct:lin(600,5600),s1:[0,500]},{ct:0}),
s(1,'How high the point is: that is the sine.',[p('b','b','cosine: across'),p('a','o','sine: up')],'a','',{pc:'ci',ct:2.125,s1:1,s2:1},{ct:lin(600,5600),s2:[0,500]},{ct:0}),
s(1,'They have the same shape. But the sine gets to its peak a quarter turn later.',[p('a','','a quarter turn later')],'a','',{pc:'ci',ct:2.125,s1:1,s2:1,pk:1},{pk:[2000,900]}),
s(1,'A steady speed means that the angle grows with time. It is {w} times {t}, and {w} is in radians per second.',['angle = '+p('a','',W)],'a','b1',{pc:'ci',ct:2.125,s1:1,s2:1,wl:1},{ct:lin(600,6400),wl:[0,500]},{ct:0}),
s(1,'One full turn is 2{pi} radians. The time for one turn is called the period, {T}.',[`${w_}`+p('a','',T_)+` = ${pi2}`],'a','b2',{pc:'ci',ct:2.125,s1:1,s2:1,tb:1},{tb:[3200,900]},null,{h:300}),
s(1,'So the period is 2{pi} over {w}.',[`${T_} = `+p('a','',fr(pi2,w_))],'a','b3',{pc:'ci',ct:2.125,s1:1,s2:1,tb:1},null,null,{h:500}),
s(1,'How many turns in one second? That is the frequency, {f}, in hertz. It is 1 over the period.',[`${f_} = `+p('a','',fr('1',T_))],'a','b4',{pc:'ci',ct:2.125,s1:1,s2:1,tb:1},{ct:lin(300,5600)},{ct:0},{h:400,v:'How many turns in one second? That is the frequency, in hertz. It is 1 over the period.'}),
s(1,'Each turn is 2{pi} radians, so {w} is 2{pi} times the frequency.',[`${w_} = `+p('a','',`${pi2}${f_}`)],'a','b5',{pc:'ci',ct:2.125,s1:1,s2:1,tb:1},null,null,{h:400}),
s(1,'The outlet in your wall has 60 hertz. One turn takes 16.7 milliseconds.',[`${T_} = ${fr('1','60')} = `+p('a','','16.7 ms')],'a','b6',{pc:'ci',ct:2.125,s1:1,s2:1,tb:1},null,null,{h:400}),
s(1,'And its {w} is 2{pi} times 60: 377 radians per second.',[`${w_} = ${pi2}(60) = `+p('a','','377 rad/s')],'a','b7',{pc:'ci',ct:2.125,s1:1,s2:1,tb:1},null,null,{h:700}),

s(2,'Now the voltage of a source. Three numbers describe it completely.',[`${vt} = `+p('a','b',Vm)+' cos('+p('b','',w_)+t_+' + '+p('c','',ph)+')'],'a b c','',wv({A:5})),
s(2,'The first is the amplitude, {Vm}. The voltage goes up to plus {Vm}, and down to minus {Vm}.',[`${vt} = `+p('a','b',Vm)+` cos(${W} + ${ph})`],'a','c1',wv({A:5,ga:1}),{A:[900,2200],ga:[0,500]},{A:2},{v:'The first is the amplitude. The voltidge goes up to plus the amplitude, and down to minus the amplitude.'}),
s(2,'The second is {w}. A bigger {w} makes the period shorter.',[`${vt} = ${Vm} cos(`+p('a','',w_)+`${t_} + ${ph})`],'a','c2',wv({A:5,w:2,gt:1}),{w:[1200,2600],gt:[0,500]},null,{h:400}),
s(2,'The third is the phase, {ph}. It slides the wave along the time axis.',[`${vt} = ${Vm} cos(${W} + `+p('a','',ph)+')'],'a','c3',wv({A:5,rf:1}),{w:[0,1000],rf:[900,600]},null,{v:'The third is the phase. We call it phi. It slides the wave along the time axis.'}),
s(2,'A positive phase slides it to the left. The angle has a head start, so the peak comes earlier.',[`${vt} = ${Vm} cos(${W} `+p('a','','+ 60°')+')'],'a','c4',wv({A:5,rf:1,ph:60,gp:1}),{ph:[900,2200],gp:[2600,600]},null,{h:500}),
s(2,'A negative phase slides it to the right. The peak comes later.',[`${vt} = ${Vm} cos(${W} `+p('a','','− 60°')+')'],'a','c5',wv({A:5,rf:1,ph:-60,gp:1}),{ph:[700,2800]},null,{h:500}),
s(2,'How far does it move? 360 degrees is one full period, so 60 degrees is one sixth of a period. Here that is 2 out of 12 milliseconds.',['60° → '+p('a','',fr('60°','360°')+` ${T_}`)],'a','c6',wv({A:5,rf:1,ph:-60,gp:1}),null,null,{h:700}),
s(2,'Watch the units. {wt} comes out in radians, and {ph} is usually in degrees. Change one of them before you add.',[p('a','','1 radian = 57.3°')],'a','c7',wv({A:5,rf:1,ph:-60,gp:1}),null,null,{h:700}),

s(3,'Example 1. Here is a voltage on a screen. Write its equation.',[`${vt} = `+p('a','b','?')+' cos('+p('b','','?')+t_+' + '+p('c','','?')+')'],'a b c','',wv({A:5,ph:-60}),null,null,{h:500}),
s(3,'The amplitude first. It goes up to 5 volts.',[`${Vm} = `+p('a','','5 V')],'a','d1',wv({A:5,ph:-60,ga:1}),{ga:[1400,700]},null,n(1,300)),
s(3,'Then the period. One peak is at 2 milliseconds, and the next one is at 14. That is 12 milliseconds.',[`${T_} = 14 − 2 = `+p('a','','12 ms')],'a','d2',wv({A:5,ph:-60,gt:1,pk:1}),{pk:[1500,600],gt:[3600,900]},null,n(2,300)),
s(3,'2{pi} over 12 milliseconds is 524 radians per second.',[`${w_} = ${fr(pi2,'0.012 s')} = `+p('a','','524 rad/s')],'a','d3',wv({A:5,ph:-60,gt:1,pk:1}),null,null,n(2,500)),
s(3,'Now the phase. A cosine with no phase has its peak at 0. This one is 2 milliseconds late.',[p('a','','2 ms late')],'a','d4',wv({A:5,ph:-60,rf:1,gp:1,pk:1}),{rf:[1200,700],gp:[4200,700]},null,n(3,300)),
s(3,'2 out of 12, times 360 degrees, is 60 degrees. Late means minus.',[`${ph} = −${fr('2','12')}(360°) = `+p('a','','−60°')],'a','d5',wv({A:5,ph:-60,rf:1,gp:1,pk:1}),null,null,n(3,600)),
s(3,'Put the three numbers in. Engineers write it this way: {w} in radians per second, and the phase in degrees.',[`${vt} = `+p('a','','5 cos(524'+t_+' − 60°) V')],'a','d6',wv({A:5,ph:-60}),null,null,n(4,900)),
s(3,'Check it at 2 milliseconds. 524 times 0.002 is 1.05 radians. Times 57.3, that is 60 degrees.',[`${W} = 524(0.002) = 1.05 rad = `+p('a','','60°')],'a','d7',wv({A:5,ph:-60,pk:1}),{pk:[800,600]},null,n(5,500)),
s(3,'60 minus 60 is 0, and the cosine of 0 is 1. So the voltage is 5 volts: the peak, as in the plot.',[`${b(i('v')+'(2 ms)')} = 5 cos(60° − 60°) = `+p('a','','5 V')],'a','d8',wv({A:5,ph:-60,pk:1,ga:1}),{ga:[2600,700]},null,n(6,600)),

s(4,'You can write the same wave with a sine or with a cosine. We change everything to a cosine, so that we can compare the phases.',[p('a','','always a cosine')],'a','',{pc:'ci',ct:2.125,s1:1,s2:1},{ct:lin(300,6000)},{ct:0}),
s(4,'A sine comes 90 degrees later than a cosine. So take away 90 degrees.',['sin <i>x</i> = '+p('a','','cos(<i>x</i> − 90°)')],'a','e1',{pc:'ci',ct:2.125,s1:1,s2:1,pk:1},{pk:[1200,700]},null,{h:600}),
s(4,'A minus sign in front turns the wave over. That is half a turn: 180 degrees, either way.',['−cos <i>x</i> = '+p('a','','cos(<i>x</i> ± 180°)')],'a','e2',wv({A:5,ph:-180,rf:1}),{ph:[2000,2600]},{ph:0},{h:600}),
s(4,'Example 2. Here are a voltage and a current with the same {w}. Which one is ahead?',[`${vt} = `+p('a','b','4 sin('+W+' + 120°) V'),`${it} = `+p('b','r','3 cos('+W+' − 30°) A')],'a b','e3 e4',wv({A:4,ph:30,A2:3,p2:-30,o2:1}),{o2:[1500,700]},null,{h:800}),
s(4,'The voltage is a sine, so change it first. 120 minus 90 is 30.',[`${vt} = 4 cos(${W} + 120° − 90°) = `+p('a','b','4 cos('+W+' + 30°) V')],'a','e5',wv({A:4,ph:30,A2:3,p2:-30,o2:1}),null,null,n(1,800)),
s(4,'Now compare the two phases: plus 30 degrees and minus 30 degrees. They are 60 degrees apart.',['30° − (−30°) = '+p('a','','60°')],'a','e6',wv({A:4,ph:30,A2:3,p2:-30,o2:1,pk:1}),{pk:[1500,700]},null,n(2,600)),
s(4,'The voltage has the bigger phase, so its peak comes first. The current lags the voltage by 60 degrees.',[p('a','r','the current lags by 60°')],'a','e7',wv({A:4,ph:30,A2:3,p2:-30,o2:1,pk:1,gp:1}),{gp:[1800,800]},null,n(3,600)),
s(4,'If the peak of the current comes first, then the current leads.',[p('a','r','the current leads')],'a','',wv({A:4,ph:30,A2:3,p2:90,o2:1,pk:1,gp:1}),{p2:[700,2600]},null,{h:500}),
s(4,'The peaks repeat, so always compare the two nearest ones. If you get a lead of 300 degrees, call it a lag of 60.',[p('a','','lead of 300° = lag of 60°')],'a','',wv({A:4,ph:30,A2:3,p2:90,o2:1,pk:1,gp:1}),null,null,{h:500}),
s(4,'Compare only waves with the same {w}. With two different ones, the distance between the peaks keeps changing.',[p('a','','same '+w_)],'a','',wv({A:4,ph:30,A2:3,p2:30,w2:1.6,o2:1}),{w2:[1800,2400],p2:[200,1200],gp:[0,300],pk:[0,300]},null,{h:500}),

s(5,'Now the second family. A cosine has no beginning and no end. But in a real circuit, somebody closes a switch.',[p('a','','a switch closes')],'a','',{pc:'sw',sv:1,ct:5,am:5},{sv:[4300,500],ct:lin(600,6400)},{sv:0,ct:-2},{h:300}),
s(5,'Oliver Heaviside, a self-taught engineer, worked on telegraph lines. In the 1890s he found a way to write this in an equation.',[p('a','','1890s: Heaviside')],'a','',{pc:'tl',n:2},{n:[600,900]},{n:1}),
s(5,'He even took the derivative of a jump. Mathematicians asked for a proof that this is allowed, and he had none. But his answers were right.',[p('a','','no proof, right answers')],'a','',{pc:'tl',n:2},null,null,{h:300}),
s(5,'In 1927 Paul Dirac, who had studied engineering, used the impulse, a pulse with no width, in quantum mechanics. He named it delta.',[p('a','','1927: Dirac, '+i('δ'))],'a','',{pc:'tl',n:3},{n:[400,900]}),
s(5,'In the 1940s Laurent Schwartz gave the proof that was missing. It helped to win him the Fields Medal in 1950.',[p('a','','1940s: Schwartz, the proof')],'a','',{pc:'tl',n:4},{n:[400,900]}),
s(5,'They are called singularity functions, or switching functions. The step jumps. The slope of the ramp jumps. The impulse is there for only an instant.',[p('a','','a jump, a corner, an instant')],'a','',{pc:'fam',n:5,s1:1},{s1:[3000,700]},{s1:0},{h:400}),
s(5,'No real switch moves in zero time. But if it is much faster than everything else in the circuit, we can call it a jump.',[p('a','','very fast ≈ a jump')],'a','',{pc:'sl',a:.03},{a:[2200,4200]},{a:1.5},{h:400}),

s(6,'Before time 0, this switch connects the output to ground. The output is 0 volts.',[`${vt} = `+p('a','','0')],'a','',{pc:'sw',sv:0,ct:-.05,am:1},{ct:lin(600,3600)},{ct:-2}),
s(6,'At time 0 the switch moves to a 1 volt battery. The output jumps to 1 volt, and stays there.',[`${vt} = `+p('a','','1 V')],'a','',{pc:'sw',sv:1,ct:5,am:1},{sv:[900,400],ct:lin(1100,4600)}),
s(6,'This is the unit step, {u}. It is 0 before time 0, and 1 after it.',[`${U(t_)} = `+p('a','',pw(`0,&ensp;${t_} &lt; 0`,`1,&ensp;${t_} &gt; 0`))],'a','g1',sg('step',{am:1}),null,null,{h:700}),
s(6,'Scale it, with a size {A} in front. The unit step is only a number, so the size carries the volts. With 5 volts, this is a 5 volt source, switched on at time 0.',[p('a','',Ai)+' '+U(t_),'(5 V) '+U(t_)],'a','g2',sg('scale',{am:5}),{am:[6200,1400]},{am:1},{h:400}),
s(6,'If the size is 0, nothing happens. If it is negative, the step goes down. Here it is minus 3 volts.',[p('a','',Ai+' &lt; 0'),'(−3 V) '+U(t_)],'a','g7',sg('scale',{am:-3}),{am:[1500,4200]},null,{h:500}),
s(6,'Shift it, by a time {t0}. {ud} is delayed: it switches on at {t0}. Here {t0} is 2 seconds.',[`${i('u')}(${t_} `+p('a','','− '+t0)+')',`${i('u')}(${t_} − 2)`],'a','g3',sg('step',{am:1,sh:2}),{sh:[2600,1800]},null,{h:500}),
s(6,'The part inside the parentheses is the argument. When it is positive, the step is on. When it is negative, the step is off. At zero, it goes from 0 to 1.',[p('a','','positive: on'),p('b','','negative: off'),p('c','','zero: 0 to 1')],'a b c','g8',sg('step',{am:1,sh:2,pv:1}),{pv:[2500,800]},null,{h:700}),
s(6,'{ua} is advanced: it switches on early, at minus {t0}. Here that is minus 1 second.',[`${i('u')}(${t_} `+p('a','','+ '+t0)+')',`${i('u')}(${t_} + 1)`],'a','g4',sg('step',{am:1,sh:-1,pv:1}),{sh:[700,2200]},null,{h:500}),
s(6,'To switch something off, subtract a step. This is a 5 volt source, on at 1 second and off at 4.',[`${vt} = 5${U(tm(1))} `+p('a','','− 5'+U(tm(4)))],'a','g5',sg('pulse',{n:2}),{n:[400,5200,1]},{n:0},{h:300}),
s(6,'The result is a pulse. In digital electronics, a pulse like this can stand for a 1.',[`${vt} = `+p('a','','5['+U(tm(1))+' − '+U(tm(4))+']')],'a','g5',sg('pulse',{n:2}),null,null,{h:300}),
s(6,'If you multiply any signal by {u}, it is 0 before time 0. That is a one-sided function. Circuits use them, because we look at what happens after a switch closes.',[`${i('f')}(${t_}) `+p('a','',U(t_))],'a','g6',sg('one',{n:1}),{n:[2600,1500]},{n:0},{h:500}),

s(7,'Now add up the area under the unit step, from the left. After 1 second the area is 1. After 2 seconds it is 2.',['area = '+p('a','',t_)],'a','',{pc:'ra',ct:4,ar:1},{ct:lin(1000,7600)},{ct:-1},{h:300}),
s(7,'This is the unit ramp, {r}. It is the integral of the unit step. Inside the integral we write {tau}, because {t} is already the end point.',[`${R(t_)} = `+p('a','',`${INT} ${U(tau)} <i>d</i>${tau}`)],'a','h1',{pc:'ra',ct:4,ar:1},null,null,{h:800}),
s(7,'It is 0 before time 0, and after that it is {t}. So write {t} times {u}.',[`${R(t_)} = `+p('a','',`${t_} ${U(t_)}`)],'a','h2',{pc:'ra',ct:4,ar:1},null,null,{h:600}),
s(7,'Go backward: the slope of the ramp is the step.',[`${dd(R(t_))} = `+p('a','',U(t_))],'a','h3',{pc:'ra',ct:4,dv:1},{dv:[900,700],ar:[0,500]},null,{h:600}),
s(7,'Scale it. {K} times {r} has the slope {K}. Above 1 it is steeper, and below 1 it is flatter.',[p('a','',Ki)+' '+R(t_)],'a','h4',sg('fan',{n:3}),{n:[2000,5000,1]},{n:0},{h:500}),
s(7,'Here {K} is 3 volts per second: it rises 3 volts every second.',[p('a','','(3 V/s)')+' '+R(t_)],'a','h4',sg('ramp',{am:3,dv:1}),{dv:[1500,700]},null,{h:400}),
s(7,'Shift it. {rd} is delayed: it starts at {t0}. Here it starts to rise at 2 seconds.',[`${i('r')}(${t_} `+p('a','','− '+t0)+')',`3${i('r')}(${t_} − 2)`],'a','h5',sg('ramp',{am:3,sh:2,dv:1}),{sh:[2600,1800]},null,{h:400}),
s(7,'{ra} is advanced. Here it starts at minus 1 second, and at time 0 it is already at 3 volts.',[`${i('r')}(${t_} `+p('a','','+ '+t0)+')',`3${i('r')}(${t_} + 1)`],'a','h8',sg('ramp',{am:3,sh:-1,dv:1}),{sh:[900,2600]},null,{h:500}),
s(7,'When you write a shifted ramp out, change {t} in both places.',[`${R(tm(2))} = (`+p('a','',tm(2))+`) ${i('u')}(`+p('b','',tm(2))+')'],'a b','h6',sg('ramp',{am:3,sh:2,dv:1}),null,null,{h:900}),
s(7,'A ramp never stops by itself. To stop this one at 2 seconds, subtract the same ramp, starting there. The two slopes cancel, and the voltage stays at 6 volts.',[`3${R(t_)} `+p('a','','− 3'+R(tm(2)))],'a','h7',sg('stop',{n:1}),{n:[3000,2400]},{n:0},{h:500}),

s(8,'Example 3. Write this voltage with steps and ramps.',[`${vt} = `+p('a','b','?')],'a','',{pc:'bd'},null,null,{h:700}),
s(8,'Go from left to right. At each corner, ask two questions: does the slope change, and does the value jump?',[p('a','','slope change: a ramp'),p('b','','jump: a step')],'a b','',{pc:'bd',bx:1},{bx:[1200,2400]},null,{h:500}),
s(8,'At time 0 the slope goes from 0 to 2. Start a ramp of size 2.',[`${vt} = `+p('a','',E3[0])],'a','k1',{pc:'bd',n:1,bx:1,hc:1},{n:[2400,1400]}),
s(8,'At 2 seconds the slope goes from 2 to 0. The change is minus 2, so subtract a ramp of size 2.',[`${vt} = ${E3[0]} `+p('a','',E3[1])],'a','k2',{pc:'bd',n:2,bx:1,hc:2},{n:[3000,1800]}),
s(8,'At 4 seconds two things happen. First, the value jumps from 4 down to 2: a step of minus 2.',[`${vt} = ${E3.slice(0,2).join(' ')} `+p('a','',E3[2])],'a','k3',{pc:'bd',n:3,bx:1,hc:3},{n:[3200,1600]}),
s(8,'Second, the slope goes from 0 to minus 1: a ramp of size minus 1.',[`${vt} = ${E3.slice(0,3).join(' ')} `+p('a','',E3[3])],'a','k4',{pc:'bd',n:4,bx:1,hc:3},{n:[2200,1600]}),
s(8,'At 6 seconds the slope goes from minus 1 back to 0. The change is plus 1: add a ramp.',[`${vt} = ${E3.slice(0,4).join(' ')} `+p('a','',E3[4])],'a','k5',{pc:'bd',n:5,bx:1,hc:4},{n:[2800,1600]},null,{h:300}),
s(8,'Check it at 5 seconds. The first ramp has reached 10. The second takes away 6, the step takes away 2, and the next ramp takes away 1. That leaves 1 volt, as in the plot.',['2(5) − 2(3) − 2 − 1(1) + 0 = '+p('a','','1 V')],'a','k6',{pc:'bd',n:5,ck:1},{ck:[700,700]},null,{h:500}),

s(9,'The last one is the impulse. Start with a pulse that is 1 second wide and 1 high. Its area is 1.',['(1)(1) = '+p('a','','1')],'a','l1',{pc:'im',a:1}),
s(9,'Make it narrower and taller: half as wide and twice as high, and so on. Its area is always 1.',['(0.1)(10) = '+p('a','','1')],'a','l1',{pc:'im',a:.1},{a:[900,5200]},null,{h:300}),
s(9,'In the limit it is infinitely high and has no width, but we keep the area. This is the unit impulse, {d}: 0 everywhere, except at time 0.',[`${DL(t_)} = 0,&ensp;${t_} ≠ 0`,`<span><span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> ${DL(t_)} <i>dt</i> = `+p('a','','1')+'</span>'],'a','l2 l3',{pc:'im',a:.02,im:1},{a:[300,2400],im:[2400,700]},null,{h:500}),
s(9,'Every pulse on the way had an area of 1, so we give the impulse an area of 1 too. No ordinary function can do that. It is an ideal model of a very tall, very short pulse.',[p('a','','the area stays 1')],'a','l3',{pc:'im',a:.02,im:1},null,null,{h:500}),
s(9,'We draw an arrow. The number beside it is the area, not the height.',[p('a','','(1) = the area')],'a','l3',{pc:'im',a:.02,im:1,pk:1},{pk:[1700,500]},null,{h:400}),
s(9,'Scale it and shift it. {K} times {dt} comes at {t0}, and its area is {K}. We call {K} the strength. Here it is 3, at 2 seconds.',[p('a','',Ki)+' '+DL(tm(t0)),`3${DL(tm(2))}`],'a','l8',{pc:'ks',am:3,sh:2},{sh:[2400,1700],am:[5200,1200]},{sh:0,am:1},{h:500}),
s(9,'Here is one in a circuit. Move 10 microcoulombs through a wire in 1 millisecond. That takes 10 milliamperes.',[`${r(i('i'))} = ${fr('10 μC','1 ms')} = `+p('a','r','10 mA')],'a','l4',{pc:'im',un:1,cv:1,a:1}),
s(9,'In a tenth of the time, it takes ten times the current. The area is the charge, and it is the same.',[`${r(i('i'))} = ${fr('10 μC','0.1 ms')} = `+p('a','r','100 mA')],'a','l5',{pc:'im',un:1,cv:1,a:.1},{a:[700,3200]},null,{h:400}),
s(9,'All at once, it is an impulse of current. Its strength is the charge, 10 microcoulombs. The delta is per second, and coulombs per second are amperes.',[`${it} = `+p('a','','(10 μC) '+DL(t_))],'a','l6',{pc:'im',un:1,cv:1,a:.02,im:1,pk:1},{a:[300,1600],im:[1500,600],pk:[2300,500]},null,{h:600}),
s(9,'Now multiply a signal {ft} by an impulse at time {a}. The impulse is 0 at every other time, so what is left is an impulse with the strength {fa}.',[`${fn(t_)} ${DL(tm(ai))} = `+p('a','',fn(ai))+` ${DL(tm(ai))}`],'a','',{pc:'sf',n:2},{n:[3600,3600]},{n:0},{h:700}),
s(9,'Its area is {fa}, so the integral is {fa}. This is the sifting property: the impulse picks out one value of the signal.',[`<span><span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> ${fn(t_)} ${DL(tm(ai))} <i>dt</i> = `+p('a','',fn(ai))+'</span>'],'a','l9',{pc:'sf',n:2},null,null,{h:900}),
s(9,'For example, take {t} squared, and an impulse at 2 seconds. The integral is 2 squared: 4.',[`<span><span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> ${t_}² ${DL(tm(2))} <i>dt</i> = 2² = `+p('a','','4')+'</span>'],'a','l9',{pc:'sf',n:2,s1:1},{s1:[900,700]},null,{h:800}),
s(9,'Where does an impulse come from? Look at a step that takes a short time to rise. It rises by 1, so its slope is a pulse with an area of 1.',['width × height = '+p('a','','1')],'a','',{pc:'sl',a:1,pk:1,dv:1},{pk:[3200,600],dv:[4600,800]},null,{h:500}),
s(9,'Make the rise faster and faster. It becomes a jump: that is the unit step. And its slope becomes the unit impulse.',[`${DL(t_)} = `+p('a','',dd(U(t_)))],'a','l7',{pc:'sl',a:.02,dv:1,im:1},{a:[700,3600],im:[4000,700],pk:[200,500]},null,{h:800}),

s(10,'So the three are one family. Integrate the impulse, and you get the step. Integrate the step, and you get the ramp.',[DL(t_)+' → '+p('a','',U(t_))+' → '+p('b','',R(t_))],'a b','',{pc:'ch',fw:2},{fw:[1700,4800,1]},{fw:0},{h:500}),
s(10,'Why does the impulse give a step? Add up its area from the left. It is 0 before time 0, and 1 after it.',[`${INT} ${DL(tau)} <i>d</i>${tau} = `+p('a','',U(t_))],'a','',{pc:'ch',fw:2},null,null,{h:700}),
s(10,'You can go on. Integrate the ramp, and you get one half {t} squared, times {u}.',[R(t_)+' → '+p('a','',`½${t_}² ${U(t_)}`)],'a','',{pc:'ch',fw:2,pv:1},{pv:[1800,700]},null,{h:500}),
s(10,'Derivatives go the other way: from the ramp to the step, and from the step to the impulse.',[p('a','',DL(t_))+' ← '+p('b','',U(t_))+' ← '+R(t_)],'a b','',{pc:'ch',bw:2},{bw:[1500,4200,1],fw:[0,400],pv:[0,400]},{},{h:600}),

s(11,'Example 4. What is the slope of the voltage from Example 3?',[`${dd(b(i('v')))} = `+p('a','','?')],'a','',{pc:'dv',ct:-1},null,null,{h:600}),
s(11,'Go piece by piece. Every ramp turns into a step of the same size.',[R(t_)+' → '+p('a','',U(t_))],'a','n1 n2 n4 n5',{pc:'dv',ct:-1},null,null,{h:1000}),
s(11,'The step of minus 2 turns into an impulse of minus 2.',[U(t_)+' → '+p('a','',DL(t_))],'a','n3',{pc:'dv',ct:-1},null,null,{h:900}),
s(11,'Here is the slope. It is 2 for the first 2 seconds, and then 0. At 4 seconds the impulse points down, because the voltage jumped down. Then the slope is minus 1, and 0 after 6 seconds.',[`${dd(b(i('v')))} = `+p('a','',E4.join(' '))],'a','',{pc:'dv',ct:8},{ct:lin(1200,12000)},null,{h:700}),

s(12,'Now put the two families together. Take a cosine with a period of 12 milliseconds. Multiply it by the unit step, and the wave starts at time 0.',[`${vt} = 5 cos(${W}) `+p('a','',U(t_))],'a','',{pc:'mx',cv:0,ct:34},{ct:lin(4200,5200)},{ct:-6},{h:300}),
s(12,'Multiply it by a pulse, and it starts and stops. This is a burst. A radio transmitter sends bursts like this to a remote-control car.',[`${vt} = 5 cos(${W}) `+p('a','',`[${U(t_)} − ${U(tm('24 ms'))}]`)],'a','',{pc:'mx',cv:1,ct:34},{ct:lin(700,4200)},{ct:-6},{h:300}),
s(12,'Now be careful. Delay only the step, and the cosine does not move. You only see less of it.',[`${vt} = 5 cos(${W}) `+p('a','',U(tm('4 ms')))],'a','',{pc:'mx',cv:2,ct:34},{ct:lin(900,4800)},{ct:-6},{h:500}),
s(12,'To delay the whole signal, write {t4} in both places.',[`${vt} = 5 cos(${w_}(`+p('a','',tm('4 ms'))+`)) ${i('u')}(`+p('b','',tm('4 ms'))+')'],'a b','',{pc:'mx',cv:3,ct:34},{ct:lin(900,4800)},{ct:-6},{h:700}),

s(13,'A sinusoid has three numbers: the amplitude, {w} and the phase.',[GEN],'','s1 s2',{pc:'su',n:1},{n:[200,800]},{n:0},{h:400}),
s(13,'Write every sinusoid as a cosine. Then compare the two nearest peaks. The later one lags.',['sin <i>x</i> = '+p('a','','cos(<i>x</i> − 90°)')],'a','s3 s4',{pc:'su',n:1},null,null,{h:400}),
s(13,'The step switches. The ramp rises. The impulse has a strength and no width, and under an integral it picks out one value of a signal.',[p('a','',U(t_)),p('b','',R(t_)),p('c','',DL(t_))],'a b c','s5 s6 s7 s12',{pc:'su',n:4},{n:[300,3600,1]},null,{h:400}),
s(13,'Any one-sided signal made of straight lines and jumps is a sum of ramps and steps.',[p('a','','slope change: a ramp'),p('b','','jump: a step')],'a b','s8 s9',{pc:'su',n:5},{n:[400,900]},null,{h:400}),
s(13,'Integrate to go from the impulse to the step to the ramp. Take the derivative to go back.',[DL(t_)+' → '+U(t_)+' → '+R(t_)],'','s10',{pc:'su',n:5},null,null,{h:400}),
s(13,'Multiply by {u}, and the signal starts at time 0.',[`${i('f')}(${t_}) `+p('a','',U(t_))],'a','s11',{pc:'su',n:6},{n:[400,900]},null,{h:500}),
s(13,'Next come phasors. They hold the amplitude and the phase of a sinusoid in one number.',[p('a','','next: phasors')],'a','',{pc:'su',n:6},null,null,{h:300})
];
/* ---------- the picture, drawn from numbers ---------- */
/* changed from the page: ot, the orange for text in the drawings (light #c94700, 4.79:1 on white, in place of #e05a00, 3.73:1; dark as the page) */
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#e05a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',ye:'#ffd400',on:'#fff',tile:'#101418',box:'#eef1f5',soft:'#5a6572',gt:'#007c3a'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6c98ff',or:'#ff8c1a',ot:'#ff8c1a',red:'#ff5a5a',vio:'#d08cff',gr:'#3cc87d',ye:'#ffd400',on:'#0c1016',tile:'#f4f6f8',box:'#1a212b',soft:'#aab4c0',gt:'#3cc87d'}};
/* changed from the page: soft, the page's soft grey (its --soft), for a dimmed panel heading; gt, the green of the check mark on the grey history card (light #007c3a, 4.70:1 on #eef1f5, in place of #00803c, 4.46:1; dark as the page) */
const cl=t=>Math.max(0,Math.min(1,t)),L=(a,b0,t)=>a+(b0-a)*t,mn=v0=>(v0<0?'−':'')+Math.abs(v0),nf=(v0,d=2)=>{const r0=Math.round(v0*10**d)/10**d;return (r0<0?'−':'')+Math.abs(r0)};
/* complex numbers as [re, im] */
const cm=(a,b0)=>[a[0]*b0[0]-a[1]*b0[1],a[0]*b0[1]+a[1]*b0[0]],ca=(a,b0)=>[a[0]+b0[0],a[1]+b0[1]],cs=(a,b0)=>[a[0]-b0[0],a[1]-b0[1]],cd=(a,b0)=>{const m=b0[0]**2+b0[1]**2;return[(a[0]*b0[0]+a[1]*b0[1])/m,(a[1]*b0[0]-a[0]*b0[1])/m]};
const cf=(c0,d=2)=>{const R=Math.round(c0[0]*10**d)/10**d,I=Math.round(c0[1]*10**d)/10**d,m=Math.abs(I),t=m===1?'j':'j'+m;return I===0?mn(R):R===0?(I<0?'−':'')+t:mn(R)+(I<0?' − ':' + ')+t};
/* drawing tools for one picture of size W by H */
/* changed from the page: TW, the width of a label as drawn (canvas measureText in the label's font), so that the patch under a haloed label sits at its centre (C32b estimated it from the number of letters) */
const TWC=document.createElement('canvas').getContext('2d'),TW=(s0,Z0,m)=>{TWC.font=(m?'italic ':'')+'700 '+Z0.toFixed(1)+'px '+(m?'\'STIX Two Text\',\'Liberation Serif\',\'Times New Roman\',serif':'Inter,\'Segoe UI\',Arial,sans-serif');return TWC.measureText(String(s0).replace(/<[^>]*>/g,'').replace(/&ensp;/g,'\u2002').replace(/&lt;/g,'<').replace(/&gt;/g,'>')).width};
const kit=(W,H,th,fs)=>{const c=PAL[th],n=v0=>v0.toFixed(1),op=k0=>`opacity="${cl(k0).toFixed(3)}"`,Q={c,n,fs,
 /* changed from the page: under a haloed label, a small patch of the background colour inside the label's halo (hidden by the halo and the label), so lecture_check, which measures text against shapes but not against text halos, sees the background the halo paints there; the halo copy carries aria-hidden, so a screen reader reads each label once; orange text is drawn in ot */
 hp:(X0,Y0,s0,Z0,an,m)=>{const w0=TW(s0,Z0,m),cx=an==='middle'?X0:an==='end'?X0-w0/2:X0+w0/2,pw=Math.min(w0*.4,Z0*.4),ph=Z0*.3;return `<rect x="${n(cx-pw/2)}" y="${n(Y0-Z0*.36-ph/2)}" width="${n(pw)}" height="${n(ph)}" fill="${c.bg}" aria-hidden="true"/>`},
 tx:(X0,Y0,s0,{z=1,f=c.ink,an='middle',op:o0=1,halo=0,m=0}={})=>{if(o0<=.01)return'';const Z0=fs*z,t=`x="${n(X0)}" y="${n(Y0)}" font-family="${m?"STIX Two Text,Liberation Serif,Times New Roman,serif":'Inter,Segoe UI,Arial,sans-serif'}" ${m?'font-style="italic"':''} font-size="${n(Z0)}" font-weight="700" text-anchor="${an}"`;return `<g ${op(o0)}>${halo?Q.hp(X0,Y0,s0,Z0,an,m)+`<text ${t} stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}" aria-hidden="true">${s0}</text>`:''}<text ${t} fill="${f===c.or?c.ot:f}">${s0}</text></g>`},
 ln:(x1,y1,x2,y2,f,w0,o0=1,d='')=>o0>.01?`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${w0}" stroke-linecap="${d?'butt':'round'}" ${d?`stroke-dasharray="${d}"`:''} ${op(o0)}/>`:'',
 rc:(X0,Y0,w0,h0,f,o0=1,st='none',sw=0,rx=0)=>o0>.01&&w0>0&&h0>0?`<rect x="${n(X0)}" y="${n(Y0)}" width="${n(w0)}" height="${n(h0)}" rx="${rx}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${op(o0)}/>`:'',
 dt:(X0,Y0,r0,f,o0=1,st='none',sw=4)=>o0>.01?`<circle cx="${n(X0)}" cy="${n(Y0)}" r="${n(r0)}" fill="${f}" stroke="${st}" stroke-width="${sw}" ${op(o0)}/>`:'',
 pa:(d,f,o0=1,st='none',sw=0)=>o0>.01?`<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" ${op(o0)}/>`:'',
 /* an arrow with a solid head */
 ar:(x1,y1,x2,y2,f,w0,o0=1)=>{const l0=Math.hypot(x2-x1,y2-y1);if(l0<2||o0<=.01)return'';const q0=Math.min(l0*.55,w0*3.1),ux=(x2-x1)/l0,uy=(y2-y1)/l0,bx=x2-ux*q0,by=y2-uy*q0,h0=w0*1.55;return Q.ln(x1,y1,bx,by,f,w0,o0)+Q.pa(`M${n(x2)} ${n(y2)}L${n(bx-uy*h0)} ${n(by+ux*h0)}L${n(bx+uy*h0)} ${n(by-ux*h0)}Z`,f,o0)},
 br:(X0,Y0,w0,h0,o0=1)=>{const t=Math.min(12,w0*.16);return Q.pa(`M${n(X0+t)} ${n(Y0)}H${n(X0)}V${n(Y0+h0)}H${n(X0+t)}M${n(X0+w0-t)} ${n(Y0)}H${n(X0+w0)}V${n(Y0+h0)}H${n(X0+w0-t)}`,'none',o0,c.ink,4.5)},
 w:s0=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${s0}</svg>`};return Q};

const TAU=2*Math.PI,RD=Math.PI/180;
/* a name with a subscript */
const sbs=(Q,X0,Y0,B0,S0,o0={})=>{const z=(o0.z||1)*Q.fs;return Q.tx(X0,Y0,`${B0}<tspan dy="${(z*.24).toFixed(1)}" font-size="${(z*.68).toFixed(1)}">${S0}</tspan>`,o0)};
/* axes: e.t0 to e.t1, e.y0 to e.y1, grid steps sx and sy; names of both axes. gives back X, Y, the grid and the axis lines */
const axes=(Q,B0,e,o0=1)=>{const r9=axes0(Q,B0,e,o0);(Q.late=Q.late||[]).push(r9.T);return r9};
const axes0=(Q,B0,e,o0=1)=>{const {c,fs,ln,tx,ar}=Q,tk=e.tk||.9,x0=B0.x+(e.pl??(e.yl0?fs*.6:fs*2.3)),x1=B0.x+B0.w-fs*1.2,y0=B0.y+(e.pt??fs*1.9),y1=B0.y+B0.h-(e.pb??fs*1.5),X=t=>x0+(x1-x0)*(t-e.t0)/(e.t1-e.t0),Y=v0=>y1-(y1-y0)*(v0-e.y0)/(e.y1-e.y0);let G='',A='',T='';
 for(let t=Math.ceil(e.t0/e.sx-1e-9)*e.sx;t<=e.t1+1e-9;t+=e.sx)G+=ln(X(t),y0,X(t),y1,c.grid,1.5,o0);for(let v0=Math.ceil(e.y0/e.sy-1e-9)*e.sy;v0<=e.y1+1e-9;v0+=e.sy)G+=ln(x0,Y(v0),x1,Y(v0),c.grid,1.5,o0);
 const yz=Y(Math.max(e.y0,0)),xz=X(Math.max(e.t0,0));A+=ar(x0-fs*.2,yz,x1+fs*.9,yz,c.ink,4,o0)+ar(xz,y1+fs*.2,xz,y0-fs*.9,c.ink,4,o0);
 const lx=e.lx||e.sx,ly=e.ly||e.sy;if(!e.nt)for(let t=Math.ceil(e.t0/lx-1e-9)*lx;t<=e.t1+1e-9;t+=lx){if(Math.abs(t)<1e-9){if(e.y0>=0||e.z0)T+=tx(X(t)-(e.y0<0?fs*.55:0),yz+fs*1.15,'0',{z:tk,halo:1,op:o0*(e.to??1),an:e.y0<0?'end':'middle'});continue}T+=tx(X(t),yz+fs*1.15,mn(+t.toFixed(3)),{z:tk,halo:1,op:o0*(e.to??1)})}
 if(!e.nv)for(let v0=Math.ceil(e.y0/ly-1e-9)*ly;v0<=e.y1+1e-9;v0+=ly){if(Math.abs(v0)<1e-9)continue;const ov=o0*(e.vo??1);T+=tx(xz-fs*.55,Y(v0)+fs*.35,mn(+v0.toFixed(3)),{z:tk,an:'end',halo:1,op:ov})}
 if(e.xl)T+=tx(x1+fs*.9,-e.y0>(e.y1-e.y0)*.2?y1+fs*1.25:yz-fs*.75,e.xl,{an:'end',z:.95,halo:1,op:o0*(e.to??1)});
 return{X,Y,G,A,T,x0,x1,y0,y1,xz,yz}};
/* a curve from a list of points, clipped to the plot; u0 = draw only up to this time */
const pts=(f,t0,t1,N=260)=>[...Array(N+1).keys()].map(k0=>{const t=t0+(t1-t0)*k0/N;return[t,f(t)]});
let CID=0;
const crv=(Q,a,P,f,w0,u0=1e9,o0=1,ds='')=>{if(o0<=.01)return'';const m=[];for(let j0=0;j0<P.length;j0++){if(P[j0][0]>u0+1e-9){const q0=P[j0-1],q1=P[j0];if(q0&&q1[0]>q0[0])m.push([u0,q0[1]+(q1[1]-q0[1])*(u0-q0[0])/(q1[0]-q0[0])]);break}m.push(P[j0])}if(m.length<2)return'';const id='k'+(CID=(CID+1)%9999);return `<clipPath id="${id}"><rect x="${Q.n(a.x0-4)}" y="${Q.n(a.y0-Q.fs*.4)}" width="${Q.n(a.x1-a.x0+8)}" height="${Q.n(a.y1-a.y0+Q.fs*.8)}"/></clipPath><path clip-path="url(#${id})" d="${m.map(([t,v0],k0)=>(k0?'L':'M')+Q.n(a.X(t))+' '+Q.n(a.Y(v0))).join('')}" fill="none" stroke="${f}" stroke-width="${w0}" stroke-linejoin="round" stroke-linecap="${ds?'butt':'round'}" ${ds?`stroke-dasharray="${ds}"`:''} opacity="${cl(o0).toFixed(3)}"/>`};
/* an area between a curve and zero */
const fill=(Q,a,P,f,o0=1)=>o0<=.01||P.length<2?'':Q.pa('M'+Q.n(a.X(P[0][0]))+' '+Q.n(a.Y(0))+P.map(([t,v0])=>`L${Q.n(a.X(t))} ${Q.n(a.Y(v0))}`).join('')+`L${Q.n(a.X(P[P.length-1][0]))} ${Q.n(a.Y(0))}Z`,f,o0);
const upto=(P,u0)=>{const m=[];for(let j0=0;j0<P.length;j0++){if(P[j0][0]>u0){const q0=P[j0-1],q1=P[j0];if(q0)m.push([u0,q0[1]+(q1[1]-q0[1])*(u0-q0[0])/(q1[0]-q0[0])]);break}m.push(P[j0])}return m};
/* sums of pieces: [kind, size, time]. kinds u, r, d (an impulse) */
const SU=(L0,t)=>L0.reduce((q,[k0,a,t0])=>q+(k0==='u'?(t>=t0?a:0):k0==='r'?a*Math.max(0,t-t0):0),0);
const sumP=(L0,t0,t1)=>{const c0=[...new Set(L0.map(q=>q[2]))].filter(t=>t>t0&&t<t1).sort((a,b0)=>a-b0),q=[[t0,SU(L0,t0)]];for(const t of c0){q.push([t,SU(L0,t-1e-7)]);q.push([t,SU(L0,t)])}q.push([t1,SU(L0,t1)]);return q};
/* a double-headed measure with small end bars */
const mea=(Q,x1,y1,x2,y2,f,o0=1,w0=5)=>{if(o0<=.01||Math.hypot(x2-x1,y2-y1)<4)return'';const l0=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/l0,uy=(y2-y1)/l0,h0=Q.fs*.55,e=(x,y)=>Q.ln(x-uy*h0,y+ux*h0,x+uy*h0,y-ux*h0,f,4,o0),mx0=(x1+x2)/2,my=(y1+y2)/2;return e(x1,y1)+e(x2,y2)+Q.ar(mx0,my,x1,y1,f,w0,o0)+Q.ar(mx0,my,x2,y2,f,w0,o0)};
/* an impulse: an arrow, and its area beside it */
const imp=(Q,a,t,top,f,o0,lb,lo=1,w0=9)=>{if(o0<=.01)return'';const y2=a.Y(top);return Q.ar(a.X(t),a.Y(0),a.X(t),a.Y(top*o0),f,w0,cl(o0*3))+(lb?Q.tx(a.X(t)+Q.fs*.9,top>0?y2+Q.fs*1.2:y2-Q.fs*.2,lb,{an:'start',f,z:1.35,halo:1,op:lo*o0}):'')};

/* ---------- small pictures of the signals ---------- */
const mini=(Q,B0,k0,o0=1,o9={})=>{if(o0<=.01)return'';const {c}=Q,e={cos:{t0:-1,t1:2.1,y0:-1.3,y1:1.3},sin:{t0:-1,t1:2.1,y0:-1.3,y1:1.3},u:{t0:-1.2,t1:3,y0:-.35,y1:1.5},r:{t0:-1.2,t1:3,y0:-.6,y1:2.6},d:{t0:-1.2,t1:3,y0:-.35,y1:1.5},mix:{t0:-.6,t1:5.4,y0:-.4,y1:2.6},one:{t0:-.9,t1:2.2,y0:-1.3,y1:1.3}}[k0],a=axes(Q,B0,{...e,sx:99,sy:99,nt:1,nv:1,pl:Q.fs*.4,pt:Q.fs*1.1,pb:Q.fs*.5},o0),f=o9.f||c.blue,w0=o9.w||6;let P;
 if(k0==='cos')P=pts(t=>Math.cos(TAU*t),e.t0,e.t1,120);if(k0==='sin')P=pts(t=>Math.sin(TAU*t),e.t0,e.t1,120);if(k0==='u')P=[[e.t0,0],[0,0],[0,1],[e.t1,1]];if(k0==='r')P=[[e.t0,0],[0,0],[2.5,2.5]];if(k0==='mix')P=sumP([['r',2,0],['r',-2,1],['u',-1,2],['r',-.5,2.9],['r',.5,4.9]],e.t0,e.t1);if(k0==='one')P=[[e.t0,0],[0,0],...pts(t=>Math.cos(TAU*t),0,e.t1,110)];if(k0==='d')P=[[e.t0,0],[e.t1,0]];
 return a.A+crv(Q,a,P,f,w0,1e9,o0)+(k0==='d'?imp(Q,a,0,1.25,f,o0,'(1)'):'')};
/* ---------- the pictures ---------- */
const row=(W,H,n0,sm,cols)=>{const C=sm?(cols||2):n0,R0=Math.ceil(n0/C),g0=14,w0=(W-g0*(C-1))/C,h0=(H-g0*(R0-1))/R0;return[...Array(n0).keys()].map(k0=>({x:(k0%C)*(w0+g0),y:Math.floor(k0/C)*(h0+g0),w:w0,h:h0}))};
const CV={any:t=>2.6*Math.sin(1.1*t)+1.5*Math.sin(2.3*t+1)+.9*Math.sin(3.7*t)};
const PIC={
/* a source and its plot over time */
src(Q,W,H,q,sm){const {c,fs,tx,ln,n}=Q,k=Math.round(q.cv),w0=sm?W*.27:W*.24,e={t0:0,t1:10,y0:-6,y1:6,sx:1,sy:2,ly:4,lx:2,xl:sm?'t, s':'time t, seconds'},a=axes(Q,{x:w0,y:0,w:W-w0,h:H},e);let O='';
 const burst=t=>t>3&&t<7?5*Math.cos(TAU*(t-3)):0,f=k===1?()=>5:k===4?burst:CV.any,ct=q.ct*10,N=k===4?600:260,P=pts(f,0,10,N),v0=f(Math.min(9.99,ct));
 const R0=Math.min(w0*.24,H*.11),cx=w0*(sm?.4:.36),cy=H*.5,tp=H*.2,bt=H*.8,ex=w0*(sm?.86:.9);
 O+=ln(cx,cy-R0,cx,tp,c.ink,5)+ln(cx,tp,ex,tp,c.ink,5)+ln(cx,cy+R0,cx,bt,c.ink,5)+ln(cx,bt,ex,bt,c.ink,5)+Q.dt(ex,tp,7,c.bg,1,c.ink,5)+Q.dt(ex,bt,7,c.bg,1,c.ink,5)+Q.dt(cx,cy,R0,c.bg,1,c.ink,6)+tx(cx,cy-R0*.18,'+',{z:1.5})+tx(cx,cy+R0*.72,'−',{z:1.5});
 O+=tx(ex,tp-fs*.9,'+',{z:1.4,f:c.blue})+tx(ex,bt+fs*1.7,'−',{z:1.4,f:c.blue})+tx(sm?w0*.5:ex,sm?bt+fs*4:cy+fs*.1,nf(v0,1).replace(/^(−?\d+)$/,'$1.0')+' V',{z:sm?1.2:1.5,f:c.blue,halo:1,an:'middle'});
 O+=a.G+a.A+crv(Q,a,P,c.blue,7,ct);if(ct>.02)O+=Q.dt(a.X(Math.min(10,ct)),a.Y(v0),10,c.blue,1,c.bg,3);O+=tx(a.x0+fs*1.1,a.y0-fs*.5,'v(t), volts',{an:'start',f:c.blue,z:1.1,halo:1});return O},
/* the two families. n shows them one after the other; s1 marks the jumps */
fam(Q,W,H,q,sm){const {c,fs,tx,rc}=Q,h0=(H-10)/2;let O='';/* changed from the page: a dimmed heading is drawn at full strength in the soft grey (at the page's 0.16 opacity it gave 1.41:1); its panel stays dimmed */
 const box=(y,f,t,o0)=>rc(0,y,W,h0,c.box,o0,'none',0,12)+tx(fs*.9,y+fs*1.5,t,{an:'start',z:1.25,...(o0<.999?{f:c.soft,op:1}:{f,op:o0})});const m1=Math.max(.16,cl(q.n)),m2=Math.max(.16,cl(q.n-1));
 O+=box(0,c.ink,'1. They repeat',q.n<.01?.999:m1)+box(h0+10,c.ink,'2. They switch',q.n<.01?.999:m2);const r1=row(W-fs*2,h0-fs*2.6,2,0),r2=row(W-fs*2,h0-fs*2.6,3,0),K1=['cos','sin'],N1=['cosine','sine'],K2=['u','r','d'],N2=['step','ramp','impulse'];
 r1.forEach((b0,k0)=>{const B0={x:b0.x+fs,y:b0.y+fs*2,w:b0.w,h:b0.h};O+=mini(Q,B0,K1[k0],cl(q.n),{f:k0?c.or:c.blue})+tx(B0.x+B0.w-fs*.3,B0.y+fs*.3,N1[k0],{an:'end',z:1.15,f:k0?c.or:c.blue,op:cl(q.n),halo:1})});
 r2.forEach((b0,k0)=>{const o1=cl(q.n-1-k0),B0={x:b0.x+fs,y:b0.y+h0+10+fs*2,w:b0.w,h:b0.h};O+=mini(Q,B0,K2[k0],o1)+tx(B0.x+B0.w-fs*.3,B0.y+B0.h*(k0===1?.72:k0?.5:.55),N2[k0],{an:'end',z:1.15,f:c.blue,op:o1,halo:1});
  if(q.s1>.01){const X=B0.x+fs*.4+(B0.w-fs*1.6)*1.2/4.2,Y=B0.y+B0.h-fs*.5-(B0.h-fs*1.6)*(k0===1?.6/3.2:.35/1.85);O+=Q.dt(X,Y,fs*.8,'none',q.s1,c.red,5)+tx(X+fs*1.2,Y+fs*1.7>H-4?Y-fs*.6:Y+fs*1.6,k0===1?'the slope jumps':'',{an:'start',z:.95,f:c.red,op:q.s1,halo:1})}});return O},
/* history */
tl(Q,W,H,q,sm){const {c,fs,tx,rc,ln,dt}=Q,E=[['about 500','Aryabhata','a table of sines','sin'],['1890s','Oliver Heaviside','the step: switch it on','u'],['1927','Paul Dirac','the impulse gets its name, δ','d'],['1940s','Laurent Schwartz','the proof','']];let O='';const nw=Math.max(0,Math.ceil(q.n-.01)-1);
 if(sm){const h0=H/4;O+=ln(fs,h0*.3,fs,H-h0*.5,c.ink,5);E.forEach(([y,nm,t],k0)=>{const o0=cl(q.n-k0);O+=dt(fs,h0*(k0+.42),9,k0===nw?c.ye:c.blue,o0,c.ink,4)+tx(fs*2.6,h0*(k0+.38),y+', '+nm,{an:'start',z:1.25,f:c.blue,op:o0})+tx(fs*2.6,h0*(k0+.38)+fs*1.6,t,{an:'start',z:1.1,op:o0})});return O}
 const w0=(W-36)/4,yl=H*.2;O+=Q.ar(0,yl,W-4,yl,c.ink,6);E.forEach(([y,nm,t,ic],k0)=>{const o0=cl(q.n-k0),x=k0*(w0+12),on=k0===nw;if(o0<=.01)return;O+=dt(x+w0/2,yl,12,on?c.ye:c.blue,o0,c.ink,5)+tx(x+w0/2,yl-fs*1.6,y,{z:1.7,f:c.blue,op:o0});const y0=yl+fs*2,h1=H-y0-6;O+=rc(x+3,y0,w0-6,h1,c.box,o0,on?c.ye:'none',on?6:0,12)+ln(x+w0/2,yl+14,x+w0/2,y0,c.ink,4,o0)+tx(x+w0/2,y0+fs*2,nm,{z:Math.min(1.3,w0/(fs*10.6)),op:o0})+tx(x+w0/2,y0+fs*3.7,t,{z:Math.min(1,w0/(fs*15.6)),op:o0});const B0={x:x+w0*.1,y:y0+fs*4.6,w:w0*.82,h:h1-fs*5.6};if(ic)O+=mini(Q,B0,ic,o0,{f:k0?c.blue:c.or});else O+=tx(x+w0/2,y0+h1*.62,'✓',{z:4.6,f:c.gt,op:o0})+tx(x+w0/2,y0+h1*.62+fs*2.6,'Fields Medal, 1950',{z:.95,op:o0})});return O},
/* the circle, and the two waves that it draws */
ci(Q,W,H,q,sm){const {c,fs,tx,ln,dt,n}=Q,hc=sm?H*.48:H,wc=sm?W:Math.min(W*.4,H*1.02),R0=Math.min(wc,hc)*.37,x0=wc/2,y0=hc/2+(sm?0:fs*.4),th=TAU*q.ct,px=x0+R0*Math.cos(th),py=y0-R0*Math.sin(th);let O='';
 O+=Q.ar(x0-R0*1.18,y0,x0+R0*1.24,y0,c.ink,4)+Q.ar(x0,y0+R0*1.18,x0,y0-R0*1.24,c.ink,4)+`<circle cx="${n(x0)}" cy="${n(y0)}" r="${n(R0)}" fill="none" stroke="${c.ink}" stroke-width="5"/>`;
 /* the angle so far in this turn */
 const fr0=q.ct-Math.floor(q.ct+1e-9),a1=TAU*(q.ct>0&&fr0<1e-6?0:fr0),ra=R0*.27;if(a1>.02)O+=Q.pa(`M${n(x0+ra)} ${n(y0)}`+[...Array(33).keys()].map(k0=>`L${n(x0+ra*Math.cos(a1*k0/32))} ${n(y0-ra*Math.sin(a1*k0/32))}`).join(''),'none',1,c.vio,6);
 O+=ln(px,y0,px,py,c.or,q.s2>.01?8:0,q.s2)+ln(x0,y0,px,y0,c.blue,9,q.s1)+ln(x0,y0,px,py,c.ink,6)+dt(px,py,12,c.ye,1,c.ink,4);
 O+=tx(x0+ra*1.35+fs*.4,y0-fs*.7,q.wl>.5?'ωt':'',{an:'start',z:1.5,f:c.vio,halo:1});O+=tx(x0+R0*1.1,y0+fs*1.3,'1',{z:1.1,halo:1});
 const bx=sm?{x:0,y:hc+4,w:W,h:H-hc-4}:{x:wc+8,y:0,w:W-wc-8,h:H},a=axes(Q,bx,{t0:0,t1:2.3,y0:-1.35,y1:1.35,sx:.25,sy:.5,ly:1,nt:1,xl:''});O+=a.G;
 if(q.tb>.01){for(const t of[0,1])O+=ln(a.X(t),a.Y(1),a.X(t),a.Y(1.35)-fs*.2,c.vio,4,q.tb,'8 6');O+=mea(Q,a.X(0),a.Y(1.22),a.X(1),a.Y(1.22),c.vio,q.tb,6)+tx(a.X(.5),a.Y(1.22)-fs*.7,'one period, T',{z:1.15,f:c.vio,halo:1,op:q.tb})}
 O+=a.A;for(const [t,l0]of[[.5,'½ turn'],[1,'1 turn'],[1.5,''],[2,'2 turns']])if(l0&&!(sm&&t===.5))Q.late.push(tx(a.X(t),a.Y(0)+fs*1.25,l0,{z:.95,halo:1}));O+=tx(a.x1+fs*.9,a.y1+fs*1.1,'time',{an:'end',z:.95,halo:1});
 const fc=t=>Math.cos(TAU*t),fs0=t=>Math.sin(TAU*t);O+=crv(Q,a,pts(fc,0,2.25),c.blue,7,q.ct,q.s1)+crv(Q,a,pts(fs0,0,2.25),c.or,7,q.ct,q.s2);O+=dt(a.X(q.ct),a.Y(fc(q.ct)),9,c.blue,q.s1,c.bg,3)+dt(a.X(q.ct),a.Y(fs0(q.ct)),9,c.or,q.s2,c.bg,3);
 if(q.pk>.01){O+=dt(a.X(1),a.Y(1),11,c.ye,q.pk,c.ink,4)+dt(a.X(1.25),a.Y(1),11,c.ye,q.pk,c.ink,4)+Q.ar(a.X(1),a.Y(1.2),a.X(1.25),a.Y(1.2),c.vio,7,q.pk)+tx(a.X(1.3),a.Y(1.2)+fs*.3,sm?'¼ turn':'¼ turn, 90°',{an:'start',z:1.15,f:c.vio,halo:1,op:q.pk})}
 O+=tx(a.x0+fs*1.2,a.y1+fs*1.1,'cosine: across',{an:'start',z:1.15,f:c.blue,op:q.s1,halo:1})+tx(a.x0+(sm?fs*11:fs*11),a.y1+fs*1.1,'sine: up',{an:'start',z:1.15,f:c.or,op:q.s2,halo:1});return O},
/* one or two sinusoids on axes in milliseconds. one period is 12 ms */
wv(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,a=axes(Q,{x:0,y:0,w:W,h:H},{t0:-6,t1:18,y0:-6.6,y1:6.6,sx:2,sy:2,ly:2,lx:2,xl:sm?'t, ms':'time t, milliseconds',pt:fs*2});let O=a.G;const w0=q.w/12,f1=t=>q.A*Math.cos(TAU*w0*t+q.ph*RD),f2=t=>q.A2*Math.cos(TAU*q.w2/12*t+q.p2*RD),f0=t=>q.A*Math.cos(TAU*w0*t),pk1=-q.ph/360/w0,pk2=-q.p2/360*12/q.w2;
 if(q.ga>.01)for(const s0 of[1,-1])O+=ln(a.x0,a.Y(s0*q.A),a.x1,a.Y(s0*q.A),c.or,4,q.ga,'12 8');
 O+=a.A+crv(Q,a,pts(f0,-6,18),c.vio,5,1e9,q.rf,'11 8')+crv(Q,a,pts(f2,-6,18),c.red,7,1e9,q.o2)+crv(Q,a,pts(f1,-6,18),c.blue,8);
 if(q.ga>.01){const x=a.X(pk1+12/q.w*(pk1<1?1:0));O+=mea(Q,x,a.Y(0),x,a.Y(q.A),c.or,q.ga,6)+tx(x+fs*.9,a.Y(q.A*.5)+fs*.4,'V<tspan dy="5" font-size="70%">m</tspan>'+(q.ph?'<tspan dy="-5"> = 5 V</tspan>':''),{an:'start',z:1.5,f:c.or,halo:1,op:q.ga})+(q.ph?'':tx(a.x1,a.Y(q.A)-fs*.5,'+V<tspan dy="4" font-size="70%">m</tspan>',{an:'end',z:1.2,f:c.or,halo:1,op:q.ga})+tx(a.x1,a.Y(-q.A)+fs*1.3,'−V<tspan dy="4" font-size="70%">m</tspan>',{an:'end',z:1.2,f:c.or,halo:1,op:q.ga}))}
 if(q.gt>.01){const t1=pk1+(q.w>1.05?0:0),t2=t1+1/w0,y=a.Y(5.95);for(const t of[t1,t2])O+=ln(a.X(t),a.Y(q.A),a.X(t),y-fs*.4,c.or,4,q.gt,'8 6');O+=mea(Q,a.X(t1),y,a.X(t2),y,c.or,q.gt,6)+tx(a.X((t1+t2)/2),y+fs*1.55,q.ph?'T = 12 ms':'T',{z:1.35,f:c.or,halo:1,op:q.gt})}
 if(q.pk>.01){for(const t of q.gt>.3&&q.o2<.5?[pk1,pk1+12]:[pk1+(q.rf>.5?0:0)])O+=dt(a.X(t),a.Y(q.A),11,c.ye,q.pk,c.ink,4)+(q.o2>.5?'':tx(a.X(t)+fs*.9,a.Y(q.A)+fs*1.5,nf(t,0)+' ms',{an:'start',z:1.1,halo:1,op:q.pk}));if(q.o2>.5)O+=dt(a.X(pk2),a.Y(q.A2),11,c.ye,q.pk*q.o2,c.ink,4)}
 if(q.gp>.01){const two=q.o2>.5,d0=two?pk2-pk1:pk1,y=a.Y(5.9),x1=a.X(two?pk1:0),x2=a.X(two?pk2:pk1);if(Math.abs(d0)>.15){O+=ln(x1,a.Y(q.A),x1,y-fs*.3,c.or,4,q.gp,'8 6')+ln(x2,a.Y(two?q.A2:q.A),x2,y-fs*.3,c.or,4,q.gp,'8 6')+Q.ar(x1,y,x2,y,c.or,8,q.gp);const dg=Math.round(Math.abs(two?q.ph-q.p2:q.ph)),tt=nf(Math.abs(d0),1)+' ms'+(two||q.pk<.5?' = '+dg+'°':'');O+=tx(d0>0?x2+fs*.8:Math.max(x1,a.X(0))+fs*1.2,y+fs*.1,tt+(two?(d0>0?', later':', earlier'):d0>0?' later':' earlier'),{an:'start',z:1.15,f:c.or,halo:1,op:q.gp})}}
 if(q.c0>.01)O+=dt(a.X(0),a.Y(2.5),12,c.ye,q.c0,c.ink,4)+tx(a.X(0)-fs*1.1,a.Y(2.5)-fs*.3,'2.5 V',{an:'end',z:1.3,f:c.or,halo:1,op:q.c0});
 const two=q.o2;O+=tx(a.x0+fs*.2,a.y0-fs*.75,'v(t), volts',{an:'start',z:1.1,f:c.blue,halo:1})+tx(a.x0+fs*8.2,a.y0-fs*.75,'i(t), amperes',{an:'start',z:1.1,f:c.red,halo:1,op:two})+tx(a.x0+fs*(two>.5?16:8.2),a.y0-fs*.75,sm?'- - phase 0':'- - -  the same wave with phase 0',{an:'start',z:1.05,f:c.vio,halo:1,op:q.rf});return O},
/* a switch between ground and a battery, and the output */
sw(Q,W,H,q,sm){const {c,fs,tx,ln,dt,n}=Q,wc=sm?W:W*.43,hc=sm?H*.48:H,S0=Math.min(wc/440,hc/330),ox=(wc-430*S0)/2+6*S0,oy=(hc-300*S0)/2-10*S0,x=v0=>ox+v0*S0,y=v0=>oy+v0*S0,V=Math.round(q.am);let O='';const w=(p0)=>Q.pa(p0.map((v0,k0)=>(k0?'L':'M')+n(x(v0[0]))+' '+n(y(v0[1]))).join(''),'none',1,c.ink,5);
 /* battery on the left, up to contact 1; ground wire to contact 0 */
 O+=w([[50,170],[50,60],[170,60]])+w([[50,188],[50,290],[370,290]])+ln(x(22),y(170),x(78),y(170),c.ink,6)+ln(x(34),y(188),x(66),y(188),c.ink,10)+tx(x(92),y(160),'+',{z:1.2,an:'start'})+tx(x(92),y(212),V+' V',{z:1.5,an:'start'});
 O+=w([[170,290],[170,150]])+w([[262,105],[370,105]]);const g0=(X,Y)=>ln(x(X-22),y(Y),x(X+22),y(Y),c.ink,5)+ln(x(X-13),y(Y+9),x(X+13),y(Y+9),c.ink,5)+ln(x(X-5),y(Y+18),x(X+5),y(Y+18),c.ink,5);O+=w([[270,290],[270,304]])+g0(270,304);
 const u=cl(q.sv),ex=174,ey=150-90*u,bu=16*Math.sin(Math.PI*u);O+=ln(x(262),y(105),x(ex+bu),y(ey),c.or,9)+dt(x(170),y(60),7*S0+2,c.bg,1,c.ink,5)+dt(x(170),y(150),7*S0+2,c.bg,1,c.ink,5)+dt(x(262),y(105),8*S0+2,c.or,1);
 O+=dt(x(376),y(105),6*S0+2,c.bg,1,c.ink,5)+dt(x(376),y(290),6*S0+2,c.bg,1,c.ink,5)+tx(x(376),y(145),'+',{z:1.3,f:c.blue})+tx(x(376),y(275),'−',{z:1.3,f:c.blue})+tx(x(376),y(212),q.sv>.5?V+' V':'0 V',{z:1.7,f:c.blue,halo:1})+tx(x(218),y(38),'switch, moves at t = 0',{z:1,f:c.or});
 const bx=sm?{x:0,y:hc+6,w:W,h:H-hc-6}:{x:wc+14,y:0,w:W-wc-14,h:H},tp=V===1?1.5:6.5,a=axes(Q,bx,{t0:-2,t1:5,y0:V===1?-.25:-1,y1:tp,sx:1,sy:V===1?.5:1,ly:V===1?1:5,xl:'t, s',z0:1});O+=a.G+a.A+crv(Q,a,[[-2,0],[0,0],[0,V],[5,V]],c.blue,8,q.ct);const yv=q.ct>=0?V:0;if(q.ct>-1.95)O+=dt(a.X(Math.min(5,q.ct)),a.Y(yv),10,c.blue,1,c.bg,3);O+=tx(a.X(.25),a.y0-fs*.6,'v(t), volts',{an:'start',z:1.1,f:c.blue,halo:1});return O},
/* steps and ramps on one plot: cv says which. am size, sh shift, n how many pieces */
sg(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,k=q.cv,big=k==='stop'||k==='ramp'||k==='fan',fan=k==='fan',one=k==='one',pu=k==='pulse',e={t0:one?-3:-2,t1:one?7:6,y0:one?-6:pu?-6:k==='scale'?-4:-1,y1:one?6:pu?6:big?10:6,sx:1,sy:big?2:1,ly:big?2:one||pu?5:1,xl:'t, seconds',z0:0},a=axes(Q,{x:0,y:0,w:W,h:H},e);let O=a.G;
 if(k==='scale'){const l0=nf(q.am,1)+' V';O+=a.A+crv(Q,a,[[-2,0],[0,0],[0,q.am],[6,q.am]],c.blue,9);if(Math.abs(q.am)>.15)O+=mea(Q,a.X(2.5),a.Y(0),a.X(2.5),a.Y(q.am),c.or,1,6);O+=tx(a.X(2.5)+fs*.9,a.Y(q.am/2)+fs*(Math.abs(q.am)<1?-1.2:.4),'A = '+l0,{an:'start',z:1.5,f:c.or,halo:1})}
 if(fan){const F=[[3,c.vio,0],[2,c.vio,0],[1,c.blue,1],[.5,c.gr,2],[.25,c.gr,2]];O+=a.A;for(const [K0,f0,j0]of F)O+=crv(Q,a,[[0,0],[10,10*K0]],f0,K0===1?10:7,j0===1?1e9:6,j0===1?1:cl(j0?q.n-1:q.n));O+=crv(Q,a,[[-2,0],[0,0]],c.blue,10)+tx(a.X(sm?2.2:2.5),a.Y(9.2),'K &gt; 1',{an:'end',z:1.3,f:c.vio,halo:1,op:cl(q.n)})+tx(a.X(5.9),a.Y(6.6),'K = 1',{an:'end',z:1.3,f:c.blue,halo:1})+tx(a.X(5.9),a.Y(3.7),'K &lt; 1',{an:'end',z:1.3,f:c.gr,halo:1,op:cl(q.n-1)})}
 if(k==='step'){if(q.pv>.01&&q.sh>.9)for(const [j0,l0]of['negative:','off'].entries())O+=tx(a.X(q.sh/2),a.Y(3.6)+fs*1.5*j0,l0,{z:sm?1:1.25,op:q.pv*cl(q.sh*2-1.8)});if(q.pv>.01)O+=fill(Q,a,[[q.sh,5.9],[6,5.9]],c.ye,q.pv*.38)+tx(a.X((q.sh+6)/2),a.Y(5.2)+fs*.4,`positive: on`,{z:1.25,op:q.pv});O+=a.A+crv(Q,a,[[-2,0],[q.sh,0],[q.sh,q.am],[6,q.am]],c.blue,9);if(Math.abs(q.sh)>.05)O+=Q.ar(a.X(0),a.Y(q.am+.75),a.X(q.sh),a.Y(q.am+.75),c.or,8)+tx(a.X(Math.max(0,q.sh))+fs*.8,a.Y(q.am+.75)+fs*.35,nf(Math.abs(q.sh),1)+' s '+(q.sh>0?'later':'earlier'),{an:'start',z:1.15,f:c.or,halo:1});if(q.am>1.05&&Math.abs(q.sh)<.05)O+=mea(Q,a.X(3),a.Y(0),a.X(3),a.Y(q.am),c.or,cl(q.am-1),6)+tx(a.X(3)+fs*.9,a.Y(q.am/2)+fs*.4,nf(q.am,1)+' V',{an:'start',z:1.5,f:c.or,halo:1,op:cl(q.am-1)})}
 if(pu){const u=cl(q.n*1),m=cl(q.n-1);O+=a.A+crv(Q,a,[[-2,0],[1,0],[1,5],[6,5]],c.or,6,1e9,u*(1-m*.0),'14 9')+crv(Q,a,[[-2,0],[4,0],[4,-5],[6,-5]],c.vio,6,1e9,m,'14 9')+tx(a.X(4.15),a.Y(5)-fs*.6,'5u(t − 1)',{an:'start',z:1.25,f:c.or,halo:1,op:u})+tx(a.X(3.85),a.Y(-5)+fs*.4,'−5u(t − 4)',{an:'end',z:1.25,f:c.vio,halo:1,op:m});O+=crv(Q,a,[[-2,0],[1,0],[1,5],[4,5],[4,5*(1-m)],[6,5*(1-m)]],c.blue,9,1e9,u)+tx(a.X(2.5),a.Y(2.4),'the sum',{z:1.25,f:c.blue,halo:1,op:m})}
 if(one){const u=cl(q.n),f=t=>3+2*Math.cos(1.7*t+.5);O+=fill(Q,a,[[-3,5.9],[0,5.9]],c.ye,.3*u)+fill(Q,a,[[-3,-5.9],[0,-5.9]],c.ye,.3*u)+a.A+crv(Q,a,pts(f,-3,0,90),c.vio,5,1e9,1,'11 8')+crv(Q,a,[...pts(t=>f(t)*(1-u),-3,0,90),...pts(f,0,7,210)],c.blue,9)+tx(a.X(-1.5),a.Y(-3)+fs*.3,sm?'u(t) = 0':'here u(t) = 0',{z:1.15,op:u})+tx(a.X(3.5),a.Y(-3)+fs*.3,sm?'u(t) = 1':'here u(t) = 1',{z:1.15,op:u})}
 if(k==='ramp'){O+=a.A+crv(Q,a,[[-2,0],[q.sh,0],[q.sh+10,10*q.am]],c.blue,9);if(q.dv>.01){const x1=q.sh+1,y1=q.am;O+=ln(a.X(x1),a.Y(y1),a.X(x1+1),a.Y(y1),c.or,6,q.dv)+ln(a.X(x1+1),a.Y(y1),a.X(x1+1),a.Y(2*y1),c.or,6,q.dv)+tx(a.X(x1+.5),a.Y(y1)+fs*1.4,'1 s',{z:1.2,f:c.or,halo:1,op:q.dv})+tx(a.X(x1+1)+fs*.7,a.Y(1.5*y1)+fs*.4,nf(q.am,1)+' V',{an:'start',z:1.35,f:c.or,halo:1,op:q.dv})}if(Math.abs(q.sh)>.05)O+=Q.ar(a.X(0),a.Y(7.4),a.X(q.sh),a.Y(7.4),c.or,8)+tx(q.sh<0?a.X(-1.9):a.X(q.sh)+fs*.8,a.Y(q.sh<0?8.75:7.4)+fs*.35,nf(Math.abs(q.sh),1)+(q.sh<0?' s earlier':' s later'),{an:'start',z:1.15,f:c.or,halo:1})}
 if(k==='stop'){const u=cl(q.n);O+=a.A+crv(Q,a,[[-2,0],[0,0],[4,12]],c.or,6,1e9,1,'14 9')+tx(a.X(2.75),a.Y(9)+fs*.4,'3r(t)',{an:'end',z:1.3,f:c.or,halo:1})+crv(Q,a,[[-2,0],[0,0],[2,6],[6,6+12*(1-u)]],c.blue,9)+tx(a.X(4.2),a.Y(6)-fs*.8,'3r(t) − 3r(t − 2)',{z:1.25,f:c.blue,halo:1,op:cl(u*4-3)})}
 O+=tx(a.X(0)+fs*1,a.y0-fs*.6,'volts',{an:'start',z:1.1,f:c.blue,halo:1});return O},
/* the area under the step draws the ramp */
ra(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,h1=H*.42,a=axes(Q,{x:0,y:0,w:W,h:h1},{t0:-1.5,t1:4.6,y0:-.2,y1:1.5,sx:.5,sy:.5,ly:1,lx:1,xl:'t, s',z0:1}),d=axes(Q,{x:0,y:h1+4,w:W,h:H-h1-4},{t0:-1.5,t1:4.6,y0:-.3,y1:4.5,sx:.5,sy:.5,ly:1,lx:1,xl:'t, s',z0:1}),ct=q.ct,v0=Math.max(0,ct);let O=a.G+d.G;
 if(ct>0)O+=fill(Q,a,[[0,1],[ct,1]],c.ye,.85*q.ar);O+=a.A+d.A+crv(Q,a,[[-1.5,0],[0,0],[0,1],[4.6,1]],c.blue,7)+crv(Q,d,[[-1.5,0],[0,0],[4.5,4.5]],c.or,8,ct);
 if(ct>.35)O+=tx(a.X(ct/2),a.Y(.5)+fs*.4,'area = '+nf(v0,1),{z:1.3,op:q.ar,f:'#101418'});
 if(q.ar>.01&&ct>-1.4)O+=ln(a.X(ct),a.Y(0),a.X(ct),a.Y(1),c.ink,4,q.ar*(ct>0?1:0))+dt(d.X(ct),d.Y(v0),10,c.or,1,c.bg,3)+(ct>.2?tx(d.X(ct)-fs*.9,d.Y(v0)-fs*.3,nf(v0,1),{an:'end',z:1.3,f:c.or,halo:1,op:q.ar}):'');
 if(q.dv>.01){const o0=q.dv;O+=ln(d.X(2),d.Y(2),d.X(3),d.Y(2),c.ink,6,o0)+ln(d.X(3),d.Y(2),d.X(3),d.Y(3),c.ink,6,o0)+tx(d.X(2.5),d.Y(2)+fs*1.3,'1',{z:1.25,halo:1,op:o0})+tx(d.X(3)+fs*.6,d.Y(2.5)+fs*.4,'1',{an:'start',z:1.25,halo:1,op:o0})+tx(d.X(-1.4),d.Y(1)+fs*.3,'slope 0',{an:'start',z:1.2,halo:1,op:o0})+tx(d.X(1.25),d.Y(3.4),'slope 1',{an:'middle',z:1.2,halo:1,op:o0})}
 O+=tx(a.X(0)+fs,a.y0-fs*.6,'u(t)',{an:'start',z:1.25,f:c.blue,halo:1})+tx(d.X(0)+fs,d.y0-fs*.6,'r(t)',{an:'start',z:1.25,f:c.or,halo:1});return O},
/* Example 3: the sum bends into the target, one piece at a time */
bd(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,a=axes(Q,{x:0,y:0,w:W,h:H},{t0:-1,t1:8,y0:-.6,y1:5.4,sx:1,sy:1,xl:'t, seconds',z0:1}),k0=Math.floor(q.n+1e-6),part=EX3.slice(0,Math.min(5,k0+1)).map((z,j0)=>[z[0],z[1]*(j0<k0?1:cl(q.n-k0)),z[2]]);let O=a.G+a.A;
 const C3=[[0,0],[2,4],[4,3],[6,0]];if(q.hc>0)O+=Q.dt(a.X(C3[q.hc-1][0]),a.Y(C3[q.hc-1][1]),q.hc===3?fs*2.9:fs*1.5,c.ye,.8);
 O+=crv(Q,a,sumP(EX3,-1,8),c.ink,q.n>.01&&q.n<4.99?5:9,1e9,1,q.n>.01&&q.n<4.99?'12 8':'');if(q.n>.01)O+=crv(Q,a,sumP(part,-1,8),c.blue,9);else O+=crv(Q,a,sumP(EX3,-1,8),c.blue,9);
 if(q.bx>.01){const o1=j0=>cl(q.bx*4-j0);for(const [j0,t,y,l0,an]of[[0,.9,2.5,'slope 2','end'],[1,3.25,4.65,'slope 0','middle'],[2,5.3,1.3,'slope −1','start'],[3,7,.45,'slope 0','middle']])O+=tx(a.X(t),a.Y(y),l0,{an,z:1.2,f:c.or,halo:1,op:o1(j0)});O+=Q.ar(a.X(4)+fs*1.4,a.Y(4),a.X(4)+fs*1.4,a.Y(2.1),c.or,7,o1(3))+tx(a.X(4)+fs*2.2,a.Y(3.3),'jump −2',{an:'start',z:1.2,f:c.or,halo:1,op:o1(3)})}
 if(q.ck>.01)O+=ln(a.X(5),a.Y(0),a.X(5),a.Y(1),c.or,5,q.ck,'8 6')+dt(a.X(5),a.Y(1),12,c.ye,q.ck,c.ink,4)+tx(a.X(5)+fs*1.1,a.Y(1)-fs*.5,'1 V',{an:'start',z:1.4,f:c.or,halo:1,op:q.ck});
 O+=tx(a.X(0)+fs,a.y0-fs*.5,'v(t), volts',{an:'start',z:1.1,f:c.blue,halo:1});return O},
/* a pulse with a fixed area. a is its width */
im(Q,W,H,q,sm){const {c,fs,tx,ln}=Q,I=q.un>.5,K=I?10:1,f=I?c.red:c.blue,a=axes(Q,{x:0,y:0,w:W,h:H},{t0:-1,t1:2,y0:-.5*K,y1:11.5*K,sx:.5,sy:K,ly:2*K,lx:1,xl:I?'t, milliseconds':'t, seconds',z0:1,vo:1-q.im,pl:fs*.6});let O=a.G+a.A;const h0=Math.min(K/q.a,11.4*K),o0=1-q.im;
 O+=Q.pa(`M${Q.n(a.X(0))} ${Q.n(a.Y(0))}V${Q.n(a.Y(h0))}H${Q.n(a.X(q.a))}V${Q.n(a.Y(0))}Z`,c.ye,o0)+crv(Q,a,[[-1,0],[0,0],[0,h0],[q.a,h0],[q.a,0],[2,0]],f,8,1e9,o0);O+=crv(Q,a,[[-1,0],[2,0]],f,8,1e9,q.im);
 const ok=o0*cl((q.a-.04)*30);if(ok>.01){const x=Math.min(a.X(q.a)+fs*1.2,W-fs*12.5),ym=Math.min(a.Y(h0)+fs*2,a.Y(0)-fs*7);O+=tx(x,ym,'width '+(I?nf(q.a,2)+' ms':nf(q.a,2)),{an:'start',z:1.35,halo:1,op:ok})+tx(x,ym+fs*1.9,'height '+nf(K/q.a,I?0:1)+(I?' mA':''),{an:'start',z:1.35,halo:1,op:ok})+tx(x,ym+fs*4.1,'area = '+(I?'10 μC':'1'),{an:'start',z:1.7,f:c.ink,halo:1,op:ok})}
 O+=imp(Q,a,0,8.6*K,f,q.im,I?'(10 μC)':'(1)',q.pk,11);if(q.im>.5&&!I)O+=tx(a.X(0)+fs*3.4,a.Y(4.5),'δ(t)',{an:'start',z:2.2,f,halo:1,op:q.im});if(q.pk>.01&&!I)O+=tx(a.X(0)+fs*4.4,a.Y(8.6)+fs*1.2,'this number is the area',{an:'start',z:1.15,f:c.ink,halo:1,op:q.pk*q.im});
 O+=tx(a.X(0)+fs,a.y0-fs*.6,I?'i(t), milliamperes':'height',{an:'start',z:1.1,f:I?c.red:c.ink,halo:1});return O},
/* an impulse that is shifted and scaled. am is its strength */
ks(Q,W,H,q,sm){const {c,fs,tx}=Q,a=axes(Q,{x:0,y:0,w:W,h:H},{t0:-1,t1:4,y0:-.5,y1:6,sx:1,sy:1,lx:1,nv:1,xl:'t, seconds',z0:1,pl:fs*.6});let O=a.G+a.A+crv(Q,a,[[-1,0],[4,0]],c.blue,8)+imp(Q,a,q.sh,4.4,c.blue,1,'('+nf(q.am,0)+')',1,11);if(q.sh>.05)O+=Q.ar(a.X(0),a.Y(5.4),a.X(q.sh),a.Y(5.4),c.or,8)+tx(a.X(q.sh)+fs*.8,a.Y(5.4)+fs*.35,nf(q.sh,1)+' s later',{an:'start',z:1.15,f:c.or,halo:1});if(q.am>1.05)O+=tx(a.X(q.sh)+fs*(sm?1.2:4.2),a.Y(4.4)+fs*(sm?3:1.2),'the strength',{an:'start',z:1.2,halo:1,op:cl(q.am-1)});return O},
/* a signal times an impulse. n: 1 marks the value at a, 2 leaves only the product; s1 puts numbers in */
sf(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,a=axes(Q,{x:0,y:0,w:W,h:H},{t0:-1,t1:3.4,y0:-.8,y1:10,sx:1,sy:2,ly:2,lx:1,xl:'t',z0:1,to:q.s1,vo:q.s1}),f=t=>t*t,m=cl(q.n-1),d0=cl(q.n),num=q.s1>.5;let O=a.G+a.A+crv(Q,a,pts(f,-1,3.4),c.vio,7,1e9,1-m*.0,m>.5?'12 9':'')+crv(Q,a,[[-1,0],[3.4,0]],c.blue,6);
 O+=ln(a.X(2),a.Y(4),a.X(0),a.Y(4),c.or,5,d0,'8 6')+imp(Q,a,2,7.4,c.blue,1,'');O+=tx(a.X(2)-fs*.8,a.Y(7.4)+fs*1.1,m<.5?'(1)':num?'(4)':'(f(a))',{an:'end',f:c.blue,z:1.4,halo:1});O+=dt(a.X(2),a.Y(4),12,c.ye,d0,c.ink,4)+tx(a.X(0)-fs*.8,a.Y(4)+fs*(num?1.9:.4),num?'':'f(a)',{an:'end',z:1.3,f:c.or,halo:1,op:d0})+tx(a.X(1),a.Y(4)-fs*.7,num?'f(2) = 4':'',{z:1.3,f:c.or,halo:1,op:d0});
 if(!num)Q.late.push(tx(a.X(2),a.Y(0)+fs*1.3,'a',{z:1.5,halo:1}));O+=tx(a.X(sm?2.85:2.9)+fs*(sm?0:.6),a.Y(sm?9.5:8)+fs*(sm?0:1.4),num?'f(t) = t²':'f(t)',{an:sm?'end':'start',z:1.3,f:c.vio,halo:1});return O},
/* a step that takes the time a to rise, and its slope */
sl(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,solo=q.dv<.01&&q.pk<.01,h1=solo||q.dv<.01?H*L1(1,.44,cl(q.dv*3)):H*.44,B1={x:0,y:0,w:W,h:H*L1(1,.44,cl(q.dv*3))},a=axes(Q,B1,{t0:-1,t1:3,y0:-.2,y1:1.5,sx:.5,sy:.5,ly:1,lx:1,xl:'t, s',z0:1});let O=a.G+a.A+crv(Q,a,[[-1,0],[0,0],[q.a,1],[3,1]],c.blue,8)+tx(a.X(0)+fs,a.y0-fs*.6,q.dv>.5?'a step that needs time to rise':'volts',{an:'start',z:1.1,f:c.blue,halo:1});
 if(q.pk>.01)O+=mea(Q,a.X(0),a.Y(1.25),a.X(q.a),a.Y(1.25),c.or,q.pk,5)+tx(a.X(q.a)+fs*.8,a.Y(1.25)+fs*.35,'rise time '+nf(q.a,1)+' s',{an:'start',z:1.2,f:c.or,halo:1,op:q.pk});
 if(q.dv<.01&&q.pk<.01)O+=tx(a.X(q.a)+fs*1.2,a.Y(.45),q.a>.06?'it needs '+nf(q.a,1)+' s':'as good as a jump',{an:'start',z:1.5,f:c.or,halo:1});
 if(q.dv>.01){const d=axes(Q,{x:0,y:H*.44+4,w:W,h:H*.56-4},{t0:-1,t1:3,y0:-.5,y1:10.5,sx:.5,sy:2,ly:2,lx:1,xl:'t, s',z0:1,vo:1-q.im},q.dv),h0=Math.min(10.4,1/q.a),o0=q.dv*(1-q.im);O+=d.G+d.A+Q.pa(`M${Q.n(d.X(0))} ${Q.n(d.Y(0))}V${Q.n(d.Y(h0))}H${Q.n(d.X(q.a))}V${Q.n(d.Y(0))}Z`,c.ye,o0)+crv(Q,d,[[-1,0],[0,0],[0,h0],[q.a,h0],[q.a,0],[3,0]],c.or,7,1e9,o0)+crv(Q,d,[[-1,0],[3,0]],c.or,7,1e9,q.im)+imp(Q,d,0,8.6,c.or,q.im,'(1)',1,10)+tx(d.X(0)+fs,d.y0-fs*.6,'its slope',{an:'start',z:1.1,f:c.or,halo:1,op:q.dv});if(q.a>.15)O+=tx(d.X(q.a)+fs*.8,d.Y(h0)+fs*.35,'height '+nf(1/q.a,1),{an:'start',z:1.35,f:c.or,halo:1,op:o0});O+=tx(d.X(.75),d.Y(5),'area = 1',{an:'start',z:1.6,halo:1,op:q.dv*cl((1-q.a)*3)})}return O},
/* the chain */
ch(Q,W,H,q,sm){const {c,fs,tx,rc}=Q,K=['d','u','r'],N1=['impulse δ(t)','step u(t)','ramp r(t)'];let O='';const gp=sm?fs*4.4:fs*6.2;const B=K.map((_,k)=>sm?{x:W*.16,y:k*((H-2*gp)/3+gp),w:W*.5,h:(H-2*gp)/3}:{x:k*((W-2*gp)/3+gp),y:H*.15,w:(W-2*gp)/3,h:H*.72});
 B.forEach((b0,k)=>{O+=rc(b0.x,b0.y,b0.w,b0.h,c.box,1,'none',0,12)+mini(Q,{x:b0.x+8,y:b0.y+6,w:b0.w-16,h:b0.h-12},K[k])+(sm?tx(b0.x+b0.w+fs*.6,b0.y+b0.h*.5,N1[k],{an:'start',z:1,f:c.blue}):tx(b0.x+b0.w/2,b0.y-fs*.9,N1[k],{z:1.4,f:c.blue}))});
 const arw=(k,o0,back)=>{if(o0<=.01)return;if(sm){const x=W*.41,y1=B[k].y+B[k].h+5,y2=B[k+1].y-5;O+=(back?Q.ar(x,y2,x,y1,c.red,8,o0):Q.ar(x,y1,x,y2,c.gr,8,o0))+tx(x+fs*1.2,(y1+y2)/2+fs*.4,back?'derivative':'integral',{an:'start',z:1.1,f:back?c.red:c.gr,op:o0});return}
  const x1=B[k].x+B[k].w+6,x2=B[k+1].x-6,y=H*.5;O+=(back?Q.ar(x2,y,x1,y,c.red,11,o0):Q.ar(x1,y,x2,y,c.gr,11,o0))+tx((x1+x2)/2,y-fs*1.5,back?'d/dt':'∫',{z:back?1.5:2.3,f:back?c.red:c.gr,op:o0})+tx((x1+x2)/2,y+fs*2.3,back?'derivative':'integral',{z:1,f:back?c.red:c.gr,op:o0})};
 for(const k of[0,1]){arw(k,cl(q.fw-k));arw(1-k,cl(q.bw-k),1)}const b2=B[2];if(q.pv>.01)O+=sm?tx(b2.x+b2.w+fs*.6,b2.y+b2.h*.5+fs*2.4,'∫ → ½t² u(t)',{an:'start',z:1,f:c.gr,op:q.pv}):tx(b2.x+b2.w/2,b2.y+b2.h+fs*1.7,'∫ → ½t² u(t)',{z:1.4,f:c.gr,op:q.pv});return O},
/* Example 4: the voltage and its slope */
dv(Q,W,H,q,sm){const {c,fs,tx,dt}=Q,h1=H*.47,a=axes(Q,{x:0,y:0,w:W,h:h1},{t0:-1,t1:8,y0:-.4,y1:5,sx:1,sy:1,ly:2,xl:'t, s',z0:1}),d=axes(Q,{x:0,y:h1+4,w:W,h:H-h1-4},{t0:-1,t1:8,y0:-3,y1:3,sx:1,sy:1,xl:'t, s'}),ct=q.ct;let O=a.G+a.A+crv(Q,a,sumP(EX3,-1,8),c.blue,8)+d.G+d.A;const SL=[['u',2,0],['u',-2,2],['u',-1,4],['u',1,6]];
 O+=crv(Q,d,sumP(SL,-1,8),c.or,8,ct,ct>-.95?1:0)+imp(Q,d,4,-2.7,c.or,cl((ct-4)*6),'(−2)');if(ct>-.95&&ct<7.99)O+=dt(a.X(ct),a.Y(SU(EX3,ct)),10,c.ye,1,c.ink,4)+dt(d.X(ct),d.Y(SU(SL,ct)),9,c.or,1,c.bg,3);
 O+=tx(a.X(0)+fs,a.y0-fs*.6,'v(t), volts',{an:'start',z:1.1,f:c.blue,halo:1})+tx(d.X(0)+fs,d.y0-fs*.6,sm?'its slope, V/s':'its slope, volts per second',{an:'start',z:1.1,f:c.or,halo:1});if(ct<-.95)O+=tx(d.X(3.5),d.Y(1.2),'?',{z:3.4,f:c.or});return O},
/* a cosine times a step or a pulse. one period is 12 ms */
mx(Q,W,H,q,sm){const {c,fs,tx,ln,dt}=Q,k=Math.round(q.cv),a=axes(Q,{x:0,y:0,w:W,h:H},{t0:-6,t1:34,y0:-6.6,y1:6.6,sx:2,sy:2,ly:2,lx:sm?8:4,xl:sm?'t, ms':'time t, milliseconds'}),d0=k===3?4:0,cs=t=>5*Math.cos(TAU*(t-d0)/12),on=k>1?4:0,of=k===1?24:99;let O=a.G;
 O+=fill(Q,a,[[on,6.1],[Math.min(34,of),6.1]],c.ye,.3)+fill(Q,a,[[on,-6.1],[Math.min(34,of),-6.1]],c.ye,.3);O+=a.A+crv(Q,a,pts(cs,-6,34,320),c.vio,4,1e9,1,'10 8');if(k===3)O+=tx(a.X(4)+fs*.8,a.Y(5.55)-fs*.2,'starts at its peak, 5 V',{an:'start',z:1.15,f:c.or,halo:1,op:cl((q.ct-6)/3)});if(k===2)O+=dt(a.X(4),a.Y(-2.5),11,c.ye,cl((q.ct-4)/2),c.ink,4)+tx(a.X(33),a.y1-fs*.6,'starts at 5 cos(120°) = −2.5 V',{an:'end',z:1.15,f:c.or,halo:1,op:cl((q.ct-4)/2)});
 const P=[[-6,0],[on,0],...pts(cs,on,Math.min(34,of),320)];if(of<34)P.push([of,0],[34,0]);O+=crv(Q,a,P,c.blue,8,q.ct);const v0=q.ct<on||q.ct>=of?0:cs(q.ct);if(q.ct<33.9&&q.ct>-5.9)O+=dt(a.X(q.ct),a.Y(v0),10,c.blue,1,c.bg,3);
 O+=tx(a.x0+fs*.2,a.y0-fs*.7,'v(t), volts',{an:'start',z:1.1,f:c.blue,halo:1})+tx(a.x0+fs*8.4,a.y0-fs*.7,sm?'yellow: switched on':'yellow: the part that is switched on',{an:'start',z:1.05,halo:1});return O},
/* summary: six small pictures */
su(Q,W,H,q,sm){const {c,fs,tx,rc}=Q,K=['cos','u','r','d','mix','one'],N1=['sinusoid','step','ramp','impulse','ramps and steps','one-sided'],g0=12,w0=(W-2*g0)/3,h0=(H-g0)/2;let O='';K.forEach((z,k)=>{const o0=cl(q.n-k),x=(k%3)*(w0+g0),y=Math.floor(k/3)*(h0+g0);if(o0<=.01)return;O+=rc(x,y,w0,h0,c.box,o0,'none',0,12)+tx(x+w0/2,y+fs*1.6,N1[k],{z:sm?1:1.25,f:c.blue,op:o0})+mini(Q,{x:x+w0*.06,y:y+fs*1.9,w:w0*.88,h:h0-fs*2.5},z,o0,{w:sm?4:6})});return O}};
const L1=(a,b0,t)=>a+(b0-a)*t,EX3=[['r',2,0],['r',-2,2],['u',-2,4],['r',-1,4],['r',1,6]];
/* the lecture's picture. while one picture changes into another, both are drawn */
function graph(q,W,H,th){const sm=W<520,Q=kit(W,H,th,sm?12.5:Math.max(13,Math.min(19,Math.min(W/46,H/22))));const one=z=>{Q.late=[];const s0=PIC[z.pc](Q,W,H,z,sm);return s0+Q.late.join('')},x=q.old?cl(q.xf):1;return Q.w((q.old&&x<.99?`<g opacity="${(1-x).toFixed(3)}">${one(q.old)}</g>`:'')+`<g opacity="${x.toFixed(3)}">${one(q)}</g>`)}
/* ---------- player ---------- */
let k=0,cur={...Z},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,graph(cur,W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* one picture at a time. when the picture changes, the old one fades while the new one comes in */
function scene(now){const b=S[k],to={...Z,...b[6]},an={...(b[7]||{})},ch=cur.pc!==to.pc||cur.cv!==to.cv||cur.un!==to.un||!cur.ok,from=ch?{...to}:{...cur};if(ch)for(const q in an)from[q]=Z[q];for(const q of DIS)from[q]=to[q];Object.assign(from,b[8]||{});to.xf=1;to.ok=from.ok=1;const old=ch&&cur.ok?{...cur,old:null}:null;from.xf=old?0:1;if(old)an.xf=[0,450,1];cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){if(DIS.includes(q)){s[q]=to[q];continue}const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}if(old&&s.xf<.99)s.old=old;cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=S[k],w0=(b[9]||{}).n||0,h=w0+b[3].join('');if(h!==last){mk($('eq'),(w0?`<span class="stg${''}">Step ${w0}</span>`:'')+b[3].map(x=>`<span>${x}</span>`).join(''));last=h;fitEq()}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent=`Sentence ${k+1} of ${S.length}`;$('back').disabled=k===0;$('next').disabled=k===S.length-1;$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* a long or tall equation gets smaller type, so that all of it stays on the screen */
function fitEq(){const e0=$('eq');e0.style.fontSize='';let q=parseFloat(getComputedStyle(e0).fontSize)||30;for(let j=0;j<14&&q>13&&(e0.scrollWidth>e0.clientWidth+1||[...e0.children].some(c0=>c0.offsetHeight>e0.clientHeight-2&&e0.children.length<3));j++){q-=1.5;e0.style.fontSize=q+'px'}}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=S[k],d=$('d'),on=b[5].split(' '),all=D.filter(l=>l[0]===b[0]),first=id=>S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;if(!all.length)return;
 mk(d,`<h2>${HEAD[b[0]]||PARTS[b[0]]}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}">${l[3]?`<b class="chip">${l[3]}</b>`:'<b class="chip no"></b>'}<span>${l[2]}</span></div>`).join(''));fit();d.scrollTop=d.scrollHeight}
function fit(){const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820;let q=small?20:Math.max(17,Math.min(27,(h-26)/Math.max(8,D.filter(l=>l[0]===S[k][0]).length)/1.75));d.style.setProperty('--ds',q+'px');d.style.removeProperty('--dl');
 for(let j=0;j<16&&q>15&&(d.scrollHeight>d.clientHeight+1&&!small||[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1));j++){q-=1;d.style.setProperty('--ds',q+'px')}
 /* changed from the page: if the lines still overflow at the smallest type (a short window, as at 125 % zoom), they close up, down to 1.3 line heights, so that every line stays in view */
 for(let m=1.7;m>1.29&&!small&&d.scrollHeight>d.clientHeight+1;m-=.05)d.style.setProperty('--dl',m.toFixed(2)+'em')}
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
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(sitEnd()){k=0;cur={...Z}}playing=true;step()}label()};
$('back').onclick=()=>to(k-1);$('next').onclick=()=>to(k+1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(theme());sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light view':'Dark view';$('dark').setAttribute('aria-pressed',d);paint()};
mk($('parts'),SIT.map((q,j)=>`<div class="st s${j}"><b>${j+1}. ${q[2]}</b><span>${PARTS.slice(q[0],q[1]+1).map(x=>`<button>${x}</button>`).join('')}</span></div>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(S.findIndex(b=>b[0]===j)));
document.addEventListener('keydown',e=>{if(/INPUT|SUMMARY/.test(e.target.tagName))return;if(e.key==='ArrowRight')to(k+1);else if(e.key==='ArrowLeft')to(k-1)});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fitEq();fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
/* ---------- three sliders ---------- */
const clip=(v0,a,b0)=>Math.max(a,Math.min(b0,v0)),pics2=(id,f)=>{const e0=$(id),W0=e0.clientWidth,H=e0.clientHeight;if(W0&&H)mk(e0,f(W0,H))},qk=(W0,H,d0=40)=>kit(W0,H,theme(),Math.max(12,Math.min(18,W0/d0,H/15))),deg=x=>x>180?x-360:x<=-180?x+360:x;
const fq={A:4,f:80,p:-60,tt:0};let run=0;
const sgn=x=>(x<0?' − ':' + ')+nf(Math.abs(x),0)+'°';
function drawMove(){const {A,f,p:P0}=fq,w0=TAU*f,T=1000/f,pk=-P0/360*T,wr=Math.round(w0);
 mk($('eq2'),`<span>${vt} = ${b(nf(A,1))} cos(${wr}${t_}${P0?sgn(P0):''}) V</span><span>${T_} = ${nf(T,1)} ms</span>`);
 pics2('ga',(W0,H)=>{const Q=qk(W0,H,18),{c,fs,tx,ln,dt,n:nn}=Q,R0=Math.min(W0,H)*.36,x0=W0/2,y0=H/2,th=P0*RD+TAU*f/1000*fq.tt,l0=R0*A/6,x=x0+l0*Math.cos(th),y=y0-l0*Math.sin(th);let O=`<circle cx="${nn(x0)}" cy="${nn(y0)}" r="${nn(l0)}" fill="none" stroke="${c.ink}" stroke-width="4"/>`+Q.ar(x0-R0*1.15,y0,x0+R0*1.25,y0,c.ink,4)+Q.ar(x0,y0+R0*1.15,x0,y0-R0*1.25,c.ink,4);
  const ra=Math.min(l0*.8,R0*.34);if(Math.abs(P0)>2&&!fq.tt)O+=Q.pa(`M${nn(x0+ra)} ${nn(y0)}`+[...Array(33).keys()].map(k0=>`L${nn(x0+ra*Math.cos(P0*RD*k0/32))} ${nn(y0-ra*Math.sin(P0*RD*k0/32))}`).join(''),'none',1,c.or,6);
  O+=ln(x0,y0,x,y0,c.blue,9)+ln(x,y0,x,y,c.ink,3,1,'6 6')+ln(x0,y0,x,y,c.ink,6)+dt(x,y,11,c.ye,1,c.ink,4)+tx(4,fs*1.2,fq.tt?'t = '+nf(fq.tt,1)+' ms':'at time 0',{an:'start',z:1.05})+(fq.tt?'':tx(4,H-fs*.5,'φ = '+nf(P0,0)+'°',{an:'start',z:1.2,f:c.or}));return Q.w(O)});
 pics2('gb',(W0,H)=>{const Q=qk(W0,H),{c,fs,tx,ln,dt}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{t0:-8,t1:32,y0:-6.6,y1:6.6,sx:2,sy:2,ly:2,lx:4,xl:'t, ms'}),F=t=>A*Math.cos(w0*t/1000+P0*RD),F0=t=>A*Math.cos(w0*t/1000);let O=a.G+a.A+crv(Q,a,pts(F0,-8,32,500),c.vio,4,1e9,1,'10 8')+crv(Q,a,pts(F,-8,32,500),c.blue,8);
  if(Math.abs(P0)>1&&!fq.tt){const y=a.Y(6.2);O+=ln(a.X(0),a.Y(A),a.X(0),y,c.or,4,1,'8 6')+ln(a.X(pk),a.Y(A),a.X(pk),y,c.or,4,1,'8 6')+Q.ar(a.X(0),y,a.X(pk),y,c.or,7)}if(!fq.tt)O+=dt(a.X(pk),a.Y(A),10,c.ye,1,c.ink,4);else O+=dt(a.X(fq.tt),a.Y(F(fq.tt)),11,c.ye,1,c.ink,4);
  return Q.w(O+a.T+tx(a.x0+fs*.2,a.y0-fs*.7,'v(t), volts',{an:'start',z:1.05,f:c.blue,halo:1})+tx(a.x0+fs*8.4,a.y0-fs*.7,'- - -  phase 0',{an:'start',z:1.05,f:c.vio,halo:1}))});
 const sn=deg(P0+90);mk($('live'),`<span>${P0===0?'The peak is at time 0.':Math.abs(P0)===180?'Turned over: the same as a minus sign in front.':`The peak is at ${nf(pk,2)} ms, ${Math.abs(P0)}° ${P0<0?'later':'earlier'} than a cosine with phase 0.`} As a sine, add 90°: ${nf(A,1)} sin(${wr}<i>t</i>${sn?sgn(sn):''}).</span>`);
 $('sA').value=A;$('sF').value=f;$('sP').value=P0;$('oA').textContent=nf(A,1)+' V';$('oF').textContent=f+' Hz';$('oP').textContent=nf(P0,0)+'°';$('ex').querySelectorAll('[data-ph]').forEach(e0=>e0.classList.toggle('on',Math.abs(deg(+e0.dataset.ph)-deg(P0))<1))}
/* changed from the page: the phase presets carry data-ph in place of data-p (lecture_check reads every [data-p] element as a player) */
const halt=()=>{cancelAnimationFrame(run);fq.tt=0};
[['sA','A'],['sF','f'],['sP','p']].forEach(([e0,q])=>$(e0).oninput=e1=>{halt();fq[q]=+e1.target.value;drawMove()});$('ex').querySelectorAll('[data-ph]').forEach(e0=>e0.onclick=()=>{halt();fq.p=+e0.dataset.ph;drawMove()});
$('run').onclick=()=>{halt();if(calm){drawMove();return}const t0=performance.now(),f=t1=>{const u=(t1-t0)/8000;if(u>=1){fq.tt=0;drawMove();return}fq.tt=Math.max(.01,30*u);drawMove();run=requestAnimationFrame(f)};run=requestAnimationFrame(f)};
{let pen=null;const G0=$('gb');G0.onpointerdown=e0=>{halt();pen=[e0.clientX,fq.p];try{G0.setPointerCapture(e0.pointerId)}catch(_){}};G0.onpointermove=e0=>{if(!pen)return;const ms=(e0.clientX-pen[0])/(G0.clientWidth*.93)*40;fq.p=deg(Math.round((pen[1]-ms*fq.f*.36)/5)*5%360);drawMove()};G0.onpointerup=G0.onpointercancel=()=>{pen=null}}
/* ---------- build a signal ---------- */
const TG=[['Pulse',[['u',3,1],['u',-3,4]]],['Stairs',[['u',1,1],['u',1,2],['u',2,4],['u',-4,6]]],['Triangle',[['r',2,1],['r',-4,3],['r',2,5]]],['Sawtooth',[['r',1,0],['u',-4,4],['r',-1,4]]],['Trapezoid',[['r',2,0],['r',-2,2],['r',-1,4],['r',1,8]]],['Down and up',[['u',4,0],['r',-2,1],['r',2,3],['u',2,5]]]];
const bl={g:0,k:'u',a:1,t:0,L:[]},SP=(a,lt)=>a===1?lt:a===-1?'−'+lt:nf(a,0)+lt;
const nm=(z,first)=>{const v0=z[1],m=Math.abs(v0),f0=z[0]==='u'?U:z[0]==='r'?R:DL;return`${first?(v0<0?'−':''):v0<0?'− ':'+ '}${m===1?'':m}${f0(z[2]?tm(z[2]):t_)}`},eqn=L0=>L0.length?L0.map((z,k0)=>nm(z,!k0)).join(' '):'0';
const mrg=L0=>{const m={};for(const [k0,a,t]of L0)m[k0+t]=(m[k0+t]||0)+a;return Object.entries(m).filter(z=>z[1]).sort().map(z=>z.join()).join(';')},won=()=>mrg(bl.L)===mrg(TG[bl.g][1]);
const slp=L0=>({s:L0.filter(z=>z[0]==='r').map(z=>['u',z[1],z[2]]),d:L0.filter(z=>z[0]==='u')});
/* the first time at which the sum and the target are different */
const gap=()=>{const d0=mrg([...TG[bl.g][1],...bl.L.map(z=>[z[0],-z[1],z[2]])]);if(!d0)return null;return Math.min(...d0.split(';').map(z=>+z.split(',')[0].slice(1)))};
function drawBuild(){const t0=TG[bl.g][1],ok0=won(),E={t0:-1,t1:9,y0:-6,y1:6,sx:1,sy:1,ly:2,lx:1,xl:'t, s'};
 pics2('p0',(W0,H)=>{const Q=qk(W0,H),{c,fs,tx}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{...E,y0:-2,y1:6}),nx=[...bl.L,[bl.k,bl.a,bl.t]];let O=a.G+a.A;if(!ok0)O+=crv(Q,a,sumP(nx,-1,9),c.or,5,1e9,1,'4 7');O+=crv(Q,a,sumP(bl.L,-1,9),c.blue,8)+crv(Q,a,sumP(t0,-1,9),ok0?c.gr:c.ink,ok0?8:5,1e9,1,ok0?'':'14 9');const y=a.y0-fs*.7;return Q.w(O+a.T+tx(a.x0+fs*.2,y,'- - target',{an:'start',halo:1})+tx(a.x0+fs*6.6,y,'your sum',{an:'start',f:c.blue,halo:1})+tx(a.x0+fs*12.2,y,W0<520?'· · next':'· · ·  with the next piece',{an:'start',f:c.or,halo:1}))});
 pics2('p1',(W0,H)=>{const Q=qk(W0,H),{c,fs,tx}=Q,z=slp(bl.L),a=axes(Q,{x:0,y:0,w:W0,h:H},{...E,sy:2,ly:2});let O=a.G+a.A+crv(Q,a,sumP(z.s,-1,9),c.vio,7);const J={};for(const q of z.d)J[q[2]]=(J[q[2]]||0)+q[1];for(const t in J)if(J[t])O+=imp(Q,a,+t,J[t]>0?4.9:-4.9,c.vio,1,'('+mn(J[t])+')',1,8);return Q.w(O+a.T+tx(a.x0+fs*.2,a.y0-fs*.7,'the slope of your sum. An arrow is an impulse',{an:'start',f:c.vio,halo:1}))});
 mk($('eq3'),`<span>${b(i('v'))}(${t_}) = ${eqn(bl.L)}</span>`);fitB();const g0=gap();
 $('live3').classList.toggle('won',ok0);mk($('live3'),`<span>${ok0?`That is it. ${bl.L.length===t0.length?'':'It also works with '+t0.length+' pieces. '}Look at the slope below: a ramp gives a step, and a step gives an impulse.`:!bl.L.length?'Go from left to right. Does the slope change? Add a ramp. Does the value jump? Add a step.':`The first difference is at ${g0} s. Look at that corner.`}</span>`);
 $('oa').textContent=mn(bl.a);$('ot').textContent=bl.t+' s';$('add').querySelectorAll('[data-k]').forEach(e0=>e0.classList.toggle('on',e0.dataset.k===bl.k));$('tg').querySelectorAll('button').forEach((e0,k0)=>e0.classList.toggle('on',k0===bl.g));$('undo').disabled=!bl.L.length}
function fitB(){const e0=$('eq3');e0.style.fontSize='';let q=parseFloat(getComputedStyle(e0).fontSize)||28;for(let j0=0;j0<12&&q>14&&e0.scrollWidth>e0.clientWidth+1;j0++){q-=1.5;e0.style.fontSize=q+'px'}}
/* changed from the page: the target buttons are built with mk() and added after the label (the page inserted them as markup text) */
{const t9=document.createElement('span');mk(t9,TG.map(z=>`<button>${z[0]}</button>`).join(''));$('tg').append(...t9.childNodes)}$('tg').querySelectorAll('button').forEach((e0,k0)=>e0.onclick=()=>{bl.g=k0;bl.L=[];bl.t=0;bl.a=1;drawBuild()});
$('add').querySelectorAll('[data-k]').forEach(e0=>e0.onclick=()=>{bl.k=e0.dataset.k;drawBuild()});
$('add').querySelectorAll('[data-d]').forEach(e0=>e0.onclick=()=>{const d0=+e0.dataset.d;if(e0.dataset.q==='t')bl.t=clip(bl.t+d0,0,8);else{let v0=bl.a+d0;if(!v0)v0=d0;bl.a=clip(v0,-5,5)}drawBuild()});
$('put').onclick=()=>{if(won())return;if(bl.L.length>=8)return;bl.L.push([bl.k,bl.a,bl.t]);drawBuild()};$('undo').onclick=()=>{bl.L.pop();drawBuild()};
/* ---------- the student's five ---------- */
const num=s0=>{const v0=String(s0).replace(/\s|V|A|°|rad\/s/g,'').replace(/[−–]/g,'-');return/^[-+]?(\d+\.?\d*|\.\d+)$/.test(v0)?+v0:null},box=(id,l0,w1)=>`<input id="${id}" aria-label="${l0}" inputmode="text" autocomplete="off" data-w="${w1}">`;
const Q3L=[['r',3,1],['r',-3,3],['u',-4,3],['u',-2,5]];
const TQ=[
 {t:'Read the plot, and write the equation. The phase is between −180° and 180°.',b:[['a','amplitude in volts',3,.05],['b','omega in radians per second',785.4,4],['c','phase in degrees',-45,.6]],
  f:x=>`<span>${vt} =</span> <span>${x(0)} cos( ${x(1)} ${t_} + ${x(2)}° ) V</span>`,
  h:[`Find the time from one peak to the next. Then ${w_} = ${fr(pi2,T_)}, with ${T_} in seconds.`,`The first peak is 1 ms after time 0. What part of a period is that? Late means minus.`],w:['Look at the amplitude: how high is the peak?',`Look at ${w_}: the peaks are at 1 ms and at 9 ms. Is your period in seconds?`,'Look at the phase: 1 ms out of 8 ms, times 360°. Is the peak late or early?'],
  s:[`${Vm} = 3 V`,`${T_} = 9 − 1 = 8 ms`,`${w_} = ${fr(pi2,'0.008 s')} = 785 rad/s`,`${ph} = −${fr('1','8')}(360°) = −45°`,`${vt} = 3 cos(785${t_} − 45°) V`],y:'Yes. At 1 ms, 785(0.001) = 0.785 rad = 45°. Then 45° − 45° = 0: the peak, as in the plot.',
  g:(Q,W0,H)=>{const {c,fs,tx}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{t0:-2,t1:12,y0:-4,y1:4,sx:1,sy:1,ly:1,lx:2,xl:'t, ms'});return a.G+a.A+crv(Q,a,pts(t=>3*Math.cos(TAU*(t-1)/8),-2,12),c.blue,7)+a.T+tx(a.X(0)+fs,a.y0-fs*.5,'v(t), volts',{an:'start',f:c.blue,halo:1})}},
 {t:`${sp('m')(`${vt} = 6 sin(${W} + 50°) V, &ensp;${it} = 2 cos(${W} + 10°) A`)}<br>Write the voltage as a cosine. Does the current lead or lag?`,b:[['a','phase of the voltage as a cosine, in degrees',-40,.3],['b','angle between them in degrees',50,.3],['c','lead or lag','leads']],
  f:x=>`<span>${vt} = 6 cos(${W} + ${x(0)}° ) V</span><span>The current ${x(2)} by ${x(1)}°</span>`,
  h:['sin <i>x</i> = cos(<i>x</i> − 90°). Put 50° into it.','Compare the phases as cosines. These two are less than 180° apart, so the bigger phase has its peak first.'],w:['Look at the phase: 50° take away 90°.','Look at the angle between them: from the phase of the voltage up to 10°.','Look at the order: which one has its peak first?'],
  s:[`${vt} = 6 cos(${W} + 50° − 90°)`,`${vt} = 6 cos(${W} − 40°) V`,'10° − (−40°) = 50°','The current has the bigger phase:','it leads the voltage by 50°.'],y:'Yes. The peak of the current comes first.',
  g:(Q,W0,H,ok0)=>{const {c,fs,tx,ln}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{t0:-180,t1:360,y0:-7,y1:7,sx:45,sy:2,ly:2,lx:90,xl:'ωt, degrees'});let O=a.G+a.A;if(!ok0)return O+a.T+tx(W0/2,a.Y(3.4),'the two waves show up here',{z:1.1,halo:1})+tx(W0/2,a.Y(3.4)+fs*1.6,'when your answer is right',{z:1.1,halo:1});for(const [x,y]of[[40,6],[-10,2]])O+=ln(a.X(x),a.Y(y),a.X(x),a.Y(0),c.ink,4,1,'7 5');return O+crv(Q,a,pts(t=>6*Math.cos((t-40)*RD),-180,360),c.blue,7)+crv(Q,a,pts(t=>2*Math.cos((t+10)*RD),-180,360),c.red,7)+a.T+tx(a.X(0)+fs,a.y0-fs*.5,'v(t)',{an:'start',f:c.blue,halo:1,z:1.1})+tx(a.X(0)+fs*4,a.y0-fs*.5,'i(t)',{an:'start',f:c.red,halo:1,z:1.1})}},
 {t:'Write this voltage with ramps and steps. Fill in the four sizes, with their signs.',b:[['a','size of the ramp at 1 second',3,.01],['b','size of the ramp at 3 seconds',-3,.01],['c','size of the step at 3 seconds',-4,.01],['d','size of the step at 5 seconds',-2,.01]],
  f:x=>`<span>${vt} = ${x(0)}${R(tm(1))} + ${x(1)}${R(tm(3))}</span><span>&ensp;+ ${x(2)}${U(tm(3))} + ${x(3)}${U(tm(5))}</span>`,
  h:['A ramp takes the change of the slope. A step takes the size of the jump.','At 3 seconds both happen: the slope goes to 0, and the value jumps from 6 down to 2.'],w:['Look at 1 second: how many volts does it rise in each second?','Look at the slope at 3 seconds: from 3 to 0. What is the change?','Look at the jump at 3 seconds: from 6 down to 2.','Look at the jump at 5 seconds: from 2 down to 0.'],
  s:['1 s: slope 0 → 3: size 3','3 s: slope 3 → 0: size −3','3 s: jump 6 → 2: size −4','5 s: jump 2 → 0: size −2','check at 4 s: 9 − 3 − 4 = 2 V ✓'],y:'Yes. At 6 seconds the sum is 15 − 9 − 4 − 2 = 0, as in the plot.',
  g:(Q,W0,H)=>{const {c,fs,tx}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{t0:-1,t1:7,y0:-.8,y1:7,sx:1,sy:1,ly:2,lx:1,xl:'t, s',z0:1});return a.G+a.A+crv(Q,a,sumP(Q3L,-1,7),c.blue,7)+a.T+tx(a.X(0)+fs,a.y0-fs*.5,'v(t), volts',{an:'start',f:c.blue,halo:1})}},
 {t:`${sp('m')(`${vt} = 5${R(t_)} − 5${R(tm(2))} − 10${U(tm(6))} V`)}<br>Write its slope. Choose a step or an impulse for each piece. Then give the slope at 4 seconds.`,b:[['a','first piece, step or impulse','u',['u','δ']],['b','second piece, step or impulse','u',['u','δ']],['c','third piece, step or impulse','δ',['u','δ']],['d','slope at 4 seconds, in volts per second',0,.01]],
  f:x=>`<span class="wr"><span>${dd(b(i('v')))} = 5${x(0)}(${t_})</span> <span>− 5${x(1)}(${tm(2)})</span> <span>− 10${x(2)}(${tm(6)})</span></span><span>At 4 s the slope is ${x(3)} V/s</span>`,
  h:['The slope of a ramp is a step. The slope of a step is an impulse.','At 4 seconds, which of the three pieces have started? Add their values.'],w:['Look at the first piece: it comes from a ramp.','Look at the second piece: it comes from a ramp too.','Look at the last piece: it comes from a step, and a step jumps.','Look at the voltage at 4 seconds: does it go up, go down or stay?'],
  s:[`5${R(t_)} → 5${U(t_)}`,`−5${R(tm(2))} → −5${U(tm(2))}`,`−10${U(tm(6))} → −10${DL(tm(6))}`,'at 4 s: 5 − 5 = 0 V/s'],y:'Yes. The voltage is flat at 4 seconds. At 6 seconds it drops by 10 volts, so the arrow points down.',
  g:(Q,W0,H,ok0)=>{const {c,fs,tx}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{t0:-1,t1:8,y0:-12,y1:12,sx:1,sy:2,ly:4,lx:1,xl:'t, s'});return a.G+a.A+crv(Q,a,sumP([['r',5,0],['r',-5,2],['u',-10,6]],-1,8),c.blue,7)+(ok0?crv(Q,a,sumP([['u',5,0],['u',-5,2]],-1,8),c.or,6)+imp(Q,a,6,-10,c.or,1,'(−10)',1,8)+tx(a.X(0)+fs*7.5,a.y0-fs*.5,'its slope, V/s',{an:'start',f:c.or,halo:1}):'')+a.T+tx(a.X(0)+fs,a.y0-fs*.5,'v(t), volts',{an:'start',f:c.blue,halo:1})}},
 {t:`Two short ones. ${sp('m')(`${vt} = −3${U(`${t_} + 4`)} V`)}: when does it switch on, and what is it after that? Then use the sifting property.`,b:[['a','time when it switches on, in seconds',-4,.01],['b','voltage after that, in volts',-3,.01],['c','value of the integral',9,.01]],
  f:x=>`<span>on at ${x(0)} s, then ${x(1)} V</span><span><span class="int">∫</span><span class="lim"><b>∞</b><b>−∞</b></span> (4${t_} + 1) ${DL(tm(2))} <i>dt</i> = ${x(2)}</span>`,
  h:['A step switches on when its argument is 0.','The impulse picks out one value: put its time into the function in front of it.'],w:[`Look at the argument: when is ${t_} + 4 equal to 0?`,'Look at the size in front of the step, with its sign.','Look at the impulse: it is at 2 seconds. What is 4<i>t</i> + 1 there?'],
  s:[`${t_} + 4 = 0 at ${t_} = −4 s`,'after that the step is 1: −3(1) = −3 V','4(2) + 1 = 9'],y:'Yes. The step is advanced by 4 seconds, and it goes down. The impulse picks out 4(2) + 1 = 9.',
  g:(Q,W0,H,ok0)=>{const {c,fs,tx}=Q,a=axes(Q,{x:0,y:0,w:W0,h:H},{t0:-6,t1:4,y0:-4,y1:2,sx:1,sy:1,ly:1,lx:2,xl:'t, s'});return a.G+a.A+(ok0?crv(Q,a,[[-6,0],[-4,0],[-4,-3],[4,-3]],c.blue,7):tx(a.X(-3.3),a.Y(-2.4),'the step shows up here',{z:1,halo:1})+tx(a.X(-3.3),a.Y(-2.4)+fs*1.6,'when your answer is right',{z:1,halo:1}))+a.T+tx(a.X(0)+fs,a.y0-fs*.5,'v(t), volts',{an:'start',f:c.blue,halo:1})}}];
mk($('qs'),TQ.map((q,k0)=>`<div class="q" id="q${k0}"><p class="ask">${q.t}</p><div class="pg"></div><div class="m in ans">${q.f(e0=>{const z=q.b[e0];return typeof z[2]==='string'?`<select id="i${k0}${z[0]}" aria-label="${z[1]}"><option value="">?</option>${(z[3]||['leads','lags']).map(o9=>`<option>${o9}</option>`).join('')}</select>`:box('i'+k0+z[0],z[1],k0===0&&e0===1?4.4:3.2)})}</div><div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));
/* changed from the page: the answer boxes' widths, a style attribute on the page, are set here from data-w */
document.querySelectorAll('#qs input[data-w]').forEach(e0=>{e0.style.width=e0.dataset.w+'em'});
const ok=[0,0,0,0,0],hn=[0,0,0,0,0];
function pics(){TQ.forEach((q,k0)=>{const e0=$('q'+k0).querySelector('.pg'),W0=e0.clientWidth,H=e0.clientHeight;if(!W0||!H)return;const Q=kit(W0,H,theme(),Math.max(12,Math.min(16,W0/30)));mk(e0,Q.w(q.g(Q,W0,H,ok[k0])))})}
const good=(v0,q)=>typeof q[2]==='string'?v0===q[2]:q[1].startsWith('phase')?Math.abs(((v0-q[2])%360+540)%360-180)<=q[3]:Math.abs(v0-q[2])<=q[3]+1e-9;
TQ.forEach((q,k0)=>{const R0=$('q'+k0),fb=R0.querySelector('.fb'),tell=(h0,c0)=>{fb.className='fb '+(c0||'');mk(fb,h0)};R0.querySelectorAll('input,select').forEach(e0=>{e0.addEventListener('input',()=>{tell('');if(ok[k0]){ok[k0]=0;pics()}save()});e0.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e0=>{const D9=e0.target.dataset||{};if(!D9.a)return;if(D9.a==='h'){tell('Hint: '+q.h[Math.min(hn[k0]++,1)]);return}
  if(D9.a==='s'){const d0=R0.querySelector('.sol');d0.hidden=!d0.hidden;e0.target.textContent=d0.hidden?'Show solution':'Hide solution';mk(d0,q.s.map(l0=>`<p>${l0}</p>`).join(''));return}
  const v0=q.b.map(z=>{const x=$('i'+k0+z[0]).value;return typeof z[2]==='string'?(x||null):num(x)});if(v0.includes(null)){tell('Fill in every box first.','no');return}const e1=q.b.findIndex((z,e2)=>!good(v0[e2],z));if(e1>=0){tell(q.w[e1],'no');return}tell(q.y,'ok');ok[k0]=1;pics()}});
/* ---- keep the work in this browser ---- */
/* changed from the page: the key names this lecture (the page used its own short key) */
const WORK_KEY='ece2003-c4b-work';
/* changed from the page: stored answers fill the boxes only from a list, each as text of at most 12 characters (the page would spread a stored string over the boxes letter by letter) */
let ready=false;const inq=()=>[...document.querySelectorAll('#qs input,#qs select')];function save(){if(!ready)return;try{localStorage.setItem(WORK_KEY,JSON.stringify(inq().map(e0=>e0.value)))}catch(_){}}
try{const v0=JSON.parse(localStorage.getItem(WORK_KEY)||'null');if(Array.isArray(v0))inq().forEach((e0,k0)=>e0.value=String(v0[k0]??'').slice(0,12))}catch(_){}ready=true;
$('clear').onclick=()=>{inq().forEach(e0=>e0.value='');TQ.forEach((q,k0)=>{ok[k0]=hn[k0]=0;const R0=$('q'+k0);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();save()};
const all=()=>{drawMove();drawBuild();pics()};
document.querySelectorAll('[data-to]').forEach(e0=>e0.onclick=()=>{if(playing&&e0.dataset.to!=='lecture'){stop();playing=false;label()}$(e0.dataset.to).scrollIntoView({behavior:calm?'auto':'smooth'})});
/* the bar shows where you are; the lecture stays on the sentence you left */
const secs=['lecture','move','build','turn'].map($).filter(Boolean),where=()=>{let q='lecture';secs.forEach(e0=>{if(e0.getBoundingClientRect().top<innerHeight*.45)q=e0.id});if(scrollY>9&&scrollY+innerHeight>root.scrollHeight-4)q=secs[secs.length-1].id;root.classList.toggle('below',q!=='lecture');$('nav').querySelectorAll('button').forEach(e0=>e0.setAttribute('aria-current',e0.dataset.to===q))},bar=()=>{const h0=document.querySelector('header').offsetHeight;if(h0&&!root.classList.contains('below'))root.style.setProperty('--bar',h0+'px')};addEventListener('scroll',where,{passive:true});addEventListener('resize',()=>{bar();where()});bar();where();
if(window.ResizeObserver)new ResizeObserver(all).observe($('gb'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();
}
// ── END THE PAGE ─────────────────────────────────────────────────────────────────────────────────
