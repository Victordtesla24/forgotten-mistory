/**
 * measure.mjs — CQ instruments run on the captured PNGs, not on the running page.
 * The judge scores numbers taken off the same pixels they look at.
 *
 *   node docs/architecture/proto/cinematic-A/measure.mjs
 *
 * Writes docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-A/measurements.json
 */
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = '/root/forgotten-mistory';
const OUT  = path.join(ROOT, 'docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-A');
const cap  = JSON.parse(readFileSync(path.join(OUT, 'capture.json'), 'utf8'));

const REC601 = [0.2126, 0.7152, 0.0722];

async function loadRGB(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, ch: info.channels };
}
function lumaPlane({ data, w, h, ch }) {
  const L = new Float32Array(w * h);
  let maxChroma = 0;
  for (let i = 0, p = 0; p < w * h; p++, i += ch) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const c = Math.max(r, g, b) - Math.min(r, g, b);
    if (c > maxChroma) maxChroma = c;
    L[p] = (REC601[0] * r + REC601[1] * g + REC601[2] * b) / 255;
  }
  return { L, maxChroma };
}
function percentile(L, q) {
  const hist = new Uint32Array(1024);
  for (let i = 0; i < L.length; i++) hist[Math.min(1023, Math.max(0, Math.round(L[i] * 1023)))]++;
  const target = q * L.length;
  let acc = 0;
  for (let b = 0; b < 1024; b++) { acc += hist[b]; if (acc >= target) return b / 1023; }
  return 1;
}
function tileStats(L, w, h, size, exclude) {
  let total = 0, flat = 0;
  const flatTiles = [];
  for (let ty = 0; ty + size <= h; ty += size) {
    for (let tx = 0; tx + size <= w; tx += size) {
      if (exclude && exclude(tx, ty, size)) continue;
      let s = 0, s2 = 0;
      for (let y = ty; y < ty + size; y++)
        for (let x = tx; x < tx + size; x++) { const v = L[y * w + x]; s += v; s2 += v * v; }
      const n = size * size, mean = s / n;
      const sd = Math.sqrt(Math.max(0, s2 / n - mean * mean));
      total++;
      if (sd < 0.01) { flat++; flatTiles.push([tx, ty, +sd.toFixed(5)]); }
    }
  }
  return { total, flat, ratio: total ? +(flat / total).toFixed(4) : 0, sample: flatTiles.slice(0, 6) };
}
/** grain sigma: high-pass residual (pixel − 3×3 mean) inside the flattest 128×128 window. */
function grainSigma(L, w, h) {
  const S = 128, step = 64;
  let best = null;
  for (let ty = 0; ty + S <= h; ty += step) {
    for (let tx = 0; tx + S <= w; tx += step) {
      let ls = 0, ls2 = 0, hs = 0, hs2 = 0, n = 0;
      for (let y = ty + 1; y < ty + S - 1; y++) {
        for (let x = tx + 1; x < tx + S - 1; x++) {
          let m = 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) m += L[(y + dy) * w + (x + dx)];
          m /= 9;
          const v = L[y * w + x], hp = v - m;
          ls += m; ls2 += m * m; hs += hp; hs2 += hp * hp; n++;
        }
      }
      const lowSd  = Math.sqrt(Math.max(0, ls2 / n - (ls / n) ** 2));
      const highSd = Math.sqrt(Math.max(0, hs2 / n - (hs / n) ** 2));
      // the 3×3 mean itself removes ~2/3 of white-noise energy; restore it:
      //   var(x − mean3x3) = var(x) · (1 − 1/9)  ⇒  sigma_true = highSd / sqrt(8/9)
      const sigma = highSd / Math.sqrt(8 / 9);
      if (!best || lowSd < best.lowSd) best = { tx, ty, lowSd: +lowSd.toFixed(5), sigma: +sigma.toFixed(5) };
    }
  }
  return best;
}
/** CQ-15 proxy: horizontal vs vertical gradient energy inside the bright mask. */
function anisotropy(L, w, h, thr = 0.72) {
  let eh = 0, ev = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (L[y * w + x] < thr) continue;
    eh += Math.abs(L[y * w + x + 1] - L[y * w + x - 1]);
    ev += Math.abs(L[(y + 1) * w + x] - L[(y - 1) * w + x]);
    n++;
  }
  return { bright_px: n, h_energy: +eh.toFixed(2), v_energy: +ev.toFixed(2),
           anisotropy: n ? +(eh / Math.max(ev, 1e-6)).toFixed(3) : null };
}
function rectMean(L, w, h, [x0, y0, x1, y1]) {
  let s = 0, n = 0, mx = 0;
  for (let y = Math.max(0, Math.round(y0)); y < Math.min(h, Math.round(y1)); y++)
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(w, Math.round(x1)); x++) {
      const v = L[y * w + x]; s += v; n++; if (v > mx) mx = v;
    }
  return { mean: n ? +(s / n).toFixed(4) : null, max: +mx.toFixed(4), px: n };
}
/**
 * Ink-only mean inside the H1 box. The rect mean is dominated by the black
 * between the letters, which is why it barely moves across the sweep; this
 * measures only pixels that are actually glyph ink, which is what CQ-04 means
 * by "H1 glyph luma".
 */
