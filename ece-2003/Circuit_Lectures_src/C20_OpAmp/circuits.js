// ── SCHEMATIC PARTS FOR CHAPTERS 2-6 ─────────────────────────────────────────────────────────────
/* The played page's shared schematic parts: the op-amp stage at a fixed place (AT, stage), node N, the output scale, sources, currents, loops and place(). */
/* ---------- shared by the chapters after the first ---------- */
const V=x=>b(sb('v',x)),J=x=>r(sb('i',x)),R_=x=>sb('R',x),k_=i('k'),par=h=>`(${h})`;
/* captions use the symbol, the voice uses the name */
const TOK={vp:[VP,'the voltage at the non-inverting terminal'],vn:[VN,'the voltage at node N'],vo:[VO,'the output voltage'],vs:[VS,'the source voltage'],Rin:[RI,'the input resistor'],Rf:[RF,'the feedback resistor'],R1:[R_(1),'resistor 1'],R2:[R_(2),'resistor 2'],R3:[R_(3),'resistor 3'],R4:[R_(4),'resistor 4'],k:[k_,'kay'],va:[V('a'),'input ay'],vb:[V('b'),'input bee'],vc:[V('c'),'input see'],i:[I,'the current'],iff:[IF,'the feedback current']};
const plain=h=>h.replace(/<\/?span[^>]*>/g,'');
const show=t=>t.replace(/\{(\w+)\}/g,(m,x)=>plain(TOK[x][0])),say=t=>t.replace(/\{(\w+)\}/g,(m,x)=>TOK[x][1]).replace(/<[^>]*>/g,'').replace(/KVL/g,'Kay vee el').replace(/KCL/g,'Kay see el').replace(/op-amp/g,'op amp').replace(/: /g,'. ').replace(/\. ([a-z])/g,(m,x)=>'. '+x.toUpperCase());
/* one step of the talk: part, caption, equation pieces, lit keys, side lines, picture, timings, starting values, spoken words when they differ */
const q=(part,t,eq,lit,ids,st,tm,from,sp)=>[part,show(t),sp||say(t),eq,lit,ids,st,tm,from];
const zero=t=>Object.fromEntries(t.split(' ').map(x=>[x,0]));
const x_=h=>p('x','',h),y_=h=>p('y','',h);
const CORE='amp cf out sup ga vo ok nd z1 num sh pz pr pw';
/* the op-amp stage: the same place and size in every circuit. dx moves it right, yf is the height of the feedback path */
const AT={N:360,A:486,B:648,O:690,T:739,G:826,yn:250,yp:350,yo:300,yf:112,base:500};
function stage(K,s,{dx=0,rf='R_{f}',lim='V_{CC}',vo='v_{o}',wireOnly=0,name='A',yf=AT.yf}={}){const {tx,wire,dot,zig,tri,c,a}=K,N=AT.N+dx,A0=AT.A+dx,B0=AT.B+dx,O0=AT.O+dx,T0_=AT.T+dx,{yn,yp,yo}=AT,Z1=482+dx,Z2=602+dx,vx=566+dx;let o='';
 const w0=Math.max(0,1-wireOnly);
 o+=wire([[O0,yo],[O0,yf],[Z2,yf]],s.cf*3)+wire([[Z2,yf],[Z1,yf]],s.cf*3-1,c.ink,5,wireOnly)+(w0>.01?wire(zig(Z1,Z2,yf).reverse(),s.cf*3-1,c.ink,5,w0):'')+wire([[Z1,yf],[N,yf],[N,yn]],s.cf*3-2);
 o+=wire([[N,yn],[A0,yn]],1,c.ink,5,s.amp);
 o+=wire([[vx,254],[vx,194]],1,c.ink,5,s.sup)+wire([[vx,346],[vx,406]],1,c.ink,5,s.sup)+wire([[B0,yo],[T0_-6,yo]],1,c.ink,5,s.amp);
 o+=tri(A0,yo,162,190,s.amp)+tx(A0+14,yn+10,'−',{z:1.5,op:s.amp,halo:0})+tx(A0+14,yp+10,'+',{z:1.5,op:s.amp,halo:0})+tx(vx,yo+9,name,{z:1.35,an:'middle',op:s.amp,halo:0});
 o+=`<circle cx="${T0_}" cy="${yo}" r="7" fill="${c.bg}" stroke="${c.ink}" stroke-width="5" ${a(s.out)}/>`+dot(O0,yo,8,c.ink,s.cf*3);
 o+=tx(vx+11,190,'+'+lim,{op:s.sup,f:c.blue})+tx(vx+11,432,'−'+lim,{op:s.sup,f:c.blue})+tx((Z1+Z2)/2,yf-40,rf,{an:'middle',op:(s.cf*3-2)*w0,z:1.15});
 o+=tx(O0+8,yo+40,vo,{f:c.blue,z:vo.length>6?1.05:1.15,op:s.out});
 return o}
