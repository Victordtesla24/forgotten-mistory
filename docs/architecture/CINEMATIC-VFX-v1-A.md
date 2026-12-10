# CINEMATIC-VFX-v1-A — Direction A, the title-sequence school

> The page is one monochrome opening title sequence. Light is the material; every
> visualisation is an instrument standing in that light.
>
> **Author:** `sa-w3-dirA` (solutions-architect, effort max, docs/prompt.md §5).
> **Task:** `t_w3_dA`. **Written:** 2026-09-06. **Scope:** design only — this
> document edited no app code, no test and no content file (§9 Verification).
> **Independence:** `docs/architecture/CINEMATIC-VFX-v1-B.md` was not read.

---

## 0. The Owner's words, and how this document reads them

### 0.1 Verbatim (`artifacts/kanban/INBOX/OWNER-DIRECTIVE-20260906T0529Z.md`, live `199f116c`)

> remove all this shabby UI/UX, visualisations etc., and replace it with MARVEL STUDIOS grade
> visual effects and visualisations quality and sophestication. Only black, white..

Four screenshots came with it, and they are the FAIL baseline. They were opened and
looked at for this document:

| file | what it shows |
|---|---|
| `docs/delivery/evidence/v10-20260905T0515Z/OWNER-20260906T0529Z/01-hero-live-199f116c.png` | hero at ~1440 |
| `…/02-about-live-199f116c.png` | `#about` — the dial and the ten-item list |
| `…/03-experience-live-199f116c.png` | `#experience` — the bar chart and the field |
| `…/04-vitrine-live-199f116c.png` | `#vitrine` — three of the six cards |

### 0.2 The reading (docs/prompt.md §0.1 — the Owner is never asked)

**"Marvel Studios grade" is turned into instruments, not adjectives.** R7 forbids
fabrication and the tone linter (`scripts/validate/overhaul_static_audit.mjs`
TC-NFR-TONE) fails a build on boastful copy. So the bar is restated as eighteen
measured gates (§4, CQ-01…CQ-18) plus an eight-criterion rubric an independent
reviewer scores from frames (§4.2, AQ-01…AQ-08). Named title sequences are cited
**only as craft study** — the Marvel Studios 2016 fanfare (light driven *through*
letterforms, page-flip volumes, a single key), Perception's *Thor: Ragnarok* and
*Iron Man 3* main-on-ends (type struck into a moving volume), Kyle Cooper's
*Se7en* titles (grain, gate weave, hand-made damage as material), the *Loki* TVA
sequences (retro-futurist instrumentation lit from inside). **The site never
claims, names, or uses Marvel/Disney IP, imagery, logos, marks or music, and none
of these names appears in any shipped string.**

**"Only black, white.."** — every effect is chroma 0. `--gold` survives in exactly
one role: the sourced-claim mark (caliper jaws, "measured in production", live
repository URLs), per CLAUDE.md prime directive 4 and prompt.md §0.3-2. It never
appears in a shader, a gradient, a glow, a plate or a transition. That assumption
is the PM's, logged in `t_w3_own`; reversing it costs one token and one test.

### 0.3 The immovables this direction is designed against

| # | Immovable | Where answered |
|---|---|---|
| 1 | chroma 0 in every effect; gold = sourced mark only | §2.3, CQ-10, T-10 |
| 2 | copy is `app/data/portfolio/*.ts` verbatim; no Marvel IP; R7 zero fabrication | §3 data contracts (read-only), §0.2 |
| 3 | LCP < 2.5 s, CLS < 0.05, no asset > 500 kB, critical video ≤ 2.5 MB | §2.5, CQ-12, CQ-13, T-12/T-13 |
| 4 | reduced-motion = a static composition passing every static gate; `?gl=off` fully readable | §2.5, §3 ladders, CQ-09, CQ-17 |
| 5 | keyboard-navigable; ≥ 4.5:1 for every glyph over any plane | §3 a11y rows, CQ-14, T-14 |
| 6 | G-MV1 — Ask Mini Vic never hidden below 834 px; first-fold click at 390 | §3.7, slice A14, T-19 |
| 7 | DPR capped in every scene; 60 fps mid GPU at 1440 | §2.4, CQ-08, T-08 |
| 8 | six sections, this order, these ids: `#hero #about #experience #skills #vitrine #listen` + MiniVic | §3 |
| 9 | a superseded test is REPLACED by a stronger one in the same slice, never deleted | §5.4 |
| 10 | slices ship visibly ≤ 30 min, hero first; removal happens inside the replacing slice | §6 |
| 11 | Next 15 static export / React 19 / three 0.165 / R3F 9.7.0 / drei 10.7.8 / framer-motion 11 / sharp; new deps stated with bundle cost | §2.2, §2.4, §7 |

---

## 1. Removal register

Every current visual element, what is observed in the Owner's frames, and its
replacement. **Nothing on this list is polished. Every row is replaced**, and each
removal happens inside the slice that lands its replacement (§6, O5 — no bare
removal, no regression window).

### 1.1 `#hero` — `01-hero-live-199f116c.png`

| id | element (file) | observed in the frame | replacement | slice |
|---|---|---|---|---|
| **H-R1** | `HeroAtmosphere.tsx` + `atmosphere.glsl.ts` (`data-scene="hero-atmosphere"`) | A milky light-grey vertical wash filling the upper ~55 % of the frame. Large regions carry no gradient a tile can measure; there is no light direction, no shaft, no falloff. Eight or nine ~4 px white dots float as bokeh with no source. The bottom third is a slightly darker grey with the same absence of structure. | **Key-light plane** (§2.4): one directional volumetric source, 12-tap shaft integration, 3 advected dust layers at parallax 1.00 / 0.42 / 0.17, silhouette occlusion, anamorphic streak, halation, grain σ 0.018, cos⁴ edge darkness. | A1, A4 |
| **H-R2** | H1 / eyebrow / role / lede plates (`Hero.module.css`) | Four opaque near-black rectangles with hard 90° corners, one behind "Vikram Deshpande", one behind "MELBOURNE, AUSTRALIA", one behind "Delivery leadership · AI solutions architecture", one behind the three-line lede. The type is **pasted onto plates**, not struck into the image; the plate edges are the strongest lines in the fold. | **Type written by light** (§2.3): plates deleted; the H1 carries a `background-clip: text` sweep locked to the shader clock, the glyph rects are published to the plane as a halation uniform, and legibility comes from a shaped local light-lift under the text box, not an opaque fill. | A2 |
| **H-R3** | `HeroPortrait.tsx` | The photograph sits in the lower-left inside a soft-edged rectangle at almost exactly the luminance of the haze around it. Nothing in the frame lights it. Reviewer rev7 F-6 measured the 8–24 px light annulus at **1.197** (1440 gl) and **1.067** (1280 gl) against a ≥ 1.35 bar; F-5 measured H1×figure overlap at **38 / 2 / 11 / 24 px** against ≥ 40 px. | **The shaft finds the figure**: the same key light casts through the dust and terminates on the portrait; the figure becomes the shaft's occluder, so it throws the volume it stands in. Name crosses the figure by ≥ 40 px at all four widths. | A3 |
| **H-R4** | Hero CTAs (`.actions`) | Two pills — white fill, black fill — with a uniform radius, unrelated to the light in the frame. | Rest-plate actions cut from the same light: a lifted-luma pad under each control derived from the plane, focus ring at 3:1, contrast ≥ 4.5:1 measured over the *rendered* plane. | A4 |
| **H-R5** | photo caption chip `—Photograph · Melbourne` | A fifth opaque black plate, 9 px mono, below the picture. | Caption printed into the light lift at the plane's lower edge; no plate. | A2 |

### 1.2 `#about` — `02-about-live-199f116c.png`

