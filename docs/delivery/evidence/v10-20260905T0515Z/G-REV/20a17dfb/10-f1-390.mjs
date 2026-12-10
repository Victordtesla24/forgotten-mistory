import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const DIR='/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/20a17dfb';
const BASE='https://forgotten-mistory.web.app';
const b=await chromium.launch({channel:'chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:false});
const p=await ctx.newPage();
const out={base:BASE,viewport:'390x844',ts:new Date().toISOString()};
const pdfReq=[]; const downloads=[]; const navs=[];
p.on('request',r=>{if(/Vik_Resume|\.pdf/i.test(r.url()))pdfReq.push(r.url());});
p.on('download',d=>downloads.push(d.url()));
p.on('framenavigated',f=>{if(f===p.mainFrame())navs.push(f.url());});
await p.goto(BASE+'/',{waitUntil:'domcontentloaded'});
out.buildCommit=await p.evaluate(()=>document.querySelector('meta[name="build-commit"]')?.content||null);
const pre=p.locator('.preloader');
if(await pre.isVisible().catch(()=>false)){const s=p.locator('button.preloader-skip');
  if(await s.isVisible().catch(()=>false))await s.click({timeout:5000}).catch(()=>{});
  await pre.waitFor({state:'hidden',timeout:20000}).catch(()=>{});}
await p.locator('#hero h1').waitFor({state:'visible',timeout:25000});
await p.evaluate(()=>document.fonts?document.fonts.ready:null).catch(()=>{});
await p.waitForTimeout(4000);
await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(400);

out.firstFold = await p.evaluate(()=>{
  const eff=(el)=>{let o=1;for(let e=el;e&&e!==document.documentElement;e=e.parentElement){o*=parseFloat(getComputedStyle(e).opacity||'1');}return o;};
  const chain=(el)=>{const o=[];for(let e=el;e&&e!==document.documentElement;e=e.parentElement){const s=getComputedStyle(e);
    o.push(`${e.tagName.toLowerCase()}${e.getAttribute('data-testid')?'['+e.getAttribute('data-testid')+']':''} op=${s.opacity} vis=${s.visibility} pe=${s.pointerEvents} z=${s.zIndex}`);}return o.slice(0,6);};
  const R=(el)=>{const r=el.getBoundingClientRect();return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),bottom:Math.round(r.bottom)};};
  const acts=[...document.querySelectorAll('#hero a, #hero button')].filter(a=>/see the evidence|download cv/i.test(a.innerText||''));
  const desc=(el)=>el?(el.tagName+(el.getAttribute('data-testid')?'['+el.getAttribute('data-testid')+']':'')+' "'+(el.innerText||'').trim().slice(0,24)+'"'):null;
  const rows=acts.map(a=>{const r=a.getBoundingClientRect();
    const pts=[[r.x+r.width/2,r.y+r.height/2],[r.x+6,r.y+6],[r.right-6,r.bottom-6],[r.x+r.width/2,r.y+4],[r.x+r.width/2,r.bottom-4]];
    return {label:(a.innerText||'').trim(),href:a.getAttribute('href'),rect:R(a),
      hits:pts.map(([x,y])=>{const h=document.elementFromPoint(Math.round(x),Math.round(y));return{x:Math.round(x),y:Math.round(y),hit:desc(h),ownIt:!!(h&&(h===a||a.contains(h)||h.closest('a,button')===a))};})};});
  const t=document.querySelector('[data-testid="minivic-toggle"]');
  const tr=t?t.getBoundingClientRect():null;
  const tHit=tr?document.elementFromPoint(Math.round(tr.x+tr.width/2),Math.round(tr.y+tr.height/2)):null;
  // action group = common parent of the two actions
  let grp=acts[0]; if(acts.length>1){grp=acts[0].parentElement; while(grp&&!acts.every(a=>grp.contains(a)))grp=grp.parentElement;}
  return {actions:rows, actionGroupRect:grp?R(grp):null, innerHeight:window.innerHeight,
    launcher:{rect:tr?R(t):null, computedOpacity:t?getComputedStyle(t).opacity:null, effectiveOpacity:t?eff(t):null,
      pointerEvents:t?getComputedStyle(t).pointerEvents:null, visibility:t?getComputedStyle(t).visibility:null,
      display:t?getComputedStyle(t).display:null, ariaHidden:t?t.getAttribute('aria-hidden'):null,
      hitAtCentre:desc(tHit), chain:t?chain(t):null},
    panelPresent: !!document.querySelector('[data-testid="minivic-panel"]'),
    panelVisible: (()=>{const q=document.querySelector('[data-testid="minivic-panel"]');if(!q)return false;const s=getComputedStyle(q);const r=q.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.01&&r.width>2&&r.height>2;})()};
});
await p.screenshot({path:DIR+'/f1-390-firstfold.png'});

