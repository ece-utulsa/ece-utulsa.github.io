// ── CHAPTERS 2-6 ─────────────────────────────────────────────────────────────────────────────────
/* The played page's summing, non-inverting, follower, difference and two-op-amp chapters, each with its parts, side lines, sentences and redrawn schematic (draw). */
/* ========== summing amplifier ========== */
const SUM=(()=>{
const IA=J('a'),IB=J('b'),IC=J('c'),VA=V('a'),VB=V('b'),VC=V('c'),RA=R_('a'),RB=R_('b'),RC=R_('c'),SW=w;
const parts=['Circuit','Steps 1, 2','Step 3|: currents','Step 4|: KCL at N','Example','One at a time'];
const D=[
[1,'a1',`1.&ensp;${VP} = 0`],[1,'a2',`2.&ensp;${VN} = ${VP} = 0`],
[2,'b1',`−${VA} + ${IA} ${RA} + ${VN} = 0`],[2,'b2',`${IA} = ${VA}/${RA}`],[2,'b3',`−${VB} + ${IB} ${RB} + ${VN} = 0`],[2,'b4',`${IB} = ${VB}/${RB}`],[2,'b5',`−${VC} + ${IC} ${RC} + ${VN} = 0`],[2,'b6',`${IC} = ${VC}/${RC}`],[2,'b7',`−${VN} + ${IF} ${RF} + ${VO} = 0`],[2,'b8',`${IF} = −${VO}/${RF}`],
[3,'c1',`${IA} + ${IB} + ${IC} = ${IF}`],[3,'c2',`${VA}/${RA} + ${VB}/${RB} + ${VC}/${RC} = −${VO}/${RF}`],[3,'c3',`${VO} = −${par(`${fr(RF,RA)} ${VA} + ${fr(RF,RB)} ${VB} + ${fr(RF,RC)} ${VC}`)}`],[3,'c4',`equal: ${VO} = −${fr(RF,i('R'))} (${VA} + ${VB} + ${VC})`],
[4,'d0',`1, 2.&ensp;${VN} = ${VP} = 0`],[4,'d1',`3.&ensp;${IA} = 1 V/50 kΩ = 20 μA`],[4,'d2',`${IB} = 0.5 V/20 kΩ = 25 μA`],[4,'d3',`${IC} = −0.2 V/10 kΩ = −20 μA`],[4,'d4',`4.&ensp;${IF} = 20 + 25 − 20 = 25 μA`],[4,'d5',`${VO} = −(25 μA)(100 kΩ) = −2.5 V`],[4,'d6',`5.&ensp;−15 V &lt; −2.5 V &lt; 15 V`],
[5,'e0',`one source on, the others at 0 V`],[5,'e1',`a:&ensp;−(100/50)(1 V) = −2 V`],[5,'e2',`b:&ensp;−(100/20)(0.5 V) = −2.5 V`],[5,'e3',`c:&ensp;−(100/10)(−0.2 V) = +2 V`],[5,'e4',`${VO} = −2 − 2.5 + 2 = −2.5 V`]];
const Z=zero(CORE+' ra rb rc gp la lb lc lo lv ia ib ic nw vg nc e1 e2 e3 e4 on s4');
const P={amp:1,cf:1,out:1,sup:1,ga:1,nd:1,gp:1,rb:1},C={...P,ra:1,rc:1},G={...C,vg:1},I3={...G,ia:1,ib:1,ic:1},E={...I3,num:1,nc:1};
const kv=(v,j,rr)=>[p('t1','','−'+v)+' + '+p('t2','',j+' '+rr)+' + '+p('t3','',VN)+' = 0'];
const W1={sh:1,pz:1,...E,ok:0};
const S=[
q(0,'An op-amp can add. Start with the inverting amplifier: one source, and one resistor into node N.',[x_(`${VO} = −${fr(RF,RB)} ${VB}`)],'x','',{...P}),
q(0,'Bring in a second source, through a resistor of its own.',[x_(SW('two sources'))],'x','',{...P,ra:1},{ra:[500,1900]}),
q(0,'And a third. All three resistors end at node N.',[x_(SW('three sources, one node'))],'x','',{...C},{rc:[500,1900]}),
q(0,'Everything in violet is one piece of wire, so all of it is node N.',[x_(NN+SW(' : one node'))],'x','',{...C,nw:1},{nw:[400,1200]}),
q(0,'We want the output with all three sources on. The five steps are the same as before.',[x_(`${VO} = ?`)],'x','',{...C}),
q(1,'Step 1. The non-inverting terminal is connected to ground, so {vp} is zero.',[x_(`${VP} = 0`)],'x','a1',{...C,vg:.5},undefined,undefined,'Step 1. The non-inverting terminal is connected to ground, so its voltage is zero.'),
q(1,'Step 2. The feedback goes to the inverting terminal, so rule 2 holds: node N is at zero too.',[x_(`${VN} = ${VP} = 0`)],'x','a2',{...G}),
q(2,'Step 3 is the currents, one loop at a time. The first loop goes from ground through source a, through its resistor to node N, and back to ground.',kv(VA,IA,RA),'t1 t2 t3','b1',{...G,la:1,lv:1,ia:1},{la:[1600,3800,1],ia:[2600,600]},undefined,'Step 3 is the currents, one loop at a time. The first loop goes from ground through source ay, through its resistor to node N, and back to ground.'),
q(2,'Node N is at zero, so the current from source a is its voltage over its own resistor.',[x_(`${IA} = ${fr(VA,RA)}`)],'x','b2',{...G,la:1,lv:1,ia:1},undefined,undefined,'Node N is at zero, so the current from source ay is its voltage, over its own resistor.'),
q(2,'The second loop goes through source b in the same way.',kv(VB,IB,RB),'t1 t2 t3','b3',{...G,lb:1,lv:1,ia:1,ib:1},{lb:[400,2400,1],la:[0,300]},undefined,'The second loop goes through source bee, in the same way.'),
q(2,'So the current from source b is its voltage over its own resistor.',[x_(`${IB} = ${fr(VB,RB)}`)],'x','b4',{...G,lb:1,lv:1,ia:1,ib:1},undefined,undefined,'So the current from source bee is its voltage, over its own resistor.'),
q(2,'The third loop goes through source c.',kv(VC,IC,RC),'t1 t2 t3','b5',{...G,lc:1,lv:1,ia:1,ib:1,ic:1},{lc:[300,1900,1],lb:[0,300]},undefined,'The third loop goes through source see.'),
q(2,'And it gives the third current.',[x_(`${IC} = ${fr(VC,RC)}`)],'x','b6',{...G,lc:1,lv:1,ia:1,ib:1,ic:1}),
q(2,'Each current depends on its own source only. Node N stays at zero, so the sources cannot disturb each other.',[x_(`${IA} = ${fr(VA,RA)}`),y_(`${IB} = ${fr(VB,RB)}`),p('z','',`${IC} = ${fr(VC,RC)}`)],'x y z','b2 b4 b6',{...I3},{lc:[0,300]}),
q(2,'The output loop is the same as in the inverting amplifier. It goes up to node N, through the feedback resistor, and down from the output.',[p('t1','','−'+VN)+' + '+p('t2','',IF+' '+RF)+' + '+p('t3','',VO)+' = 0'],'t1 t2 t3','b7',{...I3,lo:1,lv:1},{lo:[2600,3600,1]}),
q(2,'So the feedback current is minus the output voltage over the feedback resistor.',[x_(`${IF} = −${fr(VO,RF)}`)],'x','b8',{...I3,lo:1,lv:1}),
q(3,'Step 4 is KCL at node N. Three currents come in.',[x_(`${IA} + ${IB} + ${IC}`)+' ='],'x','',{...I3},{lo:[0,300]}),
q(3,'Rule 1 says that no current goes into the inverting terminal, so all of it leaves through the feedback resistor.',[`${IA} + ${IB} + ${IC} = `+x_(IF)],'x','c1',{...I3,z1:1},{z1:[1500,600]}),
q(3,'Put in the four currents that we found.',[x_(`${fr(VA,RA)} + ${fr(VB,RB)} + ${fr(VC,RC)} = −${fr(VO,RF)}`)],'x','c2',{...I3}),
q(3,'Multiply both sides by minus the feedback resistor, and there is the output.',[x_(`${VO} = −${par(`${fr(RF,RA)} ${VA} + ${fr(RF,RB)} ${VB} + ${fr(RF,RC)} ${VC}`)}`)],'x','c3',{...I3}),
q(3,'Each source has its own gain, set by its own resistor. A smaller resistor gives a larger gain.',[`${VO} = −(`+p('x','',fr(RF,RA))+` ${VA} + `+p('y','',fr(RF,RB))+` ${VB} + `+p('z','',fr(RF,RC))+` ${VC})`],'x y z','c3',{...I3}),
q(3,'If the three resistors are equal, the output is the sum of the sources, times one gain, with its sign turned over.',[x_(`${VO} = −${fr(RF,i('R'))} (${VA} + ${VB} + ${VC})`)],'x','c4',{...I3}),
q(4,'Now put in numbers. The sources are 1 volt, 0.5 volts, and minus 0.2 volts.',[x_(`${VA} = 1 V`),y_(`${VB} = 0.5 V`),p('z','',`${VC} = −0.2 V`)],'x y z','',{...C,num:1}),
q(4,'Their resistors are 50, 20 and 10 kilohms. The feedback resistor is 100 kilohms, and the supplies are 15 volts.',[x_('50, 20, 10 kΩ'),y_(`${RF} = 100 kΩ`),p('z','','±15 V')],'x y z','',{...C,num:1}),
q(4,'Steps 1 and 2. The non-inverting terminal is at ground, so node N is at zero.',[x_(`${VN} = ${VP} = 0`)],'x','d0',{...G,num:1}),
q(4,'Step 3. 1 volt across 50 kilohms is 20 microamps.',[x_(`${IA} = ${fr('1 V','50 kΩ')} = 20 μA`)],'x','d1',{...G,num:1,ia:1}),
q(4,'0.5 volts across 20 kilohms is 25 microamps.',[x_(`${IB} = ${fr('0.5 V','20 kΩ')} = 25 μA`)],'x','d2',{...G,num:1,ia:1,ib:1}),
q(4,'Minus 0.2 volts over 10 kilohms is minus 20 microamps. The minus sign says that this current really flows away from node N.',[x_(`${IC} = ${fr('−0.2 V','10 kΩ')} = −20 μA`)],'x','d3',{...E}),
q(4,'Step 4. Add the three: 25 microamps, and all of it goes through the feedback resistor.',[x_(`${IF} = 20 + 25 − 20 = 25 μA`)],'x','d4',{...E,s4:1}),
q(4,'25 microamps in 100 kilohms is a drop of 2.5 volts, starting from zero at node N. So the output is minus 2.5 volts.',[x_(`${VO} = −(25 μA)(100 kΩ) = `+b('−2.5 V'))],'x','d5',{...E,s4:1,vo:-2.5/15,e4:1},{vo:[3800,1200],e4:[3800,600]}),
q(4,'Step 5. Minus 2.5 volts is between the supplies, so the answer stands.',[x_('−15 V &lt; −2.5 V &lt; 15 V')],'x','d6',{...E,s4:1,vo:-2.5/15,e4:1,ok:1},{ok:[1600,800]}),
q(5,'Now check it another way, with one source on at a time. Set the other two to zero. Their resistors then have zero volts at both ends, and carry no current.',[x_(w('one source on, the others at 0 V'))],'x','e0',{...W1,on:1},undefined,undefined,'Now check it another way, with one source on at a time. Set the other two to zero. Their resistors then have zero volts at both ends, and carry no current.'),
q(5,'Source a has a gain of minus 100 over 50, minus 2. 1 volt in gives minus 2 volts out.',[x_(`−${fr('100','50')} (1 V) = −2 V`)],'x','e1',{...W1,on:1,vo:-2/15,e4:1,e1:1},{e1:[1500,1500],vo:[1500,1500]},undefined,'Source ay has a gain of minus 100 over 50, minus 2. 1 volt in gives minus 2 volts out.'),
q(5,'Source b has a gain of minus 5, so it gives minus 2.5 volts. Its bar starts where the first one ends.',[x_(`−${fr('100','20')} (0.5 V) = −2.5 V`)],'x','e2',{...W1,on:2,vo:-2.5/15,e4:1,e1:1,e2:1},{on:[0,1],e2:[1500,1500]},undefined,'Source bee has a gain of minus 5, so it gives minus 2.5 volts. Its bar starts where the first one ends.'),
q(5,'Source c has a gain of minus 10, and its voltage is negative, so it gives plus 2 volts.',[x_(`−${fr('100','10')} (−0.2 V) = +2 V`)],'x','e3',{...W1,on:3,vo:2/15,e4:1,e1:1,e2:1,e3:1},{on:[0,1],e3:[2200,1500]},undefined,'Source see has a gain of minus 10, and its voltage is negative, so it gives plus 2 volts.'),
q(5,'Turn all three on and add: minus 2.5 volts, the same answer. This is superposition.',[x_(`${VO} = −2 − 2.5 + 2 = −2.5 V`)],'x','e4',{...W1,s4:1,vo:-2.5/15,e4:2,e1:1,e2:1,e3:1},{on:[0,1],e4:[900,1500]})
];
function draw(s,W,H,th){const K=kit(th),{c,tx,wire,dot,zig,gnd,a}=K,{N,base}=AT,Y=[125,250,375],yf=75,X=400,m=s.num>.5,only=Math.round(s.on),lone=j=>!only||only===j+1;let o='';
 const in_=y=>[[X,base],[30,base],[30,y],[N,y],[N,250],[X,250],[X,base]],lo=[[X,base],[X,250],[N,250],[N,yf],[AT.O,yf],[AT.O,300],[AT.T,300],[AT.T,base],[X,base]];
 [s.la,s.lb,s.lc].forEach((u,j)=>{o+=loop(K,in_(Y[j]),u,th)});o+=loop(K,lo,s.lo,th);
 /* three rows on one ground rail, each with its source and its resistor, all ending at node N */
 const kx=[s.ra,s.rb,s.rc];o+=wire([[30,base],[30,250]],1,c.ink,5,s.rb)+wire([[30,250],[30,125]],s.ra*3,c.ink)+wire([[30,250],[30,375]],1,c.ink,5,s.rb)+gnd(30,base,s.rb);
 kx.forEach((u,j)=>{const y=Y[j];K.dim=lone(j)?1:0;o+=`<g ${a(lone(j)?1:.28)}>`+wire([[30,y],...zig(220,315,y),[N,y]],u*3-1)+lie(K,105,y,u*3-1)+'</g>';K.dim=1});o+=wire([[N,125],[N,250]],s.ra*3-2)+wire([[N,375],[N,250]],s.rc*3-2);
 o+=wire([[30,base],[X,base]],1,c.ink,5,s.lv)+drop(K,X,262,s.lv,c.vio)+(s.lo>.01?wire([[X,base],[AT.T,base]],1,c.ink,5,s.lo)+drop(K,AT.T,312,s.lo,c.blue):'');
 o+=stage(K,s,{yf,rf:m?'R_{f} = 100 kΩ':'R_{f}',lim:m?'15 V':'V_{CC}',vo:s.e4>.5?['−2.5 V','−2 V','−2.5 V','+2 V'][only]:'v_{o}'});
 o+=wire([[AT.A,350],[440,350],[440,base]],1,c.ink,5,s.gp)+gnd(440,base,s.gp);
 if(s.nw>.01)o+=`<g ${a(s.nw)}>`+wire([[315,125],[N,125],[N,375],[315,375]],1,c.vio,9)+wire([[315,250],[AT.A-4,250]],1,c.vio,9)+wire([[N,125],[N,yf],[482,yf]],1,c.vio,9)+'</g>';
 o+=nodeN(K,s.nd);
 const all=Math.min(s.ia,s.ib,s.ic),out=Math.max(all*2-1,s.lo);
 o+=runs(K,[[[137,125],[220,125]],[[315,125],[N,125],[N,238]]],lone(0)?s.ia:0)+runs(K,[[[137,250],[220,250]],[[315,250],[N-14,250]]],lone(1)?s.ib:0)+runs(K,[[[137,375],[220,375]],[[315,375],[N,375],[N,262]]],lone(2)?s.ic:0,s.nc>.5)+runs(K,[[[N,238],[N,yf],[482,yf]],[[602,yf],[AT.O,yf],[AT.O,300],[AT.B+4,300]]],out,only===3);
 [['i_{a}','20 μA',s.ia],['i_{b}','25 μA',s.ib],['i_{c}','20 μA',s.ic]].forEach((t,j)=>{o+=amps(K,176,Y[j],t[m?1:0],lone(j)?t[2]:0,{below:1,dir:j===2&&s.nc>.5?-1:1})});
 o+=amps(K,412,yf,m?'25 μA':'i_{f}',m?s.s4:out);
 [['a','50 kΩ','1 V'],['b','20 kΩ','0.5 V'],['c','10 kΩ','−0.2 V']].forEach((t,j)=>{const y=Y[j],e=kx[j]*3-2;o+=tx(268,y-28,m?`R_{${t[0]}} = ${t[1]}`:`R_{${t[0]}}`,{an:'middle',op:e,z:m?1.05:1.15})+(m?tx(40,y-42,`v_{${t[0]}} = ${lone(j)?t[2]:'0 V'}`,{op:e,f:c.blue,z:1.1}):tx(105,y-49,`v_{${t[0]}}`,{an:'middle',op:e,f:c.blue,z:1.15}))});
 o+=tx(376,234,s.vg>.75?'v_{n} = 0':'v_{n}',{f:c.blue,op:Math.max(s.vg>.75?s.vg:0,s.lv*(s.vg>.75?0:1)),z:1.1})+tx(426,420,'v_{p} = 0',{an:'end',f:c.blue,op:Math.min(1,s.vg*2)*(1-s.lv),z:1.1});
 o+=none(K,465,250,s.z1)+tx(440,286,'i_{n} = 0',{an:'middle',f:c.red,op:s.z1,z:.9});
 o+=signs(K,218,324,159,s.la)+signs(K,218,324,284,s.lb)+signs(K,218,324,409,s.lc)+signs(K,468,616,107,s.lo);
 o+=scale(K,s,0,m?'15 V':'V_{CC}');
 /* the three pieces of the output, laid end to end on one voltage scale */
 const plot=(DW,DH)=>{const x0=DW/2+190,u=103,y0=DH-210,y=j=>y0+j*46;let g='';for(let v=0;v>=-5;v--)g+=wire([[x0+v*u,y0-24],[x0+v*u,y(3)+30]],1,v?c.grid:c.ink,v?2:4)+tx(x0+v*u,y(3)+52,v?`−${-v} V`:'0',{an:'middle',z:.85});
  const bar=(j,f0,t0,u0,t,col,link)=>{const e=f0+(t0-f0)*u0;return u0<=.004?'':`<path d="${K.pd([[x0+f0*u,y(j)],[x0+e*u,y(j)]])}" fill="none" stroke="${col}" stroke-width="26" stroke-linecap="butt" opacity="1"/>`+tx(x0+14,y(j)+8,t,{f:col,op:u0*2-1})+(link?wire([[x0+t0*u,y(j)+15],[x0+t0*u,y(j+1)-15]],1,c.ink,4,u0*4-3):'')};
  return g+bar(0,0,-2,s.e1,'source a: −2 V',c.blue,1)+bar(1,-2,-4.5,s.e2,'source b: −2.5 V',c.blue,1)+bar(2,-4.5,-2.5,s.e3,'source c: +2 V',c.or,s.e4>1)+bar(3,0,-2.5,s.e4-1,'output: −2.5 V',c.gr)};
 return place(K,s,W,H,862,o,plot,{h:528,ph:262,low:8})}
return{name:'Summing',parts,D,S,Z,draw}})();
/* ========== non-inverting amplifier ========== */
const NONI=(()=>{
const I1=J(1),I2=J(2),GN=`(1 + ${fr(RF,RI)})`;
const parts=['Circuit','Steps 1, 2','Step 3|: currents','Step 4|: KCL at N','The picture','Example'];
const D=[
[1,'a1',`1.&ensp;${VP} = ${VS}`],[1,'a2',`2.&ensp;${VN} = ${VP} = ${VS}`],
[2,'b1',`−${VN} + ${I} ${RI} = 0`],[2,'b2',`${I} = ${VN}/${RI}`],[2,'b3',`−${VO} + ${IF} ${RF} + ${VN} = 0`],[2,'b4',`${IF} = (${VO} − ${VN})/${RF}`],
[3,'c1',`${IF} = ${I}`],[3,'c2',`(${VO} − ${VN})/${RF} = ${VN}/${RI}`],[3,'c3',`${VO} − ${VN} = ${fr(RF,RI)} ${VN}`],[3,'c4',`${VO} = ${VN} + ${fr(RF,RI)} ${VN}`],[3,'c5',`${VO} = ${GN} ${VN}`],[3,'c6',`${VO}/${VS} = 1 + ${RF}/${RI}`],
[4,'g1',`ground end: 0`],[4,'g2',`node ${NN}: ${VN} = ${VS}`],[4,'g3',`far end: ${VO} = ${GN} ${VS}`],
[5,'d1',`1.&ensp;${VP} = ${fr('20','10 + 20')} (3 V) = 2 V`],[5,'d2',`2.&ensp;${VN} = ${VP} = 2 V`],[5,'d3',`3.&ensp;${I} = 2 V/5 kΩ = 0.4 mA`],[5,'d4',`4.&ensp;${IF} = ${I} = 0.4 mA`],[5,'d5',`${IF} ${RF} = (0.4 mA)(10 kΩ) = 4 V`],[5,'d6',`${VO} = 2 V + 4 V = 6 V`],[5,'d7',`check: (1 + 10/5)(2 V) = 6 V`],[5,'d8',`5.&ensp;−15 V &lt; 6 V &lt; 15 V`]];
const Z=zero(CORE+' cs rg vp vn i1 i2 la lb lv dv id pp n1 n2 n3 v4 hp zp');
const P={amp:1,cf:1,out:1,sup:1,ga:1,nd:1},C={...P,cs:1,rg:1},G={...C,vp:1,vn:1,vo:.45},T={...G,i1:1,i2:1},PL={...T,sh:1,pz:1,pr:1},X={...P,cs:1,rg:1,dv:1,num:1};
const S=[
q(0,'The inverting amplifier turns the signal over, and it draws current from the source. Here the signal is not turned over, and the input terminal draws no current.',[x_(w('not turned over, no input current'))],'x','',{...P}),
q(0,'The feedback stays where it was: from the output, through {Rf}, to the inverting terminal.',[x_(w('feedback to −'))],'x','',{...P,cf:1},{cf:[1200,2600]},{cf:0},'The feedback stays where it was. From the output, through the feedback resistor, to the inverting terminal.'),
q(0,'The source moves. It now drives the non-inverting terminal.',[x_(VS+w(' drives +'))],'x','',{...P,cs:1},{cs:[600,1700]}),
q(0,'And {Rin} goes from node N to ground, where the source used to be.',[x_(RI+w(' to ground'))],'x','',{...C},{rg:[600,1700]}),
q(1,'Step 1. The source is connected straight to the non-inverting terminal. So the voltage there is the source voltage, and rule 1 says that no current flows from the source.',[x_(`${VP} = ${VS}`),y_(`${IP} = 0`)],'x y','a1',{...C,vp:1,zp:1},{zp:[7600,700]}),
q(1,'Step 2. There is feedback to the inverting terminal, so node N has the same voltage. It is not at zero now: it follows the source.',[x_(`${VN} = ${VP} = ${VS}`)],'x','a2',{...C,vp:1,vn:1},{vn:[3300,700]}),
q(2,'Step 3 is the currents. Node N is above ground, so point the current through {Rin} down to ground.',[x_(I)],'x','',{...C,vp:1,vn:1,i1:1},{i1:[3000,900]}),
q(2,'The first loop goes from ground up to node N, and back to ground through {Rin}.',[p('t1','','−'+VN)+' + '+p('t2','',I+' '+RI)+' = 0'],'t1 t2','b1',{...C,vp:1,vn:1,i1:1,la:1,lv:1},{la:[900,3200,1]}),
q(2,'So the current is the voltage at node N over {Rin}.',[x_(`${I} = ${fr(VN,RI)}`)],'x','b2',{...C,vp:1,vn:1,i1:1,la:1,lv:1}),
q(2,'Draw the feedback current toward node N too. This is the other way from the inverting amplifier. Either way works, because the loop equation follows the arrow.',[x_(IF)],'x','',{...T},{la:[0,300],i2:[900,900]}),
q(2,'The second loop goes from ground up to the output, back through {Rf} to node N, and down to ground.',[p('t1','','−'+VO)+' + '+p('t2','',IF+' '+RF)+' + '+p('t3','',VN)+' = 0'],'t1 t2 t3','b3',{...T,lb:1,lv:1},{la:[0,300],lb:[900,4600,1],i2:[2400,900]}),
q(2,'So the feedback current is the output voltage, minus the voltage at node N, over {Rf}.',[x_(`${IF} = ${fr(`${VO} − ${VN}`,RF)}`)],'x','b4',{...T,lb:1,lv:1}),
q(3,'Step 4 is KCL at node N. The feedback current comes in, and the same current goes out to ground.',[x_(`${IF} = ${I}`)],'x','c1',{...T},{lb:[0,300]}),
q(3,'Put in the two currents.',[x_(`${fr(`${VO} − ${VN}`,RF)} = ${fr(VN,RI)}`)],'x','c2',{...T}),
q(3,'Multiply both sides by {Rf}.',[x_(`${VO} − ${VN} = ${fr(RF,RI)} ${VN}`)],'x','c3',{...T}),
q(3,'Add the voltage at node N to both sides.',[x_(`${VO} = ${VN} + ${fr(RF,RI)} ${VN}`)],'x','c4',{...T}),
q(3,'Take it out as a common factor.',[x_(`${VO} = ${GN} ${VN}`)],'x','c5',{...T}),
q(3,'Node N is at the source voltage, so this is the gain. There is no minus sign: the output goes the same way as the source.',[x_(`${fr(VO,VS)} = 1 + ${fr(RF,RI)}`)],'x','c6',{...T}),
q(3,'The 1 is always there, so this gain is never less than 1.',[`${fr(VO,VS)} = `+x_('1')+` + ${fr(RF,RI)}`],'x','c6',{...T}),
q(4,'Here is the same result as a picture. Distance is resistance, and height is voltage. The same current flows in both resistors, so the voltage follows one straight line.',[x_(`${IF} = ${I}`),y_(w('one straight line'))],'x y','',{...PL},{pr:[4200,2400]},{pr:0}),
q(4,'The left end is connected to ground, so it stays at zero.',[x_(w('ground end: 0'))],'x','g1',{...PL,n1:1}),
q(4,'The op-amp holds node N at the source voltage.',[x_(`${VN} = ${VS}`)],'x','g2',{...PL,n2:1}),
q(4,'And the far end of the line is the output.',[x_(`${VO} = ${GN} ${VS}`)],'x','g3',{...PL,n3:1}),
q(4,'Move the source up and down. The output moves the same way, and farther. It works like a lever with its pivot at ground.',[x_(`${VO} = ${GN} ${VS}`)],'x','g1 g2 g3',{...PL,n1:1,pw:1.5},{pw:[300,8200,1]},{pw:0}),
q(4,'In the inverting amplifier the pivot is at node N, so the two ends move opposite ways.',[x_(`${VO} = −${fr(RF,RI)} ${VS}`)],'x','',{...PL,v4:1,pw:3},{pw:[1200,6000,1],v4:[200,800]},{pw:1.5}),
q(5,'Now put in numbers. This time the 3 volt source reaches the op-amp through two resistors, 10 and 20 kilohms.',[x_(`${VS} = 3 V`),y_(`${R_(1)} = 10 kΩ`),p('z','',`${R_(2)} = 20 kΩ`)],'x y z','',{...X},{dv:[2600,1500]}),
q(5,'{Rin} is 5 kilohms, {Rf} is 10 kilohms, and the supplies are 15 volts.',[x_(`${RI} = 5 kΩ`),y_(`${RF} = 10 kΩ`),p('z','','±15 V')],'x y z','',{...X},undefined,undefined,'The input resistor is 5 kilohms, the feedback resistor is 10 kilohms, and the supplies are 15 volts.'),
q(5,'Step 1. No current goes into the input terminal, so the same current flows in the 10 and the 20 kilohms. They are a voltage divider.',[x_(`${IP} = 0`),y_(`${VP} = ${fr(R_(2),`${R_(1)} + ${R_(2)}`)} ${VS}`)],'x y','',{...X,zp:1,id:1},{id:[3200,900],zp:[900,600]}),
q(5,'20 over 30, times 3 volts, is 2 volts.',[x_(`${VP} = ${fr('20','30')} (3 V) = 2 V`)],'x','d1',{...X,id:1,vp:1}),
q(5,'Step 2. Node N is at 2 volts too.',[x_(`${VN} = ${VP} = 2 V`)],'x','d2',{...X,vp:1,vn:1}),
q(5,'Step 3. 2 volts across 5 kilohms is 0.4 milliamps, down to ground.',[x_(`${I} = ${fr('2 V','5 kΩ')} = 0.4 mA`)],'x','d3',{...X,vp:1,vn:1,i1:1}),
q(5,'Step 4. The same 0.4 milliamps comes through the 10 kilohm feedback resistor.',[x_(`${IF} = ${I} = 0.4 mA`)],'x','d4',{...X,vp:1,vn:1,i1:1,i2:1}),
q(5,'0.4 milliamps in 10 kilohms is 4 volts.',[x_(`${IF} ${RF} = (0.4 mA)(10 kΩ) = 4 V`)],'x','d5',{...X,vp:1,vn:1,i1:1,i2:1}),
q(5,'So the output is 4 volts above node N. 2 plus 4 is 6 volts.',[x_(`${VO} = 2 V + 4 V = `+b('6 V'))],'x','d6',{...X,vp:1,vn:1,i1:1,i2:1,vo:.4,hp:1},{vo:[1500,1200],hp:[1500,700]}),
q(5,'Check it with the gain. 1 plus 10 over 5 is 3, and 3 times 2 volts is 6 volts. The gain multiplies the 2 volts at the terminal, not the 3 volt source.',[x_(`${VO} = (1 + ${fr('10','5')})(2 V) = 6 V`)],'x','d7',{...X,vp:1,vn:1,i1:1,i2:1,vo:.4,hp:1}),
q(5,'Step 5. 6 volts is between the supplies, so the answer stands.',[x_('−15 V &lt; 6 V &lt; 15 V')],'x','d8',{...X,vp:1,vn:1,i1:1,i2:1,vo:.4,hp:1,ok:1},{ok:[1200,800]})
];
function draw(s,W,H,th){const K=kit(th),{c,n,tx,wire,dot,zig,gnd,a}=K,{N,base}=AT,m=s.num>.5,sw=s.pw>.001&&s.v4<.01?Math.cos(s.pw*2*Math.PI):1,back=sw<0;s={...s,vo:s.vo*sw};let o='';K.dim=1-s.v4;
 o+=loop(K,[[N,base],[N,250],[40,250],[40,base],[N,base]],s.la,th)+loop(K,[[AT.T,base],[AT.T,300],[AT.O,300],[AT.O,112],[N,112],[N,base],[AT.T,base]],s.lb,th);
 /* R_in, from node N out to its own ground on the left */
 o+=wire([[N,250],...zig(215,310,250).reverse(),[40,250],[40,base]],s.rg)+gnd(40,base,s.rg*3-2);
 o+=wire([[40,base],[N,base]],1,c.ink,5,s.la)+wire([[240,base],[AT.T,base]],1,c.ink,5,s.lb)+drop(K,N,262,s.lv,c.vio,350)+drop(K,AT.T,312,s.lb,c.blue);
 /* the source under the + terminal: straight in, or through the two resistors */
 const d=s.dv,nd=1-d,e=s.cs*2*nd;o+=wire([[240,394],[240,350],[AT.A,350]],s.cs*2-.5,c.ink,5,nd)+wire([[440,350],[AT.A,350]],1,c.ink,5,s.amp*(1-s.cs)*nd)+stand(K,240,e);
 o+=wire([[140,394],[140,350],...zig(215,310,350),[AT.A,350]],1,c.ink,5,d)+stand(K,140,d)+wire([[N,350],...zigv(K,N,378,462),[N,base]],1,c.ink,5,d)+gnd(N,base,d)+dot(N,350,8,c.ink,d);
 o+=stage(K,s,{rf:m?'R_{f} = 10 kΩ':'R_{f}',lim:m?'15 V':'V_{CC}',vo:s.hp>.5?'6 V':'v_{o}'})+nodeN(K,s.nd);
 o+=runs(K,[[[N-14,250],[310,250]],[[215,250],[40,250],[40,490]]],s.i1,back)+runs(K,[[[AT.B+4,300],[AT.O,300],[AT.O,112],[602,112]],[[482,112],[N,112],[N,236]]],s.i2,back)+runs(K,[[[140,390],[140,350],[215,350]],[[310,350],[N,350],[N,378]],[[N,462],[N,492]]],s.id);
 o+=amps(K,128,250,m?'0.4 mA':'i',s.i1,{dir:back?1:-1})+amps(K,412,112,m?'0.4 mA':'i_{f}',s.i2,{dir:back?1:-1})+amps(K,180,350,'0.1 mA',s.id);
 o+=tx(262,212,m?'R_{in} = 5 kΩ':'R_{in}',{an:'middle',op:s.rg*3-2,z:1.15})+tx(288,439,'v_{s}',{op:(s.cs*2-1)*nd,f:c.blue,z:1.15})+tx(188,446,'v_{s} = 3 V',{op:d,f:c.blue,z:1.15})+tx(262,398,'R_{1} = 10 kΩ',{an:'middle',op:d*2-1,z:1.15})+tx(388,432,'R_{2} = 20 kΩ',{op:d*2-1,z:1.15});
 o+=tx(376,234,m?'v_{n} = 2 V':'v_{n}',{f:c.blue,z:1.1,op:s.vn})+tx(376,334,m?'v_{p} = 2 V':'v_{p}',{f:c.blue,z:1.1,op:s.vp});
 o+=none(K,462,350,s.zp)+tx(434,385,'i_{p} = 0',{an:'middle',f:c.red,op:s.zp,z:1});
 o+=signs(K,322,203,284,s.la)+signs(K,616,468,144,s.lb);
 o+=scale(K,s,0,m?'15 V':'V_{CC}');
 /* the voltage along the two resistors: one straight line, pinned at ground */
 const plot=(DW,DH)=>{const y0=DH-122,x0=DW/2-250,xn=x0+160,x1=x0+480,f=s.pw>.001?.62+.38*Math.cos(s.pw*2*Math.PI)-(s.v4>.5?0:0):1,un=34*(s.pw>.001?Math.cos(s.pw*2*Math.PI):1),Lb=(t,x)=>tx(x,y0+118,t,{an:'middle'});let g='';
  for(const x of[x0,xn,x1])g+=wire([[x,y0-112],[x,y0+92]],1,c.grid,2);g+=wire([[x0-16,y0],[x1+24,y0]],1,c.ink,4)+Lb('R_{in}',(x0+xn)/2)+Lb('R_{f}',(xn+x1)/2)+tx(x0-24,y0+8,'0',{an:'end'});
  const non=1-s.v4,inv=s.v4,e=s.pr,X=x=>x0+(x1-x0)*x;
  if(non>.01){const yy=u=>y0-3*un*u;g+=wire([[x0,y0],[X(e),yy(e)]],1,c.blue,8,non)+dot(x0,y0,13,c.ink,non)+(s.n1>.01?`<circle cx="${n(x0)}" cy="${n(y0)}" r="25" fill="none" stroke="${c.gr}" stroke-width="6" ${a(s.n1*non)}/>`+tx(x0+14,y0-88,'ground end stays at 0',{f:c.gr,z:.9,op:s.n1*non}):'')+dot(xn,y0-un,12,c.vio,(e*20-7)*non)+dot(x1,y0-3*un,12,c.blue,(e*20-19)*non)+tx(xn+34,y0-10,'N: v_{n} = v_{s}',{f:c.vio,op:(e*20-7)*non})+tx(x1+34,y0-3*un+8,'v_{o}',{f:c.blue,z:1.15,op:(e*20-19)*non});
   for(const[x,y,u]of[[xn,y0-un,s.n2],[x1,y0-3*un,s.n3]])if(u>.01)g+=`<circle cx="${n(x)}" cy="${n(y)}" r="25" fill="none" stroke="${c.gr}" stroke-width="6" ${a(u*non)}/>`}
  if(inv>.01)g+=wire([[x0,y0-un],[x1,y0+2*un]],1,c.blue,8,inv)+dot(x0,y0-un,12,c.blue,inv)+dot(x1,y0+2*un,12,c.blue,inv)+dot(xn,y0,13,c.vio,inv)+`<circle cx="${n(xn)}" cy="${n(y0)}" r="25" fill="none" stroke="${c.gr}" stroke-width="6" ${a(inv)}/>`+tx(x0-24,y0-un+(Math.abs(un)<26?(un<0?34:-14):8),'v_{s}',{an:'end',f:c.blue,z:1.15,op:inv})+tx(x1+20,y0+2*un+8,'v_{o}',{f:c.blue,z:1.15,op:inv})+tx(xn+20,y0-44,'inverting: N stays at 0',{f:c.gr,z:.9,op:inv});
  return g};
 K.dim=1;if(s.v4>.01)o=`<g ${a(1-.8*s.v4)}>${o}</g>`;
 return place(K,s,W,H,862,o,plot,{h:528,ph:272})}
return{name:'Non-inverting',parts,D,S,Z,draw}})();
/* ========== voltage follower ========== */
const FOLL=(()=>{
const RS=R_('s'),RL=R_('L'),IL=J('L'),VL=V('L');
const parts=['Circuit','The problem','The fix'];
const D=[
[0,'a1',`${VO} = (1 + ${fr(RF,RI)}) ${VS}`],[0,'a2',`${RF} = 0: a wire`],[0,'a3',`${RI} = ${INF}: taken out`],[0,'a4',`${VO} = (1 + 0) ${VS}`],[0,'a5',`${VO} = ${VS}`],
[1,'b1',`no load: ${I} = 0, ${VL} = 5 V`],[1,'b2',`${I} = 5 V/(10 kΩ + 10 kΩ)`],[1,'b3',`${I} = 0.25 mA`],[1,'b4',`drop in ${RS}: (0.25 mA)(10 kΩ) = 2.5 V`],[1,'b5',`${VL} = 5 V − 2.5 V = 2.5 V`],
[2,'c1',`1.&ensp;${IP} = 0, so no drop in ${RS}`],[2,'c2',`${VP} = 5 V`],[2,'c3',`2.&ensp;${VN} = ${VP} = 5 V`],[2,'c4',`3, 4.&ensp;${VO} = ${VN} = 5 V`],[2,'c5',`${IL} = 5 V/10 kΩ = 0.5 mA`],[2,'c6',`from the op-amp, not the source`],[2,'c7',`5.&ensp;−15 V &lt; 5 V &lt; 15 V`]];
const Z=zero(CORE+' cs rg rf vv ld lo i vl fo z2 vq il su lk');
const P={amp:1,cf:1,out:1,sup:1,ga:1,nd:1,cs:1,rg:1,rf:1},L={ld:1},M={ld:1,lo:1,i:1,vl:.5},F={ld:1,lo:1,i:1,vl:.5,fo:1};
const S=[
q(0,'Start from the non-inverting amplifier, and its gain.',[x_(`${VO} = (1 + ${fr(RF,RI)}) ${VS}`)],'x','a1',{...P,vo:.45}),
q(0,'Replace {Rf} with a wire. A wire has zero resistance.',[`${VO} = (1 + `+x_(fr('0',RI))+`) ${VS}`],'x','a2',{...P,rf:0,vo:.2},{rf:[600,1200],vo:[600,1200]}),
q(0,'And take {Rin} out. A gap in the circuit is an infinite resistance.',[`${VO} = (1 + `+x_(fr('0',INF))+`) ${VS}`],'x','a3',{...P,rf:0,rg:0,vo:.2},{rg:[500,1200]}),
q(0,'0 over infinity is zero, so the gain is 1.',[x_(`${VO} = (1 + 0) ${VS}`)],'x','a4',{...P,rf:0,rg:0,vo:.2}),
q(0,'The output equals the source voltage. This is the voltage follower, also called a buffer.',[x_(`${VO} = ${VS}`)],'x','a5',{...P,rf:0,rg:0,vo:.2,vv:1}),
q(0,'A gain of 1 looks useless. Here is what it is for.',[x_(`${VO} = ${VS}`)],'','a5',{...P,rf:0,rg:0,vo:.2,vv:1}),
q(1,'Here is a 5 volt source that has 10 kilohms of resistance of its own. With nothing connected, no current flows, and all 5 volts reach the end.',[x_(`${I} = 0`),y_(`${VL} = 5 V`)],'x y','b1',{...L,vl:1},{vl:[4300,1200]}),
q(1,'Now connect a load of 10 kilohms. A current flows. It is 5 volts over 20 kilohms, 0.25 milliamps.',[x_(`${I} = ${fr('5 V','10 kΩ + 10 kΩ')} = 0.25 mA`)],'x','b2 b3',{...M},{lo:[600,1100],i:[2400,900],vl:[2400,1200]}),
q(1,'That current drops 2.5 volts in the series resistor.',[x_(`${I} ${RS} = (0.25 mA)(10 kΩ) = 2.5 V`)],'x','b4',{...M}),
q(1,'So the load gets only 2.5 volts. Half of the voltage is lost because the load draws current. This is called loading.',[x_(`${VL} = 5 V − 2.5 V = 2.5 V`)],'x','b5',{...M,lk:1}),
q(2,'Put a follower between the source and the load.',[x_(w('source → follower → load'))],'x','',{...F},{fo:[300,1300]}),
q(2,'Step 1. No current goes into the input terminal, so no current flows in the series resistor, and it drops no voltage.',[x_(`${IP} = 0`),y_(`0 × 10 kΩ = 0 V`)],'x y','c1',{...F,z2:1},{z2:[1500,700]}),
q(2,'All 5 volts reach the non-inverting terminal.',[x_(`${VP} = 5 V`)],'x','c2',{...F,z2:1,vq:1}),
q(2,'Step 2. The inverting terminal is at 5 volts too.',[x_(`${VN} = ${VP} = 5 V`)],'x','c3',{...F,z2:1,vq:2}),
q(2,'Steps 3 and 4 are quick here. No current flows in the feedback wire, so it drops no voltage, and the output is 5 volts too.',[x_(`${VO} = ${VN} = 5 V`)],'x','c4',{...F,z2:1,vq:3},{vq:[4200,1000]}),
q(2,'Now the load gets all 5 volts, and it draws 0.5 milliamps.',[x_(`${IL} = ${fr('5 V','10 kΩ')} = 0.5 mA`)],'x','c5',{...F,z2:1,vq:3,il:1},{il:[2300,900]}),
q(2,'That current does not come from the source. It comes out of the op-amp, which takes it from its supplies.',[x_(w('from the supplies, not the source'))],'x','c6',{...F,z2:1,vq:3,il:1,su:1},{su:[2700,900]}),
q(2,'Step 5. 5 volts is between the 15 volt supplies, so the answer stands.',[x_('−15 V &lt; 5 V &lt; 15 V')],'x','c7',{...F,z2:1,vq:3,il:1,su:1})
];
function draw(s,W,H,th){const K=kit(th),{c,n,tx,wire,dot,zig,gnd,a}=K,{N,base}=AT;let o='',g='';
 if(s.ld<.5){
  o+=wire([[N,250],...zig(215,310,250).reverse(),[40,250],[40,base]],s.rg)+gnd(40,base,s.rg*3-2);
  o+=wire([[240,394],[240,350],[AT.A,350]],s.cs*2-.5)+stand(K,240,s.cs*2);
  o+=stage(K,s,{wireOnly:1-s.rf,vo:s.vv>.5?'v_{o} = v_{s}':'v_{o}'})+nodeN(K,s.nd)+tx(262,212,'R_{in}',{an:'middle',op:s.rg*3-2,z:1.15})+tx(288,439,'v_{s}',{f:c.blue,z:1.15})+scale(K,s,0,'V_{CC}')+tx(542,86,'a wire: no resistor',{an:'middle',op:1-2*s.rf,z:1.1})+tx(376,334,'v_{p} = v_{s}',{f:c.blue,z:1.05,op:s.vv})+tx(376,234,'v_{n} = v_{s}',{f:c.blue,z:1.05,op:s.vv})}
 else{/* one source and one load. The follower opens a gap between them and goes in */
  const f=Math.min(1,s.fo/.6),L=330+360*f,ry=250+100*f,yT=250+50*f,q=30*f,e=Math.max(0,(s.fo-.65)/.35),old=Math.max(0,1-3*f);let u='';
  u+=wire([[70,394],[70,ry],...zig(150,245,ry),[330+90*f,ry]])+stand(K,70,1)+wire([[330+90*f,ry],[L,yT]],1,c.ink,5,Math.max(0,1-4*f));
  u+=wire([[L,yT],...zigv(K,L,315+q,410+q),[L,base]],1,c.ink,5,s.lo)+gnd(L,base,s.lo)+`<circle cx="${n(L)}" cy="${n(yT)}" r="7" fill="${c.bg}" stroke="${c.ink}" stroke-width="5" ${a(1-s.lo*2)}/>`;
  if(e>.01)u+=`<g ${a(e)}>`+stage(K,{cf:1,amp:1,sup:1,out:0},{dx:-66,yf:140,wireOnly:1,lim:'15 V'})+wire([[660,300],[L,300]])+nodeN(K,1,294)+'</g>';
  u+=runs(K,[[[70,390],[70,250],[150,250]],[[245,250],[L,250],[L,315]],[[L,410],[L,492]]],f>.01?0:s.i)+runs(K,[[[586,300],[L,300],[L,345]],[[L,440],[L,492]]],s.il)+runs(K,[[[500,194],[500,258]]],s.su);
  const down=(t,op)=>tx(L-36,478,t,{an:'end',f:c.red,op,z:1.05})+K.arrow(L-14,452,L-14,490,c.red,op,7);
  u+=down('0.25 mA',s.i*old)+down('0.5 mA',s.il)+tx(511,166,'0.5 mA',{f:c.red,op:s.su,z:.95});
  u+=tx(198,ry-38,'R_{s} = 10 kΩ',{an:'middle',z:1.15})+tx(118,444,'v_{s} = 5 V',{f:c.blue,z:1.15})+tx(L+26,358+q,'R_{L}',{op:s.lo,z:1.15})+tx(L+26,388+q,'10 kΩ',{op:s.lo})+tx(L+16,242,s.vl>.75?'v_{L} = 5 V':'v_{L} = 2.5 V',{f:c.blue,z:1.2,op:old})+tx(198,ry+48,'2.5 V lost here',{an:'middle',f:c.or,op:s.lk*old,z:1.05});
  u+=none(K,398,350,s.z2)+tx(356,385,'i_{p} = 0',{an:'middle',f:c.red,op:s.z2})+tx(308,329,'v_{p} = 5 V',{f:c.blue,z:.95,op:s.vq})+tx(310,234,'v_{n} = 5 V',{f:c.blue,z:1,op:s.vq-1})+tx(706,280,'v_{o} = 5 V',{f:c.blue,z:1.1,op:s.vq-2});
  /* the load voltage, kept from one circuit to the other */
  const gx=846,yb=470,h=240,v=s.vl+(1-s.vl)*Math.max(0,Math.min(1,s.vq-2));
  g=wire([[gx,yb],[gx,yb-h]],1,c.ink,4)+wire([[gx-16,yb],[gx+16,yb]],1,c.ink,7)+wire([[gx-16,yb-h],[gx+16,yb-h]],1,c.ink,7)+(v>.01?wire([[gx,yb-3],[gx,yb-h*v]],1,c.blue,20):'')+tx(gx+24,yb-h+8,'5 V',{z:.95})+tx(gx+24,yb+8,'0',{z:.95})+tx(gx,yb-h-26,'load voltage',{an:'middle',z:.95});
  if(e>.01)g+=wire([[gx-18,yb-h/2],[gx+18,yb-h/2]],1,c.or,7,e)+tx(gx+24,yb-h/2-2,'2.5 V',{f:c.or,z:.95,op:e})+tx(gx+24,yb-h/2+22,'before',{f:c.or,z:.85,op:e});
  g=`<g transform="translate(${n(130*(1-f))} 0)">${u}</g>${g}`}
 return place(K,s,W,H,s.ld<.5?862:945,s.ld<.5?`<g ${a(1-2*s.ld)}>${o}</g>`:`<g ${a(2*s.ld-1)}>${g}</g>`,()=>'',{h:528,top:s.ld<.5?0:-32})}
return{name:'Follower',parts,D,S,Z,draw}})();
/* ========== difference amplifier ========== */
const DIFF=(()=>{
const I1=J(1),I2=J(2),VA=V('a'),VB=V('b'),R1=R_(1),R2=R_(2),R3=R_(3),R4=R_(4),DV=fr(R4,`${R3} + ${R4}`);
const parts=['Circuit','Steps 1, 2','Step 3|: currents','Step 4|: KCL at N','Matched| resistors','Example','Not matched'];
const D=[
[1,'a1',`1.&ensp;${VP} = ${DV} ${VB}`],[1,'a2',`2.&ensp;${VN} = ${VP}`],
[2,'b1',`−${VA} + ${I1} ${R1} + ${VN} = 0`],[2,'b2',`${I1} = (${VA} − ${VN})/${R1}`],[2,'b3',`−${VN} + ${I2} ${R2} + ${VO} = 0`],[2,'b4',`${I2} = (${VN} − ${VO})/${R2}`],
[3,'c1',`${I1} = ${I2}`],[3,'c2',`(${VA} − ${VN})/${R1} = (${VN} − ${VO})/${R2}`],[3,'c3',`${fr(R2,R1)} (${VA} − ${VN}) = ${VN} − ${VO}`],[3,'c4',`${VO} = ${VN} − ${fr(R2,R1)} (${VA} − ${VN})`],[3,'c4b',`${VO} = ${VN} − ${fr(R2,R1)} ${VA} + ${fr(R2,R1)} ${VN}`],[3,'c5',`${VO} = (1 + ${fr(R2,R1)}) ${VN} − ${fr(R2,R1)} ${VA}`],
[4,'m1',`${fr(R2,R1)} = ${fr(R4,R3)} = ${k_}`],[4,'m2',`${VP} = ${DV} ${VB} = ${fr(k_,`1 + ${k_}`)} ${VB}`],[4,'m3',`${VO} = (1 + ${k_}) ${VN} − ${k_} ${VA}`],[4,'m4',`${VO} = (1 + ${k_}) ${fr(k_,`1 + ${k_}`)} ${VB} − ${k_} ${VA}`],[4,'m5',`${VO} = ${k_} ${VB} − ${k_} ${VA}`],[4,'m6',`${VO} = ${k_} (${VB} − ${VA})`],
[5,'d1',`1.&ensp;${VP} = (40/50)(1.5 V) = 1.2 V`],[5,'d2',`2.&ensp;${VN} = 1.2 V`],[5,'d3',`3.&ensp;${I1} = (1 − 1.2) V/10 kΩ = −20 μA`],[5,'d4',`4.&ensp;${I2} = ${I1} = −20 μA`],[5,'d5',`${I2} ${R2} = −0.8 V`],[5,'d6',`${VO} = 1.2 V + 0.8 V = 2 V`],[5,'d7',`check: 4 (1.5 V − 1 V) = 2 V`],[5,'d8',`5.&ensp;−15 V &lt; 2 V &lt; 15 V`],
[6,'u1',`${VB} − ${VA} = 0, so ${VO} should be 0`],[6,'u2',`1.&ensp;${VP} = (30/50)(1 V) = 0.6 V`],[6,'u3',`2.&ensp;${VN} = 0.6 V`],[6,'u4',`3, 4.&ensp;${VO} = (1 + ${fr(R2,R1)}) ${VN} − ${fr(R2,R1)} ${VA}`],[6,'u5',`${VO} = 5 (0.6 V) − 4 (1 V) = −1 V`]];
const Z=zero(CORE+' sa sb i1 i2 id la lb lv vn vp zp neg n1 n2 n3 cm mt hp un');
const A={amp:1,cf:1,out:1,sup:1,ga:1,nd:1,sa:1},C={...A,sb:1},G={...C,vp:1,vn:1},T={...G,i1:1,i2:1,vo:.3},PL={...T,mt:1,sh:1,pz:1},X={...C,num:1},Y={...X,vp:1,vn:1,i1:1,i2:1,neg:1};
const S=[
q(0,'This circuit subtracts. It begins as an inverting amplifier: source a, resistor 1, and the feedback resistor, now called resistor 2.',[x_(`${VA}, ${R1}, ${R2}`)],'x','',{...A},undefined,undefined,'This circuit subtracts. It begins as an inverting amplifier. Source ay, resistor 1, and the feedback resistor, now called resistor 2.'),
q(0,'Now drive the non-inverting terminal too, with source b, through resistors 3 and 4.',[x_(`${VB}, ${R3}, ${R4}`)],'x','',{...C},{sb:[900,2200]},undefined,'Now drive the non-inverting terminal too. With source bee, through resistors 3 and 4.'),
q(0,'One source on each terminal: one pushes the output down, the other pushes it up.',[x_(`${VO} = ?`)],'x','',{...C}),
q(1,'Step 1. No current goes into the input terminal, so {R3} and {R4} are a voltage divider for source b.',[x_(`${VP} = ${DV} ${VB}`)],'x','a1',{...C,vp:1,id:1,zp:1},{zp:[900,600],id:[2700,900],vp:[4600,700]},undefined,'Step 1. No current goes into the input terminal, so resistors 3 and 4 are a voltage divider for source bee.'),
q(1,'Step 2. Node N has the same voltage. So source b sets the voltage at node N.',[x_(`${VN} = ${VP}`)],'x','a2',{...G},{vn:[1500,700]},undefined,'Step 2. Node N has the same voltage. So source bee sets the voltage at node N.'),
q(2,'Step 3 is the currents, with both arrows from left to right again. The first loop goes from ground through source a, through {R1} to node N, and back to ground.',[p('t1','','−'+VA)+' + '+p('t2','',I1+' '+R1)+' + '+p('t3','',VN)+' = 0'],'t1 t2 t3','b1',{...G,la:1,lv:1,i1:1},{la:[2200,3600,1],i1:[3000,900]},undefined,'Step 3 is the currents, with both arrows from left to right again. The first loop goes from ground through source ay, through resistor 1 to node N, and back to ground.'),
q(2,'Node N is not at zero this time, so its voltage stays in the equation.',[x_(`${I1} = ${fr(`${VA} − ${VN}`,R1)}`)],'x','b2',{...G,la:1,lv:1,i1:1}),
q(2,'The second loop goes up to node N, through {R2}, and down from the output.',[p('t1','','−'+VN)+' + '+p('t2','',I2+' '+R2)+' + '+p('t3','',VO)+' = 0'],'t1 t2 t3','b3',{...T,lb:1,lv:1},{la:[0,300],lb:[600,3600,1],i2:[1500,900]}),
q(2,'So the second current is the voltage at node N, minus the output voltage, over {R2}.',[x_(`${I2} = ${fr(`${VN} − ${VO}`,R2)}`)],'x','b4',{...T,lb:1,lv:1}),
q(3,'Step 4 is KCL at node N. The current in {R1} is the current in {R2}.',[x_(`${I1} = ${I2}`)],'x','c1',{...T},{lb:[0,300]}),
q(3,'Put in the two currents.',[x_(`${fr(`${VA} − ${VN}`,R1)} = ${fr(`${VN} − ${VO}`,R2)}`)],'x','c2',{...T}),
q(3,'Multiply both sides by {R2}.',[x_(`${fr(R2,R1)} (${VA} − ${VN}) = ${VN} − ${VO}`)],'x','c3',{...T}),
q(3,'Solve for the output.',[x_(`${VO} = ${VN} − ${fr(R2,R1)} (${VA} − ${VN})`)],'x','c4',{...T}),
q(3,'Multiply out the bracket.',[x_(`${VO} = ${VN} − ${fr(R2,R1)} ${VA} + ${fr(R2,R1)} ${VN}`)],'x','c4b',{...T}),
q(3,'Collect the two terms that have the voltage at node N.',[x_(`${VO} = (1 + ${fr(R2,R1)}) ${VN} − ${fr(R2,R1)} ${VA}`)],'x','c5',{...T}),
q(3,'You know both parts. The first is the non-inverting gain, and the second is the inverting gain.',[`${VO} = `+x_(`(1 + ${fr(R2,R1)})`)+` ${VN} `+y_(`− ${fr(R2,R1)}`)+` ${VA}`],'x y','c5',{...T}),
q(4,'To subtract cleanly, choose the resistors so that both pairs have the same ratio. Call the ratio <i>k</i>.',[x_(`${fr(R2,R1)} = ${fr(R4,R3)} = ${k_}`)],'x','m1',{...T,mt:1},undefined,undefined,'To subtract cleanly, choose the resistors so that both pairs have the same ratio. Call the ratio kay.'),
q(4,'Divide the top and the bottom of the voltage divider by {R3}, and it becomes <i>k</i> over 1 plus <i>k</i>.',[x_(`${DV} = ${fr(`${R4}/${R3}`,`1 + ${R4}/${R3}`)} = ${fr(k_,`1 + ${k_}`)}`)],'x','m2',{...T,mt:1},undefined,undefined,'Divide the top and the bottom of the voltage divider by resistor 3, and it becomes kay, over 1 plus kay.'),
q(4,'The output uses the same ratio.',[x_(`${VO} = (1 + ${k_}) ${VN} − ${k_} ${VA}`)],'x','m3',{...T,mt:1}),
q(4,'Node N is at the divider voltage, so put that in.',[x_(`${VO} = (1 + ${k_}) ${fr(k_,`1 + ${k_}`)} ${VB} − ${k_} ${VA}`)],'x','m4',{...T,mt:1}),
q(4,'1 plus <i>k</i> cancels.',[x_(`${VO} = ${k_} ${VB} − ${k_} ${VA}`)],'x','m5',{...T,mt:1},undefined,undefined,'1 plus kay cancels.'),
q(4,'And there is the difference, multiplied by <i>k</i>.',[x_(`${VO} = ${k_} (${VB} − ${VA})`)],'x','m6',{...T,mt:1},undefined,undefined,'And there is the difference, multiplied by kay.'),
q(4,'Here are the two sources on one scale. The output is <i>k</i> times the gap between them.',[x_(`${VO} = ${k_} (${VB} − ${VA})`)],'x','m6',{...PL,n1:1,n2:1},{n1:[1300,900],n2:[3000,1400]},undefined,'Here are the two sources on one scale. The output is kay times the gap between them.'),
q(4,'Move both sources together. The gap does not change, so the output does not move.',[x_(`${VO} = ${k_} (${VB} − ${VA})`)],'x','m6',{...PL,n1:1,n2:1,pw:2},{pw:[300,8200,1]},{pw:0}),
q(4,'That is what this circuit is for. It amplifies the difference, and ignores what the two sources have in common.',[x_(`${VO} = ${k_} (${VB} − ${VA})`)],'x','m6',{...PL,n1:1,n2:1}),
q(5,'Now put in numbers. Source a is 1 volt and source b is 1.5 volts.',[x_(`${VA} = 1 V`),y_(`${VB} = 1.5 V`)],'x y','',{...X},undefined,undefined,'Now put in numbers. Source ay is 1 volt, and source bee is 1.5 volts.'),
q(5,'{R1} and {R3} are 10 kilohms, {R2} and {R4} are 40 kilohms, and the supplies are 15 volts.',[x_(`${R1} = ${R3} = 10 kΩ`),y_(`${R2} = ${R4} = 40 kΩ`),p('z','','±15 V')],'x y z','',{...X},undefined,undefined,'Resistors 1 and 3 are 10 kilohms, resistors 2 and 4 are 40 kilohms, and the supplies are 15 volts.'),
q(5,'Step 1. The divider: 40 over 50, times 1.5 volts, is 1.2 volts.',[x_(`${VP} = ${fr('40','50')} (1.5 V) = 1.2 V`)],'x','d1',{...X,vp:1,id:1}),
q(5,'Step 2. Node N is at 1.2 volts.',[x_(`${VN} = ${VP} = 1.2 V`)],'x','d2',{...X,vp:1,vn:1}),
q(5,'Step 3. 1 minus 1.2 is minus 0.2 volts, over 10 kilohms: minus 20 microamps. So this current really flows from node N back to source a.',[x_(`${I1} = ${fr('1 V − 1.2 V','10 kΩ')} = −20 μA`)],'x','d3',{...X,vp:1,vn:1,i1:1,neg:1},{i1:[4200,900]},undefined,'Step 3. 1 minus 1.2 is minus 0.2 volts, over 10 kilohms. Minus 20 microamps. So this current really flows from node N back to source ay.'),
q(5,'Step 4. The same current flows in {R2}.',[x_(`${I2} = ${I1} = −20 μA`)],'x','d4',{...Y}),
q(5,'Minus 20 microamps in 40 kilohms is minus 0.8 volts.',[x_(`${I2} ${R2} = (−20 μA)(40 kΩ) = −0.8 V`)],'x','d5',{...Y}),
q(5,'The output is the voltage at node N minus that drop: 1.2 plus 0.8, 2 volts.',[x_(`${VO} = ${VN} − ${I2} ${R2} = 1.2 V + 0.8 V = `+b('2 V'))],'x','d6',{...Y,vo:2/15,hp:1},{vo:[2500,1000],hp:[2500,700]}),
q(5,'Check it. The ratio is 4 and the gap is half a volt, so the output is 2 volts.',[x_(`${VO} = 4 (1.5 V − 1 V) = 2 V`)],'x','d7',{...Y,vo:2/15,hp:1}),
q(5,'Step 5. 2 volts is between the supplies, so the answer stands.',[x_('−15 V &lt; 2 V &lt; 15 V')],'x','d8',{...Y,vo:2/15,hp:1,ok:1},{ok:[1200,800]}),
q(6,'What if the ratios do not match? Make {R3} 20 and {R4} 30 kilohms, and put 1 volt on both sources. The difference is zero, so the output should be zero.',[x_(`${fr(R2,R1)} = 4`),y_(`${fr(R4,R3)} = 1.5`),p('z','',`${VB} − ${VA} = 0`)],'x y z','u1',{...X,un:1},undefined,undefined,'What if the ratios do not match? Make resistor 3, 20, and resistor 4, 30 kilohms, and put 1 volt on both sources. The difference is zero, so the output should be zero.'),
q(6,'Step 1. 30 over 50, times 1 volt, is 0.6 volts.',[x_(`${VP} = ${fr('30','50')} (1 V) = 0.6 V`)],'x','u2',{...X,un:1,vp:1,id:1}),
q(6,'Step 2. Node N is at 0.6 volts.',[x_(`${VN} = ${VP} = 0.6 V`)],'x','u3',{...X,un:1,vp:1,vn:1}),
q(6,'Steps 3 and 4 gave this equation, before we matched the resistors. {R2} over {R1} is still 4.',[x_(`${VO} = (1 + ${fr(R2,R1)}) ${VN} − ${fr(R2,R1)} ${VA}`)],'x','u4',{...X,un:1,vp:1,vn:1},undefined,undefined,'Steps 3 and 4 gave this equation, before we matched the resistors. Resistor 2 over resistor 1 is still 4.'),
q(6,'5 times 0.6, minus 4 times 1, is minus 1 volt. The output is wrong by a whole volt, so the ratios have to match.',[x_(`${VO} = 5 (0.6 V) − 4 (1 V) = `+b('−1 V'))],'x','u5',{...X,un:1,vp:1,vn:1,vo:-1/15,hp:1},{vo:[2600,1000],hp:[2600,700]})
];
function draw(s,W,H,th){const K=kit(th),{c,n,tx,wire,dot,zig,gnd,a}=K,{N,base}=AT,m=s.num>.5,u=s.un>.5,X=440;let o='';
 o+=loop(K,[[X,base],[30,base],[30,250],[X,250],[X,base]],s.la,th)+loop(K,[[X,base],[X,250],[N,250],[N,112],[AT.O,112],[AT.O,300],[AT.T,300],[AT.T,base],[X,base]],s.lb,th);
 /* each source in its own row, both on one ground rail */
 o+=wire([[30,base],[30,250]],1,c.ink,5,s.sa)+gnd(30,base,s.sa)+wire([[30,250],...zig(220,315,250),[N,250]],s.sa*2-1)+lie(K,105,250,s.sa);
 o+=wire([[30,350],...zig(220,315,350),[N,350],[AT.A,350]],s.sb*2-.6)+lie(K,105,350,s.sb*2)+wire([[X,350],[AT.A,350]],1,c.ink,5,1-s.sb)+wire([[N,350],...zigv(K,N,378,462),[N,base]],s.sb*3-2)+gnd(N,base,s.sb*4-3)+dot(N,350,8,c.ink,s.sb*4-3);
 o+=wire([[30,base],[X,base]],1,c.ink,5,s.lv)+drop(K,X,262,s.lv,c.vio,350)+wire([[X,base],[AT.T,base]],1,c.ink,5,s.lb)+drop(K,AT.T,312,s.lb,c.blue);
 o+=stage(K,s,{rf:m?'R_{2} = 40 kΩ':'R_{2}',lim:m?'15 V':'V_{CC}',vo:s.hp>.5?(u?'−1 V':'2 V'):'v_{o}'})+nodeN(K,s.nd);
 const rv=s.neg>.5;o+=runs(K,[[[137,250],[220,250]],[[315,250],[N-14,250]]],s.i1,rv)+runs(K,[[[N,236],[N,112],[482,112]],[[602,112],[AT.O,112],[AT.O,300],[AT.B+4,300]]],s.i2,rv)+runs(K,[[[137,350],[220,350]],[[315,350],[N,350],[N,378]],[[N,462],[N,492]]],s.id);
 o+=amps(K,176,250,m?'20 μA':'i_{1}',s.i1,{below:1,dir:rv?-1:1})+amps(K,412,112,m?'20 μA':'i_{2}',s.i2,{dir:rv?-1:1});
 const z=m?1.1:1.15;o+=tx(268,212,m?'R_{1} = 10 kΩ':'R_{1}',{an:'middle',z,op:s.sa*3-2})+tx(268,398,m?(u?'R_{3} = 20 kΩ':'R_{3} = 10 kΩ'):'R_{3}',{an:'middle',z,op:s.sb*3-1.5})+tx(388,432,m?(u?'R_{4} = 30 kΩ':'R_{4} = 40 kΩ'):'R_{4}',{z:1.15,op:s.sb*4-3});
 o+=(m?tx(44,204,'v_{a} = 1 V',{f:c.blue,z:1.1,op:s.sa})+tx(44,412,u?'v_{b} = 1 V':'v_{b} = 1.5 V',{f:c.blue,z:1.1,op:s.sb*2-1}):tx(105,204,'v_{a}',{an:'middle',f:c.blue,z:1.15,op:s.sa})+tx(105,412,'v_{b}',{an:'middle',f:c.blue,z:1.15,op:s.sb*2-1}));
 const v=u?'0.6 V':'1.2 V';o+=tx(m?370:376,234,m?'v_{n} = '+v:'v_{n}',{f:c.blue,z:m?1:1.1,op:s.vn})+tx(m?370:376,334,m?'v_{p} = '+v:'v_{p}',{f:c.blue,z:m?1:1.1,op:s.vp});
 o+=none(K,462,350,s.zp)+tx(434,385,'i_{p} = 0',{an:'middle',f:c.red,op:s.zp,z:1});
 o+=signs(K,218,324,284,s.la)+signs(K,468,616,144,s.lb);
 o+=scale(K,s,0,m?'15 V':'V_{CC}');
 /* both sources on one scale, and the output under it */
 const plot=(DW,DH)=>{const x0=DW/2-240,u0=110,y1=DH-172,y2=DH-62,sf=.55*Math.sin(s.pw*Math.PI)+.85,va=x0+u0*sf,vb=va+.55*u0,e=s.n2,xe=x0+.55*4*u0*e;let g='';
  g+=wire([[x0,y1],[x0+470,y1]],1,c.ink,4)+wire([[x0,y2],[x0+470,y2]],1,c.ink,4)+wire([[x0,y1-22],[x0,y1+22]],1,c.ink,5)+wire([[x0,y2-22],[x0,y2+22]],1,c.ink,5)+tx(x0-16,y1+8,'0',{an:'end'})+tx(x0-16,y2+8,'0',{an:'end'});
  g+=wire([[va,y1],[vb,y1]],1,c.vio,16,s.n1)+dot(va,y1,13,c.blue)+dot(vb,y1,13,c.blue)+tx(va,y1-26,'v_{a}',{an:'middle',f:c.blue,z:1.1})+tx(vb,y1-26,'v_{b}',{an:'middle',f:c.blue,z:1.1})+tx((va+vb)/2,y1+44,'the gap',{an:'middle',f:c.vio,op:s.n1});
  if(e>.01)g+=wire([[x0+3,y2],[xe,y2]],1,c.gr,16)+dot(xe,y2,13,c.gr)+tx(x0+.55*4*u0+22,y2-22,'v_{o} = 4 gaps, for k = 4',{f:c.gr,op:e*3-2,an:'middle'});return g};
 return place(K,s,W,H,862,o,plot,{h:528,ph:262})}
return{name:'Difference',parts,D,S,Z,draw}})();
/* ========== two op-amps ========== */
const TWO=(()=>{
const I1=J(1),I2=J(2),I3=J(3),F1=J('f1'),F2=J('f2'),V1=V('o1'),V2=V('o2'),R1=R_(1),R2=R_(2),R3=R_(3),RF1=R_('f1'),RF2=R_('f2'),nn=x=>`<span class="v">N${x}</span>`;
const parts=['Circuit','Op-amp 1','Op-amp 2','Check'];
const D=[
[1,'a1',`1, 2.&ensp;node ${nn(1)}: 0 V`],[1,'a2',`3.&ensp;${I1} = 0.5 V/10 kΩ = 50 μA`],[1,'a3',`4.&ensp;${F1} = ${I1} = 50 μA`],[1,'a4',`${V1} = −(50 μA)(30 kΩ) = −1.5 V`],[1,'a5',`5.&ensp;−15 V &lt; −1.5 V &lt; 15 V`],
[2,'b1',`1, 2.&ensp;node ${nn(2)}: 0 V`],[2,'b2',`3.&ensp;${I2} = −1.5 V/15 kΩ = −100 μA`],[2,'b3',`${I3} = 0.5 V/10 kΩ = 50 μA`],[2,'b4',`4.&ensp;${F2} = −100 + 50 = −50 μA`],[2,'b5',`${V2} = −(−50 μA)(30 kΩ) = 1.5 V`],[2,'b6',`5.&ensp;−15 V &lt; 1.5 V &lt; 15 V`],
[3,'c1',`op-amp 1: −30/10 = −3`],[3,'c2',`${V1} = −3 (0.5 V) = −1.5 V`],[3,'c3',`op-amp 2: −30/15 = −2, −30/10 = −3`],[3,'c4',`${V2} = −2 (−1.5 V) − 3 (0.5 V)`],[3,'c5',`${V2} = 3 V − 1.5 V = 1.5 V`]];
const Z=zero('b1 b2 f1 f2 i1 g1 v1 i2 i3 g2 v2 z1 z2 kx oc num');
const C={b1:1,b2:1,num:1},A1={...C,f1:1},A2={...C,f2:1,v1:1},E={...C,v1:1,v2:1};
const S=[
q(0,'Two op-amps look harder, but the five steps do not change. Do them for one op-amp at a time, from left to right.',[x_(w('one op-amp at a time, left to right'))],'x','',{...C}),
q(0,'Op-amp 1 is an inverting amplifier, driven by the 0.5 volt source.',[x_(`${VS} = 0.5 V`),y_(`${R1} = 10 kΩ`),p('z','',`${RF1} = 30 kΩ`)],'x y z','',{...C,f1:1}),
q(0,'Op-amp 2 is a summing amplifier. One input is the output of op-amp 1, and the other is the source itself.',[x_(`${R2} = 15 kΩ`),y_(`${R3} = 10 kΩ`),p('z','',`${RF2} = 30 kΩ`)],'x y z','',{...C,f2:1}),
q(0,'Op-amp 1 can be solved by itself. Nothing comes back to it from op-amp 2, and an ideal op-amp holds its output voltage whatever is connected to it.',[x_(`${RO} = 0`)],'x','',{...C,f1:1}),
q(1,'Steps 1 and 2. The non-inverting terminal of op-amp 1 is at ground, so node N1 is at zero.',[x_(w('node ')+nn(1)+w(' at 0 V'))],'x','a1',{...A1,z1:1},undefined,undefined,'Steps 1 and 2. The non-inverting terminal of op amp 1 is at ground, so node N 1 is at zero.'),
q(1,'Step 3. 0.5 volts across 10 kilohms is 50 microamps.',[x_(`${I1} = ${fr('0.5 V','10 kΩ')} = 50 μA`)],'x','a2',{...A1,z1:1,i1:1}),
q(1,'Step 4. The same current goes through the 30 kilohm feedback resistor.',[x_(`${F1} = ${I1} = 50 μA`)],'x','a3',{...A1,z1:1,i1:1,g1:1}),
q(1,'It drops 1.5 volts, starting from zero. So the output of op-amp 1 is minus 1.5 volts.',[x_(`${V1} = −(50 μA)(30 kΩ) = `+b('−1.5 V'))],'x','a4',{...A1,z1:1,i1:1,g1:1,v1:1},{v1:[2600,700]}),
q(1,'Step 5. The supplies are 15 volts, so this is inside the limits. Now it is a known voltage, and an input to op-amp 2.',[x_('−15 V &lt; −1.5 V &lt; 15 V')],'x','a5',{...A1,z1:1,i1:1,g1:1,v1:1}),
q(2,'Steps 1 and 2 again. Node N2 is at zero.',[x_(w('node ')+nn(2)+w(' at 0 V'))],'x','b1',{...A2,z2:1},undefined,undefined,'Steps 1 and 2 again. Node N 2 is at zero.'),
q(2,'Step 3. The left end of the 15 kilohm resistor is at minus 1.5 volts, so its current is minus 100 microamps. It really flows from node N2 toward op-amp 1.',[x_(`${I2} = ${fr('−1.5 V','15 kΩ')} = −100 μA`)],'x','b2',{...A2,z2:1,i2:1},{i2:[3800,900]},undefined,'Step 3. The left end of the 15 kilohm resistor is at minus 1.5 volts, so its current is minus 100 microamps. It really flows from node N 2, toward op amp 1.'),
q(2,'From the source, 0.5 volts across 10 kilohms is 50 microamps into node N2.',[x_(`${I3} = ${fr('0.5 V','10 kΩ')} = 50 μA`)],'x','b3',{...A2,z2:1,i2:1,i3:1},undefined,undefined,'From the source, 0.5 volts across 10 kilohms is 50 microamps into node N 2.'),
q(2,'Step 4. Add the two at node N2: minus 100 plus 50 is minus 50 microamps in the feedback resistor.',[x_(`${F2} = −100 + 50 = −50 μA`)],'x','b4',{...A2,z2:1,i2:1,i3:1,g2:1},undefined,undefined,'Step 4. Add the two at node N 2. Minus 100 plus 50 is minus 50 microamps in the feedback resistor.'),
q(2,'The current is negative, so the output is above zero: plus 1.5 volts.',[x_(`${V2} = −(−50 μA)(30 kΩ) = `+b('1.5 V'))],'x','b5',{...A2,z2:1,i2:1,i3:1,g2:1,v2:1},{v2:[1800,700]}),
q(2,'Step 5. It is between the supplies, so the answer stands.',[x_('−15 V &lt; 1.5 V &lt; 15 V')],'x','b6',{...A2,z2:1,i2:1,i3:1,g2:1,v2:1}),
q(3,'Check it with the gains. Op-amp 1 has a gain of minus 3, so its output is minus 1.5 volts.',[x_(`${V1} = −${fr('30','10')} (0.5 V) = −1.5 V`)],'x','c1 c2',{...E,f1:1}),
q(3,'Op-amp 2 has a gain of minus 2 for that voltage, and minus 3 for the source.',[x_(`−${fr('30','15')} = −2`),y_(`−${fr('30','10')} = −3`)],'x y','c3',{...E,f2:1}),
q(3,'That gives plus 3 volts and minus 1.5 volts. Together, plus 1.5 volts, the same answer.',[x_(`${V2} = −2 (−1.5 V) − 3 (0.5 V) = 1.5 V`)],'x','c4 c5',{...E}),
q(3,'One warning. Do not use KCL at an op-amp output to find its voltage. The op-amp gives or takes whatever current is needed there, and you do not know it yet.',[x_(w('no KCL at an op-amp output'))],'x','',{...E,kx:1},{kx:[1200,800]}),
q(3,'That is all of it: five steps, every time. Now move the sliders, and then try the four problems.',[x_(w('five steps, every time'))],'x','',{...E})
];
function draw(s,W,H,th){const K=kit(th),{c,n,tx,wire,dot,zig,gnd,tri,a,hl}=K,T=1-.75*s.f2,U=1-.75*s.f1,N1=300,A1=386,O1=590,N2=812,A2=896,O2=1100;let g1='',g2='',o='';
 const amp=(x,y,name)=>tri(x,y,162,190,1)+tx(x+14,y-40,'−',{z:1.5,halo:0})+tx(x+14,y+60,'+',{z:1.5,halo:0})+tx(x+66,y+9,name,{z:1.35,an:'middle',halo:0}),R=(x,y,t)=>tx(x,y,t,{an:'middle',z:1.15});
 K.dim=1-s.f2;g1+=wire([[60,250],...zig(140,235,250),[A1,250]])+wire([[N1,250],[N1,140],...zig(392,498,140),[O1,140],[O1,300]])+wire([[A1,350],[350,350],[350,430]])+gnd(350,430)+wire([[A1+162,300],[O1,300]])+amp(A1,300,'1')+dot(O1,300,8,c.ink)+R(188,212,'R_{1} = 10 kΩ')+R(445,100,'R_{f1} = 30 kΩ')+nodeN(K,1,N1,250,'N1');K.dim=1-s.f1;
 g2+=wire([[60,250],[60,40],...zig(655,750,40),[N2,40],[N2,300]])+wire([[O1,300],...zig(655,750,300),[A2,300]])+wire([[N2,190],...zig(902,1008,190),[O2,190],[O2,350]])+wire([[A2,400],[860,400],[860,480]])+gnd(860,480)+wire([[A2+162,350],[1141,350]])+amp(A2,350,'2')+dot(O2,350,8,c.ink)+dot(N2,190,8,c.vio)+dot(O1,300,8,c.ink)+`<circle cx="1148" cy="350" r="7" fill="${c.bg}" stroke="${c.ink}" stroke-width="5"/>`+R(702,262,'R_{2} = 15 kΩ')+R(702,84,'R_{3} = 10 kΩ')+R(955,150,'R_{f2} = 30 kΩ')+nodeN(K,1,N2,300,'N2');K.dim=1;
 o+=(s.kx>.01?hl(O1,300,s.kx)+hl(O2,350,s.kx):'')+wire([[60,394],[60,250]])+stand(K,60,1)+tx(108,439,'v_{s} = 0.5 V',{f:c.blue,z:1.15})+`<g ${a(U)}>${g2}</g><g ${a(T)}>${g1}</g>`+dot(60,250,8,c.ink)+dot(O1,300,8,c.ink);
 o+=runs(K,[[[60,390],[60,250],[140,250]],[[235,250],[N1-14,250]]],s.i1)+runs(K,[[[N1,236],[N1,140],[392,140]],[[498,140],[O1,140],[O1,300],[A1+166,300]]],s.g1)+runs(K,[[[N2-14,300],[750,300]],[[655,300],[A1+166,300]]],s.i2)+runs(K,[[[60,390],[60,40],[655,40]],[[750,40],[N2,40],[N2,286]]],s.i3)+runs(K,[[[A2+166,350],[O2,350],[O2,190],[1008,190]],[[902,190],[N2,190],[N2,286]]],s.g2);
 o+=amps(K,100,250,'50 μA',s.i1,{below:1,dx:8})+amps(K,350,140,'50 μA',s.g1,{below:1})+amps(K,170,40,'50 μA',s.i3,{below:1})+amps(K,776,300,'100 μA',s.i2,{below:1,dir:-1,z:.95})+amps(K,858,190,'50 μA',s.g2,{below:1,dir:-1});
 o+=tx(562,346,s.v1>.5?'v_{o1} = −1.5 V':'v_{o1}',{f:c.blue,z:1.1})+(s.v2>.5?tx(1176,404,'v_{o2} = 1.5 V',{an:'end',f:c.blue,z:1.1}):tx(1112,392,'v_{o2}',{f:c.blue,z:1.1}))+tx(316,234,'0 V',{f:c.blue,op:s.z1,z:1.1})+tx(828,284,'0 V',{f:c.blue,op:s.z2,z:1.1});
 o+=none(K,O1,300,s.kx)+none(K,O2,350,s.kx)+tx(620,500,'both op-amps on ±15 V supplies',{an:'middle',f:c.blue});
 return place(K,s,W,H,1180,o,()=>'',{h:530})}
Object.assign(Z,{sh:0,pz:0});
return{name:'Two op-amps',wide:1180,parts,D,S,Z,draw}})();
// ── END CHAPTERS 2-6 ─────────────────────────────────────────────────────────────────────────────
