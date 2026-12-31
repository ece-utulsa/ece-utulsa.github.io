// ── PLAYER, SLIDERS, PROBLEMS AND SUMMARY ────────────────────────────────────────────────────────
/* The played page's player (recorded clips in place of live speech), the Move it lab, the four problems, the work kept in this browser, and the Summary. */
/* ---------- player ---------- */
const CH=[{name:'Inverting',parts:PARTS,D,S,Z,draw:graph},SUM,NONI,FOLL,DIFF,TWO];
/* site: one recorded clip per sentence (CLIPS, from build.py), and the sentence count across the six chapters for the off-screen counter */
if(CLIPS.length!==CH.length||CH.some((x,j)=>CLIPS[j].length!==x.S.length))throw new Error('C20: the clips do not match the sentences');
const OFF=CH.map((x,j)=>CH.slice(0,j).reduce((t,y)=>t+y.S.length,0)),TOTAL=OFF[CH.length-1]+CH[CH.length-1].S.length,OWNER={yield(){}};
let ci=0,C0=CH[0],k=0,cur={...Z,...S[0][6]},playing=false,voice=true,tok=0,raf=0,timer=0,last='';
const theme=()=>root.dataset.theme==='dark'?'dark':'light';
const paint=()=>{const g=$('g'),W=g.clientWidth,H=g.clientHeight;if(!W||!H)return;mk(g,C0.draw(cur,C0.wide&&innerWidth<=820?Math.max(W,740):W,H,theme()))};
const ease=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function scene(now){const b=C0.S[k],to={...C0.Z,...b[6]},an=b[7]||{},from={...cur,...(b[8]||{})};cancelAnimationFrame(raf);if(now||calm){cur=to;paint();return}
 const t0=performance.now(),end=Math.max(900,...Object.values(an).map(v=>v[0]+v[1]));
 const f=t=>{const s={};for(const q in to){const [dl,du,lin]=an[q]||[0,800],u=Math.max(0,Math.min(1,(t-t0-dl)/du));s[q]=from[q]+(to[q]-from[q])*(lin?u:ease(u))}cur=s;paint();if(t-t0<end+40)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function words(){const b=C0.S[k],h=b[3].join('');if(h!==last){mk($('eq'),b[3].map(x=>`<span>${x}</span>`).join(''));last=h;fitEq()}const lit=b[4].split(' ');$('eq').querySelectorAll('.p').forEach(e=>e.classList.toggle('lit',lit.includes(e.dataset.k)));
 steps();mk($('say'),`<span>${b[1]}</span>`);$('lpos').textContent='Sentence '+(OFF[ci]+k+1)+' of '+TOTAL;document.querySelectorAll('.home span').forEach(e=>e.textContent=': '+C0.name+', step '+(k+1));$('back').disabled=k===0&&!ci;{const end=k===C0.S.length-1,nx=CH[ci+1];$('next').disabled=end&&!nx;$('next').textContent=end&&nx?'Next: '+nx.name:'Next'}$('parts').querySelectorAll('button').forEach((e,j)=>e.classList.toggle('on',j===b[0]))}
/* the lines earned so far in this part; every line keeps its place, and the type is as large as the full part allows */
function steps(){const b=C0.S[k],d=$('d'),on=b[5].split(' '),all=C0.D.filter(l=>l[0]===b[0]),first=id=>C0.S.findIndex(x=>x[5].split(' ').includes(id));d.hidden=!all.length;wide(all.length);if(!all.length)return;
 mk(d,`<h2>${C0.parts[b[0]].replace('|','')}</h2>`+all.filter(l=>first(l[1])<=k).map(l=>`<div class="${on.includes(l[1])?'lit':''}"><span>${l[2]}</span></div>`).join(''));fit()}
/* a wide circuit takes the full width, with its lines in columns underneath, when it is drawn larger that way */
function wide(m0){const m=$('mid'),d=$('d'),W=m.clientWidth,H=m.clientHeight,dh=30+Math.ceil(m0/3)*46,on=!!(C0.wide&&m0&&innerWidth>820&&Math.min(W/C0.wide,(H-dh-8)/530)>Math.min((W-516)/C0.wide,H/530));m.classList.toggle('wide',on);m.classList.toggle('pan',!!C0.wide);d.style.height=on?dh+'px':'';return on}
/* a long equation gets smaller type instead of running off the screen */
function fitEq(){const e=$('eq');e.style.fontSize='';let q=parseFloat((window.getComputedStyle?getComputedStyle(e).fontSize:'')||0);for(let j=0;j<30&&q>15&&e.scrollWidth>e.clientWidth+1;j++){q-=1;e.style.fontSize=q+'px'}}
function fit(){fitEq();const d=$('d'),h=$('mid').clientHeight;if(d.hidden)return;const small=innerWidth<=820,on=wide(C0.D.filter(l=>l[0]===C0.S[k][0]).length);let q=on?21:small?20:Math.max(16,Math.min(27,(h-26)/8/2.1));d.style.setProperty('--ds',q+'px');
 for(let j=0;j<12&&q>14&&[...d.querySelectorAll('div')].some(e=>e.scrollWidth>e.clientWidth+1);j++){q-=1;d.style.setProperty('--ds',q+'px')}}
const UI=playerUI($('play').parentElement);   /* site: progress bar and voice note (page_start/start.js) */
function stop(){tok++;clearTimeout(timer);hushClip(OWNER);uiStop(UI)}
function step(){const me=++tok,b=C0.S[k],n=b[2].split(' ').length,min=Math.max(0,...Object.values(b[7]||{}).map(v=>v[0]+v[1]))+300,t0=performance.now();let begun=false,done=false;
 const go=()=>{if(begun||me!==tok)return;begun=true;words();scene()},fin=()=>{if(done||me!==tok)return;done=true;clearTimeout(timer);go();timer=setTimeout(()=>{if(me!==tok)return;if(k<C0.S.length-1){k++;step()}else if(CH[ci+1])chapter(ci+1,0,true);else{playing=false;label()}},Math.max(450,min-(performance.now()-t0)))};
 if(voice){sayWhole(UI,CLIPS[ci][k],OWNER,()=>me===tok,go,fin,()=>{go();stop();playing=false;label()});setTimeout(go,1200)}else{go();uiRead(UI,n*380+700);timer=setTimeout(fin,n*380+700)}}
const label=()=>{$('play').textContent=playing?'Pause':k===C0.S.length-1?'Play again':'Play'};
function to(j){stop();k=Math.max(0,Math.min(C0.S.length-1,j));if(playing)step();else{words();scene();label()}}
$('play').onclick=()=>{if(playing){stop();playing=false}else{if(k===C0.S.length-1){k=0;cur={...C0.Z}}else if(k===0)cur={...C0.Z};playing=true;step()}label()};
$('back').onclick=()=>back();$('next').onclick=()=>next();
const next=()=>k===C0.S.length-1?CH[ci+1]&&chapter(ci+1):to(k+1),back=()=>k===0?ci&&chapter(ci-1,CH[ci-1].S.length-1):to(k-1);
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Voice on':'Voice off';$('voice').setAttribute('aria-pressed',voice);if(playing){stop();step()}};
$('dark').onclick=()=>{const d=theme()==='light';root.dataset.theme=d?'dark':'light';keepTheme(d?'dark':'light');sync()};
const sync=()=>{const d=theme()==='dark';$('dark').textContent=d?'Light':'Dark';$('dark').setAttribute('aria-pressed',d);paint()};
/* the chapters: each one is its own circuit with its own script */
const tabs=()=>{mk($('parts'),C0.parts.map(x=>`<button>${x.split('|')[0]}</button>`).join(''));$('parts').querySelectorAll('button').forEach((e,j)=>e.onclick=()=>to(C0.S.findIndex(b=>b[0]===j)));$('ch').querySelectorAll('button[data-c]').forEach((e,j)=>{e.classList.toggle('on',j===ci);e.setAttribute('aria-current',j===ci)})};
/* fix 31 Dec 2026: the running animation of the old chapter is cancelled before cur is set, and while playing the new chapter's words and
   picture show at once (no stacked labels, no old picture left while its clip starts); Play runs on into the next chapter, drawn in from empty (fresh) */
function chapter(j,at=0,fresh=false){const run=playing;stop();cancelAnimationFrame(raf);ci=j;C0=CH[j];k=at;last='';cur=fresh?{...C0.Z}:{...C0.Z,...C0.S[k][6]};tabs();if(run){words();paint();step()}else{words();scene();label()}}
mk($('chs'),(CH.map((x,j)=>`<button data-c="${j}">${x.name}</button>`).join('')));
/* the bar stays on screen; Lecture goes back to the chapter and the step the student left */
let here='lecture';const go_=id=>$(id).scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});
$('ch').querySelectorAll('button[data-c]').forEach((e,j)=>e.onclick=()=>{const away=here!=='lecture';go_('lecture');if(j!==ci||(!away&&!playing))chapter(j)});
document.querySelectorAll('.home').forEach(e=>e.onclick=()=>go_('lecture'));
const place_=()=>{const y=$('bar').offsetHeight+innerHeight*.35;here=['sum','turn','move'].find(i=>$(i).getBoundingClientRect().top<y)||'lecture';$('ch').querySelectorAll('button[data-to]').forEach(e=>{const on=e.dataset.to===here;e.classList.toggle('on',on);e.setAttribute('aria-current',on)})};
addEventListener('scroll',place_,{passive:true});const barH=()=>{root.style.setProperty('--bar',$('bar').offsetHeight+'px');place_()};if(window.ResizeObserver)new ResizeObserver(barH).observe($('bar'));barH();
$('ch').querySelectorAll('button[data-to]').forEach(e=>e.onclick=()=>{if(playing&&e.dataset.to!=='lecture')$('play').onclick();go_(e.dataset.to)});
tabs();
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||here!=='lecture')return;if(e.key==='ArrowRight')next();else if(e.key==='ArrowLeft')back()});
addEventListener('pagehide',stop);
if(window.ResizeObserver)new ResizeObserver(()=>{fit();paint()}).observe($('g'));new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-theme']});
words();sync();
/* ---------- the sliders and the problems ---------- */
const num=(v,d=2)=>{const x=Math.round(v*10**d)/10**d;return(x<0?'−':'')+String(Math.abs(x))},clip=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
/* volts, kilohms, milliamps. When the output is at a limit, node N is found by KCL */
function solve(q0){const inv=q0.kind==='inv',g=q0.rf/q0.ri,ideal=inv?-q0.vs*g:q0.vs*(1+g),vo=clip(ideal,-q0.vc,q0.vc),vn=inv?(q0.vs*q0.rf+vo*q0.ri)/(q0.ri+q0.rf):vo*q0.ri/(q0.ri+q0.rf),i0=inv?(q0.vs-vn)/q0.ri:vn/q0.ri;return{ideal,vo,vn,i:i0,cut:Math.abs(ideal)>q0.vc+1e-9,vp:inv?0:q0.vs}}
const ON={amp:1,cf:1,out:1,sup:1,nd:1,ga:0,ok:0};
/* one op-amp circuit with values: kind inv, non, sum or dif. t = labels, u = 1 shows currents and answers */
function lab(kind,t,W,H,th,u=1){const K=kit(th,24),{c,n,tx,wire,dot,zig,gnd}=K,{N,base}=AT,B=825,S0=Math.min(W/B,H/492);let o='';
 const col=t.cut&&u>.01?c.or:c.blue,two=kind==='sum'||kind==='dif',yb=kind==='sum'?375:350,row=(x0,y,l,ly=y-28)=>wire([[x0,y],...zig(215,312,y),[N,y]])+tx(264,ly,l,{an:'middle',z:1.05}),bl={f:c.blue,z:1.05};
 o+=stage(K,ON,{rf:(kind==='dif'?'R_{2} = ':'R_{f} = ')+t.rf,lim:t.lim,vo:''});
 if(kind==='inv')o+=row(82,250,'R_{in} = '+t.ri)+wire([[82,329],[82,250]])+stand(K,82,1,365,452)+tx(130,406,'v_{s} = '+t.vs,bl);
 if(kind==='non')o+=row(40,250,'R_{in} = '+t.ri)+wire([[40,250],[40,base]])+gnd(40,base)+wire([[240,394],[240,350],[AT.A,350]])+stand(K,240,1)+tx(288,439,'v_{s} = '+t.vs,bl);
 if(two)o+=row(30,250,kind==='sum'?'R_{a} = '+t.ra:'R_{1} = '+t.r1)+row(30,yb,kind==='sum'?'R_{b} = '+t.rb:'R_{3} = '+t.r3,kind==='sum'?yb-28:398)+wire([[30,250],[30,base]])+gnd(30,base)+lie(K,105,250,1)+lie(K,105,yb,1)+tx(40,206,t.va,bl)+tx(40,kind==='sum'?yb-42:412,t.vb,bl);
 if(kind==='sum')o+=wire([[N,250],[N,yb]]);
 if(kind==='dif')o+=wire([[N,350],[AT.A,350]])+wire([[N,350],...zigv(K,N,378,462),[N,base]])+gnd(N,base)+dot(N,350,8,c.ink)+tx(388,432,'R_{4} = '+t.r4,{z:1.05});
 if(kind==='inv'||kind==='sum'){const y=kind==='inv'?430:base;o+=wire([[AT.A,350],[430,350],[430,y]])+gnd(430,y)}
 o+=nodeN(K,1);
 /* a current that is zero keeps its label and loses its arrow */
 const z0=v=>Math.abs(v)<5e-4,ar=(xm,y,l,v,below)=>z0(v)?tx(xm,y+(below?44:-31),l,{an:'middle',f:c.red,op:u}):amps(K,xm,y,l,u,{dir:v>0?1:-1,below,z:1}),fl=(z,v)=>z0(v)?'':runs(K,z,u,v<0);
 const top=[[[N,236],[N,112],[482,112]],[[602,112],[AT.O,112],[AT.O,300],[AT.B+4,300]]],in1=x0=>[[[x0,250],[215,250]],[[312,250],[N-14,250]]];
 if(t.i!==undefined&&kind==='inv')o+=fl([[[82,325],[82,250],[215,250]],in1(0)[1]],t.i)+ar(130,250,t.il,t.i)+fl(top,t.i)+ar(412,112,t.il,t.i);
 if(t.i!==undefined&&kind==='dif')o+=fl(in1(137),t.i)+ar(176,250,t.il,t.i,1)+fl(top,t.i)+ar(412,112,t.il,t.i);
 if(t.i!==undefined&&kind==='non')o+=fl([[[40,490],[40,250],[215,250]],in1(0)[1]],-t.i)+ar(124,250,t.il,-t.i)+fl(top,-t.i)+ar(412,112,t.il,-t.i);
 if(kind==='sum'&&t.ia!==undefined)o+=fl(in1(137),t.ia)+ar(176,250,t.ial,t.ia,1)+fl([[[137,yb],[215,yb]],[[312,yb],[N,yb],[N,262]]],t.ib)+ar(176,yb,t.ibl,t.ib,1)+fl(top,t.i)+ar(412,112,t.il,t.i);
 const at=(y,nm,v,f)=>{const l=nm+' = '+v,long=v.length>5;return tx(long?376:371,y,long?v:l,{f,op:u,z:long?1.05:.92})};
 if(u>.01)o+=at(234,'v_{n}',t.vn,t.cut?c.or:c.blue)+(t.vp?at(334,'v_{p}',t.vp,c.blue):'');
 o+=tx(698,340,u>.01?t.vo:'v_{o} = ?',{f:col,z:u>.01?(t.vo.length>6?1:1.1):1});
 return K.wrap(`<g transform="translate(${n((W-B*S0)/2)} ${n((H-492*S0)/2-40*S0)}) scale(${S0.toFixed(4)})">${o}</g>`,W,H)}
