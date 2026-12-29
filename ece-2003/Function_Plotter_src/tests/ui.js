const L=require('./lib.js');const fs=require('fs');const E=require('../approved/src/engine.js');
(async()=>{const {b,p,ctx}=await L.open({vp:{width:1366,height:768}});let ok=0,bad=0;const t=(n,c,x)=>{c?ok++:(bad++,console.log('FAIL',n,x??''))};const w=(ms=80)=>p.waitForTimeout(ms);
const txt=s=>p.textContent(s),val=s=>p.inputValue(s);const fx=async(i,s)=>{await p.locator('.fx').nth(i).fill(s);await w()};const read=i=>p.locator('.curve .read').nth(i).textContent();
const at=async frac=>{const g=await p.evaluate(()=>{const r=document.querySelector('#plot').getBoundingClientRect();const g=last.geo;return{x:r.x+g.L*r.width/g.W,w:(g.W-g.L-g.R)*r.width/g.W,y:r.y+r.height/2}});await p.mouse.move(g.x+g.w*frac,g.y);await w(40);return txt('#readout')};
t('home x',(await val('#x1'))==='0.05',await val('#x1'));t('no notes',(await txt('#notes'))==='',await txt('#notes'));
let r=await at(.2);t('RC at tau',/3\.161 V/.test(r)&&/1\.839 mA/.test(r),r);
// typed value
await p.locator('.sl .val').nth(1).fill('4.7k');await w();r=await at(.94);t('4.7k',/v ?C|vC/.test(r)&&/3\.161 V/.test(r),r);
await p.locator('.sl .val').nth(1).fill('47k');await w();t('widens',await p.evaluate(()=>S.params.R.max===470000));
await p.locator('.sl .val').nth(1).fill('abc');await w();t('bad value',(await p.locator('.sl .bad').nth(1).textContent()).includes('Type a number'));
// slider
await p.locator('.sl input[type=range]').nth(0).focus();await p.keyboard.press('ArrowRight');await w();t('slider step',await p.evaluate(()=>S.params.V.value!==5));
// limits
await p.locator('.sl .more').nth(0).click();await p.locator('.sl .lims input').nth(1).fill('20');await p.keyboard.press('Tab');await w();t('limit',await p.evaluate(()=>S.params.V.max===20));
// play
await p.locator('.sl button[aria-label^="Play"]').nth(0).click();await w(700);const v1=await p.evaluate(()=>[S.params.V.value,JSON.stringify(last.panes.map(q=>[q.lo,q.hi]))]);await w(700);const v2=await p.evaluate(()=>[S.params.V.value,JSON.stringify(last.panes.map(q=>[q.lo,q.hi]))]);t('plays',v1[0]!==v2[0]);t('axis still',v1[1]===v2[1],v1+v2);await p.locator('.sl button[aria-label^="Stop"]').nth(0).click();await w();const a=await p.evaluate(()=>S.params.V.value);await w(200);t('stops',a===await p.evaluate(()=>S.params.V.value));
// clear, undo
await p.click('#clear');await w();t('clear',(await p.locator('.curve').count())===1&&!(await p.locator('.sl').count()));await p.click('#undo');await w();t('undo',(await p.locator('.curve').count())===2);await p.click('#clear');
await fx(0,'ln(x)');t('ln gap note',(await txt('#notes')).includes('log of zero'),await txt('#notes'));r=await at(.75);t('ln',/1\.609/.test(r),r);
await fx(0,'log(100)*x');r=await at(.75);t('log10',/= 10$/.test(r.trim()),r);
await fx(0,'170*cos(377*x)');t('cycles',(await txt('#notes')).includes('1,200 cycles'),await txt('#notes'));await p.click('#notes button');await w();t('3 cycles',Math.abs(await p.evaluate(()=>S.x[1]-S.x[0])-6*Math.PI/377)<1e-3);
await p.click('#fit');await w();await fx(0,'tan(x)');t('poles',(await txt('#notes')).includes('6 places'),await txt('#notes'));
await fx(0,'5*u(t-2)');t('t axis',(await val('#x0'))==='0'&&(await val('#x1'))==='10');t('sec',(await txt('#xunit'))==='seconds');r=await at(.1);t('step 0',/= 0/.test(r),r);
await fx(0,'5*u(t-2)');await p.click('#add');await fx(1,'x^2');t('mix',(await read(1)).includes('uses t'),await read(1));await fx(1,'f_1*2');r=await at(.5);t('ref',/10/.test(r),r);await fx(1,'f_2+1');t('self',(await read(1)).includes('itself'),await read(1));
for(const [s,m] of [['sin(','finished'],['snh(t)','know'],['','Type a function'],['sin(t))','too many'],['2 3','side by side']]){await fx(1,s);t('err '+s,(await read(1)).includes(m),await read(1))}
// name
await p.locator('.nm').nth(0).fill('sin');await p.keyboard.press('Tab');await w();t('bad name',(await txt('#say')).includes('already'));await fx(1,'f_1+1');await p.locator('.nm').nth(0).fill('v_s');await p.keyboard.press('Tab');await w();t('rename follows',(await val('.fx >> nth=1'))==='v_s+1',await val('.fx >> nth=1'));
// unit
await p.locator('.cread button[aria-label^="More"]').nth(0).click();await p.locator('.tools select').nth(0).selectOption('V');await w();t('two panes',await p.evaluate(()=>last.panes.length===2));
await p.locator('.tools input[type=color]').nth(0).fill('#aa00aa');await w();t('color',(await p.innerHTML('#plot')).includes('#aa00aa'));
await p.locator('.eye').nth(0).click();await w();t('hide',await p.evaluate(()=>last.panes.length===1));await p.locator('.eye').nth(0).click();
await p.locator('.tools button').nth(0).click();await w();t('remove',(await p.locator('.curve').count())===1);t('missing ref is slider',(await p.locator('.sl').count())===1);await p.click('#undo');await w();t('undo rm',(await p.locator('.curve').count())===2);
// axis typed
await p.fill('#x0','1');await p.fill('#x1','0');await w();t('bad x',(await txt('#xbad')).includes('smaller'));await p.fill('#x1','2pi');await w();t('2pi',Math.abs(await p.evaluate(()=>S.x[1])-6.2832)<1e-3);
// degrees
await p.click('#clear');await fx(0,'sin(x+phi)');await p.click('[data-ang=deg]');await w();t('phi deg',await p.evaluate(()=>S.params.phi.max===180));await p.locator('.sl .val').nth(0).fill('90');await w();r=await at(.5);t('sin90',/= 1$/.test(r.trim()),r);await p.click('[data-ang=rad]');await w();t('phi back',Math.abs(await p.evaluate(()=>S.params.phi.value)-Math.PI/2)<1e-4);
// drag, box, fit
const box=async(x0,y0,x1,y1)=>{const q=await p.locator('#plot').boundingBox();await p.mouse.move(q.x+x0*q.width,q.y+y0*q.height);await p.mouse.down();await p.mouse.move(q.x+(x0+x1)/2*q.width,q.y+(y0+y1)/2*q.height,{steps:3});await p.mouse.move(q.x+x1*q.width,q.y+y1*q.height,{steps:3});await p.mouse.up();await w()};
await box(.6,.5,.4,.5);t('pan',await p.evaluate(()=>S.x[0]>-9&&Math.abs(S.x[1]-S.x[0]-20)<1e-9));await p.click('#fit');await w();t('fit',await p.evaluate(()=>S.x[0]===-10));await p.click('[data-m=box]');await box(.3,.3,.6,.7);t('box',await p.evaluate(()=>S.x[1]-S.x[0]<8&&!!S.y['']));t('held note',(await txt('#notes')).includes('held'));await p.click('#fit');await w();t('fit y',await p.evaluate(()=>!S.y['']));await p.click('[data-m=move]');await p.click('#zin');await w();t('zin',await p.evaluate(()=>S.x[1]===5));
// title etc
await p.click('#axesBox summary');await p.fill('#title','Test <b>x</b>');await p.fill('#ylabel','Volts');await p.locator('#yaxes input').nth(0).fill('-3');await p.locator('#yaxes input').nth(1).fill('3');await w();t('manual y',await p.evaluate(()=>last.panes[0].hi===3));t('title text',(await txt('#plot')).includes('<b>x</b>'));
await p.click('#styleBox summary');for(const q of await p.locator('#style input[type=checkbox]').all())await q.click();for(const q of await p.locator('#style input[type=range]').all()){await q.focus();await p.keyboard.press('End')}for(const i of [0,1])await p.locator('#style select').nth(i).selectOption({index:2});await w();await p.locator('#plot').screenshot({path:L.out+'/u_style.png'});await p.click('text=Reset the style');await w();t('reset',await p.evaluate(()=>JSON.stringify(S.st)===JSON.stringify(STYLE)));
// saves
for(const y of ['png','svg','jpeg']){await p.click('#save');const [d]=await Promise.all([p.waitForEvent('download'),p.click(`#saveBar [data-t=${y}]`)]);await d.saveAs(L.out+'/save.'+y);t('save '+y,fs.statSync(L.out+'/save.'+y).size>3000)}
// data
await p.click('#tab-data');const csv=async(n,s)=>{await p.setInputFiles('#file',{name:n,mimeType:'text/csv',buffer:Buffer.from(s)});await w(120)};
await csv('A.CSV','note\n\ntime,volts\n1,2\n2,"1,200"\n3,bad\n4,8\n');t('csv note',(await txt('#columns')).includes('Used 3 of 4 rows. 1 had'),await txt('#columns'));await p.click('text=Add these points');await w();t('set',await p.evaluate(()=>S.sets[0].y.join()==='2,1200,8'));
await csv('x.csv','<img src=x onerror="window.hacked=1">,b\n1,2\n2,3\n');await p.click('text=Add these points');await w(200);t('no script',!(await p.evaluate(()=>window.hacked)));t('two files',(await p.locator('#files select').count())===1);
await csv('big.csv','a,b\n'+Array.from({length:200000},(_,i)=>i+','+Math.sin(i/9000)).join('\n'));const t0=Date.now();await p.click('text=Add these points');await w();await p.evaluate(()=>1);t('200k',await p.evaluate(()=>S.sets.at(-1).x.length===200000)&&Date.now()-t0<6000,Date.now()-t0);console.log('200k points ms',Date.now()-t0);
await csv('none.csv','hello\nthere\n');t('no cols',(await txt('#fileMsg')).includes('couldn’t find'),await txt('#fileMsg'));await csv('z.pdf','x');t('type',(await txt('#fileMsg')).includes('isn’t a CSV'));
await p.click('#undo').catch(()=>{});
// excel
await p.click('#tab-plot');await p.click('#clear');await p.click('#tab-data');await p.setInputFiles('#file',__dirname+'/files/lab.xlsx');await w(1200);t('excel',(await txt('#files')).includes('Run 1'),await txt('#fileMsg'));await p.click('text=Add these points');await w();await p.check('text=Best-fit line');await w();t('fit',(await txt('#sets')).includes('y = 2x + 0')&&(await txt('#sets')).includes('1.0000'),await txt('#sets'));
for(const [q,n] of [['Save points as CSV','points.csv'],['Save as Excel','points.xlsx']]){const [d]=await Promise.all([p.waitForEvent('download'),p.click('text='+q)]);await d.saveAs(L.out+'/'+n);t(q,fs.statSync(L.out+'/'+n).size>20)}
// 3D
await p.click('#tab-3d');await w(200);for(const k of [...Object.keys(E.SURFACES),'own']){await p.selectOption('#surf',k);await w(150);t('3d '+k,await p.evaluate(()=>!!shot&&shot.pts.length>500))}
t('own sliders',(await p.locator('#sliders3 .sl').count())===2);await p.fill('#own','sin(x)*q+');await w();t('own err',(await txt('#ownRead')).includes('finished'));await p.fill('#own','sqrt(x)+y');await w();t('own holes',(await txt('#notes3')).includes('holes'));
await p.selectOption('#surf','saddle');await w();const mat=await p.evaluate(()=>{const q=shot.pts.find(q=>Math.abs(q[2]-5)<.01&&Math.abs(q[3])<.11);return q});t('saddle +x',mat[4]>24,mat);
for(let i=0;i<7;i++){await p.evaluate(i=>{const s=document.querySelector('#cmap');s.selectedIndex=i;s.onchange()},i);await w(60)}
await p.fill('#sx0','9');await w();t('3d range',(await txt('#sbad')).includes('smaller'));await p.fill('#sx0','-5');
await p.evaluate(()=>{document.querySelector('#res').value=100;document.querySelector('#res').oninput()});await w(300);console.log('3D 100x100 ms',await p.evaluate(()=>{const t=performance.now();for(let i=0;i<5;i++)draw3();return (performance.now()-t)/5}));
{const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save3')]);t('3d save',!!d)}
// idle
for(const q of ['plot','data','3d']){await p.click('#tab-'+q);await p.mouse.move(5,5);await w(400);const n=await p.evaluate(()=>new Promise(r=>{let n=0;const o=requestAnimationFrame;window.requestAnimationFrame=f=>{n++;return o(f)};setTimeout(()=>{window.requestAnimationFrame=o;r(n)},1000)}));t('idle '+q,n===0,n)}
// names on all controls
const un=await p.evaluate(()=>[...document.querySelectorAll('button,input,select')].filter(e=>!(e.getAttribute('aria-label')||e.labels?.length||e.textContent.trim())).map(e=>e.outerHTML.slice(0,80)));t('named',!un.length,un);
t('errors',!p.errs.length,p.errs);console.log(ok,'ok',bad,'bad',p.dialogs);await b.close()})().catch(e=>{console.log(e);process.exit(1)})
