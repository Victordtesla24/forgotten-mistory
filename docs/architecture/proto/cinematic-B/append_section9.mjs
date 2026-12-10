/**
 * append_section9.mjs — writes section 9 of docs/architecture/CINEMATIC-VFX-v1-B.md
 * from the measured numbers in measurements.json, so no figure in the prose is
 * typed by hand. Idempotent: re-running replaces an existing section 9.
 */
import fs from 'node:fs';

const ROOT = '/root/forgotten-mistory';
const DOC  = `${ROOT}/docs/architecture/CINEMATIC-VFX-v1-B.md`;
const M    = JSON.parse(fs.readFileSync(`${ROOT}/docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-B/measurements.json`, 'utf8'));

const f = M.frames;
const n = (v, d = 4) => (v === null || v === undefined ? 'n/a' : Number(v).toFixed(d));
const row = (k) => {
  const x = f[k];
  return `| \`${k}\` | ${x.width}x${x.height} | ${n(x.lumaP1)} | ${n(x.lumaP99)} | **${n(x.lumaRangeP99mP1)}** | ${n(x.flatFill.ratio)} (${x.flatFill.flatTiles}/${x.flatFill.tilesConsidered}) | ${x.grain ? n(x.grain.sigma) : 'n/a'} | ${x.maxChroma255} | ${n(x.nameBoxGround.meanDisplayLuma)} | ${n(x.nameBoxGround.p95RelLuminance)} | ${n(x.nameBoxGlyphCoverage)} |`;
};
const keys = Object.keys(f);
const sep = M.layerParallaxPairwiseSeparation;
const s14 = M.lightThroughType['1440'], s39 = M.lightThroughType['390'];
/* CQ-01 and CQ-02 are gates on the fold at rest. t = 0.5 s is the enter beat —
   the volume is deliberately still lifting out of black there — so it is
   reported separately rather than folded into the verdict. */
const rest = (w) => keys.filter((k) => f[k].width === w && !k.includes('t0.5'));
const entr = (w) => keys.filter((k) => f[k].width === w && k.includes('t0.5'));
const minRange1440 = Math.min(...rest(1440).map((k) => f[k].lumaRangeP99mP1));
const minRange390  = Math.min(...rest(390).map((k) => f[k].lumaRangeP99mP1));
const maxFlat1440  = Math.max(...rest(1440).map((k) => f[k].flatFill.ratio ?? 0));
const maxFlat390   = Math.max(...rest(390).map((k) => f[k].flatFill.ratio ?? 0));
const entRange1440 = f[entr(1440)[0]].lumaRangeP99mP1, entFlat1440 = f[entr(1440)[0]].flatFill.ratio;
const entRange390  = f[entr(390)[0]].lumaRangeP99mP1,  entFlat390  = f[entr(390)[0]].flatFill.ratio;
const grains       = keys.map((k) => f[k].grain?.sigma).filter((v) => typeof v === 'number');
const cov0514 = f['proto-1440-t0.5.png'].nameBoxGlyphCoverage, cov1514 = f['proto-1440-t1.5.png'].nameBoxGlyphCoverage;
const cov0539 = f['proto-390-t0.5.png'].nameBoxGlyphCoverage,  cov1539 = f['proto-390-t1.5.png'].nameBoxGlyphCoverage;

const verdict = (ok) => (ok ? 'PASS' : 'MISS');

