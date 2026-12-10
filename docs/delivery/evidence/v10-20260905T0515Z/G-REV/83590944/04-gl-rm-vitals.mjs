// rev-w3-9 — TC-IF-06 (?gl=force), TC-IF-07 (reduced motion), LCP/CLS, remaining scene mounts.
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const DIR = '/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/83590944';
const BASE = 'https://forgotten-mistory.web.app';
const out = { ts: new Date().toISOString() };

const b = await chromium.launch({
  channel: 'chrome',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});

async function settle(p) {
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
}

// ---- TC-IF-06: ?gl=force raises nothing and mounts nothing in #hero/#about ----
for (const vp of [{ l: '1440x900', w: 1440, h: 900 }, { l: '390x844', w: 390, h: 844 }]) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
  const p = await ctx.newPage();
  const errs = [], consoleErrs = [];
  p.on('pageerror', (e) => errs.push(String(e).slice(0, 240)));
  p.on('console', (m) => { if (m.type() === 'error') consoleErrs.push(m.text().slice(0, 200)); });
  await p.goto(BASE + '/?gl=force', { waitUntil: 'domcontentloaded' });
  await settle(p);
  // let every lazy scene mount
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight * 0.8) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 260)); } window.scrollTo(0, 0); });
  await p.waitForTimeout(2500);
  out['glForce_' + vp.l] = {
    pageErrors: errs,
    consoleErrors: consoleErrs.slice(0, 12),
    heroCanvases: await p.evaluate(() => document.querySelectorAll('#hero canvas').length),
    aboutCanvases: await p.evaluate(() => document.querySelectorAll('#about canvas').length),
    totalCanvases: await p.evaluate(() => document.querySelectorAll('canvas').length),
    canvasOwners: await p.evaluate(() => [...document.querySelectorAll('canvas')].map(c => (c.closest('section')?.id || '?') + ':' + (c.closest('[data-scene]')?.getAttribute('data-scene') || 'no-scene') + ':' + Math.round(c.getBoundingClientRect().width) + 'x' + Math.round(c.getBoundingClientRect().height))),
    scenesInDom: await p.evaluate(() => [...document.querySelectorAll('[data-scene]')].map(e => e.getAttribute('data-scene') + '@' + (e.closest('section')?.id || '?'))),
    planesInDom: await p.evaluate(() => [...document.querySelectorAll('[data-plane]')].map(e => e.getAttribute('data-plane'))),
  };
  if (vp.l === '1440x900') await p.screenshot({ path: `${DIR}/glforce-1440x900.png`, fullPage: false });
  await ctx.close();
  console.log('[gl] ' + vp.l);
}

// ---- TC-IF-07: reduced motion renders the same frame (<= 0.5 % differing) ----
async function heroShot(reduced) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p.waitForTimeout(1500);
  const buf = await p.screenshot({ clip: { x: 0, y: 0, width: 1440, height: 900 } });
  await p.screenshot({ path: `${DIR}/hero-1440-${reduced ? 'reduced' : 'motion'}.png` });
  await ctx.close();
  return buf;
}
const a = PNG.sync.read(await heroShot(false));
const c = PNG.sync.read(await heroShot(true));
const diff = new PNG({ width: a.width, height: a.height });
const nd = pixelmatch(a.data, c.data, diff.data, a.width, a.height, { threshold: 0.1 });
writeFileSync(`${DIR}/hero-1440-reduced-diff.png`, PNG.sync.write(diff));
out.reducedMotion = { width: a.width, height: a.height, differingPixels: nd, fraction: +(nd / (a.width * a.height)).toFixed(5), thresholdFraction: 0.005, pass: nd / (a.width * a.height) <= 0.005 };
console.log('[rm] ' + JSON.stringify(out.reducedMotion));

// ---- LCP / CLS on a fresh context ----
for (const vp of [{ l: '1440x900', w: 1440, h: 900 }, { l: '390x844', w: 390, h: 844 }]) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h } });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0; window.__lcpEl = '';
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__lcp = e.startTime; window.__lcpEl = (e.element && (e.element.tagName + (e.element.id ? '#' + e.element.id : '') + (e.element.className ? '.' + String(e.element.className).trim().split(/\s+/)[0] : ''))) || e.url || ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  const t0 = Date.now();
  await p.goto(BASE + '/', { waitUntil: 'load' });
  await p.locator('#hero h1').waitFor({ state: 'visible', timeout: 25000 });
  await p.waitForTimeout(6000);
  out['vitals_' + vp.l] = await p.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    return { lcpMs: Math.round(window.__lcp), lcpElement: window.__lcpEl, cls: +window.__cls.toFixed(4), fcpMs: fcp ? Math.round(fcp.startTime) : null, domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0), loadMs: Math.round(nav.loadEventEnd || 0), transferKB: Math.round(performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0) / 1024) };
  });
  out['vitals_' + vp.l].wallMs = Date.now() - t0;
  out['vitals_' + vp.l].lcpBudgetMs = 2500;
  out['vitals_' + vp.l].clsBudget = 0.05;
  await ctx.close();
  console.log('[vitals] ' + vp.l + ' ' + JSON.stringify(out['vitals_' + vp.l]));
}

await b.close();
writeFileSync(`${DIR}/05-gl-rm-vitals.json`, JSON.stringify(out, null, 1));
console.log('WROTE 05-gl-rm-vitals.json');
