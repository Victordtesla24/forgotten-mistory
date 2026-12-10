import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const BASE='https://forgotten-mistory.web.app';
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const out={};
for(const rm of [true,false]){
  const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,reducedMotion:rm?'reduce':'no-preference'});
  const p=await ctx.newPage();
  await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
  const pre=p.locator('.preloader');
  if(await pre.isVisible().catch(()=>false)){const s=p.locator('button.preloader-skip');
    if(await s.isVisible().catch(()=>false))await s.click({timeout:5000}).catch(()=>{});
    await pre.waitFor({state:'hidden',timeout:20000}).catch(()=>{});}
  await p.locator('#hero h1').waitFor({state:'visible',timeout:25000});
  await p.waitForTimeout(rm?2500:4000);
  await p.evaluate(()=>window.scrollTo(0,0));await p.waitForTimeout(200);
  out[rm?'reduced':'motion']=await p.evaluate(()=>{
    const chain=(el)=>{const o=[];for(let e=el;e&&e!==document.documentElement;e=e.parentElement){const s=getComputedStyle(e);
      o.push(`${e.tagName.toLowerCase()}${e.getAttribute('data-testid')?'['+e.getAttribute('data-testid')+']':''} op=${s.opacity} vis=${s.visibility} pe=${s.pointerEvents} tr=${s.transform.slice(0,24)} z=${s.zIndex}`);}
      return o.slice(0,5);};
    const dl=[...document.querySelectorAll('#hero a')].find(a=>/download cv/i.test(a.innerText));
    const dr=dl.getBoundingClientRect();
    const cx=Math.round(dr.x+dr.width/2),cy=Math.round(dr.y+dr.height/2);
    const hit=document.elementFromPoint(cx,cy);
    const t=document.querySelector('[data-testid="minivic-toggle"]');const tr=t.getBoundingClientRect();
    const tc=document.elementFromPoint(Math.round(tr.x+tr.width/2),Math.round(tr.y+tr.height/2));
    return {downloadRect:{x:Math.round(dr.x),y:Math.round(dr.y),w:Math.round(dr.width),h:Math.round(dr.height)},
      hitAtDownloadCentre: hit? (hit.tagName+' '+(hit.closest('[data-testid]')?.getAttribute('data-testid')||'')+' "'+(hit.innerText||'').trim().slice(0,20)+'"'):null,
      downloadReachable: !!(hit&&hit.closest('a')===dl),
      launcherRect:{x:Math.round(tr.x),y:Math.round(tr.y),w:Math.round(tr.width),h:Math.round(tr.height)},
      hitAtLauncherCentre: tc?(tc.tagName+' '+(tc.closest('[data-testid]')?.getAttribute('data-testid')||'')):null,
      launcherChain:chain(t)};});
  console.log(rm?'reduced':'motion',JSON.stringify(out[rm?'reduced':'motion'],null,1));
  await ctx.close();
}
await b.close();
writeFileSync('/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/fda84067/08a-mv1-hittest.json',JSON.stringify(out,null,2));
