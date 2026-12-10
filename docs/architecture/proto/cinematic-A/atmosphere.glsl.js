/**
 * atmosphere.glsl.js — the light model and the print stock for the Direction A
 * hero prototype (docs/architecture/CINEMATIC-VFX-v1-A.md §2.3, §2.4).
 *
 * Two passes, no `postprocessing` package, no new dependency:
 *   1. SCENE_FRAG      — shaft(N) -> dust(3, parallaxed) -> occlusion -> figure
 *                        -> glyph halation, at resolutionScale 0.50, into an RT.
 *   2. COMPOSITE_FRAG  — anamorphic streak -> halation -> sRGB -> grain -> vignette,
 *                        at full resolution, straight to the framebuffer.
 *
 * CHROMA IS 0 BY CONSTRUCTION. Every term below is a scalar density that becomes
 * a scalar luma; the only vec3 in the file is `vec3(l)` at the very end of each
 * pass. There is no colour channel that can drift (CQ-10). Gold is never sampled.
 */

export const PASSTHRU_VERT = /* glsl */`
precision highp float;
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/* Shared: value noise. Deterministic, seedable, no time source of its own. */
const NOISE = /* glsl */`
float hash21(vec2 p){
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p){
  float s = 0.0, a = 0.55;
  for (int i = 0; i < 3; i++){ s += a * vnoise(p); p *= 2.07; a *= 0.5; }
  return s;
}
`;

export const SCENE_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;

uniform vec2  uRes;         // render-target size, device px
uniform vec2  uViewport;    // css px
uniform vec4  uPlane;       // x0,y0,x1,y1  css px  (the dominant plane, §3.1)
uniform vec4  uFigure;      // x0,y0,x1,y1  css px
uniform vec4  uGlyphs[8];   // up to 8 measured glyph rects, css px (§2.2 layer 1)
uniform int   uGlyphCount;
uniform float uTime;
uniform float uKeyRise;     // 0.15 -> 1.0 across the enter beat, then breathes ±3%
uniform float uDolly;       // 0 -> 0.08 of plane height
uniform float uFocus;       // rack: 0 = figure sharp, 1 = far dust sharp
uniform int   uShaftSteps;  // 12 full / 8 proof
uniform int   uDustLayers;  // 3 full  / 2 proof
uniform vec3  uParallax;    // 1.00 / 0.42 / 0.17  (CQ-03: pairwise >= 1.8)
uniform vec2  uKeyPx;
uniform vec2  uKeyDir;
uniform vec3  uLightDir3;
uniform float uConeW0;
uniform float uConeSlope;
uniform float uShaftLen;
uniform sampler2D uFig;
uniform float uHasFig;
uniform float uTexAspect;
uniform float uReduced;

${NOISE}

const float PI = 3.14159265359;
const float HG_G = 0.55;                 // forward-scatter phase, §2.3

/* Analytic cone density at screen point p, depth z in [0,1]. */
float shaftDensity(vec2 p, float z, out float perpN){
  vec2  rel   = p - uKeyPx;
  float along = dot(rel, uKeyDir);
  vec2  perpv = rel - uKeyDir * along;
  float perp  = length(perpv);
  float halfW = uConeW0 + max(along, 0.0) * uConeSlope * (0.72 + 0.56 * z);
  perpN = perp / max(halfW, 1.0);
  float inCone = 1.0 - smoothstep(0.34, 1.0, perpN);
  float atten  = 1.0 / (1.0 + pow(max(along, 0.0) / uShaftLen, 1.8));
  float front  = step(0.0, along);
  // forward-scatter phase (Henyey-Greenstein) against the view axis
  vec3  sdir = normalize(vec3(perpv / max(halfW, 1.0), 0.85 + 1.7 * z));
  float ct   = clamp(dot(sdir, uLightDir3), -1.0, 1.0);
  float g2   = HG_G * HG_G;
  float hg   = (1.0 - g2) / pow(1.0 + g2 - 2.0 * HG_G * ct, 1.5) / (4.0 * PI);
  return inCone * atten * front * clamp(hg * 5.4, 0.25, 2.1);
}

/* Soft elliptical matte for the figure box — the occluder, and the figure's
   own feather into black. Nothing here is a rectangle fill. */
float figureMatte(vec2 p){
  vec2 c = (uFigure.xy + uFigure.zw) * 0.5;
  vec2 r = (uFigure.zw - uFigure.xy) * 0.5;
  float e = length((p - c) / max(r, vec2(1.0)));
  return 1.0 - smoothstep(0.62, 1.04, e);
}

/* Box SDF, used for the glyph-halation rects. */
float boxSDF(vec2 p, vec2 c, vec2 r){
  vec2 q = abs(p - c) - r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

void main(){
  // screen point in css px, y down from the top (matches getBoundingClientRect)
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uViewport;

  // camera dolly: 8 % of plane height, forward. Scales about the plane centre.
  vec2 pc = (uPlane.xy + uPlane.zw) * 0.5;
  p = pc + (p - pc) / (1.0 + uDolly);

  float planeH = max(1.0, uPlane.w - uPlane.y);

  /* ── 1. shaft: integrate the cone along the view ray ────────────────────── */
  float shaft = 0.0;
  float dustAcc = 0.0;
  float fm = figureMatte(p);
  float steps = float(uShaftSteps);
  for (int i = 0; i < 12; i++){
    if (i >= uShaftSteps) break;
    float z = (float(i) + 0.5) / steps;
    float perpN;
    float d = shaftDensity(p, z, perpN);

    /* ── 3. occlusion: the figure subtracts from every sample behind it.
           This is the term that makes the image read as depth: shafts pass
           behind the body, dust drifts in front of it. */
    d *= 1.0 - fm * 0.94 * step(0.55, z);

    /* ── 2. dust: N tileable value-noise layers, advected at different rates,
           parallaxed by uParallax so the layers separate under the dolly.
           Each is modulated by the shaft density at this depth — dust only
           lights where the shaft is. */
    float dust = 0.0;
    for (int k = 0; k < 3; k++){
      if (k >= uDustLayers) break;
      float par = uParallax[k];
      float sc  = mix(0.0042, 0.0125, float(k) / 2.0);
      vec2  off = vec2(uTime * (5.5 + 9.0 * float(k)), -uTime * (3.1 + 5.0 * float(k))) * par;
      // parallax: the layer's sample point shifts with dolly by its own rate
      vec2  q   = (p + off + uKeyDir * (z * 260.0 * par) - pc * uDolly * par * 3.0) * sc;
      float n   = fbm(q);
      n = pow(clamp(n, 0.0, 1.0), 2.1);
      // rack focus: near layers soften as focus moves to the far dust
      float sharp = 1.0 - abs(uFocus - float(k) / 2.0);
      dust += n * mix(0.55, 1.0, clamp(sharp, 0.0, 1.0)) * (0.42 / float(uDustLayers));
    }
    dustAcc += dust * d;
    shaft   += d;
  }
  shaft   /= steps;
  dustAcc /= steps;

  float L = shaft * 0.62 * uKeyRise + dustAcc * 1.55 * uKeyRise;

  /* ── 4. the figure, lit by the same key ────────────────────────────────── */
  if (uHasFig > 0.5){
    vec2 fsz = uFigure.zw - uFigure.xy;
    vec2 fuv = (p - uFigure.xy) / max(fsz, vec2(1.0));
    if (fuv.x > -0.02 && fuv.x < 1.02 && fuv.y > -0.02 && fuv.y < 1.02){
      float boxA = fsz.x / max(fsz.y, 1.0);
      vec2 tuv = fuv;
      if (uTexAspect > boxA) tuv.x = (fuv.x - 0.5) * (boxA / uTexAspect) + 0.5;
      else                   tuv.y = (fuv.y - 0.5) * (uTexAspect / boxA) + 0.5;
      tuv.y = 1.0 - tuv.y;                        // three flips Y on upload
      vec3  tex  = texture2D(uFig, clamp(tuv, 0.001, 0.999)).rgb;
      vec3  lin  = pow(tex, vec3(2.2));           // linearise before any light math
      float figL = dot(lin, vec3(0.2126, 0.7152, 0.0722));
      figL = pow(figL, 1.28);
      float perpN;
      float keyOnFig = shaftDensity(p, 0.55, perpN);
      // ambient keeps the body readable; the key does the modelling; the rim is
      // the shaft grazing the silhouette edge.
      float rim = smoothstep(0.55, 0.95, fm) * (1.0 - smoothstep(0.80, 1.02, fm)) * keyOnFig;
      figL *= (0.16 + 1.42 * keyOnFig * uKeyRise);
      figL += rim * 0.42 * uKeyRise;
      L = mix(L, max(L * 0.35, figL), fm);
    }
  }

  /* ── 5. glyph halation: the shaft's terminal glow registers where the
         letters actually are (§2.2 layer 1 — behind). ───────────────────── */
  float glyph = 0.0;
  for (int i = 0; i < 8; i++){
    if (i >= uGlyphCount) break;
    vec4 g = uGlyphs[i];
    vec2 c = (g.xy + g.zw) * 0.5;
    vec2 r = (g.zw - g.xy) * 0.5;
    float d = boxSDF(p, c, r);
    float perpN;
    float k = shaftDensity(c, 0.30, perpN);
    glyph += exp(-max(d, 0.0) / 34.0) * k;
  }
  L += glyph * 0.115 * uKeyRise / max(1.0, float(uGlyphCount)) * 3.4;

  L += 0.006;                                     // ambient — never a flat plate
  gl_FragColor = vec4(vec3(clamp(L, 0.0, 4.0)), 1.0);
}
`;