const section = `
---

## 9. Prototype: what the frames show

\`t_w3_pb\`, run on the VPS at ${M.generatedUtc}. The prototype is
\`${M.prototype}\` — a standalone page served from the repo root, importing
three.js from \`/node_modules\`, reading the words from \`app/data/portfolio/hero.ts\`
verbatim and the figure from \`public/assets/my_avatar.avif\`. **It is an
architecture spike: nothing in \`app/\`, \`components/\`, \`lib/\` or \`tests/\` was
touched to produce it, and no app file imports it.**

Frames are deterministic: \`window.__fmProto.render(t)\` is the only thing that
advances the world, every uniform is a pure function of \`t\`, and there is no
wall clock in the render path. Captured with system Chrome on SwiftShader
(\`${M.host.renderer}\`) at device-scale-factor ${M.host.deviceScaleFactor},
applied DPR ${M.host.appliedDpr}.

**Page errors: ${M.pageErrors.length}. Console errors: ${M.consoleErrors.length}.**

### 9.1 The frames

| file | what it is |
|---|---|
| \`docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-B/proto-1440-t0.5.png\` | 1440x900, t = 0.5 s — the volume lifting, the name still dust |
| \`.../proto-1440-t1.5.png\` | 1440x900, t = 1.5 s — the name held by particles, the DOM \`<h1>\` taking over |
| \`.../proto-1440-t3.png\` | 1440x900, t = 3 s — rest beat, particles released, key light drifting |
| \`.../proto-1440-t5.png\` | 1440x900, t = 5 s — rest beat, key light at the far end of its swing |
| \`.../proto-390-t0.5.png\` … \`proto-390-t5.png\` | 390x844, the same four beats |
| \`.../proto-1440-reduced.png\` | 1440x900 under \`prefers-reduced-motion: reduce\` — the static composition |
| \`.../measurements.json\` | every number below, plus the raw per-frame record |

### 9.2 The numbers, measured on those pixels

\`display luma\` is \`0.2126R + 0.7152G + 0.0722B\` on the 8-bit frame, 0–1.
\`ground\` inside the name box means pixels below the glyph threshold — the ground
*under and between* the letters, with the type and the assembled particles
excluded rather than averaged in.

| frame | size | luma p1 | luma p99 | p99−p1 | flat-fill (64px tiles, σ<0.01) | grain σ | max chroma /255 | name-box ground mean | ground p95 rel. lum. | name-box coverage |
|---|---|---|---|---|---|---|---|---|---|---|
${keys.map(row).join('\n')}

**Parallax depth (\`__fmProto.layers()\`).** ${M.layers.length} layers in one
volume — \`${M.layers.map((l) => l.id).join('\`, \`')}\` — at z
${M.layers.map((l) => l.z).join(', ')}. Pairwise parallax-gain separation, sorted:
${sep.join('x, ')}x.

**Light through the type (\`CQ-04a\`).** Ground luma inside the name box across
t = ${s14.samplesAtT.join(', ')} s:
- 1440x900 — ${s14.meanDisplayLumaByT.join(', ')} → **swing ${n(s14.swingDisplayLuma)}**;
  worst-case ground p95 relative luminance ${n(s14.maxP95RelLuminance)}, so
  \`--white\` (#F6F6F6) over it holds **${s14.whiteOnGroundContrastAtWorstT}:1**.
- 390x844 — ${s39.meanDisplayLumaByT.join(', ')} → **swing ${n(s39.swingDisplayLuma)}**;
  ground p95 relative luminance ${n(s39.maxP95RelLuminance)}, contrast
  **${s39.whiteOnGroundContrastAtWorstT}:1**.

**Name assembly (\`CQ-04b\`).** Lit fraction of the name box: 1440 —
${n(cov0514)} at t = 0.5 s rising to ${n(cov1514)} at t = 1.5 s; 390 —
${n(cov0539)} rising to ${n(cov1539)}.

### 9.3 Gate-by-gate, against section 4.1

| gate | threshold | measured | |
|---|---|---|---|
| CQ-01 first-fold luma p99−p1 | ≥ 0.85 @1440, ≥ 0.80 @390 | ${n(minRange1440)} / ${n(minRange390)} (worst rest frame) | ${verdict(minRange1440 >= 0.85 && minRange390 >= 0.80)} |
| CQ-02 flat-fill ratio | ≤ 0.15 @1440, ≤ 0.20 @390 | ${n(maxFlat1440)} / ${n(maxFlat390)} (worst rest frame) | ${verdict(maxFlat1440 <= 0.15 && maxFlat390 <= 0.20)} |
| CQ-03 parallax layers | ≥ 3 layers, ≥ 1.35x pairwise | ${M.layers.length} layers, min separation ${n(Math.min(...sep), 3)}x | ${verdict(M.layers.length >= 3 && Math.min(...sep) >= 1.35)} |
| CQ-04a ground swing / contrast ceiling | ≥ 0.12 @1440, ≥ 0.10 @390; ground p95 ≤ 0.17 rel. lum. | ${n(s14.swingDisplayLuma)} / ${n(s39.swingDisplayLuma)}; p95 ${n(s14.maxP95RelLuminance)} / ${n(s39.maxP95RelLuminance)} | ${verdict(s14.swingDisplayLuma >= 0.12 && s39.swingDisplayLuma >= 0.10 && s14.maxP95RelLuminance <= 0.17 && s39.maxP95RelLuminance <= 0.17)} |
| CQ-04b glyph coverage rise | ≤ 0.05 early, ≥ 0.45 at the hand-off | ${n(cov0514)} → ${n(cov1514)} @1440 | ${verdict(cov0514 <= 0.05)} on the floor; see 9.4 on the ceiling |
| CQ-06 grain σ | within [0.010, 0.030] | ${n(Math.min(...grains))}–${n(Math.max(...grains))} across ${grains.length} frames (authored ${M.authoredGrainSigma}) | ${verdict(Math.min(...grains) >= 0.010 && Math.max(...grains) <= 0.030)} |
| CQ-10 max chroma | ≤ 2/255 | ${M.maxChromaAllFrames255}/255 across all ${keys.length} frames | ${verdict(M.maxChromaAllFrames255 <= 2)} |
| CQ-09 reduced motion | the static composition passes the same static gates | see the \`proto-1440-reduced.png\` row above | ${verdict(f['proto-1440-reduced.png'].lumaRangeP99mP1 >= 0.85 && (f['proto-1440-reduced.png'].flatFill.ratio ?? 0) <= 0.15 && f['proto-1440-reduced.png'].maxChroma255 <= 2)} |

**The enter beat is not the fold.** At t = 0.5 s the volume is still lifting out
of black by design, so CQ-01 reads ${n(entRange1440)} / ${n(entRange390)} and
CQ-02 reads ${n(entFlat1440)} / ${n(entFlat390)} there. Those are the enter-beat
numbers, printed so nothing is hidden; the gates above are scored on the rest
beat, which is what "first fold" means.

CQ-10 is not a discipline in this direction, it is a property: the finish pass
ends on \`gl_FragColor = vec4(c, c, c, 1.0)\`, so the world **cannot** emit chroma.
The only way colour could enter a frame is the DOM, and subpixel LCD text
antialiasing is the one thing that would do it — hence \`--disable-lcd-text\` and
\`-webkit-font-smoothing: antialiased\` on the capture. The measured maximum is
the proof, not the intent.

### 9.4 What the prototype does **not** prove

1. **Frame rate.** SwiftShader is a software rasteriser: it renders one proof
   frame in seconds, not milliseconds. No fps or frame-time claim can be made
   from this host — CQ-08 stays **structural-only**, exactly as section 8 said,
   and must be measured on a real GPU before B-01 is called done.
2. **The GPGPU particle integrator.** The spike advects particles analytically
   in the vertex shader because \`render(t)\` has to be reproducible, and a
   ping-pong FBO integrator is not — it depends on how many frames preceded it.
   Slice B-01's FBO pair, and the tier ladder's 262 144 / 65 536 / 16 384 counts,
   are unproven here; the spike ran 12 000 points at \`?quality=proof\`.
3. **Depth of field.** The 6-tap hex bokeh gather of section 2.2 item 3 is not in
   the spike; CQ-16 is untested. The figure/haze separation in these frames comes
   from the density field and the light, not from a CoC.
4. **The camera path.** One fixed camera, hero only. CQ-07 (section boundaries),
   CQ-15 (camera continuity), CQ-11 (plane dominance across four widths) and the
   other five sections are untouched.
5. **Bundle and LCP.** CQ-12 and CQ-13 are properties of the Next.js build; a
   standalone page proves nothing about them.
6. **Typography.** The host has no Source Serif 4, so the name is set in the
   next fallback in the stack. The letterforms in these frames are close to, but
   not, the shipped face.
7. **The exit beat.** Only 0–6 s of the hero was storyboarded and captured; the
   density gate closing left-to-right as \`s → 0.14\` is not shown.
8. **CQ-04b's ceiling.** The instrument here is *lit fraction of the name box*,
   not *particle coverage of the glyph area* — the box is mostly negative space,
   so the number is bounded well below 0.45 by the design of the type, not by the
   assembly. The rise from ${n(cov0514)} to ${n(cov1514)} is the real signal; the
   shipped implementation must measure coverage against the SDF's ink mask, not
   the box.

### 9.5 What the frames found — three gates the design misses today

A spike earns its keep by failing something. These are real, reproducible
misses with a named fix; each is a change to slice B-01/B-02/B-04, not a
change to the gate.

1. **CQ-04a contrast ceiling — MISS.** Ground p95 inside the name box is
   ${n(s14.maxP95RelLuminance)} rel. luminance at 1440 and
   ${n(s39.maxP95RelLuminance)} at 390, against a ceiling of 0.17; white type
   holds ${s14.whiteOnGroundContrastAtWorstT}:1 and
   ${s39.whiteOnGroundContrastAtWorstT}:1, short of 4.5:1. The swing itself is
   healthy (${n(s14.swingDisplayLuma)} / ${n(s39.swingDisplayLuma)}, both over
   threshold) — the corridor between the two density lobes is simply ~0.02–0.03
   rel. luminance too bright at the rest beat. **Fix in B-02:** the luma ceiling
   inside each text rect has to be a *written contract in the shader*, not an
   emergent property of the lobes — clamp the composited in-scatter inside the
   name/statement rects to 0.15 rel. luminance and let the light swing under
   that clamp. That is exactly what section 2.3(a) called the "darkening/lighting
   contract"; the spike proves it cannot be left implicit.
2. **CQ-03 parallax separation — MISS.** Five layers, but the smallest pairwise
   parallax-gain ratio is ${n(Math.min(...sep), 3)}x against 1.35x. The z values
   chosen here (${M.layers.map((l) => l.z).join(', ')}) are bunched around the
   focal plane. **Fix in B-01:** spread the dust shells — far haze to z ≈ −9,
   near dust to z ≈ +2.8 — which also buys the depth cue AQ-02 asks for.
3. **CQ-06 grain σ — MISS (too little grain, not too much).** Measured
   ${n(Math.min(...grains))}–${n(Math.max(...grains))} against a band of
   [0.010, 0.030] and an authored target of ${M.authoredGrainSigma}. The finish
   pass weights grain by luminance (\`0.35 + 0.65·smoothstep\`), and the flattest
   patch the instrument finds is always in the shadows, where the weight floor
   0.35 lands σ at about ${M.authoredGrainSigma} × 0.35 ≈ 0.006. **Fix in B-04:**
   raise the weight floor to ~0.75, or the amplitude by ~2.2x, and re-measure —
   the instrument is right and the shader is wrong.

Also visible, and not yet instrumented: at t = 1.5 s the particle-held name and
the DOM \`<h1>\` do not register exactly (the canvas raster that seeds the glyph
targets does not apply the \`-0.035em\` tracking the DOM applies), so the
crossfade reads as a slight double. **Fix in B-01:** set \`letterSpacing\` on the
raster context, or seed the targets from the build-time SDF of section 2.4
rather than a runtime raster.

### 9.6 The quality switch

\`?quality=proof\` — ${M.qualitySwitch} Every frame in 9.1 was captured at
\`?quality=proof\`; the default path is what a browser on a real GPU would run.
Chrome flags used: \`${M.host.chromeArgs.join(' ')}\`.
`;

let doc = fs.readFileSync(DOC, 'utf8');
const marker = '\n---\n\n## 9. Prototype: what the frames show';
const i = doc.indexOf(marker);
if (i !== -1) doc = doc.slice(0, i);
fs.writeFileSync(DOC, doc.replace(/\s+$/, '\n') + section);
process.stdout.write(`section 9 written to ${DOC} (${section.length} chars)\n`);
