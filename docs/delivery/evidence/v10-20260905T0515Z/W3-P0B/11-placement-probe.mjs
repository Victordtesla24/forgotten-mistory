/** rev-w3-8 — V-3 panel placement at 1440/1366/1280/834/390 + V-2b dock-paint depth sweep @390. live 20a17dfb */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const DIR=process.env.PROBE_OUT_DIR||'/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/W3-P0B';
const BASE=process.env.PROBE_BASE_URL||'https://forgotten-mistory.web.app';
const VPS=[[1440,900],[1366,768],[1280,800],[834,1194],[390,844]];
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const out={live:null,rows:[],dockSweep:null,ts:new Date().toISOString()};
async function settle(p){
  const pre=p.locator('.preloader');
  if(await pre.isVisible().catch(()=>false)){const s=p.locator('button.preloader-skip');
    if(await s.isVisible().catch(()=>false))await s.click({timeout:5000}).catch(()=>{});
    await pre.waitFor({state:'hidden',timeout:20000}).catch(()=>{});}
  await p.locator('#hero h1').waitFor({state:'visible',timeout:25000});
  await p.evaluate(()=>document.fonts&&document.fonts.ready).catch(()=>{});
  await p.waitForTimeout(3000);
  await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(300);
}
for(const [w,h] of VPS){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<900});
  const p=await ctx.newPage();
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  if(!out.live) out.live=await p.evaluate(()=>document.querySelector('meta[name="build-commit"]')?.content||null);
  await settle(p);
  // open panel: force click through pointer-events:none if the dock is unpainted in the fold
  await p.evaluate(()=>{const t=document.querySelector('[data-testid="minivic-toggle"]');if(t)t.click();});
  await p.waitForTimeout(1800);
  const row=await p.evaluate((vw)=>{
    const R=(el)=>{if(!el)return null;const r=el.getBoundingClientRect();return{x:+r.x.toFixed(1),y:+r.y.toFixed(1),w:+r.width.toFixed(1),h:+r.height.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1)};};
    const panel=document.querySelector('[data-testid="minivic-panel"]');
    const inp=document.querySelector('[data-testid="minivic-input"]');
    const composer=inp?inp.closest('form')||inp.parentElement:null;
    // H1 glyph run via Range over text nodes
    const h1=document.querySelector('#hero h1');
    let run=null;
    if(h1){const rg=document.createRange();rg.selectNodeContents(h1);
      const rects=[...rg.getClientRects()].filter(r=>r.width>1&&r.height>1);
      if(rects.length){run={x:Math.min(...rects.map(r=>r.x)),y:Math.min(...rects.map(r=>r.y)),
        right:Math.max(...rects.map(r=>r.right)),bottom:Math.max(...rects.map(r=>r.bottom))};
        run.w=+(run.right-run.x).toFixed(1);run.h=+(run.bottom-run.y).toFixed(1);
        run.x=+run.x.toFixed(1);run.y=+run.y.toFixed(1);run.right=+run.right.toFixed(1);run.bottom=+run.bottom.toFixed(1);}}
    const pr=R(panel);
    let overlap=null,hGap=null,vGap=null;
    if(pr&&run){
      const ox=Math.min(pr.right,run.right)-Math.max(pr.x,run.x);
      const oy=Math.min(pr.bottom,run.bottom)-Math.max(pr.y,run.y);
      overlap={x:+ox.toFixed(1),y:+oy.toFixed(1),overlapping:ox>0&&oy>0};
      hGap=+(pr.x>=run.right? pr.x-run.right : run.x>=pr.right? run.x-pr.right : -ox).toFixed(1);
      vGap=+(pr.y>=run.bottom? pr.y-run.bottom : run.y>=pr.bottom? run.y-pr.bottom : -oy).toFixed(1);
    }
    const s=panel?getComputedStyle(panel):null;
    return {vw, panelVisible: !!(panel&&s&&s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.01&&panel.getBoundingClientRect().width>2),
      panelRect:pr, panelWidth:pr?pr.w:null, composerRect:R(composer), inputRect:R(inp),
      composerOverflowsPanel: (pr&&inp)?+((R(inp).right)-(pr.right)).toFixed(1):null,
      h1Run:run, overlap, minHorizontalGap:hGap, minVerticalGap:vGap,
      innerWidth:window.innerWidth, innerHeight:window.innerHeight};
  },w);
  row.viewport=`${w}x${h}`;
  out.rows.push(row);
  await p.screenshot({path:`${DIR}/${process.env.PROBE_TAG||'11'}-placement-${w}x${h}.png`});
  console.log(row.viewport, 'w='+row.panelWidth, 'hGap='+row.minHorizontalGap, 'vGap='+row.minVerticalGap, 'overlap='+JSON.stringify(row.overlap));
  await ctx.close();
}
// dock-paint depth sweep @390
{
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});
  const p=await ctx.newPage();
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  await settle(p);
  const sweep=[];
  for(const frac of [0,0.5,1,1.5,2,3,5]){
    await p.evaluate(f=>window.scrollTo(0,Math.round(window.innerHeight*f)),frac);
    await p.waitForTimeout(1400);
    sweep.push(await p.evaluate((f)=>{
      const eff=(el)=>{let o=1;for(let e=el;e&&e!==document.documentElement;e=e.parentElement){o*=parseFloat(getComputedStyle(e).opacity||'1');}return o;};
      const t=document.querySelector('[data-testid="minivic-toggle"]');
      const wrap=t?t.parentElement:null;
      const tr=t?t.getBoundingClientRect():null;
      const hit=tr?document.elementFromPoint(Math.round(tr.x+tr.width/2),Math.round(tr.y+tr.height/2)):null;
      const hero=document.querySelector('#hero');
      return {frac:f,scrollY:Math.round(window.scrollY),heroBottom:hero?Math.round(hero.getBoundingClientRect().bottom):null,
        buttonOpacity:t?getComputedStyle(t).opacity:null, wrapOpacity:wrap?getComputedStyle(wrap).opacity:null,
        effectiveOpacity:t?+eff(t).toFixed(3):null, wrapPE:wrap?getComputedStyle(wrap).pointerEvents:null,
        btnPE:t?getComputedStyle(t).pointerEvents:null,
        hitIsToggle:!!(h=>h)(hit)&&!!(hit&&t&&(hit===t||t.contains(hit)))};
    },frac));
  }
  out.dockSweep=sweep;
  console.log('SWEEP',JSON.stringify(sweep));
  await p.evaluate(()=>window.scrollTo(0,Math.round(window.innerHeight*3)));
  await p.waitForTimeout(1200);
  await p.screenshot({path:DIR+'/dock-390-pasthero.png'});
  await ctx.close();
}
await b.close();
writeFileSync(DIR+'/'+(process.env.PROBE_TAG||'11')+'-placement.json',JSON.stringify(out,null,2));
