/**
 * rev-hero-s4-w2 — independent hero measurement on live fda84067.
 * SPD/lit come from scripts/validate/hero_plane_dominance.mjs exports ONLY
 * (collectInkRects, decodeLuma, planeDominance). Everything else is measured here.
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import {
  collectInkRects, decodeLuma, planeDominance, relativeLuminance,
  GROUND_SELECTOR, GROUND_FALLBACK_SELECTOR, PLATE_ALPHA_MIN, DILATE_PX,
} from '/root/forgotten-mistory/scripts/validate/hero_plane_dominance.mjs';

const BASE = 'https://forgotten-mistory.web.app';
const OUT = '/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/fda84067';
const VPS = [ {w:1440,h:900}, {w:1280,h:800}, {w:834,h:1194}, {w:390,h:844} ];
const PATHS = [ {id:'gl', url:'/?gl=force', rm:false}, {id:'still', url:'/', rm:true} ];
const GL_ARGS = ['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'];

const px = (f,x,y)=>{const i=(y*f.width+x)*4;return [f.data[i],f.data[i+1],f.data[i+2]];};
function lumaField(buf){ const f = decodeLuma(buf); return f; }

async function boot(page, route){
  await page.goto(new URL(route.url, BASE).toString(), { waitUntil:'domcontentloaded' });
  const pre = page.locator('.preloader');
  if (await pre.isVisible().catch(()=>false)) {
    const skip = page.locator('button.preloader-skip');
    if (await skip.isVisible().catch(()=>false)) await skip.click({timeout:5000}).catch(()=>{});
    await pre.waitFor({state:'hidden',timeout:20000}).catch(()=>{});
  }
  await page.locator('#hero h1').waitFor({state:'visible',timeout:25000});
  await page.waitForFunction(()=>document.body.classList.contains('page-ready'),null,{timeout:20000}).catch(()=>{});
  if (route.rm) await page.waitForTimeout(1800);
  else { await page.locator('[data-scene="hero-atmosphere"] canvas').waitFor({state:'attached',timeout:35000}).catch(()=>{});
         await page.waitForTimeout(3200); }
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.waitForTimeout(150);
}

const domProbe = () => {
  const H = innerHeight, W = innerWidth;
  const vis = (el)=>{const s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity||'1')>0.01;};
  const inFold = (r)=> r.width>0 && r.height>0 && r.bottom>0 && r.top<H && r.right>0 && r.left<W;
  // text leaves anywhere in the viewport, with colour, using Range rects per line
  const textRects=[];
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  let n; while((n=walker.nextNode())){
    if(!n.nodeValue||!n.nodeValue.trim()) continue;
    const el=n.parentElement; if(!el||!vis(el)) continue;
    let hidden=false; for(let a=el;a;a=a.parentElement){ if(!vis(a)){hidden=true;break;} if(a.getAttribute&&a.getAttribute('aria-hidden')==='true'){/*still painted*/} }
    if(hidden) continue;
    const rg=document.createRange(); rg.selectNodeContents(n);
    for(const r of rg.getClientRects()){
      if(!inFold(r)) continue;
      const c=getComputedStyle(el).color;
      textRects.push({x:r.x,y:r.y,w:r.width,h:r.height,color:c,text:n.nodeValue.trim().slice(0,40),
        sel:(el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.className&&el.className.baseVal===undefined?'.'+String(el.className).trim().split(/\s+/).join('.'):'')).slice(0,90),
        inHero: !!el.closest('#hero'), inPlane: !!el.closest('[data-plane="hero"]'), inNav: !!el.closest('nav,header'), inDock: !!el.closest('[class*="miniVic"],[class*="MiniVic"],[data-testid*="mini"]')});
    }
  }
  const rr=(el)=>{ if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height,top:r.top,bottom:r.bottom,left:r.left,right:r.right}; };
  const plane=document.querySelector('[data-plane="hero"]');
  const fig=plane?plane.querySelector('img'):null;
  const h1=document.querySelector('#hero h1');
  const brand=document.querySelector('nav a, header a, [class*="brand"]');
  const h1cs=h1?getComputedStyle(h1):null;
  const h1lines=(()=>{ if(!h1) return []; const rg=document.createRange(); rg.selectNodeContents(h1);
    return [...rg.getClientRects()].map(r=>({x:r.x,y:r.y,w:r.width,h:r.height})); })();
  const actions=document.querySelector('[data-testid="hero-actions"]');
  const ctas=actions?[...actions.querySelectorAll('a,button')].map(e=>({t:e.innerText.trim().slice(0,30),...rr(e)})):[];
  const pressSel='a,button,[role=button],input,select,textarea';
  const allPress=[...document.querySelectorAll(pressSel)].filter(e=>vis(e)&&inFold(e.getBoundingClientRect()));
  const heroPress=allPress.filter(e=>e.closest('#hero'));
  const otherHeroPress=heroPress.filter(e=>!e.closest('[data-testid="hero-actions"]')).map(e=>({t:e.innerText.trim().slice(0,30),tag:e.tagName,cls:String(e.className).slice(0,50),...rr(e)}));
  const planePress=plane?[...plane.querySelectorAll(pressSel)].length:-1;
  const planeTextLeaves=textRects.filter(t=>t.inPlane).length;
  const proof=document.querySelector('[data-testid="hero-proof"]');
  // hero text-leaf BLOCKS inside #hero fold: group by nearest block ancestor within #hero
  const heroBlocks=new Set();
  for(const t of textRects){ if(!t.inHero||t.inPlane) continue; heroBlocks.add(t.sel.split(' ')[0]); }
  return {
    W,H, textRects,
    plane: rr(plane), planeArea: plane? (rr(plane).w*rr(plane).h)/(W*H):null, planeTextLeaves, planePress,
    figure: fig? {...rr(fig), nw:fig.naturalWidth, nh:fig.naturalHeight, alt:fig.alt, src:fig.currentSrc||fig.src}:null,
    h1: h1? {...rr(h1), fontSize:parseFloat(h1cs.fontSize), color:h1cs.color, lineHeight:h1cs.lineHeight,
             bg:h1cs.backgroundColor, boxShadow:h1cs.boxShadow, text:h1.innerText.trim(), lines:h1lines}:null,
    brand: brand? {...rr(brand), fontSize:parseFloat(getComputedStyle(brand).fontSize), t:brand.innerText.trim().slice(0,20)}:null,
    ctas, otherHeroPress, heroBlocks:[...heroBlocks],
    proofTop: proof? rr(proof).top : null,
    canvasesHero: document.querySelectorAll('#hero canvas').length,
    canvasesPlane: plane? plane.querySelectorAll('canvas').length : -1,
    videos: [...document.querySelectorAll('video')].map(v=>({src:v.currentSrc||v.src,paused:v.paused,autoplay:v.autoplay,preload:v.preload})),
  };
};

