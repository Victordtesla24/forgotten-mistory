// rev-w3-9 — (a) corrected contrast instrument (own background counts), (b) corrected TC-FOLD-04,
// (c) N-3 persistent-profile second load, (d) TC-IF-10 real click, (e) regressions vs 20a17dfb,
// (f) the remaining five scene mounts.
import { chromium } from 'playwright';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DIR = '/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/83590944';
const BASE = 'https://forgotten-mistory.web.app';
const out = { ts: new Date().toISOString() };
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'];

async function settle(p) {
  const pre = p.locator('.preloader');
  if (await pre.isVisible().catch(() => false)) {
    const s = p.locator('button.preloader-skip');
    if (await s.isVisible().catch(() => false)) await s.click({ timeout: 4000 }).catch(() => {});
    await pre.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  }
  await p.locator('#hero h1').waitFor({ state: 'visible', timeout: 25000 });
  await p.evaluate(() => (document.fonts ? document.fonts.ready : null)).catch(() => {});
  await p.waitForTimeout(2200);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(350);
}

// ---- corrected in-page probe ----
const FIX = /* js */ `(() => {
  const parse=(c)=>{if(!c||c==='transparent')return {r:0,g:0,b:0,a:0};const m=c.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;const p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};};
  const over=(f,b)=>({r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a),a:1});
  const lum=(c)=>{const f=(v)=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);};
  const ratio=(a,b)=>{const l1=lum(a),l2=lum(b);const hi=Math.max(l1,l2),lo=Math.min(l1,l2);return (hi+0.05)/(lo+0.05);};
  // the ground a node's OWN text is painted on: start at the node itself.
  const effBg=(el)=>{const st=[];for(let e=el;e;e=e.parentElement){const c=parse(getComputedStyle(e).backgroundColor);if(c&&c.a>0)st.push(c);if(c&&c.a>=0.999)break;}
    let acc={r:0,g:0,b:0,a:1};for(let i=st.length-1;i>=0;i--)acc=over(st[i],acc);return acc;};
  const vis=(el)=>{const s=getComputedStyle(el);const r=el.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>0.01&&r.width>0&&r.height>0;};
  const desc=(el)=>el?(el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.dataset.testid?'['+el.dataset.testid+']':'')+(el.className&&el.className.toString?'.'+el.className.toString().trim().split(/\\s+/)[0]:'')):null;
  const R=(el)=>{const r=el.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom)};};
  const VH=window.innerHeight;
  const res={innerHeight:VH};

  // corrected TC-IF-04
  const scope=[document.querySelector('#hero'),document.querySelector('#about')].filter(Boolean);
  const nodes=[];
  for(const s of scope){for(const el of [...s.querySelectorAll('*')]){
    const own=[...el.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim().length>0).map(n=>n.textContent.trim()).join(' ');
    if(!own||!vis(el))continue;
    const cs=getComputedStyle(el);const fg0=parse(cs.color);if(!fg0)continue;
    const bg=effBg(el);const fg=fg0.a<1?over(fg0,bg):fg0;
    nodes.push({text:own.slice(0,44),sel:desc(el),color:cs.color,bg:'rgb('+[bg.r,bg.g,bg.b].map(Math.round).join(' ')+')',fontPx:parseFloat(cs.fontSize),weight:cs.fontWeight,ratio:+ratio(fg,bg).toFixed(2)});
  }}
  res.if04={count:nodes.length,min:Math.min(...nodes.map(n=>n.ratio)),failures:nodes.filter(n=>n.ratio<4.5),tightest:nodes.sort((a,b)=>a.ratio-b.ratio).slice(0,6)};

  // corrected TC-FOLD-04: the declared hero-actions group
  const grp=document.querySelector('#hero [data-testid="hero-actions"]');
  const ledger=document.querySelector('[data-testid="hero-ledger"], #hero [class*="ledger"], #hero [class*="Ledger"]');
  const inFold=(el)=>{const r=el.getBoundingClientRect();return r.top<VH&&r.bottom>0&&r.width>0&&r.height>0;};
  const groups=new Map();
  for(const el of [...document.querySelectorAll('#hero a[href], #hero button')].filter(inFold)){
    const par=el.parentElement;const key=(par&&par.dataset&&par.dataset.testid)||(par&&par.className&&par.className.toString())||'ROOT';
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push((el.innerText||el.getAttribute('aria-label')||'').trim().slice(0,30));
  }
  res.fold04={groupCount:groups.size,groups:Object.fromEntries([...groups.entries()].map(([k,v])=>[String(k).slice(0,40),v])),
    actionGroupRect:grp?R(grp):null,actionGroupBottom:grp?Math.round(grp.getBoundingClientRect().bottom):null,
    ctaLimit:VH-40,ctaPass:grp?(grp.getBoundingClientRect().bottom<=VH-40):null,
    ledgerTop:ledger?Math.round(ledger.getBoundingClientRect().top):null,ledgerLimit:VH+40,
    ledgerPass:ledger?(ledger.getBoundingClientRect().top>=VH+40):null};

  // hidden text in the first fold: any visible text node under 4.5 anywhere in view
  res.hiddenTextInFold=res.if04.failures.filter(f=>true).slice(0,10);
  return res;
})()`;

