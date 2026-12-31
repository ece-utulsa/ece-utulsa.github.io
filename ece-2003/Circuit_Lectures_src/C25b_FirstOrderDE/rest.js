// ── EXAMPLE 2, YOUR GRAPH, PRACTICE AND SUMMARY ─────────────────────────────────────────────────────
/* The other four parts as approved (29 Dec 2026). Changed from the approved page only where marked: recorded clips in place
   of the browser's voice, mk() in place of the browser's markup parser, the download kept to the page's own link. */
(()=>{
/* Everything after the graph lecture: a second example, a graph to drive, practice and the summary. */
const $=i=>document.getElementById(i),root=document.documentElement,theme=()=>root.dataset.theme==='dark'?'dark':'light';
const i=s=>`<i>${s}</i>`,sb=(a,b)=>`<i>${a}</i><sub>${b}</sub>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`;
const TC=i('T')+'<sub>C</sub>',XF=sb('x','final'),XH=sb('x','h'),XP=sb('x','p'),X0=i('x')+'(0)',x=i('x'),t=i('t'),K=i('K'),dt=i('dt'),DX=fr(i('dx'),dt);
const eT=i('e')+`<sup>−${t}/${i('T')}<small>C</small></sup>`,ex=h=>i('e')+`<sup>${h}</sup>`,E4=ex('−4'+t);
const o=h=>`<span class="o">${h}</span>`,b=h=>`<span class="b">${h}</span>`,r=h=>`<span class="r">${h}</span>`;
const PAL={light:{ink:'#101418',grid:'#c9d0d8',bg:'#fff',blue:'#0a3dff',or:'#ff6a00',ot:'#c94700',red:'#e00014',vio:'#8a14d6'},dark:{ink:'#f4f6f8',grid:'#3a4552',bg:'#0c1016',blue:'#6ea2ff',or:'#ff8c1a',ot:'#ffa650',red:'#ff5a5a',vio:'#d08cff'}};
const num=(v,d=2)=>{const a=Math.abs(v).toFixed(d).replace(/\.?0+$/,'');return (v<0&&+a?'−':'')+a};

/* ---------- the same graph paper, for any time constant T, final value F and start A ---------- */
function plot(s,W,H,th){
 const c=PAL[th],fs=Math.max(s.small?12:14,Math.min(21,W/38)),L=fs*3.1,R=W-20,T=fs*1.5,B=H-fs*2.1,X=q=>L+(R-L)*q/2.6,Y=v=>B-(B-T)*(v+2.5)/7.75,w=Math.max(4,Math.min(7,W/130)),n=v=>v.toFixed(1),a=k=>`opacity="${Math.max(0,Math.min(1,k)).toFixed(3)}"`;
 const tx=(px,y,str,{z=1,f=c.ink,an='start',op=1,wt=700,halo=1}={})=>{if(op<=.01)return'';const q=fs*z,sub=str.replace(/([\^_])\{([^}]*)\}/g,(m,k,v)=>`<tspan dy="${n(k==='^'?-q*.36:q*.2)}" font-size="${n(q*.72)}">${v}</tspan><tspan dy="${n(k==='^'?q*.36:-q*.2)}" font-size="${n(q)}">\u200b</tspan>`),at=`x="${n(px)}" y="${n(y)}" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="${n(q)}" font-weight="${wt}" text-anchor="${an}"`;return `<g ${a(op)}>${halo?`<text ${at} stroke="${c.bg}" stroke-width="7" stroke-linejoin="round" fill="${c.bg}" aria-hidden="true">${sub}</text>`:''}<text ${at} fill="${f}">${sub}</text></g>`};
 const ln=(x1,y1,x2,y2,f,k,op=1,d='')=>op>.01?`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${f}" stroke-width="${k}" stroke-linecap="${d?'butt':'round'}" ${d?`stroke-dasharray="${d}"`:''} ${a(op)}/>`:'';
 const dot=(px,y,q,f,op=1)=>op>.01?`<circle cx="${n(px)}" cy="${n(y)}" r="${n(q)}" fill="${f}" ${a(op)}/>`:'';
 const cv=(f,q,col,k,op=1)=>{if(op<=.01||q<=.004)return'';let d='';for(let j=0;j<=140;j++){const u=q*j/140;d+=(j?'L':'M')+n(X(u))+' '+n(Y(f(u)))}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(k)}" stroke-linecap="round" stroke-linejoin="round" ${a(op)}/>`};
 const G=u=>s.F+(s.A-s.F)*Math.exp(-u/s.T),k=s.A-s.F;let out='';
 for(let v=-2;v<=5;v++)if(v)out+=ln(L,Y(v),R,Y(v),c.grid,1.5)+tx(L-fs*.8,Y(v)+fs*.35,(v<0?'−':'')+Math.abs(v),{an:'end',wt:600,halo:0});
 for(let j=1;j<=5;j++)out+=ln(X(j/2),T,X(j/2),B,c.grid,1.5);
 out+=ln(L,Y(0),R,Y(0),c.ink,3.5)+ln(L,B,L,T-fs*.5,c.ink,3.5)+tx(L+fs*.6,T-fs*.2,'x')+tx(L-fs*.8,Y(0)+fs*.35,'0',{an:'end',wt:600,halo:0})+tx(R,Y(0)+fs*1.35,'t, seconds',{an:'end'});
 for(let j=1;j<=5;j++)out+=ln(X(j/2),Y(0)-6,X(j/2),Y(0)+6,c.ink,3)+tx(X(j/2),B+fs*1.45,(j/2).toFixed(1),{an:'middle',wt:600,halo:0});
 out+=ln(L,Y(s.F),R,Y(s.F),c.or,w,s.fl)+tx(R-6,Y(s.F)+(k>0?fs*1.35:-fs*.6),'final value',{an:'end',f:c.ot,op:s.fl*(s.fn||0)});
 if(s.gap>.01)out+=ln(L,Y(s.F),L,Y(s.F)+(Y(s.A)-Y(s.F))*s.gap,c.blue,w*1.6)+(Math.abs(k)>.6?tx(L+fs*.8,s.kr?(k>0?Y(s.A)-fs*.6:Y(s.A)+fs*1.3):(Y(s.F)+Y(s.A))/2+fs*.35,'K = '+num(k),{f:c.blue,op:s.kn??1,z:1.15}):'');
 out+=cv(u=>s.T*(-k/s.T)*Math.exp(-u/s.T),2.5*(s.ck||0),c.vio,w,Math.min(1,(s.ck||0)*3))+(s.ck?tx(X(.62),Y(-.62)+fs*1.2,s.T+' dx/dt',{f:c.vio,op:s.ck})+tx(X(.33),Y(G(.33))-fs*.7,'x',{f:c.red,op:s.ck,z:1.2})+tx(X(1.35),Y(s.F)-fs*.6,'their sum: '+num(s.F),{f:c.ot,op:s.ck}):'');
 out+=cv(G,2.5*s.sol,c.red,w*1.25);
 if(s.tc>.01){const v=G(s.T),up=k>0;out+=ln(X(s.T),Y(s.F),X(s.T),Y(s.A),c.ink,3,s.tc,'3 6')+(s.half?'':ln(X(s.T),Y(s.F),X(s.T),Y(v),c.blue,w*1.2,s.tc))+dot(X(s.T),Y(v),w*1.8,c.red,s.tc)+(s.tl?tx(X(s.T)+fs*.8,Y(v)+(up?-fs*1.1:fs*1.6),s.tl[0],{op:s.tc,z:1.1})+(s.tl[1]?tx(X(s.T)+fs*.8,Y(v)+(up?fs*.35:fs*3.05),s.tl[1],{op:s.tc,f:s.half?c.ink:c.blue,z:s.half?1:1.05}):''):'')}
 out+=dot(L,Y(s.A),w*1.9,c.red,s.dot);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${out}</svg>`}

/* ---------- second example ---------- */
const M=[['m1',`2 ${DX} + 8${x} = 12,&ensp;${r(X0)} = 3.5`],['m2',`0.25 ${DX} + ${x} = 1.5`],['m3',`${TC} = 0.25 s,&ensp;${o(XF)} = 1.5`],['m4',`${i('s')} = −1/0.25 = −4`],['m5',`${b(K)} = 3.5 − 1.5 = 2`],['m6',`${x} = [1.5 + 2${E4}] ${i('u')}(${t})`],['m7',`check:&ensp;${DX} = −8${E4}`],['m8',`0.25(−8${E4}) + 1.5 + 2${E4} = 1.5`]];
const Z2={T:.25,F:1.5,A:3.5,fl:0,dot:0,gap:0,kn:1,sol:0,ck:0,tc:0};
const S2=[
['A second example: 2 <i>dx/dt</i> plus 8<i>x</i> equals 12, and <i>x</i> starts at 3.5.','A second example. 2, dee ex by dee tee, plus 8 ex, equals 12, and ex starts at 3.5.',[p('a','','2 '+DX+' + 8'+x+' = 12'),p('i','r',X0+' = 3.5')],'a i','m1',{dot:1}],
['<i>x</i> has an 8 in front, so divide every term by 8.','Ex has an 8 in front, so divide every term by 8.',[p('a','','0.25 '+DX+' + '+x+' = '+o('1.5'))],'a','m2',{dot:1}],
['Now the time constant is 0.25 seconds, and the final value is 1.5, below the start.','Now the time constant is 0.25 seconds, and the final value is 1.5, below the start.',[`<span>${p('t','','0.25')} ${DX} + ${x} = ${p('f','o','1.5')}</span>`],'t f','m3',{dot:1,fl:1},{fl:[2300,900]}],
['<i>s</i> is negative 1 over 0.25, which is negative 4.','Ess is negative 1 over 0.25, which is negative 4.',[p('a','',i('s')+' = −'+fr('1','0.25')+' = −4')],'a','m4',{dot:1,fl:1}],
['<i>K</i> is 3.5 minus 1.5, which is 2: positive, because <i>x</i> starts above its final value.','Kay is 3.5 minus 1.5, which is 2. Positive, because ex starts above its final value.',[p('a','b',K+' = 3.5 − 1.5 = 2')],'a','m5',{dot:1,fl:1,gap:1}],
['So <i>x</i> is [1.5 + 2<i>e</i><sup>−4<i>t</i></sup>] <i>u</i>(<i>t</i>), and it falls.','So ex is 1.5, plus 2, ee to the negative 4 tee, all times you of tee, and it falls.',[p('a','r',x+' = [1.5 + 2'+E4+'] '+i('u')+'('+t+')')],'a','m6',{dot:1,fl:1,gap:1,kn:0,sol:1},{sol:[600,3400]},{sol:0}],
['To check it, take the derivative: −8<i>e</i><sup>−4<i>t</i></sup>.','To check it, take the derivative. Negative 8, ee to the negative 4 tee.',[p('a','',DX+' = (−4)(2)'+E4+' = −8'+E4)],'a','m7',{dot:1,fl:1,sol:1}],
['Put both into the divided equation: the exponentials cancel, and 1.5 is left, its right side.','Put both into the divided equation. The exponentials cancel, and 1.5 is left, its right side.',[p('a','','−2'+E4+' + 1.5 + 2'+E4+' = '+o('1.5'))],'a','m8',{dot:1,fl:1,sol:1,ck:1},{ck:[700,1500]}],
['After one time constant, 37 percent of the gap is left, so <i>x</i> is 2.24.','After one time constant, 37 percent of the gap is left, so ex is 2.24.',[p('a','',x+'(0.25) = 1.5 + 2'+ex('−1')+' = 2.24')],'a','m6',{dot:1,fl:1,sol:1,tc:1}]];

/* ---------- what we determined ---------- */
const FACTS=[
['f1','First make <i>x</i> stand alone. Then the number in front of the derivative is the time constant, and the right side is the final value.','First make ex stand alone. Then the number in front of the derivative is the time constant, and the right side is the final value.'],
['f2','The solution has two parts: homogeneous and particular.','The solution has two parts, homogeneous and particular.'],
['f3','With zero on the right side, an exponential fits, and the characteristic equation gives <i>s</i>.','With zero on the right side, an exponential fits, and the characteristic equation gives ess.'],
['f4','With a constant on the right side, the particular part is the final value.','With a constant on the right side, the particular part is the final value.'],
['f5','The start gives <i>K</i>: the start minus the final value.','The start gives kay, the start minus the final value.'],
['f6','With a positive time constant, the gap shrinks to 37 percent in each time constant, so <i>x</i> settles at the final value.','With a positive time constant, the gap shrinks to 37 percent in each time constant, so ex settles at the final value.'],
['f7','Another way is to separate the variables: put <i>x</i> on one side and <i>t</i> on the other, and integrate. It gives the same answer.','Another way is to separate the variables. Put ex on one side and tee on the other, and integrate. It gives the same answer.']];
const G1=`${TC} ${DX} + ${x} = ${XF}`,G7=`${x}(${t}) = ${XF} + [${X0} − ${XF}] ${eT}`,V1=`∫ ${fr(i('dx'),x+' − '+XF)} = −∫ ${fr(dt,TC)}`,V2=`ln |${x} − ${XF}| = −${t}/${i('T')}<sub>C</sub> + constant`,V3=`${x} = ${XF} + ${K}${eT}`;
const KEY=[['k1',G1],['k2',`${x} = ${XH} + ${XP}`],['k3',`${TC} ${i('s')} + 1 = 0`],['k4',`${i('s')} = −1/${TC}`],['k5',`${XH} = ${K}${eT}`],['k6',`${XP} = ${XF}`],['k7',`${K} = ${X0} − ${XF}`],['k8',G7]];
const S5=[[0,[p('a','',G1)],'k1'],[1,[p('a','',KEY[1][1])],'k2'],[2,[p('a','',KEY[2][1]),p('a','',i('s')+' = −'+fr('1',TC))],'k3 k4 k5'],[3,[p('a','',KEY[5][1])],'k6'],[4,[p('a','',KEY[6][1])],'k7'],[5,[p('a','',G7)],'k8'],[6,[p('a','',V1),p('a','',V3)],'']].map(([j,e,l])=>[FACTS[j][1],FACTS[j][2],e,'a',l,{},{},{},FACTS[j][0]]);

/* ---------- one small player for both narrated screens ---------- */
const players=[],voiceOn=()=>$('voice').getAttribute('aria-pressed')!=='false',calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function player(sec,S,{lines,title,build,zero,clips}){
 const q=c=>sec.querySelector(c),P={k:0,playing:false,sec},st=[];let cur={...zero,...S[0][5]},tok=0,raf=0,timer=0,touched=false;
 const paint=()=>{if(!zero)return;const g=q('.g'),W=g.clientWidth,H=g.clientHeight;if(!W||!H)return;mk(g,plot({...cur,tl:P.k===S.length-1?['x = 2.24','37 % of the gap is left']:null},W,H,theme()))};
 const fit=()=>{const d=q('.d'),h=q('.mid').clientHeight;let z=innerWidth<=820?20:Math.max(16,Math.min(27,(h-26)/8/2.1));d.style.setProperty('--ds',z+'px');for(let j=0;j<12&&z>14&&[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1);j++){z-=1;d.style.setProperty('--ds',z+'px')}};
 const words=()=>{const s=S[P.k],lit=touched||build,on=lit?s[4].split(' '):[],first=id=>S.findIndex(z=>z[4].split(' ').includes(id));
  mk(q('.eq'),s[2].map(z=>`<span>${z}</span>`).join(''));q('.eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit&&s[3].split(' ').includes(e.dataset.k)));
  mk(q('.d'),`<h2>${title}</h2>`+lines.filter(l=>!build||first(l[0])<=P.k).map(l=>`<div class="${on.includes(l[0])?'lit':''}"><span>${l[1]}</span></div>`).join(''));fit();
  if(q('.say'))mk(q('.say'),`<span>${s[0]}</span>`);q('.pos').textContent=`Sentence ${P.k+1} of ${S.length}`;sec.querySelectorAll('[data-f]').forEach(e=>e.classList.toggle('lit',lit&&e.dataset.f===s[8]));
  q('.back').disabled=P.k===0;q('.next').disabled=P.k===S.length-1};
 const scene=()=>{if(!zero)return;const s=S[P.k],to={...zero,...s[5]},an=s[6]||{},from={...cur,...(s[7]||{})};cancelAnimationFrame(raf);if(calm){cur=to;return paint()}
  const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));const f=now=>{const z={};for(const c in to){const [dl,du]=an[c]||[0,800],u=Math.max(0,Math.min(1,(now-t0-dl)/du));z[c]=from[c]+(to[c]-from[c])*ease(u)}cur=z;paint();if(now-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
 const label=()=>{q('.play').textContent=P.playing?'Pause':P.k===S.length-1&&touched?'Play again':'Play';q('.voice').textContent=voiceOn()?'Voice on':'Voice off';q('.voice').setAttribute('aria-pressed',voiceOn())};
 const UI=playerUI(q('.ctl'));   /* site: progress bar and voice note (page_start/start.js) */
 const halt=()=>{tok++;clearTimeout(timer);hushClip(P);uiStop(UI)};
 const step=()=>{touched=true;const me=++tok,s=S[P.k],n=s[1].split(' ').length,min=Math.max(0,...Object.values(s[6]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
  const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(P.k<S.length-1){P.k++;step()}else{P.playing=false;label()}},Math.max(450,min-(performance.now()-t0)))};
  if(voiceOn()){sayWhole(UI,clips[P.k],P,()=>me===tok,go,fin,()=>{go();halt();P.playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*380+700);timer=setTimeout(fin,n*380+700)}};
 P.stop=()=>{if(P.playing){halt();P.playing=false;label()}};P.yield=P.stop;
 P.to=j=>{if(P.playing)halt();touched=true;P.k=Math.max(0,Math.min(S.length-1,j));if(P.playing)step();else{words();scene();label()}};
 P.redo=()=>{label();if(P.playing){halt();step()}};P.paint=()=>{fit();paint()};P.label=label;P.state=()=>({k:P.k,playing:P.playing,cur});P.S=S;
 q('.play').onclick=()=>{if(P.playing){halt();P.playing=false}else{if(P.k===S.length-1&&touched){P.k=0;cur={...zero}}else if(P.k===0)cur={...zero};P.playing=true;step()}label()};
 q('.back').onclick=()=>P.to(P.k-1);q('.next').onclick=()=>P.to(P.k+1);q('.voice').onclick=()=>$('voice').click();
 words();label();paint();if(window.ResizeObserver)new ResizeObserver(P.paint).observe(q('.mid'));players.push(P);return P}

mk($('facts'),FACTS.slice(0,6).map(f=>`<li data-f="${f[0]}">${f[1]}</li>`).join(''));$('other').dataset.f='f7';mk($('other'),`<h3>Another way</h3><p>${FACTS[6][1].replace('Another way is to separate the variables: put','Separate the variables: put')}</p><p class="m">${V1}</p><p class="m">${V2}</p><p class="m">${V3}</p>`);
const two=player($('two'),S2,{lines:M,title:'Second example',build:true,zero:Z2,clips:CLIPS[1]}),sum=player($('sum'),S5,{lines:KEY,title:'Key equations',build:false,zero:null,clips:CLIPS[2]});

/* ---------- the student's own graph ---------- */
const R=['rT','rF','rA'].map($);
function drive(){const [T,F,A]=R.map(e=>+e.value),k=A-F,x1=F+k*Math.exp(-1),ab=Math.abs(k)===1?'':num(Math.abs(k)),eq=k?(F?`${x} = [${num(F)+(k<0?' − ':' + ')}${ab}${ex(`−${t}/${num(T)}`)}] ${i('u')}(${t})`:`${x} = ${k<0?'−':''}${ab}${ex(`−${t}/${num(T)}`)} ${i('u')}(${t})`):`${x} = ${num(F)} ${i('u')}(${t})`;
 $('oT').textContent=num(T)+' s';$('oF').textContent=num(F);$('oA').textContent=num(A);
 mk($('you').querySelector('.eq'),`<span>${p('q','',`${num(T)} ${DX} + ${x} = ${o(num(F))}`)}</span><span>${p('i','r',`${X0} = ${num(A)}`)}</span><span>${p('s','',eq)}</span>`);
 mk($('ys'),[`${i('s')} = −1/${num(T)} = ${num(-1/T)}`,`${b(K)} = ${num(A)} − ${F<0?'('+num(F)+')':num(F)} = ${num(k)}`,`${x}(${num(T)}) = ${num(x1)}`].map(h=>`<div><span>${h}</span></div>`).join(''));
 const g=$('you').querySelector('.g'),W=g.clientWidth,H=g.clientHeight;if(W&&H)mk(g,plot({T,F,A,fl:1,fn:1,dot:1,gap:1,kr:1,sol:1,tc:Math.abs(k)>.2?1:0},W,H,theme()));
 const h=$('you').querySelector('.mid').clientHeight;$('ys').style.setProperty('--ds',(innerWidth<=820?20:Math.max(17,Math.min(25,h/24)))+'px')}
R.forEach(e=>e.oninput=drive);if(window.ResizeObserver)new ResizeObserver(drive).observe($('you').querySelector('.mid'));

/* ---------- practice and the worksheet ---------- */
const Q=[
{t:'Start below',q:`<p class="m">0.2 ${DX} + ${x} = 4</p><p class="m">${X0} = 1</p>`,at:'0.4',v:[.2,4,-3,4-3*Math.exp(-2)],sol:[`${x} already stands alone`,`${TC} = 0.2 s and ${XF} = 4`,`${K} = 1 − 4 = −3`,`${x} = [4 − 3${ex('−5'+t)}] ${i('u')}(${t})`,`${x}(0.4) = 4 − 3${ex('−2')} = 3.59`],hint:['Read it straight off: x already stands alone.','It is the right side.','K is the start minus the final value.','How many time constants is 0.4 seconds?']},
{t:'Divide first',q:`<p class="m">3 ${DX} + 6${x} = 6</p><p class="m">${X0} = 4</p>`,at:'0.25',v:[.5,1,3,1+3*Math.exp(-.5)],sol:[`Divide by 6:&ensp;0.5 ${DX} + ${x} = 1`,`${TC} = 0.5 s and ${XF} = 1`,`${K} = 4 − 1 = 3`,`${x} = [1 + 3${ex('−2'+t)}] ${i('u')}(${t})`,`${x}(0.25) = 1 + 3${ex('−0.5')} = 2.82`],hint:['Divide every term by 6 first.','Divide the right side by 6 too.','K is the start minus the final value.','Put t = 0.25 into your x(t).']},
{t:'Read it from the graph',q:`<p class="m">${x} solves ${TC} ${DX} + ${x} = ${XF}</p><div class="pg" id="pg" role="img" aria-label="Graph: x starts at −1, passes 1.53 at 0.4 seconds and settles at 3"></div>`,at:'0.8',v:[.4,3,-4,3-4*Math.exp(-2)],sol:[`${x} settles at 3, so ${XF} = 3`,`${K} = −1 − 3 = −4`,`63.2 % of the way up is −1 + 0.632(4) = 1.53`,`${x} is there at 0.4 s, so ${TC} = 0.4 s`,`The equation:&ensp;0.4 ${DX} + ${x} = 3`,`${x} = [3 − 4${ex('−2.5'+t)}] ${i('u')}(${t})`,`${x}(0.8) = 3 − 4${ex('−2')} = 2.46`],hint:['When has x covered 63 percent of the way from −1 to 3?','Where does x settle?','K is the start minus the final value.','0.8 seconds is two time constants.']}];
const NAMES=[TC+' (sec)',XF,K];
mk($('qs'),Q.map((z,j)=>`<div class="q"><h3>${j+1}. ${z.t}</h3>${z.q}${[0,1,2,3].map(n=>`<label for="a${j}${n}"><span class="m">${n<3?NAMES[n]:`${x}(${z.at})`}</span><input id="a${j}${n}" inputmode="text" autocomplete="off" size="7"><em id="r${j}${n}" aria-live="polite"></em></label>`).join('')}<label class="w" for="a${j}4"><span class="m">${x}(${t}) =</span><input id="a${j}4" autocomplete="off" placeholder="write it out"></label><p class="bt"><button data-c="${j}">Check</button><button data-s="${j}" aria-expanded="false">Show solution</button></p><p class="hint" id="h${j}" aria-live="polite"></p><div class="sol" id="s${j}" hidden>${z.sol.map(h=>`<p>${h}</p>`).join('')}</div></div>`).join(''));
const read=e=>{const s=e.value.trim().replace(/[−–]/g,'-').replace(',','.').replace(/[a-z\s]+$/i,'');return s===''||isNaN(+s)?NaN:+s},good=(j,n)=>Math.abs(read($(`a${j}${n}`))-Q[j].v[n])<=Math.max(.02*Math.abs(Q[j].v[n]),.006);
document.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{const j=+e.dataset.c;let bad=-1;for(let n=0;n<4;n++){const f=$(`a${j}${n}`),g=good(j,n),m=$(`r${j}${n}`),empty=!f.value.trim();m.textContent=empty?'':g?'Right':'Look again';m.className=g?'ok':'no';if(!g&&bad<0)bad=n}$('h'+j).textContent=bad<0?'All four are right.':($(`a${j}${bad}`).value.trim()?'':'Next: ')+Q[j].hint[bad]});
document.querySelectorAll('[data-s]').forEach(e=>e.onclick=()=>{const s=$('s'+e.dataset.s);s.hidden=!s.hidden;e.textContent=s.hidden?'Show solution':'Hide solution';e.setAttribute('aria-expanded',!s.hidden)});
const KEYN='c25b-first-order-worksheet',FIELDS=[...document.querySelectorAll('#work input,#work textarea')];
try{const s=JSON.parse(localStorage.getItem(KEYN)||'{}');FIELDS.forEach(e=>{if(typeof s[e.id]==='string')e.value=s[e.id]})}catch(e){}
$('work').addEventListener('input',e=>{const m=$('r'+e.target.id.slice(1));if(m&&/^a\d[0-3]$/.test(e.target.id))m.textContent='';try{localStorage.setItem(KEYN,JSON.stringify(Object.fromEntries(FIELDS.map(f=>[f.id,f.value]))))}catch(e){}});
const small=()=>{const g=$('pg'),W=g.clientWidth;if(W)mk(g,plot({T:.4,F:3,A:-1,fl:1,dot:1,gap:0,sol:1,tc:1,half:1,small:1,tl:['0.4 s, 1.53','']},W,g.clientHeight,theme()))};
if(window.ResizeObserver)new ResizeObserver(small).observe($('pg'));
const SAVE_KEEP_MS=60000;   /* ms the saved file's link is kept before it is released */
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PLAIN=['0.2 dx/dt + x = 4, x(0) = 1','3 dx/dt + 6x = 6, x(0) = 4','From the graph: starts at −1, passes 1.53 at 0.4 s, settles at 3'];
/* The saved worksheet is its own small page; its style tag is written \x3cstyle> (the same characters) so that no scan of this
   page takes it for a style block of the lecture. */
const sheet=()=>`<!doctype html><html lang="en"><meta charset="utf-8"><title>First-order worksheet</title>\x3cstyle>body{font:16px/1.5 Arial,sans-serif;max-width:760px;margin:30px auto;padding:0 16px}td,th{border:1px solid #444;padding:6px 10px;text-align:left}table{border-collapse:collapse}\x3c/style><h1>Solving a first-order differential equation: worksheet</h1><p>Name: ${esc($('wn').value)}<br>Section: ${esc($('ws').value)}<br>Date: ${esc($('wd').value)}</p>${Q.map((z,j)=>`<h2>${j+1}. ${PLAIN[j]}</h2><table><tr><th>Quantity</th><th>Answer</th><th>Check</th></tr>${['Time constant, s','Final value','K',`x(${z.at})`].map((q,n)=>`<tr><td>${q}</td><td>${esc($(`a${j}${n}`).value)}</td><td>${$(`a${j}${n}`).value.trim()?good(j,n)?'right':'not right':'blank'}</td></tr>`).join('')}<tr><td>x(t)</td><td>${esc($(`a${j}4`).value)}</td><td></td></tr></table>`).join('')}<h2>Put your answer to problem 2 back into 3 dx/dt + 6x. What is left, and why?</h2><p>${esc($('wx').value).replace(/\n/g,'<br>')}</p></html>`;
$('save').onclick=async()=>{const n=$('note'),name='first-order-worksheet.html',data=sheet();n.textContent='';try{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:'text/html'}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),SAVE_KEEP_MS);n.textContent='Look in your downloads for '+name+'. Upload it in Harvey.'}catch(e){n.textContent='The file was not saved here. Your answers are still on this page.'}};

