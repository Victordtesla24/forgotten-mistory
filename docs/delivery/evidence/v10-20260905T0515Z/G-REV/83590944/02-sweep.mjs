// rev-w3-9 — independent instruments for TC-IF-01..10 + TC-FOLD-04 on the LIVE url.
// Nothing here reuses the repo spec; every threshold is restated in this file.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';

const DIR = '/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/83590944';
const BASE = 'https://forgotten-mistory.web.app';
const GROUND_LUMA_MAX = 0.03;
const CONTRAST_MIN = 4.5;
const VPS = [
  { label: '1440x900', width: 1440, height: 900 },
  { label: '1280x800', width: 1280, height: 800 },
  { label: '834x1194', width: 834, height: 1194 },
  { label: '390x844', width: 390, height: 844 },
];

const b = await chromium.launch({
  channel: 'chrome',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});

const out = { base: BASE, ts: new Date().toISOString(), viewports: {} };

// ---- the in-page probe. Restated thresholds, no repo import. ----
const PROBE = /* js */ `(() => {
  const px = (v) => parseFloat(v) || 0;
  const parse = (c) => {
    if (!c) return null;
    if (c === 'transparent') return { r:0,g:0,b:0,a:0 };
    const m = c.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r:p[0], g:p[1], b:p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (fg, bg) => ({
    r: fg.r*fg.a + bg.r*(1-fg.a),
    g: fg.g*fg.a + bg.g*(1-fg.a),
    b: fg.b*fg.a + bg.b*(1-fg.a),
    a: 1,
  });
  const lum = (c) => {
    const f = (v) => { v/=255; return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); };
    return 0.2126*f(c.r) + 0.7152*f(c.g) + 0.0722*f(c.b);
  };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); const hi = Math.max(l1,l2), lo = Math.min(l1,l2); return (hi+0.05)/(lo+0.05); };
  // effective background: composite every non-transparent ancestor background down to the page ground
  const effBg = (el) => {
    const stack = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c.a > 0) stack.push(c);
      if (c && c.a >= 0.999) break;
    }
    let acc = { r:0, g:0, b:0, a:1 };            // fall through to black if nothing opaque
    for (let i = stack.length - 1; i >= 0; i--) acc = over(stack[i], acc);
    return acc;
  };
  const R = (el) => { const r = el.getBoundingClientRect(); return { x:Math.round(r.x), y:Math.round(r.y), w:Math.round(r.width), h:Math.round(r.height), top:Math.round(r.top), bottom:Math.round(r.bottom) }; };
  const vis = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display!=='none' && s.visibility!=='hidden' && parseFloat(s.opacity)>0.01 && r.width>0 && r.height>0; };
  const desc = (el) => el ? (el.tagName.toLowerCase() + (el.id?'#'+el.id:'') + (el.dataset.testid?'['+el.dataset.testid+']':'') + (el.className && el.className.toString ? '.'+el.className.toString().trim().split(/\\s+/).slice(0,2).join('.') : '')) : null;

  const hero = document.querySelector('#hero');
  const about = document.querySelector('#about');
  const VH = window.innerHeight, VW = window.innerWidth;
  const res = { innerHeight: VH, innerWidth: VW, dpr: window.devicePixelRatio };

  // ---- TC-IF-01: no canvas / scene slot / plane inside #hero or #about ----
  const scope = [hero, about].filter(Boolean);
  res.if01 = {
    canvases: scope.flatMap(s => [...s.querySelectorAll('canvas')].map(desc)),
    scenes:   scope.flatMap(s => [...s.querySelectorAll('[data-scene]')].map(e => e.getAttribute('data-scene'))),
    planes:   scope.flatMap(s => [...s.querySelectorAll('[data-plane]')].map(e => e.getAttribute('data-plane'))),
    heroIsScene:  hero ? hero.hasAttribute('data-scene') : null,
    heroIsPlane:  hero ? hero.hasAttribute('data-plane') : null,
    aboutIsScene: about ? about.hasAttribute('data-scene') : null,
    aboutIsPlane: about ? about.hasAttribute('data-plane') : null,
  };

  // ---- TC-IF-02: the five fold elements + photograph, no filter, no plate ----
  const h1 = hero && hero.querySelector('h1');
  const roleEl = hero && [...hero.querySelectorAll('p,span,div,h2')].find(e => /Data (&|and) AI|Engineer|Delivery|Program/i.test((e.innerText||'').trim()) && (e.innerText||'').trim().length < 160 && e.children.length <= 2);
  const img = hero && hero.querySelector('img');
  const acts = hero ? [...hero.querySelectorAll('a[href], button')].filter(a => /see the evidence|download cv|book|email|call/i.test((a.innerText||''))) : [];
  const allActs = hero ? [...hero.querySelectorAll('a[href], button')] : [];
  const inFold = (el) => { const r = el.getBoundingClientRect(); return r.top < VH && r.bottom > 0 && r.width > 0 && r.height > 0; };
  const wholly = (el) => { const r = el.getBoundingClientRect(); return r.top >= -1 && r.bottom <= VH + 1 && r.width > 0 && r.height > 0; };
  // "statement" = the longest sentence-bearing leaf in the hero above the fold
  const textLeaves = hero ? [...hero.querySelectorAll('*')].filter(e => e.children.length === 0 && (e.textContent||'').trim().length > 0 && vis(e)) : [];
  const statement = textLeaves.filter(e => (e.textContent||'').trim().length > 40).sort((a,b)=>(b.textContent.trim().length)-(a.textContent.trim().length))[0];
  res.if02 = {
    h1: h1 ? { text:(h1.innerText||'').trim().slice(0,60), rect:R(h1), inFold:inFold(h1), wholly:wholly(h1) } : null,
    role: roleEl ? { text:(roleEl.innerText||'').trim().slice(0,90), rect:R(roleEl), inFold:inFold(roleEl), wholly:wholly(roleEl) } : null,
    statement: statement ? { text:(statement.textContent||'').trim().slice(0,110), rect:R(statement), inFold:inFold(statement), wholly:wholly(statement) } : null,
    actions: allActs.filter(inFold).map(a => ({ label:(a.innerText||a.getAttribute('aria-label')||'').trim().slice(0,40), tag:a.tagName, rect:R(a), wholly:wholly(a) })),
    namedActions: acts.map(a => ({ label:(a.innerText||'').trim().slice(0,40), rect:R(a), inFold:inFold(a), wholly:wholly(a) })),
    photograph: img ? { src:(img.currentSrc||img.src||'').split('/').pop().slice(0,60), rect:R(img), inFold:inFold(img), wholly:wholly(img),
      filter:getComputedStyle(img).filter, mask:getComputedStyle(img).maskImage, webkitMask:getComputedStyle(img).webkitMaskImage,
      mixBlend:getComputedStyle(img).mixBlendMode, opacity:getComputedStyle(img).opacity } : null,
  };
  // plates: any ancestor-or-self of a hero copy run with a non-transparent background, backdrop-filter, or a box-shadow spread
  const copyRuns = [h1, roleEl, statement, ...acts].filter(Boolean);
  res.if02.plates = [];
  for (const el of copyRuns) {
    for (let e = el; e && e !== hero.parentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      const bg = parse(s.backgroundColor);
      const bf = s.backdropFilter && s.backdropFilter !== 'none' ? s.backdropFilter : null;
      const sh = s.boxShadow && s.boxShadow !== 'none' ? s.boxShadow : null;
      if ((bg && bg.a > 0.02) || bf || sh) {
        res.if02.plates.push({ on: desc(el).slice(0,50), node: desc(e), bg: s.backgroundColor, backdropFilter: bf, boxShadow: sh ? sh.slice(0,90) : null });
      }
      if (e === hero) break;
    }
  }

  // ---- TC-IF-03: hero ground <= 0.03 at nine points (computed ground, no glyph) ----
  const hr = hero.getBoundingClientRect();
  const gy = [hr.top + hr.height*0.12, hr.top + hr.height*0.5, hr.top + hr.height*0.88];
  const gx = [hr.left + hr.width*0.06, hr.left + hr.width*0.5, hr.left + hr.width*0.94];
  res.if03 = { heroRect: R(hero), points: [] };
  for (const y of gy) for (const x of gx) {
    const X = Math.max(1, Math.min(VW-2, Math.round(x))), Y = Math.max(1, Math.min(VH-2, Math.round(y)));
    const el = document.elementFromPoint(X, Y);
    const bg = el ? effBg(el) : { r:0,g:0,b:0,a:1 };
    res.if03.points.push({ x:X, y:Y, el: desc(el), bg: [Math.round(bg.r),Math.round(bg.g),Math.round(bg.b)], luma: +lum(bg).toFixed(5),
      isTextLeaf: !!(el && el.children.length===0 && (el.textContent||'').trim().length>0), isImg: !!(el && el.tagName==='IMG') });
  }
  res.if03.max = Math.max(...res.if03.points.map(p=>p.luma));
  res.if03.threshold = ${GROUND_LUMA_MAX};

  // ---- TC-IF-04: every visible text node in #hero / #about clears 4.5:1 ----
  res.if04 = { nodes: [], min: 99 };
  for (const s of scope) {
    for (const el of [...s.querySelectorAll('*')]) {
      const own = [...el.childNodes].filter(n => n.nodeType===3 && n.textContent.trim().length>0).map(n=>n.textContent.trim()).join(' ');
      if (!own) continue;
      if (!vis(el)) continue;
      const cs = getComputedStyle(el);
      const fg0 = parse(cs.color); if (!fg0) continue;
      const bg = effBg(el.parentElement || el);
      const fg = fg0.a < 1 ? over(fg0, bg) : fg0;
      const r = +ratio(fg, bg).toFixed(2);
      const rect = el.getBoundingClientRect();
      const row = { text: own.slice(0,48), sel: desc(el), color: cs.color, bg: 'rgb('+[bg.r,bg.g,bg.b].map(Math.round).join(' ')+')',
        fontPx: px(cs.fontSize), weight: cs.fontWeight, ratio: r, rect: { y: Math.round(rect.y), h: Math.round(rect.height) } };
      res.if04.nodes.push(row);
      if (r < res.if04.min) res.if04.min = r;
    }
  }
  res.if04.failures = res.if04.nodes.filter(n => n.ratio < ${CONTRAST_MIN});
  res.if04.count = res.if04.nodes.length;
  res.if04.threshold = ${CONTRAST_MIN};
  res.if04.nodes = res.if04.nodes.sort((a,b)=>a.ratio-b.ratio).slice(0,12);   // keep the 12 tightest

  // ---- TC-IF-05: About heading, lede, provenance line, ten rows ----
  const aH = about && about.querySelector('h2');
  const aLeaves = about ? [...about.querySelectorAll('*')].filter(e => e.children.length===0 && (e.textContent||'').trim().length>0 && vis(e)) : [];
  const lede = aLeaves.filter(e => (e.textContent||'').trim().length > 50)[0];
  const prov = aLeaves.find(e => /source|cv|linkedin|scored|engine|method/i.test(e.textContent||''));
  // dimension rows: repeated sibling structures under a list/grid
  const rowCandidates = about ? [...about.querySelectorAll('li, [class*="row"], [class*="dimension"], [class*="Row"]')].filter(vis) : [];
  const byTag = {};
  for (const e of rowCandidates) { const k = e.tagName + '|' + (e.className||'').toString().trim().split(/\\s+/)[0]; (byTag[k] = byTag[k] || []).push(e); }
  const biggest = Object.entries(byTag).sort((a,b)=>b[1].length-a[1].length)[0];
  res.if05 = {
    heading: aH ? (aH.innerText||'').trim().slice(0,60) : null,
    headingVisible: aH ? vis(aH) : false,
    lede: lede ? (lede.textContent||'').trim().slice(0,90) : null,
    provenance: prov ? (prov.textContent||'').trim().slice(0,110) : null,
    rowGroup: biggest ? biggest[0] : null,
    rowCount: biggest ? biggest[1].length : 0,
    rowsVisible: biggest ? biggest[1].filter(vis).length : 0,
    rowHeights: biggest ? biggest[1].map(e => Math.round(e.getBoundingClientRect().height)) : [],
    rowTexts: biggest ? biggest[1].map(e => (e.innerText||'').trim().replace(/\\s+/g,' ').slice(0,44)) : [],
  };

  // ---- TC-IF-08: chroma 0 in #hero / #about except the gold claim ----
  const gold = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim();
  const goldRgb = (() => { const h = gold.replace('#',''); return h.length===6 ? { r:parseInt(h.slice(0,2),16), g:parseInt(h.slice(2,4),16), b:parseInt(h.slice(4,6),16) } : null; })();
  const near = (c) => goldRgb && Math.abs(c.r-goldRgb.r)<=40 && Math.abs(c.g-goldRgb.g)<=40 && Math.abs(c.b-goldRgb.b)<=40;
  const props = ['color','backgroundColor','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','outlineColor','fill','stroke','textDecorationColor','caretColor','columnRuleColor'];
  res.if08 = { gold, chromatic: [], goldMarks: 0, gradients: [], backdrops: [], shadows: [] };
  for (const s of scope) {
    for (const el of [s, ...s.querySelectorAll('*')]) {
      const cs = getComputedStyle(el);
      if (!vis(el) && el !== s) continue;
      for (const p of props) {
        const c = parse(cs[p]);
        if (!c || c.a === 0) continue;
        const chroma = Math.max(c.r,c.g,c.b) - Math.min(c.r,c.g,c.b);
        if (chroma > 6) {
          if (near(c)) { res.if08.goldMarks++; }
          else res.if08.chromatic.push({ sel: desc(el), prop: p, value: cs[p], chroma: Math.round(chroma) });
        }
      }
      const bi = cs.backgroundImage;
      if (bi && bi !== 'none') res.if08.gradients.push({ sel: desc(el), value: bi.slice(0,120) });
      if (cs.backdropFilter && cs.backdropFilter !== 'none') res.if08.backdrops.push({ sel: desc(el), value: cs.backdropFilter });
      if (cs.boxShadow && cs.boxShadow !== 'none') res.if08.shadows.push({ sel: desc(el), value: cs.boxShadow.slice(0,100) });
    }
  }
  res.if08.chromatic = res.if08.chromatic.slice(0,20);
  res.if08.gradients = res.if08.gradients.slice(0,20);

  // ---- TC-IF-09: the ledger prints below the fold with its caliper marks ----
  const ledger = document.querySelector('[data-testid="hero-ledger"], #hero [class*="ledger"], #hero [class*="Ledger"]');
  const calipers = hero ? [...hero.querySelectorAll('[data-caliper], [class*="caliper"], [class*="Caliper"]')] : [];
  res.if09 = {
    found: !!ledger,
    rect: ledger ? R(ledger) : null,
    topVsFold: ledger ? Math.round(ledger.getBoundingClientRect().top - VH) : null,
    caliperCount: calipers.length,
    caliperStates: calipers.map(c => c.getAttribute('data-caliper') || c.getAttribute('data-state') || (c.className||'').toString().slice(0,30)).slice(0,8),
  };

  // ---- TC-FOLD-04 (the repo gate, restated): one CTA group, ending >= 40px above the fold; ledger >= 40px below ----
  const groups = new Map();
  for (const el of allActs.filter(inFold)) {
    const parent = el.parentElement;
    const key = (parent && parent.dataset && parent.dataset.testid) || (parent && parent.className && parent.className.toString()) || 'ROOT';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(((el.innerText||'') || el.getAttribute('aria-label') || '').trim().slice(0,30));
  }
  let grp = acts[0];
  if (acts.length > 1) { grp = acts[0].parentElement; while (grp && !acts.every(a => grp.contains(a))) grp = grp.parentElement; }
  res.fold04 = {
    groupKeys: [...groups.keys()].map(k => String(k).slice(0,50)),
    groupCount: groups.size,
    groupMembers: Object.fromEntries([...groups.entries()].map(([k,v]) => [String(k).slice(0,40), v])),
    actionGroupRect: grp ? R(grp) : null,
    actionGroupBottom: grp ? Math.round(grp.getBoundingClientRect().bottom) : null,
    ctaLimit: VH - 40,
    ctaPass: grp ? (grp.getBoundingClientRect().bottom <= VH - 40) : null,
    ledgerTop: ledger ? Math.round(ledger.getBoundingClientRect().top) : null,
    ledgerLimit: VH + 40,
    ledgerPass: ledger ? (ledger.getBoundingClientRect().top >= VH + 40) : null,
  };

  // ---- N-4: the Owner's question, as instruments ----
  const foldEls = [...document.body.querySelectorAll('*')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.top < VH && r.bottom > 0 && r.width > 2 && r.height > 2 && vis(e);
  });
  const empties = foldEls.filter(e => {
    const r = e.getBoundingClientRect();
    if (r.height <= 48) return false;
    if ((e.textContent||'').trim().length > 0) return false;
    if (e.querySelector('img,svg,video,canvas,picture')) return false;
    const cs = getComputedStyle(e);
    const bg = parse(cs.backgroundColor);
    const hasInk = (bg && bg.a > 0.02) || (cs.backgroundImage && cs.backgroundImage !== 'none') || (cs.borderTopWidth !== '0px') || (cs.boxShadow && cs.boxShadow !== 'none');
    return hasInk;                              // an empty box that PAINTS something = an orphan
  }).map(e => ({ sel: desc(e), rect: R(e), bg: getComputedStyle(e).backgroundColor, bi: getComputedStyle(e).backgroundImage.slice(0,60), shadow: getComputedStyle(e).boxShadow.slice(0,60) }));
  const decor = foldEls.filter(e => {
    const cs = getComputedStyle(e);
    if (cs.backdropFilter && cs.backdropFilter !== 'none') return true;
    if (cs.boxShadow && cs.boxShadow !== 'none' && /\\d+px\\s+\\d*\\.?\\d*px\\s+\\d/.test(cs.boxShadow)) return true;
    if (cs.backgroundImage && /gradient/.test(cs.backgroundImage) && e.id !== 'hero' && e.tagName !== 'BODY' && e.tagName !== 'HTML') return true;
    if (cs.filter && cs.filter !== 'none' && !/grayscale\\(1\\)|grayscale\\(100%\\)/.test(cs.filter)) return true;
    return false;
  }).map(e => ({ sel: desc(e), backdropFilter: getComputedStyle(e).backdropFilter, boxShadow: getComputedStyle(e).boxShadow.slice(0,70), bi: getComputedStyle(e).backgroundImage.slice(0,70), filter: getComputedStyle(e).filter }));
  // hidden text: a visible container whose own text has zero contrast against its ground
  res.owner = {
    foldElementCount: foldEls.length,
    foldTopLevel: [...document.body.children].map(e => ({ sel: desc(e), rect: R(e) })),
    emptyBoxesOver48px: empties.slice(0,20),
    decorativeRemnants: decor.slice(0,20),
    hiddenText: res.if04.failures.filter(f => f.ratio < 3).slice(0,10),
  };

  // ---- TC-IF-10 (390 only) — the MiniVic launcher in the first fold ----
  const toggle = document.querySelector('[data-testid="minivic-toggle"]');
  res.if10 = toggle ? {
    rect: R(toggle), visible: vis(toggle),
    opacity: getComputedStyle(toggle).opacity,
    pointerEvents: getComputedStyle(toggle).pointerEvents,
    inFold: inFold(toggle),
    hitAtCentre: (() => { const r = toggle.getBoundingClientRect(); const h = document.elementFromPoint(Math.round(r.x+r.width/2), Math.round(r.y+r.height/2)); return { desc: desc(h), ownIt: !!(h && (h===toggle || toggle.contains(h) || (h.closest && h.closest('[data-testid="minivic-toggle"]')===toggle))) }; })(),
  } : { found: false };

  return res;
})()`;