export const COMPOSITE_FRAG = /* glsl */`
precision highp float;
varying vec2 vUv;

uniform sampler2D uScene;
uniform vec2  uRes;
uniform float uTime;
uniform int   uStreakTaps;   // 9 full / 5 proof
uniform float uGrainSigma;   // 0.018
uniform float uGrainHz;      // 12

${NOISE}

const float BRIGHT = 0.72;   // §2.4 bright-mask threshold

float brightAt(vec2 uv){
  float l = texture2D(uScene, clamp(uv, 0.0, 1.0)).r;
  return max(l - BRIGHT, 0.0) / (1.0 - BRIGHT);
}

void main(){
  float base = texture2D(uScene, vUv).r;

  /* anamorphic streak: horizontal-only separable blur of the bright mask.
     This is the term CQ-15 measures as H/V energy anisotropy. */
  float streak = 0.0, wsum = 0.0;
  float sx = 3.1 / uRes.x;
  int half_ = uStreakTaps / 2;
  for (int i = -4; i <= 4; i++){
    if (i < -half_ || i > half_) continue;
    float fi = float(i);
    float w  = exp(-fi * fi / 5.2);
    streak += w * brightAt(vUv + vec2(fi * sx * 4.0, 0.0));
    wsum   += w;
  }
  streak /= max(wsum, 1e-4);

  /* halation: 5-tap radial blur of the same mask, added at 0.18 */
  float halo = 0.0;
  vec2 rr = 2.6 / uRes;
  halo += brightAt(vUv);
  halo += brightAt(vUv + vec2( rr.x * 3.0,  rr.y * 3.0));
  halo += brightAt(vUv + vec2(-rr.x * 3.0,  rr.y * 3.0));
  halo += brightAt(vUv + vec2( rr.x * 3.0, -rr.y * 3.0));
  halo += brightAt(vUv + vec2(-rr.x * 3.0, -rr.y * 3.0));
  halo /= 5.0;

  float l = base + streak * 0.22 + halo * 0.18;

  /* filmic shoulder — keeps the shaft core from clipping to a flat white */
  l = l / (1.0 + l * 0.42);
  l = clamp(l, 0.0, 1.0);

  /* linear -> sRGB, by hand: renderer.outputColorSpace is Linear so nothing
     else touches the value. The transfer is identical on all three channels,
     so R == G == B survives exactly (CQ-10). */
  float s = l <= 0.0031308 ? l * 12.92 : 1.055 * pow(l, 1.0 / 2.4) - 0.055;

  /* edge darkness: cos^4 falloff, corner 0.86 of centre (CQ-18 band). */
  vec2 q = (vUv - 0.5) * 2.0;
  float r  = clamp(length(q) * 0.70710678, 0.0, 1.0);
  float c4 = pow(cos(r * 0.78539816), 4.0);
  s *= 1.0 - 0.14 * (1.0 - c4) / 0.75;

  /* grain, in display space so the measured sigma is the specified sigma.
     Stepped at 12 Hz — a film-gate cadence, cheaper and truer than per-frame.
     uniform[-0.5,0.5] has sigma 0.288675, so scale to hit uGrainSigma exactly. */
  float gt = floor(uTime * uGrainHz);
  float n  = hash21(gl_FragCoord.xy + vec2(gt * 17.13, gt * 41.71)) - 0.5;
  s += n * (uGrainSigma / 0.28867513);

  gl_FragColor = vec4(vec3(clamp(s, 0.0, 1.0)), 1.0);
}
`;
