/* Function Plotter math engine: no eval, no new Function, no network, no page access.
   Sections: 1 numbers, 2 functions, 3 parser, 4 compile, 5 sliders, 6 sampling, 7 data, 8 fit, 9 surfaces */
(function(root){'use strict';

/* ═══ 1 NUMBERS ═══ engineering prefixes, as typed in a slider's box */
const PREFIX={T:1e12,G:1e9,M:1e6,k:1e3,K:1e3,m:1e-3,u:1e-6,'µ':1e-6,'μ':1e-6,n:1e-9,p:1e-12};
const UNIT_TAIL=/(ohms?|Ω|F|H|V|A|W|Hz|s|rad\/s)?$/;
/** Reads a number with an engineering suffix (4.7k, 10u, 2meg) and returns its value and unit text. */
function parseEng(text){
  const s=String(text).trim().replace(/[−–]/g,'-').replace(/\s+/g,'');
  const m=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(meg|[TGMkKmuµμnp])?(.*)$/.exec(s);
  if(!m||(m[3]&&m[3].replace(UNIT_TAIL,'')!==''))return NaN;
  if(!m[2])return Number(m[1]);
  const [d,x='0']=m[1].split(/e/i),pw=m[2]==='meg'?6:Math.round(Math.log10(PREFIX[m[2]]));return Number(d+'e'+(Number(x)+pw)); // one rounding, so 10u is exactly 1e-5
}
/** Number in engineering notation with an SI prefix (k, m, µ …). */
function formatEng(v,digits=3){
  if(!isFinite(v))return '—'; if(v===0)return '0';
  let e=Math.floor(Math.log10(Math.abs(v))/3)*3; e=Math.max(-12,Math.min(12,e));
  let n=Number((v/10**e).toPrecision(digits)); if(Math.abs(n)>=1000&&e<12){e+=3;n=Number((v/10**e).toPrecision(digits))}
  return String(n).replace('-','−')+({'-12':'p','-9':'n','-6':'µ','-3':'m',0:'',3:'k',6:'M',9:'G',12:'T'})[e];
}
/** Number to a few significant digits, in plain or e-notation. */
function formatSig(v,digits=4){ // plain number that never rounds a small value away
  if(!isFinite(v))return '—'; if(v===0)return '0'; const a=Math.abs(v);
  if(a>=1e-4&&a<1e6)return String(Number(v.toPrecision(digits))).replace('-','−');
  const [m,e]=v.toExponential(digits-1).split('e'); const sup=[...String(Number(e))].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
  return Number(m)+' × 10'+sup;
}

/* ═══ 2 FUNCTIONS ═══ note(reason) records why a point has no real value */
const R2D=180/Math.PI;
const WHY={sqrt:'the square root of a negative number isn’t real',log:'the log of zero or a negative number doesn’t exist',
 arc:'asin and acos only take values from −1 to 1',div:'it divides by zero there',pow:'a negative number to a fractional power isn’t real',
 big:'the value is too large to plot',fact:'a factorial needs a whole number, zero or more',acosh:'acosh only takes values of 1 or more',atanh:'atanh only takes values between −1 and 1'};
const bad=(c,why)=>{c.why[why]=(c.why[why]||0)+1;return NaN};
const isMult=(v,m)=>Math.abs(v/m-Math.round(v/m))<1e-12*Math.max(1,Math.abs(v/m));
// sin(pi) should be 0: a result smaller than the rounding in the angle itself is zero
const snap=(y,v)=>Math.abs(y)<4*Number.EPSILON*Math.abs(v)?0:y;
/** Sine in the current angle unit, exact 0 at whole multiples of π (180°). */
function sinA(v,c){return c.deg?(isMult(v,180)?0:Math.sin((v%360)/R2D)):snap(Math.sin(v),v)}
/** Cosine in the current angle unit, exact 0 at odd multiples of π/2 (90°). */
function cosA(v,c){return c.deg?(isMult(v-90,180)?0:Math.cos((v%360)/R2D)):snap(Math.cos(v),v)}
const over=(n,d,c)=>d===0?bad(c,'div'):n/d;
const out=(v,c)=>c.deg?v*R2D:v;
const sinh=Math.sinh,cosh=Math.cosh;
const F={__proto__:null, // name:[min args,max args,fn(args,ctx)]
 sin:[1,1,([v],c)=>sinA(v,c)],cos:[1,1,([v],c)=>cosA(v,c)],
 tan:[1,1,([v],c)=>over(sinA(v,c),cosA(v,c),c)],
 sec:[1,1,([v],c)=>over(1,cosA(v,c),c)],csc:[1,1,([v],c)=>over(1,sinA(v,c),c)],cot:[1,1,([v],c)=>over(cosA(v,c),sinA(v,c),c)],
 asin:[1,1,([v],c)=>Math.abs(v)>1?bad(c,'arc'):out(Math.asin(v),c)],acos:[1,1,([v],c)=>Math.abs(v)>1?bad(c,'arc'):out(Math.acos(v),c)],
 atan:[1,1,([v],c)=>out(Math.atan(v),c)],atan2:[2,2,([y,x],c)=>out(Math.atan2(y,x),c)],
 sinh:[1,1,([v])=>sinh(v)],cosh:[1,1,([v])=>cosh(v)],tanh:[1,1,([v])=>Math.tanh(v)],
 asinh:[1,1,([v])=>Math.asinh(v)],acosh:[1,1,([v],c)=>v<1?bad(c,'acosh'):Math.acosh(v)],atanh:[1,1,([v],c)=>Math.abs(v)>=1?bad(c,'atanh'):Math.atanh(v)],
 exp:[1,1,([v])=>Math.exp(v)],ln:[1,1,([v],c)=>v<=0?bad(c,'log'):Math.log(v)],
 log:[1,2,([v,b=10],c)=>v<=0||b<=0?bad(c,'log'):b===1?bad(c,'div'):b===10?Math.log10(v):b===2?Math.log2(v):Math.log(v)/Math.log(b)],
 log10:[1,1,([v],c)=>v<=0?bad(c,'log'):Math.log10(v)],log2:[1,1,([v],c)=>v<=0?bad(c,'log'):Math.log2(v)],
 sqrt:[1,1,([v],c)=>v<0?bad(c,'sqrt'):Math.sqrt(v)],cbrt:[1,1,([v])=>Math.cbrt(v)],abs:[1,1,([v])=>Math.abs(v)],
 ceil:[1,1,([v])=>Math.ceil(v)],floor:[1,1,([v])=>Math.floor(v)],round:[1,1,([v])=>Math.sign(v)*Math.floor(Math.abs(v)+.5)],sign:[1,1,([v])=>Math.sign(v)],
 mod:[2,2,([a,b],c)=>b===0?bad(c,'div'):a-b*Math.floor(a/b)],min:[1,9,a=>Math.min(...a)],max:[1,9,a=>Math.max(...a)],
 pow:[2,2,([a,b],c)=>power(a,b,c)],u:[1,1,([v])=>v<0?0:1],
 pulse:[3,3,([v,a,b])=>v>=a&&v<b?1:0]};
const TRIG=new Set(['sin','cos','tan','sec','csc','cot']);
const ALIAS={__proto__:null,arcsin:'asin',arccos:'acos',arctan:'atan',step:'u',heaviside:'u',unitstep:'u',sgn:'sign',Exp:'exp',Sin:'sin',Cos:'cos',Tan:'tan',Ln:'ln',Log:'log',fix:'floor'};
const CONST={__proto__:null,pi:Math.PI,'π':Math.PI,e:Math.E};
const GREEK={'ω':'omega','φ':'phi','ϕ':'phi','θ':'theta','α':'alpha','β':'beta','τ':'tau','σ':'sigma','μ':'mu','λ':'lambda','ζ':'zeta'};
const SHOW=Object.assign(Object.create(null),Object.fromEntries(Object.entries(GREEK).filter(([g])=>g!=='ϕ').map(([g,n])=>[n,g])));
/** a^b, with a named reason where it has no real value. */
function power(a,b,c){
  if(a===0&&b<0)return bad(c,'div');
  if(a<0&&!Number.isInteger(b))return bad(c,'pow');
  return Math.pow(a,b);
}
/** n! for whole n ≥ 0; otherwise a named reason. */
function factorial(n,c){if(n<0||!Number.isInteger(n))return bad(c,'fact');let p=1;for(let k=2;k<=n&&p<Infinity;k++)p*=k;return p}

/* ═══ 3 PARSER ═══ recursive descent. Implied multiplication ranks with × and ÷, left to right */
class MathError extends Error{constructor(msg,at){super(msg);this.at=at}}
/** Splits typed text into numbers, names, signs and brackets. */
function tokenize(src){
  const s=src.replace(/[−–]/g,'-').replace(/[·×⋅]/g,'*').replace(/÷/g,'/').replace(/\*\*/g,'^').replace(/²/g,'^2').replace(/³/g,'^3').replace(/√/g,'sqrt')
    .replace(/([ωφϕθαβτσμλζ])(_\w+)?/g,(m,g,sub)=>' '+GREEK[g]+(sub||'')+' ').replace(/π/g,' pi ').replace(/([\d)\s])deg(rees)?(?![A-Za-z0-9_])/g,'$1°').replace(/\[|\{/g,'(').replace(/\]|\}/g,')');
  const T=[];let i=0;
  while(i<s.length){
    const c=s[i];let m;
    if(/\s/.test(c)){i++;continue}
    // 4.7k, 10u, 2ms or 5mV: a value with its prefix, as beside a slider. 5u( stays the step function
    if((m=/^(\d+\.?\d*|\.\d+)([kMGmunpµ])(s|V|A|W|F|H|Hz|ohms?|Ω)?(?![A-Za-z0-9_Ω])/.exec(s.slice(i)))&&!(m[2]==='u'&&!m[3]&&/^\s*\(/.test(s.slice(i+m[0].length)))){const v=parseEng(m[1]+m[2]);T.push({k:'n',v,t:m[0],pre:m[0],at:i});i+=m[0].length;continue}
    if((m=/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i)))){T.push({k:'n',v:Number(m[0]),t:m[0],at:i});i+=m[0].length;continue}
    if((m=/^[A-Za-z][A-Za-z0-9]*(_[A-Za-z0-9]+)?/.exec(s.slice(i)))){T.push({k:'id',v:m[0],at:i});i+=m[0].length;continue}
    if('+-*/^(),!%|°'.includes(c)){T.push({k:c,at:i});i++;continue}
    if(c==='=')throw new MathError('Take out the equals sign. Type only the right-hand side.',i);
    throw new MathError(`I can’t read “${c}” here.`,i);
  }
  T.push({k:'end',at:s.length});return T;
}
const near=name=>{const n=name.toLowerCase();if(F[n])return n;for(const f of Object.keys(F).sort((a,b)=>b.length-a.length))if(f.length>1&&n.length>f.length&&n.endsWith(f))return {split:[name.slice(0,-f.length),f]};return null};
/** Typed text to a tree, or a MathError that says where and why. */
function parse(text){
  let src=String(text||'').trim(); if(!src)throw new MathError('Type a function, like sin(x).',0);
  src=src.replace(/^\s*[A-Za-z]\w*\s*(\(\s*[a-z]\s*(,\s*[a-z]\s*)?\))?\s*=(?!=)/,''); // drops "y =", "v(t) =", "f(x,y) ="
  if(!src.trim())throw new MathError('Type the function after the equals sign.',0);
  const T=tokenize(src);let p=0,bars=0,hint=T.filter(q=>q.pre).slice(0,1).map(q=>`${q.pre} is read as ${formatSig(q.v)}. For a letter ${q.pre.replace(/[\d.]/g,'')} with its own slider, write ${q.pre.replace(/[^\d.]+/,'*$&')}.`).join('');const peek=()=>T[p],take=()=>T[p++];
  const need=(k,msg)=>{if(peek().k!==k)throw new MathError(msg,peek().at);return take()};
  const starts=t=>t.k==='n'||t.k==='id'||t.k==='('||(t.k==='|'&&!bars);
  /** Sum or difference of products. */
  function sum(){let a=prod();while('+-'.includes(peek().k)&&peek().k!=='end'){const o=take().k;a={op:o,a,b:prod()}}return a}
  /** Product, quotient or implied product, left to right. */
  function prod(){let a=unary();for(;;){const t=peek();
    if(t.k==='*'||t.k==='/'||t.k==='%'){take();a={op:t.k,a,b:unary()}}
    else if(starts(t)){if(T[p-1].k==='n'&&t.k==='n')throw new MathError('Two numbers sit side by side. Put a sign between them.',t.at);if(a.op==='/'&&!a.done)hint='A division followed by a value with no sign is read left to right: 1/2x means (1/2)·x. For 1/(2x), use brackets.';a={op:'*',a,b:pow()}}
    else return a}}
  /** Leading minus or plus. */
  function unary(){const t=peek();if(t.k==='-'){take();return{op:'neg',a:unary()}}if(t.k==='+'){take();return unary()}return pow()}
  /** Power, right-associative. */
  function pow(){const a=post();if(peek().k==='^'){take();return{op:'^',a,b:unary()}}return a}
  /** Factorial and degree marks after a value. */
  function post(){let a=atom();while(peek().k==='!'||peek().k==='°')a={op:take().k,a};return a}
  /** Arguments of a function call, counted against what the function takes. */
  function args(name){const L=[sum()];while(peek().k===','){take();L.push(sum())}need(')','A closing bracket is missing.');
    const [lo,hi]=F[name];if(L.length<lo||L.length>hi)throw new MathError(name==='pulse'?'pulse needs three values, like pulse(t, 1, 3).':`${name} needs ${lo===hi?lo:lo+' to '+hi} value${hi>1?'s':''}.`,peek().at);return L}
  /** Number, name, bracket, |abs| or function call. */
  function atom(){const t=take();
    if(t.k==='n')return t.pre?{num:t.v,pre:true}:{num:t.v};
    if(t.k==='('){const saved=bars;bars=0;const a=sum();need(')','A closing bracket is missing.');bars=saved;return a.op==='/'?{...a,done:true}:a}
    if(t.k==='|'){bars++;const a=sum();need('|','The second | is missing.');bars--;return{fn:'abs',args:[a]}}
    if(t.k==='id'){let name=ALIAS[t.v]||t.v;
      const isCall=peek().k==='(';
      if(F[name]&&!(name==='u'&&!isCall)){
        if(peek().k==='^'){ // sin^2(x)
          take();let neg=false;if(peek().k==='-'){take();neg=true}const q=peek().k==='n'?take():null;
          if(!q||peek().k!=='(')throw new MathError(`Write it as (${name}(x))^2.`,t.at);
          if(neg){throw new MathError(F['a'+name]?`For the inverse, type a${name}(x).`:`Write it as 1/${name}(x).`,t.at)}
          take();return{op:'^',a:{fn:name,args:args(name)},b:{num:q.v}}}
        if(!isCall)throw new MathError(`${name} needs brackets, like ${name}(x).`,t.at);
        take();return{fn:name,args:args(name)}}
      if(name in CONST)return{num:CONST[name],name};
      if(isCall&&name.length>1&&!(name in SHOW)&&!/_/.test(name)&&!/^[RLCVIvi]\w$/.test(name)){const g=near(name);
        throw new MathError(/^(int|integral|diff|deriv|derivative)$/.test(name)?'This tool plots functions. It doesn’t integrate or differentiate.':typeof g==='string'?`Did you mean ${g}?`:g?`Put a multiply sign in: ${g.split[0]}*${g.split[1]}( … ).`:`I don’t know a function called ${name}.`,t.at)}
      return{sym:name}}
    if(t.k==='end')throw new MathError('The function isn’t finished.',t.at);
    throw new MathError(t.k===')'?'There’s a closing bracket too many, or nothing inside the brackets.':`Something is missing before “${t.k}”.`,t.at)}
  const tree=sum(),t=peek();
  if(t.k!=='end')throw new MathError(t.k===')'?'There’s a closing bracket too many.':t.k===','?'A comma only belongs inside a function’s brackets.':`I can’t read “${t.k}” here.`,t.at);
  if(hint)tree.hint=hint;return tree;
}
/** Every name used in a tree. */
function names(tree,set=new Set()){if(tree.sym)set.add(tree.sym);for(const c of [tree.a,tree.b,...(tree.args||[])])if(c)names(c,set);return set}

