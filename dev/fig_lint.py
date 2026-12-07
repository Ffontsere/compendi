"""Revisa tots els esquemes (ca i es): textos fora del marc, textos solapats i NaN/undefined.
Ús: python3 dev/fig_lint.py  → ha d'acabar amb «0 problemes»."""
import os, sys, asyncio
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from devenv import ROOT, launch_args
from playwright.async_api import async_playwright
JS = r'''(lang)=>{const out=[];document.body.innerHTML='';
for(const k of Object.keys(FIG.F)){let r;try{r=FIG.render(k,lang)}catch(e){out.push([k,'error '+e.message]);continue}
 if(!r.svg){out.push([k,'no es genera']);continue}
 const d=document.createElement('div');d.style.width='460px';d.innerHTML=r.svg;document.body.appendChild(d);
 const s=d.querySelector('svg'),vb=s.viewBox.baseVal,sr=s.getBoundingClientRect(),sc=vb.width/sr.width;
 if(/NaN|undefined|Infinity/.test(r.svg+r.cap))out.push([k,'NaN/undefined']);
 if(!r.cap)out.push([k,'sense peu']);
 const tb=[...s.querySelectorAll('text')].filter(t=>t.textContent.trim()).map(t=>{const q=t.getBoundingClientRect();return{t:t.textContent.trim(),x:(q.left-sr.left)*sc,y:(q.top-sr.top)*sc,w:q.width*sc,h:q.height*sc}});
 for(const a of tb)if(a.x<-1||a.y<-1||a.x+a.w>vb.width+1||a.y+a.h>vb.height+1)out.push([k,'text fora del marc: '+a.t]);
 for(let i=0;i<tb.length;i++)for(let j=i+1;j<tb.length;j++){const a=tb[i],b=tb[j];const ox=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),oy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(ox>2&&oy>3)out.push([k,'textos solapats: «'+a.t+'» / «'+b.t+'»'])}}
return out;}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_args())
        pg = await b.new_page()
        await pg.goto('file://' + os.path.join(ROOT, 'dev', 'figs.html') + '#cap'); await pg.wait_for_timeout(500)
        n = 0
        for lg in ('ca', 'es'):
            for k, m in await pg.evaluate(JS, lg):
                n += 1; print(lg, k, m)
        print(n, 'problemes'); await b.close(); sys.exit(1 if n else 0)
asyncio.run(main())