const b = await chromium.launch({ channel: 'chrome', args: ARGS });

for (const vp of [{ l: '1440x900', w: 1440, h: 900 }, { l: '1280x800', w: 1280, h: 800 }, { l: '834x1194', w: 834, h: 1194 }, { l: '390x844', w: 390, h: 844 }]) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: vp.w < 500 });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(p);
  out['fix_' + vp.l] = await p.evaluate(FIX);
  await ctx.close();
  console.log('[fix] ' + vp.l + ' minContrast=' + out['fix_' + vp.l].if04.min + ' fold04cta=' + out['fix_' + vp.l].fold04.actionGroupBottom + '/' + out['fix_' + vp.l].fold04.ctaLimit);
}

// ---- the remaining five scene mounts (Experience / Skills / Vitrine / Listen) ----
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.7) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 300)); } });
  await p.waitForTimeout(3000);
  out.remainingScenes = await p.evaluate(() => {
    const bySection = {};
    for (const s of document.querySelectorAll('section[id]')) {
      bySection[s.id] = {
        canvases: s.querySelectorAll('canvas').length,
        scenes: [...s.querySelectorAll('[data-scene]')].map(e => e.getAttribute('data-scene')),
        planes: [...s.querySelectorAll('[data-plane]')].map(e => e.getAttribute('data-plane')),
      };
    }
    return bySection;
  });
  out.remainingScenes.pageErrors = errs;
  await ctx.close();
  console.log('[scenes] ' + JSON.stringify(out.remainingScenes));
}

// ---- regressions @390: F-1 tap, OCCLUDE-02, TC-IF-10 click, rev8 F-2 (dock past the hero) ----
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const p = await ctx.newPage();
  const pdfReq = [], downloads = [], navs = [];
  p.on('request', (r) => { if (/Vik_Resume|\.pdf/i.test(r.url())) pdfReq.push(r.url()); });
  p.on('download', (d) => downloads.push(d.url()));
  p.on('framenavigated', (f) => { if (f === p.mainFrame()) navs.push(f.url()); });
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(p);

  const launcher = await p.evaluate(() => {
    const eff = (el) => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || '1'); return o; };
    const t = document.querySelector('[data-testid="minivic-toggle"]');
    if (!t) return { found: false };
    const r = t.getBoundingClientRect();
    const h = document.elementFromPoint(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2));
    return { found: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, inFold: r.top < window.innerHeight && r.bottom > 0, computedOpacity: getComputedStyle(t).opacity, effectiveOpacity: +eff(t).toFixed(3), pointerEvents: getComputedStyle(t).pointerEvents, label: (t.innerText || t.getAttribute('aria-label') || '').trim().slice(0, 40), hitIsToggle: !!(h && (h === t || t.contains(h) || (h.closest && h.closest('[data-testid="minivic-toggle"]') === t))) };
  });
  out.if10_390 = launcher;
  // TC-IF-10: a real click in the first fold must open the panel
  if (launcher.found && launcher.inFold) {
    await p.locator('[data-testid="minivic-toggle"]').click({ timeout: 8000 }).catch((e) => { out.if10_clickError = String(e).slice(0, 160); });
    await p.waitForTimeout(1500);
    out.if10_390.panelOpened = await p.evaluate(() => { const q = document.querySelector('[data-testid="minivic-panel"]'); if (!q) return false; const s = getComputedStyle(q); const r = q.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.01 && r.width > 2 && r.height > 2; });
    await p.screenshot({ path: `${DIR}/if10-390-panel.png` });
    await p.keyboard.press('Escape').catch(() => {});
    await p.waitForTimeout(900);
    out.if10_390.panelClosed = await p.evaluate(() => { const q = document.querySelector('[data-testid="minivic-panel"]'); if (!q) return true; const s = getComputedStyle(q); const r = q.getBoundingClientRect(); return !(s.display !== 'none' && s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.01 && r.width > 2 && r.height > 2); });
  }

  // F-1: a real tap on Download CV must reach the CV, not the dock
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(600);
  const dl = p.locator('#hero a').filter({ hasText: /Download CV/i }).first();
  const before = navs.length;
  await dl.tap({ timeout: 8000 }).catch((e) => { out.f1TapError = String(e).slice(0, 200); });
  await p.waitForTimeout(2500);
  out.f1_390 = { pdfRequests: pdfReq, downloads, navsAfter: navs.slice(before), currentUrl: p.url(), cvReached: pdfReq.length > 0 || downloads.length > 0 || /\.pdf/i.test(p.url()) };
  await p.screenshot({ path: `${DIR}/f1-390-after-tap.png` });

  // rev8 F-2: the dock past the hero — invisible but clickable?
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p.evaluate(() => { const h = document.querySelector('#hero'); window.scrollTo(0, (h ? h.getBoundingClientRect().height : 900) + 200); });
  await p.waitForTimeout(1800);
  out.f2_pastHero_390 = await p.evaluate(() => {
    const eff = (el) => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || '1'); return o; };
    const t = document.querySelector('[data-testid="minivic-toggle"]');
    if (!t) return { found: false };
    const r = t.getBoundingClientRect();
    const h = document.elementFromPoint(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2));
    return { found: true, scrollY: Math.round(window.scrollY), computedOpacity: getComputedStyle(t).opacity, effectiveOpacity: +eff(t).toFixed(3), rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, pointerEvents: getComputedStyle(t).pointerEvents, hitIsToggle: !!(h && (h === t || t.contains(h) || (h.closest && h.closest('[data-testid="minivic-toggle"]') === t))), hitDesc: h ? (h.tagName + ' ' + (h.closest('[data-testid]')?.getAttribute('data-testid') || '')) : null };
  });
  await p.screenshot({ path: `${DIR}/f2-390-past-hero.png` });
  await ctx.close();
  console.log('[regress] if10=' + JSON.stringify(out.if10_390) + ' f1=' + JSON.stringify(out.f1_390.cvReached) + ' f2=' + JSON.stringify(out.f2_pastHero_390));
}