| id | element (file) | observed in the frame | replacement | slice |
|---|---|---|---|---|
| **A-R1** | `Compass.tsx` + `Compass.module.css` | A static dial: one thin ring, ten tick labels at ~9 px (`01`…`10`), a white-to-grey starburst inside that reads as a radial-blur artefact rather than ten distinguishable sectors, a small triangle at 12 o'clock, and `01 / ANSWERED` centred. Nothing moves. A reader cannot point at a wedge and name the dimension it belongs to. | **The aperture** (§3.2): ten physical blades in the key light — 7 answered blades closed and lit edge-on, 3 open blades held open and dark, the gap through them being the light path. Blade↔dimension is a hover/focus-linked pair with the list. | A6 |
| **A-R2** | `AboutField.tsx` + `field.glsl.ts` (`about-field`) | At the frame's exposure the field is indistinguishable from flat black outside a soft rectangular halo around the ring. | Rebuilt as the aperture's own volume — the shaft the blades cut, with dust and a floor bounce; the field *is* the instrument's light, not a backdrop behind it. | A7 |
| **A-R3** | hatch key ("Seven axes the engine computes… / Three it computes from the role…") | A two-row legend doing in words the work the picture failed to do. | Deleted as a legend; the same fact is carried by the blades' state (closed+lit vs open+dark) and by the existing caliper marks in the list, which already say it in the mark. | A6 |
| **A-R4** | the ten-item list (`About.tsx`, `About.module.css`) | An undesigned document column — index, serif heading, paragraph, gold evidence chips — with no relationship to the dial except a shared integer. | The list is struck into the same light: each row's rule is a light edge, the focused row's blade brightens, and the row under read gets the rack focus. Words unchanged (`about.ts`). | A7 |

### 1.3 `#experience` — `03-experience-live-199f116c.png`

| id | element (file) | observed in the frame | replacement | slice |
|---|---|---|---|---|
| **E-R1** | `CareerStrata.tsx` + `strata.glsl.ts` (`career-strata`) | Horizontal grey streaks behind the chart that read as motion-blur noise. All streaks share one plane; nothing parallaxes; there is no near/far. | **Strata as depth**: three lit ground planes at parallax 1.00 / 0.42 / 0.17 with a horizon, so sixteen years has a far edge. | A9 |
| **E-R2** | the eight bars | Flat light-grey rounded rectangles with one uniform soft glow. The 7.8 yr ANZ bar and the 6 mo ATO bar are the **same material at different lengths** — duration is encoded only in x-extent. | **Light shafts to scale**: each role is a shaft whose *length* is its real duration and whose *intensity falloff* carries the same number a second time; a shaft has a source, a beam and a terminus, so the eye reads magnitude before it reads the label. | A8 |
| **E-R3** | eight black label plates + eight duration chips | Sixteen more opaque near-black rectangles laid over the chart. | Labels set in the shaft's own lift; duration numerals at the shaft terminus; zero plates. Sourced figures keep the gold caliper; the five open roles keep the open bracket. | A8 |
| **E-R4** | the note plate ("Three roles state a figure in the CV…") | An opaque black rectangle laid across the bottom-left of the chart, **occluding the field it sits on**. | The same sentence set below the axis in the lift, out of the picture it was covering. | A8 |
| **E-R5** | `CareerDescent.tsx` + `descent.glsl.ts` (`career-descent`) | Below the Owner's crop; the second scene in the section, a separate visual language from the strata above it. | Folded into one continuous camera move — the descent becomes the dolly that carries the reader from the shaft field to the role detail; one scene, not two. | A9 |
| **E-R6** | axis rule + ticks `2010 · 2015 · 2020 · 2025 · now` | ~8 px mono on near-black; the axis is the faintest thing in a picture whose whole claim is "to scale". | The axis is a lit rail with a measured tick cadence; `now` is the light source's own position. | A9 |

### 1.4 `#skills` — the calibration card

| id | element (file) | observed | replacement | slice |
|---|---|---|---|---|
| **S-R1** | `Bench.tsx` + `BenchField.tsx` + `bench.glsl.ts` (`skills-bench`) | Same grammar as the other fields — a near-black wash carrying no depth cue at reading exposure; the bench is a table with a texture behind it. | **The lit bench**: tested cells lit by the key light and casting; untested cells physically unlit — absence rendered as darkness, which is the honest reading of "what was not tested". | A10 |
| **S-R2** | bench card / table chrome (`Bench.module.css`, `Skills.module.css`) | Shared `--card-*` chrome — one radius, one 1 px border, one shadow — identical to Vitrine's cards and the About surfaces. | Chrome removed; the bench's edges are light edges. No proficiency bars (CLAUDE.md §4). | A10 |

### 1.5 `#vitrine` — `04-vitrine-live-199f116c.png`

| id | element (file) | observed in the frame | replacement | slice |
|---|---|---|---|---|
| **V-R1** | `Drawings.tsx` + `Drawings.module.css` | Line-drawn diagrams in boxes: a cross with a dotted row and the words GUARD / REVERTED; a four-box flow PUSH → BUILD → PROBE → LIVE; a circle with GENERATE / CRITIQUE / JUDGE / REMEDIATE. Uniform 1 px strokes, one weight, no hierarchy, each inside a bordered rectangle. They read as CAD, not as the thing they describe. | **Instruments in the same light**: each diagram becomes a lit mechanism at depth — the guard as a gate the light stops at, the pipeline as four lit stations the beam travels, the loop as a rotating aperture. Same nodes, same words (`vitrine.ts`), lit rather than drawn. | A12 |
| **V-R2** | the six cards (`Vitrine.module.css`) | Flat near-black fills, a 1 px grey border, one radius, all six at exactly one depth. No focus, no atmosphere, nothing behind them. | **Depth-stacked frames with rack focus**: the read card is in focus and lit; neighbours sit further back, defocused and dimmer, with the dust between them visible. | A11 |
| **V-R3** | `VitrineField.tsx` + `vitrine.glsl.ts` (`vitrine-field`) | Not distinguishable from flat black at the frame's exposure. | Becomes the depth the frames stand in — the same volume, keyed from the same source. | A12 |
| **V-R4** | carousel affordance | The only cue that six exist is the third card clipped by the viewport edge. | The frames recede: the far frames are visibly further away and defocused, so "there are more" is a depth fact, not a clipping accident. Keyboard path unchanged. | A11 |

### 1.6 `#listen`

| id | element (file) | observed | replacement | slice |
|---|---|---|---|---|
| **L-R1** | `ListenField.tsx` + `listen.glsl.ts` (`listen-field`) | Same field grammar again; the envelope band is the only structure. | **The closing card**: the key light comes to rest, the shaft narrows to the four channels, grain and edge darkness lift — the sequence ends rather than stops. Envelope band and the 24.98 s reading (G-L1 PASS) carry unchanged. | A13 |
| **L-R2** | four channel rows + agenda mailto pill | Row list plus a pill in the same shared chrome as every other control. | Channels arrive on the light rail; gold stays on the two records that have one (LinkedIn, GitHub). The synthetic introduction stays labelled as one. | A13 |

### 1.7 Persistent chrome

| id | element (file) | observed | replacement | slice |
|---|---|---|---|---|
| **M-R1** | MiniVic launcher pill + avatar disc (`MiniVicBot.tsx`) | A pill and a circular thumbnail pinned bottom-right, drawn in a language shared with nothing else on the page. Reviewer F-1: at 390 the wrapper is `opacity: 0` yet the button keeps `pointer-events: auto`, so the invisible dock **swallows the "Download CV" tap**. | Launcher re-cut in the same light (a lit key, not a pill), painted whenever it is pressable — `opacity` and `pointer-events` bound to one state. **G-MV1 holds: never `display:none` below 834 px.** | A14 |
| **M-R2** | MiniVic panel | F-2: at 1440 the open panel covers the last glyph of the name. F-3: at 1366 the panel is 222 × 352 — under the 320 px floor — with the badge printed over the header and the composer clipped. F-4: the composer leaves the box at 390 and 1366. | Panel placement solved against the H1 glyph rects on both axes at all five widths, 320 px floor enforced, composer inside the box. | A14 |
| **N-R1** | wordmark + MENU (`Navigation.tsx`) | "VIKRAM." on a black chip; a burger labelled MENU. F-7: the Menu label measures **2.01–3.13 : 1** over the fold on 6 of 8 runs. | Nav marks sit in the plane's light lift; contrast re-measured over the rendered plane, ≥ 4.5:1 on all 8 runs. | A14 |
| **N-R2** | scroll-progress hairline (`app/page.tsx`) | A flat 100 %-white hairline unrelated to anything else. | Becomes the sequence's timeline: a light travelling the top edge at the camera's own rate. | A14 |
| **G-R1** | shared card system (`--card-radius/-border/-shadow/-sheen`) | One radius, one border, one shadow ramp on every surface in all six sections. It is why the page reads as a CSS framework rather than one photographed world. | Retired for section surfaces (kept only where a real control needs a hit target). Surfaces are defined by light and depth; `TC-NFR-DEADCSS` forces the styles out in the same commit. | A14 |

