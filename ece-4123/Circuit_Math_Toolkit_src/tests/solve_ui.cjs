const w=require('./smoke.cjs'),D=w.document,fs=require('fs');const $=i=>D.getElementById(i),ty=(e,v)=>{e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}))};let seed=5;const R=()=>(seed=seed*16807%2147483647)/2147483647;
$('tab-solve').click();const out=[];let bad=0;
for(let k=0;k<70;k++){const m=k%2?'node':'mesh';D.querySelector(`[data-mode=${m}]`).click();const n=1+k%7;while(+$('size').textContent<n)$('inc').click();while(+$('size').textContent>n)$('dec').click();
 const sc=10**(Math.floor(R()*9)-6),f=()=>{const a=+((R()-.5)*20*sc).toPrecision(3),b=+((R()-.5)*20*sc).toPrecision(3);return [a,b]};const M=[],b=[];
 for(let r=0;r<n;r++){M.push([]);for(let c=0;c<n;c++){const z=f();if(r===c)z[0]=+(z[0]+30*sc).toPrecision(4);M[r].push(z);ty($('c'+r+'-'+c),z[0]+(z[1]<0?'-j':'+j')+Math.abs(z[1]))}const z=f().map(x=>+(x/sc/10).toPrecision(3));b.push(z);ty($('c'+r+'-b'),z[0]+(z[1]<0?'-j':'+j')+Math.abs(z[1]))}
 const t=$('view-solve').textContent+$('picSvg').outerHTML;if(/NaN|undefined|Infinity/.test(t)){bad++;console.log('BAD',k)}
 out.push([M,b,[...D.querySelectorAll('#answers tbody tr')].map(r=>[...r.cells].map(c=>c.textContent)),$('solution').textContent.slice(-400)])}
console.log('bad',bad);fs.writeFileSync('solve_ui.json',JSON.stringify(out));
