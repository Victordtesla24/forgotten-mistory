# CINEMATIC-VFX-v1 — the binding visual specification

**Status:** BINDING. Supersedes `HERO-SETPIECE-v3.md`, `SIGNATURE-SCENES-v2.md`, `ABOUT-STORY-v2.md`,
`LISTEN-FLAGSHIP.md` for everything visual. Carried instruments are named in §6.4 and survive verbatim.
**Author:** `sa-w3-syn` (solutions-architect, effort max), 2026-09-06, task `t_w3_syn`.
**Inputs, all read in this session:**
`docs/delivery/evidence/v10-20260905T0515Z/W3-JUDGE/verdict.md` (451 lines) ·
`docs/architecture/CINEMATIC-VFX-v1-A.md` (621) · `docs/architecture/CINEMATIC-VFX-v1-B.md` (816) ·
`artifacts/kanban/INBOX/OWNER-DIRECTIVE-20260906T0529Z.md` (58) ·
`docs/architecture/HERO-SETPIECE-v3.md` §1.1 (SPD instrument) · `docs/architecture/ABOUT-STORY-v2.md` §T-1
(story metric) · `artifacts/kanban/tasks/t_w3_syn.md`.

**This is a synthesis, not a third design.** The judge chose; §1 records the choice, §1.3 the grafts,
§1.4 the must-fixes, §1.5 the hard NOs. Nothing here re-opens the judgement.

**R7 applies to this document.** Every number below is either (a) re-derived by the judge with a named
instrument, (b) reported by a named author with the provenance stated, or (c) a **threshold this document
sets** and labels as such. A threshold is not a measurement and is never written as one.

---

## 0. The Owner's words

`artifacts/kanban/INBOX/OWNER-DIRECTIVE-20260906T0529Z.md`, verbatim, 05:29Z (live `199f116c`):

> remove all this shabby UI/UX, visualisations etc., and replace it with MARVEL STUDIOS grade visual
> effects and visualisations quality and sophestication. Only black, white..

and the 05:51Z escalation, verbatim:

> all the UI work that has been done is useless and does not even come close to what was specified in the
> rewuirements - remove all your shabby work immediately and replace it with credible work - or else,
> continue in an infinite loop refactoring the UI/UX until every sinhle UI/UX requirement, success
> criteria is met

**Read as (docs/prompt.md §0.1 — the Owner is never asked back):**

1. "MARVEL STUDIOS grade" is a **craft bar turned into instruments** (§5). Light as a material, volumetric
   depth, type struck into the image, camera with intent, film finish, restraint, coherence. It is never an
   adjective in a shipped string, a test name, or an evidence row. **No Marvel/Disney name, mark, asset or
   claim ships anywhere** (hard NO 10). Named sequences are study material for craft and nothing else.
2. "Only black, white.." — every effect is achromatic. **Assumption, logged and reversible:** `--gold`
   remains exclusively the sourced-claim mark (`CLAUDE.md` prime directive 4, docs/prompt.md §0.3-2) and
   appears in **no shader, no effect, no background**. If the Owner meant no gold at all, it is one token,
   one constant and one assertion — reversible in a single ≤ 20-min slice (§8 R-11).
3. "Remove immediately" is **already live**: the interim frame shipped at build-commit `83590944`
   (t_w3_rm1 / t_w3_rm2) — black ground, the words, the photograph, the ledger, the ten rows, every effect
   stripped. **Every slice in §7 builds on that frame.** No slice starts from the FAIL baseline.
4. "Infinite loop" is a **standing rule, not a phase**: after every deploy the independent reviewer's FAIL
   rows become the next slices (§7.4). This document never declares done. It ends when an independent
   reviewer grades every UI/UX requirement and success criterion PASS on the live URL.

---

## 1. Verdict summary — what won, what was grafted, what was rejected

### 1.1 The result

| | D1 fidelity ×.30 | D2 AQ ×.30 | D3 gates ×.10 | D4 feasibility ×.15 | D5 immovables ×.15 | **total** | D6 first ship | D7 credible hero |
|---|---|---|---|---|---|---|---|---|
| **A** title-sequence | 7 → 2.10 | 6.50 → 1.95 | 6 → 0.60 | 8 → 1.20 | 7 → 1.05 | **6.90** | 30 min | 30 min |
| **B** simulation | 8 → 2.40 | 7.25 → 2.175 | 8 → 0.80 | 6 → 0.90 | 5 → 0.75 | **7.03** | ≥ 45 min | ≥ 75 min |

**Winner: Direction B, the simulation school, 7.03 vs 6.90** (`W3-JUDGE/verdict.md` §3).

The judge's own words on the margin: *"0.13 on a 10-point scale and I will not pretend it is decisive.
It rests on one thing that is not close: the frame."* B's `proto-1440-t3.png` is the only hero either
direction produced with a legible key light, atmosphere you can see the light travel through, and **the
subject standing inside the volume being lit by it** rather than placed beside it.

### 1.2 What is true of both, measured, and therefore not in dispute

- **Chroma 0/255 on all 18 frames** (9 per direction), re-derived by the judge with
  `max(R,G,B) − min(R,G,B)`. The "only black, white" half of the Owner's sentence is **met, measured**.
- **0 pageerrors** in both prototypes on `ANGLE (SwiftShader)`, DPR 1, `quality=proof`.
- **Neither direction has been seen at its own designed quality.** Every AQ score below is qualified by
  that, and must-fix 8 exists to close it.

### 1.3 Grafts taken from A (the loser) — the mechanism, and where it lands

| # | Graft | Where it lands here |
|---|---|---|
| **G1** | **Per-section canvases replace B's single renderer.** Every canvas stays behind `components/gl/Scene.tsx` + `useGLCapability.ts`. B's volume is rebuilt as a **shared light model + shared post stack instantiated per section**, not one context for the document. Coherence is bought with shared uniforms; blast radius is not worth buying it with. | §3.1, §5 CQ-15 (rewritten), §7 w3-s07 |
| **G2** | **A's slice ordering and first ship.** Slice 1 is a shader change on the interim black frame that already exists — 30 min to a visible hero, not ≥ 75. B's volume lands *into that shader*, not into a new `World.tsx`. | §7 w3-s01 |
| **G3** | **A's still pipeline** — stills rendered *from the shader* inside `build:static`, not a separate script run by hand. Drift becomes structurally impossible instead of merely watched. | §4.9, §7 w3-s06 |
| **G4** | **A's anamorphic signature gate and its finish stack, specified to the tap**: streak 2 × 9 taps at ¼ res on the `L > 0.72` mask; halation 5-tap added at 0.18; grain σ **0.018** stepped at **12 Hz** (a film-gate cadence); cos⁴ edge falloff, corner 0.86 of centre. B's finish is under-specified and measured at roughly half its authored grain; A's is specified to the tap and measured in band (σ 0.0128–0.0184 on nine frames). | §3.3, §5 CQ-06 / CQ-17 / CQ-18, §7 w3-s04 |
| **G5** | **A's dependency-decision table**, every rejected library priced in kB against the specific fence it fails. Carried verbatim as the synthesis dependency contract. | §3.4 |
| **G6** | **A's supersession register** — exactly which `TC-HERO-PLATE-*` / `TC-HERO-SET-04/05` cases die and which stronger case replaces each, in the same slice. | §6.5 |
| **G7** | **A's four-width geometry tables** (1440/1280/834/390) with the closing assertion **"H1 crosses the figure by ≥ 40 px at all four"** — this is what closes rev7 F-5, and B's geometry table has no equivalent closing assertion. | §4.1, §5 CQ-19 |
| **G8** | **DPR cap 1.5 below 834 px + the `IntersectionObserver` parking rule** — only possible once G1 restores per-section canvases. | §3.5, §7 w3-s07 |
| **G9** | **A's edge-darkness gate**, restated per must-fix 7. B has no edge-darkness instrument at all and both frames visibly carry the effect. | §5 CQ-18 |

### 1.4 Must-fix, applied — each one is a gate or a slice in this document, not a note

