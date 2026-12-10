/** t_w3_p0b2 D-1 (2) — every write to [data-testid=minivic-panel]'s style
    attribute, caught with a MutationObserver rather than sampled per frame:
    the frame sampler was starved (one sample in 2.5s at 1366x768) and could
    not see the partial write at all. Three opens per viewport. */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';

const DIR = '/root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/W3-P0B';
const BASE = process.env.PROBE_BASE_URL || 'http://127.0.0.1:5608';
const VPS = [[1366, 768], [1280, 800]];
const RUNS = Number(process.env.PROBE_RUNS || 3);

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
const out = { base: BASE, ts: new Date().toISOString(), runs: [] };

for (const [w, h] of VPS) {
  for (let run = 1; run <= RUNS; run += 1) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: false });
    const page = await ctx.newPage();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    const pre = page.locator('.preloader');
    if (await pre.isVisible().catch(() => false)) {
      const skip = page.locator('button.preloader-skip');
      if (await skip.isVisible().catch(() => false)) await skip.click({ timeout: 5000 }).catch(() => {});
      await pre.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => {});
    }
    await page.locator('#hero h1').waitFor({ state: 'visible', timeout: 25000 });
    await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
    await page.waitForTimeout(1200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);

    await page.evaluate(() => {
      window.__writes = [];
      const t0 = performance.now();
      const dock = document.querySelector('.minivic-dock');
      const obs = new MutationObserver((records) => {
        for (const rec of records) {
          const el = rec.target;
          if (!(el instanceof HTMLElement) || el.dataset.testid !== 'minivic-panel') continue;
          const r = el.getBoundingClientRect();
          window.__writes.push({
            t: +(performance.now() - t0).toFixed(1),
            style: el.getAttribute('style') || '',
            y: +r.y.toFixed(1), b: +r.bottom.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
          });
        }
      });
      obs.observe(dock, { attributes: true, attributeFilter: ['style'], subtree: true });
      const toggle = document.querySelector('[data-testid="minivic-toggle"]');
      if (toggle) toggle.click();
    });
    await page.waitForTimeout(4000);

    const writes = await page.evaluate(() => window.__writes);
    const final = await page.evaluate(() => {
      const panel = document.querySelector('[data-testid="minivic-panel"]');
      const h1 = document.querySelector('#hero h1');
      let runBox = null;
      if (h1) {
        const rg = document.createRange();
        rg.selectNodeContents(h1);
        const rects = [...rg.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
        if (rects.length) runBox = {
          top: +Math.min(...rects.map((r) => r.y)).toFixed(1),
          bottom: +Math.max(...rects.map((r) => r.bottom)).toFixed(1),
        };
      }
      const r = panel ? panel.getBoundingClientRect() : null;
      return {
        style: panel ? panel.getAttribute('style') : null,
        rect: r ? { y: +r.y.toFixed(1), bottom: +r.bottom.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) } : null,
        run: runBox,
        overlapsName: !!(r && runBox && r.bottom > runBox.top && r.y < runBox.bottom),
      };
    });
    // A partial write: a height cap with no bottom offset, after a write that had both.
    let sawLift = false;
    const partials = [];
    for (const write of writes) {
      const hasH = /(^|;)\s*height:/.test(write.style);
      const hasB = /(^|;)\s*bottom:/.test(write.style);
      if (hasH && hasB) sawLift = true;
      if (sawLift && hasH && !hasB) partials.push(write);
    }
    out.runs.push({ viewport: `${w}x${h}`, run, writes, partials, final });
    console.log(`\n=== ${w}x${h} run ${run} === writes=${writes.length} partials=${partials.length} overlapsName=${final.overlapsName} final=${JSON.stringify(final.style)}`);
    for (const write of writes) console.log(`  t=${write.t}ms  "${write.style}"  y=${write.y} b=${write.b} w=${write.w} h=${write.h}`);
    await ctx.close();
  }
}
await browser.close();
writeFileSync(`${DIR}/11b-style-mutations.json`, JSON.stringify(out, null, 2));
const bad = out.runs.filter((r) => r.final.overlapsName || r.partials.length);
console.log(`\nruns=${out.runs.length} runsWithPartialWrite=${bad.length}`);