/* ---------- moving around the page ---------- */
const SEC=['lecture','two','you','work','sum'].map($),nav=[...document.querySelectorAll('nav button')];let here='lecture',busy=false,was=-1;
const quiet=keep=>{if(busy)return;busy=true;if(keep!=='lecture'&&$('play').textContent==='Pause')$('play').click();players.forEach(P=>{if(P.sec.id!==keep)P.stop()});busy=false};
nav.forEach((e,j)=>e.onclick=()=>{quiet(SEC[j].id);if(j)SEC[j].scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});else scrollTo({top:0,behavior:calm?'auto':'smooth'})});
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('main');if(s&&e.target.closest('.ctl')&&!busy)quiet(s.id)},true);
$('voice').addEventListener('click',()=>players.forEach(P=>P.redo()));
/* back to the lecture: the lecture keeps its step, so Play goes on from the sentence the student left */
const home=()=>{nav[0].onclick();$('play').focus({preventScroll:true})};document.querySelectorAll('.home').forEach(e=>e.onclick=home);
/* when the bar takes two rows, only the row with the part buttons stays on screen, and parts stop just under it */
const bar=()=>{const h=document.querySelector('header'),nv=nav[0].parentNode,y=nv.offsetTop>30?nv.offsetTop-6:0;h.style.top=-y+'px';const m=h.offsetHeight-y;if(m>0)SEC.forEach(s=>s.style.scrollMarginTop=m+'px')};bar();addEventListener('resize',bar);
const where=()=>{const m=innerHeight*.45;let j=0;SEC.forEach((s,n)=>{if(s.getBoundingClientRect().top<m)j=n});here=SEC[j].id;nav.forEach((e,n)=>{e.classList.toggle('on',n===j);e.setAttribute('aria-current',n===j)});const nv=nav[0].parentNode;if(j!==was){was=j;if(nv.scrollWidth>nv.clientWidth)nv.scrollLeft=j?nav[j].offsetLeft-nav[0].offsetWidth-8:0}};
addEventListener('scroll',where,{passive:true});addEventListener('resize',where);where();
addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;const f=e.target.matches&&e.target.matches('input,textarea');if(f||here!=='lecture')e.stopImmediatePropagation();if(!f){const P=players.find(z=>z.sec.id===here);if(P)P.to(P.k+(e.key==='ArrowRight'?1:-1))}},true);
new MutationObserver(()=>{players.forEach(P=>P.paint());drive();small()}).observe(root,{attributes:true,attributeFilter:['data-theme']});
drive();small();
})();
// ── END EXAMPLE 2, YOUR GRAPH, PRACTICE AND SUMMARY ─────────────────────────────────────────────────