| # | Judge's must-fix | Applied as |
|---|---|---|
| **M1** | **Grain into band.** B measured σ **0.00736–0.00974 on all nine frames** against its own authored 0.018 and its own CQ-06 floor of 0.010. | §3.3 authors σ = 0.018 at 12 Hz (G4); **CQ-06** keeps the band [0.010, 0.030] and adds *"measured at tier A `high`, not `proof`"*; **T-07** fails w3-s04 if it is out of band. |
| **M2** | **Layer separation.** Five layers declared, `layerParallaxPairwiseSeparation = [1.4524, 1.1915, 1.1750, 1.2903]` — only 1 of 4 adjacent pairs clears 1.35. *Re-space the volume, do not re-word the gate.* | §3.2 re-spaces the volume to **four layers at z −6.2 / −2.4 / 0 / +1.9**, authored so ≥ 3 adjacent pairs clear 1.35×; **CQ-03** unchanged at ≥ 3 layers, pairwise ≥ 1.35×. The gate is not re-worded. |
| **M3** | **Enforce the 0.17 ceiling instead of reporting it.** B's own instrument records `maxP95RelLuminance` 0.18782 / 0.19807 and `whiteOnGroundContrastAtWorstT` **4.415 / 4.233**; the judge's independent p95 probe of the name box gives **3.86 : 1**. | §3.6 **text-rect luma contract**: the shader receives up to 8 `vec4` text rects and **clamps ground luminance inside them per-pixel**, evaluated at every `t`, not at rest. **CQ-04a** carries the ceiling; **CQ-14** is the per-pixel contrast gate; both must be green on the **same build** (§5.2). |
| **M4** | **Fix both instruments before quoting another number.** A applies Rec.709 coefficients to gamma-encoded sRGB while its gates specify relative luminance (`proto/cinematic-A/measure.mjs:17`); B's CQ-02 is under-specified enough that the author read 0.10121 and the judge read 0.3636 from identical pixels. *"A gate two competent parties cannot reproduce is not a gate."* | §5.1 pins **one colour space, one tile grid, one text-rect rule** for every luminance gate, in the gate text, with the exact transform written out. **w3-s15** re-baselines every CQ number under the pinned instrument; **every number in §10 of both direction docs is void as a baseline** until then. |
| **M5** | **The 390 composition, both directions.** B: the three-line statement runs across the face and collar. A: the photograph sits behind the ledger and `DOWNLOAD CV` is the dimmest element in the fold. | §4.1's 390 column moves the statement **off the face**: figure focal drops to y 660 and the statement box occupies y 470→560 above it; **CQ-19** asserts *no text rect overlaps the figure's face-safe box at 390 or 834*, and **CQ-14** at 390 covers `Download CV` explicitly. Both are gates in **w3-s02** and **w3-s03**, not polish later. |
| **M6** | **CQ-01 must be a triple, not a single number** — A fails by crushing (p1 0.0015, p99 0.371); B's *superseded* first capture "passed" by clipping (p99 1.0000). | **CQ-01** is restated as a triple: p99 − p1 ≥ 0.85 **and** clipped-white share ≤ 0.5 % **and** crushed-black share ≤ 25 %. Neither exposure trick buys it. |
| **M7** | **Restate A's CQ-18 before grafting it.** As worded it cannot be satisfied by an asymmetric key (A measured 2.95–3.18 at 1440 because the frame centre is the dark copy column). | **CQ-18** measures **mean corner luma ÷ the plane's own lit mean** (the mean of ground pixels above the plane's median), not against the frame centre. Band [0.55, 0.90] retained. |
| **M8** | **Capture parity at designed quality.** Every frame judged was `proof`. | **w3-s15** delivers **10 frames at tier A `high`** — 4 viewports × {gl, still} + reduced-motion at 1440 and 390 — before AQ is re-scored. AQ may not be re-scored from a `proof` frame (§5.3). |
| **M9** | **Do not let the visual wave own the rev7 P0s.** The 390 dock swallowing the CV tap and the 222 × 352 panel at 1366 are functional failures. | **They are not slices in this document.** They ship in `t_w3_p0a`, independently and first. w3-s13 asserts them as regressions only (T-22), and states its dependency on `t_w3_p0a` having landed. |
| **M10** | **Record the capture supersession.** | §9.2 holds both of B's captures and names which one every citation means. |

### 1.5 Hard NOs — carried verbatim in force

1. **No `troika-three-text`, no `postprocessing`, no GSAP/ScrollTrigger, no `Text3D` typeface JSON.**
2. **No single `WebGLRenderer` for the whole document.** One context loss would take all six sections in a
   repo that has already shipped a page-wide GPU crash (`18c6beb`), and it forecloses parking off-screen
   sections. **CQ-15 is rewritten to assert one shared *light model*, not one renderer** (§5).
3. **No gate passed by exposure** — not by crushing to black, not by clipping to white. SPD may never be
   raised by darkening the frame: **PLANE-2's lit-mass floor (≥ 0.045) and CQ-01 are checked together.**
4. **No canvas or MSDF text for the name.** It deletes the text LCP candidate and the a11y object and
   raises stage-plane dominance by hiding ink from the instrument that measures it.
5. **No text rect whose ground exceeds 0.17 rel. luminance at any `t`** — gated per-pixel (M3).
6. **No SwiftShader number quoted as an fps claim.** `__fm.renderer` recorded on every perf row or the row
   is void.
7. **Gold stays the sourced-claim mark and nothing else.** No shader receives a gold uniform; the hero's
   three figures stay `self-reported` (CT-10).
8. **No bare removal.** Every slice lands its replacement in the same commit as the element it removes, and
   `TC-NFR-DEADCSS` kills the styles in that same commit.
9. **G-MV1 is not negotiable at any slice order** — "Ask Mini Vic" is never `display:none` below 834 px, and
   painted ⇔ pressable is one state.
10. **No Marvel/Disney name, mark, asset or claim in any shipped string.**

### 1.6 What was rejected, and why

| Rejected | Why |
|---|---|
| **A's whole composition as the winner** | D1 7 vs 8, AQ mean 3.25 vs 3.625 with **AQ-02 = 2, below the "no criterion under 3" floor**; 41 % of tiles carry no measurable structure; the shaft has no beam edge and the occluder is an elliptical matte (`my_avatar.avif` `hasAlpha false`). |
| **B's one-renderer architecture** | Hard NO 2. Blast radius, and it forecloses `IntersectionObserver` parking. |
| **B-07 as a 30-minute slice** (one camera path across six sections, touching `app/page.tsx`, all six mounts, removing six canvases) | Not a 30-minute slice on this codebase, and B-08…B-12 were all blocked on it. Here it is **w3-s07**, after the hero is already credible, and it does **not** remove the canvases (G1). |
| **A's CQ-01/02/05/18 numbers as a baseline** | Measured in gamma-encoded sRGB against gates specified in WCAG relative luminance. CQ-02's headline `PASS` inverts to FAIL in the gate's own space. |
| **B's CQ-02 as worded** | Not reproducible: 0.10121 (author) vs 0.3636 (judge) from identical pixels. |
| **B's removal row S-1 as written** ("Bench.tsx → lit lattice") | `Bench.tsx` carries the *content* of the calibration card. Deleting it would delete content (R7) and the a11y table. **Corrected here** (§2.4): the DOM table stays and remains the a11y object; only `BenchField.tsx` + `bench.glsl.ts` are deleted and the lattice is added as `aria-hidden` decoration bound to the same records. Logged as a conscious correction of the winning direction. |
| **Both AQ results as a PASS** | Both fail the ship bar. **Synthesis proceeds on B's image and A's delivery plan. It does not proceed to PASS.** |

---

## 2. Removal register (final)

**Rule O5-R (hard NO 8):** the removal happens *inside* the slice that lands its replacement. No bare
removal, no regression window. The interim frame (`83590944`) already stripped the *effects*; this register
is the **final disposition of every element**, including elements the interim frame left standing.

### 2.1 Hero — `components/sections/Hero/`

| # | Element · file | What the Owner's frame shows | Replacement | Slice |
|---|---|---|---|---|
| H-1 | Atmosphere scene · `HeroAtmosphere.tsx`, `atmosphere.glsl.ts` | Uniform mid-grey smear, no light direction, ~20 white specks (mean luma 0.408) | Raymarched volumetric density under **one key light** at world x −3.2 y +2.6 z +1.4, blue-noise-jittered, 48 steps at tier A, **inside the existing hero canvas** | w3-s01 |
| H-2 | Name plate · `Hero.module.css .namePlate` | Flat near-black rectangle behind "Vikram Deshpande" | Deleted. Type sits on the volume; the volume holds **≤ 0.17 rel. lum. inside the name rect at every `t`**, clamped per-pixel | w3-s02 |
| H-3 | Eyebrow plate · `.locationPlate` | Second flat black rectangle | Deleted; eyebrow set in the darkest quadrant, no fill | w3-s02 |
| H-4 | Role plate · `.rolePlate` | Third flat black rectangle | Deleted; same treatment | w3-s02 |
| H-5 | Statement plate · `.statementPlate` | Fourth flat black rectangle, three lines | Deleted; a **density gradient** (not a fill) authored into the volume behind the statement column — a lit surface, measurable as non-flat by CQ-02 | w3-s02 |
| H-6 | Portrait · `HeroPortrait.tsx` | 360×210 feathered greyscale rectangle low-left, a separate object beside the text | A **lit plane inside the volume at z −2.4**, receiving the key and occluding the density behind it. The DOM `<img>` stays the LCP element and the a11y object at the identical screen rect | w3-s03 |
| H-7 | Photo caption plate · `.captionPlate` | Fifth flat black rectangle | Deleted; caption set as mono type on the plane's shadow side | w3-s02 |
| H-8 | CTA pair · `.actions` pills | Two pills floating on the wash | Geometry and hit targets unchanged; the wash is gone and the volume darkens under the pill row so the border reads ≥ 4.5:1. **`Download CV` is explicitly gated at 390** (M5) | w3-s02 |
| H-9 | Ledger · `Hero.tsx` caliper row | Three caliper figures below the fold on the wash | Stays below the fold, **`self-reported` grade unchanged (CT-10)**, re-set on the volume's exit lobe with no plate | w3-s04 |

### 2.2 About — `components/sections/About/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| A-1 | Compass · `Compass.tsx`, `Compass.module.css` | Static ring of ten tick labels around a blown-out white radial starburst | **Ten-spoke particle instrument** — ten radial filaments; 7 answered spokes dense and lit, 3 open spokes sparse and unlit. **Structure, not brightness, carries the story** (carried metric, §6.4-2) | w3-s08 |
| A-2 | Field · `AboutField.tsx`, `field.glsl.ts` | Flat near-black with faint vertical ruling | Deleted. The instrument sits in the shared volume — same fog, same key, same grain | w3-s08 |
| A-3 | Ten-row list · `About.tsx` right column | A list with hairline separators; the visualisation is decorative | **List stays — it is the content (R7)** — and becomes the read-out: focusing a row lights its spoke; density is driven by the row's `sourced` flag. No information lives solely in the spoke | w3-s08 |
| A-4 | Legend swatches · `About.module.css .legend` | Two grey rules with explanatory text | Two sample filaments at answered/open density, captioned with the existing words | w3-s08 |

### 2.3 Experience — `components/sections/Experience/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| E-1 | Chart box · `Experience.tsx [data-chart]` | A framed rectangle containing the whole chart | Frame deleted; the chart becomes terrain the camera flies along. `[data-chart]` **keeps its accessible name and table-equivalent text** | w3-s09 |
| E-2 | Eight bars · `.bar` | Eight flat grey/white horizontal bars | Eight **strata slabs to scale**, length = duration on one axis from the same `start`/`end` numbers, depth-staggered; the 7.8-yr ANZ slab nearest at z −1.2 | w3-s09 |
| E-3 | Label plates (×8) · `.barLabel` | Black rectangle at each bar's left | Deleted; employer set as DOM type world-locked to its slab's leading edge; **gold only where `sourced === true`** | w3-s09 |
| E-4 | Duration plates (×8) · `.barValue` | Black rectangle at each bar's right | Deleted; mono type against the slab's lit face | w3-s09 |
| E-5 | Strata field · `CareerStrata.tsx`, `strata.glsl.ts` | Horizontally striped blur behind the bars | Deleted — the stripes *become* the strata geometry instead of a backdrop imitating it | w3-s09 |
| E-6 | Descent scene · `CareerDescent.tsx`, `descent.glsl.ts` | A second scene below the chart | Deleted; the camera's descent along the terrain is the descent. One scene, not two | w3-s09 |
| E-7 | Axis + year ticks · `.trackYears` | Hairline with 2010 / 2015 / 2020 / 2025 / now | **Kept as content**, re-set as world-locked mono type on the floor plane, no rule | w3-s09 |
| E-8 | In-chart note plate · `.chartNote` | Black rectangle over the field, three lines | Plate deleted; note set on the terrain's unlit face where nothing occludes | w3-s09 |

### 2.4 Skills — `components/sections/Skills/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| S-1 | Bench field · `BenchField.tsx`, `bench.glsl.ts` | Its own backdrop shader | Deleted; the lattice hangs in the shared volume | w3-s10 |
| S-2 | Bench decoration · `Bench.module.css` field/backdrop rules | A calibration table on its own backdrop | **Lit lattice** (`Lattice.tsx`, new): one node per capability × evidence-source pair; a tested cell is a lit node, an untested cell is a **hole the key light passes through**. `aria-hidden`, bound to the same records | w3-s10 |
| S-3 | Status glyphs · `statusLegend` ● ◐ ○ | Three glyphs in a legend row | **Kept verbatim (content)**, bound to the lattice: `production` = lit node + gold "measured in production" mark; `non-production` = lit node, no mark; `pending` = a hole | w3-s10 |

> **Correction to the winning direction, logged (§1.6).** B's row S-1 deleted `Bench.tsx` (510 lines).
> `Bench.tsx` renders the **content** of the calibration card and is the a11y table. It is **not deleted**.
> Only its backdrop and its field shader are. **No proficiency bars, ever** (`CLAUDE.md`).

### 2.5 Vitrine — `components/sections/Vitrine/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| V-1 | Card frames · `Vitrine.module.css` borders | Rounded rectangles with 1 px borders in a row | Borders deleted. Six **frames standing in the volume**; separation is depth and defocus, not a stroke | w3-s11 |
| V-2 | Line drawings · `Drawings.tsx`, `Drawings.module.css` | Thin white wireframe clip-art | Each repository's drawing becomes a **small volumetric object** on its frame, in the same material, driven by that repo's own record | w3-s11 |
| V-3 | Vitrine field · `VitrineField.tsx`, `vitrine.glsl.ts` | Flat near-black with faint vertical striping | Deleted; frames sit in the shared volume | w3-s11 |
| V-4 | Metadata rows · `.meta` (COMMITS / ACTIVE / STACK) | Small-caps blocks inside the card | **Kept as content**, re-set as world-locked mono type on the frame's lower edge. **`limits` keeps its full weight beside what the repo does** (`CLAUDE.md` §5). A `null` field renders as nothing, never as a zero | w3-s11 |

### 2.6 Listen — `components/sections/Listen/`

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| L-1 | Envelope field · `ListenField.tsx`, `listen.glsl.ts` | A separate backdrop shader | Deleted; the camera **comes to rest** — the volume settles, motion decays to zero over 1.2 s, grain remains | w3-s12 |
| L-2 | Channel rows · `Listen.tsx` four contact rows | Rows on the field | **Kept as content**; set on the resting plane. Gold jaws on LinkedIn + GitHub unchanged (G-L1 held) | w3-s12 |
| L-3 | Engage pill | A pill floating bottom-right | Geometry and `href` unchanged (G-C1 contract); the volume darkens under it for contrast. The synthetic introduction stays **labelled as synthetic** | w3-s12 |
| L-4 | Footer · `components/site/Footer.tsx` | Legal line on the flat page ground | **Kept verbatim**; sits on the world's darkest exit lobe | w3-s12 |

### 2.7 Persistent chrome

| # | Element · file | What the frame shows | Replacement | Slice |
|---|---|---|---|---|
| C-1 | MiniVic launcher · `components/MiniVicBot.tsx` | Round avatar button + "Ask Mini Vic" pill, bottom-right | Same position, same label, same hit target. **Never `display:none` below 834 px (G-MV1)**; the dock's backing becomes a local darkening of the volume instead of an opaque plate; the pill's opacity is frozen so a first-fold keyboard user still sees it (G-NEW-1) | w3-s13 |
| C-2 | Navigation · `components/site/Navigation.tsx` | "VIKRAM." on a black plate, MENU rule, "Download CV" pill | Plate deleted; wordmark on a fixed darkened band of the volume, ≥ 4.5:1 held by the same luma-ceiling contract as H-2 | w3-s13 |
| C-3 | Scroll progress · `app/page.tsx .scroll-progress` | A 2 px bar pinned to the top edge | Becomes the camera's position read-out — the same `useScroll` progress, drawn as a light seam rather than a solid rule | w3-s13 |
| C-4 | Any gold reaching a shader | — | **Gold out of every shader**; chroma gate moves onto the rendered frame | w3-s14 |

**33 rows** (hero 9 · about 4 · experience 8 · skills 3 · vitrine 4 · listen 4 · chrome 4 — one fewer than
B's 35 because S-1 is corrected into two rows and Footer moves to Listen). **Every row is replaced; no row
is polished. Every removal sits inside the slice that lands its replacement.**

---

## 3. Direction — the simulation school, on per-section canvases

### 3.1 The one idea (as amended by G1)

**One shared light model. One shared camera path. One shared post stack. Six canvases.**

The page reads as a single continuous shot: scroll is the camera's position on a path, and every
visualisation is an *object standing in the same volume*, lit by the same key, in the same fog, carrying
the same grain. That is why the boundaries stop reading as edges (CQ-07) and why six sections read as one
piece (AQ-08).

**But the renderer is not shared.** Coherence is bought with **shared uniforms** — `uKeyPos`, `uKeyIntensity`,
`uFogSigma`, `uCameraPos`, `uFocus`, `uGrainSigma`, `uTime` — published from one module
(`components/gl/world/lightModel.ts`) and consumed by every section's own canvas behind the existing
`components/gl/Scene.tsx` boundary. One context loss takes one section, not the document. Off-screen
sections park (§3.5).

**CQ-15 measures the shared light model, not a shared renderer** (hard NO 2): every mounted canvas reports
the same key vector and the same fog constants at the same scroll position, and the camera samples are C¹.

### 3.2 The material

1. **GPGPU particle field.** Position/velocity in a ping-pong FBO pair, advected by curl noise
   (∇ × ψ of a 3-octave simplex potential) so the flow is divergence-free and reads as smoke rather than
   confetti. Additive draw, no depth sort (additive is order-independent).
2. **Raymarched volumetric density** at half resolution: front-to-back accumulation through an FBM density
   field, single key light, Henyey–Greenstein phase `g = 0.35`, blue-noise-jittered start offsets to trade
   banding for grain (which the finish pass subsumes).
3. **Depth of field.** Circle-of-confusion from the depth buffer; one half-res gather with a 6-tap hex
   bokeh kernel. Focus rides the camera path. This is what makes CQ-16 and AQ-02 measurable.
4. **Layer spacing — re-spaced per M2.** Four layers at **z = −6.2 (haze-far), −2.4 (figure), 0 (name
   plane), +1.9 (dust-near)**. Adjacent parallax ratios are authored so **≥ 3 of 3 adjacent pairs clear
   1.35×** with margin; B's five-layer spacing produced [1.4524, 1.1915, 1.1750, 1.2903] and cleared only
   one. *The gate is not re-worded; the volume is re-spaced.*

### 3.3 The finish — grafted from A, specified to the tap (G4, M1)

One fullscreen composite at the end of each section's fragment pass. **Hand-written, 0 kB.**

| pass | technique | authored value | budget @1440 DPR-capped, scale 0.5 |
|---|---|---|---|
| anamorphic streak | horizontal-only separable blur, **2 × 9 taps at ¼ res** on the bright mask `L > 0.72` | H/V energy ratio ≥ 1.6 (CQ-17) | ~1.1 ms |
| halation | **5-tap** radial blur of the same mask, added at **0.18** | achromatic, screen-blended | ~0.5 ms |
| grain | value noise, **σ = 0.018**, stepped at **12 Hz** (film-gate cadence — cheaper and truer than per-frame) | CQ-06 band [0.010, 0.030] | ~0.2 ms |
| edge darkening | **cos⁴** falloff, corner **0.86** of the plane's lit mean | CQ-18 band [0.55, 0.90] | ~0.1 ms |
| dither | ordered 8×8 against 8-bit banding, from the same blue-noise texture | — | ~0.05 ms |

**Chroma is 0 by construction:** every term is a scalar density → scalar luma → `vec3(l)`. There is no
colour channel to drift (CQ-10). No shader ever samples gold.

### 3.4 Dependencies — the decision is *none* (G5, carried verbatim from A §2.2 / B §2.5)

| option | bundle cost | decision and the fence it fails |
|---|---|---|
| `troika-three-text` (MSDF in a worker) | **+ ~120 kB** | **Rejected.** Canvas glyphs are invisible to `hero_plane_dominance.mjs`'s ink set, to the text-contrast probe and to a screen reader; moving the H1 into the plane would raise SPD *by hiding ink* — the exact measurement-gaming the instrument fences off. It also deletes the text LCP candidate. |
| drei `<Text>` | same (wraps troika) | **Rejected**, same fences. |
| drei `<Text3D>` + typeface JSON | **+ ~200 kB** per weight for Source Serif 4 Latin | **Rejected.** No hinting, worse at small sizes, same a11y/LCP/SPD failures. |
| `postprocessing` | **+ ~95 kB** | **Rejected.** Its `EffectComposer` owns the render loop and the render-target lifecycle. `18c6beb` was exactly a second library owning a lifecycle it did not own — a page-wide crash for GPU visitors while headless probes stayed green. Every pass needed here is one `ShaderMaterial` plus one half-res target (~180 lines we own). |
| GSAP / ScrollTrigger | **+ ~70 kB** | **Rejected.** `framer-motion` 11.18.2 is already in the first-load bundle and already drives `.scroll-progress` via `useScroll`. The camera path needs `useScroll` + a spring; that is what it does. |
| **DOM `<h1>` + the light model** | **0 kB** | **Chosen.** The only option where the name is still selectable, announced, contrast-measurable, and the LCP element. |

**Net new runtime dependencies: 0.** This is the single most load-bearing architectural choice in this
document. It keeps the bundle ceiling reachable, keeps R3F 9.7.0 / React 19.2.8 the only lifecycle owners,
and keeps the `?gl=force` crash surface identical to the one already probed.

### 3.5 The GPU-class ladder (B §2.6 + G8)

Tier is chosen once at boot by `components/gl/useGLCapability.ts` (today it returns
`'probing' | 'supported' | 'unsupported'`; it gains a `tier` from `WEBGL_debug_renderer_info`,
`MAX_TEXTURE_SIZE`, `devicePixelRatio` and a 12-frame warm-up timing probe).

| Tier | Detected as | Particles (FBO) | Raymarch steps | DOF | DPR cap |
|---|---|---|---|---|---|
| **A** discrete | non-software renderer, warm-up p50 < 6 ms | 262 144 (512²) | 48 | 2-tap half-res | 2.0 |
| **B** integrated | non-software renderer, warm-up p50 6–12 ms | 65 536 (256²) | 24 | 1-tap half-res | 1.5 |
| **C** low / mobile | warm-up p50 > 12 ms, or `innerWidth < 480` | 16 384 (128²) | 12 | off — depth-tinted fog instead | 1.25 |
| **D** none | `?gl=off`, no WebGL2, context loss, `prefers-reduced-motion`, or a `Scene` boundary trip | — | — | — | AVIF still |

**G8 additions, only possible because canvases are per-section:**
- **DPR is capped at 1.5 below 834 px** regardless of tier, and never raised adaptively upward.
- **Only the section intersecting the viewport renders.** An `IntersectionObserver` on each `Scene`
  parks every other canvas (`rAF` unsubscribed, no draw calls). This is the mobile-thermal control and it
  is impossible under a single renderer.
- **Demotion is one-way within a session**: `__fm.frameTimes` p95 > 20 ms for 60 consecutive frames demotes
  one tier and never promotes back.

The brief's floor of ≥ 100 k points on a mid GPU is met at tier A (262 144) and **deliberately not at
tier B** (65 536): 100 k additive points at DPR 1.5 on an integrated GPU does not hold 16.7 ms, and frame
time is a gate (CQ-08) while particle count is not. **Logged as a conscious decision.**

### 3.6 Text inside the world — the decision, and the luma contract (M3)

**DOM text over a world-locked anchor. In-world MSDF is rejected** (§3.4, hard NO 4).

The one thing DOM text cannot do — *be inside the fog* — is bought back two ways:

**(a) The text-rect luma contract.** Each section publishes up to **8 `vec4` text rects** (x0, y0, x1, y1 in
plane-normalised coordinates) to its shader. Inside every rect the shader **clamps accumulated ground
luminance to ≤ 0.17 rel. lum. per-pixel, evaluated at every `t`** — not sampled at rest, not a mean. With
`--white` #F6F6F6 (L ≈ 0.94) that is exactly the ≥ 4.5:1 contract, and it is the fix for the failure both
the author's instrument (`whiteOnGroundContrastAtWorstT` 4.415 / 4.233) and the judge's independent probe
(3.86 : 1 at the name box p95) recorded.

**The clamp is bounded, and the bound is a gate** (carried from `HERO-SETPIECE-v3` §4.2): the clamp's
−50 % contour must lie **inside the union of the fold's text rects dilated 8 px** — the same dilation the
SPD instrument uses. Any wider and the clamp would buy contrast by darkening pixels that count in `Σ_P m`,
i.e. by lowering SPD to raise contrast. **CQ-11 and CQ-14 must be green on the same build** (hard NO 3).

**(b) The name's entry** is an in-world particle assembly against a build-time SDF of the name, which
crossfades to the DOM `<h1>` at the end of the beat. The particle layer is `aria-hidden`; the `<h1>` is in
the server-rendered HTML and painted from first byte.

**Consequence, stated:** under `?gl=off`, under `prefers-reduced-motion`, and on any GPU failure, every word
is still exactly where it was, at exactly the same contrast. **The scene is never the content.**

---

## 4. Per-section spec

Geometry is CSS px at DPR 1. **Perf figures are budgets to be measured in the slice, not measurements.**
Ladder is A → B → C → D per §3.5 in every section; only deviations are noted. Every canvas is
`aria-hidden="true"`. Nothing plays by default; no audio autoplay.

### 4.0 Global — the camera path

| Scroll `s` | Place | Camera (world units) | Focus distance |
|---|---|---|---|
| 0.00–0.14 | hero | (0, 0, 6) → (0, −0.4, 5.2) | 2.4 (the figure plane) |
| 0.14–0.32 | about | arc to (−4.2, −1.6, 4.0) | 3.0 (the spokes) |
| 0.32–0.55 | experience | descend along +x to (6.0, −5.4, 3.2) | 2.0 → 5.0 sweep |
| 0.55–0.70 | skills | rise to (6.4, −3.0, 5.6) | 2.8 (the lattice) |
| 0.70–0.88 | vitrine | dolly +x through the frames, (10.0 → 16.0, −3.0, 4.4) | rides frame *n* |
| 0.88–1.00 | listen | decelerate to rest at (18.0, −3.2, 5.0) | 3.6, fixed |

C¹ continuous (Catmull–Rom on the 7 knots, tangent-matched); no cut anywhere (CQ-15). The path is a pure
function of `s` in `components/gl/world/path.ts`; each section's canvas samples it for its own uniforms.
Under `prefers-reduced-motion` every canvas pins to its section's rest knot.

### 4.1 `#hero` — "Vikram Deshpande"

**Recruiter sentence the section is built to produce:** *"A delivery lead in Melbourne — sixteen years,
currently on the ATO's Payday Super program — and he was standing in the light on his own page."*

**Storyboard.** *enter* 0–1.6 s: the volume lifts from black as the key comes up; the name assembles from
~40 k particles onto the name SDF and crossfades to the `<h1>` at 1.45–1.60 s. *rest* 1.6 s → scroll: the key
drifts on a 12 s cycle so the ground *under and between* the letters swings (CQ-04a) while the clamp holds
the ceiling; the figure plane is still. *exit*: as `s` → 0.14 the density gate closes left-to-right and the
camera arcs.

**Geometry — four widths (G7), with the 390 composition corrected (M5).**

| | 1440×900 | 1280×800 | 834×1194 | 390×844 |
|---|---|---|---|---|
| Volume plane | full-bleed 1440×900 | 1280×800 | 834×1194 | 390×844 |
| Name box | 96→1104, 300→412 (92 px) | 80→1024, 268→368 (82 px) | 48→786, 320→464, 2 lines (64 px) | 20→370, 292→412, 2 lines (40 px) |
| Eyebrow baseline | y 258 | y 232 | y 286 | y 262 |
| Role line | y 432→462 | y 388→416 | y 484→512 | y 430→454 |
| Statement box | 96→680, 476→560 | 80→624, 432→512 | 48→560, 528→612 | **20→370, 470→560** |
| CTA row | 96→420, 600→644 | 80→392, 548→590 | 48→400, 640→686 | 20→370, 588→686 (stacked, ≥ 48 px targets) |
| Figure plane (screen rect) | 792→1344, 168→792 | 704→1200, 150→704 | full-bleed behind, focal (417, 760) | full-bleed behind, **focal (195, 660)** |
| Face-safe box (no text rect may overlap) | 980→1180, 210→430 | 872→1050, 190→384 | 330→504, 640→880 | 140→250, **560→760** |
| Ledger | y ≥ 900 (below fold) | ≥ 800 | ≥ 1194 | ≥ 844 |

**Closing assertions (CQ-19, gated in w3-s03):**
- **The H1 crosses the figure plane by ≥ 40 px at all four widths** (closes rev7 F-5).
- **No text rect overlaps the face-safe box at 834 or 390** (closes M5 — B's 390 statement across the face).
- **`Download CV` is not the lowest-contrast element in the fold at 390** — its measured ratio is ≥ the
  median of the fold's text ratios and ≥ 4.5:1 absolute (closes A's 390 failure).

**Passes (tier A):** GPGPU 2 draws → particles (additive, 262 k) → raymarch (half-res, 48 steps) →
upsample + composite → DOF → finish. Text: DOM. DPR cap 2.0 (1.5 below 834).

**Data contract.** `app/data/portfolio/hero.ts` — `name` drives the SDF; `role`, `location`, `statement`,
`actions`, `links` are DOM text **verbatim** (R7); `ledger[3]` keeps `value` / `label` / `source` and the
**`self-reported`** caliper grade (CT-10 — never `sourced`).

**Assets.** `public/assets/hero/figure-1100.avif` ≤ 190 kB (critical, the DOM LCP image and the in-world
plane texture) · `public/assets/world/name-sdf.png` ≤ 90 kB (after first paint) ·
`public/assets/world/bluenoise-64.png` ≤ 6 kB · `public/assets/world/still-hero.avif` ≤ 500 kB (the
`?gl=off` LCP element). **Section total ≤ 786 kB; no single file > 500 kB.**

**Perf budget @1440 DPR 1 tier A (16.7 ms):** GPGPU 0.8 · particles 2.6 · raymarch 5.4 · composite 0.9 ·
DOF 2.2 · finish 0.6 · DOM + compositor 1.2 · **headroom 3.0** = 13.7 ms.

**Degradation ladder.** A → B → C per §3.5; **D = `still-hero.avif`, rendered from this shader inside
`build:static`** (§4.9). Under `prefers-reduced-motion` the canvas does not mount; the still is the fold.

**a11y.** `<h1>` in the server-rendered HTML, painted before any GL, the LCP element. Focus order:
skip-link → nav → h1 → CTA primary → CTA secondary → MiniVic. Figure `<img>` keeps its existing alt.
Particle layer `aria-hidden`. **No pressable inside the declared plane** (TC-HERO-PLANE-03).

### 4.2 `#about` — "Ten dimensions, answered"

**Recruiter sentence:** *"Seven of the ten are answered with evidence; three are open, and the picture says
which without a single score."*

**Storyboard.** *enter*: as the camera arcs in, ten filaments extrude from the origin over 900 ms, answered
spokes first. *rest*: answered spokes hold ~3× the density of open spokes and drift; open spokes are sparse
and unlit. *scroll-through*: the focused row's spoke gains a 1.4× density envelope. *exit*: fog closes over
the far spokes as the camera descends.

**Geometry.** Instrument centre / radius: 1440 → (300, 566) r 220 · 1280 → (268, 520) r 200 ·
834 → (417, 470) r 240 (instrument above list) · 390 → (195, 400) r 150 (instrument above list).
List column: 1440 → x 420→920 · 1280 → 380→840 · 834 / 390 → full width below the instrument.

**Passes:** GPGPU (spoke-constrained curl) → particles → shared raymarch → DOF → finish.

**Data contract.** `app/data/portfolio/about.ts` — `dimensions[10]`, each with `side` and `sourced`.
Spoke density = f(`sourced`); `side === 'role'` ⇒ `sourced === false` ⇒ sparse and unlit. **7 answered /
3 open.** The list is the content and is fully readable with the instrument absent.

**Carried story metric (§6.4-2), re-expressed on the new instrument:** `min(open sector structure) ≥ 3.0 ×
max(answered sector structure)` on the **structure** channel, `≥ 0.20` absolute, and **no inversion on the
luminance channel** (`answeredMean / openMean ≥ 1.20`). Structure is measured frequency-selectively — a plain
contrast measure reads the shimmer term as structure. Asserted by T-08.

**Perf budget:** GPGPU 0.6 · particles 2.9 · raymarch 4.8 · DOF 2.2 · finish 0.6 · DOM 1.4 = 12.5 ms.
**Assets:** `still-about.avif` ≤ 500 kB (lazy). **a11y:** each row focusable; focusing lights its spoke —
visual only, **no information lives solely in the spoke**.

### 4.3 `#experience` — "Sixteen years, to scale"

**Recruiter sentence:** *"Eight roles drawn to their real length on one axis — the eight-year one is
obvious, and three of them carry a figure with a source."*

**Storyboard.** *enter*: the camera crests and the terrain resolves out of fog front-to-back.
*scroll-through*: the camera descends along +x; slabs pass at a rate proportional to their duration.
*exit*: the terrain falls away below frame.

**Geometry.** Terrain band: 1440 → x 80→1360, y 230→600 · 1280 → 72→1208, 210→540 · 834 → 32→802, 300→760 ·
390 → 16→374, 280→700. Slab length = `(end ?? NOW) − start` × (band width / 16.4 yr). Depth order: ANZ
(7.8 yr) nearest at z −1.2; the rest recede to z −4.0 by ascending duration.

**Passes:** instanced slab geometry (8 instances) → shared raymarch → DOF (focus rides the camera) → finish.

**Data contract.** `app/data/portfolio/experience.ts` — `roles[8]` with `id`, `start`, `end | null`,
`sourced`, `record`. **Three roles are `sourced`; five carry an open bracket** — an open bracket is an
*unlit slab face with the bracket glyph*, never an invented number (`CLAUDE.md` prime directive 3). Gold
appears only on a `sourced` employer string. Year ticks 2010 / 2015 / 2020 / 2025 / now from the same spans.

**Perf budget:** geometry 1.1 · raymarch 5.0 · DOF 2.4 · finish 0.6 · DOM 1.6 = 10.7 ms.
**Assets:** `still-experience.avif` ≤ 500 kB (lazy). **a11y:** `[data-chart]` keeps its accessible name and
table-equivalent text; MiniVic must not occlude `[data-chart]` or `.trackYears` (G-E2) at 1440 / 1366 / 834 / 390.

### 4.4 `#skills` — "Calibration card"

**Recruiter sentence:** *"It tells me where each capability was measured — and it is equally clear about the
ones that were not."*

**Storyboard.** *enter*: the lattice rises into the key, tested nodes igniting in evidence order.
*rest*: light passes **through the holes** where nothing was tested. *exit*: the lattice edges into defocus.

**Geometry.** Lattice: 1440 → x 120→1320, y 260→640, 13 columns × n rows · 1280 → 100→1180, 240→580 ·
834 → 40→794, 300→820 (7 columns, scrolled) · 390 → 16→374, 280→760 (4 columns, scrolled).

**Passes:** instanced node geometry → shared raymarch → DOF → finish.

**Data contract.** `app/data/portfolio/skills.ts` — `sources[13]` (`programme` / `repository` /
`credential`) × capability rows, each with `where`, source ids and `EvidenceStatus`. `production` = lit node
**and** the gold "measured in production" mark; `non-production` = lit node, no mark; `pending` = **a hole**.
`statusLegend` glyphs ● ◐ ○ ship verbatim. **No proficiency bars, ever.**

**Perf budget:** geometry 1.3 · raymarch 4.6 · DOF 2.0 · finish 0.6 · DOM 1.8 = 10.3 ms.
**Assets:** `still-skills.avif` ≤ 500 kB (lazy). **a11y:** `Bench.tsx`'s table **remains a table in the a11y
tree**; the lattice is `aria-hidden` decoration of it (§2.4 correction).

### 4.5 `#vitrine` — "Six of thirty-eight"

**Recruiter sentence:** *"Six repositories, and each one printed what it does not do next to what it does."*

**Storyboard.** *enter*: frame 1 comes into focus at the near plane. *scroll-through*: the camera dollies
+x; focus rides frame *n*; frames *n±1* sit in bokeh. *exit*: the last frame defocuses as the camera decelerates.

**Geometry.** Frame *n* at rest: 1440 → 320 × 480 centred (720, 470), neighbours at ±420 px and z −1.6 ·
1280 → 300 × 450 at (640, 430) · 834 → 420 × 560 at (417, 660) · 390 → 330 × 470 at (195, 520). Horizontal
carousel semantics and keyboard paging unchanged.

**Passes:** 6 instanced frame planes + per-frame volumetric object → shared raymarch → **DOF is load-bearing
here** (CQ-16) → finish.

**Data contract.** `app/data/portfolio/vitrine.ts` — six `repositories`, each with description, **`limits`
(printed beside what it does — non-negotiable)**, and `commits` / `active` / `stack`, `null`-safe: a null
field renders as nothing, never as a zero. A `Source` URL carries gold **only** when the deployment is live.

**Perf budget:** geometry 1.4 · raymarch 4.4 · DOF 2.8 · finish 0.6 · DOM 1.9 = 11.1 ms.
**Assets:** `still-vitrine.avif` ≤ 500 kB (lazy). **a11y:** each frame is a focusable article; focus moves
the carousel and the camera together, so a keyboard user and a mouse user see the same frame. Reduced
motion: the camera jumps, the DOM scrolls.

### 4.6 `#listen` — "Feedback & coffee?"

**Recruiter sentence:** *"Four ways to reach him, and the introduction says out loud that it is synthetic."*

**Storyboard.** *enter*: the camera decelerates; particle velocity decays to zero over 1.2 s. *rest*: only
grain and a slow halation breath remain — the shot ends. **There is no exit.**

**Geometry.** Card: 1440 → 720 × 420 centred (720, 470) · 1280 → 660 × 400 at (640, 430) ·
834 → 754 × 560 at (417, 640) · 390 → 358 × 620 at (195, 520).

**Passes:** raymarch (decayed density) → finish. No DOF at rest.

**Data contract.** `app/data/portfolio/listen.ts` — four `channels` (email, phone, linkedin, github) with
`label` / `href` / `kind`; gold jaws on LinkedIn + GitHub (G-L1 held). The synthetic introduction stays
**labelled as synthetic**.

**Perf budget:** raymarch 3.8 · finish 0.6 · DOM 1.4 = 5.8 ms.
**Assets:** `still-listen.avif` ≤ 500 kB (lazy). **a11y:** all four channels are links with visible text;
`mailto:` subject and body identical to the Vitrine engage action (**two different mailto promises = FAIL**,
G-C1).

### 4.7 MiniVic chrome (persistent)

Fixed, outside the camera path, above every canvas.

**Geometry:** launcher pill + avatar bottom-right, 12 px inset at every viewport; hit target ≥ 44 × 44 CSS px;
panel ≥ 320 px wide at 1366.
**G-MV1 (immovable):** never `display:none` below 834 px; painted ⇔ pressable is one state.
**Treatment:** the plate becomes a local darkening of the volume; opacity frozen (G-NEW-1) so a first-fold
keyboard user sees it. Never occludes `[data-chart]` / `.trackYears` (G-E2).
**Contrast:** ≥ 4.5:1 for the pill label at every viewport on `/`, `?gl=force` and `?gl=off`.

> **M9, stated as a boundary.** The rev7 P0s — the 390 dock swallowing the CV tap, and the 222 × 352 panel at
> 1366 — are **functional failures and are not slices in this document.** They ship in `t_w3_p0a`.
> w3-s13 asserts them as regressions (T-22) and declares `t_w3_p0a` a prerequisite.

### 4.8 Assets — the whole budget

| Asset | Format | Ceiling | Critical path? |
|---|---|---|---|
| `public/assets/hero/figure-1100.avif` | AVIF, greyscale, 1100 × 1240 | ≤ 190 kB | yes |
| `public/assets/world/name-sdf.png` | PNG-8 R8, 1024 × 256 | ≤ 90 kB | no |
| `public/assets/world/bluenoise-64.png` | PNG-8 R8, 64 × 64 | ≤ 6 kB | no |
| `public/assets/world/still-{hero,about,experience,skills,vitrine,listen}.avif` | AVIF, greyscale | ≤ 500 kB each, target ≤ 180 kB; **total ≤ 1.1 MB** | hero still only |

**No video on the critical path. Nothing plays by default. No audio autoplay.** No file in `out/` exceeds
500 kB (CQ-13, `TC-NFR-PERF`).

### 4.9 The still pipeline (G3) — drift is structurally impossible

Stills are **rendered from the shader inside `build:static`**, not by a separate script run by hand:
`scripts/build/scene_stills.mjs` (new) launches headless Chrome at `?gl=force`, parks the camera at each
section's rest knot, waits for a settled frame, `toDataURL` → **`sharp`** (already in the toolchain,
`scripts/assets/generate_hero_formats.mjs`) → AVIF q42. **A still can never stop matching the shader that
produced it**, because the same build produces both.

On this GPU-less host `sharp` runs at `-threads 2, nice 19`, never beside a Playwright lane. If a still
fails its own CQ-01/CQ-02, **the slice reports RED with the numbers rather than shipping a blank.**

---

## 5. The gate set

### 5.1 The instrument, pinned once (M4) — a gate two competent parties cannot reproduce is not a gate

Every luminance gate below is measured with **exactly** this instrument. Any number produced any other way
is void.

- **Colour space.** sRGB 8-bit → linear (`c ≤ 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4`) →
  **WCAG relative luminance** `Y = 0.2126 R + 0.7152 G + 0.0722 B`. Coefficients are applied to **linearised**
  channels, never to gamma-encoded sRGB. *(This is the exact defect that inverted A's CQ-02 from PASS to
  FAIL: `proto/cinematic-A/measure.mjs:17`.)*
- **Tile grid.** Non-overlapping **64 × 64 px** tiles anchored at (0, 0) of the captured viewport. A partial
  tile at the right/bottom edge is **discarded**, not padded.
- **Text-rect rule.** "Ground pixels" = all pixels **outside** the union of the fold's text rects **dilated
  8 px** — the same dilation `hero_plane_dominance.mjs` uses for its ink set. A tile is excluded from CQ-02
  if **any** of its pixels falls inside that union. *(This is the exact under-specification that produced
  0.10121 vs 0.3636 from identical pixels.)*
- **Ink classification** uses `collectInkRects` / `decodeLuma` from `scripts/validate/hero_plane_dominance.mjs`,
  so "text" and "ground" mean here what they already mean in this repo.
- **Capture.** Chromium `--no-sandbox`, one browser at a time, `deviceScaleFactor 1`, at **1440 × 900** and
  **390 × 844** unless stated, on `/`, `/?gl=force` and `/?gl=off`. Temporal gates drive
  `window.__fm.render(t)` — deterministic, never wall-clock.
- **Quality.** Gates are measured at the **designed quality** for the tier under test. A `proof`-quality
  frame may be captured for triage but **may never satisfy a gate or feed an AQ score** (M8).

The pinned instrument ships as `scripts/validate/cq_probe.mjs` (w3-s15) and is the only implementation.

### 5.2 CQ — instrumented cinematic gates

| ID | What it measures | Method | @1440 × 900 | @390 × 844 |
|---|---|---|---|---|
| **CQ-01** | Dynamic range, **as a triple** (M6) | ground pixels, §5.1 instrument: (a) p99 − p1; (b) share of pixels at Y ≥ 0.99; (c) share at Y ≤ 0.02 | (a) ≥ 0.85 **and** (b) ≤ 0.5 % **and** (c) ≤ 25 % | (a) ≥ 0.80 **and** (b) ≤ 0.5 % **and** (c) ≤ 25 % |
| **CQ-02** | Flat fill | share of 64 × 64 tiles with luma σ < 0.01, tiles touching a dilated text rect excluded (§5.1) | ≤ 0.15 | ≤ 0.20 |
| **CQ-03** | Depth (M2) | distinct parallax ratios from `__fm.layers[]` over a 200 px scroll delta; adjacent pairwise separation ≥ 1.35× | ≥ 3 layers, ≥ 3 pairs clear | ≥ 3 layers, ≥ 3 pairs clear |
| **CQ-04a** | Light through type, **temporal** (M3) | mean luma of **ground-only** pixels inside the name rect across a deterministic 3 s sweep: `max_t − min_t`; **and** `max_t(p95 ground luma) ≤ 0.17`, evaluated per-pixel at every sampled `t` | swing ≥ 0.12 **and** ceiling ≤ 0.17 | swing ≥ 0.10 **and** ceiling ≤ 0.17 |
| **CQ-04b** | The name is built from light | particle coverage inside the glyph area over the entry beat, on `__fm.render(t)` frames | ≤ 0.05 at t = 0 → ≥ 0.45 at t = 1.45 s | same |
| **CQ-05** | Volumetric term present | luma ratio between brightest and darkest decile along the plane's long axis, ground only, monotone over ≥ 70 % of the traverse | ≥ 16:1 (4 stops) | ≥ 11:1 (3.5 stops) |
| **CQ-06** | Grain amplitude (M1) | σ of a 3 × 3 high-pass over ≥ 8 flat ground patches, **at tier A `high`** | σ ∈ [0.010, 0.030], authored 0.018 | σ ∈ [0.010, 0.030] |
| **CQ-07** | Boundary continuity | at 24 scroll positions, mean luma of the 16 px band either side of each section boundary; \|Δ\| | ≤ 0.20 at every position | ≤ 0.20 |
| **CQ-08** | Frame time | p95 of `__fm.frameTimes` over 300 frames with `__fm.renderer` recorded. **A SwiftShader result is structural only and is never an fps claim** (hard NO 6) | p95 ≤ 16.7 ms, DPR 1, tier A on a mid GPU | p95 ≤ 16.7 ms, tier C |
| **CQ-09** | Reduced motion | with `prefers-reduced-motion: reduce`, CQ-01/02/03/05/06/10/14/18 all pass on the static composition | all pass | all pass |
| **CQ-10** | Chroma 0 | max over non-gold pixels of `max(R,G,B) − min(R,G,B)`; gold pixels identified by the `--gold` token value | ≤ 2/255 | ≤ 2/255 |
| **CQ-11** | Stage-plane dominance **(carried)** | `scripts/validate/hero_plane_dominance.mjs`, 4 viewports × {`/`, `?gl=force`}; **checked on the same build as CQ-01 and CQ-14** (hard NO 3) | SPD ≥ 0.78 **and** lit mass ≥ 0.045 | same |
| **CQ-12** | Vitals **(carried)** | LCP + CLS on the static export, 3 runs, median | LCP < 2.5 s, CLS < 0.05 | same |
| **CQ-13** | Budgets **(carried)** | every file in `out/` ≤ 500 kB; first-load JS gzip and world chunk gzip vs §8 ceilings | ≤ 500 kB / ≤ 200 kB gz / ≤ 260 kB gz | same |
| **CQ-14** | Text contrast **(carried)** | every visible text node vs its measured local ground at the **95th percentile** under each rect (not the mean — one bright shaft across one word is the failure case), on `/`, `?gl=force`, `?gl=off` | ≥ 4.5:1, **0 failing pixels** | ≥ 4.5:1, 0 failing pixels |
| **CQ-15** | **One shared light model** (rewritten, hard NO 2) | every mounted canvas reports identical `uKeyPos`, `uKeyIntensity`, `uFogSigma` and `uGrainSigma` at the same scroll position; camera sampled at 200 scroll steps is C¹ (no \|Δ²C\| spike > 6 × median). **Renderer count is *not* gated at 1 — per-section canvases are required** | uniforms identical to 1e-4; 0 spikes | same |
| **CQ-16** | Defocus is real | Laplacian-variance ratio between the in-focus frame and its neighbour at ±420 px in `#vitrine` | neighbour ≤ 0.35 × focus | ≤ 0.45 × focus |
| **CQ-17** | Anamorphic signature **(grafted, G4)** | bright-mask (`L > 0.72`) energy: horizontal extent ÷ vertical extent | ≥ 1.6 | ≥ 1.4 |
| **CQ-18** | Edge darkness **(grafted + restated, M7)** | mean corner luma ÷ **the plane's own lit mean** (mean of ground pixels above the plane's median) — *never* against the frame centre, which is the dark copy column under an asymmetric key | ∈ [0.55, 0.90] | ∈ [0.55, 0.90] |
| **CQ-19** | Hero geometry **(grafted, G7 + M5)** | measured rects at all four widths: (a) H1 ∩ figure plane vertical overlap; (b) no text rect overlaps the face-safe box; (c) `Download CV` ratio ≥ the fold's median text ratio | (a) ≥ 40 px; (b) 0 overlaps; (c) true | same, 1280 / 834 / 390 included |
| **CQ-20** | GPU safety **(carried)** | `/?gl=force` load | **0 pageerrors**, canvases ≥ 1; `?gl=off` copy fully readable | same |