/* the voltage along the two resistors: always one straight line, because the current is the same in both */
const YM=20;
function lever(q0,z,W,H,th){const K=kit(th,Math.max(14,Math.min(19,W/26))),{c,tx,wire,dot}=K,f=K.fs,inv=q0.kind==='inv',x0=f*3.6,x1=W-f*5.2,xn=x0+(x1-x0)*q0.ri/(q0.ri+q0.rf),Y=v=>H/2-(H/2-f*1.7)*v/YM,lft=inv?q0.vs:0;let o='';
 o+=wire([[x0,Y(q0.vc)],[x1,Y(q0.vc)]],1,c.or,4,1,'10 8')+wire([[x0,Y(-q0.vc)],[x1,Y(-q0.vc)]],1,c.or,4,1,'10 8')+tx(x1+6,Y(q0.vc)+f*.35,'+'+num(q0.vc)+' V',{f:c.or,z:.85,op:z.cut&&z.vo>0?0:1})+tx(x1+6,Y(-q0.vc)+f*.35,'−'+num(q0.vc)+' V',{f:c.or,z:.85,op:z.cut&&z.vo<0?0:1});
 o+=wire([[x0,Y(0)],[x1,Y(0)]],1,c.ink,3)+wire([[xn,f*2.4],[xn,H-f*1.9]],1,c.grid,2);
 if(z.cut)o+=wire([[x0,Y(lft)],[x1,Y(z.ideal)]],1,c.ink,4,1,'5 9');
 o+=wire([[x0,Y(lft)],[x1,Y(z.vo)]],1,c.blue,8)+dot(x0,Y(lft),11,inv?c.blue:c.ink)+dot(xn,Y(z.vn),11,c.vio)+dot(x1,Y(z.vo),11,z.cut?c.or:c.blue);
 o+=tx(x0-f*.8,Y(lft)+f*.35,inv?num(q0.vs)+' V':'0',{an:'end',f:c.blue})+tx(x1+f*.8,Y(z.vo)+f*(!z.cut&&q0.vc-Math.abs(z.vo)<3?(z.vo>0?1.3:-.6):.35),num(z.vo)+' V',{f:z.cut?c.or:c.blue,z:1.1});
 o+=tx(xn+(xn>W*.6?-1:1)*f*.9,Y(z.vn)+(z.vo-lft>0?f*1.5:-f*.9),`N: ${num(z.vn)} V`,{an:xn>W*.6?'end':'start',f:c.vio})+tx((x0+xn)/2,H-f*.4,'R_{in}',{an:'middle',z:.9})+tx((xn+x1)/2,H-f*.4,'R_{f}',{an:'middle',z:.9})+tx(x0,f*1.1,'voltage along the two resistors',{z:.9});
 return K.wrap(o,W,H)}