// ---- MiniVic pill at 1440 past the hero (rev8 F-2 was measured at 1440/1366 too) ----
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p.evaluate(() => { const h = document.querySelector('#hero'); window.scrollTo(0, (h ? h.getBoundingClientRect().height : 900) + 200); });
  await p.waitForTimeout(1600);
  out.f2_pastHero_1440 = await p.evaluate(() => {
    const eff = (el) => { let o = 1; for (let e = el; e && e !== document.documentElement; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity || '1'); return o; };
    const t = document.querySelector('[data-testid="minivic-toggle"]');
    if (!t) return { found: false };
    const r = t.getBoundingClientRect();
    const h = document.elementFromPoint(Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2));
    return { found: true, computedOpacity: getComputedStyle(t).opacity, effectiveOpacity: +eff(t).toFixed(3), rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, hitIsToggle: !!(h && (h === t || t.contains(h) || (h.closest && h.closest('[data-testid="minivic-toggle"]') === t))) };
  });
  await ctx.close();
  console.log('[f2-1440] ' + JSON.stringify(out.f2_pastHero_1440));
}

await b.close();

// ---- N-3: persistent profile — the returning visitor gets 83590944, not a cached shell ----
{
  const ud = mkdtempSync(join(tmpdir(), 'rev9-prof-'));
  const ctx = await chromium.launchPersistentContext(ud, { channel: 'chrome', args: ARGS, viewport: { width: 1440, height: 900 } });
  const p = ctx.pages()[0] || await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await settle(p);
  const first = {
    buildCommit: await p.evaluate(() => document.querySelector('meta[name="build-commit"]')?.content || null),
    swControlled: await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)),
    swScripts: await p.evaluate(async () => (navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).map(r => (r.active && r.active.scriptURL) || (r.installing && r.installing.scriptURL) || '?') : [])),
    cacheKeys: await p.evaluate(async () => (window.caches ? await caches.keys() : [])),
  };
  await p.waitForTimeout(2500);
  // second visit in the same profile — the returning visitor
  await p.goto('about:blank');
  await p.waitForTimeout(500);
  const t0 = Date.now();
  const resp = await p.goto(BASE + '/', { waitUntil: 'load' });
  await settle(p);
  const second = {
    httpStatus: resp ? resp.status() : null,
    fromServiceWorker: resp ? resp.fromServiceWorker() : null,
    buildCommit: await p.evaluate(() => document.querySelector('meta[name="build-commit"]')?.content || null),
    swControlled: await p.evaluate(() => !!(navigator.serviceWorker && navigator.serviceWorker.controller)),
    cacheKeys: await p.evaluate(async () => (window.caches ? await caches.keys() : [])),
    heroCanvases: await p.evaluate(() => document.querySelectorAll('#hero canvas').length),
    heroPlanes: await p.evaluate(() => document.querySelectorAll('#hero [data-plane]').length),
    aboutCompass: await p.evaluate(() => document.querySelectorAll('#about [class*="ompass"], #about canvas').length),
    loadMs: Date.now() - t0,
  };
  await p.screenshot({ path: `${DIR}/sw-second-load-1440.png` });
  out.swSecondLoad = { first, second, pass: second.buildCommit === '83590944' && second.heroCanvases === 0 && second.heroPlanes === 0 && second.aboutCompass === 0 };
  await ctx.close();
  console.log('[sw] ' + JSON.stringify(out.swSecondLoad));
}

writeFileSync(`${DIR}/07-fix-sw-regress.json`, JSON.stringify(out, null, 1));
console.log('WROTE 07-fix-sw-regress.json');