/* link(tree, refs) puts another curve's function in place of its name: p = v*i */
function link(tree,refs,path=[]){
  if(tree.sym&&refs[tree.sym]){const n=tree.sym;if(path.includes(n))throw new MathError(path.length>1?`${path[0]} and ${path[1]} each depend on the other.`:`${n} can’t depend on itself.`,0);
    const t=refs[n];if(t.error)throw new MathError(`Fix ${n} first.`,0);return{...link(t,refs,[...path,n]),from:n}}
  const o={...tree};if(o.a)o.a=link(o.a,refs,path);if(o.b)o.b=link(o.b,refs,path);if(o.args)o.args=o.args.map(q=>link(q,refs,path));return o}

/* ═══ 4 COMPILE ═══ tree to nested closures f(scope,ctx) */
function build(n){
  if('num'in n){const v=n.num;return()=>v}
  if(n.sym){const s=n.sym;return S=>S[s]}
  if(n.fn){const g=F[n.fn][2],A=n.args.map(build);if(A.length===1){const a=A[0];return(S,c)=>{const v=a(S,c);return v!==v?NaN:g([v],c)}}
    return(S,c)=>{const v=A.map(a=>a(S,c));return v.some(q=>q!==q)?NaN:g(v,c)}}
  const a=build(n.a),b=n.b&&build(n.b);
  switch(n.op){
    case'+':return(S,c)=>a(S,c)+b(S,c);case'-':return(S,c)=>a(S,c)-b(S,c);case'*':return(S,c)=>a(S,c)*b(S,c);
    case'/':return(S,c)=>{const x=a(S,c),d=b(S,c);return d===0?bad(c,'div'):x/d};
    case'%':return(S,c)=>F.mod[2]([a(S,c),b(S,c)],c);case'°':return(S,c)=>a(S,c)*(c.deg?1:Math.PI/180);case'neg':return(S,c)=>-a(S,c);case'!':return(S,c)=>factorial(a(S,c),c);
    case'^':return(S,c)=>{const x=a(S,c),y=b(S,c);return x!==x||y!==y?NaN:power(x,y,c)}}
}
/** The arguments of every trig call in a tree, built as functions (used to find poles). */
function trigArgs(n,L=[]){if(TRIG.has(n.fn))L.push(build(n.args[0]));for(const c of [n.a,n.b,...(n.args||[])])if(c)trigArgs(c,L);return L}
/* compile(text,{axis:['x','t']}) → {f(value,params,ctx), params:[names], axis, why} */
function compile(text,{axis=['x','t'],refs={},self=''}={}){
  const own=parse(text),tree=link(own,refs,self?[self]:[]),N=[...names(tree)],used=N.filter(n=>axis.includes(n));
  if(axis.length===2&&axis[1]==='t'&&used.length>1)throw new MathError('Use x or t in one function, not both.',0);
  return{tree,own,run:build(tree),axis:used,params:N.filter(n=>!axis.includes(n)),trig:trigArgs(tree),hint:own.hint||''};
}