/* output against source voltage: straight until a supply stops it */
function curve(q0,z,W,H,th){const K=kit(th,Math.max(14,Math.min(19,W/26))),{c,n,tx,wire,dot}=K,f=K.fs,x0=f*3.4,x1=W-f*1.6,X=v=>(x0+x1)/2+(x1-x0)/2*v/5,Y=v=>H/2-(H/2-f*1.7)*v/YM;let o='';
 for(let v=-4;v<=4;v+=2)o+=wire([[X(v),Y(-YM)],[X(v),Y(YM)]],1,c.grid,1.2)+(v?tx(X(v),Y(0)+f*1.15,num(v),{an:'middle',z:.8}):'');
 for(const v of[-10,10])o+=wire([[x0,Y(v)],[x1,Y(v)]],1,c.grid,1.2)+tx(x0-5,Y(v)+f*.3,num(v),{an:'end',z:.8});
 o+=wire([[x0,Y(q0.vc)],[x1,Y(q0.vc)]],1,c.or,4,1,'10 8')+wire([[x0,Y(-q0.vc)],[x1,Y(-q0.vc)]],1,c.or,4,1,'10 8');
 o+=wire([[x0,Y(0)],[x1,Y(0)]],1,c.ink,3)+wire([[X(0),Y(-YM)],[X(0),Y(YM)]],1,c.ink,3);
 const at=v=>solve({...q0,vs:v}).vo,g=Math.abs(at(1e-3)*1e3),b0=Math.min(5,q0.vc/g),pts=[-5,-b0,b0,5].map(v=>[X(v),Y(at(v))]);
 o+=wire(pts,1,c.blue,7)+wire([[X(q0.vs),Y(0)],[X(q0.vs),Y(z.vo)]],1,c.vio,4,1,'3 8')+dot(X(q0.vs),Y(z.vo),14,z.cut?c.or:c.blue,1,c.bg)+dot(X(q0.vs),Y(z.vo),5,c.bg);
 o+=tx(X(0)+f*.5,f*1.1,'v_{o}',{f:c.blue})+tx(x1,Y(0)-f*.6,'v_{s}',{an:'end',f:c.blue})+tx(x0-5,f*1.1,'',{});
 return K.wrap(o,W,H)}