function inkMean(L, w, h, [x0, y0, x1, y1], thr = 0.14) {
  let s = 0, n = 0, mx = 0;
  for (let y = Math.max(0, Math.round(y0)); y < Math.min(h, Math.round(y1)); y++)
    for (let x = Math.max(0, Math.round(x0)); x < Math.min(w, Math.round(x1)); x++) {
      const v = L[y * w + x];
      if (v < thr) continue;
      s += v; n++; if (v > mx) mx = v;
    }
  return { ink_mean: n ? +(s / n).toFixed(4) : null, ink_max: +mx.toFixed(4), ink_px: n };
}
function corners(L, w, h) {
  const S = 96;
  const box = (x, y) => rectMean(L, w, h, [x, y, x + S, y + S]).mean;
  const c = rectMean(L, w, h, [w / 2 - S / 2, h / 2 - S / 2, w / 2 + S / 2, h / 2 + S / 2]).mean;
  const cs = [box(0, 0), box(w - S, 0), box(0, h - S), box(w - S, h - S)];
  return { centre: c, corners: cs, mean_corner_over_centre: c ? +(cs.reduce((a, b) => a + b) / 4 / c).toFixed(4) : null };
}

const rows = [];
for (const f of cap.frames) {
  const file = path.join(ROOT, f.file);
  const img = await loadRGB(file);
  const { L, maxChroma } = lumaPlane(img);
  const p1 = percentile(L, 0.01), p99 = percentile(L, 0.99);
  rows.push({
    file: f.file, viewport: f.viewport, t: f.t, reduced: f.reduced,
    luma: { p1: +p1.toFixed(4), p99: +p99.toFixed(4), range: +(p99 - p1).toFixed(4) },
    max_chroma_255: maxChroma,
    flat_fill: tileStats(L, img.w, img.h, 64),
    grain: grainSigma(L, img.w, img.h),
    anisotropy: anisotropy(L, img.w, img.h),
    h1_ink: inkMean(L, img.w, img.h, f.h1),
    h1_rect: rectMean(L, img.w, img.h, f.h1),
    figure_rect: rectMean(L, img.w, img.h, f.figure),
    edge: corners(L, img.w, img.h),
  });
  process.stdout.write(`  measured ${path.basename(f.file)}\n`);
}

/** light-through-type: how far the H1 band's luma travels across the sweep. */
function sweepVariation(vp) {
  const set = rows.filter(r => r.viewport === vp && !r.reduced);
  const means = set.map(r => r.h1_rect.mean);
  const inks  = set.map(r => r.h1_ink.ink_mean);
  const maxes = set.map(r => r.h1_rect.max);
  return {
    viewport: vp,
    t: set.map(r => r.t),
    h1_rect_mean: means,
    h1_ink_mean: inks,
    h1_rect_max: maxes,
    rect_mean_range: +(Math.max(...means) - Math.min(...means)).toFixed(4),
    ink_mean_range: +(Math.max(...inks) - Math.min(...inks)).toFixed(4),
    max_range: +(Math.max(...maxes) - Math.min(...maxes)).toFixed(4),
  };
}

const out = {
  measured_at: new Date().toISOString(),
  source: 'docs/architecture/proto/cinematic-A/{index.html,atmosphere.glsl.js}',
  capture: {
    renderer: cap.meta.renderer, quality: cap.meta.quality, quality_detail: cap.meta.quality_detail,
    dpr: cap.meta.dpr, figureAsset: cap.meta.figureAsset,
    pageerrors: cap.pageerrors.length, external_requests: cap.external_requests.length,
    consoleErrors: cap.consoleErrors,
    render_ms: cap.frames.map(f => ({ file: path.basename(f.file), ms: f.render_ms })),
  },
  declared: { dust_layers: cap.meta.layers, grain_sigma_declared: cap.meta.grainSigma, grain_hz: cap.meta.grainHz },
  words_rendered: cap.meta.words,
  frames: rows,
  light_through_type: [sweepVariation('1440x900'), sweepVariation('390x844')],
  summary: {
    max_chroma_255_over_all_frames: Math.max(...rows.map(r => r.max_chroma_255)),
    min_luma_range: Math.min(...rows.map(r => r.luma.range)),
    max_flat_fill_ratio: Math.max(...rows.map(r => r.flat_fill.ratio)),
    grain_sigma_range: [Math.min(...rows.map(r => r.grain.sigma)), Math.max(...rows.map(r => r.grain.sigma))],
    anisotropy_range: [Math.min(...rows.map(r => r.anisotropy.anisotropy ?? Infinity)),
                       Math.max(...rows.map(r => r.anisotropy.anisotropy ?? 0))],
    corner_over_centre_range: [Math.min(...rows.map(r => r.edge.mean_corner_over_centre)),
                               Math.max(...rows.map(r => r.edge.mean_corner_over_centre))],
  },
};
writeFileSync(path.join(OUT, 'measurements.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out.summary, null, 2));
console.log(JSON.stringify(out.light_through_type, null, 2));
