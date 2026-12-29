// Opens a page in headless Chromium. FP=<file> tests another build; default is the approved page.
const path=require('path'),{pathToFileURL}=require('url'),{chromium:pw}=require('playwright-core');
exports.out=path.join(__dirname,'out',String(process.pid)); // own folder, so two runs can go side by side
require('fs').mkdirSync(exports.out,{recursive:true});
exports.open=async(opt={})=>{const c=(await import('@sparticuz/chromium')).default;
 const b=await pw.launch({executablePath:process.env.CHROME||await c.executablePath(),args:['--no-sandbox','--headless=shell'],headless:true});
 const ctx=await b.newContext({viewport:opt.vp||{width:1366,height:768},acceptDownloads:true});const p=await ctx.newPage();
 p.dialogs=[];p.errs=[];p.on('dialog',d=>{p.dialogs.push(d.message());d.accept()});p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()=='error'&&p.errs.push(m.text()));
 p.on('request',r=>/^https?:/.test(r.url())&&p.errs.push('network request: '+r.url()));
 await p.goto(pathToFileURL(path.resolve(opt.file||process.env.FP||path.join(__dirname,'../approved/index.html'))).href);await p.waitForTimeout(800);return {b,p,ctx}};