**28 rows** — hero 5, about 4, experience 6, skills 2, vitrine 4, listen 2,
persistent chrome 5. **Every current visual element in all six sections plus the
persistent chrome is accounted for, each with an observation from the Owner's
frames and a named replacement, and each removal is bound to the slice that lands
it.**

---

## 2. Direction A — the title-sequence school

### 2.1 The idea in one paragraph

A reader arriving at this page arrives at a *sequence*, not a document. There is
one key light. Everything on the page is something that light finds: the name is
written by it, the figure stands in it, the ten dimensions are blades that open
and close in it, sixteen years are shafts whose length is their duration, the six
repositories are frames at different distances from it. The camera dollies and
racks focus as the reader scrolls; sections change the way a cut changes — the
light leads and the content follows. Grain, halation and edge darkness are the
material the whole thing is printed on. **Nothing is a fill.** A flat plate, a 1 px
border or a uniform glow is, by definition, a thing this direction does not have.

### 2.2 The type technique — decision, with the alternatives priced

**Decision: real DOM type + a three-layer light treatment. No MSDF, no canvas text. 0 kB added.**

| option | bundle | why not / why |
|---|---|---|
| `troika-three-text` (MSDF in a worker) | **+ ~120 kB** (troika-three-text + troika-worker-utils + bidi mapping), runtime SDF atlas generation | **Fails four fences.** Canvas glyphs are invisible to `hero_plane_dominance.mjs`'s ink set, to the text-contrast probe, and to a screen reader; and `TC-HERO-PLANE-03` forbids text leaves inside `[data-plane="hero"]`. Moving the H1 into the plane as GPU text would raise SPD by *hiding ink* — precisely the measurement-gaming that instrument fences off. It also deletes the text LCP candidate. |
| drei `<Text>` | same as above (drei wraps troika) | same. |
| drei `<Text3D>` + typeface JSON | **+ ~200 kB** per weight for Source Serif 4 Latin | no hinting, worse at small sizes, same a11y/LCP/SPD failures. |
| **DOM `<h1>` + light** | **0 kB** | wins on every fence and is the only option where the name is still selectable, announced, contrast-measurable, and the LCP element. |

The "written by light" effect is three cooperating layers, all measurable:

1. **Behind** — the plane runs a sweep: the key light's azimuth advances so the
   shaft passes *behind* the glyphs, and the glyph rects are published to the
   shader as up to 8 `vec4` uniforms so the shaft's terminal glow registers where
   the letters actually are.
2. **Through** — the H1 carries `background-clip: text` over a gradient whose
   position is one registered custom property, `@property --fm-sweep`
   (`syntax:'<percentage>'`, GPU-composited, no layout), advanced from the same
   clock that drives the shader. Glyph luma therefore varies across the sweep
   (CQ-04 ≥ 0.35), and the whole effect degrades to a static gradient position
   under `prefers-reduced-motion`.
3. **In front** — halation: a 5-tap radial bloom of the bright mask, so the
   letterforms bleed into the air the way a print does.

### 2.3 The light model

One key. Position declared per section in plane-normalised coordinates. Three terms:

- **Shaft** — analytic cone, integrated in **12 steps** along the view ray with a
  forward-scatter phase (`g = 0.55`). Not a volume texture; twelve taps at
  `resolutionScale 0.5` is the whole budget.
- **Dust** — **3** tileable value-noise layers advected at different rates, parallax
  **1.00 / 0.42 / 0.17** (this is the ≥ 3 distinct depth layers CQ-03 measures;
  pairwise ratios 2.38 / 2.47 / 5.88, all ≥ 1.8). Each layer is modulated by the
  shaft's density, so dust only lights where the shaft is.
- **Occlusion** — the figure or instrument silhouette (alpha texture, or an SDF for
  analytic shapes) subtracts from the shaft. This is the term that makes the image
  read as *depth* rather than as a gradient: shafts are behind things, dust is in
  front of them.

**Chroma is 0 by construction**: every term is a scalar density → a scalar luma →
`vec3(l)`. There is no colour channel to drift (CQ-10). Gold is never sampled by a
shader; it exists only in DOM marks.

### 2.4 The post stack — in-shader, single pass, 0 kB

**Decision: do not add the `postprocessing` package (+ ~95 kB, an `EffectComposer`
and 2 extra full-res targets per canvas — a mobile thermal problem across four
canvases).** All of it is ~30 lines of GLSL at the end of the existing fragment pass:

| pass | technique | cost @1440 DPR-capped, scale 0.5 |
|---|---|---|
| anamorphic streak | horizontal-only separable blur, 2 × 9 taps at ¼ res on the bright mask (`L > 0.72`) | ~1.1 ms |
| halation | 5-tap radial blur of the same mask, added at 0.18 | ~0.5 ms |
| grain | value noise, σ **0.018** (CQ-06 band 0.01–0.03), stepped at **12 Hz** — a film-gate cadence, cheaper and truer than per-frame | ~0.2 ms |
| edge darkness | cos⁴ falloff, corner 0.86 of centre (CQ-18 band 0.55–0.90) | ~0.1 ms |

**Camera — decision: do not add GSAP/ScrollTrigger (+ ~70 kB).** `framer-motion 11`
is installed and already drives the page progress. Dolly and rack focus are two
uniforms (`uDolly`, `uFocus`) fed from a `useScroll` `MotionValue` subscription
writing into a ref — no React re-render, no new dependency, and the reduced-motion
branch simply pins both to their rest values.

**Net new dependencies for Direction A: none.** Bundle delta: **0 kB**.

### 2.5 The no-GL still, and the degradation ladder

The still must be *the same light*, or the "scene is never the content" promise is
a claim rather than a fact. So it is generated from the shader, not drawn by hand:
`scripts/assets/generate_scene_stills.mjs` renders each section's rest beat headless
and grades/encodes it with **`sharp` (already installed)** to AVIF q42 —
1600 × 1000 (landscape) and 780 × 1690 (portrait), target ≤ 140 kB each, hard
ceiling 500 kB (CQ-13). Twelve stills. It runs in `build:static`, so the still can
never drift from the shader that produced it.

| rung | trigger | what a reader gets |
|---|---|---|
| 1 · discrete GPU | `useGLCapability` OK, DPR ≤ 2 | full sequence, 60 fps target (CQ-08) |
| 2 · integrated | capability OK, `deviceMemory ≤ 4` or measured p95 > 16.7 ms for 2 s | dust drops 3 → 2 layers, streak taps 9 → 5, `resolutionScale` 0.5 → 0.4 |
| 3 · `?gl=off` / no WebGL / context loss | `Scene` boundary | the AVIF still, full copy, every static CQ green |
| 4 · `prefers-reduced-motion` | media query — `Scene` mounts no canvas by contract | the still with `--fm-sweep` pinned; CQ-09 |

---

## 3. Per-section spec

Common to all six: **DPR cap 2 (1.5 below 834 px)**; `resolutionScale 0.5`; canvas
`aria-hidden="true"`; no autoplay of anything, no audio; every word from
`app/data/portfolio/*.ts` **unchanged** (read-only for this direction).

### 3.1 `#hero` — "Vikram Deshpande"