**20 numbered gates, 21 rows (CQ-04 is a pair), each with a method and a threshold at two or more
viewports.** Far above the ≥ 10 the task requires.

> **Superseded threshold, retained (hard NO 8 / immovable 9).** The brief's illustrative *"glyph luma varies
> ≥ 0.35 across a 3 s sweep"* is **unattainable simultaneously with AA contrast under white type**: with
> `--white` #F6F6F6 (L ≈ 0.94), a 4.5:1 ratio caps the ground under the glyph at L ≤ 0.17, so the reachable
> swing is ≤ 0.17 and stroke pixels are constant by construction. It is replaced by a **strictly stronger
> pair** — CQ-04a (a 0.12 swing **plus** a hard 0.17 ceiling the original never asserted, enforced per-pixel
> at every `t`) and CQ-04b (the assembly must actually happen). Nothing is deleted.

### 5.3 AQ — the aesthetic rubric

Scored 0–5 on **ten frames at designed quality** (M8): `#hero` at 1440 / 1280 / 834 / 390 × {gl, still},
plus reduced-motion at 1440 and 390; sections 2–6 at 1440 × {gl, still} as they land.
**Scored by an independent reviewer who implemented none of it. Never by the author.**

| ID | Criterion | 0 | 5 |
|---|---|---|---|
| **AQ-01** | Light as material | flat fill, no source | one key light is legible; every value in frame is explained by it |
| **AQ-02** | Depth and atmosphere | one plane | foreground / subject / far all separated by haze and defocus |
| **AQ-03** | Type struck into the image | type on a plate | type shares the frame's light; nothing behind it is a rectangle |
| **AQ-04** | Motion with intent | loops or drifts | a clear enter, a rest that holds, an exit that hands off |
| **AQ-05** | Composition | competing elements | one dominant plane, a clear subject, deliberate negative space |
| **AQ-06** | Material finish | clean digital gradient | grain, halation and edge darkness read as one process |
| **AQ-07** | Restraint | ornament without meaning | every element carries information or light; nothing else is present |
| **AQ-08** | Coherence across six sections | six different worlds | one world; a reader could not tell where one shader ends |

