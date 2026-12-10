/**
 * capture.mjs — deterministic frames for the Direction A hero prototype.
 * One Chrome, system channel, SwiftShader. Never runs beside a second Chrome.
 *
 *   node docs/architecture/proto/cinematic-A/capture.mjs [--quality proof|full] [--port 5603]
 *
 * Writes 9 PNGs + capture.json into
 *   docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-A/
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };

const PORT    = arg('port', '5603');
const QUALITY = arg('quality', 'proof');
const ROOT    = '/root/forgotten-mistory';
const OUT     = path.join(ROOT, 'docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-A');
const URL     = `http://127.0.0.1:${PORT}/docs/architecture/proto/cinematic-A/index.html?quality=${QUALITY}`;

const TIMES     = [0.5, 1.5, 3, 5];
const VIEWPORTS = [{ w: 1440, h: 900 }, { w: 390, h: 844 }];

mkdirSync(OUT, { recursive: true });

const pageerrors = [];
const consoleErrors = [];
const requests = [];
const frames = [];
let meta = null;

const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
         '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});

try {
  for (const vp of VIEWPORTS) {
    for (const reduced of (vp.w === 1440 ? [false, true] : [false])) {
      if (reduced) {
        // one extra pass at 1440 for the reduced-motion still
      }
      const ctx = await browser.newContext({
        viewport: { width: vp.w, height: vp.h },
        deviceScaleFactor: 1,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      });
      const page = await ctx.newPage();
      page.on('pageerror', e => pageerrors.push(`${vp.w}${reduced ? '-reduced' : ''}: ${e.message}`));
      page.on('console', m => { if (m.type() === 'error') consoleErrors.push(`${vp.w}: ${m.text()}`); });
      page.on('request', r => { const u = r.url(); if (!u.startsWith('http://127.0.0.1') && !u.startsWith('data:')) requests.push(u); });

      await page.goto(URL, { waitUntil: 'load', timeout: 120000 });
      await page.waitForFunction('!!window.__fmProto', null, { timeout: 180000 });

      if (!meta) {
        meta = await page.evaluate(() => ({
          renderer: window.__fmProto.renderer,
          quality: window.__fmProto.quality,
          quality_detail: window.__fmProto.quality_detail,
          dpr: window.__fmProto.dpr,
          figureAsset: window.__fmProto.figureAsset,
          layers: window.__fmProto.layers(),
          grainSigma: window.__fmProto.grainSigma(),
          grainHz: window.__fmProto.grainHz(),
          words: window.__fmProto.words(),
        }));
      }

      const list = reduced ? [2.0] : TIMES;
      for (const t of list) {
        const t0 = Date.now();
        const beat = await page.evaluate((tt) => window.__fmProto.render(tt), t);
        const geom = await page.evaluate(() => window.__fmProto.geometry());
        const file = reduced
          ? path.join(OUT, 'proto-1440-reduced.png')
          : path.join(OUT, `proto-${vp.w}-t${String(t).replace('.', '_')}.png`);
        await page.screenshot({ path: file, animations: 'disabled' });
        const ms = Date.now() - t0;
        frames.push({ file: path.relative(ROOT, file), viewport: `${vp.w}x${vp.h}`, t,
                      reduced, render_ms: ms, beat, glyphRects: geom.glyphs.length,
                      plane: geom.plane, h1: geom.h1, figure: geom.figure, h1Fit: geom.h1Fit });
        process.stdout.write(`  ${path.basename(file)}  ${ms} ms\n`);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}

const report = {
  captured_at: new Date().toISOString(),
  url: URL, quality: QUALITY, meta,
  pageerrors, consoleErrors,
  external_requests: [...new Set(requests)],
  frames,
};
writeFileSync(path.join(OUT, 'capture.json'), JSON.stringify(report, null, 2));
console.log(`frames=${frames.length} pageerrors=${pageerrors.length} external=${report.external_requests.length}`);
if (pageerrors.length) { console.error(pageerrors.join('\n')); process.exit(1); }
