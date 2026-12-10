/**
 * rev-w3-10 — TC-IF-18 (?gl=force), TC-IF-19 (reduced motion), vitals (CLS + LCP by trace-style
 * PerformanceObserver registered before navigation), and the service-worker second load.
 * Live URL only. One browser, sequential.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const OUT = path.dirname(new URL(import.meta.url).pathname);
const LIVE = 'https://forgotten-mistory.web.app/';
const SECTIONS = ['#experience', '#skills', '#vitrine', '#listen'];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const OBSERVER = () => {
  window.__lcp = [];
  window.__cls = 0;
  window.__shifts = [];
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        window.__lcp.push({
          startTime: e.startTime,
          renderTime: e.renderTime,
          loadTime: e.loadTime,
          size: e.size,
          url: e.url,
          id: e.id,
          tag: e.element ? e.element.tagName : null,
          cls: e.element ? String(e.element.className).slice(0, 60) : null,
          text: e.element ? (e.element.innerText || '').trim().slice(0, 60) : null,
        });
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (err) { window.__lcpErr = String(err); }
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        if (!e.hadRecentInput) { window.__cls += e.value; window.__shifts.push({ value: e.value, t: e.startTime }); }
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (err) { window.__clsErr = String(err); }
  try {
    new PerformanceObserver((l) => {
      window.__paints = (window.__paints || []).concat(l.getEntries().map((e) => ({ name: e.name, t: e.startTime })));
    }).observe({ type: 'paint', buffered: true });
  } catch (err) { /* paint timeline unsupported */ }
};

async function fullScroll(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 130));
    }
    window.scrollTo(0, document.body.scrollHeight);
    await new Promise((r) => setTimeout(r, 400));
  });
}

async function sectionText(page) {
  return page.evaluate((sections) => {
    const out = {};
    for (const s of sections) {
      const el = document.querySelector(s);
      out[s] = el
        ? {
            len: (el.innerText || '').trim().length,
            head: (el.querySelector('h2')?.innerText || '').trim(),
            rows: el.querySelectorAll('li, article').length,
            canvases: el.querySelectorAll('canvas').length,
            scenes: Array.from(el.querySelectorAll('[data-scene]')).map((n) => n.dataset.scene),
          }
        : null;
    }
    return out;
  }, SECTIONS);
}