**Ship bar: mean ≥ 4.0 and no criterion below 3.**

**Where we stand, and it is not a pass.** The judge scored the winning direction's prototype
**mean 3.625, no criterion below 3** (A: 3.25, with AQ-02 = 2, below the floor). **Both directions fail the
ship bar today.** The judge named the exact fix: **M1, M2, M3 and M5**. Those four are gates in w3-s02,
w3-s03 and w3-s04. **AQ is re-scored only after w3-s15 delivers the ten designed-quality frames**, and a
`proof` frame may never feed an AQ score.

Current AQ, for the record, with the frame beside each number (judge §2, D2):

| AQ | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | mean |
|---|---|---|---|---|---|---|---|---|---|
| **B (winner) on `proof`** | 4 | 4 | 3 | 4 | 3 | **3** | 4 | 4 | **3.625** |
| **A on `proof`** | 3 | **2** | 4 | 3 | 3 | 4 | 4 | 3 | **3.25** |

AQ-06 = 3 for B is the grain finding (M1); AQ-05 = 3 for both is the 390 composition (M5); AQ-02 held off
5 is the layer separation (M2).

### 5.4 Instruments the implementation must expose

`window.__fm` — greenfield (`grep -rn "__fm" app components lib scripts tests` today returns only
`app/error.tsx:35 '__fm_error_autoretry_at'`, so it collides with nothing):