const st={kind:'inv',vs:.8,ri:4,rf:20,vc:12},SL=[['vs','vs'],['ri','ri'],['rf','rf'],['vc','vc']];let anim=0,held='';
const uA=i0=>Math.abs(i0)<.0995?num(i0*1000,1)+' μA':num(i0,3)+' mA';
function move(){const z=solve(st),W=e=>[e.clientWidth,e.clientHeight],inv=st.kind==='inv',A1=$('ga'),A2=$('gl'),A3=$('gt'),V0=x=>num(x)+' V';
 const t={vs:V0(st.vs),ri:num(st.ri)+' kΩ',rf:num(st.rf)+' kΩ',lim:num(st.vc)+' V',i:z.i,il:uA(Math.abs(z.i)),vn:V0(z.vn),vp:inv?'':V0(st.vs),vo:V0(z.vo),cut:z.cut};
 if(A1.clientWidth)mk(A1,lab(st.kind,t,...W(A1),theme()));if(A2.clientWidth)mk(A2,lever(st,z,...W(A2),theme()));if(A3.clientWidth)mk(A3,curve(st,z,...W(A3),theme()));
 const g=fr(num(st.rf),num(st.ri)),neg=x=>x<0?`(${num(x)} V)`:`(${num(x)} V)`;mk($('eq2'),`<span>${VO} = ${inv?`−${g}`:`(1 + ${g})`} ${neg(st.vs)} = ${num(z.ideal)} V</span>${z.cut?`<span class="o">stops at ${num(z.vo)} V</span>`:''}`);
 mk($('live'),z.cut?`<span><b class="o">The output is at its limit.</b> The rules ask for ${num(z.ideal)} V, but the supply stops it at ${num(z.vo)} V. Rule 2 no longer holds: node N is at ${num(z.vn)} V, not ${num(z.vp)} V.</span>`:Math.abs(st.vs)<1e-9?'<span>With 0 V in, no current flows, and the output is 0 V.</span>':inv?`<span>Node N is held at 0 V. So ${uA(Math.abs(z.i))} flows in ${plain(RI)} and in ${plain(RF)}, and the output is ${num(z.vo)} V, between the supplies.</span>`:`<span>Node N is held at the source voltage, ${num(z.vn)} V. So ${uA(Math.abs(z.i))} flows in ${plain(RI)} and in ${plain(RF)}, and the output is ${num(z.vo)} V, between the supplies.</span>`);
 for(const[k0]of SL){$('r_'+k0).value=st[k0];$('o_'+k0).textContent=num(st[k0])+(k0==='vs'?' V':k0==='vc'?' V':' kΩ')}
 $('kinds').querySelectorAll('button').forEach(e=>{const on=e.dataset.k===st.kind;e.classList.toggle('on',on);e.setAttribute('aria-pressed',on)});keep()}