// TC-FOLD-04
out.fold04={actionGroupBottom:out.firstFold.actionGroupRect?.bottom, limit:out.firstFold.innerHeight-16,
  pass: out.firstFold.actionGroupRect ? (out.firstFold.actionGroupRect.bottom <= out.firstFold.innerHeight-16) : null};

// OCCLUDE-02: closed launcher must not brighten the ground. Clip around launcher, compare to mirrored control strip.
const lr=out.firstFold.launcher.rect;
if(lr){
  const clipL={x:Math.max(0,lr.x-24),y:Math.max(0,lr.y-24),width:Math.min(390-Math.max(0,lr.x-24),lr.w+48),height:Math.min(844-Math.max(0,lr.y-24),lr.h+48)};
  await p.screenshot({path:DIR+'/occlude02-390-launcher.png',clip:clipL});
  const cx=Math.max(0,390-clipL.x-clipL.width); // mirrored horizontally, same y band
  const clipC={x:cx,y:clipL.y,width:clipL.width,height:clipL.height};
  await p.screenshot({path:DIR+'/occlude02-390-control.png',clip:clipC});
  out.occludeClips={launcher:clipL,control:clipC};
}

// real tap on Download CV
const dl=p.locator('#hero a').filter({hasText:/Download CV/i}).first();
const before=navs.length;
await dl.tap({timeout:8000}).catch(async e=>{out.tapError=String(e).slice(0,200);});
await p.waitForTimeout(2500);
out.tap={pdfRequests:pdfReq, downloads, navsAfter:navs.slice(before),
  currentUrl:p.url(),
  panelVisibleAfterTap: await p.evaluate(()=>{const q=document.querySelector('[data-testid="minivic-panel"]');if(!q)return false;const s=getComputedStyle(q);const r=q.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.01&&r.width>2&&r.height>2;})};
out.tap.cvReached = pdfReq.length>0 || downloads.length>0 || /\.pdf/i.test(p.url());
await p.screenshot({path:DIR+'/f1-390-after-tap.png'});

// scroll past hero -> dock paints, click opens dialog
await p.evaluate(()=>{const h=document.querySelector('#hero');window.scrollTo(0,(h?h.getBoundingClientRect().height:900)+200);});
await p.waitForTimeout(1800);
out.pastHero = await p.evaluate(()=>{
  const eff=(el)=>{let o=1;for(let e=el;e&&e!==document.documentElement;e=e.parentElement){o*=parseFloat(getComputedStyle(e).opacity||'1');}return o;};
  const t=document.querySelector('[data-testid="minivic-toggle"]');const tr=t?t.getBoundingClientRect():null;
  const h=tr?document.elementFromPoint(Math.round(tr.x+tr.width/2),Math.round(tr.y+tr.height/2)):null;
  return {scrollY:Math.round(window.scrollY), computedOpacity:t?getComputedStyle(t).opacity:null, effectiveOpacity:t?eff(t):null,
    rect:tr?{x:Math.round(tr.x),y:Math.round(tr.y),w:Math.round(tr.width),h:Math.round(tr.height)}:null,
    hitIsToggle: !!(h&&t&&(h===t||t.contains(h)||h.closest('[data-testid="minivic-toggle"]')===t)),
    hitDesc: h?(h.tagName+' '+(h.closest('[data-testid]')?.getAttribute('data-testid')||'')):null};});
if(out.pastHero.hitIsToggle){
  await p.locator('[data-testid="minivic-toggle"]').click({timeout:8000}).catch(e=>{out.dockClickError=String(e).slice(0,160);});
  await p.waitForTimeout(1500);
  out.pastHero.panelOpened = await p.evaluate(()=>{const q=document.querySelector('[data-testid="minivic-panel"]');if(!q)return false;const s=getComputedStyle(q);const r=q.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.01&&r.width>2&&r.height>2;});
  await p.screenshot({path:DIR+'/f1-390-dock-open.png'});
}
await ctx.close(); await b.close();
writeFileSync(DIR+'/11-f1-390.json',JSON.stringify(out,null,2));
console.log(JSON.stringify(out,null,1));