```
window.__fm = {
  renderer: string,                    // UNMASKED_RENDERER_WEBGL, or 'none'
  tier: 'A'|'B'|'C'|'D',
  dpr: number,                         // the applied cap
  frameTimes: number[],                // ring buffer, last 600
  layers: [{ id, z, transform }],      // CQ-03
  grainSigma: number,                  // CQ-06 cross-check
  lightModel: () => ({ keyPos, keyIntensity, fogSigma, grainSigma }),  // CQ-15
  camera: () => ({ x, y, z, focus }),  // CQ-15
  textRects: () => Array<[number,number,number,number]>,               // CQ-04a / CQ-14 / CQ-19
  render: (t: number) => Promise<void>,// deterministic frame at time t
  ready: Promise<void>,
}
```

Exposed **only** when `process.env.NODE_ENV !== 'production'` **or** `?fm=probe` is present, so the
production bundle carries the hooks but never advertises them (measured as part of CQ-13).

**The bus lands in slice 1** (w3-s01), not after the first four visible slices. That ordering cost the
losing direction a point in D4 and it is not repeated here.

---

## 6. TDD cases — written before the code

Order of authorship is **non-negotiable**: test file → red run recorded → implementation → green run
recorded → screenshot at 1440 / 1280 / 834 / 390 → push.

