/** rev-hero-s4-w2 — stage A contrast-over-ground, stage B vitals, stage C TC-BOT-14, stage D regression. live fda84067 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { decodeLuma, relativeLuminance } from '/root/forgotten-mistory/scripts/validate/hero_plane_dominance.mjs';
const BASE='https://forgotten-mistory.web.app';
const OUT='/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/fda84067';
const GL=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'];
const cont=(a,b)=>{const x=Math.max(a,b),y=Math.min(a,b);return (x+0.05)/(y+0.05);};
const rgb=(s)=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return[255,255,255];const p=m[1].split(',').map(Number);return[p[0],p[1],p[2]];};
async function boot(page,url,rm){
  await page.goto(new URL(url,BASE).toString(),{waitUntil:'domcontentloaded'});
  const pre=page.locator('.preloader');
  if(await pre.isVisible().catch(()=>false)){const s=page.locator('button.preloader-skip');
    if(await s.isVisible().catch(()=>false))await s.click({timeout:5000}).catch(()=>{});
    await pre.waitFor({state:'hidden',timeout:20000}).catch(()=>{});}
  await page.locator('#hero h1').waitFor({state:'visible',timeout:25000});
  await page.waitForFunction(()=>document.body.classList.contains('page-ready'),null,{timeout:20000}).catch(()=>{});
  if(rm)await page.waitForTimeout(1600); else {await page.locator('[data-scene="hero-atmosphere"] canvas').waitFor({state:'attached',timeout:35000}).catch(()=>{});await page.waitForTimeout(3000);}
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(120);
}
const foldText=()=>{const H=innerHeight,W=innerWidth,out=[];
  const vis=e=>{const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity||'1')>0.01;};
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
  while((n=w.nextNode())){const t=n.nodeValue;if(!t||!t.trim())continue;const el=n.parentElement;if(!el||!vis(el))continue;
    const rg=document.createRange();rg.selectNodeContents(n);
    for(const r of rg.getClientRects()){if(!(r.width>0&&r.height>0&&r.bottom>0&&r.top<H&&r.right>0&&r.left<W))continue;
      out.push({x:r.x,y:r.y,w:r.width,h:r.height,color:getComputedStyle(el).color,text:t.trim().slice(0,36),
        inHero:!!el.closest('#hero'),tag:el.tagName});}}
  return {W,H,rects:out};};
async function stageA(browser){
  const res=[];
  for(const vp of [{w:1440,h:900},{w:1280,h:800},{w:834,h:1194},{w:390,h:844}]){
    for(const p of [{id:'gl',url:'/?gl=force',rm:false},{id:'still',url:'/',rm:true}]){
      const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1,reducedMotion:p.rm?'reduce':'no-preference'});
      const page=await ctx.newPage();
      try{
        await boot(page,p.url,p.rm);
        const ft=await page.evaluate(foldText);
        await page.addStyleTag({content:`*{color:transparent !important;text-shadow:none !important;}`});
        await page.waitForTimeout(300);
        const gBuf=await page.screenshot({type:'png'}); const G=PNG.sync.read(gBuf);
        await page.addStyleTag({content:`*{color:#ff0000 !important;}`});
        await page.waitForTimeout(300);
        const cBuf=await page.screenshot({type:'png'}); const C=PNG.sync.read(cBuf);
        const rows=[];let totalFail=0,totalCore=0,worst=99,worstText='';
        for(const t of ft.rects){
          const [r0,g0,b0]=rgb(t.color); const Lg=relativeLuminance(r0,g0,b0);
          const x0=Math.max(0,Math.floor(t.x)),y0=Math.max(0,Math.floor(t.y));
          const x1=Math.min(G.width-1,Math.ceil(t.x+t.w)),y1=Math.min(G.height-1,Math.ceil(t.y+t.h));
          let core=0,fail=0,minR=99,lum=[];
          for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=(y*G.width+x)*4;
            const bg=G.data[i+1],cg=C.data[i+1];const a=1-((cg+0.5)/(bg+0.5));
            const Lb=relativeLuminance(G.data[i],G.data[i+1],G.data[i+2]);lum.push(Lb);
            if(a<0.5)continue;core++;const rr=cont(Lg,Lb);if(rr<minR)minR=rr;if(rr<4.5)fail++;}
          lum.sort((a,b)=>a-b);const p95=lum.length?lum[Math.floor(0.95*(lum.length-1))]:0;
          const ratioP95=cont(Lg,p95);
          totalFail+=fail;totalCore+=core;if(core&&minR<worst){worst=minR;worstText=t.text;}
          rows.push({text:t.text,inHero:t.inHero,core,failPx:fail,minRatio:core?minR:null,p95Ground:p95,ratioP95});
        }
        rows.sort((a,b)=>(a.ratioP95)-(b.ratioP95));
        res.push({vp,path:p.id,totalCore,totalFailPx:totalFail,worstPerPixel:worst===99?null:worst,worstText,
          rectsBelow45:rows.filter(r=>r.ratioP95<4.5).map(r=>({t:r.text,p95:+r.p95Ground.toFixed(3),ratio:+r.ratioP95.toFixed(2),failPx:r.failPx})),
          rectCount:rows.length, worstRects:rows.slice(0,4).map(r=>({t:r.text,ratioP95:+r.ratioP95.toFixed(2),failPx:r.failPx,minRatio:r.minRatio?+r.minRatio.toFixed(2):null}))});
        process.stdout.write(`A ${vp.w}-${p.id}: coreInk=${totalCore} failPx=${totalFail} worstPP=${worst===99?'n/a':worst.toFixed(2)}\n`);
      }catch(e){res.push({vp,path:p.id,error:String(e.message).slice(0,200)});process.stdout.write(`A ${vp.w}-${p.id} ERR ${e.message}\n`);}
      await ctx.close();
    }
  }
  return res;
}
async function stageB(browser){
  const out=[];
  for(const vp of [{w:1440,h:900},{w:390,h:844}]){
    const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1});
    const page=await ctx.newPage(); const reqs=[];
    page.on('request',r=>reqs.push(r.url()));
    await page.addInitScript(()=>{window.__lcp=0;window.__cls=0;
      new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lcp=e.startTime;}).observe({type:'largest-contentful-paint',buffered:true});
      new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value;}).observe({type:'layout-shift',buffered:true});});
    await boot(page,'/',false);
    await page.waitForTimeout(2500);
    const v=await page.evaluate(()=>({lcp:window.__lcp,cls:window.__cls,
      res:performance.getEntriesByType('resource').map(r=>({n:r.name.split('/').pop().slice(0,48),s:r.transferSize||r.encodedBodySize||0})).sort((a,b)=>b.s-a.s).slice(0,6)}));
    out.push({vp,...v,mp4:reqs.filter(u=>/\.mp4/.test(u)).length});
    process.stdout.write(`B ${vp.w}: LCP=${v.lcp.toFixed(0)}ms CLS=${v.cls.toFixed(4)} biggest=${v.res[0].n} ${v.res[0].s}B mp4=${out.at(-1).mp4}\n`);
    await ctx.close();
  }
  return out;
}
async function stageC(browser){
  const out=[];
  for(const w of [1440,1366,1280,834,390]){
    const h=w===390?844:(w===834?1194:(w===1440?900:800));
    const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});
    const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message.slice(0,120)));
    const rec={w,h};
    try{
      await boot(page,'/',true);
      const launcher=page.locator('[data-testid="minivic-toggle"]');
      rec.launcher=await page.evaluate(()=>{const t=document.querySelector('[data-testid="minivic-toggle"]');
        if(!t)return null;const r=t.getBoundingClientRect();const s=getComputedStyle(t);
        return {x:r.x,y:r.y,w:r.width,h:r.height,opacity:s.opacity,visibility:s.visibility,display:s.display,label:(t.innerText||'').trim().slice(0,24)};});
      await launcher.click({timeout:15000,force:true});
      await page.locator('[data-testid="minivic-panel"]').waitFor({state:'visible',timeout:15000});
      await page.waitForTimeout(700);
      rec.probe=await page.evaluate(()=>{
        const panel=document.querySelector('[data-testid="minivic-panel"]');const h1=document.querySelector('#hero h1');
        const inp=document.querySelector('[data-testid="minivic-input"]');
        const pr=panel.getBoundingClientRect();
        const rg=document.createRange();rg.selectNodeContents(h1);
        const lines=[...rg.getClientRects()].map(r=>({x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}));
        const inter=lines.map(l=>{const ox=Math.min(l.r,pr.right)-Math.max(l.x,pr.left);const oy=Math.min(l.b,pr.bottom)-Math.max(l.y,pr.top);
          return {overlapX:ox,overlapY:oy,covered:ox>0&&oy>0, gapX: ox>0?0:Math.max(pr.left-l.r,l.x-pr.right), gapY: oy>0?0:Math.max(pr.top-l.b,l.y-pr.bottom)};});
        const ir=inp?inp.getBoundingClientRect():null;
        return {panel:{x:pr.x,y:pr.y,w:pr.width,h:pr.height,top:pr.top,left:pr.left,right:pr.right,bottom:pr.bottom},
          h1Lines:lines,inter,composerInside: ir? (ir.left>=pr.left-1&&ir.right<=pr.right+1&&ir.top>=pr.top-1&&ir.bottom<=pr.bottom+1):null,
          composer: ir?{x:ir.x,y:ir.y,w:ir.width,h:ir.height}:null,
          syntheticLabel: !!document.querySelector('[data-testid="minivic-synthetic-label"]')};});
      await page.screenshot({path:`${OUT}/bot14-${w}-panel.png`});
    }catch(e){rec.error=String(e.message).slice(0,200);}
    rec.pageerrors=errs;
    out.push(rec);
    const cov=rec.probe?rec.probe.inter.filter(i=>i.covered).length:'?';
    process.stdout.write(`C ${w}: panel=${rec.probe?Math.round(rec.probe.panel.w)+'x'+Math.round(rec.probe.panel.h):'?'} coveredH1Lines=${cov} err=${rec.error||''}\n`);
    await ctx.close();
  }
  return out;
}
async function stageD(browser){
  const out={};
  // gl=off canvases + chroma sweep + section presence at 1440
  const ctx=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
  const page=await ctx.newPage(); const errs=[],cons=[];
  page.on('pageerror',e=>errs.push(e.message.slice(0,150)));page.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,150));});
  await boot(page,'/?gl=off',false);
  out.glOff=await page.evaluate(()=>({canvases:document.querySelectorAll('canvas').length,
    scenes:[...document.querySelectorAll('[data-scene]')].map(e=>e.getAttribute('data-scene')),
    sections:[...document.querySelectorAll('section[id]')].map(s=>s.id),
    aboutSectors:document.querySelectorAll('#about ol li').length,
    mailtos:[...document.querySelectorAll('a[href^="mailto:"]')].map(a=>a.getAttribute('href').slice(0,90)),
    calendars:[...document.querySelectorAll('a[href*="cal.com"],a[href*="calendly"],a[href*="savvycal"]')].map(a=>a.href),
    synthetic:!!document.querySelector('[data-testid="minivic-synthetic-label"]')||/synthetic/i.test(document.body.innerText),
    ogImage:(document.querySelector('meta[property="og:image"]')||{}).content||null,
    ogTitle:(document.querySelector('meta[property="og:title"]')||{}).content||null,
    buildCommit:(document.querySelector('meta[name="build-commit"]')||{}).content||null}));
  await page.evaluate(()=>document.querySelector('#about')?.scrollIntoView());
  await page.waitForTimeout(1200);
  const aboutShot=await page.screenshot({type:'png'});writeFileSync(`${OUT}/reg-1440-about-gloff.png`,aboutShot);
  const A=PNG.sync.read(aboutShot);let mc=0;for(let i=0;i<A.data.length;i+=4){const c=Math.max(A.data[i],A.data[i+1],A.data[i+2])-Math.min(A.data[i],A.data[i+1],A.data[i+2]);if(c>mc)mc=c;}
  out.aboutChromaMax=mc; out.errors={pageerrors:errs,consoleErrors:cons};
  await ctx.close();
  // 390 G-MV1: launcher visible in first fold and after scroll
  const ctx2=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,reducedMotion:'reduce'});
  const p2=await ctx2.newPage(); await boot(p2,'/',true);
  const read=()=>{const t=document.querySelector('[data-testid="minivic-toggle"]');if(!t)return null;
    const r=t.getBoundingClientRect();const s=getComputedStyle(t);
    return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),opacity:s.opacity,visibility:s.visibility,
      label:(t.innerText||t.getAttribute('aria-label')||'').trim().slice(0,24),inViewport:r.top<innerHeight&&r.bottom>0};};
  out.mv1FirstFold=await p2.evaluate(read);
  await p2.evaluate(()=>window.scrollTo(0,innerHeight*1.2)); await p2.waitForTimeout(900);
  out.mv1AfterScroll=await p2.evaluate(read);
  await p2.evaluate(()=>window.scrollTo(0,0)); await p2.waitForTimeout(500);
  await p2.locator('[data-testid="minivic-toggle"]').click({timeout:15000});
  await p2.locator('[data-testid="minivic-panel"]').waitFor({state:'visible',timeout:15000}).catch(()=>{});
  await p2.waitForTimeout(600);
  out.mv1ClickAtFold=await p2.evaluate(()=>{const p=document.querySelector('[data-testid="minivic-panel"]');
    if(!p)return null;const r=p.getBoundingClientRect();return{w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top)};});
  await p2.screenshot({path:`${OUT}/reg-390-panel-firstfold.png`});
  await ctx2.close();
  return out;
}
const browser=await chromium.launch({channel:'chrome',args:GL});
const all={sha:'fda84067',at:new Date().toISOString()};
all.A=await stageA(browser);
all.B=await stageB(browser);
all.C=await stageC(browser);
all.D=await stageD(browser);
await browser.close();
writeFileSync(`${OUT}/03-verify.json`,JSON.stringify(all,null,2));
console.log('done');
