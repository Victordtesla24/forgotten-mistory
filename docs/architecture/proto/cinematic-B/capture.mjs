/**
 * capture.mjs — deterministic frame capture + CQ instrument pass for the
 * direction-B hero prototype (task t_w3_pb).
 *
 * Architecture spike tooling. Not part of the app build, never imported by it.
 *
 *   node docs/architecture/proto/cinematic-B/capture.mjs
 *
 * Requires a static server for the repo root on :5604 (so /node_modules and
 * /assets resolve) — the caller starts and kills it.
 */
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = '/root/forgotten-mistory';
const OUT  = path.join(ROOT, 'docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-B');
const URL  = 'http://127.0.0.1:5604/docs/architecture/proto/cinematic-B/index.html?quality=proof';

const TIMES     = [0.5, 1.5, 3, 5];
const VIEWPORTS = [{ tag: '1440', width: 1440, height: 900 }, { tag: '390', width: 390, height: 844 }];

/* Name box in CSS px per CINEMATIC-VFX-v1-B.md section 3.1. */
const NAME_BOX = { 1440: { x: 96, y: 300, w: 1008, h: 112 }, 390: { x: 20, y: 300, w: 350, h: 120 } };

const CHROME_ARGS = [
  '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
  '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
  // added by this script (a strengthening, not a weakening): subpixel LCD text
  // antialiasing would inject chroma into an otherwise achromatic frame, which
  // is exactly what the max-chroma instrument is there to catch.
  '--disable-lcd-text', '--font-render-hinting=none', '--disable-dev-shm-usage',
];

await fs.mkdir(OUT, { recursive: true });

const pageErrors = [];
const consoleErrors = [];
const captured = [];
let rendererName = 'unknown';
let layers = [];
let authoredGrainSigma = null;
let dpr = null;

const browser = await chromium.launch({ channel: 'chrome', args: CHROME_ARGS });

/* One context, one page, both viewports: on this host a cold page load plus the
   SwiftShader program compile costs minutes, and resizing re-runs resize() ->
   buildParticles() anyway, so the second viewport is a real re-layout, not a
   reused frame. */
{
  const ctx = await browser.newContext({
    viewport: { width: VIEWPORTS[0].width, height: VIEWPORTS[0].height },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => pageErrors.push(`[main] ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[main] ${m.text()}`); });

  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction('!!window.__fmProto', null, { timeout: 300000 });
  await page.evaluate('window.__fmProto.ready');
  await page.waitForFunction("document.documentElement.getAttribute('data-fm-proto')==='ready'", null, { timeout: 300000 });

  const info = await page.evaluate(() => ({
    renderer: window.__fmProto.renderer,
    layers: window.__fmProto.layers(),
    grainSigma: window.__fmProto.grainSigma(),
    dpr: window.__fmProto.dpr(),
  }));
  rendererName = info.renderer; layers = info.layers;
  authoredGrainSigma = info.grainSigma; dpr = info.dpr;

  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.evaluate(() => window.__fmProto.render(0.0));
    for (const t of TIMES) {
      await page.evaluate((tt) => window.__fmProto.render(tt), t);
      const file = path.join(OUT, `proto-${vp.tag}-t${t}.png`);
      await page.screenshot({ path: file, animations: 'disabled', timeout: 300000, caret: 'hide' });
      captured.push(path.relative(ROOT, file));
      process.stdout.write(`captured ${path.basename(file)}\n`);
    }
  }
  await ctx.close();
}