async function focusOrder(page){
  const seq=[];
  await page.evaluate(()=>{ document.activeElement && document.activeElement.blur(); window.scrollTo(0,0); });
  for(let i=0;i<6;i++){
    await page.keyboard.press('Tab');
    seq.push(await page.evaluate(()=>{ const e=document.activeElement; if(!e) return null;
      const r=e.getBoundingClientRect();
      return {tag:e.tagName, label:((e.innerText||e.getAttribute('aria-label')||e.getAttribute('title')||'').trim()).slice(0,36),
        cls:String(e.className||'').slice(0,40), w:Math.round(r.width), h:Math.round(r.height), top:Math.round(r.top)}; }));
  }
  await page.evaluate(()=>{ document.activeElement && document.activeElement.blur(); window.scrollTo(0,0); });
  return seq;
}

function chromaMax(buf){
  const f=decodeLuma(buf); // f has raw? decodeLuma returns luminance field; need raw pixels
  return null;
}

async function run(){
  const browser=await chromium.launch({channel:'chrome',args:GL_ARGS});
  const results=[];
  for(const vp of VPS){
    for(const route of PATHS){
      const ctx=await browser.newContext({viewport:{width:vp.w,height:vp.h},deviceScaleFactor:1,
        reducedMotion: route.rm?'reduce':'no-preference'});
      const page=await ctx.newPage();
      const errs=[],cons=[],reqs=[];
      page.on('pageerror',e=>errs.push(String(e.message).slice(0,200)));
      page.on('console',m=>{ if(m.type()==='error') cons.push(m.text().slice(0,200)); });
      page.on('request',r=>reqs.push(r.url()));
      const tag=`${vp.w}x${vp.h}-${route.id}`;
      const rec={viewport:vp,path:route.id,tag};
      try{
        await boot(page,route);
        const dom=await page.evaluate(domProbe);
        rec.dom={...dom, textRects:undefined};
        rec.textRectCount=dom.textRects.length;
        // ---- SPD (instrument exports only) ----
        const inkDom=await page.evaluate(collectInkRects,{alphaMin:PLATE_ALPHA_MIN,groundSelector:GROUND_SELECTOR,groundFallback:GROUND_FALLBACK_SELECTOR});
        const shipped=await page.screenshot({type:'png'});
        writeFileSync(`${OUT}/fold-${tag}.png`,shipped);
        const field=decodeLuma(shipped);
        const d=planeDominance(field,inkDom.rects,{dilate:DILATE_PX});
        rec.spd=d.spd; rec.litDensity=d.litDensity; rec.ground=d.ground; rec.inkShare=d.inkShare;
        rec.groundChain=inkDom.groundChain; rec.inkRects=inkDom.rects.length;
        // ---- raw pixels for chroma + annulus ----
        const raw=await page.screenshot({type:'png'});
        const { PNG }=await import('pngjs');
        const png=PNG.sync.read(raw);
        let maxChroma=0, goldish=0;
        for(let i=0;i<png.data.length;i+=4){
          const r=png.data[i],g=png.data[i+1],b=png.data[i+2];
          const c=Math.max(r,g,b)-Math.min(r,g,b); if(c>maxChroma)maxChroma=c;
          if(c>=12 && r>g && g>b && r>90) goldish++;
        }
        rec.maxChroma=maxChroma; rec.goldPixels=goldish;
        // SET-04 annulus around figure
        if(dom.figure){
          const F=dom.figure, G=d.ground;
          const inRect=(x,y,r,pad)=> x>=r.x-pad&&x<=r.x+r.w+pad&&y>=r.y-pad&&y<=r.y+r.h+pad;
          let annS=0,annN=0,foldS=0,foldN=0;
          for(let y=0;y<field.height;y++)for(let x=0;x<field.width;x++){
            const L=field.values[y*field.width+x]; const m=Math.max(0,L-G);
            foldS+=m; foldN++;
            if(inRect(x,y,F,24)&&!inRect(x,y,F,8)){ annS+=m; annN++; }
          }
          rec.set04={annulusMean:annS/Math.max(1,annN),foldMean:foldS/Math.max(1,foldN),ratio:(annS/Math.max(1,annN))/((foldS/Math.max(1,foldN))||1)};
        }
        // ---- A11Y-01 P95 luminance under each fold text rect ----
        const parseRGB=(s)=>{const m=s.match(/rgba?\(([^)]+)\)/); if(!m) return [255,255,255]; const p=m[1].split(',').map(Number); return [p[0],p[1],p[2]];};
        const cont=(l1,l2)=>{const a=Math.max(l1,l2),b=Math.min(l1,l2);return (a+0.05)/(b+0.05);};
        const a11y=[];
        for(const t of dom.textRects){
          const x0=Math.max(0,Math.round(t.x)),y0=Math.max(0,Math.round(t.y));
          const x1=Math.min(field.width-1,Math.round(t.x+t.w)),y1=Math.min(field.height-1,Math.round(t.y+t.h));
          if(x1<=x0||y1<=y0) continue;
          const vals=[]; for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)vals.push(field.values[y*field.width+x]);
          vals.sort((a,b)=>a-b); const p95=vals[Math.floor(0.95*(vals.length-1))];
          const [r,g,b]=parseRGB(t.color); const Lg=relativeLuminance(r,g,b);
          a11y.push({sel:t.sel,text:t.text,inHero:t.inHero,p95,ratio:cont(Lg,p95)});
        }
        a11y.sort((a,b)=>a.ratio-b.ratio);
        rec.a11yWorst=a11y.slice(0,6); rec.a11yFails=a11y.filter(a=>a.ratio<4.5).length; rec.a11yCount=a11y.length;
        // ---- H1 ink / descender probe ----
        if(dom.h1){
          await page.addStyleTag({content:`#hero h1{color:transparent !important;text-shadow:none !important;}`});
          await page.waitForTimeout(320);
          const bBuf=await page.screenshot({type:'png'});
          const B=PNG.sync.read(bBuf);
          await page.addStyleTag({content:`#hero h1{color:#ff0000 !important;text-shadow:none !important;}`});
          await page.waitForTimeout(320);
          const cBuf=await page.screenshot({type:'png'});
          const C=PNG.sync.read(cBuf);
          const [gr,gg,gb]=parseRGB(dom.h1.color); const Lglyph=relativeLuminance(gr,gg,gb);
          const H1=dom.h1;
          let core=0, failPx=0, belowPlate=0, belowPlateFail=0, minC=99, maxOff=null;
          const failBox={x0:1e9,y0:1e9,x1:-1,y1:-1};
          for(let y=0;y<B.height;y++)for(let x=0;x<B.width;x++){
            const i=(y*B.width+x)*4;
            const bg=B.data[i+1], cg=C.data[i+1];
            const alpha=1-((cg+0.5)/(bg+0.5));
            if(alpha<0.5) continue;
            core++;
            const Lb=relativeLuminance(B.data[i],B.data[i+1],B.data[i+2]);
            const ratio=cont(Lglyph,Lb);
            const isBelow = y>=Math.round(H1.bottom);
            if(isBelow) belowPlate++;
            if(ratio<4.5){ failPx++; if(isBelow) belowPlateFail++; if(ratio<minC)minC=ratio;
              failBox.x0=Math.min(failBox.x0,x);failBox.y0=Math.min(failBox.y0,y);
              failBox.x1=Math.max(failBox.x1,x);failBox.y1=Math.max(failBox.y1,y); }
          }
          rec.h1ink={coreInkPx:core, inkOffPlatePx:failPx, descenderInkBelowBorderBoxPx:belowPlate,
                     descenderInkBelowBorderBoxFailingPx:belowPlateFail,
                     worstContrast: failPx?minC:null, failBox: failPx?failBox:null,
                     glyphColor:dom.h1.color, h1Bottom:H1.bottom, boxShadow:dom.h1.boxShadow, bg:dom.h1.bg};
          writeFileSync(`${OUT}/h1-${tag}-ground.png`,bBuf);
        }
        rec.focus=await focusOrder(page);
        rec.mp4Requests=reqs.filter(u=>/\.mp4($|\?)/.test(u));
        rec.pageerrors=errs; rec.consoleErrors=cons;
      }catch(e){ rec.error=String(e.message).slice(0,300); rec.pageerrors=errs; }
      results.push(rec);
      await ctx.close();
      process.stdout.write(`${tag}: spd=${rec.spd?.toFixed(4)} lit=${rec.litDensity?.toFixed(4)} off-plate=${rec.h1ink?.inkOffPlatePx} err=${rec.error||''}\n`);
    }
  }
  await browser.close();
  writeFileSync(`${OUT}/01-hero.json`,JSON.stringify({sha:'fda84067',base:BASE,at:new Date().toISOString(),results},null,2));
}
run().catch(e=>{console.error(e);process.exit(1);});