const nodeN=(K,s,x=AT.N,y=250,name='N')=>K.dot(x,y,11,K.c.vio,s)+K.tx(x+11,y+31,name,{op:s,z:1.3,f:K.c.vio});
/* the output on its scale, between the supplies */
function scale(K,s,dx,lim){const {tx,wire,dot,c,a}=K,gx=AT.G+dx,yo=AT.yo,d=130;if(s.ga<=.01)return'';const y=yo-d*Math.max(-1,Math.min(1,s.vo));let g=wire([[gx,yo-d],[gx,yo+d]],1,c.ink,4)+wire([[gx-16,yo-d],[gx+16,yo-d]],1,c.ink,7)+wire([[gx-16,yo+d],[gx+16,yo+d]],1,c.ink,7)+wire([[gx-10,yo],[gx+10,yo]],1,c.ink,4);
 g+=tx(gx,yo-d-16,'+'+lim,{an:'middle',z:.9,f:c.blue})+tx(gx,yo+d+34,'−'+lim,{an:'middle',z:.9,f:c.blue})+tx(gx+18,yo+8,'0',{z:.9})+tx(gx,yo-d-43,'output',{an:'middle',z:.9});
 if(Math.abs(y-yo)>1)g+=wire([[gx,yo],[gx,y]],1,c.blue,16);g+=dot(gx,y,11,c.blue);if(s.ok>.01){const v=Math.abs(y-yo)<44?yo+46:y;g+=wire([[gx+14,v-2],[gx+23,v+9],[gx+37,v-16]],s.ok,c.gr,8)}return `<g ${a(s.ga)}>${g}</g>`}
/* a source standing on the ground line, plus on top. yc is its middle, yb its ground */
const stand=(K,x,op,yc=430,yb=AT.base)=>{const {c,a,tx,wire,gnd}=K;return op<=.01?'':`<circle cx="${x}" cy="${yc}" r="36" fill="${c.bg}" stroke="${c.ink}" stroke-width="6" ${a(op)}/>`+tx(x,yc-7,'+',{an:'middle',op,z:1.05,halo:0})+tx(x,yc+25,'−',{an:'middle',op,z:1.05,halo:0})+wire([[x,yc+36],[x,yb]],1,c.ink,5,op)+gnd(x,yb,op)};
/* a source lying in a row: minus at the ground rail, plus toward the circuit */
const lie=(K,x,y,op)=>{const {c,a,tx}=K;return op<=.01?'':`<circle cx="${x}" cy="${y}" r="32" fill="${c.bg}" stroke="${c.ink}" stroke-width="6" ${a(op)}/>`+tx(x-14,y+8,'−',{an:'middle',op,halo:0})+tx(x+14,y+8,'+',{an:'middle',op,halo:0})};
const zigv=(K,x,y1,y2)=>K.zig(y1,y2,x).map(v=>[v[1],v[0]]);
/* a current: an arrow beside its wire, with its name. dir 1 is to the right */
const amps=(K,xm,y,t,op,{dir=1,below=0,z=1.05,dx=0}={})=>{const Y=y+(below?21:-22);return K.arrow(xm-23*dir,Y,xm+23*dir,Y,K.c.red,op,7)+K.tx(xm+dx,Y+(below?31:-17),t,{f:K.c.red,op,z,an:'middle'})};
/* moving charge on the wires only, never over a resistor: the pieces of one path, in order */
const runs=(K,segs,u,rev)=>{if(u<=.01)return'';const Q=rev?segs.slice().reverse().map(q=>q.slice().reverse()):segs,L=Q.map(q=>q.slice(1).reduce((t,v,j)=>t+Math.hypot(v[0]-q[j][0],v[1]-q[j][1]),0));let t=L.reduce((x,y)=>x+y,0)*u,o='';Q.forEach((q,j)=>{o+=K.flow(q,Math.min(1,t/L[j]),1,11);t-=L[j]});return o};
/* a cross on a wire that carries no current */
const none=(K,x,y,op)=>op<=.01?'':`<path d="M${x-11} ${y-11}L${x+11} ${y+11}M${x+11} ${y-11}L${x-11} ${y+11}" fill="none" stroke="${K.c.red}" stroke-width="7" stroke-linecap="round" ${K.a(op)}/>`;
/* the voltage from a wire down to ground, dashed; it breaks where it passes another wire */
const drop=(K,x,y1,op,col,gap)=>gap?K.wire([[x,y1],[x,gap-16]],1,col,5,op,'9 9')+K.wire([[x,gap+16],[x,AT.base]],1,col,5,op,'9 9'):K.wire([[x,y1],[x,AT.base]],1,col,5,op,'9 9');
/* the signs across a resistor while its loop is on: plus where the current goes in */
const signs=(K,xp,xm,y,op)=>K.tx(xp,y,'+',{an:'middle',op,z:1.05,f:K.c.blue})+K.tx(xm,y,'−',{an:'middle',op,z:1.05,f:K.c.blue});
const loop=(K,path,u,th)=>K.wire(path,u,'#ffd400',20,th==='dark'?.5:.8);
/* place a drawing of the given width in the panel; when a plot comes in underneath, the circuit moves up and shrinks */
function place(K,s,W,H,base,o,plot,{h=500,top=0,ph=250,low=0}={}){const S0=Math.min(W/base,H/h),DW=W/S0,DH=H/S0,sc=1-(1-Math.min(.78,(DH-ph)/(h-25)))*s.sh,ox=(DW-base*sc)/2,oy=((DH-(h-30))/2-30+top)*(1-s.sh)-(14-low)*s.sh;
 let g=`<g transform="translate(${K.n(ox)} ${K.n(oy)}) scale(${sc.toFixed(3)})">${o}</g>`;if(s.pz>.01)g+=`<g ${K.a(s.pz)}>${plot(DW,DH)}</g>`;return K.wrap(`<g transform="scale(${S0.toFixed(4)})">${g}</g>`,W,H)}
// ── END SCHEMATIC PARTS FOR CHAPTERS 2-6 ─────────────────────────────────────────────────────────