| | |
|---|---|
| **Beats** | *enter* 0–900 ms: the key rises from 0.15 → 1.0, dust settles, `--fm-sweep` runs 0 → 100 % once across the name. *rest*: dust drifts, grain at 12 Hz, key breathes ±3 %. *scroll-through* 0 → 1: dolly forward 8 % of plane height, focus racks from the figure to the far dust. *exit*: key azimuth swings to About's position — the cut is a light move, not a fade. |
| **Geometry** | 1440×900 plane `x 96→1344, y 88→900`; figure box `x 96→560, y 470→900`; H1 box `x 96→1050, y 148→244`. 1280×800 plane `x 64→1216, y 80→800`; figure `x 64→512, y 430→800`; H1 `x 64→980, y 132→218`. 834×1194 plane `x 42→792, y 76→1194`; figure `x 42→470, y 640→1194`; H1 `x 42→760, y 150→300`. 390×844 plane `x 24→366, y 64→844`; figure `x 24→290, y 470→844`; H1 `x 24→366, y 120→260`. **H1 crosses the figure by ≥ 40 px at all four** (closes rev7 F-5). |
| **Passes** | shaft(12) → dust(3) → occlusion(figure alpha) → glyph-halation(8 rects) → streak → halation → grain → vignette. Text: DOM + `--fm-sweep`. |
| **Data contract** | `hero.ts` — name, role line, the lede (16 years, May 2010 → Sept 2026, ATO Payday Super), two actions. The three hero figures stay **`self-reported`** calipers (CT-10). |
| **Assets** | `hero-still-1600.avif` ≤ 140 kB, `hero-still-780.avif` ≤ 120 kB; portrait ladder unchanged (`ASSET-LADDER.md`). |
| **Budget** | 9.4 ms/frame at 1440 DPR 1 (shaft 4.2 · dust 2.1 · occl 0.9 · post 1.9 · glyph 0.3). |
| **a11y** | H1 real text and the LCP element; ≥ 4.5:1 over the rendered plane at 8 runs; focus order brand → nav → CTA-1 → CTA-2; **no pressable inside the plane** (TC-HERO-PLANE-03). |
| **Recruiter sentence** | "A delivery lead in Melbourne, sixteen years, currently on the ATO's Payday Super program — and the page looked like a film." |

### 3.2 `#about` — "Ten dimensions, answered"

| | |
|---|---|
| **Beats** | *enter*: the aperture opens once, all ten blades, then 7 close and light up; the 3 role-side blades stay open and dark. *rest*: micro-drift on the open blades. *scroll-through*: rack focus follows the row under read; that row's blade brightens. *exit*: aperture stops down to a slit that becomes Experience's rail. |
| **Geometry** | 1440: aperture `x 96→560, y +120→+584` (Ø 464); list `x 620→1344`. 1280: Ø 400 at `x 64→464`; list `x 520→1216`. 834: aperture Ø 360 centred above the list. 390: aperture Ø 300, list below. |
| **Passes** | 10 SDF blades (analytic, no geometry) → shaft through the gap → dust(3) → floor bounce → streak → halation → grain → vignette. |
| **Data contract** | `about.ts` `dimensions[10]`: `sourced` and `side`. **7 candidate-side = closed + lit; 3 role-side = open + dark.** Invariant `side === 'role' ⇒ sourced === false` (`tests/about_sourced_semantics.test.mjs`) drives the blade state directly — the picture cannot disagree with the caliper. **The ABOUT-STORY-v2 metric window carries** onto the aperture (T-16). |
| **Assets** | `about-still-1600.avif` ≤ 140 kB, `about-still-780.avif` ≤ 120 kB. |
| **Budget** | 8.1 ms (blades 2.4 · shaft 3.0 · dust 1.3 · post 1.4). |
| **a11y** | blades decorative; each list row focusable, its blade lit on `:focus-visible`; text ≥ 4.5:1. |
| **Recruiter sentence** | "He scored himself on his own engine's ten dimensions, and three of them he refused to score." |

### 3.3 `#experience` — "Sixteen years, to scale"

