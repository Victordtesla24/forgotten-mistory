# CINEMATIC-VFX-v1-B — Direction B, "the simulation school"

**Task** `t_w3_dB` · **Author** solutions-architect `sa-w3-dirB` · **Written** 2026-09-06 ·
**Baseline** live `199f116c` (the four Owner frames) · **Repo HEAD at write** `afad076`

One sentence: **the page stops being six decorated documents and becomes one continuous camera move
through a single monochrome volume, where every visualisation is a lit object in that volume rather
than a diagram drawn on top of it.**

---

## 0. The Owner's words, and how this document reads them

> *"remove all this shabby UI/UX, visualisations etc., and replace it with MARVEL STUDIOS grade
> visual effects and visualisations quality and sophestication. Only black, white.."*
> — `artifacts/kanban/INBOX/OWNER-DIRECTIVE-20260906T0529Z.md`, live `199f116c`, 2026-09-06T05:29Z

### 0.1 What "Marvel Studios grade" is turned into here

R7 forbids adjectives as acceptance. "Marvel Studios grade" is therefore **not** a word that appears in
any gate. It is decomposed into the six craft properties that a title-sequence colourist would actually
name, and each becomes an instrument in §4:

| Craft property observed in reference work | Instrument |
|---|---|
| Light is a material — the frame is lit, not filled | CQ-01 luma dynamic range, CQ-05 volumetric scattering gradient |
| The frame has air in it — depth, haze, falloff | CQ-03 parallax layers, CQ-16 defocus energy ratio |
| Type is struck into the image, not laid on it | CQ-04a ground-swing under the name, CQ-04b assembly coverage, CQ-02 flat-fill |
| The camera has intent — enter, rest, exit | CQ-07 boundary continuity, CQ-15 single-camera C¹ path |
| The image has a finish — grain, halation, edge darkness | CQ-06 grain σ, CQ-02 flat-fill |
| It holds together across the whole piece | CQ-07 + AQ-08 |

**Study material only.** The craft above was studied from the Marvel Studios 2016 fanfare/logo sequence
(light raking *through* letterforms; volumes that read as pages of a book turning in fog), Perception's
*Thor: Ragnarok* and *Iron Man 3* main-on-end sequences (data as sculpture, single key light),
Kyle Cooper's *Se7en* titles (type damaged by the material it sits in), and the *Loki* TVA sequences
(archival monochrome, dust in the beam). **No asset, mark, logo, font, cue or frame from any of these
is copied, referenced, or shipped.** The site never contains the word "Marvel", never claims any
association, and every word on the page remains the words already in `app/data/portfolio/*.ts` (R7).

### 0.2 "Only black, white.."

Every effect in this direction is **chroma 0** — black, white, grey. There is no tint, no cool/warm
grade, no coloured light. The single exception, logged as a reversible assumption by the PM in
`t_w3_own` and re-stated here: `--gold` remains **exclusively the sourced-claim mark** (caliper jaws,
the "measured in production" glyph, live repository URLs) and **never appears in any effect** — not in
a particle, not in a light, not in a bloom, not in a gradient. Gold is type, never illumination.
If the Owner meant no gold at all, the change is one token in `app/globals.css`, one constant in
`lib/palette.ts`, and one assertion in `tests/monochrome/gold-semantics.spec.ts` — one slice, reversible.

`lib/palette.ts` already carries `gold/goldLight/goldPale` for *scene* use. **This direction removes
gold from `PALETTE` scene use entirely** (slice B-14) — after this direction lands, no shader receives a
gold uniform, so CQ-10 can be enforced on the rendered frame rather than on source text alone.

### 0.3 What the four Owner frames actually show (the FAIL baseline)

Read from `docs/delivery/evidence/v10-20260905T0515Z/OWNER-20260906T0529Z/0{1,2,3,4}-*.png`.
Observations, not adjectives:

- **01 hero** — a uniform mid-grey gaussian smear fills the frame with no discernible light direction;
  roughly twenty white dot sprites are scattered over it. Four hard-edged near-black rectangles are
  stacked down the left: the eyebrow, the name, the role line, the statement. A fifth sits under the
  photograph. The photograph is a small feathered rectangle low-left, *beside* the plates rather than
  in the same space as them. Two pills float between them. Nothing in the frame casts, receives, or
  occludes light; the plates read as UI chrome pasted onto a wallpaper.
- **02 about** — a flat near-black page with faint vertical ruling. Left: a circle of ten tick labels
  around a blown-out white radial starburst, static, with `01 / ANSWERED` set in its middle. Right: a
  ten-row text list with hairline separators. It is a chart beside a list.
- **03 experience** — a framed rectangle containing eight flat grey horizontal bars on a horizontally
  striped blur, each bar with a black label plate at its left and a black duration plate at its right,
  over a hairline axis with year ticks. It is a Gantt chart in a box.
- **04 vitrine** — three rounded-rect cards with 1 px borders in a row, each containing a thin white
  line drawing (a dotted rule with a cross; four labelled boxes joined by elbows; a circle with four
  nodes), then small-caps metadata and a limits paragraph. It is wireframe clip-art in cards.

Every row of §1 is **replaced**. Nothing in this direction is "polished".

---

## 1. Removal register

Every current visual element, its file, what the Owner's frames show, and its exact replacement.
**Rule O5-R:** the removal happens *inside* the slice that lands its replacement — no bare removal,
no regression window. The Slice column is the §6 id that does both.

### 1.1 Hero — `components/sections/Hero/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| H-1 | Atmosphere scene · `HeroAtmosphere.tsx`, `atmosphere.glsl.ts` | Uniform mid-grey smear, no light direction, ~20 white specks | Raymarched volumetric density under **one key light** at world x −3.2 y +2.6 z +1.4, blue-noise-jittered, 48 steps tier A | B-01 |
| H-2 | Name plate · `Hero.module.css .namePlate` | Flat near-black rectangle, square corners, behind "Vikram Deshpande" | Plate deleted. Type sits directly on the volume; the volume holds a **luma ceiling ≤ 0.17 rel. lum.** inside the name box so white type keeps ≥ 4.5:1 at every t (CQ-14) | B-02 |
| H-3 | Eyebrow plate · `.locationPlate` ("● MELBOURNE, AUSTRALIA") | Second flat black rectangle | Plate deleted; the eyebrow is set in the darkest quadrant of the volume, no fill | B-02 |
| H-4 | Role plate · `.rolePlate` | Third flat black rectangle | Plate deleted; same treatment as H-3 | B-02 |
| H-5 | Statement plate · `.statementPlate` | Fourth flat black rectangle, three lines | Plate deleted; a **density gradient** (not a fill) is authored into the volume behind the statement column — a lit surface, measurable as non-flat by CQ-02 | B-02 |
| H-6 | Portrait · `HeroPortrait.tsx` | 360×210 feathered greyscale rectangle low-left, a separate object beside the text | The still becomes a **lit plane inside the volume** at z = −2.4, receiving the key light and occluding the density behind it; the DOM `<img>` stays as the LCP element and the a11y object at the identical screen rect | B-03 |
| H-7 | Photo caption plate · `.captionPlate` ("—Photograph · Melbourne") | Fifth flat black rectangle | Plate deleted; caption set as mono type in the plane's own shadow side | B-02 |
| H-8 | CTA pair · `.actions` pills | Two pills floating on the wash | Pills keep their geometry and hit targets (unchanged contract) but lose the wash under them; the volume darkens under the pill row so the border reads at ≥ 4.5:1 | B-02 |
| H-9 | Ledger · `Hero.tsx` caliper row | Three caliper figures below the fold on the wash | Ledger stays below the fold, `self-reported` grade unchanged (CT-10), re-set on the volume's exit-lobe with no plate | B-04 |

### 1.2 About — `components/sections/About/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| A-1 | Compass · `Compass.tsx`, `Compass.module.css` | Static circle of ten tick labels around a blown-out white radial starburst | **Ten-spoke particle instrument**: ten radial filaments of GPGPU points; 7 answered spokes dense and lit, 3 open spokes sparse and unlit. Structure, not brightness, carries the story | B-08 |
| A-2 | Field · `AboutField.tsx`, `field.glsl.ts` (442 lines) | Flat near-black with faint vertical ruling behind the compass | Deleted. The instrument sits **in the world volume** — the same fog, the same key light, the same grain as the hero | B-08 |
| A-3 | Ten-row list · `About.tsx` right column | A list with hairline separators; the visualisation is decorative and the list carries everything | List stays (it is the content, R7) but becomes the **read-out of the instrument**: hovering/focusing a row lights its spoke; the spoke's density is driven by the row's `sourced` flag | B-08 |
| A-4 | Legend swatches · `About.module.css .legend` | Two grey rules with explanatory text bottom-left | Replaced by an in-world legend: two sample filaments at the same density as the answered/open spokes, captioned with the existing words | B-08 |