for (const vp of VPS) {
  const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, hasTouch: vp.width < 500 });
  const p = await ctx.newPage();
  const pageErrors = [];
  p.on('pageerror', (e) => pageErrors.push(String(e).slice(0, 200)));
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  const pre = p.locator('.preloader');
  if (await pre.isVisible().catch(() => false)) {
    const s = p.locator('button.preloader-skip');
    if (await s.isVisible().catch(() => false)) await s.click({ timeout: 4000 }).catch(() => {});
    await pre.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
  }
  await p.locator('#hero h1').waitFor({ state: 'visible', timeout: 25000 });
  await p.evaluate(() => (document.fonts ? document.fonts.ready : null)).catch(() => {});
  await p.waitForTimeout(2500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(400);

  const r = await p.evaluate(PROBE);
  r.pageErrors = pageErrors;
  r.buildCommit = await p.evaluate(() => document.querySelector('meta[name="build-commit"]')?.content || null);

  // hero screenshot (the first fold as a visitor sees it) + about screenshot
  await p.screenshot({ path: `${DIR}/hero-${vp.label}.png` });
  // sample the rendered pixels at the same nine ground points
  const shot = await p.screenshot();
  const png = PNG.sync.read(shot);
  const srgb = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  r.if03.pixelSamples = r.if03.points.map((pt) => {
    const i = (png.width * pt.y + pt.x) << 2;
    const px = [png.data[i], png.data[i + 1], png.data[i + 2]];
    return { x: pt.x, y: pt.y, rgb: px, luma: +(0.2126 * srgb(px[0]) + 0.7152 * srgb(px[1]) + 0.0722 * srgb(px[2])).toFixed(5), chroma: Math.max(...px) - Math.min(...px), el: pt.el };
  });
  r.if03.pixelMaxOnNonInk = Math.max(...r.if03.pixelSamples.filter((s, i) => !r.if03.points[i].isTextLeaf && !r.if03.points[i].isImg).map((s) => s.luma));
  r.if03.pixelMaxChroma = Math.max(...r.if03.pixelSamples.map((s) => s.chroma));

  await p.evaluate(() => document.querySelector('#about')?.scrollIntoView({ block: 'start', behavior: 'instant' }));
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${DIR}/about-${vp.label}.png` });
  // about ground pixels, same instrument
  const ashot = await p.screenshot();
  const apng = PNG.sync.read(ashot);
  const aPts = [];
  for (const fy of [0.12, 0.5, 0.88]) for (const fx of [0.06, 0.5, 0.94]) {
    const x = Math.round(vp.width * fx), y = Math.round(vp.height * fy);
    const i = (apng.width * y + x) << 2;
    const px = [apng.data[i], apng.data[i + 1], apng.data[i + 2]];
    aPts.push({ x, y, rgb: px, luma: +(0.2126 * srgb(px[0]) + 0.7152 * srgb(px[1]) + 0.0722 * srgb(px[2])).toFixed(5), chroma: Math.max(...px) - Math.min(...px) });
  }
  r.aboutPixels = aPts;

  out.viewports[vp.label] = r;
  await ctx.close();
  console.log(`[done] ${vp.label}`);
}

await b.close();
writeFileSync(`${DIR}/03-sweep.json`, JSON.stringify(out, null, 1));
console.log('WROTE 03-sweep.json');