| | |
|---|---|
| **Beats** | *enter*: the rail lights left → right over 1.2 s; shafts strike in date order. *rest*: dust crosses the beams. *scroll-through*: the dolly descends from the shaft field to the role detail (this is E-R5's descent, folded in). *exit*: the field flattens into the Skills bench surface. |
| **Geometry** | 1440: rail `x 96→1344` at `y +300`; 8 shafts, row pitch 44 px, band `y +140→+492`; axis `y +512`. 1280: pitch 40, `x 64→1216`. 834: pitch 46, `x 42→792`. 390: pitch 40, `x 24→366`, labels above their shaft. |
| **Passes** | 3 ground planes (parallax 1.00/0.42/0.17) → 8 shafts (length = duration, falloff = duration) → dust(3) → occlusion → streak → halation → grain → vignette. |
| **Data contract** | `experience.ts` — 8 roles, real `start`/`end` (ATO 2026.17→null … MYOB 2010.33→2011.58). **3 roles carry a sourced figure → gold caliper at the terminus; 5 carry none → open bracket, no invented number.** Shaft length maps months linearly to the same axis. |
| **Assets** | `experience-still-1600.avif` ≤ 150 kB, `-780.avif` ≤ 130 kB. |
| **Budget** | 10.2 ms (planes 2.0 · shafts 3.6 · dust 1.9 · occl 0.8 · post 1.9). |
| **a11y** | the chart is `role="img"` with a text alternative naming all eight durations; the role list below is the keyboard path; MiniVic must not occlude `[data-chart]` / `.trackYears` (G-E2). |
| **Recruiter sentence** | "Eight roles drawn to their real length — the eight-year one at ANZ is obvious from across the room." |

### 3.4 `#skills` — "Calibration card"

| | |
|---|---|
| **Beats** | *enter*: the key sweeps the bench once; tested cells take the light, untested cells stay dark. *rest*: still. *scroll-through*: grazing angle shifts, so lit cells cast. *exit*: bench edge becomes the first Vitrine frame's edge. |
| **Geometry** | 1440 bench `x 96→1344, y +160→+660`, cell 132×92, gutter 12; 1280 cell 118×86; 834 two columns; 390 one column, cell `342×80`. |
| **Passes** | bench plane → per-cell lift (lit/unlit from data) → contact shadow → dust(2) → streak → halation → grain → vignette. |
| **Data contract** | `skills.ts` tested/untested split. **No proficiency bars** (CLAUDE.md §4). "Measured in production" keeps its gold mark; unlit = untested, printed as the reason where the number would be. |
| **Assets** | `skills-still-1600.avif` ≤ 130 kB, `-780.avif` ≤ 110 kB. |
| **Budget** | 6.8 ms. |
| **a11y** | a real table in the DOM under the light; every cell reachable; unlit cells still ≥ 4.5:1 for their label. |
| **Recruiter sentence** | "He printed what he had not tested, in the dark, next to what he had." |

### 3.5 `#vitrine` — "Six of thirty-eight"

| | |
|---|---|
| **Beats** | *enter*: frames rise out of the dust at their depths. *rest*: the read frame holds focus. *scroll-through*: horizontal dolly; rack focus transfers frame to frame. *exit*: the last frame recedes and the key narrows to Listen. |
| **Geometry** | 1440: 6 frames, read frame `328×520` at `z 0`, neighbours `z −180 / −360` scaled 0.88 / 0.78; track `x 96→1344`. 1280: frame `300×500`. 834: `288×520`, two visible. 390: `326×540`, one visible + the next at `z −180`. |
| **Passes** | 6 depth-sorted frames → per-frame lit instrument (V-R1) → CoC-based defocus (2 radii, cheap) → dust(3) → streak → halation → grain → vignette. |
| **Data contract** | `vitrine.ts` — 6 repositories, each with what it does, **its limits printed beside it**, commits/active/stack, and a Source. **Gold only on a live repository URL.** The diagram nodes and their words are unchanged; only their rendering changes. |
| **Assets** | `vitrine-still-1600.avif` ≤ 150 kB, `-780.avif` ≤ 130 kB. |
| **Budget** | 11.0 ms (frames 3.4 · instruments 2.6 · defocus 2.2 · dust 1.2 · post 1.6) — the heaviest section; rung 2 drops defocus to 1 radius. |
| **a11y** | horizontal track keyboard-scrollable, each card a focus stop, focus scrolls it to the read depth; no focus trap. |
| **Recruiter sentence** | "Six repositories with their limits printed beside what they do — and I could see which one was live." |

### 3.6 `#listen` — "Feedback & coffee?"

| | |
|---|---|
| **Beats** | *enter*: the key comes to rest; the shaft narrows to the four channels. *rest*: the envelope band reads the greeting (existing G-L1 instrument, 24.98 s). *scroll-through*: none — this is the last frame. *exit*: grain and edge darkness lift; the sequence ends. |
| **Geometry** | 1440: card `x 96→1344, y +120→+700`; 4 channel rows pitch 64 at `x 160`; band `x 160→1280, y +560`. 1280 pitch 60. 834 pitch 64, band full width. 390 pitch 56, band `x 24→366`. |
| **Passes** | rest shaft → 4 channel rails → envelope band (existing) → dust(2) → halation → grain → vignette(lifted). |
| **Data contract** | `listen.ts` — four routes; **gold on the two that name a record (LinkedIn, GitHub)**; the synthetic introduction stays labelled synthetic; **nothing plays by default, no audio autoplay**. |
| **Assets** | `listen-still-1600.avif` ≤ 120 kB, `-780.avif` ≤ 100 kB; greeting audio unchanged, on demand. |
| **Budget** | 5.9 ms. |
| **a11y** | four routes are real links; band `aria-hidden`; play control keyboard-reachable and labelled. |
| **Recruiter sentence** | "Four ways to reach him, one of them synthetic and it said so." |

### 3.7 MiniVic chrome (persistent)

| | |
|---|---|
| **Beats** | launcher key breathes at the sequence's rate; the panel opens as an iris, not a slide. |
| **Geometry** | launcher `≥ 44×44` hit target, anchored `bottom 24 / right 24` (1440–834) and `bottom 16 / right 16` (390). Panel min width **320 px** at every width; placement solved against the H1 glyph rects on **both** axes at 1440/1366/1280/834/390; composer inside the panel box at all five. |
| **Contract** | **G-MV1: never `display:none` below 834 px.** `opacity` and `pointer-events` are one state — the dock is pressable **iff** painted, which closes rev7 F-1 (the invisible dock swallowing the CV tap at 390). TC-MV-CLICK-01 first-fold click stays green. |
| **a11y** | launcher labelled "Ask Mini Vic"; panel is a focus-managed dialog with a working Escape; the avatar is decorative. |

---

## 4. The gate set — "Marvel Studios grade", instrumented

### 4.1 CQ — measured gates

Every gate is measured at **1440×900 and 390×844**, on the `?gl=force` path and the
reduced-motion still, from the *rendered frame* (screenshot pixels), not from CSS.

| id | gate | method | threshold |
|---|---|---|---|
| **CQ-01** | luma dynamic range | WCAG relative luminance of every fold pixel; p99 − p1 | **≥ 0.85** |
| **CQ-02** | flat-fill ratio | share of viewport pixels in 64×64 tiles with luma σ < 0.01, text boxes excluded | **≤ 0.15** |
| **CQ-03** | depth layers | `window.__fm.layers()` → per-layer transform vs scroll; count layers with pairwise parallax ratio ≥ 1.8 | **≥ 3** |
| **CQ-04** | light through type | `window.__fm.render(t)` at t ∈ {0, 0.5 … 3.0 s}; max−min mean luma inside the H1 glyph rects | **≥ 0.35** |
| **CQ-05** | volumetric term | log2 luma across the plane's long axis, 64 samples; range in stops | **≥ 4 stops** |
| **CQ-06** | grain amplitude | `window.__fm.grain()` cross-checked against the σ of (frame − 3×3 median) in a flat region | **σ ∈ [0.01, 0.03]** |
| **CQ-07** | transition continuity | at 40 scroll positions, mean luma of the 24 px bands either side of every section boundary | **\|Δ\| ≤ 0.20** unless `__fm.wipe()` is in flight |
| **CQ-08** | frame time | `__fm.frames()` p95 over 5 s at 1440 DPR 1, with `__fm.renderer()` recorded | **p95 ≤ 16.7 ms** on a mid GPU; SwiftShader numbers logged **structural only, never as an fps claim** |
| **CQ-09** | reduced-motion still | CQ-01/02/03/05/06/10/14/18 re-run on the `prefers-reduced-motion` frame | all pass |
| **CQ-10** | chroma | max HSL saturation over the frame, excluding declared gold rects | **≤ 0.02** |
| **CQ-11** | stage-plane dominance | `scripts/validate/hero_plane_dominance.mjs`, 4 viewports × {gl, still} | **SPD ≥ 0.78**, lit mass **≥ 0.045** |
| **CQ-12** | vitals | LCP / CLS on the live URL, no interaction | **LCP < 2.5 s, CLS < 0.05** |
| **CQ-13** | budgets | `out/` asset scan; first-load JS from `index.html` script tags | no asset **> 500 kB**; critical video **≤ 2.5 MB**; first-load JS **≤ 850 kB**; deferred GL chunk **≤ 820 kB** |
| **CQ-14** | glyph contrast | every text leaf vs the rendered plane beneath it, per-pixel | **≥ 4.5:1**, 0 failing pixels, all 8 runs |
| **CQ-15** | anamorphic signature | bright-mask (L > 0.72) energy: horizontal extent ÷ vertical extent | **≥ 1.6** |
| **CQ-16** | camera intent | `__fm.camera()` across the section's scroll span | dolly **≥ 6 %** of plane height **and** focus range **≥ 2.0** blur stops |
| **CQ-17** | GPU safety | `/?gl=force` load | **0 pageerrors**, canvases **≥ 1**; `?gl=off` copy fully readable |
| **CQ-18** | edge darkness | mean corner luma ÷ mean centre luma | **∈ [0.55, 0.90]** |

**Instruments carried forward unchanged:** `hero_plane_dominance.mjs` (SPD ≥ 0.78),
the ABOUT-STORY-v2 story-metric window, palette chroma, the first-fold click at 390,
G-MV1, the keyboard path, `?gl=force` 0-pageerror, `?gl=off` readability.

### 4.2 AQ — the aesthetic rubric (0–5 each, scored from frames by an independent reviewer, never by the author)

| id | criterion | 5 = |
|---|---|---|
| **AQ-01** | light as material | one key is legible in the frame; every value in the image is explained by it |
| **AQ-02** | depth and atmosphere | at least three distances readable without motion; dust sits between them |
| **AQ-03** | typography struck into the image | the type belongs to the light, not on top of it; no plate anywhere |
| **AQ-04** | motion with intent | enter / rest / exit are distinguishable; nothing loops without reason |
| **AQ-05** | composition | one dominant plane per fold; the eye has one place to land |
| **AQ-06** | material finish | grain, halation and edge darkness read as one print stock across all six sections |
| **AQ-07** | restraint | no ornament that carries no meaning; every mark is data, structure or light |
| **AQ-08** | coherence | the six sections and the chrome read as one sequence shot by one hand |

**Ship bar: AQ mean ≥ 4.0 with no criterion below 3, from a reviewer who
implemented none of it.** Craft study only (§0.2): Marvel Studios 2016 fanfare,
Perception's *Thor: Ragnarok* / *Iron Man 3*, Cooper's *Se7en*, the *Loki* TVA
sequences. **None of these names ships in any string.**

---

## 5. TDD cases — written before any code (R9)

### 5.1 One per CQ

| id | file | assertion | threshold | viewports |
|---|---|---|---|---|
| T-01 | `tests/overhaul/cq-luma-range.spec.ts` | p99 − p1 of fold luma | ≥ 0.85 | 1440, 390 × {gl, still} |
| T-02 | `tests/overhaul/cq-flat-fill.spec.ts` | flat-tile share | ≤ 0.15 | 1440, 390 |
| T-03 | `tests/overhaul/cq-depth-layers.spec.ts` | layers with pairwise parallax ≥ 1.8 | ≥ 3 | 1440, 390 |
| T-04 | `tests/overhaul/cq-light-through-type.spec.ts` | H1 glyph luma range over a 3 s sweep | ≥ 0.35 | 1440, 390 |
| T-05 | `tests/overhaul/cq-volumetric.spec.ts` | log2 luma range across the plane | ≥ 4 stops | 1440, 390 |
| T-06 | `tests/overhaul/cq-grain.spec.ts` | grain σ | 0.01–0.03 | 1440, 390 |
| T-07 | `tests/overhaul/cq-transitions.spec.ts` | \|Δluma\| across every boundary, 40 positions | ≤ 0.20 | 1440, 390 |
| T-08 | `tests/perf/cq-frametime.spec.ts` | p95 frame time, renderer label recorded | ≤ 16.7 ms (SwiftShader = structural only) | 1440 |
| T-09 | `tests/overhaul/cq-reduced-motion-still.spec.ts` | static CQ subset on the RM frame | all pass | 1440, 390 |
| T-10 | `tests/monochrome/cq-chroma.spec.ts` | max saturation outside gold rects | ≤ 0.02 | 1440, 390 |
| T-11 | `tests/overhaul/hero-plane-dominance.spec.ts` *(extended)* | SPD; lit mass | ≥ 0.78; ≥ 0.045 | 4 × {gl, still} |
| T-12 | `tests/perf/performance.spec.ts` *(extended)* | LCP; CLS | < 2.5 s; < 0.05 | 1440, 390 |
| T-13 | `tests/overhaul/cq-budgets.spec.ts` | asset scan; first-load JS; GL chunk | ≤ 500 kB; ≤ 850 kB; ≤ 820 kB | n/a |
| T-14 | `tests/a11y/text-contrast.spec.ts` *(extended)* | per-pixel glyph contrast over the rendered plane | ≥ 4.5:1, 0 failing px | 4 × {gl, still} |
| T-15 | `tests/overhaul/cq-anamorphic.spec.ts` | bright-mask H/V energy anisotropy | ≥ 1.6 | 1440, 390 |
| T-16 | `tests/overhaul/story-contract.spec.ts` *(extended)* | About: 7 blades closed+lit, 3 open+dark; metric window holds | ABOUT-STORY-v2 §metric | 1440, 390 |
| T-17 | `tests/overhaul/cq-camera.spec.ts` | dolly displacement; focus range | ≥ 6 % height; ≥ 2.0 stops | 1440, 390 |
| T-18 | `tests/overhaul/render.spec.ts` *(extended)* | `?gl=force` pageerrors; canvases; `?gl=off` copy present | 0; ≥ 1; readable | 1440, 390 |
| T-19 | `tests/e2e/minivic-first-fold-click.spec.ts` *(extended)* | Download CV reachable at 390; launcher painted ⇔ pressable; not hidden < 834 | pass | 390, 834 |
| T-20 | `tests/overhaul/cq-edge-darkness.spec.ts` | corner ÷ centre luma | 0.55–0.90 | 1440, 390 |
| T-21 | `tests/e2e/navigation.spec.ts` *(extended)* | full keyboard path, all six sections + MiniVic, no trap | pass | 1440, 390 |

### 5.2 Instruments the analyst-programmer must expose

`window.__fm` (dev + a `?fm=probe` flag in production, never on by default):

```
__fm.render(t)      // deterministic render at sequence time t, returns when the frame is presented
__fm.layers()       // [{id, parallax, transform}] for every depth layer
__fm.grain()        // the shader's grain sigma
__fm.renderer()     // unmasked GL renderer string — so SwiftShader is never reported as fps
__fm.camera()       // {dolly, focus} in plane-normalised units
__fm.frames()       // ring buffer of the last 300 frame durations
__fm.wipe()         // true while a deliberate section wipe is in flight (CQ-07's exemption)
```

### 5.3 Order of authorship (non-negotiable)

Test file → red run recorded → implementation → green run recorded → screenshot at
1440/1280/834/390 → push.

### 5.4 Supersession rule (immovable 9)

`TC-HERO-PLATE-*` is superseded by T-01/T-02/T-04 (a plate cannot survive a flat-fill
gate). `TC-HERO-SET-04/05` are superseded by T-11 + the §3.1 geometry assertion.
**Each superseded case is replaced by the stronger one in the same slice and the
supersession is recorded in the commit body. Nothing is deleted silently.**

---

## 6. Slices — 14, hero first, each ≤ 30 min and visible on the live URL

| id | title | min | files | replaces | tests green | what a reviewer sees on the live URL |
|---|---|---|---|---|---|---|
| **A1** | The key light takes the hero plane | 30 | `Hero/atmosphere.glsl.ts`, `Hero/HeroAtmosphere.tsx` | H-R1 | T-01, T-02, T-05 | The grey wash is gone; one shaft crosses the fold with dust in it. |
| **A2** | The name written by light | 30 | `Hero/Hero.tsx`, `Hero/Hero.module.css`, `atmosphere.glsl.ts` | H-R2, H-R5 | T-04, T-14, T-11 | Every black plate is gone; the name lights up as the sweep passes. |
| **A3** | The shaft finds the figure | 30 | `Hero/HeroPortrait.tsx`, `atmosphere.glsl.ts`, `Hero.module.css` | H-R3 | T-11, §3.1 geometry (closes F-5, F-6) | The photograph is lit by the frame's own light and the name crosses it. |
| **A4** | Print stock — grain, halation, edge, rest plates | 25 | `atmosphere.glsl.ts`, `Hero.module.css` | H-R4 | T-06, T-15, T-20, T-14 | The fold reads as film; the two actions sit in the light. |
| **A5** | The instrument bus | 30 | `components/gl/Scene.tsx`, `components/gl/GLCanvas.tsx` | — | T-03, T-08, T-17, T-18 | No visual change; `__fm` answers, so every later gate is measurable. |
| **A6** | About — the aperture replaces the dial | 30 | `About/Compass.tsx`+`.module.css` → `Aperture.tsx`, `About.tsx` | A-R1, A-R3 | T-16, T-03 | Ten blades: seven closed and lit, three held open and dark. |
| **A7** | About — the list struck into the light | 30 | `About/field.glsl.ts`, `About/AboutField.tsx`, `About.module.css` | A-R2, A-R4 | T-01, T-02, T-05, T-14 | The field is the aperture's own shaft; the row under read takes focus. |
| **A8** | Experience — sixteen years as light shafts | 30 | `Experience/Experience.tsx`, `Experience.module.css`, `strata.glsl.ts` | E-R2, E-R3, E-R4 | T-01, T-02, T-14 | Bars and their sixteen black plates gone; eight shafts to scale, gold on three. |
| **A9** | Experience — the volume behind them | 30 | `strata.glsl.ts`, `CareerStrata.tsx`, `CareerDescent.tsx`, `descent.glsl.ts` | E-R1, E-R5, E-R6 | T-03, T-05, T-17 | Three depth planes and a horizon; one continuous dolly, not two scenes. |
| **A10** | Skills — the lit bench | 30 | `Skills/Bench.tsx`, `BenchField.tsx`, `bench.glsl.ts`, `Bench.module.css`, `Skills.module.css` | S-R1, S-R2 | T-01, T-02, T-14 | Tested cells take the light and cast; untested cells are dark. |
| **A11** | Vitrine — six frames at six depths | 30 | `Vitrine/Vitrine.tsx`, `Vitrine.module.css`, `VitrineField.tsx` | V-R2, V-R4 | T-03, T-17, T-21 | Cards stop being flat rectangles; the read frame is in focus, the rest recede. |
| **A12** | Vitrine — the drawings become instruments | 30 | `Vitrine/Drawings.tsx`, `Drawings.module.css`, `vitrine.glsl.ts` | V-R1, V-R3 | T-01, T-02, T-05 | The guard, the pipeline and the loop are lit mechanisms, not line art. |
| **A13** | Listen — the closing card, and the cuts | 30 | `Listen/Listen.tsx`, `listen.glsl.ts`, `ListenField.tsx`, `Listen.module.css` | L-R1, L-R2 | T-07, T-01, T-14 | The key comes to rest; section boundaries read as cuts, not seams. |
| **A14** | Chrome in the same light; F-1/F-2/F-3/F-4/F-7 closed | 30 | `MiniVicBot.tsx`, `site/Navigation.tsx`, `app/globals.css`, `app/page.tsx` | M-R1, M-R2, N-R1, N-R2, G-R1 | T-19, T-14, T-21 | Download CV is tappable at 390; the panel never covers the name; nav reads at 4.5:1. |

**First ship: A1, 30 minutes, visible.** Total 415 minutes across 14 slices. A1–A5
are strictly ordered (hero first, then the bus); A6/A8/A10/A11/A13 are independent
of one another after A5 and can run in parallel worktrees within the host's
2-heavy-job cap. `A14` lands last because it removes `--card-*` and
`TC-NFR-DEADCSS` requires the styles to die in the same commit as their last user.

**Every slice removes its old element and lands its replacement in the same
commit** — no bare removal, no regression window (O5, immovable 10).

---

## 7. Risk register

| # | risk | measured / stated | mitigation |
|---|---|---|---|
| R-1 | **bundle growth** | First-load JS **measured at 775 103 B** (`out/index.html` script tags, 14 chunks). The three-bearing chunk is **681 907 B** and is *not* in first load — it is dynamically imported by `GLCanvas`. | **Ceiling: first-load ≤ 850 kB, deferred GL chunk ≤ 820 kB (CQ-13/T-13).** Direction A adds **0 kB of dependencies** by design (§2.2, §2.4): no troika (+120 kB), no `postprocessing` (+95 kB), no GSAP/ScrollTrigger (+70 kB), no typeface JSON (+200 kB). |
| R-2 | **GPU class ladder** | integrated GPUs will not hold 12 shaft taps × 3 dust layers × 4 canvases | rung 2 (§2.5) triggers on measured p95, not on a UA string: dust 3→2, streak 9→5 taps, scale 0.5→0.4. |
| R-3 | **mobile thermal / DPR** | four live canvases at DPR 3 is a burn | DPR cap 2, **1.5 below 834 px**; only the section in the viewport renders (`IntersectionObserver` gate); everything else parks. |
| R-4 | **SwiftShader** | the host has **no GPU**; CI frames come from SwiftShader | SwiftShader results are **structural only** — CQ-08 records `__fm.renderer()` and an fps claim from a software rasteriser is a FAIL of the gate, not a pass. |
| R-5 | **R3F 9 / React 19** | `18c6beb` shipped a **page-wide crash for GPU visitors** (R3F 8 against vendored React 19) | every GPU-touching slice runs a `?gl=force` probe asserting **0 pageerrors and canvases ≥ 1** (T-18) plus a GPU-spoof pass, before push. Versions stay pinned. |
| R-6 | **service worker** | a cache-first worker once served a stale shell for hours | the build-stamped, network-first worker stays; every slice's live verification uses a **persistent-profile second load**, not only a fresh context. |
| R-7 | **fonts / MSDF** | an MSDF atlas would need generation, hosting and a cache story | eliminated — §2.2 keeps type in the DOM, so there is no atlas to generate. |
| R-8 | **4-core host build time** | `build:static` plus a Playwright battery saturates 4 cores | ≤ 2 heavy jobs host-wide; still generation runs `sharp` at `-threads 2, nice 19`, never beside a Playwright lane; council batteries use **:5601 / :5602** (never :5599, never :8080). |
| R-9 | **still drift** | a hand-made still would stop matching the shader | the still is *rendered from the shader* in `build:static`; drift is structurally impossible. |
| R-10 | **measurement gaming** | a darker frame trivially raises SPD | PLANE-2 lit-mass floor ≥ 0.045 and CQ-01's dynamic range are checked **together**; `TC-HERO-PLANE-03` keeps text and controls out of the declared plane. |
| R-11 | **sibling agents edit the main checkout** | 15 files under `components/` + `tests/` were already modified in the working tree before this task began | every slice runs in its own worktree; nothing is committed from `/root/forgotten-mistory` directly. |

---

## 8. Prototype plan for `t_w3_pa`

One standalone hero prototype producing **real frames**, not a description.

1. Worktree from `origin/main`; `npm ci`; implement **A1 + A2 + A4** only (light plane,
   name written by light, print stock). ~75 min of AP time.
2. Expose `__fm.render(t)`, `__fm.layers()`, `__fm.grain()`, `__fm.renderer()` (A5's
   subset) so the judge measures rather than admires.
3. `npm run build:static`; serve `out/` on **:5601** (never :5599 / :8080); one Chrome
   at a time, `--no-sandbox`, system Chrome.
4. Capture at **1440×900, 1280×800, 834×1194, 390×844**, each on `?gl=force` and the
   reduced-motion still — 8 PNGs — plus the `__fm.render(t)` sweep at
   t ∈ {0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0}.
5. Run CQ-01, -02, -03, -04, -05, -06, -10, -11, -14, -15, -17, -18 and write
   `prototype-A/cq.json` with every number, plus `renderer` on every row.
6. Hand the judge: the 8 frames, the sweep, `cq.json`, and the AQ rubric — **scored by
   someone who implemented none of it** (§4.2). Frame time is reported as
   *structural* on this host (R-4).

---

## 9. Verification for this document

```bash
test -f docs/architecture/CINEMATIC-VFX-v1-A.md && grep -c 'CQ-' docs/architecture/CINEMATIC-VFX-v1-A.md
node -e "const j=require('./docs/architecture/CINEMATIC-VFX-TASKS-A.json');console.log(j.slices.length)"
git status --porcelain -- app components lib tests | wc -l   # must equal the pre-task baseline (15)
```

The 15 modifications under `components/` and `tests/` predate this task (a sibling
agent working in the main checkout); this document changed **no** file outside
`docs/architecture/`.

---

## 10. Prototype: what the frames show — `t_w3_pa`

*(The `t_w3_pa` spec calls this "§9". §9 was already taken by this document's own
verification block, so the section is numbered 10 and titled as the spec names it.
Nothing above was renumbered.)* Every number below is read out of
`docs/delivery/evidence/v10-20260905T0515Z/W3-DIR-A/measurements.json`, which is
computed from the PNGs, not from the running page.

### 10.1 What was built

| file | what it is |
|---|---|
| `docs/architecture/proto/cinematic-A/index.html` | the hero fold: DOM `<h1>` + copy over one full-viewport canvas. Words verbatim from `app/data/portfolio/hero.ts`. Geometry verbatim from §3.1 (plane / figure / H1 boxes at 1440, 1280, 834, 390). |
| `docs/architecture/proto/cinematic-A/atmosphere.glsl.js` | the light model (§2.3) and the print stock (§2.4). Two passes: scene at `resolutionScale 0.42` into one RT, then composite at full res. **No `postprocessing` package, no new dependency** — §2.4's decision holds in running code. |
| `docs/architecture/proto/cinematic-A/fonts.css` | the twelve **shipped** Source Serif 4 `@font-face` rules, lifted verbatim from `out/_next/static/css`. No external network. |
| `docs/architecture/proto/cinematic-A/capture.mjs` | one Chrome, `channel:'chrome'`, `--use-angle=swiftshader`. Nine deterministic frames. |
| `docs/architecture/proto/cinematic-A/measure.mjs` | the CQ instruments. |

It is **never imported by the app**: `git status --porcelain -- app components lib
tests` returns the same 15 pre-existing modifications recorded in §9, none of them
mine.

`window.__fmProto` is the whole API: `render(t)` — the only render path, no
`Date.now`, no rAF unless `?play=1` — plus `layers()`, `grainSigma()`, `grainHz()`,
`renderer`, `quality`, `dpr`, `figureAsset`, `geometry()`, `words()`.

**Quality switch.** `?quality=proof` → shaft 8 steps, dust **2** layers, streak 5
taps, `resolutionScale 0.42`. Default `full` → 12 / **3** / 9 / 0.50. Every frame
below is `proof`, because SwiftShader on this 4-core host is the constraint, not the
design. Cost: **858–3247 ms** per 1440×900 frame (the first
includes shader compile), **373–497 ms** at 390×844.

### 10.2 The numbers

Renderer on every row: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)`.
Figure: `/public/assets/my_avatar.avif` — the shipped still, decoded as AVIF, no fallback taken.
**0 pageerrors. 0 external requests. DPR 1.**

| frame | luma p1 | p99 | range | max chroma /255 | flat-fill (64²) | grain σ | H/V aniso | H1 ink mean |
|---|---|---|---|---|---|---|---|---|
| `proto-1440-t0_5.png` | 0.0196 | 0.5767 | 0.5572 | **0** | 0.029 | 0.0184 | 1.463 | 0.331 |
| `proto-1440-t1_5.png` | 0.0196 | 0.6002 | 0.5806 | **0** | 0.029 | 0.0135 | 1.388 | 0.473 |
| `proto-1440-t3.png` | 0.0196 | 0.6432 | 0.6237 | **0** | 0.029 | 0.0128 | 1.404 | 0.523 |
| `proto-1440-t5.png` | 0.0196 | 0.6432 | 0.6237 | **0** | 0.029 | 0.0132 | 1.404 | 0.525 |
| `proto-1440-reduced.png` | 0.0196 | 0.6432 | 0.6237 | **0** | 0.029 | 0.0130 | 1.401 | 0.525 |
| `proto-390-t0_5.png` | 0.0430 | 0.8192 | 0.7761 | **0** | 0.000 | 0.0160 | 1.497 | 0.309 |
| `proto-390-t1_5.png` | 0.0313 | 0.8231 | 0.7918 | **0** | 0.000 | 0.0145 | 1.505 | 0.327 |
| `proto-390-t3.png` | 0.0313 | 0.8270 | 0.7957 | **0** | 0.000 | 0.0163 | 1.495 | 0.327 |
| `proto-390-t5.png` | 0.0352 | 0.8270 | 0.7918 | **0** | 0.000 | 0.0139 | 1.485 | 0.319 |

**The name fits its declared box at its declared size, measured not assumed** —
1440: natural 774.67 px into a 954 px box at
88 px, 0 trims; 390: 334.52 px into
342 px at 38 px, 0 trims. (`geometry().h1Fit`.)

### 10.3 Against this document's own thresholds

| CQ | threshold | measured | verdict |
|---|---|---|---|
| **CQ-10** | max saturation outside gold rects ≤ 0.02 | **max chroma = 0/255 on all 9 frames** | **PASS, exactly.** §2.3's "chroma is 0 by construction" is now a measurement. Every shader term is a scalar → `vec3(l)`; the sRGB transfer is per-channel identical; `background-clip:text` forces grayscale AA. Gold is sampled nowhere. |
| **CQ-02** | flat-fill ratio ≤ 0.15 | **0.0292** worst frame (9/308 tiles at 1440; **0/78** at 390) | **PASS**, wide margin. Grain on every pixel does it — the canvas is full-viewport, so there is no un-grained page background for the instrument to find. |
| **CQ-06** | grain σ ∈ [0.01, 0.03] | **0.01284 – 0.01844** | **PASS.** Declared 0.018 at 12 Hz; the flattest 128² window sits in the deep-black corner where grain clips at 0, which is why the low end reads 0.01284. |
| **CQ-09** | reduced motion passes the static subset | `proto-1440-reduced.png`: range 0.6237, flat-fill 0.0292, chroma 0, grain 0.01296 — indistinguishable from `t=3`/`t=5` | **PASS** for 01/02/06/10. `render(t)` pins the beat to `t = 2.0` and `--fm-sweep` to 62 % whenever `matchMedia` reports reduce. |
| **CQ-17** | 0 pageerrors, canvases ≥ 1 | 0 pageerrors across four browser contexts; one canvas | **PASS** on the pageerror half. |
| **CQ-01** | fold luma p99 − p1 ≥ 0.85 | **0.5572 – 0.7957** (1440 is the weak end: p99 tops out at 0.6432) | **FAIL.** Diagnosed: the filmic shoulder `l/(1+0.42·l)` in `COMPOSITE_FRAG`, plus the 0.86 vignette, caps the shaft core. The fix is a shoulder that preserves a specular core — not more exposure everywhere, which would cost CQ-02. |
| **CQ-04** | H1 glyph luma range across a 3 s sweep ≥ 0.35 | ink-mean **0.194** at 1440 (0.3311 → 0.5251); **0.0178** at 390 | **FAIL.** The 1440 sweep does move the name, just not far enough. At 390 the name is small enough that the gradient band covers it whole and nothing travels. Fix: a narrower band with a longer throw, its width expressed in `em` of the H1 rather than a fixed percentage. **Note the instrument**: the H1 *rect* mean moves only 0.0325, because the rect is mostly the black between letters — CQ-04 must specify ink pixels, or it measures the background. |
| **CQ-15** | bright-mask H/V anisotropy ≥ 1.6 | **1.388 – 1.505** | **FAIL, narrowly.** These frames ran 5 streak taps (`?quality=proof`); the design is 9. Re-measure at `full` before touching the streak weight. |
| **CQ-03** | ≥ 3 depth layers, pairwise parallax ≥ 1.8 | `layers()` reported **2** (1 / 0.42, ratio 2.381) | **NOT PROVEN.** `proof` runs 2 of the 3 dust layers. The ratio measured passes; the third layer was never switched on. |
| **CQ-18** | corner/centre luma ∈ [0.55, 0.90] | 0.841 – 0.8893 at 390; **2.9503 – 3.1787** at 1440 | **INSTRUMENT MISMATCH, not a vignette failure.** The vignette multiplier is 0.86 at the corner by construction (`1 − 0.14·(1−cos⁴r)/0.75`). CQ-18's centre-referenced form assumes a centred subject; Direction A's key sits off the upper right, so the frame centre is the *dark* copy column and the lit corner reads brighter than it. **CQ-18 must be restated against the plane's own lit mean, or against the key-side edge — as worded it cannot be satisfied by an asymmetric key.** A finding about the gate, not about the picture. |

### 10.4 What is NOT proven

1. **Frame time (CQ-08).** SwiftShader on a 4-core VPS at load ~7. 373–3247 ms per frame says nothing about the 16.7 ms budget on a mid GPU. **Structural only** (R-4).
2. **CQ-03** — the third dust layer never ran; `full` quality was never captured.
3. **CQ-11 (SPD / lit mass), CQ-14 (per-pixel glyph contrast), CQ-05 (volumetric gradient in stops), CQ-16 (dolly / focus range)** — not instrumented here. **CQ-14 is the one this composition is most at risk on**: the H1 ink mean at `t=0.5` is 0.3311 over a plane that is locally much darker, but 4.5:1 needs a per-pixel probe with 0 failing pixels, not a mean.
4. **The occluder is an elliptical matte, not an alpha silhouette.** `my_avatar.avif` ships with **no alpha channel** (`sharp` metadata: 1480×826, channels 3, `hasAlpha false`) and its background is not separable by a luma threshold (corner luma 0.239 / 0.980 / 0.361 / 0.486; luma spread across all ten deciles). §2.3's "figure or instrument silhouette (alpha texture)" needs either a matted asset or an SDF before the occlusion term is what this document says it is.
5. **1280×800 and 834×1194 were not captured** — only the two viewports the task named.
6. **Fonts:** only Source Serif 4 has self-hosted faces in the built CSS, so the role / ledger / action lines fall back to a system sans in the prototype. On the real page they are Inter.
7. **LCP / CLS (CQ-12) and bundle (CQ-13)** cannot be measured from a static prototype.
8. **AQ-01…AQ-08 are unscored here** — by §4.2 they must be scored by someone who implemented none of it. These frames are the input to that, not the score.

### 10.5 Reproduce

```bash
python3 -m http.server 5603 --directory /root/forgotten-mistory & echo $! > /tmp/fm_proto_5603.pid
node docs/architecture/proto/cinematic-A/capture.mjs --quality proof --port 5603
node docs/architecture/proto/cinematic-A/measure.mjs
kill $(cat /tmp/fm_proto_5603.pid)
```
