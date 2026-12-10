import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const BASE='https://forgotten-mistory.web.app';
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const out=[];
for(const vp of [{w:1440,h:900},{w:390,h:844}]){
  const ctx=await b.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1});
  const p=await ctx.newPage();
  await p.addInitScript(()=>{window.__l=[];window.__cls=0;
    new PerformanceObserver(l=>{for(const e of l.getEntries())window.__l.push({t:Math.round(e.startTime),el:e.element?(e.element.tagName+'.'+String(e.element.className).slice(0,32)):'?',size:e.size,url:(e.url||'').split('/').pop()});}).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value;}).observe({type:'layout-shift',buffered:true});});
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await p.waitForTimeout(14000);
  const r=await p.evaluate(()=>({lcp:window.__l,cls:window.__cls,preloader:!!document.querySelector('.preloader'),
    ready:document.body.classList.contains('page-ready'),
    fcp:performance.getEntriesByName('first-contentful-paint').map(e=>Math.round(e.startTime))}));
  out.push({vp,...r}); console.log(vp.w,'FCP',r.fcp,'CLS',r.cls.toFixed(4),'preloaderStillThere',r.preloader,'ready',r.ready,'LCP',JSON.stringify(r.lcp));
  await ctx.close();
}
await b.close();
writeFileSync('/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/fda84067/06-lcp.json',JSON.stringify(out,null,2));