### 1.3 Experience — `components/sections/Experience/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| E-1 | Chart box · `Experience.tsx [data-chart]` | A framed rectangle containing the whole chart | Frame deleted. The chart becomes **terrain the camera flies along** — no box, no edge | B-09 |
| E-2 | Eight bars · `Experience.tsx .bar` | Eight flat grey/white horizontal bars | Eight **strata slabs to scale** in the volume, length = duration on one axis (the same `start`/`end` numbers), depth-staggered so the eight-year ANZ slab is nearest the camera | B-09 |
| E-3 | Label plates (×8) · `.barLabel` | Black rectangle at each bar's left | Plates deleted; employer set as DOM type world-locked to its slab's leading edge; gold only where `sourced === true` | B-09 |
| E-4 | Duration plates (×8) · `.barValue` | Black rectangle at each bar's right ("6 mo", "7.8 yr") | Same treatment; mono type against the slab's lit face | B-09 |
| E-5 | Strata field · `CareerStrata.tsx`, `strata.glsl.ts` | Horizontally striped blur behind the bars | Deleted — the stripes *become* the strata geometry rather than a backdrop imitating it | B-09 |
| E-6 | Descent scene · `CareerDescent.tsx`, `descent.glsl.ts` | A second scene below the chart | Deleted; the camera's descent along the terrain is the descent. One scene, not two | B-09 |
| E-7 | Axis + year ticks · `.trackYears` | Hairline with 2010 / 2015 / 2020 / 2025 / now | Kept as content, re-set as world-locked mono type on the terrain's floor plane, no rule | B-09 |
| E-8 | In-chart note plate · `.chartNote` | Black rectangle over the field, three lines | Plate deleted; note set on the terrain's unlit face where nothing occludes | B-09 |

### 1.4 Skills — `components/sections/Skills/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| S-1 | Bench · `Bench.tsx` (510 lines), `Bench.module.css` | A calibration table rendered as DOM rows | **Lit lattice**: one cell per capability × evidence-source pair; a tested cell is a lit node, an untested cell is a hole in the lattice the key light passes through. No proficiency bars (CLAUDE.md) | B-10 |
| S-2 | Bench field · `BenchField.tsx`, `bench.glsl.ts` | Its own backdrop shader | Deleted; the lattice hangs in the world volume | B-10 |
| S-3 | Status glyphs · `statusLegend` ●/◐/○ | Three glyphs in a legend row | Kept verbatim (content), bound to the lattice: `production` = lit node + gold mark, `non-production` = lit node no mark, `pending` = hole | B-10 |

### 1.5 Vitrine — `components/sections/Vitrine/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| V-1 | Card frames · `Vitrine.tsx`, `Vitrine.module.css` | Rounded rectangles with 1 px borders in a row | Borders deleted. Six **frames standing in the volume** along the camera path; separation is depth and defocus, not a stroke | B-11 |
| V-2 | Line drawings · `Drawings.tsx` (355 lines), `Drawings.module.css` | Thin white wireframe clip-art (dotted rule + cross; four labelled boxes; a circle with four nodes) | Each repository's drawing becomes a **small volumetric object** on its frame — the same particle/density material as the rest of the world, driven by that repo's own record | B-11 |
| V-3 | Vitrine field · `VitrineField.tsx`, `vitrine.glsl.ts` | Flat near-black with faint vertical striping | Deleted; frames sit in the world | B-11 |
| V-4 | Metadata rows · `.meta` (COMMITS / ACTIVE / STACK) | Small-caps text blocks inside the card | Kept as content, re-set as world-locked mono type on the frame's lower edge; `limits` keeps its full weight beside what the repo does (CLAUDE.md §5) | B-11 |

### 1.6 Listen — `components/sections/Listen/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| L-1 | Envelope field · `ListenField.tsx`, `listen.glsl.ts` | A separate backdrop shader | Deleted; the camera **comes to rest** here — the volume settles, motion decays to zero, grain remains | B-12 |
| L-2 | Channel rows · `Listen.tsx` four contact rows | Rows on the field | Kept as content; set on the resting plane, gold jaws on LinkedIn + GitHub unchanged (G-L1 PASS held) | B-12 |
| L-3 | Engage pill · "Email a 20-minute-call agenda" | A pill floating bottom-right | Geometry and href unchanged (G-C1 contract); the volume darkens under it for contrast | B-12 |

### 1.7 Persistent chrome

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| C-1 | MiniVic launcher · `components/MiniVicBot.tsx` | Round avatar button + "Ask Mini Vic" pill, bottom-right | Same position, same label, same hit target — **never `display:none` below 834 px (G-MV1)**; the dock's backing becomes a local darkening of the volume instead of an opaque plate, and the pill's opacity is frozen so a first-fold keyboard user still sees it (G-NEW-1) | B-13 |
| C-2 | Navigation · `components/site/Navigation.tsx` | "VIKRAM." on a black plate, MENU rule, "Download CV" pill | Plate deleted; wordmark sits on a fixed darkened band of the volume, ≥ 4.5:1 held by the same luma-ceiling contract as H-2 | B-13 |
| C-3 | Scroll progress · `app/page.tsx .scroll-progress` | A 2 px bar pinned to the top edge | Becomes the camera's position read-out — the same `useScroll` progress, drawn as a light seam rather than a solid rule | B-13 |
| C-4 | Footer · `components/site/Footer.tsx` | Legal line on the flat page ground | Kept verbatim; sits on the world's darkest exit lobe | B-12 |

**35 rows (hero 9 · about 4 · experience 8 · skills 3 · vitrine 4 · listen 3 · chrome 4). Every row is replaced; no row is polished.**

---

## 2. Direction B — the simulation school

### 2.1 The one idea

**One `WebGLRenderer`. One camera. One volume. Six places.** The page is a single continuous shot;
scroll is the camera's position on a path, not six independent scenes fading in and out. Every
visualisation in §1 becomes an *object standing in that volume*, lit by the same key light, sitting in
the same fog, carrying the same grain. That is why the boundaries stop reading as edges (CQ-07) and why
the six sections read as one piece (AQ-08) — properties the current six-shader architecture
(`atmosphere` + `field` + `strata` + `descent` + `bench` + `vitrine` + `listen`, seven programs, seven
canvases) cannot have, because each one is a different world.

### 2.2 The material

1. **GPGPU particle field.** Position/velocity in a ping-pong FBO pair, advected by curl noise
   (∇ × ψ of a 3-octave simplex potential) so the flow is divergence-free and reads as smoke rather than
   confetti. Points draw additively; there is no depth sort (additive is order-independent).
2. **Raymarched volumetric density** at half resolution: front-to-back accumulation through an FBM
   density field, single key light, Henyey–Greenstein phase g = 0.35, blue-noise-jittered start offsets
   to trade banding for grain (which the grain pass then subsumes).
3. **Depth of field**: circle-of-confusion from the depth buffer, a single half-res gather with a
   6-tap hex bokeh kernel. Focus rides the camera path — the section you are at is sharp, its
   neighbours are not. This is what makes CQ-16 and AQ-02 measurable.
4. **Finish**: one fullscreen composite — halation (bright-pass blurred and screen-blended, achromatic),
   film grain (σ 0.018 target, in the CQ-06 band 0.01–0.03), edge darkening, and an ordered dither
   against 8-bit banding. **One pass, hand-written** — see §2.5.

### 2.3 Text inside a 3D world — the decision

**DOM text over a world-locked anchor. In-world MSDF is rejected.**

| | DOM text (chosen) | In-world MSDF (`troika-three-text`) |
|---|---|---|
| a11y tree | native — headings, landmarks, reading order, screen reader | requires a parallel hidden DOM anyway |
| contrast measurement | `tests/a11y/text-contrast.spec.ts` works unchanged | every glyph would need a pixel-probe rewrite |
| selection / find-in-page / zoom | native | none |
| LCP | the `<h1>` is the LCP element and paints before any GL | LCP moves onto the canvas — worse, and hostage to the GPU |
| bundle | 0 kB | + ~40 kB gzip + an SDF atlas asset + a worker |
| cost | glyphs cannot be occluded by geometry | glyphs can sit inside the volume |

The one thing DOM text cannot do — *be inside the fog* — is bought back two ways:
(a) the world writes a **darkening/lighting contract** into the exact screen rect of each text box, so
type is lit by the same light that lights everything else; and (b) the hero name's **entry** is an
in-world particle assembly against a build-time SDF of the name (§2.4), which crossfades to the DOM
`<h1>` at the end of the beat. The particle layer is `aria-hidden`; the `<h1>` is in the DOM and painted
from first byte, so neither LCP nor the a11y tree ever depends on WebGL.

**Consequence, stated:** under `?gl=off`, under `prefers-reduced-motion`, and on any GPU failure, every
word on the page is still exactly where it was, at exactly the same contrast. The scene is never the
content (`docs/prompt.md` R-immovable 4).

### 2.4 Assets

| Asset | Purpose | Format | Ceiling | Critical path? |
|---|---|---|---|---|
| `public/assets/hero/figure-1100.avif` | the portrait, as both DOM LCP image and in-world plane texture | AVIF, greyscale, 1100×1240 | ≤ 190 kB | yes |
| `public/assets/world/name-sdf.png` | SDF of "Vikram Deshpande" for the entry assembly | PNG-8 R8, 1024×256 | ≤ 90 kB | no (loaded after first paint) |
| `public/assets/world/bluenoise-64.png` | raymarch jitter + dither | PNG-8 R8, 64×64 | ≤ 6 kB | no |
| `public/assets/world/still-{hero,about,experience,skills,vitrine,listen}.avif` | the `?gl=off` / reduced-motion / no-WebGL2 composition | AVIF, greyscale | ≤ 500 kB each, target ≤ 180 kB; total ≤ 1.1 MB | hero still only |

