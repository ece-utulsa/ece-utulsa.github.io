// Reads every file in files/ through the page's own reader, checks the values, and writes a file back.
// To add a file saved by Excel itself: put it in files/ and list it in WANT.
const L=require('./lib.js'),fs=require('fs'),D=__dirname+'/files/';let ok=0,bad=0;const t=(n,c,x)=>{c?ok++:(bad++,console.log('FAIL',n,x??''))};
const GONE='no two columns',WANT={ // file: [sheet, columns, rows, sum of the readable numbers in the first two columns]
 'lab.xlsx':[['Cover',GONE],['Run 1','t|v',3,18]],
 'several_sheets.xlsx':[['Cover',GONE],['Run & <1>','t (ms)|v (V)|when|ok',5,22.5],['Third','a|b',3,1206.5]],
 'several_sheets_libreoffice.xlsx':[['Cover',GONE],['Run & <1>','t (ms)|v (V)|when|ok',5,30.5],['Third','a|b',3,1206.5]],
 'title.xlsx':[['Run 1','t|v',1000,1499.5],['x0','Column 1|Column 2',1,18],['x1','Column 1|Column 2',1,18]],
 'gap.xlsx':[['Run 1','t|note|v',1000,499.5]],'stored.xlsx':[['Run 1','time (s)|volts, "ch1"',1000,1499.5]],'nohead.xlsx':[['S','Column 1|Column 2',1000,1499.5]],'clock.xlsx':[['Run 1',GONE]],
 'fake.xlsx':'isn’t an .xlsx','damaged.xlsx':'couldn’t be read','entity_bomb.xlsx':'damaged','old_format.xls':'isn’t an .xlsx'};
(async()=>{const {b,p}=await L.open();await p.evaluate(()=>{const i=document.createElement('input');i.type='file';i.id='probe';document.body.append(i)});
for(const [f,want] of Object.entries(WANT)){await p.setInputFiles('#probe',D+f);
 const got=await p.evaluate(async()=>{try{return (await Excel.read(await document.querySelector('#probe').files[0].arrayBuffer())).map(q=>{const T=E.table(q.rows);if(T.error)return[q.name,'no two columns'];let n=0;for(const r of T.rows)for(const c of r.slice(0,2)){const v=E.readNumber(c);if(v===v)n+=v}return[q.name,T.cols.join('|'),T.rows.length,Number(n.toFixed(6))]})}catch(e){return e.why||'RAW ERROR '+e.message}});
 t(f,typeof want==='string'?typeof got==='string'&&got.includes(want):JSON.stringify(got)===JSON.stringify(want),JSON.stringify(got))}
const rows=[['=1+1','a & b <c> "q" é Ω'],[1.5e-9,-3],['','0012'],[1/3,1e300]];const r=await p.evaluate(async rows=>{const b=await Excel.write([{name:'Set 1',rows},{name:'Set 2',rows:[['x','y'],[1,2]]}]),u=new Uint8Array(await b.arrayBuffer());return{back:await Excel.read(u.buffer),u:[...u]}},rows);
t('written file reads back',JSON.stringify(r.back[0].rows)===JSON.stringify(rows)&&r.back[1].name==='Set 2',JSON.stringify(r.back));fs.writeFileSync(L.out+'/written.xlsx',Buffer.from(r.u));console.log('open this in Excel too:',L.out+'/written.xlsx');
await p.click('#tab-data');await p.setInputFiles('#file',D+'old_format.xls');await p.waitForTimeout(200);t('.xls message',(await p.textContent('#fileMsg')).includes('old Excel format'));
const big=await p.evaluate(async()=>{const rows=[['x','y']];for(let i=0;i<200000;i++)rows.push([i,Math.sin(i/9000)]);const b=await(await Excel.write([{name:'S',rows}])).arrayBuffer(),t=performance.now(),q=await Excel.read(b);return[q[0].rows.length,q[0].rows[200000][1]===rows[200000][1],Math.round(performance.now()-t)]});t('200,000 rows',big[0]===200001&&big[1],big);console.log('200,000 rows read in',big[2],'ms');
t('console',!p.errs.length,p.errs);console.log(ok,'ok',bad,'bad');await b.close();process.exit(bad?1:0)})()