/* ═══ 5 SLIDERS ═══ never start at zero unless it is a phase; keep what the student set */
const POSITIVE=/^(R|L|C|G|tau|sigma|omega|w|f|T|Q)(_?\w*)$/;
const PARTS={R:[1000,10,1e5,'Ω'],L:[.01,1e-4,1,'H'],C:[1e-6,1e-9,1e-3,'F']}; // in a function of time these are parts, so they start at everyday values
/** Starting value and slider range for a new letter (R, L, C get part values on a time axis). */
function defaultParam(name,time){
  const part=time&&/^[RLC](_?\w*)$/.test(name)&&PARTS[name[0]];if(part)return{value:part[0],min:part[1],max:part[2],unit:part[3]};
  if(/^(phi|theta)/.test(name))return{value:0,min:-Math.PI,max:Math.PI};
  if(POSITIVE.test(name))return{value:1,min:.1,max:10};
  return{value:1,min:-10,max:10};
}
/** Slider settings for a list of names, keeping the ones already set. */
function mergeParams(list,old={},preset={}){return Object.fromEntries(list.map(n=>[n,old[n]||{...defaultParam(n),...(preset[n]||{})}]))}

/* ═══ 6 SAMPLING ═══ enough points for the function, gaps at poles, edges at steps */
const MIN_N=1200,MAX_N=60000,PER_CYCLE=40,READABLE_CYCLES=60;
/** Samples a compiled curve over [lo, hi]: enough points for its cycles, a closer look where neighbours differ most, gaps at poles, edges at steps. */
function sample(c,lo,hi,params,{deg=false}={}){
  if(!(isFinite(lo)&&isFinite(hi)))return{x:[],y:[],msg:'Type a number for both ends of the axis.'};
  if(!(hi>lo))return{x:[],y:[],msg:'The left end of the axis has to be smaller than the right end.'};
  const ctx={deg,why:{}},S={...params},ax=c.axis[0]||'x',span=hi-lo;
  const at=v=>{S[ax]=v;const y=c.run(S,ctx);if(Math.abs(y)>1e300){bad(ctx,'big');return NaN}return y};
  // cycles across the plot, from how fast each trig argument turns
  const quiet={deg,why:{}};let cycles=0;const turn=deg?360:2*Math.PI;
  for(const g of c.trig){let tot=0,n=0;const h=span*1e-7;for(let i=0;i<200;i++){const v=lo+span*(i+.5)/200;S[ax]=v;const a=g(S,quiet);S[ax]=v+h;const b=g(S,quiet);const r=Math.abs(b-a)/h;if(isFinite(r)){tot+=r;n++}}if(n)cycles=Math.max(cycles,tot/n*span/turn)}
  const n=Math.min(MAX_N,Math.max(MIN_N,Math.ceil(cycles*PER_CYCLE))),X=[],Y=[];
  for(let i=0;i<=n;i++){const v=i===n?hi:lo+span*i/n;X.push(v);Y.push(at(v))}
  // look closely where neighbours differ most: pole, step or just steep
  const x=[X[0]],y=[Y[0]];let poles=0;const dy=[];for(let i=1;i<=n;i++){const d=Math.abs(Y[i]-Y[i-1]);if(d===d)dy.push(d)}
  const sorted=dy.slice().sort((a,b)=>a-b),mid=sorted[sorted.length>>1]||0,fin=Y.filter(v=>v===v);let ymin=Infinity,ymax=-Infinity;for(const v of fin){if(v<ymin)ymin=v;if(v>ymax)ymax=v}
  const flag=Math.max(mid*8,(ymax-ymin)*1e-6,1e-300);
  for(let i=1;i<=n;i++){
    let a=X[i-1],b=X[i],A=Y[i-1],B=Y[i];const d=Math.abs(B-A);
    if(d>flag){let aa=a,bb=b,Aa=A,Bb=B,nan=false;
      for(let k=0;k<46&&bb-aa>Math.abs(bb)*1e-15;k++){const m=(aa+bb)/2,M=at(m);if(M!==M){nan=true;break}if(Math.abs(M-Aa)>Math.abs(Bb-M)){bb=m;Bb=M}else{aa=m;Aa=M}}
      const left=Math.abs(Bb-Aa);
      if(nan||(left>4*d&&Math.sign(Aa)!==Math.sign(Bb))||Math.max(Math.abs(Aa),Math.abs(Bb))>50*Math.max(Math.abs(A),Math.abs(B),1e-300)){x.push((aa+bb)/2);y.push(NaN);poles++}
      else if(left>d*.5){x.push(aa,bb);y.push(Aa,Bb)}} // a real step: vertical edge in the right place
    else if(A===A&&B!==B||A!==A&&B===B){ // edge of the domain: walk up to it
      let g=A===A?a:b,h=A===A?b:a,G=A===A?A:B;for(let k=0;k<40;k++){const m=(g+h)/2,M=at(m);if(M===M){g=m;G=M}else h=m}
      if(g!==a&&g!==b){x.push(g);y.push(G)}}
    x.push(b);y.push(B)}
  // tall narrow peaks: climb each one; if it keeps growing it is a pole of the 1/x² kind
  const mag=fin.map(Math.abs).sort((a,b)=>a-b),tall=20*(mag[mag.length>>1]||0),cut=[];
  if(tall>0)for(let i=1;i<n;i++){const m=Math.abs(Y[i]);if(!(m>tall)||!(m>=Math.abs(Y[i-1]))||!(m>=Math.abs(Y[i+1])))continue;
    let a=X[i-1],b=X[i+1],top=m,where=X[i];for(let k=0;k<60;k++){const p=a+(b-a)/3,q=b-(b-a)/3,P=Math.abs(at(p)),Q=Math.abs(at(q));if(P!==P||Q!==Q){top=Infinity;where=P!==P?p:q;break}if(P>Q){b=q;if(P>top){top=P;where=p}}else{a=p;if(Q>top){top=Q;where=q}}}
    if(top>1e4*m)cut.push(where)}
  for(const w of cut){const i=x.findIndex(v=>v>=w);if(i>0&&y[i]===y[i]&&y[i-1]===y[i-1]){x.splice(i,0,w);y.splice(i,0,NaN);poles++}}
  // a lone undefined point with the curve running to large values each side is a pole too
  for(let i=1;i<n;i++)if(Y[i]!==Y[i]&&Y[i-1]===Y[i-1]&&Y[i+1]===Y[i+1]&&Math.max(Math.abs(Y[i-1]),Math.abs(Y[i+1]))>20*(mag[mag.length>>1]||0)&&tall>0)poles++;
  const good=y.filter(v=>v===v),reasons=Object.entries(ctx.why).sort((p,q)=>q[1]-p[1]).map(r=>WHY[r[0]]);let msg='';
  if(!good.length)msg='Nothing to draw on this range: '+(reasons[0]||'the function has no value here')+'.';
  else if(cycles>READABLE_CYCLES)msg=`About ${Math.round(cycles).toLocaleString('en-US')} cycles fit across this plot, so they run together.`;
  const T=cycles?span/cycles:0;
  return{x,y,cycles,poles,reasons,msg,zoom:cycles>READABLE_CYCLES?3*T:null,range:yRange(fin.length?fin:good,poles)};
}
/** Vertical range that shows the values; trims the tails near poles. */
function yRange(v,poles){
  if(!v.length)return[-1,1];let lo=Infinity,hi=-Infinity;
  if(poles){const s=v.slice().sort((a,b)=>a-b),q=p=>s[Math.floor(p*(s.length-1))];const a=q(.1),b=q(.9),w=(b-a)||Math.abs(a)||1;lo=a-w*.8;hi=b+w*.8}
  else{for(const q of v){if(q<lo)lo=q;if(q>hi)hi=q}const top=Math.max(Math.abs(lo),Math.abs(hi));
    if(hi-lo<=1e-12*top||hi===lo){const w=top?top*.2:1;return lo>0?[0,hi+w]:lo<0?[lo-w,0]:[-1,1]}const w=(hi-lo)*.06;lo-=w;hi+=w}
  return[lo,hi]}

