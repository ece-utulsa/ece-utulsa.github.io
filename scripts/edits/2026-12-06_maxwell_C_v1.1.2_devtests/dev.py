"""Developer probe (Claude Code, not acceptance) for Maxwell C v1.1.2: VIS-MXC-002, -003 (explain + explore), -004(b), -006.
argv: html out.json viewports"""
import asyncio, sys, json
from playwright.async_api import async_playwright
URL='file://'+sys.argv[1]; OUT=sys.argv[2]
VPS={'L':(1366,768,1),'W':(1920,1080,1),'T':(1024,768,1),'Z':(1093,614,1.25)}
VPS={k:v for k,v in VPS.items() if k in sys.argv[3]}
SEEK="document.querySelector('[role=slider][aria-label=Seek]')"
MEAS="""(()=>{
 const seek=%s; const t=parseFloat(seek.getAttribute('aria-valuenow'));
 const fr=[...document.querySelectorAll('input[type=range]')];
 let panel=fr[0]; while(panel && !(panel.style && /^(486|556|462)px$/.test(panel.style.height))) panel=panel.parentElement;
 const pr=panel?panel.getBoundingClientRect():null;
 const cap=document.querySelector('[data-gate=caption]'); let cr=null, op=0;
 if(cap){cr=cap.getBoundingClientRect(); op=1; for(let e=cap;e;e=e.parentElement) op*=parseFloat(getComputedStyle(e).opacity);}
 const items=[]; if(panel){const w=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){ if(!n.textContent.trim())continue; const r=document.createRange(); r.selectNodeContents(n);
   for(const q of r.getClientRects()) if(q.width>0&&q.height>0) items.push({s:n.textContent.trim().slice(0,24),r:[q.left,q.top,q.right,q.bottom]});}
 panel.querySelectorAll('input,button,[role=button]').forEach(e=>{const q=e.getBoundingClientRect(); if(q.width>0) items.push({s:e.tagName+':'+(e.getAttribute('aria-label')||e.textContent||'').slice(0,20),r:[q.left,q.top,q.right,q.bottom]});});}
 const hits=[]; if(cr&&op>0.01) for(const it of items){const ix=Math.min(it.r[2],cr.right)-Math.max(it.r[0],cr.left), iy=Math.min(it.r[3],cr.bottom)-Math.max(it.r[1],cr.top); if(ix>0&&iy>0) hits.push(it.s);}
 const sl=fr.map(i=>{const q=i.getBoundingClientRect(); return {l:i.getAttribute('aria-label'),dis:i.disabled,r:[+q.left.toFixed(2),+q.top.toFixed(2),+q.width.toFixed(2),+q.height.toFixed(2)]}});
 return {t, ph:pr?Math.round(pr.height):null, cap:!!(cr&&op>0.01), hits, sl, dur:parseFloat(seek.getAttribute('aria-valuemax')),
   exp:document.querySelectorAll('[title="Export video"]').length};
})()"""%SEEK
STROKE="""(()=>{
 const vis=el=>{for(let e=el;e;e=e.parentElement){const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)<0.05)return false;}return true;};
 const lab=[...document.querySelectorAll('svg text')].filter(e=>vis(e)&&e.textContent.trim());
 const geo=[...document.querySelectorAll('svg path, svg line, svg polyline, svg polygon, svg circle, svg ellipse, svg rect')].filter(e=>{const cs=getComputedStyle(e);return vis(e)&&cs.stroke!=='none'&&parseFloat(cs.strokeWidth)>0;});
 const boxes=lab.map(e=>{const r=e.getBoundingClientRect();return {s:e.textContent.trim().slice(0,40),b:[r.left,r.top,r.right,r.bottom],hits:0}});
 for(const g of geo){let len=0;try{len=g.getTotalLength()}catch(e){continue}const m=g.getScreenCTM();if(!m||!len)continue;const sc=Math.hypot(m.a,m.b)||1;const sw=parseFloat(getComputedStyle(g).strokeWidth)*sc/2;const N=Math.min(6000,Math.ceil(len*sc*2));
  for(let k=0;k<=N;k++){const p=g.getPointAtLength(len*k/N);const x=m.a*p.x+m.c*p.y+m.e,y=m.b*p.x+m.d*p.y+m.f;
   for(const bx of boxes){if(x>bx.b[0]-sw&&x<bx.b[2]+sw&&y>bx.b[1]-sw&&y<bx.b[3]+sw)bx.hits++;}}}
 const D=boxes.filter(b=>b.s==='D building in the gap');
 return {D:D.map(b=>b.hits), all:boxes.filter(b=>b.hits).map(b=>[b.s,b.hits])};
})()"""
LOG={}
async def seekto(pg,t,dur):
    bb=await pg.evaluate("(()=>{const r=%s.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"%SEEK)
    await pg.mouse.click(bb[0]+bb[2]*min(max(t/dur,0),0.9999), bb[1]+bb[3]/2); await pg.wait_for_timeout(120)