(async () => {
  const res = { url: LIVE, reviewer: 'rev-w3-10', measuredAt: new Date().toISOString() };
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
  });

  // ── TC-IF-18: ?gl=force ────────────────────────────────────────────────
  for (const vp of [{ w: 1440, h: 900 }, { w: 390, h: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    page.on('console', (m) => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
    await page.goto(LIVE + '?gl=force', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 40000 }).catch(() => {});
    await sleep(1000);
    await fullScroll(page);
    await sleep(1500);
    res[`glForce_${vp.w}x${vp.h}`] = {
      pageErrors: errs,
      pageErrorCount: errs.length,
      sections: await sectionText(page),
      pageCanvases: await page.evaluate(() =>
        Array.from(document.querySelectorAll('canvas')).map((c) => ({
          scene: c.closest('[data-scene]')?.dataset?.scene ?? null,
          w: c.width, h: c.height,
        })),
      ),
    };
    if (vp.w === 1440) await page.screenshot({ path: path.join(OUT, 'glforce-1440.png') });
    await ctx.close();
  }

  // ── TC-IF-19: reduced motion, per-section text + row parity ────────────
  const parity = {};
  for (const mode of ['no-preference', 'reduce']) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: mode });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e).slice(0, 200)));
    await page.goto(LIVE, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForLoadState('networkidle', { timeout: 40000 }).catch(() => {});
    await sleep(800);
    await fullScroll(page);
    await sleep(2000);
    parity[mode] = { sections: await sectionText(page), pageErrors: errs.length };
    for (const s of SECTIONS) {
      const el = await page.$(s);
      if (el) { await el.scrollIntoViewIfNeeded(); await sleep(350); await el.screenshot({ path: path.join(OUT, `rm-${mode}-${s.slice(1)}.png`) }); }
    }
    await ctx.close();
  }
  res.reducedMotion = parity;
  res.reducedMotionDiff = SECTIONS.map((s) => {
    const a = parity['no-preference'].sections[s], b = parity['reduce'].sections[s];
    return { section: s, sameHead: a?.head === b?.head, sameRows: a?.rows === b?.rows, lenA: a?.len, lenB: b?.len, lenDelta: Math.abs((a?.len ?? 0) - (b?.len ?? 0)), canvasesA: a?.canvases, canvasesB: b?.canvases };
  });

  // ── vitals: CLS + LCP, observer registered BEFORE navigation ───────────
  for (const vp of [{ w: 1440, h: 900 }, { w: 390, h: 844 }]) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
    await ctx.addInitScript(OBSERVER);
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.goto(LIVE, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForLoadState('load', { timeout: 45000 }).catch(() => {});
    await sleep(4000);
    const v = await page.evaluate(() => {
      const nav = performance.getEntriesByType('navigation')[0] || {};
      const lcpDirect = performance.getEntriesByType('largest-contentful-paint') || [];
      return {
        lcpFromObserver: window.__lcp || [],
        lcpFromGetEntries: lcpDirect.map((e) => ({ startTime: e.startTime, size: e.size, tag: e.element?.tagName ?? null })),
        lcpErr: window.__lcpErr ?? null,
        cls: window.__cls ?? null,
        shifts: window.__shifts ?? [],
        clsErr: window.__clsErr ?? null,
        paints: window.__paints || performance.getEntriesByType('paint').map((p) => ({ name: p.name, t: p.startTime })),
        ttfb: nav.responseStart, domInteractive: nav.domInteractive, loadEventEnd: nav.loadEventEnd,
        transferKB: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
        largestResource: performance.getEntriesByType('resource').map((r) => ({ n: r.name.split('/').pop(), kb: Math.round((r.transferSize || 0) / 1024) })).sort((a, b) => b.kb - a.kb).slice(0, 5),
      };
    });
    // Fallback LCP method: largest painted image/text block in the first viewport, timed against FCP.
    v.largestBlockFallback = await page.evaluate(() => {
      let best = null;
      for (const el of document.querySelectorAll('#hero *, #hero')) {
        const r = el.getBoundingClientRect();
        if (r.top > window.innerHeight || r.bottom < 0) continue;
        const cs = getComputedStyle(el);
        const paintsText = (el.childElementCount === 0 && (el.textContent || '').trim().length > 0);
        const paintsImg = el.tagName === 'IMG' || cs.backgroundImage !== 'none';
        if (!paintsText && !paintsImg) continue;
        const area = Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0)) * r.width;
        if (!best || area > best.area) best = { area: Math.round(area), tag: el.tagName, cls: String(el.className).slice(0, 50), text: (el.innerText || '').trim().slice(0, 40), kind: paintsImg ? 'image' : 'text' };
      }
      return best;
    });
    v.wallClockMs = Date.now() - t0;
    res[`vitals_${vp.w}x${vp.h}`] = v;
    await ctx.close();
  }

  await browser.close();

  // ── service worker: second load on a persistent profile ────────────────
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'rev10-sw-'));
  const pctx = await chromium.launchPersistentContext(profile, {
    executablePath: '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    viewport: { width: 1440, height: 900 },
  });
  const p = await pctx.newPage();
  await p.goto(LIVE, { waitUntil: 'load', timeout: 60000 });
  await sleep(4000);
  const first = await p.evaluate(async () => ({
    buildCommit: document.querySelector('meta[name="build-commit"]')?.content ?? null,
    swRegs: (await navigator.serviceWorker.getRegistrations()).length,
    caches: await caches.keys(),
  }));
  await sleep(2500);
  const resp = await p.goto(LIVE, { waitUntil: 'load', timeout: 60000 });
  await sleep(2500);
  const second = await p.evaluate(() => ({
    buildCommit: document.querySelector('meta[name="build-commit"]')?.content ?? null,
    controlled: !!navigator.serviceWorker.controller,
    sections: ['#experience', '#skills', '#vitrine', '#listen'].map((s) => ({
      s, canvases: document.querySelector(s)?.querySelectorAll('canvas').length ?? null,
      scenes: Array.from(document.querySelector(s)?.querySelectorAll('[data-scene]') ?? []).map((n) => n.dataset.scene),
    })),
  }));
  await p.screenshot({ path: path.join(OUT, 'sw-second-load-1440.png') });
  res.swSecondLoad = {
    first, second,
    secondStatus: resp?.status() ?? null,
    fromServiceWorker: resp ? resp.fromServiceWorker() : null,
  };
  await pctx.close();
  fs.rmSync(profile, { recursive: true, force: true });

  fs.writeFileSync(path.join(OUT, '02-gl-rm-vitals.json'), JSON.stringify(res, null, 2));
  console.log('WROTE 02-gl-rm-vitals.json');
})();