/* ═══ 7 DATA ═══ */
function splitCSV(text){
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  const L=text.split('\n',40).filter(l=>l.trim()),inMost=d=>L.filter(l=>l.replace(/"[^"]*"/g,'').includes(d)).length>=.6*L.length;
  const D=inMost('\t')?'\t':inMost(';')?';':','; // a semicolon on most lines means commas are decimals
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else q=false}else cell+=c}
    else if(c==='"'&&cell.trim()===''){q=true;cell=''}else if(c===D){row.push(cell);cell=''}else if(c==='\n'){row.push(cell);rows.push(row);row=[];cell=''}else cell+=c}
  if(cell!==''||row.length){row.push(cell);rows.push(row)}
  return{rows:rows.map(r=>r.map(c=>c.trim())).filter(r=>r.some(c=>c!=='')),delim:D};
}
/** One data cell as a number (thousands separators and decimal commas handled), or NaN. */
function readNumber(cell,decimalComma){
  if(typeof cell==='number')return isFinite(cell)?cell:NaN;let s=String(cell??'').trim().replace(/[−–]/g,'-');
  if(decimalComma&&/^[+-]?\d*,\d+([eE][+-]?\d+)?$/.test(s))s=s.replace(',','.');
  else if(/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))s=s.replace(/,/g,'');
  return /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)?Number(s):NaN;
}
/* table(rows) finds the heading row, even under extra lines, and says when there is none */
function table(rows,decimalComma=false){
  if(!rows.length)return{error:'That file is empty.'};
  const isNum=c=>readNumber(c,decimalComma)===readNumber(c,decimalComma);
  const numeric=r=>r.filter(isNum).length>=2;
  const first=rows.findIndex((r,i)=>numeric(r)&&rows.slice(i,i+3).every(q=>Math.abs(q.length-r.length)<=1));
  if(first<0)return{error:'I couldn’t find two columns of numbers in that file.'};
  const width=rows[first].length;let h=first-1;while(h>=0&&!(rows[h].length>=2&&rows[h].filter(c=>!isNum(c)&&c!=='').length>=Math.min(2,width)&&Math.abs(rows[h].length-width)<=1))h--;
  const units=h>0&&rows[h].every(c=>c===''||/^[\[(]?[A-Za-zµμΩ%°/²]{1,5}[\])]?$/.test(c))&&rows[h-1].length===rows[h].length&&rows[h-1].every(c=>c!==''&&!isNum(c));
  const top=h<0?Array.from({length:width},(_,i)=>'Column '+(i+1)):Array.from({length:width},(_,i)=>units?`${rows[h-1][i]} (${(rows[h][i]||'').replace(/[\[\]()]/g,'')})`:(rows[h][i]||'Column '+(i+1)));
  const seen={},cols=top.map(c=>{seen[c]=(seen[c]||0)+1;return seen[c]>1?`${c} (${seen[c]})`:c});
  return{cols,rows:rows.slice(first),decimalComma,headings:h>=0,extra:Math.max(0,h-(units?1:0))};
}
/** CSV or TSV text to a table with headings. */
function readCSV(text){const{rows,delim}=splitCSV(text);return table(rows,delim===';')}
/** The x and y columns of a table as numbers, counting rows unread or outside the limits. */
function pick(tab,xi,yi,lim={}){
  const x=[],y=[];let unread=0,outside=0;
  for(const r of tab.rows){const a=readNumber(r[xi],tab.decimalComma),b=readNumber(r[yi],tab.decimalComma);if(a!==a||b!==b){unread++;continue}
    if(a<(lim.xMin??-Infinity)||a>(lim.xMax??Infinity)||b<(lim.yMin??-Infinity)||b>(lim.yMax??Infinity)){outside++;continue}x.push(a);y.push(b)}
  const total=tab.rows.length;return{x,y,total,unread,outside,note:`Used ${x.length} of ${total} rows.`+(unread?` ${unread} had a value I couldn’t read as a number.`:'')+(outside?` ${outside} fell outside your limits.`:'')};
}
/** Count, min, max, mean and standard deviation (n − 1) of a list. */
function stats(v){const n=v.length;let lo=Infinity,hi=-Infinity,s=0;for(const q of v){if(q<lo)lo=q;if(q>hi)hi=q;s+=q}const mean=s/n;let d=0;for(const q of v)d+=(q-mean)**2;return{n,min:lo,max:hi,mean,sd:n>1?Math.sqrt(d/(n-1)):NaN,sdPop:Math.sqrt(d/n)}}