`[C]` = carried instrument (exists today, must not regress). `[N]` = new. Superseded cases are **replaced
in the same slice, never deleted** (§6.5).

| # | File | Assertion | Threshold | Viewports | Slice |
|---|---|---|---|---|---|
| T-01 `[N]` | `tests/overhaul/cq-luma-range.spec.ts` | CQ-01 **triple**: range, clipped-white share, crushed-black share | ≥ 0.85 / ≥ 0.80; ≤ 0.5 %; ≤ 25 % | 1440, 390 | w3-s01 |
| T-02 `[N]` | `tests/overhaul/cq-flat-fill.spec.ts` | CQ-02 flat-tile share under the §5.1 instrument | ≤ 0.15 / ≤ 0.20 | 1440, 390 | w3-s02 |
| T-03 `[N]` | `tests/overhaul/cq-depth-layers.spec.ts` | CQ-03 layers from `__fm.layers`, adjacent pairwise separation | ≥ 3 layers, ≥ 3 pairs ≥ 1.35× | 1440, 390 | w3-s03 |
| T-04 `[N]` | `tests/overhaul/cq-light-through-type.spec.ts` | CQ-04a swing **and** the 0.17 ceiling, per-pixel at every sampled `t` | ≥ 0.12 / ≥ 0.10; ceiling ≤ 0.17 | 1440, 390 | w3-s02 |
| T-05 `[N]` | `tests/overhaul/cq-name-assembly.spec.ts` | CQ-04b glyph coverage over the entry beat | ≤ 0.05 → ≥ 0.45 | 1440, 390 | w3-s05 |
| T-06 `[N]` | `tests/overhaul/cq-volumetric.spec.ts` | CQ-05 decile ratio, monotone ≥ 70 % | ≥ 16:1 / ≥ 11:1 | 1440, 390 | w3-s01 |
| T-07 `[N]` | `tests/overhaul/cq-grain.spec.ts` | CQ-06 high-pass σ **at tier A `high`** | ∈ [0.010, 0.030] | 1440, 390 | w3-s04 |
| T-08 `[C]→[N]` | `tests/overhaul/scene-about.spec.ts` | Carried story metric on the spoke instrument: `min(open structure) ≥ 3.0 × max(answered structure)`, `≥ 0.20` absolute, `answeredMean/openMean ≥ 1.20` | 3.0 / 0.20 / 1.20 | 1440 | w3-s08 |
| T-09 `[N]` | `tests/overhaul/cq-boundary.spec.ts` | CQ-07 boundary Δ at 24 scroll positions | ≤ 0.20 | 1440, 390 | w3-s07 |
| T-10 `[N]` | `tests/perf/cq-frametime.spec.ts` | CQ-08 p95 of `__fm.frameTimes`, `__fm.renderer` recorded; SwiftShader = structural only | ≤ 16.7 ms | 1440, 390 | w3-s15 |
| T-11 `[C]` | `tests/a11y/reduced-motion-choreography.spec.ts` (extend) | CQ-09 static composition passes CQ-01/02/03/05/06/10/14/18 | all pass | 1440, 390 | w3-s06 |
| T-12 `[C]` | `tests/monochrome/monochrome.spec.ts` | CQ-10 max non-gold chroma **on the rendered frame** (today: source text only) | ≤ 2/255 | 1440, 390 | w3-s14 |
| T-13 `[C]` | `tests/overhaul/hero-plane-dominance.spec.ts` | CQ-11 SPD **and** lit mass, same build as T-01 and T-17 | ≥ 0.78 / ≥ 0.045 | 1440, 1280, 834, 390 | w3-s03 |
| T-14 `[C]` | `tests/perf/performance.spec.ts` | CQ-12 LCP / CLS on the static export, median of 3 | < 2.5 s / < 0.05 | 1440, 390 | w3-s06 |
| T-15 `[C]` | `scripts/validate/overhaul_static_audit.mjs` (`TC-NFR-PERF`, `TC-NFR-DEADCSS`) | CQ-13 no `out/` file > 500 kB; no dead CSS rule | audit **10/10** | — | every slice |
| T-16 `[N]` | `tests/perf/bundle-ceiling.spec.ts` | first-load JS gzip and world-chunk gzip vs §8 ceilings | ≤ 200 kB / ≤ 260 kB gz | — | w3-s01 |
| T-17 `[C]` | `tests/a11y/text-contrast.spec.ts` | CQ-14 every text node on `/`, `?gl=force`, `?gl=off`, at the p95 ground under each rect | ≥ 4.5:1, 0 failing px | 1440, 390 | w3-s02 |
| T-18 `[N]` | `tests/overhaul/cq-one-light-model.spec.ts` | CQ-15 every canvas reports identical light uniforms; camera C¹ over 200 steps. **Renderer count is not asserted at 1** | identical to 1e-4; 0 spikes | 1440 | w3-s07 |
| T-19 `[N]` | `tests/overhaul/cq-defocus.spec.ts` | CQ-16 Laplacian-variance ratio, focus vs neighbour | ≤ 0.35× / ≤ 0.45× | 1440, 390 | w3-s11 |
| T-20 `[C]` | `tests/overhaul/scene-error-boundary.spec.ts` | CQ-20 `?gl=force`: **0 pageerrors**, canvases ≥ 1 (the `18c6beb` probe) | 0 / ≥ 1 | 1440, 390 | **every slice** |
| T-21 `[C]` | `tests/e2e/no-js.spec.ts` (+ new `?gl=off` case) | `?gl=off`: every heading, every channel, every repo `limits` string present and ≥ 4.5:1 | 100 % present | 1440, 390 | w3-s06 |
| T-22 `[C]` | `tests/e2e/minivic-first-fold-click.spec.ts` | TC-MV-CLICK-01 clickable in the first fold; **G-MV1 never `display:none` < 834 px**; the CV tap is not swallowed | pass | 390, 834 | w3-s13 |
| T-23 `[C]` | `tests/e2e/navigation.spec.ts` + `tests/a11y/accessibility.spec.ts` | keyboard path reaches every section, every CTA and MiniVic; focus visible over the volume | pass | 1440, 390 | w3-s13 |
| T-24 `[C]` | `tests/content/content-check.spec.ts` CT-10 | hero ledger caliper grade is `self-reported`, **never `sourced`** | exact | — | w3-s04 |
| T-25 `[C]` | `tests/experience_sourced_semantics.test.mjs` | 3 roles `sourced`, 5 open brackets; gold only on a `sourced` employer | exact | — | w3-s09 |
| T-26 `[C]` | `tests/about_sourced_semantics.test.mjs` | `side === 'role'` ⇒ `sourced === false` | exact | — | w3-s08 |
| T-27 `[N]` | `tests/overhaul/cq-instruments.spec.ts` | `window.__fm` exposes every key in §5.4 under `?fm=probe`, and is absent on `/` in production | exact | 1440 | w3-s01 |
| T-28 `[C]` | `tests/monochrome/gold-semantics.spec.ts` | **No shader receives a gold uniform**; gold appears only on caliper jaws, the production mark, and live repo URLs | 0 shader uses | — | w3-s14 |
| T-29 `[N]` | `tests/overhaul/cq-hero-geometry.spec.ts` | CQ-19: H1 ∩ figure ≥ 40 px; 0 text rects over the face-safe box; `Download CV` ≥ fold median ratio | exact | 1440, 1280, 834, 390 | w3-s03 |
| T-30 `[N]` | `tests/overhaul/cq-edge-and-streak.spec.ts` | CQ-17 anamorphic ratio **and** CQ-18 corner ÷ lit-mean | ≥ 1.6 / ≥ 1.4; ∈ [0.55, 0.90] | 1440, 390 | w3-s04 |
| T-31 `[C]` | `tests/sw_strategy.test.mjs` + `tests/hosting_cache.test.mjs` | the build-stamped network-first worker; a persistent-profile second load is not a stale shell | pass | — | every slice |

