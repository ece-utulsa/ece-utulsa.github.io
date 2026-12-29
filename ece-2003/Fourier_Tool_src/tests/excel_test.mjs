// node excel_test.mjs PAGE FOLDER_WITH_FILES . Files are made by make_excel_files.py
import c from '@sparticuz/chromium';import {chromium} from 'playwright-core';import path from 'path';
const b=await chromium.launch({executablePath:await c.executablePath(),args:c.args,headless:true}),p=await b.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(6000);
const csp={};let bad=0;p.on('console',m=>{if(/Content Security/.test(m.text())){const k=m.text().slice(0,130);csp[k]=(csp[k]||0)+1}else if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});p.on('pageerror',e=>{bad++;console.log('PAGE ERROR',e.message)});
await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForTimeout(300);await p.click('#tab-data');
const want={'lo.xlsx':/^1000 readings/,'plain.xlsx':/^1000 readings.*1000 a second/,'stored.xlsx':/^1000 readings/,'nohead.xlsx':/^1000 readings/,'title.xlsx':/Read the first of 3 sheets/,'clock.xlsx':/turned into seconds/,'gap.xlsx':/NOTE/,'one.xlsx':/needs two columns/,'fake.xlsx':/not an .xlsx file/,'old.xls':/old Excel format/,'cut.xlsx':/damaged|could not be read/,'bomb.xlsx':/too large/};
for(const [f,re] of Object.entries(want)){await p.click('#samples button:first-child');await p.setInputFiles('#file',path.join(process.argv[3],f));await p.waitForTimeout(f==='bomb.xlsx'?2500:500);
 if(f==='gap.xlsx')await p.selectOption('#xCol','2');if(f==='title.xlsx'){await p.waitForTimeout(50)}
 const cap=await p.innerText('#dCap'),note=await p.innerText('#dNote'),top=await p.$$eval('#dPeaks tbody tr',t=>t.slice(0,2).map(r=>[...r.cells].map(q=>q.textContent).join(' ')).join(' ; '));
 const good=f==='gap.xlsx'?/^1000 readings/.test(cap):re.test(cap+'\n'+note),line=!/^(plain|stored|nohead|title|clock|gap)/.test(f)||/^60 1 /.test(top)||/ 60 1 /.test(' '+top);if(!good||!line)bad++;console.log(good&&line?'ok  ':'FAIL',f,'|',cap.slice(0,70),'|',note.replace(/\s+/g,' '),'|',top)}
console.log(bad,'failed');for(const k in csp)console.log('CSP ×'+csp[k],k);await b.close();