function glide(to0,ms=1100){cancelAnimationFrame(anim);const from={...st};if(calm){Object.assign(st,to0);move();return}const t0=performance.now(),f=t=>{const u=clip((t-t0)/ms,0,1),e=ms>2000?u:ease(u);for(const k0 in to0)st[k0]=u===1?to0[k0]:Math.round((from[k0]+(to0[k0]-from[k0])*e)*100)/100;move();if(u<1)anim=requestAnimationFrame(f)};anim=requestAnimationFrame(f)}
for(const[k0]of SL)$('r_'+k0).oninput=e=>{cancelAnimationFrame(anim);st[k0]=+e.target.value;move()};
$('kinds').querySelectorAll('button').forEach(e=>e.onclick=()=>{cancelAnimationFrame(anim);st.kind=e.dataset.k;move()});
$('p_ex').onclick=()=>glide(st.kind==='inv'?{vs:.8,ri:4,rf:20,vc:12}:{vs:2,ri:5,rf:10,vc:15});
$('p_eq').onclick=()=>glide({ri:10,rf:10});
$('p_cut').onclick=()=>{const g=st.rf/st.ri+(st.kind==='inv'?0:1);if(g*5<=st.vc)Object.assign(st,{rf:20,ri:4});st.vs=0;glide({vs:5},5000)};
/* drag the dot on the graph sideways, or the voltage line up and down */
for(const[id,ax]of[['gt',0],['gl',1]]){const e0=$(id),mv=e=>{const q0=e0.getBoundingClientRect(),W=q0.width,H=q0.height,f=Math.max(14,Math.min(19,W/26));let v;if(ax)v=-((e.clientY-q0.top)-H/2)/(H/2-f*1.7)*YM;else{const x0=f*3.4,x1=W-f*1.6;v=((e.clientX-q0.left)-(x0+x1)/2)/((x1-x0)/2)*5}st.vs=Math.round(clip(v,-5,5)*10)/10;move()};
 e0.onpointerdown=e=>{e.preventDefault();cancelAnimationFrame(anim);held=id;try{e0.setPointerCapture(e.pointerId)}catch(_){}mv(e)};e0.onpointermove=e=>{if(held===id)mv(e)};e0.onpointerup=e0.onpointercancel=()=>{held=''}}
