const {JSDOM,VirtualConsole}=require('jsdom');const fs=require('fs');const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('ERR',e.detail?.stack||e.message));vc.on('error',(...a)=>console.log('CE',...a));
const d=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.matchMedia=()=>({matches:true})}});
module.exports=d.window;
if(require.main===module){const D=d.window.document;console.log(D.getElementById('view-calc').textContent.replace(/\s+/g,' '));D.getElementById('tab-solve').click();console.log(D.getElementById('view-solve').textContent.replace(/\s+/g,' '))}