**31 cases, 12 of them carried instruments that must not regress.**

### 6.4 Carried instruments — named, and load-bearing

1. **`scripts/validate/hero_plane_dominance.mjs`** — SPD = Σ_P m / Σ_fold m with the ink rule and its 8 px
   dilation. **SPD ≥ 0.78 and lit mass ≥ 0.045, checked together** (hard NO 3). Carried from
   `HERO-SETPIECE-v3.md` §1.1 verbatim; it is also the ink classifier every luminance gate here uses (§5.1).
2. **The About story metric** — `tests/overhaul/scene-about.spec.ts` `readAnnulus()` + the
   `sectorStructure[]` field, computed **frequency-selectively** (a plain contrast measure reads the shimmer
   term as structure). Carried from `ABOUT-STORY-v2.md` §T-1 and re-expressed on the new instrument in T-08.
3. **`tests/monochrome/monochrome.spec.ts`** and **`tests/monochrome/gold-semantics.spec.ts`** — chroma and
   gold semantics; T-12 extends monochrome from source text onto the **rendered frame**.
4. **`tests/content/content-check.spec.ts` CT-10** — the hero ledger stays `self-reported`.
5. **`tests/overhaul/scene-error-boundary.spec.ts`** — the `18c6beb` probe: `?gl=force`, 0 pageerrors,
   canvases ≥ 1. Runs on **every** slice.
6. **`tests/e2e/minivic-first-fold-click.spec.ts`** — G-MV1 and TC-MV-CLICK-01.
7. **`tests/a11y/text-contrast.spec.ts`** — ≥ 4.5:1 for every text node on all three paths.
8. **`scripts/validate/overhaul_static_audit.mjs`** — 10 gates, including `TC-NFR-DEADCSS` and `TC-NFR-PERF`.
   **10/10 on every slice**; any gate change is documented in the same commit.
9. **`tests/about_sourced_semantics.test.mjs`** and **`tests/experience_sourced_semantics.test.mjs`**.
10. **`tests/perf/performance.spec.ts`** — LCP < 2.5 s, CLS < 0.05.
11. **`tests/sw_strategy.test.mjs`** + **`tests/hosting_cache.test.mjs`** — the stale-shell control.
12. **`tests/e2e/no-js.spec.ts`** — the copy is readable with no JS and with `?gl=off`.

### 6.5 Supersession register (G6) — nothing is deleted silently

| Superseded case | Replaced by | In slice |
|---|---|---|
| `TC-HERO-PLATE-*` (every plate assertion in `tests/overhaul/hero-plates.spec.ts`) | **T-02 + T-04** — a plate cannot survive a flat-fill gate *and* a per-pixel luma-ceiling gate. Strictly stronger: the old case asserted a plate's absence; the new pair asserts what stands in its place | w3-s02 |
| `TC-HERO-SET-04` / `TC-HERO-SET-05` (`tests/overhaul/hero-setpiece.spec.ts`) | **T-29 (CQ-19 geometry at four widths) + T-11 (reduced-motion parity)** | w3-s03 |
| `HERO-SETPIECE-v3` §8 SPD window | **T-13**, unchanged thresholds, now checked on the same build as T-01 and T-17 | w3-s03 |
| `ABOUT-STORY-v2` §T-1 annulus metric | **T-08**, re-expressed on the spoke instrument, same three thresholds | w3-s08 |
| `tests/overhaul/listen-flagship.spec.ts` flagship-field assertions | **T-09 + T-17** on the resting plane | w3-s12 |
| `tests/overhaul/cinematic.spec.ts` legacy scene assertions | **T-01, T-02, T-05, T-06** under the pinned §5.1 instrument | w3-s15 |
| Every CQ number in `CINEMATIC-VFX-v1-A.md` §10 and `CINEMATIC-VFX-v1-B.md` §9 | **Void as a baseline** (M4). Re-baselined by `scripts/validate/cq_probe.mjs` | w3-s15 |

**Each superseded case is replaced by the stronger one in the same slice, and the supersession is recorded
in the commit body.**

---

## 7. Slices — 15, hero first, each ≤ 30 minutes and visible on the live URL

Machine-readable in **`docs/architecture/CINEMATIC-VFX-TASKS.json`**.

Every slice: (a) lands its replacement **and** deletes the element it replaces, in the same commit
(hard NO 8); (b) runs **T-20** (`?gl=force`, 0 pageerrors, canvases ≥ 1) and **T-15** (audit 10/10) before
push; (c) records a red run before the green run (§6); (d) screenshots at 1440 / 1280 / 834 / 390; (e) runs
in **its own worktree** — nothing is committed from `/root/forgotten-mistory` directly.

| id | title | min | replaces | what a reviewer sees on the live URL |
|---|---|---|---|---|
| **w3-s01** | Hero volume: shared light model, raymarched density, tier ladder, `__fm` bus | 30 | H-1 | The black interim frame gains one key light with a readable falloff and dust travelling through it |
| **w3-s02** | The five hero plates die; type on the volume under a per-pixel luma ceiling | 26 | H-2…H-5, H-7, H-8 | Every black rectangle is gone; the name sits in the light and still reads at 4.5:1 |
| **w3-s03** | The figure into the volume (lit plane z −2.4); four-width geometry; 390 off the face | 28 | H-6 | He is *in* the frame, not beside it; at 390 the statement no longer crosses his face |
| **w3-s04** | The finish: streak, halation, grain σ 0.018 @12 Hz, cos⁴ edge, dither | 24 | H-9 | The image gains a film finish; the ledger reads on the volume |
| **w3-s05** | The name assembles out of light (SDF particle entry → `<h1>` handoff) | 30 | — (adds the entry beat) | On load the name is built from particles, then hands off to real, selectable text |
| **w3-s06** | Tier D: stills rendered from the shader inside `build:static`; `?gl=off` + reduced motion | 30 | — (completes the ladder) | `?gl=off` and reduced motion show the composed still, not a blank |
| **w3-s07** | The shared camera path + `IntersectionObserver` parking + DPR 1.5 below 834 | 28 | — (six canvases stay; six worlds do not) | Scrolling moves one camera; no section boundary reads as an edge |
| **w3-s08** | About: the ten-spoke instrument | 30 | A-1…A-4 | The starburst disc is gone; ten filaments, 7 dense and lit / 3 sparse and unlit |
| **w3-s09** | Experience: eight strata to scale, flown through | 30 | E-1…E-8 | The Gantt box and its sixteen plates are gone; the camera descends along real-length strata |
| **w3-s10** | Skills: the lit lattice, holes where nothing was tested | 28 | S-1…S-3 | The backdrop is gone; untested cells are holes the light passes through. The table is still a table |
| **w3-s11** | Vitrine: six frames in real depth of field | 30 | V-1…V-4 | Bordered cards and wireframe clip-art are gone; the read frame is sharp, its neighbours are in bokeh |
| **w3-s12** | Listen: the camera comes to rest | 24 | L-1…L-4 | Motion decays to zero; the shot ends on the closing card |
| **w3-s13** | Chrome into the world: nav, MiniVic dock, scroll seam | 26 | C-1…C-3 | The nav plate is gone; "Ask Mini Vic" is still visible and pressable at 390 |
| **w3-s14** | Gold out of every shader; the chroma gate moves onto the rendered frame | 20 | C-4 | Nothing in the frame is graded gold except a sourced claim |
| **w3-s15** | Capture parity at `high`: 10 frames, the pinned probe, re-baseline, AQ re-score pack | 30 | — | Every CQ has a number and a frame beside it, at designed quality |