/* ---- the student's four ---- */
const rd=v=>{v=String(v).replace(/\s/g,'').replace(/[−–]/g,'-').replace(/(k?Ω|[mμuµ]?[AV])$/i,'').replace(/^\+/,'');if(/^-?[\d.]+\/[\d.]+$/.test(v)){const[a0,b0]=v.split('/');return a0/b0}return/^-?(\d+\.?\d*|\.\d+)$/.test(v)?+v:NaN};
const near=(a0,b0,e=.02)=>Math.abs(a0-b0)<=Math.max(e,Math.abs(b0)*.015);
const TQ=[
 {k:'inv',t:{vs:'−0.5 V',ri:'5 kΩ',rf:'30 kΩ',lim:'12 V',i:-.1,il:'0.1 mA',vn:'0 V',vo:'3 V'},h:'Inverting amplifier',ask:`Find ${plain(I)}, from the source into node N, and the output.`,
  f:[[`${I} =`,'current i','mA',-.1],[`${VO} =`,'output voltage','V',3]],
  hint:['Steps 1 and 2 put node N at 0 V. Then the input loop gives the current from the source voltage and its resistor.','The source voltage is negative, so the current is negative. Then the output is minus the current times 30 kΩ.'],
  bad:[[v=>near(v[0],.1,.002),'Check the sign of the current. The source is at −0.5 V, below node N.'],[v=>near(v[0],-.1,.002)&&near(v[1],-3),'The current is right. The output is <b>minus</b> the current times 30 kΩ, and the current is already negative.'],[v=>near(v[0],-100,1),'That is in microamps. The box wants milliamps.'],[v=>near(v[0],-.1,.002),'The current is right. Now take it through 30 kΩ, starting from 0 V at node N.']],
  sol:[`1, 2.&ensp;${VN} = ${VP} = 0`,`3.&ensp;${I} = −0.5 V/5 kΩ = −0.1 mA`,`4.&ensp;${VO} = −(−0.1 mA)(30 kΩ) = 3 V`,`5.&ensp;−12 V &lt; 3 V &lt; 12 V`]},
 {k:'non',t:{vs:'2.5 V',ri:'3 kΩ',rf:'15 kΩ',lim:'12 V',i:2/3,il:'0.667 mA',vn:'2 V',vp:'2.5 V',vo:'12 V',cut:1},h:'Non-inverting amplifier',ask:'Find the output, and the voltage at node N. Do not skip step 5.',
  f:[[`${VO} =`,'output voltage','V',12],[`${VN} =`,'voltage at node N','V',2]],
  hint:['The gain is 1 plus 15 over 3. Then compare the answer with the supplies.','The output stops at 12 V, so rule 2 no longer holds. The 15 kΩ and the 3 kΩ now divide 12 V, and node N is between them.'],
  bad:[[v=>near(v[0],15),'15 V is what the gain asks for. Step 5: can the output get there with 12 V supplies?'],[v=>near(v[0],12)&&near(v[1],2.5),'The output is right. But rule 2 needs an output between the supplies, and this one is at its limit. Use the 12 V, the 15 kΩ and the 3 kΩ to find node N.'],[v=>near(v[0],12)&&near(v[1],10),'The output is right. Node N is the voltage across the 3 kΩ, not across the 15 kΩ.'],[v=>near(v[0],12),'The output is right. Now node N: a voltage divider from 12 V, with the 3 kΩ at the bottom.']],
  sol:[`1, 2.&ensp;${VN} = ${VP} = 2.5 V`,`3, 4.&ensp;${VO} = (1 + 15/3)(2.5 V) = 15 V`,`5.&ensp;past the supply, so ${VO} = 12 V`,`rule 2 fails, but no current enters the terminal:`,`${VN} = ${fr('3','3 + 15')} (12 V) = 2 V`]},
 {k:'sum',t:{va:'v_{a} = 0.4 V',vb:'v_{b} = −0.6 V',ra:'10 kΩ',rb:'20 kΩ',rf:'50 kΩ',lim:'15 V',ia:.04,ial:'40 μA',ib:-.03,ibl:'30 μA',i:.01,il:'10 μA',vn:'0 V',vo:'−0.5 V'},h:'Summing amplifier',ask:'Find both currents into node N, and the output.',
  f:[[`${J('a')} =`,'current from the 0.4 volt source','μA',40],[`${J('b')} =`,'current from the minus 0.6 volt source','μA',-30],[`${VO} =`,'output voltage','V',-.5]],
  hint:['Node N is at 0 V, so each current is a source voltage over its own resistor. Keep the minus sign.','Add the two currents. The sum goes through 50 kΩ, and the output is minus that drop.'],
  bad:[[v=>near(v[0],40,.5)&&near(v[1],30,.5),'The second source is negative, so its current is negative.'],[v=>near(v[0],.04,.001),'That is in milliamps. The boxes want microamps.'],[v=>near(v[0],40,.5)&&near(v[1],-30,.5)&&near(v[2],.5),'Both currents are right. Check the sign: 10 μA flows from node N toward the output, so the output is below 0 V.'],[v=>near(v[0],40,.5)&&near(v[1],-30,.5),'Both currents are right. Add them, then multiply by 50 kΩ.']],
  sol:[`1, 2.&ensp;${VN} = ${VP} = 0`,`3.&ensp;${J('a')} = 0.4 V/10 kΩ = 40 μA`,`${J('b')} = −0.6 V/20 kΩ = −30 μA`,`4.&ensp;${IF} = 40 − 30 = 10 μA`,`${VO} = −(10 μA)(50 kΩ) = −0.5 V`,`5.&ensp;−15 V &lt; −0.5 V &lt; 15 V`]},
 {k:'dif',t:{va:'v_{a} = 2 V',vb:'v_{b} = 2.4 V',r1:'5 kΩ',rf:'15 kΩ',r3:'5 kΩ',r4:'15 kΩ',lim:'15 V',i:.04,il:'40 μA',vn:'1.8 V',vp:'1.8 V',vo:'1.2 V'},h:'Difference amplifier',ask:'Find the voltage at the non-inverting terminal, and the output.',
  f:[[`${VP} =`,'voltage at the non-inverting terminal','V',1.8],[`${VO} =`,'output voltage','V',1.2]],
  hint:['Step 1 is a voltage divider: 5 kΩ and 15 kΩ across the 2.4 V source.','Both ratios are 15 over 5. So the output is 3 times the difference, 2.4 V − 2 V.'],
  bad:[[v=>near(v[1],-1.2),'The difference is the wrong way round. The source on the non-inverting side comes first.'],[v=>near(v[0],2.4),'No current goes into the op-amp, but current does flow in the 5 kΩ and 15 kΩ. They divide the 2.4 V.'],[v=>near(v[0],.6),'That is the voltage across the 5 kΩ. The terminal is at the top of the 15 kΩ.'],[v=>near(v[0],1.8),`${plain(VP)} is right. Now the output is 3 times the difference of the two sources.`]],
  sol:[`1.&ensp;${VP} = (15/20)(2.4 V) = 1.8 V`,`2.&ensp;${VN} = ${VP} = 1.8 V`,`3.&ensp;${J(1)} = (2 − 1.8) V/5 kΩ = 40 μA`,`4.&ensp;${VO} = 1.8 V − (40 μA)(15 kΩ) = 1.2 V`,`check: 3 (2.4 V − 2 V) = 1.2 V`,`5.&ensp;−15 V &lt; 1.2 V &lt; 15 V`]}];