async def setsl(pg,l,v):
    await pg.evaluate("""([l,v])=>{const i=[...document.querySelectorAll('input[type=range]')].find(x=>x.getAttribute('aria-label')===l);
      const s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;s.call(i,String(v));i.dispatchEvent(new Event('input',{bubbles:true}));}""",[l,v])
    await pg.wait_for_timeout(200)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for vn,(w,h,dsf) in VPS.items():
            ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dsf)
            await ctx.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file:') or r.request.url.startswith('blob:') or r.request.url.startswith('data:') else r.abort())
            pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
            R=LOG.setdefault(vn,{})
            for seg in ('S6','S7'):
                # explain hand-off window, 50 ms steps
                await pg.goto(URL+'#%s/explain'%seg); await pg.wait_for_timeout(4500)
                m=await pg.evaluate(MEAS); dur=m['dur']; lastEnd=dur-2.2
                rows=[]; t=lastEnd-1.0
                while t<=lastEnd+3.5:
                    await seekto(pg,t,dur); rows.append(await pg.evaluate(MEAS)); t+=0.05
                live=[r for r in rows if r['sl'] and not r['sl'][0]['dis']]
                moves=0
                if live:
                    ref=[s['r'] for s in live[0]['sl']]
                    for r in live:
                        for a,bb in zip(ref,[s['r'] for s in r['sl']]): moves=max(moves,max(abs(x-y) for x,y in zip(a,bb)))
                R[seg+' explain handoff']={'states':len(rows),'hit_states':sum(1 for r in rows if r['hits']),'cap_states':sum(1 for r in rows if r['cap']),
                    'first_live_t':live[0]['t'] if live else None,'live_states':len(live),'max_slider_move_px_while_live':moves,
                    'panel_h_live':sorted(set(r['ph'] for r in live)),'export_buttons':rows[0]['exp']}
                # explain, all positions 0.5 s apart
                rows=[]; t=0.0
                while t<=dur:
                    await seekto(pg,t,dur); rows.append(await pg.evaluate(MEAS)); t+=0.5
                R[seg+' explain sweep']={'states':len(rows),'hit_states':sum(1 for r in rows if r['hits']),'ex':[(r['t'],r['hits'][:3]) for r in rows if r['hits']][:3]}
                # real-time play across the hand-off: slider boxes from enabled to +3 s
                await seekto(pg,lastEnd-1.0,dur)
                await pg.keyboard.press('Escape')
                try: await pg.get_by_label('Play/pause (space)').click()
                except Exception as e: R[seg+' play']='no play button '+str(e)[:60]
                samp=[]
                for k in range(60):
                    samp.append(await pg.evaluate(MEAS)); await pg.wait_for_timeout(100)
                lv=[r for r in samp if r['sl'] and not r['sl'][0]['dis']]
                mv=0
                if lv:
                    ref=[s['r'] for s in lv[0]['sl']]
                    for r in lv:
                        for a,bb in zip(ref,[s['r'] for s in r['sl']]): mv=max(mv,max(abs(x-y) for x,y in zip(a,bb)))
                R[seg+' realtime']={'samples':len(samp),'live_samples':len(lv),'span_s':(lv[-1]['t']-lv[0]['t']) if lv else 0,'max_move_px':mv,'hit_samples':sum(1 for r in samp if r['hits'])}
                # explore seek sweep (opened from the hash = rail state), 1 s steps
                await pg.goto(URL+'#%s/explore'%seg); await pg.wait_for_timeout(4000)
                rows=[]; t=0.0
                while t<=dur:
                    await seekto(pg,t,dur); rows.append(await pg.evaluate(MEAS)); t+=1.0
                R[seg+' explore seek']={'states':len(rows),'cap_states':sum(1 for r in rows if r['cap']),'hit_states':sum(1 for r in rows if r['hits']),
                    'panel_h':sorted(set(r['ph'] for r in rows)),'slider_rects_distinct':len(set(json.dumps([s['r'] for s in r['sl']]) for r in rows))}
            # Visual's state: rail "7", seek End, ArrowLeft x10
            await pg.goto(URL); await pg.wait_for_timeout(4000)
            try:
                await pg.get_by_text('The displacement current').first.click(); await pg.wait_for_timeout(1500)
                await pg.focus('[role=slider][aria-label=Seek]'); await pg.keyboard.press('End')
                for _ in range(10): await pg.keyboard.press('ArrowLeft')
                await pg.wait_for_timeout(400); m=await pg.evaluate(MEAS)
                R['s7-tail-seek-t76_1']={'t':m['t'],'cap':m['cap'],'hits':m['hits']}
            except Exception as e: R['s7-tail-seek-t76_1']='ERR '+str(e)[:120]
            # VIS-MXC-002: S7 term ON at d min/mid/max, f min/max, and explain t36
            rr=[]
            await pg.goto(URL+'#S7/explore'); await pg.wait_for_timeout(4000)
            await pg.get_by_text('∂D/∂t term OFF').click(); await pg.wait_for_timeout(400)
            for d in (0.1,1,2.5,5):
                for f in (3,6,9):
                    await setsl(pg,'PLATE SPACING d',d); await setsl(pg,'FREQUENCY',f)
                    s=await pg.evaluate(STROKE); rr.append(('S7 term on d%s f%s'%(d,f),s['D'],s['all']))
            await pg.goto(URL+'#S7/explain'); await pg.wait_for_timeout(4500)
            m=await pg.evaluate(MEAS)
            for t in (31,36,45,60):
                await seekto(pg,t,m['dur']); s=await pg.evaluate(STROKE); rr.append(('S7 explain t%s'%t,s['D'],s['all']))
            R['VIS-MXC-002']=rr
            R['errors']=errs[:5]
            print(vn,json.dumps(R,ensure_ascii=False)[:3000],flush=True)
            await ctx.close()
        await b.close()
    json.dump(LOG,open(OUT,'w'),ensure_ascii=False,indent=1)
asyncio.run(main())