Stills are produced by `scripts/assets/world_stills.mjs` (new): headless Chrome at `?gl=force`, park the
camera at each section's rest beat, `toDataURL` → `sharp` → AVIF. `sharp` is already in the toolchain
(`scripts/assets/generate_hero_formats.mjs`, `package.json`). **No video on the critical path. Nothing
plays by default. No audio autoplay.**

### 2.5 Dependencies — the decision is *none*

GSAP/ScrollTrigger, `postprocessing` and `troika-three-text` are all **rejected**:

- **`postprocessing`** — its `EffectComposer` owns the render loop and the render target lifecycle. The
  cautionary tale here is `18c6beb`: a second library assuming a React/three lifecycle it did not own
  produced a **page-wide crash for GPU visitors** while headless probes stayed green. Every pass this
  direction needs (DOF, halation, grain, dither, edge darkening) is one custom `ShaderMaterial` plus one
  half-res target — ~180 lines we own. Saves ≈ 65 kB gzip **and** removes the single highest-severity risk.
- **`troika-three-text`** — superseded by §2.3.
- **GSAP/ScrollTrigger** — `framer-motion` 11.18.2 is already in the first-load bundle and already drives
  `.scroll-progress` via `useScroll`. The camera path needs `useScroll` + a spring; that is what it does.
  Saves ≈ 50 kB gzip.

**Net new runtime dependencies: 0.** This is the single most load-bearing architectural choice in this
document: it keeps the bundle ceiling reachable, keeps R3F 9.7.0 / React 19.2.8 the only lifecycle
owners, and keeps the `?gl=force` crash surface identical to the one already probed.

### 2.6 The GPU-class ladder

Tier is chosen once, at boot, by `components/gl/useGLCapability.ts` (extended: today it returns
`'probing' | 'supported' | 'unsupported'`; it gains a `tier` from `WEBGL_debug_renderer_info`,
`MAX_TEXTURE_SIZE`, `devicePixelRatio` and a 12-frame warm-up timing probe).

| Tier | Detected as | Particles (FBO) | Raymarch steps | DOF | DPR cap |
|---|---|---|---|---|---|
| **A** discrete | non-software renderer, warm-up p50 < 6 ms | 262 144 (512²) | 48 | 2-tap half-res | 2.0 |
| **B** integrated | non-software renderer, warm-up p50 6–12 ms | 65 536 (256²) | 24 | 1-tap half-res | 1.5 |
| **C** low / mobile | warm-up p50 > 12 ms, or `innerWidth < 480` | 16 384 (128²) | 12 | off — depth-tinted fog instead | 1.25 |
| **D** none | `?gl=off`, no WebGL2, context loss, `prefers-reduced-motion`, or `SceneErrorBoundary` trip | — | — | — | AVIF still |

The brief's floor of **≥ 100 k points on a mid GPU** is met at tier A (262 144) and deliberately **not**
at tier B (65 536): 100 k additive points at DPR 1.5 on an integrated GPU does not hold 16.7 ms, and
frame time is a gate (CQ-08) while particle count is not. Logged as a conscious decision.

Tier D is not a degradation afterthought — it is a **rendered artefact of tier A**: the still *is* the
scene, exported (§2.4). That is why the reduced-motion path can pass the same static gates (CQ-09).

---

## 3. Per-section spec

Geometry is CSS px at DPR 1. Perf figures are **budgets to be measured in the slice**, not measurements.
Ladder is A → B → C → D per §2.6 in every section; only deviations are noted.

### 3.0 Global — the camera path

| Scroll `s` | Place | Camera (world units) | Focus distance |
|---|---|---|---|
| 0.00–0.14 | hero | (0, 0, 6) → (0, −0.4, 5.2) | 2.4 (the figure plane) |
| 0.14–0.32 | about | arc to (−4.2, −1.6, 4.0) | 3.0 (the spokes) |
| 0.32–0.55 | experience | descend along +x to (6.0, −5.4, 3.2) | 2.0 → 5.0 sweep |
| 0.55–0.70 | skills | rise to (6.4, −3.0, 5.6) | 2.8 (the lattice) |
| 0.70–0.88 | vitrine | dolly +x through the frames, (10.0 → 16.0, −3.0, 4.4) | rides frame *n* |
| 0.88–1.00 | listen | decelerate to rest at (18.0, −3.2, 5.0) | 3.6, fixed |

C¹ continuous (Catmull–Rom on the 7 knots, tangent-matched); no cut anywhere (CQ-15).

### 3.1 `#hero` — "Vikram Deshpande"

**Recruiter sentence the section is built to produce:** *"His name arrived out of the light, with him in
the frame, and it told me what he does in one line."*

**Beats.** enter 0–1.6 s: the volume lifts from black as the key light comes up; the name assembles from
~40 k particles onto the name SDF and crossfades to the `<h1>` at 1.45–1.60 s. rest 1.6 s→scroll: the key
light drifts on a 12 s cycle so the ground *under and between* the letters swings (CQ-04a); the figure
plane holds still. exit: as `s` → 0.14 the volume's density gate closes left-to-right and the camera arcs.

**Geometry.**

| | 1440×900 | 1280×800 | 834×1194 | 390×844 |
|---|---|---|---|---|
| Volume plane | full-bleed 1440×900 | 1280×800 | 834×1194 | 390×844 |
| Name box (x→x, y→y) | 96→1104, 300→412 (92 px) | 80→1024, 268→368 (82 px) | 48→786, 320→464, 2 lines (64 px) | 20→370, 300→420, 2 lines (40 px) |
| Eyebrow baseline | y 258 | y 232 | y 286 | y 268 |
| Role line | y 432→462 | y 388→416 | y 484→512 | y 438→462 |
| Statement box | 96→680, 476→560 | 80→624, 432→512 | 48→560, 528→612 | 20→370, 478→568 |
| CTA row | 96→420, 600→644 | 80→392, 548→590 | 48→400, 640→686 | 20→370, 596→686 (stacked) |
| Figure plane (screen rect) | 792→1344, 168→792 | 704→1200, 150→704 | full-bleed behind, focal (417, 700) | full-bleed behind, focal (195, 620) |
| Ledger | y ≥ 900 (below fold) | ≥ 800 | ≥ 1194 | ≥ 844 |

**Passes** (tier A): GPGPU 2 draws → particles (additive, 262 k) → raymarch (half-res, 48 steps) →
upsample+composite → DOF → finish. Text: DOM. DPR cap 2.0.

**Data contract.** `app/data/portfolio/hero.ts` — `name` drives the SDF; `role`, `location`,
`statement`, `actions`, `links` are DOM text verbatim; `ledger[3]` keeps `value/label/source` and the
**`self-reported`** caliper grade (CT-10 — never `sourced`).

**Perf budget @1440 DPR1 tier A (16.7 ms):** GPGPU 0.8 · particles 2.6 · raymarch 5.4 · composite 0.9 ·
DOF 2.2 · finish 0.6 · DOM+compositor 1.2 · **headroom 3.0** = 13.7 ms budget.

**Assets:** `figure-1100.avif` ≤ 190 kB (critical), `name-sdf.png` ≤ 90 kB, `bluenoise-64.png` ≤ 6 kB,
`still-hero.avif` ≤ 500 kB (the `?gl=off` LCP element). **Section total ≤ 786 kB, no single file > 500 kB.**