mk($('qs'),TQ.map((q0,j)=>`<div class="q" id="q${j}"><h3>${j+1}. ${q0.h}</h3><p class="ask">${q0.ask}</p><div class="pg" role="img" aria-label="${q0.h} circuit"></div><div class="m in">${q0.f.map((f,m)=>`<span>${f[0]} <input id="i${j}_${m}" aria-label="${f[1]} in ${f[2]}" inputmode="text" autocomplete="off"> ${f[2]}</span>`).join('')}</div><div class="bt"><button data-a="c">Check</button><button data-a="h">Hint</button><button data-a="s">Show solution</button></div><p class="fb" aria-live="polite"></p><div class="sol m" hidden></div></div>`).join(''));
const okq=TQ.map(()=>0),hn=TQ.map(()=>0);
const pics=()=>TQ.forEach((q0,j)=>{const e=$('q'+j).querySelector('.pg');if(e.clientWidth)mk(e,lab(q0.k,q0.t,e.clientWidth,e.clientHeight,theme(),okq[j]))});
TQ.forEach((q0,j)=>{const R0=$('q'+j),fb=R0.querySelector('.fb'),tell=(h,k0)=>{fb.className='fb '+(k0||'');mk(fb,h)};
 R0.querySelectorAll('input').forEach(e=>{e.addEventListener('input',()=>{tell('');keep()});e.addEventListener('keydown',e1=>{if(e1.key==='Enter')R0.querySelector('[data-a=c]').click()})});
 R0.onclick=e=>{const k0=e.target.dataset&&e.target.dataset.a;if(!k0)return;
  if(k0==='h'){tell('Hint: '+q0.hint[Math.min(hn[j]++,1)]);return}
  if(k0==='s'){const d=R0.querySelector('.sol');d.hidden=!d.hidden;e.target.textContent=d.hidden?'Show solution':'Hide solution';mk(d,q0.sol.map(l=>`<p>${l}</p>`).join(''));if(!d.hidden){okq[j]=1;pics()}return}
  const v=q0.f.map((f,m)=>rd($(`i${j}_${m}`).value));if(v.some(isNaN)){tell('Put a number in every box.','no');return}
  if(q0.f.every((f,m)=>near(v[m],f[3],Math.abs(f[3])<.5?.002:.02))){okq[j]=1;pics();tell(j===1?'Yes. The output is at its limit, and node N has left 2.5 V.':'Yes. The currents and voltages are on the circuit now.','ok');return}
  const b0=q0.bad.find(x=>x[0](v));tell(b0?b0[1]:'Not yet. Go through the five steps in order, or press Hint.','no')}});