/* ═══ 8 FIT ═══ */
function fitLine(x,y){
  const n=x.length;if(n<2)return{error:'A line needs at least two points.'};
  const mx=x.reduce((a,b)=>a+b,0)/n,my=y.reduce((a,b)=>a+b,0)/n;let sxx=0,sxy=0,syy=0;
  for(let i=0;i<n;i++){sxx+=(x[i]-mx)**2;sxy+=(x[i]-mx)*(y[i]-my);syy+=(y[i]-my)**2}
  if(sxx===0)return{error:'Every x is the same, so no line y = mx + b fits.'};
  const m=sxy/sxx,b=my-m*mx;let sse=0;for(let i=0;i<n;i++)sse+=(y[i]-m*x[i]-b)**2;
  const r2=syy===0?null:1-sse/syy;
  return{m,b,r2,text:`y = ${/×/.test(formatSig(m))?`(${formatSig(m)}) `:formatSig(m)}x ${b<0?'−':'+'} ${formatSig(Math.abs(b))}`,r2text:r2===null?'R² has no meaning when every y is the same':'R² = '+(r2>.9995&&r2<1?r2.toFixed(6):r2.toFixed(4))};
}

/* ═══ 9 SURFACES ═══ z[row][col]: row follows y, col follows x */
const S3=(name,eq,text,params,extra)=>({name,eq,text,params,...extra});
const SURFACES={
 paraboloid:S3('Paraboloid','z = a(x² + y²) + c','a*(x^2+y^2)+c',{a:[.5,.1,2],c:[0,-5,5]}),
 saddle:S3('Saddle','z = a x² − b y²','a*x^2-b*y^2',{a:[1,.1,2],b:[1,.1,2]}),
 gaussian:S3('Gaussian','z = A e^(−(x² + y²)/(2σ²))','A*exp(-(x^2+y^2)/(2*sigma^2))',{A:[5,1,10],sigma:[2,.5,5]}),
 ripple:S3('Wave product','z = A sin(ωx) cos(ωy)','A*sin(omega*x)*cos(omega*y)',{A:[2,.5,5],omega:[2,.5,5]}),
 sinr:S3('Round ripple','z = A sin(√(x² + y²))','A*sin(sqrt(x^2+y^2))',{A:[3,1,5]}),
 hemisphere:S3('Hemisphere','z = √(R² − x² − y²)','sqrt(R^2-x^2-y^2)',{R:[4,2,6]}),
 cone:S3('Cone','z = a √(x² + y²)','a*sqrt(x^2+y^2)',{a:[1,.5,3]}),
 torus:S3('Torus','z = ±√(r² − (√(x² + y²) − R)²)','sqrt(r^2-(sqrt(x^2+y^2)-R)^2)',{R:[3,2,5],r:[1,.5,2]},{mirror:true}),
 spiral:S3('Spiral','z = a·angle(x, y) + b √(x² + y²)','a*atan2(y,x)+b*sqrt(x^2+y^2)',{a:[1,.5,3],b:[.3,0,1]})};
/** z = f(x, y) on an n × n grid. */
function surface(text,params,[x0,x1],[y0,y1],n,{deg=false}={}){
  const c=compile(text,{axis:['x','y']}),ctx={deg,why:{}},X=[],Y=[],Z=[];for(let i=0;i<n;i++){X.push(x0+(x1-x0)*i/(n-1));Y.push(y0+(y1-y0)*i/(n-1))}
  const S={...params};for(const y of Y){S.y=y;const row=[];for(const x of X){S.x=x;const z=c.run(S,ctx);row.push(isFinite(z)?z:NaN)}Z.push(row)}
  return{x:X,y:Y,z:Z,params:c.params,reasons:Object.keys(ctx.why).map(k=>WHY[k])};
}

const api={PREFIX,yRange,names,parseEng,formatEng,formatSig,parse,compile,defaultParam,mergeParams,sample,splitCSV,readNumber,table,readCSV,pick,stats,fitLine,SURFACES,surface,MathError,FUNCTIONS:Object.keys(F),SHOW};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.PlotEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
