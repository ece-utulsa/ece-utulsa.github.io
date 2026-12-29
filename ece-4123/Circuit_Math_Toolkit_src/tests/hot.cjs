// old kept state (A, B) must load; idea 10 off/on; unit switch keeps values; add/remove/swap/keep
const {JSDOM,VirtualConsole}=require('jsdom'),fs=require('fs');const vc=new VirtualConsole();vc.on('jsdomError',e=>console.log('ERR',e.detail?.stack||e.message));
const go=data=>new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){w.matchMedia=()=>({matches:true});w.claude={hot:{data,snapshot(f){w.snap=f}}}}}).window;
let w=go({S:{view:'calc',ang:'rad',A:'7',B:'j2',op:'mul',n:'2',off:[3,8],tags:false,dark:true}}),$=i=>w.document.getElementById(i),ck=s=>w.document.querySelector(s).dispatchEvent(new w.MouseEvent('click',{bubbles:true})),ty=(e,v)=>{e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))};
console.log($('A').value,$('B').value,$('result').textContent.slice(0,20),w.document.documentElement.dataset.view);
ck('#add');console.log('C',$('C').value,'focus',w.document.activeElement.id);ty($('C'),'5∠1');ck('[data-op=form]');ty($('form'),'c*2∠0.5+a||b');const r=$('result').textContent;ck('[data-ang=deg]');console.log($('C').value,'|',$('form').value,'|',r,'|',$('result').textContent);
const s=JSON.parse(JSON.stringify(w.snap()));const w2=go(s);console.log('kept',w2.document.getElementById('form').value,w2.document.getElementById('C').value);
ck('#keep');console.log('D',$('D').value);ck('#drop');ck('#drop');console.log($('nums').children.length,$('result').textContent);ck('#add');console.log('C back',$('C').value);ck('#swap');console.log($('A').value,$('B').value);
ck('#idea10');console.log('off:',w.document.querySelector('[data-op=form]').hidden,$('formWrap').hidden,$('result').textContent.slice(0,12));ck('#idea10');console.log(w.document.querySelector('[data-op=form]').hidden);