**Total 414 minutes across 15 slices.**

### 7.1 First ship

**`w3-s01` — 30 minutes, visible on the live URL.** Two shader files on a black ground that already exists,
plus three small new modules and the capability extension. The winning direction's prototype is running code
for exactly this slice.

*If `t_w3_rm1` / `t_w3_rm2` has already deleted `components/sections/Hero/HeroAtmosphere.tsx`, w3-s01
re-creates it at the same path.* The mount point, not the file, is the contract.

### 7.2 Dependency order and parallelism

```
w3-s01 → { w3-s02, w3-s03 } → w3-s04 → w3-s05 → w3-s06 → w3-s07
       → { w3-s08, w3-s09, w3-s10, w3-s11, w3-s12 }  (independent of each other)
       → w3-s13 → w3-s14 → w3-s15
```

`w3-s08 … w3-s12` run in parallel worktrees **subject to the host's ≤ 2 Chrome-heavy lanes**. `w3-s13`
declares `t_w3_p0a` a prerequisite (M9). Never bind `:5599` or `:8080` — council batteries use `:5601` /
`:5602`. Never more than 3 concurrent builds; never a build beside a Playwright lane.

### 7.3 Ship discipline

Push on `tsc` clean + `lint` clean + `build:static` clean + audit 10/10, with the full battery running in
parallel. A gate that fails **after** push becomes the next slice, not a rollback — unless it is CQ-14,
CQ-20 or G-MV1, which are immovables and roll back.

### 7.4 The loop is infinite, by Owner instruction

**`reviewer_fail_rows_become_slices`.** After every deploy an independent reviewer grades the live URL
against every UI/UX requirement and success criterion in `docs/prompt.md` and the Owner's bar. **Every FAIL
row becomes a new slice, appended to this list with the same shape** (id, ≤ 30 min, files, tests, visible
result, removal-inside-replacement). This document never declares done. The loop ends only when an
independent reviewer grades **every** UI/UX requirement and success criterion PASS on the live URL — then
the Fusion Council. The rule is carried in the TASKS json as a top-level field so no orchestrator has to
re-derive it.

---

## 8. Risk register and the bundle ceiling

### 8.1 The bundle ceiling

Two authors measured first-load JS at two different build commits, and both numbers are recorded rather
than reconciled by assertion:

- **B §7 R-1:** first-load 566 kB raw / **176 kB gzip** across the 9 scripts in `out/index.html`; the
  `three` chunk is a **lazy** 682 kB raw / **164 kB gzip** (`out/_next/static/chunks/b536a0f1.*.js`,
  build `6dcb4f53`).
- **A §7 R-1:** first-load **775 103 B raw** across 14 chunks; the three-bearing chunk **681 907 B**, not in
  first load — dynamically imported by `GLCanvas`.

**The ceilings this document sets** (thresholds, not measurements):

| | ceiling |
|---|---|
| **first-load JS, gzip** | **≤ 200 kB** |
| first-load JS, raw | ≤ 850 kB |
| deferred world / `three` chunk, gzip | ≤ 260 kB |
| deferred world / `three` chunk, raw | ≤ 820 kB |
| any single file in `out/` | ≤ 500 kB |
| all six section stills, total | ≤ 1.1 MB |

**Net new runtime dependencies: 0** (§3.4) is the primary control. **T-16 fails the slice that breaches any
ceiling.** The first measurement under the pinned instrument is taken in w3-s01 and re-baselined in w3-s15.

### 8.2 Risks

| # | Risk | The assumption it rests on | Mitigation, and where it is measured |
|---|---|---|---|
| **R-1** | **Bundle growth** | §8.1's ceilings are reachable with 0 new dependencies | §3.4; **T-16** fails the breaching slice |
| **R-2** | **R3F 9.7.0 / React 19.2.8 lifecycle** — the `18c6beb` page-wide GPU crash | A second library owning the render loop is the failure mode | No `postprocessing`, no GSAP, no troika (§3.4). **Every slice runs T-20** (`?gl=force`, 0 pageerrors, canvases ≥ 1) **plus a GPU-spoof pass** before push. Versions stay pinned |
| **R-3** | **One context loss takes the document** | — | **Eliminated by design** (G1, hard NO 2): per-section canvases behind `Scene.tsx`. One loss takes one section |
| **R-4** | **Mobile thermal / DPR** | Tier C at DPR 1.25 holds 16.7 ms on a 2021-class phone | DPR capped per tier and **1.5 below 834 px**; `IntersectionObserver` parks every off-screen canvas (G8); demotion is one-way within a session |
| **R-5** | **SwiftShader is not an fps proxy** | This host (4 cores, no GPU) can only prove structure | CQ-08 records `__fm.renderer`; a SwiftShader run is **structural only** and may never be quoted as an fps claim (hard NO 6). The rev7 review already caught this shape (LCP 2 928 ms on this host vs 284–1 132 ms on the export) |
| **R-6** | **Service worker serving a stale shell** | The build-stamped network-first worker is in place | Every deploy verification does a **persistent-profile second load**, not only a fresh context. **T-31** stays green |
| **R-7** | **AVIF still generation on a GPU-less host** | SwiftShader can render the tier-A composition well enough to export a still | Stills generated at `?gl=force`, fixed seed, settled-frame wait. **If a still fails its own CQ-01/CQ-02 the slice reports RED with the numbers rather than shipping a blank.** `sharp` at `-threads 2, nice 19`, never beside a Playwright lane |
| **R-8** | **The name SDF** | A build-time SDF of one string is stable across font loading | Generated from the same Source Serif 4 face the page ships, at build time, hashed into the filename; `TC-NFR-TYPE` (≤ 3 families) unaffected |
| **R-9** | **Build time on 4 cores** | `build:static` fits the ≤ 30-min lane | Six section shaders replace seven — net fewer modules. If a build exceeds 12 min the slice splits; never more than 3 concurrent builds |
| **R-10** | **`.env.production` at the repo root breaks `next build`** | Known: infinite `@next/env` interpolation recursion | Move it aside for the build; **never `source` it**; read keys by name with `grep -E '^[A-Z][A-Z0-9_]*='`; never print a value |
| **R-11** | **Story honesty regressions while the visuals change** | The instruments carry the meaning, not the decoration | **T-08, T-24, T-25, T-26, T-28 run in every visual slice.** A prettier frame that grades an open claim as sourced fails the slice |
| **R-12** | **The gold assumption is wrong** | The Owner meant "no colour in effects", not "no gold anywhere" | One token (`app/globals.css`), one constant (`lib/palette.ts`), one assertion (T-28). **Reversible in a single ≤ 20-min slice** |
| **R-13** | **Measurement gaming** | A darker frame trivially raises SPD | CQ-11's lit-mass floor (≥ 0.045) and CQ-01's triple are checked **together** on the same build (hard NO 3); the text-rect clamp is bounded by the 8 px dilation (§3.6) |
| **R-14** | **Two Chrome-heavy lanes host-wide** | `:5599` and `:8080` belong to other tenants | Council batteries use `:5601` / `:5602`; one Chrome per capture; **wait on a file path, never on a process name** |
| **R-15** | **Sibling agents edit the main checkout** | Files under `components/` and `tests/` were already modified in the working tree before this task began | Every slice runs in its own worktree; nothing is committed from `/root/forgotten-mistory` directly |
| **R-16** | **A slice ships before the reviewer's last FAIL row is a slice** | The loop rule (§7.4) is applied by the orchestrator | `reviewer_fail_rows_become_slices` is a top-level field in the TASKS json, not a paragraph in prose |

---

## 9. Prototype lineage

### 9.1 Which prototype seeds slice 1

**`docs/architecture/proto/cinematic-B/index.html` (836 lines) + `capture.mjs`** seeds **w3-s01**: the
GPGPU field, the raymarch loop, the Henyey–Greenstein phase and the blue-noise jitter port directly into
`components/sections/Hero/atmosphere.glsl.ts`.

**`docs/architecture/proto/cinematic-A/atmosphere.glsl.js`** seeds **w3-s04**: the finish stack —
streak, halation, grain at 12 Hz and cos⁴ edge — is the one part of A that measured **in band**
(σ 0.0128–0.0184 across nine frames) and it is grafted to the tap (G4).

**`proto/cinematic-A/measure.mjs` is not carried.** Line 17 applies Rec.709 coefficients to gamma-encoded
sRGB while the gates specify relative luminance; it is replaced by `scripts/validate/cq_probe.mjs` (§5.1).

### 9.2 Evidence lineage and the capture supersession (M10)

| Set | Frames | Captured | Status |
|---|---|---|---|
| `W3-DIR-A/` | 9 + `measurements.json` + `capture.json` | — | Current for A. **Author numbers void as a baseline** (M4). |
| `W3-DIR-B/` **first** capture | 3 at 1440, no `measurements.json` | 06:31–06:33Z | **SUPERSEDED.** Mid-grey wash, p99 clipped at 1.0000, no temporal beat; would have scored D1 4 / AQ mean 2.25. Retained in `W3-JUDGE/verdict.md` §5. |
| `W3-DIR-B/` **current** capture | 9 + `measurements.json` | 06:37–06:38Z | **Current.** This is the capture the verdict scores and the only one any future citation may mean. |
| `OWNER-20260906T0529Z/0{1,2,3,4}-*.png` | 4, with SHA256SUMS | 05:29Z | The **FAIL baseline** for the whole visual layer. |
| `W3-JUDGE/{verdict.md,verdicts.json}` | — | 06:30–07:05Z | The judgement this document applies. |

**Any future citation of B's frames must name which capture it means.**

### 9.3 What is proven, and what is not

**Proven by measurement in the judge's session:** chroma 0/255 in both directions across 18 frames; B's
CQ-01 at rest (0.9172 at 1440 with p99 0.9216 unclipped; 0.9093 at 390); B's enter beat (mean luma
0.0112 → 0.0924, range 0.041 → 0.917 over t 0.5 → 3.0); A's grain in band (σ 0.0128–0.0184); A's
reduced-motion parity; 0 pageerrors in both prototypes; **both text-contrast failures, from two independent
probes each**.

**Not proven by anything yet:** frame time (SwiftShader only — structural, never an fps claim); LCP / CLS;
bundle deltas under the pinned instrument; any behaviour at 1280 × 800 or 834 × 1194; any `?gl=off` still;
any section other than the hero; **either direction at its own designed quality**; every AQ-08 score
(mechanism-scored, and said so at the score).

**This document therefore ships no PASS.** It ships the one plan the analyst-programmers build from, and
the gates that will decide.

---

## 10. Verification for this task

```bash
test -f docs/architecture/CINEMATIC-VFX-v1.md
node -e "const j=require('./docs/architecture/CINEMATIC-VFX-TASKS.json');console.log(j.slices.length, j.slices.map(s=>s.id+':'+s.minutes).join(' '))"
head -3 docs/architecture/HERO-SETPIECE-v3.md | grep -c Superseded
git status --porcelain -- app components lib tests | wc -l   # must be 0 from this task
```

This task wrote two files under `docs/architecture/` and added one header line to each of four superseded
architecture documents. It edited **no app code, no test, no content file**. No secret was read or printed.
No agent was asked for approval and no work was parked for the Owner (`docs/prompt.md` §0.1).