/* ---- keep the work in this browser only ---- */
let ready=false;function keep(){if(!ready)return;try{localStorage.setItem('c20v3',JSON.stringify({st,i:[...document.querySelectorAll('#qs input')].map(e=>e.value)}))}catch(_){}}
try{const v0=JSON.parse(localStorage.getItem('c20v3')||'null');if(v0){const lim={vs:[-5,5],ri:[1,20],rf:[1,50],vc:[5,18]};for(const k0 in lim)if(isFinite(v0.st[k0]))st[k0]=clip(+v0.st[k0],...lim[k0]);if(v0.st.kind==='non')st.kind='non';document.querySelectorAll('#qs input').forEach((e,j)=>e.value=(v0.i||[])[j]||'')}}catch(_){}ready=true;
$('clear').onclick=()=>{document.querySelectorAll('#qs input').forEach(e=>e.value='');TQ.forEach((q0,j)=>{okq[j]=hn[j]=0;const R0=$('q'+j);R0.querySelector('.fb').textContent='';R0.querySelector('.sol').hidden=true;R0.querySelector('[data-a=s]').textContent='Show solution'});pics();keep()};
const all=()=>{move();pics()};if(window.ResizeObserver)new ResizeObserver(all).observe($('ga'));new MutationObserver(all).observe(root,{attributes:true,attributeFilter:['data-theme']});all();
/* ---- the summary, one equation to a line ---- */
mk($('sumeq'),[['Ideal op-amp',`${IN} = 0,&ensp;${IP} = 0`],['Negative feedback, output between the supplies',`${VN} = ${VP}`],['Inverting',`${VO} = −${fr(RF,RI)} ${VS}`],['Summing',`${VO} = −(${fr(RF,R_('a'))} ${V('a')} + ${fr(RF,R_('b'))} ${V('b')} + ${fr(RF,R_('c'))} ${V('c')})`],['Non-inverting',`${VO} = (1 + ${fr(RF,RI)}) ${VP}`],['Follower',`${VO} = ${VS}`],['Difference, matched resistors',`${VO} = ${fr(R_(2),R_(1))} (${V('b')} − ${V('a')})`],['Limits',`−${VCC} ≤ ${VO} ≤ +${VCC}`]].map(x=>`<div><dt>${x[0]}</dt><dd class="m">${x[1]}</dd></div>`).join(''));
// ── END PLAYER, SLIDERS, PROBLEMS AND SUMMARY ────────────────────────────────────────────────────