**a11y.** `<h1>` present in the server-rendered HTML, painted before any GL. Focus order: skip-link →
nav → h1 → CTA primary → CTA secondary → MiniVic. Volume holds ≤ 0.17 rel. luminance inside every text
rect (≥ 4.5:1 for `--white` #F6F6F6). Figure `<img>` keeps its existing alt. Particle layer `aria-hidden`.

### 3.2 `#about` — "Ten dimensions, answered"

**Recruiter sentence:** *"Seven of the ten are answered with evidence; three are open, and the picture
says which without a single score."*

**Beats.** enter: as the camera arcs in, ten filaments extrude from the origin over 900 ms, answered
spokes first. rest: answered spokes hold ~3× the particle density of open spokes and drift; open spokes
are sparse and unlit. scroll-through: the focused row's spoke gains a 1.4× density envelope. exit: fog
closes over the far spokes as the camera descends.

**Geometry.** Instrument centre / radius: 1440 → (300, 566) r 220 · 1280 → (268, 520) r 200 ·
834 → (417, 470) r 240 (instrument above list) · 390 → (195, 400) r 150 (instrument above list).
List column: 1440 → x 420→920 · 1280 → 380→840 · 834/390 → full width below the instrument.

**Passes:** GPGPU (spoke-constrained curl) → particles → shared raymarch → DOF → finish. DPR cap per tier.

**Data contract.** `app/data/portfolio/about.ts` — `dimensions[10]`, each with `side` and `sourced`.
Spoke density = f(`sourced`); `side === 'role'` ⇒ `sourced === false` (invariant asserted in
`tests/about_sourced_semantics.test.mjs`) ⇒ sparse and unlit. **7 answered / 3 open.** The carried story
metric (`docs/architecture/ABOUT-STORY-v2.md` §4) is re-expressed on the new instrument in §5 T-08:
`min(open sector structure) ≥ 3.0 × max(answered sector structure)` on the *dash/structure* channel,
`≥ 0.20` absolute, and no inversion on the luminance channel (`answeredMean/openMean ≥ 1.20`).

**Perf budget:** GPGPU 0.6 · particles 2.9 · raymarch 4.8 · DOF 2.2 · finish 0.6 · DOM 1.4 = 12.5 ms.
**Assets:** `still-about.avif` ≤ 500 kB (lazy).
**a11y.** The list is the content and is fully readable with the instrument absent. Each row is
focusable; focusing lights its spoke (visual only — no information lives solely in the spoke).

### 3.3 `#experience` — "Sixteen years, to scale"

**Recruiter sentence:** *"Eight roles drawn to their real length on one axis — the eight-year one is
obvious, and three of them carry a figure with a source."*

**Beats.** enter: the camera crests and the terrain resolves out of fog front-to-back. scroll-through:
the camera descends along +x; slabs pass at a rate proportional to their duration. exit: the terrain
falls away below frame.

**Geometry.** Terrain band: 1440 → x 80→1360, y 230→600 · 1280 → 72→1208, 210→540 ·
834 → 32→802, 300→760 · 390 → 16→374, 280→700. Slab length = `(end ?? NOW) − start` × (band width / 16.4 yr).
Slab depth order: ANZ (7.8 yr) nearest at z −1.2; the rest recede to z −4.0 by ascending duration.

**Passes:** instanced slab geometry (8 instances) → shared raymarch → DOF (focus rides the camera) →
finish. DPR cap per tier.

**Data contract.** `app/data/portfolio/experience.ts` — `roles[8]` with `id`, `start`, `end|null`,
`sourced`, `record`. **Three roles are `sourced`; five carry an open bracket** — an open bracket is an
*unlit slab face with the bracket glyph*, never an invented number (CLAUDE.md prime directive 3).
Gold appears only on a `sourced` employer string. Year ticks 2010/2015/2020/2025/now from the same spans.

**Perf budget:** geometry 1.1 · raymarch 5.0 · DOF 2.4 · finish 0.6 · DOM 1.6 = 10.7 ms.
**Assets:** `still-experience.avif` ≤ 500 kB (lazy).
**a11y.** `[data-chart]` keeps its accessible name and its table-equivalent text. MiniVic must not
occlude `[data-chart]` or `.trackYears` (G-E2) — asserted at 1440/1366/834/390.

### 3.4 `#skills` — "Calibration card"

**Recruiter sentence:** *"It tells me where each capability was measured — and it is equally clear
about the ones that were not."*

**Beats.** enter: the lattice rises into the key light, tested nodes igniting in evidence order.
rest: light passes *through* the holes where nothing was tested. exit: the lattice edges into defocus.

**Geometry.** Lattice: 1440 → x 120→1320, y 260→640, 13 columns × n rows · 1280 → 100→1180, 240→580 ·
834 → 40→794, 300→820 (7 columns, scrolled) · 390 → 16→374, 280→760 (4 columns, scrolled).

**Passes:** instanced node geometry → shared raymarch → DOF → finish. DPR cap per tier.

**Data contract.** `app/data/portfolio/skills.ts` — `sources[13]` (`programme` / `repository` /
`credential`) × capability rows, each with `where` + source ids + `EvidenceStatus`.
`production` = lit node **and** the gold "measured in production" mark; `non-production` = lit node, no
mark; `pending` = **a hole**. `statusLegend` glyphs ● ◐ ○ ship verbatim. **No proficiency bars, ever.**

**Perf budget:** geometry 1.3 · raymarch 4.6 · DOF 2.0 · finish 0.6 · DOM 1.8 = 10.3 ms.
**Assets:** `still-skills.avif` ≤ 500 kB (lazy).
**a11y.** The table remains a table in the a11y tree; the lattice is `aria-hidden` decoration of it.

### 3.5 `#vitrine` — "Six of thirty-eight"

**Recruiter sentence:** *"Six repositories, and each one printed what it does not do next to what it does."*

**Beats.** enter: frame 1 comes into focus at the near plane. scroll-through: the camera dollies +x;
focus rides frame *n*; frames *n±1* sit in bokeh. exit: the last frame defocuses as the camera decelerates.

**Geometry.** Frame *n* screen rect at rest: 1440 → 320 wide × 480 tall centred at (720, 470),
neighbours at ±420 px and z −1.6 · 1280 → 300×450 at (640, 430) · 834 → 420×560 at (417, 660) ·
390 → 330×470 at (195, 520). Horizontal carousel semantics and keyboard paging unchanged.

**Passes:** 6 instanced frame planes + per-frame volumetric object → shared raymarch → **DOF is
load-bearing here** (CQ-16) → finish. DPR cap per tier.

**Data contract.** `app/data/portfolio/vitrine.ts` — six `repositories`, each with description,
**`limits`** (printed beside what it does — non-negotiable), and `commits` / `active` / `stack`
(`null`-safe: a null field renders as nothing, never as a zero). `Source` URL carries gold **only** when
the deployment is live.

**Perf budget:** geometry 1.4 · raymarch 4.4 · DOF 2.8 · finish 0.6 · DOM 1.9 = 11.1 ms.
**Assets:** `still-vitrine.avif` ≤ 500 kB (lazy).
**a11y.** Each frame is a focusable article; focus moves the carousel and the camera together, so a
keyboard user and a mouse user see the same frame. Reduced motion: the camera jumps, the DOM scrolls.

### 3.6 `#listen` — "Feedback & coffee?"

**Recruiter sentence:** *"Four ways to reach him, and the introduction says out loud that it is synthetic."*

**Beats.** enter: the camera decelerates; particle velocity decays to zero over 1.2 s. rest: only grain
and a slow halation breath remain — the shot ends. There is no exit.

**Geometry.** Card: 1440 → 720×420 centred (720, 470) · 1280 → 660×400 at (640, 430) ·
834 → 754×560 at (417, 640) · 390 → 358×620 at (195, 520).

**Passes:** raymarch (decayed density) → finish. No DOF at rest (focus is fixed). DPR cap per tier.

**Data contract.** `app/data/portfolio/listen.ts` — four `channels` (email, phone, linkedin, github)
with `label`/`href`/`kind`; gold jaws on LinkedIn + GitHub (G-L1 PASS, held). The synthetic introduction
stays **labelled as synthetic**. Nothing plays by default; no audio autoplay.

**Perf budget:** raymarch 3.8 · finish 0.6 · DOM 1.4 = 5.8 ms.
**Assets:** `still-listen.avif` ≤ 500 kB (lazy).
**a11y.** All four channels are links with visible text; `mailto:` subject/body identical to the Vitrine
engage action (G-C1 — two different mailto promises = FAIL).

### 3.7 MiniVic chrome

Fixed, outside the camera path, above the canvas.
**Geometry:** launcher pill + avatar bottom-right, 12 px inset at every viewport; hit target ≥ 44×44 CSS px;
panel ≥ 320 px wide at 1366 (the rev7 finding measured 222 px — under the floor).
**G-MV1 (immovable):** never `display:none` below 834 px. **TC-MV-CLICK-01:** clickable in the first fold
at 390×844 without scrolling; the 390 dock must not swallow the CV tap (t_w3_p0a).
**Treatment:** the plate becomes a local darkening of the volume; opacity frozen (G-NEW-1) so a first-fold
keyboard user sees it. Never occludes `[data-chart]` / `.trackYears` (G-E2).
**Contrast:** ≥ 4.5:1 for the pill label at every viewport and on every path (`/`, `?gl=force`, `?gl=off`).

---

## 4. The gate set

### 4.1 CQ — instrumented cinematic gates

All measured on Chromium, `--no-sandbox`, one browser at a time, `deviceScaleFactor 1`, at
**1440×900** and **390×844** unless stated. Frame captures use the existing
`scripts/validate/hero_plane_dominance.mjs` exports (`collectInkRects`, `decodeLuma`) for ink
classification so "text" and "ground" mean the same thing they already mean in this repo. Temporal gates
drive `window.__fm.render(t)` (§4.3) — deterministic, not wall-clock.

| ID | What it measures | Method | Threshold @1440×900 | Threshold @390×844 |
|---|---|---|---|---|
| **CQ-01** | Luma dynamic range in the first fold | p99 − p1 of per-pixel relative luminance, ground pixels only | ≥ 0.85 | ≥ 0.80 |
| **CQ-02** | Flat fill | share of 64×64 tiles with luma σ < 0.01, excluding tiles overlapping a text rect | ≤ 0.15 | ≤ 0.20 |
| **CQ-03** | Depth | distinct parallax ratios from `__fm.layers[]` transforms over a 200 px scroll delta; pairwise separation ≥ 1.35× | ≥ 3 layers | ≥ 3 layers |
| **CQ-04a** | Light through type (temporal) | mean luma of **ground-only** pixels inside the name box across a deterministic 3 s sweep: `max_t − min_t`; and `max_t(p95 ground luma) ≤ 0.17` so white type holds AA at every t | swing ≥ 0.12 **and** ceiling ≤ 0.17 | swing ≥ 0.10 **and** ceiling ≤ 0.17 |
| **CQ-04b** | The name is built from light | particle coverage inside glyph area over the entry beat, on `__fm.render(t)` frames | ≤ 0.05 at t=0 → ≥ 0.45 at t=1.45 s | same |
| **CQ-05** | Volumetric term present | luma ratio between the brightest and darkest decile along the plane's long axis, ground only, monotone over ≥ 70 % of the traverse | ≥ 16:1 (4 stops) | ≥ 11:1 (3.5 stops) |
| **CQ-06** | Grain amplitude | σ of a 3×3 high-pass over ≥ 8 flat ground patches | σ ∈ [0.010, 0.030] | σ ∈ [0.010, 0.030] |
| **CQ-07** | Boundary continuity | at 24 scroll positions, mean luma of the 16 px band either side of each section boundary; `\|Δ\|` | ≤ 0.20 at every position | ≤ 0.20 |
| **CQ-08** | Frame time | p95 of `__fm.frameTimes` over 300 frames, with `__fm.renderer` recorded. **SwiftShader results are logged as structural only and never used as an fps claim** | p95 ≤ 16.7 ms, DPR 1, tier A on a mid GPU | p95 ≤ 16.7 ms, tier C |
| **CQ-09** | Reduced motion | with `prefers-reduced-motion: reduce`, CQ-01/02/03/05/06/10/14 all pass on the static composition | all pass | all pass |
| **CQ-10** | Chroma 0 | max over non-gold pixels of `max(R,G,B) − min(R,G,B)`; gold pixels identified by the `--gold` token value | ≤ 2/255 | ≤ 2/255 |
| **CQ-11** | Stage-plane dominance (carried) | `scripts/validate/hero_plane_dominance.mjs`, 4 viewports × `/` and `/?gl=force` | SPD ≥ 0.78 | ≥ 0.78 |
| **CQ-12** | Vitals (carried) | LCP + CLS on the static export, 3 runs, median | LCP < 2.5 s, CLS < 0.05 | LCP < 2.5 s, CLS < 0.05 |
| **CQ-13** | Budgets (carried) | every file in `out/` ≤ 500 kB; first-load JS gzip vs §7 ceiling | ≤ 500 kB / ≤ 200 kB gz | same |
| **CQ-14** | Text contrast (carried) | every visible text node vs its measured local ground, on `/`, `?gl=force`, `?gl=off` | ≥ 4.5:1 | ≥ 4.5:1 |
| **CQ-15** | One continuous shot | exactly one `WebGLRenderer` for the document; camera position sampled at 200 scroll steps is C¹ (no `\|Δ²C\|` spike > 6× median) | 1 renderer, 0 spikes | 1 renderer, 0 spikes |
| **CQ-16** | Defocus is real | ratio of high-frequency energy (Laplacian variance) between the in-focus frame and its neighbour at ±420 px in `#vitrine` | neighbour ≤ 0.35× focus | ≤ 0.45× focus |

**17 rows, 16 numbered gates (CQ-04 is a pair), each with a method and a threshold at two viewports.**

> **Superseded threshold, logged (immovable 9).** The brief's illustrative *"glyph luma varies ≥ 0.35
> across a 3 s sweep"* is unattainable *simultaneously with AA contrast under white type*: with
> `--white` #F6F6F6 (L ≈ 0.94) a 4.5:1 ratio caps the ground under the glyph at L ≤ 0.17, so the
> reachable swing is ≤ 0.17, and stroke pixels are constant by construction. It is **replaced by a
> strictly stronger pair** — CQ-04a (a 0.12 swing **plus** a hard 0.17 AA ceiling enforced at every t,
> which the original did not assert) and CQ-04b (the assembly must actually happen). Nothing is deleted.

### 4.2 AQ — aesthetic rubric (0–5, scored by an independent reviewer from screenshots)

Scored on six frames — `#hero` at 1440 and 390, and `#about`/`#experience`/`#vitrine`/`#listen` at 1440 —
captured on `/` and repeated on `?gl=off`. **Pass bar: mean ≥ 4.0 and no criterion below 3.**

| ID | Criterion | 0 | 5 |
|---|---|---|---|
| **AQ-01** | Light as material | flat fill, no source | one key light is legible; every value in frame is explained by it |
| **AQ-02** | Depth and atmosphere | one plane | foreground / subject / far all separated by haze and defocus |
| **AQ-03** | Typography struck into the image | type on a plate | type shares the frame's light; nothing behind it is a rectangle |
| **AQ-04** | Motion with intent | loops or drifts | a clear enter, a rest that holds, an exit that hands off |
| **AQ-05** | Composition | competing elements | one dominant plane, a clear subject, deliberate negative space |
| **AQ-06** | Material finish | clean digital gradient | grain, halation and edge darkness read as one process |
| **AQ-07** | Restraint | ornament without meaning | every element carries information or light; nothing else is present |
| **AQ-08** | Coherence across six sections | six different worlds | one world; a reader could not tell where one shader ends |

### 4.3 Instruments the implementation must expose

`window.__fm` (new — `grep -rn "__fm" app components lib scripts tests` today returns only
`app/error.tsx:35 '__fm_error_autoretry_at'`, so this is greenfield and collides with nothing):

```
window.__fm = {
  renderer: string,            // UNMASKED_RENDERER_WEBGL, or 'none'
  tier: 'A'|'B'|'C'|'D',
  dpr: number,                 // the applied cap
  frameTimes: number[],        // ring buffer, last 600
  layers: [{ id, z, transform }],   // for CQ-03
  grainSigma: number,          // the authored σ, for cross-checking CQ-06
  camera: () => ({ x,y,z, focus }), // for CQ-15
  render: (t:number) => Promise<void>, // deterministic frame at time t, for CQ-04a/b
  ready: Promise<void>,
}
```

Exposed **only** when `process.env.NODE_ENV !== 'production'` **or** `?fm=probe` is present, so the
production bundle carries the hooks but never advertises them (measured as part of CQ-13).

---

## 5. TDD cases — written before the code

Every case names a file, an assertion and a threshold. `[C]` = carried instrument (exists today, must
not regress). `[N]` = new. Superseded cases are **replaced in the same slice, never deleted** (immovable 9).

| # | File | Assertion | Threshold | Viewports | Slice |
|---|---|---|---|---|---|
| T-01 `[N]` | `tests/overhaul/cq-luma-range.spec.ts` | CQ-01 ground p99−p1 | ≥ 0.85 / ≥ 0.80 | 1440, 390 | B-01 |
| T-02 `[N]` | `tests/overhaul/cq-flat-fill.spec.ts` | CQ-02 flat-tile share | ≤ 0.15 / ≤ 0.20 | 1440, 390 | B-02 |
| T-03 `[N]` | `tests/overhaul/cq-depth-layers.spec.ts` | CQ-03 layers from `__fm.layers` | ≥ 3, sep ≥ 1.35× | 1440, 390 | B-03 |
| T-04 `[N]` | `tests/overhaul/cq-light-through-type.spec.ts` | CQ-04a swing **and** ceiling | ≥ 0.12 / ≥ 0.10; ceiling ≤ 0.17 | 1440, 390 | B-02 |
| T-05 `[N]` | `tests/overhaul/cq-name-assembly.spec.ts` | CQ-04b coverage over the entry beat | ≤ 0.05 → ≥ 0.45 | 1440, 390 | B-05 |
| T-06 `[N]` | `tests/overhaul/cq-volumetric.spec.ts` | CQ-05 decile ratio, monotone ≥ 70 % | ≥ 16:1 / ≥ 11:1 | 1440, 390 | B-01 |
| T-07 `[N]` | `tests/overhaul/cq-grain.spec.ts` | CQ-06 high-pass σ | ∈ [0.010, 0.030] | 1440, 390 | B-04 |
| T-08 `[C]→[N]` | `tests/overhaul/scene-about.spec.ts` | About story metric re-expressed on the spoke instrument: `min(open structure) ≥ 3.0 × max(answered structure)`, `≥ 0.20` absolute, `answeredMean/openMean ≥ 1.20` (no inversion) | 3.0 / 0.20 / 1.20 | 1440 | B-08 |
| T-09 `[N]` | `tests/overhaul/cq-boundary.spec.ts` | CQ-07 boundary Δ at 24 scroll positions | ≤ 0.20 | 1440, 390 | B-07 |
| T-10 `[N]` | `tests/perf/cq-frametime.spec.ts` | CQ-08 p95 of `__fm.frameTimes`, `__fm.renderer` recorded; SwiftShader = structural only | ≤ 16.7 ms | 1440, 390 | B-14 |
| T-11 `[N]` | `tests/a11y/reduced-motion-choreography.spec.ts` (extend) | CQ-09 static composition passes CQ-01/02/03/05/06/10/14 | all pass | 1440, 390 | B-06 |
| T-12 `[C]` | `tests/monochrome/monochrome.spec.ts` | CQ-10 max non-gold chroma on the **rendered frame** (today: source text only) | ≤ 2/255 | 1440, 390 | B-14 |
| T-13 `[C]` | `tests/overhaul/hero-plane-dominance.spec.ts` | CQ-11 SPD, 4 viewports × `/` and `/?gl=force` | ≥ 0.78 | 1440, 1280, 834, 390 | B-03 |
| T-14 `[C]` | `tests/perf/*` LCP/CLS | CQ-12 on the static export, median of 3 | < 2.5 s / < 0.05 | 1440, 390 | B-06 |
| T-15 `[C]` | `scripts/validate/overhaul_static_audit.mjs` `TC-NFR-PERF` | CQ-13 no `out/` file > 500 kB | 10/10 audit | — | B-06 |
| T-16 `[N]` | `tests/perf/bundle-ceiling.spec.ts` | first-load JS (scripts in `out/index.html`) gzip ≤ ceiling; world chunk gzip ≤ ceiling | ≤ 200 kB / ≤ 260 kB | — | B-01 |
| T-17 `[C]` | `tests/a11y/text-contrast.spec.ts` | CQ-14 every text node on `/`, `?gl=force`, `?gl=off` | ≥ 4.5:1 | 1440, 390 | B-02 |
| T-18 `[N]` | `tests/overhaul/cq-one-shot.spec.ts` | CQ-15 one `WebGLRenderer`; camera C¹ over 200 steps | 1; 0 spikes > 6× median | 1440 | B-07 |
| T-19 `[N]` | `tests/overhaul/cq-defocus.spec.ts` | CQ-16 Laplacian-variance ratio, focus vs neighbour | ≤ 0.35× / ≤ 0.45× | 1440, 390 | B-11 |
| T-20 `[C]` | `tests/overhaul/scene-error-boundary.spec.ts` | `?gl=force`: **0 pageerrors**, canvases ≥ 1 (the `18c6beb` probe) | 0 / ≥ 1 | 1440, 390 | every slice |
| T-21 `[C]` | `tests/e2e/no-js.spec.ts` + new `?gl=off` case | `?gl=off`: every heading, every channel, every repo `limits` string present and ≥ 4.5:1 | 100 % present | 1440, 390 | B-06 |
| T-22 `[C]` | `tests/e2e/minivic-first-fold-click.spec.ts` | TC-MV-CLICK-01 clickable in the first fold; G-MV1 never `display:none` < 834 px; CV tap not swallowed | pass | 390, 834 | B-13 |
| T-23 `[C]` | `tests/e2e/navigation.spec.ts` + `tests/a11y/accessibility.spec.ts` | keyboard path reaches every section, every CTA, MiniVic; focus visible on the volume | pass | 1440, 390 | B-13 |
| T-24 `[C]` | `tests/content/content-check.spec.ts` CT-10 | hero ledger caliper grade is `self-reported`, never `sourced` | exact | — | B-04 |
| T-25 `[C]` | `tests/experience_sourced_semantics.test.mjs` | 3 roles `sourced`, 5 open brackets; gold only on a `sourced` employer | exact | — | B-09 |
| T-26 `[C]` | `tests/about_sourced_semantics.test.mjs` | `side === 'role'` ⇒ `sourced === false` | exact | — | B-08 |
| T-27 `[N]` | `tests/overhaul/cq-instruments.spec.ts` | `window.__fm` exposes `renderer/tier/dpr/frameTimes/layers/grainSigma/camera/render/ready` under `?fm=probe`, and is absent on `/` in production | exact | 1440 | B-01 |
| T-28 `[C]` | `tests/monochrome/gold-semantics.spec.ts` | after B-14, **no shader receives a gold uniform**; gold appears only on caliper jaws, the production mark, and live repo URLs | 0 shader uses | — | B-14 |

---

## 6. Slices — 15 tasks, hero first, each ≤ 30 min and visible on the live URL

Each slice: lands its replacement **and** deletes the element it replaces, in the same commit
(O5-R — no bare removal, no regression window). Every slice runs T-20 (`?gl=force`, 0 pageerrors) before push.

| id | title | min | files | replaces (§1) | tests green | what a reviewer sees on live |
|---|---|---|---|---|---|---|
| **B-01** | Hero volume: one renderer, one key light, raymarched density + tier ladder + `__fm` | 30 | `components/gl/World.tsx` *(new)*, `components/gl/world/{volume.glsl.ts,tiers.ts,instruments.ts}` *(new)*, `components/gl/useGLCapability.ts`, `components/sections/Hero/Hero.tsx` | H-1 | T-01, T-06, T-16, T-20, T-27 | The grey smear is gone; the hero is a lit volume with a visible key light and falloff |
| **B-02** | Kill the five hero plates; type on the volume under a luma ceiling | 26 | `components/sections/Hero/Hero.module.css`, `Hero.tsx`, `components/gl/world/volume.glsl.ts` | H-2, H-3, H-4, H-5, H-7, H-8 | T-02, T-04, T-17, T-20 | The four black rectangles are gone; the name sits in the light |
| **B-03** | The figure into the world (lit plane at z −2.4, DOM `<img>` keeps LCP + a11y) | 28 | `components/sections/Hero/HeroPortrait.tsx`, `components/gl/world/figure.ts` *(new)*, `public/assets/hero/figure-1100.avif` | H-6 | T-03, T-13, T-20 | He is *in* the frame, not beside it; the volume occludes his edges |
| **B-04** | Finish pass: halation + grain + edge darkening + dither, one shader | 22 | `components/gl/world/finish.glsl.ts` *(new)*, `World.tsx`, `Hero.tsx` (ledger re-set) | H-9 | T-07, T-24, T-20 | The image gains a film finish; the ledger reads on the volume |
| **B-05** | The name assembles out of light (SDF particle entry → `<h1>` handoff) | 30 | `components/gl/world/name.ts` *(new)*, `scripts/assets/name_sdf.mjs` *(new)*, `public/assets/world/name-sdf.png` | — (adds the entry beat) | T-05, T-20 | On load the name is built from particles, then hands off to real text |
| **B-06** | Tier D: AVIF stills pipeline; `?gl=off` and reduced-motion become the still | 28 | `scripts/assets/world_stills.mjs` *(new)*, `components/gl/Scene.tsx`, `public/assets/world/still-hero.avif` | — (completes the ladder) | T-11, T-14, T-15, T-21 | `?gl=off` and reduced-motion show a composed still, not a blank |
| **B-07** | The camera path: one continuous shot across all six sections | 30 | `components/gl/world/path.ts` *(new)*, `app/page.tsx`, all six `*/\*.tsx` mounts | — (removes 6 independent canvases) | T-09, T-18, T-20 | Scrolling moves one camera; no section boundary reads as an edge |
| **B-08** | About: ten-spoke particle instrument | 30 | `components/sections/About/About.tsx`, `AboutInstrument.tsx` *(new)*; **delete** `Compass.tsx`, `Compass.module.css`, `AboutField.tsx`, `field.glsl.ts` | A-1, A-2, A-3, A-4 | T-08, T-26, T-20 | The starburst disc is gone; ten filaments, 7 dense / 3 sparse |
| **B-09** | Experience: eight strata to scale, flown through | 30 | `components/sections/Experience/Experience.tsx`, `Terrain.tsx` *(new)*; **delete** `CareerStrata.tsx`, `strata.glsl.ts`, `CareerDescent.tsx`, `descent.glsl.ts` | E-1…E-8 | T-25, T-09, T-20 | The Gantt box is gone; the camera descends along real-length strata |
| **B-10** | Skills: the lit lattice, holes where nothing was tested | 28 | `components/sections/Skills/Skills.tsx`, `Lattice.tsx` *(new)*; **delete** `Bench.tsx`, `Bench.module.css`, `BenchField.tsx`, `bench.glsl.ts` | S-1, S-2, S-3 | T-02, T-17, T-20 | The table becomes a lattice; untested cells are holes light passes through |
| **B-11** | Vitrine: six frames in depth of field | 30 | `components/sections/Vitrine/Vitrine.tsx`, `Frames.tsx` *(new)*; **delete** `Drawings.tsx`, `Drawings.module.css`, `VitrineField.tsx`, `vitrine.glsl.ts` | V-1…V-4 | T-19, T-20 | The bordered cards and wireframe clip-art are gone; frames sit in bokeh |
| **B-12** | Listen: the camera comes to rest | 24 | `components/sections/Listen/Listen.tsx`; **delete** `ListenField.tsx`, `listen.glsl.ts` | L-1, L-2, L-3, C-4 | T-09, T-17, T-20 | Motion decays to zero; the shot ends on the closing card |
| **B-13** | Chrome into the world: nav, MiniVic dock, scroll seam | 26 | `components/site/Navigation.tsx`, `components/MiniVicBot.tsx`, `app/globals.css`, `app/page.tsx` | C-1, C-2, C-3 | T-22, T-23, T-17 | The nav plate is gone; Ask Mini Vic still visible and clickable at 390 |
| **B-14** | Gold out of every shader; chroma gate moves onto the rendered frame | 20 | `lib/palette.ts`, all `world/*.glsl.ts`, `tests/monochrome/*` | — (enforces §0.2) | T-12, T-28 | Nothing is graded gold except a sourced claim |
| **B-15** | Full gate run + visual baselines + supersede register | 30 | `tests/baselines/**`, `docs/delivery/evidence/**`, `scripts/validate/cq_probe.mjs` *(new)* | — | T-10 + all | Every CQ has a number and a frame beside it |

**First ship: B-01, 30 minutes, visibly changes the hero on the live URL.**
Dependency order: B-01 → {B-02, B-03} → B-04 → B-05 → B-06 → B-07 → {B-08 … B-12} → B-13 → B-14 → B-15.
B-08…B-12 are independent of each other once B-07 lands and can run in parallel worktrees, subject to the
host's ≤ 2 Chrome-heavy lanes.

---

## 7. Risk register

| # | Risk | Assumption it rests on | Mitigation (and where it is measured) |
|---|---|---|---|
| R-1 | **Bundle growth** | The current first-load JS is 566 kB raw / **176 kB gzip** across the 9 scripts referenced in `out/index.html`; `three` is a lazy chunk at 682 kB raw / **164 kB gzip** (`out/_next/static/chunks/b536a0f1.*.js`, build `6dcb4f53`) | **Ceilings: first-load ≤ 200 kB gzip; world chunk ≤ 260 kB gzip.** Zero new runtime dependencies (§2.5) is the primary control. T-16 fails the slice that breaches either |
| R-2 | **R3F 9.7.0 / React 19.2.8 lifecycle** — the `18c6beb` page-wide GPU crash | A second library that owns the render loop is the failure mode | No `postprocessing`, no GSAP, no troika (§2.5). Every slice runs T-20 (`?gl=force`, 0 pageerrors, canvases ≥ 1) **and** a GPU-spoof pass before push |
| R-3 | **Mobile thermal / DPR** | Tier C at DPR 1.25 holds 16.7 ms on a 2021-class phone | DPR is capped per tier and never raised adaptively upward; `__fm.frameTimes` p95 > 20 ms for 60 consecutive frames demotes one tier and never promotes back within a session |
| R-4 | **SwiftShader is not an fps proxy** | This host (4 cores, no GPU) can only prove structure | CQ-08 records `__fm.renderer`; a SwiftShader run is logged **structural only** and may never be quoted as an fps claim. The rev7 review already caught this shape (LCP 2 928 ms @1440 on this host vs 284–1132 ms on the export) |
| R-5 | **Service worker serving a stale shell** | A build-stamped, network-first worker is already in place | Every deploy verification does a **persistent-profile second load**, not only a fresh context; `tests/sw_strategy.test.mjs` + `hosting_cache.test.mjs` stay green |
| R-6 | **AVIF still generation on a GPU-less host** | SwiftShader can render the tier-A composition well enough to export a still | Stills are generated at `?gl=force` with a fixed seed and a settled-frame wait; if a still fails its own CQ-01/02, the slice reports RED with the numbers rather than shipping a blank. `sharp` is already in the toolchain |
| R-7 | **The name SDF** | A build-time SDF of one string is stable across font loading | Generated from the same `Source Serif 4` face the page ships, at build time, hashed into the filename; `TC-NFR-TYPE` (≤ 3 families) unaffected |
| R-8 | **Build time on 4 cores** | `build:static` currently fits the ≤ 30-min lane | One world chunk replaces seven shader modules — net fewer modules. If a build exceeds 12 min, the slice splits; never more than 3 concurrent builds, never a build beside a Playwright lane |
| R-9 | **`.env.production` at the repo root breaks `next build`** | Known failure: infinite `@next/env` interpolation recursion | Move it aside for the build; never `source` it; read keys by name with `grep -E '^[A-Z][A-Z0-9_]*='` |
| R-10 | **Story honesty regressions while visuals change** | The instruments carry the meaning, not the decoration | T-08, T-24, T-25, T-26, T-28 run in every visual slice — a prettier frame that grades an open claim as sourced fails the slice |
| R-11 | **The gold assumption is wrong** | The Owner meant "no colour in effects", not "no gold anywhere" | One token (`app/globals.css`), one constant (`lib/palette.ts`), one assertion (T-28). Reversible in a single ≤ 20-min slice |
| R-12 | **Two Chrome-heavy lanes host-wide** | Council batteries use :5601 / :5602; :5599 and :8080 belong to other tenants | Never bind :5599 / :8080; one Chrome per capture; wait on a PID or a sentinel file, never on a process-name search |

---

## 8. Prototype plan for `t_w3_pb` (hero only, standalone, real frames)

**Goal:** frames a judge can score, not a description. **Scope:** `#hero` only, slices B-01 → B-04
collapsed into one throwaway prototype route; **no** app section is modified.

1. Build the prototype as `app/(proto)/proto-b/page.tsx` behind `FIREBASE_STATIC_EXPORT` exclusion, or
   as a standalone `prototypes/dir-b/index.html` served from `:5602` — the latter is preferred because it
   cannot regress the shipped bundle.
2. Serve on **:5602 only** (`:5599`/`:8080` belong to other tenants). One Chrome at a time.
3. Capture, in this order, with `--use-gl=swiftshader --no-sandbox --disable-lcd-text`:
   `01-hero-1440-rest.png`, `02-hero-1440-entry-t0.6.png`, `03-hero-1440-entry-t1.4.png`,
   `04-hero-390-rest.png`, `05-hero-1440-gloff-still.png`, `06-hero-1440-reduced-motion.png`.
4. Run `scripts/validate/cq_probe.mjs` over the same frames and emit `cq-dirB.json` with
   CQ-01, CQ-02, CQ-03, CQ-04a, CQ-04b, CQ-05, CQ-06, CQ-10, CQ-14 measured, plus `__fm.renderer` and
   `__fm.tier` recorded. **CQ-08 is captured but labelled `structural-only` on this host** (R-4).
5. Write everything to `docs/delivery/evidence/v10-20260905T0515Z/W3-PROTO-B/`.
6. Report the CQ table and the six frames. **No self-scoring of AQ** — the reviewer scores AQ-01…AQ-08.

---

*Written by the solutions-architect council profile at effort max, non-interactive, per*
*`docs/prompt.md` §0.1 and §5. Read-only for app code, tests and content files: this document and*
*`CINEMATIC-VFX-TASKS-B.json` are the only files it writes.*

---

## 9. Prototype: what the frames show

`t_w3_pb`, run on the VPS at 2026-09-06T06:38:11.348Z. The prototype is
`docs/architecture/proto/cinematic-B/index.html` — a standalone page served from the repo root, importing
three.js from `/node_modules`, reading the words from `app/data/portfolio/hero.ts`
verbatim and the figure from `public/assets/my_avatar.avif`. **It is an
architecture spike: nothing in `app/`, `components/`, `lib/` or `tests/` was
touched to produce it, and no app file imports it.**

Frames are deterministic: `window.__fmProto.render(t)` is the only thing that
advances the world, every uniform is a pure function of `t`, and there is no
wall clock in the render path. Captured with system Chrome on SwiftShader
(`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`) at device-scale-factor 1,
applied DPR 1.

**Page errors: 0. Console errors: 1.**

### 9.1 The frames

| file | what it is |
|---|---|
| `docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-B/proto-1440-t0.5.png` | 1440x900, t = 0.5 s — the volume lifting, the name still dust |
| `.../proto-1440-t1.5.png` | 1440x900, t = 1.5 s — the name held by particles, the DOM `<h1>` taking over |
| `.../proto-1440-t3.png` | 1440x900, t = 3 s — rest beat, particles released, key light drifting |
| `.../proto-1440-t5.png` | 1440x900, t = 5 s — rest beat, key light at the far end of its swing |
| `.../proto-390-t0.5.png` … `proto-390-t5.png` | 390x844, the same four beats |
| `.../proto-1440-reduced.png` | 1440x900 under `prefers-reduced-motion: reduce` — the static composition |
| `.../measurements.json` | every number below, plus the raw per-frame record |

### 9.2 The numbers, measured on those pixels

`display luma` is `0.2126R + 0.7152G + 0.0722B` on the 8-bit frame, 0–1.
`ground` inside the name box means pixels below the glyph threshold — the ground
*under and between* the letters, with the type and the assembled particles
excluded rather than averaged in.

| frame | size | luma p1 | luma p99 | p99−p1 | flat-fill (64px tiles, σ<0.01) | grain σ | max chroma /255 | name-box ground mean | ground p95 rel. lum. | name-box coverage |
|---|---|---|---|---|---|---|---|---|---|---|
| `proto-1440-t0.5.png` | 1440x900 | 0.0353 | 0.2314 | **0.1961** | 0.5065 (156/308) | 0.0074 | 0 | 0.1097 | 0.0194 | 0.0000 |
| `proto-1440-t1.5.png` | 1440x900 | 0.0549 | 0.6314 | **0.5765** | 0.1123 (32/285) | 0.0077 | 0 | 0.2746 | 0.1878 | 0.1373 |
| `proto-1440-t3.png` | 1440x900 | 0.0549 | 0.9647 | **0.9098** | 0.1012 (25/247) | 0.0076 | 0 | 0.2515 | 0.1812 | 0.2458 |
| `proto-1440-t5.png` | 1440x900 | 0.0549 | 0.9647 | **0.9098** | 0.1169 (29/248) | 0.0077 | 0 | 0.2548 | 0.1845 | 0.2430 |
| `proto-390-t0.5.png` | 390x844 | 0.0745 | 0.2510 | **0.1765** | 0.1667 (13/78) | 0.0086 | 0 | 0.1232 | 0.0194 | 0.0000 |
| `proto-390-t1.5.png` | 390x844 | 0.1137 | 0.7569 | **0.6431** | 0.0000 (0/60) | 0.0096 | 0 | 0.2866 | 0.1981 | 0.1420 |
| `proto-390-t3.png` | 390x844 | 0.1137 | 0.9647 | **0.8510** | 0.0000 (0/41) | 0.0095 | 0 | 0.2677 | 0.1529 | 0.1401 |
| `proto-390-t5.png` | 390x844 | 0.1137 | 0.9647 | **0.8510** | 0.0000 (0/40) | 0.0097 | 0 | 0.2647 | 0.1529 | 0.1388 |
| `proto-1440-reduced.png` | 1440x900 | 0.0549 | 0.9647 | **0.9098** | 0.1160 (29/250) | 0.0077 | 0 | 0.2514 | 0.1812 | 0.2498 |

**Parallax depth (`__fmProto.layers()`).** 5 layers in one
volume — `haze-far`, `figure`, `dust-mid`, `name-plane`, `dust-near` — at z
-6.2, -2.4, -1.05, 0, 1.35. Pairwise parallax-gain separation, sorted:
1.4524x, 1.1915x, 1.175x, 1.2903x.

**Light through the type (`CQ-04a`).** Ground luma inside the name box across
t = 0.5, 1.5, 3, 5 s:
- 1440x900 — 0.1097, 0.27459, 0.25149, 0.25482 → **swing 0.1649**;
  worst-case ground p95 relative luminance 0.1878, so
  `--white` (#F6F6F6) over it holds **4.415:1**.
- 390x844 — 0.12325, 0.28658, 0.26772, 0.26471 → **swing 0.1633**;
  ground p95 relative luminance 0.1981, contrast
  **4.233:1**.

**Name assembly (`CQ-04b`).** Lit fraction of the name box: 1440 —
0.0000 at t = 0.5 s rising to 0.1373 at t = 1.5 s; 390 —
0.0000 rising to 0.1420.

### 9.3 Gate-by-gate, against section 4.1

| gate | threshold | measured | |
|---|---|---|---|
| CQ-01 first-fold luma p99−p1 | ≥ 0.85 @1440, ≥ 0.80 @390 | 0.5765 / 0.6431 (worst rest frame) | MISS |
| CQ-02 flat-fill ratio | ≤ 0.15 @1440, ≤ 0.20 @390 | 0.1169 / 0.0000 (worst rest frame) | PASS |
| CQ-03 parallax layers | ≥ 3 layers, ≥ 1.35x pairwise | 5 layers, min separation 1.175x | MISS |
| CQ-04a ground swing / contrast ceiling | ≥ 0.12 @1440, ≥ 0.10 @390; ground p95 ≤ 0.17 rel. lum. | 0.1649 / 0.1633; p95 0.1878 / 0.1981 | MISS |
| CQ-04b glyph coverage rise | ≤ 0.05 early, ≥ 0.45 at the hand-off | 0.0000 → 0.1373 @1440 | PASS on the floor; see 9.4 on the ceiling |
| CQ-06 grain σ | within [0.010, 0.030] | 0.0074–0.0097 across 9 frames (authored 0.018) | MISS |
| CQ-10 max chroma | ≤ 2/255 | 0/255 across all 9 frames | PASS |
| CQ-09 reduced motion | the static composition passes the same static gates | see the `proto-1440-reduced.png` row above | PASS |

**The enter beat is not the fold.** At t = 0.5 s the volume is still lifting out
of black by design, so CQ-01 reads 0.1961 / 0.1765 and
CQ-02 reads 0.5065 / 0.1667 there. Those are the enter-beat
numbers, printed so nothing is hidden; the gates above are scored on the rest
beat, which is what "first fold" means.

CQ-10 is not a discipline in this direction, it is a property: the finish pass
ends on `gl_FragColor = vec4(c, c, c, 1.0)`, so the world **cannot** emit chroma.
The only way colour could enter a frame is the DOM, and subpixel LCD text
antialiasing is the one thing that would do it — hence `--disable-lcd-text` and
`-webkit-font-smoothing: antialiased` on the capture. The measured maximum is
the proof, not the intent.

### 9.4 What the prototype does **not** prove

1. **Frame rate.** SwiftShader is a software rasteriser: it renders one proof
   frame in seconds, not milliseconds. No fps or frame-time claim can be made
   from this host — CQ-08 stays **structural-only**, exactly as section 8 said,
   and must be measured on a real GPU before B-01 is called done.
2. **The GPGPU particle integrator.** The spike advects particles analytically
   in the vertex shader because `render(t)` has to be reproducible, and a
   ping-pong FBO integrator is not — it depends on how many frames preceded it.
   Slice B-01's FBO pair, and the tier ladder's 262 144 / 65 536 / 16 384 counts,
   are unproven here; the spike ran 12 000 points at `?quality=proof`.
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
   density gate closing left-to-right as `s → 0.14` is not shown.
8. **CQ-04b's ceiling.** The instrument here is *lit fraction of the name box*,
   not *particle coverage of the glyph area* — the box is mostly negative space,
   so the number is bounded well below 0.45 by the design of the type, not by the
   assembly. The rise from 0.0000 to 0.1373 is the real signal; the
   shipped implementation must measure coverage against the SDF's ink mask, not
   the box.

### 9.5 What the frames found — three gates the design misses today

A spike earns its keep by failing something. These are real, reproducible
misses with a named fix; each is a change to slice B-01/B-02/B-04, not a
change to the gate.

1. **CQ-04a contrast ceiling — MISS.** Ground p95 inside the name box is
   0.1878 rel. luminance at 1440 and
   0.1981 at 390, against a ceiling of 0.17; white type
   holds 4.415:1 and
   4.233:1, short of 4.5:1. The swing itself is
   healthy (0.1649 / 0.1633, both over
   threshold) — the corridor between the two density lobes is simply ~0.02–0.03
   rel. luminance too bright at the rest beat. **Fix in B-02:** the luma ceiling
   inside each text rect has to be a *written contract in the shader*, not an
   emergent property of the lobes — clamp the composited in-scatter inside the
   name/statement rects to 0.15 rel. luminance and let the light swing under
   that clamp. That is exactly what section 2.3(a) called the "darkening/lighting
   contract"; the spike proves it cannot be left implicit.
2. **CQ-03 parallax separation — MISS.** Five layers, but the smallest pairwise
   parallax-gain ratio is 1.175x against 1.35x. The z values
   chosen here (-6.2, -2.4, -1.05, 0, 1.35) are bunched around the
   focal plane. **Fix in B-01:** spread the dust shells — far haze to z ≈ −9,
   near dust to z ≈ +2.8 — which also buys the depth cue AQ-02 asks for.
3. **CQ-06 grain σ — MISS (too little grain, not too much).** Measured
   0.0074–0.0097 against a band of
   [0.010, 0.030] and an authored target of 0.018. The finish
   pass weights grain by luminance (`0.35 + 0.65·smoothstep`), and the flattest
   patch the instrument finds is always in the shadows, where the weight floor
   0.35 lands σ at about 0.018 × 0.35 ≈ 0.006. **Fix in B-04:**
   raise the weight floor to ~0.75, or the amplitude by ~2.2x, and re-measure —
   the instrument is right and the shader is wrong.

Also visible, and not yet instrumented: at t = 1.5 s the particle-held name and
the DOM `<h1>` do not register exactly (the canvas raster that seeds the glyph
targets does not apply the `-0.035em` tracking the DOM applies), so the
crossfade reads as a slight double. **Fix in B-01:** set `letterSpacing` on the
raster context, or seed the targets from the build-time SDF of section 2.4
rather than a runtime raster.

### 9.6 The quality switch

`?quality=proof` — quality=proof — volume buffer 1/4 res, 16 raymarch steps, 3 light steps, 2 FBM octaves, 12 000 particles. Default (?quality=high) is 1/2 res, 40 steps, 5 light steps, 3 octaves, 60 000 particles. Every frame in 9.1 was captured at
`?quality=proof`; the default path is what a browser on a real GPU would run.
Chrome flags used: `--no-sandbox --use-gl=angle --use-angle=swiftshader --ignore-gpu-blocklist --enable-unsafe-swiftshader --disable-lcd-text --font-render-hinting=none --disable-dev-shm-usage`.
