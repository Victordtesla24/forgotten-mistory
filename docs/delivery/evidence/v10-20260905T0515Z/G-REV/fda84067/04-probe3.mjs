import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
const BASE='https://forgotten-mistory.web.app';
const OUT='/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/fda84067';
const GL=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'];
async function boot(page,url,rm){
  await page.goto(new URL(url,BASE).toString(),{waitUntil:'domcontentloaded'});
  const pre=page.locator('.preloader');
  if(await pre.isVisible().catch(()=>false)){const s=page.locator('button.preloader-skip');
    if(await s.isVisible().catch(()=>false))await s.click({timeout:5000}).catch(()=>{});
    await pre.waitFor({state:'hidden',timeout:20000}).catch(()=>{});}
  await page.locator('#hero h1').waitFor({state:'visible',timeout:25000});
  await page.waitForFunction(()=>document.body.classList.contains('page-ready'),null,{timeout:20000}).catch(()=>{});
  await page.waitForTimeout(rm?2200:3200);
  await page.evaluate(()=>window.scrollTo(0,0));await page.waitForTimeout(150);
}
const b=await chromium.launch({channel:'chrome',args:GL});
const out={};
// 1) 390 launcher hit-test at first fold
{
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,reducedMotion:'reduce'});
  const p=await ctx.newPage(); await boot(p,'/',true);
  out.mv1=await p.evaluate(()=>{const t=document.querySelector('[data-testid="minivic-toggle"]');
    const r=t.getBoundingClientRect();const s=getComputedStyle(t);
    const cx=Math.round(r.x+r.width/2),cy=Math.round(r.y+r.height/2);
    const hit=document.elementFromPoint(cx,cy);
    const cta=document.querySelector('[data-testid="hero-actions"]');const cr=cta?cta.getBoundingClientRect():null;
    const inter=cr?{ox:Math.min(r.right,cr.right)-Math.max(r.left,cr.left),oy:Math.min(r.bottom,cr.bottom)-Math.max(r.top,cr.top)}:null;
    return {rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},opacity:s.opacity,zIndex:s.zIndex,
      hitTag:hit?hit.tagName:null,hitTestid:hit?(hit.closest('[data-testid]')||{}).getAttribute?.('data-testid'):null,
      hitText:hit?(hit.innerText||'').trim().slice(0,24):null,ownHit: hit? !!hit.closest('[data-testid="minivic-toggle"]'):false,
      ctaRect:cr?{x:Math.round(cr.x),y:Math.round(cr.y),w:Math.round(cr.width),h:Math.round(cr.height)}:null,overlap:inter};});
  await p.screenshot({path:`${OUT}/mv1-390-firstfold.png`});
  await ctx.close();
}
// 2) TC-BOT-14 re-measure with long settle
out.bot14=[];
for(const w of [1440,1366,390]){
  const h=w===390?844:(w===1440?900:800);
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});
  const p=await ctx.newPage();await boot(p,'/',true);
  await p.locator('[data-testid="minivic-toggle"]').click({timeout:15000,force:true});
  await p.locator('[data-testid="minivic-panel"]').waitFor({state:'visible',timeout:15000});
  await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const pa=document.querySelector('[data-testid="minivic-panel"]');
    const pr=pa.getBoundingClientRect();const cs=getComputedStyle(pa);
    const h1=document.querySelector('#hero h1');const rg=document.createRange();rg.selectNodeContents(h1);
    const lines=[...rg.getClientRects()].filter(l=>l.width>1).map(l=>({x:Math.round(l.x),y:Math.round(l.y),w:Math.round(l.width),r:Math.round(l.right),b:Math.round(l.bottom)}));
    const inp=document.querySelector('[data-testid="minivic-input"]');const ir=inp?inp.getBoundingClientRect():null;
    return {panel:{x:Math.round(pr.x),y:Math.round(pr.y),w:Math.round(pr.width),h:Math.round(pr.height),right:Math.round(pr.right),bottom:Math.round(pr.bottom)},
      transform:cs.transform,opacity:cs.opacity,
      lines,composer:ir?{x:Math.round(ir.x),y:Math.round(ir.y),w:Math.round(ir.width),h:Math.round(ir.height),bottom:Math.round(ir.bottom),right:Math.round(ir.right)}:null,
      inside: ir? (ir.left>=pr.left-1&&ir.right<=pr.right+1&&ir.top>=pr.top-1&&ir.bottom<=pr.bottom+1):null,
      covered: lines.map(l=>({ox:Math.min(l.r,pr.right)-Math.max(l.x,pr.left),oy:Math.min(l.b,pr.bottom)-Math.max(l.y-0,pr.top)}))};});
  await p.screenshot({path:`${OUT}/bot14b-${w}.png`});
  out.bot14.push({w,...r});
  console.log('bot14b',w,JSON.stringify(r.panel),'transform',r.transform,'inside',r.inside,'covered',JSON.stringify(r.covered));
  await ctx.close();
}
// 3) LCP element at 1440
{
  const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const p=await ctx.newPage();
  await p.addInitScript(()=>{window.__l=[];new PerformanceObserver(l=>{for(const e of l.getEntries())
    window.__l.push({t:e.startTime,el:e.element?(e.element.tagName+'.'+String(e.element.className).slice(0,40)):'?',size:e.size,url:e.url||''});})
    .observe({type:'largest-contentful-paint',buffered:true});});
  await p.goto(BASE+'/',{waitUntil:'load'});
  await p.waitForTimeout(6000);
  out.lcp=await p.evaluate(()=>({entries:window.__l,nav:performance.getEntriesByType('navigation').map(n=>({dcl:n.domContentLoadedEventEnd,load:n.loadEventEnd,ttfb:n.responseStart}))}));
  console.log('LCP entries',JSON.stringify(out.lcp));
  await ctx.close();
}
await b.close();
writeFileSync(`${OUT}/04-probe3.json`,JSON.stringify(out,null,2));
console.log('mv1',JSON.stringify(out.mv1));
