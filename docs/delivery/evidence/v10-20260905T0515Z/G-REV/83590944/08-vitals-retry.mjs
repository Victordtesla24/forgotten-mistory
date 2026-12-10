// rev-w3-9 — LCP/CLS retry: read the timeline directly (the buffered observer returned 0 entries).
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const DIR = '/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/83590944';
const BASE = 'https://forgotten-mistory.web.app';
const out = { ts: new Date().toISOString() };
const b = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
for (const vp of [{ l: '1440x900', w: 1440, h: 900 }, { l: '390x844', w: 390, h: 844 }]) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.locator('#hero h1').waitFor({ state: 'visible', timeout: 25000 });
  await p.waitForTimeout(8000);
  out[vp.l] = await p.evaluate(() => {
    const lcpEntries = performance.getEntriesByType('largest-contentful-paint') || [];
    const last = lcpEntries[lcpEntries.length - 1];
    const shifts = (performance.getEntriesByType('layout-shift') || []).filter((e) => !e.hadRecentInput);
    const paints = performance.getEntriesByType('paint').map((e) => ({ name: e.name, t: Math.round(e.startTime) }));
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const res = performance.getEntriesByType('resource');
    const biggest = res.map((r) => ({ n: r.name.split('/').pop().slice(0, 40), kb: Math.round((r.transferSize || 0) / 1024), t: Math.round(r.responseEnd) })).sort((a, b) => b.kb - a.kb).slice(0, 6);
    return {
      lcpEntryCount: lcpEntries.length,
      lcpMs: last ? Math.round(last.startTime) : null,
      lcpElement: last && last.element ? last.element.tagName + (last.element.id ? '#' + last.element.id : '') : (last ? last.url : null),
      lcpSize: last ? last.size : null,
      cls: +shifts.reduce((s, e) => s + e.value, 0).toFixed(4),
      shiftCount: shifts.length,
      biggestShift: shifts.length ? +Math.max(...shifts.map((e) => e.value)).toFixed(4) : 0,
      paints,
      ttfbMs: Math.round(nav.responseStart || 0),
      domInteractiveMs: Math.round(nav.domInteractive || 0),
      loadMs: Math.round(nav.loadEventEnd || 0),
      transferKB: Math.round(res.reduce((s, r) => s + (r.transferSize || 0), 0) / 1024),
      biggestResources: biggest,
      preloaderPresent: !!document.querySelector('.preloader'),
    };
  });
  await ctx.close();
  console.log('[v2] ' + vp.l + ' ' + JSON.stringify(out[vp.l]));
}
// G-MV1 / TC-IF-10 root cause at 390: which ancestor holds the launcher at opacity 0?
{
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  const pre = p.locator('.preloader');
  if (await pre.isVisible().catch(() => false)) { const s = p.locator('button.preloader-skip'); if (await s.isVisible().catch(() => false)) await s.click({ timeout: 4000 }).catch(() => {}); await pre.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {}); }
  await p.locator('#hero h1').waitFor({ state: 'visible', timeout: 25000 });
  await p.waitForTimeout(6000);
  out.mv1_390 = await p.evaluate(() => {
    const t = document.querySelector('[data-testid="minivic-toggle"]');
    if (!t) return { found: false };
    const chain = [];
    for (let e = t; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      chain.push({ sel: e.tagName.toLowerCase() + (e.dataset.testid ? '[' + e.dataset.testid + ']' : '') + (e.className && e.className.toString ? '.' + e.className.toString().trim().split(/\s+/)[0] : ''), opacity: s.opacity, visibility: s.visibility, display: s.display, pointerEvents: s.pointerEvents, transform: s.transform.slice(0, 40), zIndex: s.zIndex });
    }
    const r = t.getBoundingClientRect();
    return { found: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }, ariaHidden: t.getAttribute('aria-hidden'), inert: t.hasAttribute('inert'), tabIndex: t.tabIndex, chain: chain.slice(0, 7) };
  });
  await p.screenshot({ path: `${DIR}/mv1-390-firstfold.png` });
  // keyboard reachability of the launcher at 390
  out.mv1_390.keyboard = await p.evaluate(() => {
    const t = document.querySelector('[data-testid="minivic-toggle"]');
    if (!t) return null;
    t.focus();
    return { focused: document.activeElement === t || t.contains(document.activeElement), active: document.activeElement ? document.activeElement.tagName + (document.activeElement.dataset?.testid ? '[' + document.activeElement.dataset.testid + ']' : '') : null };
  });
  await ctx.close();
  console.log('[mv1] ' + JSON.stringify(out.mv1_390));
}
await b.close();
writeFileSync(`${DIR}/09-vitals-retry.json`, JSON.stringify(out, null, 1));
console.log('WROTE 09-vitals-retry.json');