/* the reduced-motion still, 1440 only */
{
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => pageErrors.push(`[reduced] ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(`[reduced] ${m.text()}`); });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction('!!window.__fmProto', null, { timeout: 300000 });
  await page.evaluate('window.__fmProto.ready');
  await page.waitForFunction("document.documentElement.getAttribute('data-fm-proto')==='ready'", null, { timeout: 300000 });
  const reducedFlag = await page.evaluate(() => window.__fmProto.reducedMotion);
  await page.evaluate(() => window.__fmProto.render(0.5));
  const f = path.join(OUT, 'proto-1440-reduced.png');
  await page.screenshot({ path: f, animations: 'disabled', timeout: 300000, caret: 'hide' });
  captured.push(path.relative(ROOT, f));
  process.stdout.write(`captured proto-1440-reduced.png (matchMedia reduce = ${reducedFlag})\n`);
  await ctx.close();
}
await browser.close();

/* ------------------------------------------------------------------ *
 * Instruments — measured on the captured pixels, not on the scene
 * ------------------------------------------------------------------ */
const LR = 0.2126, LG = 0.7152, LB = 0.0722;

async function readRGB(file) {
  const { data, info } = await sharp(file).raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, ch: info.channels };
}
function lumaPlane(px) {
  const { data, w, h, ch } = px;
  const Y = new Float64Array(w * h);
  let maxChroma = 0;
  for (let i = 0, p = 0; i < w * h; i++, p += ch) {
    const r = data[p], g = data[p + 1], b = data[p + 2];
    const c = Math.max(r, g, b) - Math.min(r, g, b);
    if (c > maxChroma) maxChroma = c;
    Y[i] = (LR * r + LG * g + LB * b) / 255;
  }
  return { Y, w, h, maxChroma };
}
const srgbToLin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
function pct(sorted, p) { return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))))]; }

function flatFillRatio(Y, w, h, tile = 64) {
  let flat = 0, total = 0;
  for (let ty = 0; ty + tile <= h; ty += tile) {
    for (let tx = 0; tx + tile <= w; tx += tile) {
      let s = 0, s2 = 0, n = 0, bright = 0;
      for (let y = ty; y < ty + tile; y++) for (let x = tx; x < tx + tile; x++) {
        const v = Y[y * w + x]; s += v; s2 += v * v; n++; if (v > 0.60) bright++;
      }
      if (bright / n > 0.06) continue;            // text tiles excluded (CQ-02)
      total++;
      const sd = Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2));
      if (sd < 0.01) flat++;
    }
  }
  return { ratio: total ? flat / total : null, flatTiles: flat, tiles: total };
}

/* grain sigma: the flattest 128x128 region by 3x3 high-pass energy, then the
   sigma of that high-pass inside it. */
function grainSigma(Y, w, h) {
  const hp = new Float64Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    let s = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += Y[(y + j) * w + x + i];
    hp[y * w + x] = Y[y * w + x] - s / 9;
  }
  let best = null;
  for (let ty = 1; ty + 128 < h; ty += 32) for (let tx = 1; tx + 128 < w; tx += 32) {
    let s = 0, s2 = 0, n = 0, lo = 1, hi = 0;
    for (let y = ty; y < ty + 128; y++) for (let x = tx; x < tx + 128; x++) {
      const v = hp[y * w + x]; s += v; s2 += v * v; n++;
      const l = Y[y * w + x]; if (l < lo) lo = l; if (l > hi) hi = l;
    }
    if (hi - lo > 0.28) continue;                 // not a flat patch: an edge lives here
    const sd = Math.sqrt(Math.max(0, s2 / n - (s / n) ** 2));
    const mean = (hi + lo) / 2;
    if (!best || sd < best.sigma) best = { sigma: sd, x: tx, y: ty, meanLuma: mean };
  }
  return best;
}

/* ground luma inside the name box: pixels darker than the glyph threshold, so
   the measurement is the ground under and between the letters (CQ-04a) — the
   DOM <h1> and the assembled particles are excluded, not averaged in. */
function groundInBox(Y, w, h, box, thresh = 0.55) {
  const vals = [];
  const x1 = Math.min(w, box.x + box.w), y1 = Math.min(h, box.y + box.h);
  for (let y = box.y; y < y1; y++) for (let x = box.x; x < x1; x++) {
    const v = Y[y * w + x]; if (v < thresh) vals.push(v);
  }
  vals.sort((a, b) => a - b);
  const mean = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);
  const p95 = pct(vals, 0.95);
  return { n: vals.length, meanDisplayLuma: mean, p95DisplayLuma: p95, p95RelLuminance: srgbToLin(p95) };
}

/* glyph-area coverage: fraction of the name box lit above the glyph threshold —
   at t=0.5 the particles are still assembling, at t=1.5 they hold the name. */
function glyphCoverage(Y, w, h, box, thresh = 0.42) {
  let on = 0, n = 0;
  const x1 = Math.min(w, box.x + box.w), y1 = Math.min(h, box.y + box.h);
  for (let y = box.y; y < y1; y++) for (let x = box.x; x < x1; x++) { n++; if (Y[y * w + x] > thresh) on++; }
  return n ? on / n : 0;
}

const frames = {};
let globalMaxChroma = 0;

for (const f of captured) {
  const abs = path.join(ROOT, f);
  const px = await readRGB(abs);
  const { Y, w, h, maxChroma } = lumaPlane(px);
  globalMaxChroma = Math.max(globalMaxChroma, maxChroma);

  const sorted = Float64Array.from(Y).sort();
  const p1 = pct(sorted, 0.01), p99 = pct(sorted, 0.99);
  const box = NAME_BOX[w >= 1000 ? 1440 : 390];
  const ff = flatFillRatio(Y, w, h);
  const gs = grainSigma(Y, w, h);

  frames[path.basename(f)] = {
    path: f, width: w, height: h,
    lumaP1: +p1.toFixed(5), lumaP99: +p99.toFixed(5), lumaRangeP99mP1: +(p99 - p1).toFixed(5),
    lumaMean: +(sorted.reduce((a, b) => a + b, 0) / sorted.length).toFixed(5),
    maxChroma255: maxChroma,
    flatFill: { ratio: ff.ratio === null ? null : +ff.ratio.toFixed(5), flatTiles: ff.flatTiles, tilesConsidered: ff.tiles },
    grain: gs ? { sigma: +gs.sigma.toFixed(5), patch: { x: gs.x, y: gs.y, size: 128 }, patchMeanLuma: +gs.meanLuma.toFixed(4) } : null,
    nameBoxGround: (() => { const g = groundInBox(Y, w, h, box); return {
      pixels: g.n, meanDisplayLuma: +g.meanDisplayLuma.toFixed(5),
      p95DisplayLuma: +g.p95DisplayLuma.toFixed(5), p95RelLuminance: +g.p95RelLuminance.toFixed(5) }; })(),
    nameBoxGlyphCoverage: +glyphCoverage(Y, w, h, box).toFixed(5),
  };
  process.stdout.write(`measured ${path.basename(f)}\n`);
}

/* light-through-type: the swing of the ground luma inside the name box across
   the four sampled t, per viewport. */
function swing(tag) {
  const keys = TIMES.map((t) => `proto-${tag}-t${t}.png`).filter((k) => frames[k]);
  const vals = keys.map((k) => frames[k].nameBoxGround.meanDisplayLuma);
  const p95s = keys.map((k) => frames[k].nameBoxGround.p95RelLuminance);
  return {
    samplesAtT: TIMES, meanDisplayLumaByT: vals.map((v) => +v.toFixed(5)),
    swingDisplayLuma: +(Math.max(...vals) - Math.min(...vals)).toFixed(5),
    maxP95RelLuminance: +Math.max(...p95s).toFixed(5),
    whiteOnGroundContrastAtWorstT: +((1.05) / (Math.max(...p95s) + 0.05)).toFixed(3),
  };
}

const sep = [];
const sortedLayers = [...layers].sort((a, b) => a.transform - b.transform);
for (let i = 1; i < sortedLayers.length; i++) {
  sep.push(+(sortedLayers[i].transform / sortedLayers[i - 1].transform).toFixed(4));
}

const out = {
  task: 't_w3_pb',
  direction: 'B',
  generatedUtc: new Date().toISOString(),
  prototype: 'docs/architecture/proto/cinematic-B/index.html',
  url: URL,
  qualitySwitch: 'quality=proof — volume buffer 1/4 res, 16 raymarch steps, 3 light steps, 2 FBM octaves, 12 000 particles. Default (?quality=high) is 1/2 res, 40 steps, 5 light steps, 3 octaves, 60 000 particles.',
  host: { renderer: rendererName, chromeArgs: CHROME_ARGS, deviceScaleFactor: 1, appliedDpr: dpr },
  pageErrors, consoleErrors,
  authoredGrainSigma,
  layers, layerParallaxPairwiseSeparation: sep,
  frames,
  lightThroughType: { '1440': swing('1440'), '390': swing('390') },
  maxChromaAllFrames255: globalMaxChroma,
  thresholdsFromDirectionB: {
    'CQ-01 first-fold luma p99-p1': '>= 0.85 @1440, >= 0.80 @390',
    'CQ-02 flat-fill ratio (64px tiles, sigma < 0.01, text tiles excluded)': '<= 0.15 @1440, <= 0.20 @390',
    'CQ-03 parallax layers': '>= 3 layers, pairwise separation >= 1.35x',
    'CQ-04a ground swing in the name box': '>= 0.12 @1440 / >= 0.10 @390; max p95 ground rel. luminance <= 0.17',
    'CQ-04b glyph-area particle coverage': '<= 0.05 at t=0, >= 0.45 at t=1.45',
    'CQ-06 grain sigma': 'within [0.010, 0.030]',
    'CQ-10 max chroma': '<= 2/255 over all non-gold pixels',
  },
};

await fs.writeFile(path.join(OUT, 'measurements.json'), JSON.stringify(out, null, 2));
process.stdout.write(`\nwrote ${path.join(OUT, 'measurements.json')}\n`);
process.stdout.write(`pageErrors=${pageErrors.length} consoleErrors=${consoleErrors.length} maxChroma=${globalMaxChroma}/255\n`);
if (pageErrors.length) { for (const e of pageErrors) process.stdout.write(`  PAGEERROR ${e}\n`); }
if (consoleErrors.length) { for (const e of consoleErrors) process.stdout.write(`  CONSOLE ${e}\n`); }
