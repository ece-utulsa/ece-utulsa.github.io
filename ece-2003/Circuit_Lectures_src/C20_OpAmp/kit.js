// ── EQUATION PIECES AND DRAWING KIT ──────────────────────────────────────────────────────────────
/* The played page's equation pieces, colours and kit(): every circuit on the page, the redrawn schematics included, is drawn from coordinates with these parts (C20b reuses them). */
const $=i=>document.getElementById(i),root=document.documentElement;
/* ---------- equation pieces ---------- */
const i=s=>`<i>${s}</i>`,sb=(a,b)=>`<i>${a}</i><sub>${b}</sub>`,fr=(a,b)=>`<span class="fr"><b>${a}</b><b>${b}</b></span>`,p=(k,c,h)=>`<span class="p ${c}" data-k="${k}">${h}</span>`;
const b=h=>`<span class="b">${h}</span>`,r=h=>`<span class="r">${h}</span>`;
const VN=b(sb('v','n')),VP=b(sb('v','p')),VO=b(sb('v','o')),VS=b(sb('v','s')),VCC=b(sb('V','CC')),I=r(i('i')),IF=r(sb('i','f')),IN=r(sb('i','n')),IP=r(sb('i','p')),RR=sb('R','i'),RO=sb('R','o'),NN='<span class="v">N</span>',INF='∞',RI=sb('R','in'),RF=sb('R','f'),A=i('A');
/* ---------- the circuit, drawn from coordinates ---------- */
const PAL={light:{ink:'#101418',grid:'#9aa4af',bg:'#fff',blue:'#0a3dff',or:'#c94700',red:'#e00014',vio:'#8a14d6',gr:'#00803c',tri:'#eef2ff'},dark:{ink:'#f4f6f8',grid:'#6d7986',bg:'#0c1016',blue:'#6ea2ff',or:'#ffa650',red:'#ff5a5a',vio:'#d08cff',gr:'#4fd08a',tri:'#18233a'}};
/* the drawing kit every circuit uses. K.dim fades the words, K.fs is the type size */
function kit(th,fs0=23){
 const c=PAL[th],n=v=>v.toFixed(1),cl=v=>Math.max(0,Math.min(1,v)),a=k=>`opacity="${cl(k).toFixed(3)}"`,K={dim:1,fs:fs0};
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
 const flow=(q,u,op=1,k=13)=>u<=.01?'':`<path class="flow" d="${pd(cut(q,u))}" fill="none" stroke="${c.red}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 40" data-delay="-${(performance.now()%1300)|0}ms" ${a(op)}/>`;
 const gnd=(x,y,op=1)=>op<=.01?'':`<g ${a(op)}>`+wire([[x-24,y],[x+24,y]])+wire([[x-15,y+10],[x+15,y+10]])+wire([[x-6,y+20],[x+6,y+20]])+'</g>';
 const tri=(x,y,wd,h,op)=>op<=.01?'':`<path d="M${n(x)} ${n(y-h/2)}L${n(x)} ${n(y+h/2)}L${n(x+wd)} ${n(y)}Z" fill="${c.tri}" stroke="${c.ink}" stroke-width="6" stroke-linejoin="round" ${a(op)}/>`;
 const wrap=(q,W,H)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${n(W)}" height="${n(H)}" viewBox="0 0 ${n(W)} ${n(H)}">${q}</svg>`;
 return Object.assign(K,{c,n,cl,a,tx,wire,dot,arrow,hl,zig,flow,gnd,tri,cut,pd,wrap})}
// ── END EQUATION PIECES AND DRAWING KIT ──────────────────────────────────────────────────────────
