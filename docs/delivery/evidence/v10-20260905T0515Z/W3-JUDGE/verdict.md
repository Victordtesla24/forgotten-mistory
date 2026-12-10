# W3-JUDGE — verdict on direction A (title-sequence) vs direction B (simulation)

**Judge:** `rev-w3-judge` — reviewer council profile, `3rd_party_independent_adversarial_review`,
effort max, independent of both authors (`sa-w3-dirA`, `sa-w3-dirB`) and of both prototype builders.
**Task:** `t_w3_jdg`. **Judged:** 2026-09-06, 06:30–07:05Z. **Scope:** judging only — this task wrote two
files, both under `docs/delivery/evidence/v10-20260905T0515Z/W3-JUDGE/`, and edited nothing else.

**The bar** (`artifacts/kanban/INBOX/OWNER-DIRECTIVE-20260906T0529Z.md`, verbatim):

> remove all this shabby UI/UX, visualisations etc., and replace it with MARVEL STUDIOS grade
> visual effects and visualisations quality and sophestication. Only black, white..

plus the 05:51Z escalation: *"remove all your shabby work immediately and replace it with credible work."*

R7 applies to this document: every number below came from a file I read or a command I ran in this
session. Adjectives are not scores.

> **Evidence timing, stated up front.** B's prototype capture landed **while I was judging**. A first,
> partial B capture (3 frames at 1440, no measurements file) existed 06:31–06:33Z and was replaced at
> 06:37–06:38Z by a **complete 9-frame set plus `measurements.json`** — the same shape as A's. I measured
> both. The first capture was a mid-grey wash that would have scored B near the FAIL baseline; **the
> superseding capture is a materially better image and it is the one this verdict scores.** The
> superseded numbers are recorded in §5 so the change is auditable and nobody re-litigates it from a
> stale frame.

---

## 0. What each direction put in front of me

| | A | B |
|---|---|---|
| Spec | `docs/architecture/CINEMATIC-VFX-v1-A.md` — 622 lines, 18 CQ, 8 AQ, 21 TDD, 28 removal rows, 14 slices | `docs/architecture/CINEMATIC-VFX-v1-B.md` — 16 CQ, 8 AQ, 28 TDD, 35 removal rows, 15 slices |
| Tasks | `CINEMATIC-VFX-TASKS-A.json` | `CINEMATIC-VFX-TASKS-B.json` |
| Prototype | `proto/cinematic-A/{index.html,atmosphere.glsl.js,capture.mjs,measure.mjs,fonts.css}` | `proto/cinematic-B/{index.html (836 lines),capture.mjs,append_section9.mjs}` |
| Frames | **9** — `W3-DIR-A/proto-{1440,390}-t{0_5,1_5,3,5}.png` + `proto-1440-reduced.png` | **9** — `W3-DIR-B/proto-{1440,390}-t{0.5,1.5,3,5}.png` + `proto-1440-reduced.png` (06:37–06:38Z) |
| Author measurements | `W3-DIR-A/measurements.json` | `W3-DIR-B/measurements.json` (06:38Z) |
| Renderer, both | `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`, DPR 1, `quality=proof`, **0 pageerrors** | same |

Both ran at reduced "proof" quality (A: 8 shaft steps / 2 dust layers / 5 streak taps / scale 0.42.
B: ¼-res volume / 16 raymarch steps / 12 000 particles vs 60 000 at `high`). **Neither direction has
been seen at its own designed quality**, and that qualifies every AQ score below.

---

## 1. J-3 — measurements I re-derived myself

Instrument: `python3` + `numpy` + `PIL`. WCAG relative luminance (`sRGB → linear →
0.2126R + 0.7152G + 0.0722B`), 64×64 tiles at σ < 0.01 for flat-fill, `max(R,G,B) − min(R,G,B)` for
chroma. This is the quantity CQ-01/CQ-02/CQ-05/CQ-18 in **both** documents name.

### 1.1 Direction A — 4 re-derived measurements

| frame | my luma range | A reported | my flat-fill | A reported | my max chroma |
|---|---|---|---|---|---|
| `proto-1440-t0_5.png` | **0.2903** | 0.5572 | **0.3571** (110/308) | 0.0292 | **0/255** |
| `proto-1440-t3.png` | **0.3697** | 0.6237 | **0.4123** (127/308) | 0.0292 | **0/255** |
| `proto-1440-reduced.png` | **0.3697** | 0.6237 | **0.3831** (118/308) | 0.0292 | **0/255** |
| `proto-390-t3.png` | **0.6490** | 0.7957 | **0.1282** (10/78) | 0.0000 | **0/255** |
| Owner FAIL baseline `01-hero-live-199f116c.png` | 0.9231 | — | 0.0312 (6/192) | — | 0/255 |

**Why my numbers differ.** `proto/cinematic-A/measure.mjs:17` declares
`const REC601 = [0.2126, 0.7152, 0.0722]` and applies those coefficients to **gamma-encoded** sRGB, with
no linearisation. A's CQ-01 §4.1 says *"WCAG relative luminance"*. On a dark image the gap is not
cosmetic — gamma encoding expands the shadows, so tiles that are structureless in the gate's own space
read as textured in the instrument's. **Re-derived in the gate's own space, A's CQ-02 flips from
`PASS, wide margin` (0.0292 ≤ 0.15) to FAIL (0.4123 > 0.15) at 1440.** CQ-01 fails in both spaces,
further in mine. A finding about A's instrument, not about A's picture — but every CQ-01/02/05/18
number in `CINEMATIC-VFX-v1-A.md` §10.2/§10.3 is unusable as a baseline until it is re-run.

**Fourth measurement — glyph contrast inside A's declared H1 box** (§3.1: 1440 `x 96→1050, y 148→244`;
390 `x 24→366, y 120→260`). Ink = pixels above the midpoint of the box p10/p99; contrast = WCAG ratio of
each ink pixel against the ground median.

| frame | ink px | ground median L | ink L p05 / p50 | contrast p05 / median | **% ink px < 4.5:1** |
|---|---|---|---|---|---|
| `A/proto-1440-t0_5.png` | 3 248 | 0.0040 | 0.168 / 0.271 | 4.04 / 5.93 | **19.1 %** |
| `A/proto-1440-t3.png` | 4 856 | 0.0037 | 0.440 / 0.641 | 9.12 / 12.87 | 0.0 % |
| `A/proto-390-t3.png` | 1 143 | 0.0648 | 0.283 / 0.485 | 2.90 / 4.66 | **45.1 %** |

Anti-aliased edge pixels are always dimmest, so treat the percentages as an upper bound; the *shape* is
the finding and it is not a threshold artefact. The `--fm-sweep` gradient takes the glyph itself below
4.5:1 early in the sweep at 1440, and at 390 the name never recovers — A's own `light_through_type` row
records ink-mean range **0.0178** at 390, i.e. the sweep does not travel. A's §10.4-3 named CQ-14 as
"the one this composition is most at risk on". It is. Here is the number.

### 1.2 Direction B — 4 re-derived measurements (on the 06:37–06:38Z capture)

| frame | my luma range | B reported (display luma) | my flat-fill | B reported | my max chroma | my mean luma |
|---|---|---|---|---|---|---|
| `proto-1440-t0.5.png` | **0.0410** | 0.19608 | **1.0000** (308/308) | 0.50649 | **0/255** | **0.0112** |
| `proto-1440-t3.png` | **0.9172** (p99 0.9216) | 0.9098 | **0.3636** | 0.10121 | **0/255** | 0.0924 |
| `proto-1440-reduced.png` | **0.9172** | 0.9098 | **0.3766** | 0.116 | **0/255** | 0.0913 |
| `proto-390-t3.png` | **0.9093** | 0.85098 | **0.0897** | 0.0 | **0/255** | 0.1992 |

Four findings fall out:

1. **CQ-01 passes honestly at rest.** 0.9172 ≥ 0.85 at 1440 and 0.9093 ≥ 0.80 at 390, with **p99 = 0.9216
   — not clipped to 1.0**. A fails the same gate at 0.3697. This is the single largest measured gap
   between the directions.
2. **There is a real enter beat.** Mean luma **0.0112 → 0.0924** and range **0.041 → 0.917** across
   t = 0.5 → 3.0, settling by t = 5. The frame is genuinely black at t = 0.5 and builds. A's beat exists
   but is confined to the glyph (ink mean 0.331 → 0.525).
3. **Flat-fill diverges 3.6× from B's own number** (0.3636 vs 0.10121 at 1440 t3). B's CQ-02 excludes
   tiles overlapping a text rect and measures display luma; mine includes every tile in WCAG space. Both
   are defensible readings of a gate that does not fully specify itself — **which is the finding**: as
   worded, CQ-02 is not reproducible by an independent party, and I reached 0.36 where the author
   reached 0.10 from the same pixels.
4. **Chroma 0/255 on every frame of both directions.** The "only black, white" half of the Owner's
   sentence is met by both, measured, not claimed.

**Fifth — B against its own ≤ 0.17 ground-luminance ceiling** (B §1.1 H-2 / CQ-04a promise
*"the volume holds a luma ceiling ≤ 0.17 rel. lum. inside the name box so white type keeps ≥ 4.5:1 at
every t"*), measured inside B's own §3.1 boxes:

| region | ground med, t0.5 | ground med, t3 | ground **p95**, t3 | white `#F6F6F6` vs p95 |
|---|---|---|---|---|
| name box `96→1104, 300→412` | 0.0110 | 0.0482 | **0.2016** | **3.86 : 1** |
| statement box `96→680, 476→560` | 0.0070 | 0.0194 | 0.0865 | 7.12 : 1 |
| CTA row `96→420, 600→644` | 0.0052 | 0.0144 | 0.1441 | 5.00 : 1 |
| 390 name box `20→370, 300→420` | — | 0.0497 | **0.1590** | 4.65 : 1 |

**B's own instrument agrees with me and self-reports the failure**: `measurements.json.lightThroughType`
records `maxP95RelLuminance` **0.18782** (1440) and **0.19807** (390) against its own 0.17 ceiling, and
`whiteOnGroundContrastAtWorstT` **4.415** (1440) and **4.233** (390) — **both below 4.5:1**. Two
independent probes, same conclusion. Credit for reporting it; it is still a failure of an immovable.

**Sixth and seventh — two more of B's own gates fail on B's own numbers:**

- **CQ-06 grain σ ∈ [0.010, 0.030]:** measured **0.00736 – 0.00974 on all nine frames** against an
  authored 0.018. The film finish is roughly half the amplitude the document specifies.
- **CQ-03 ≥ 3 layers with pairwise separation ≥ 1.35×:** five layers declared
  (`haze-far −6.2 / figure −2.4 / dust-mid −1.05 / name-plane 0 / dust-near +1.35`) but
  `layerParallaxPairwiseSeparation = [1.4524, 1.1915, 1.1750, 1.2903]` — **only 1 of 4 adjacent pairs
  clears 1.35**. The depth is declared, not separated.

### 1.3 The frames, described (observation, not adjective)

- **Owner FAIL baseline** `OWNER-20260906T0529Z/01-hero-live-199f116c.png` — milky light-grey vertical
  wash, mean luma 0.408; five hard-edged near-black plates stacked down the left; ~9 white dot sprites;
  the photograph a feathered rectangle low-left at almost the luminance of its surround.
- **A** `W3-DIR-A/proto-1440-t3.png` — black ground; one raking light entering upper-right and falling
  diagonally across the right third; **all five plates gone**; name, role, statement, three-figure ledger
  and two outlined actions sit directly on the ground; the photograph is a dim presence bottom-left that
  the light does not reach. The left half is undifferentiated black.
- **A** `W3-DIR-A/proto-390-t3.png` — same treatment stacked; the photograph sits **behind** the ledger
  and the action row; `DOWNLOAD CV` is the lowest-contrast element in the fold.
- **B** `W3-DIR-B/proto-1440-t3.png` — black ground; one key from upper-centre-right with a visible
  falloff; **dust motes distributed through the volume**; **the photograph is lit by that key and stands
  inside the frame at the right**, occluding the density behind it; no plates; name, role, statement and
  two actions crisp white on near-black at the left. This is the strongest single frame produced by
  either direction.
- **B** `W3-DIR-B/proto-390-t3.png` — the figure fills the width behind the copy; **the three-line
  statement runs across the face and collar and loses legibility**; `Download CV` is a dim outline.

---

## 2. J-2 — scores, with the reason and the frame beside every number

### D1 — fidelity to the Owner's words (30 %)

**A — 7/10.** Removal is total and slice-bound: 28 rows across all six sections plus persistent chrome,
each with an observation from the Owner's frame, a named replacement, and the slice that lands both.
Chroma **0/255** measured on five frames. `proto-1440-t3.png` is a different photograph from the
baseline, not a graded one. Three points off because the craft half is only partly delivered: the
"shaft" is a broad diagonal gradient with no beam edge and no occluder throwing it — A's own §10.4-4
records why (`my_avatar.avif` has `hasAlpha false`, so the occluder is an elliptical matte, not a
silhouette) — and 41 % of tiles carry no measurable structure.

**B — 8/10.** Same completeness of removal (35 rows, larger register, same no-bare-removal rule), same
measured chroma **0/255** — and a materially better answer to the "quality and sophistication" half:
a legible key, dust in the beam, and the subject **lit inside the volume** rather than pasted beside it.
Two points off for the 390 frame, where the statement crosses the face, and for a finish measured at
roughly half its authored grain amplitude (σ 0.0074–0.0097 vs 0.018).

### D2 — AQ rubric, scored from the frames (30 %)

Eight criteria, identical in both documents (A §4.2 / B §4.2). Ship bar in both:
**mean ≥ 4.0, no criterion below 3.**

| AQ | A | frame + reason | B | frame + reason |
|---|---|---|---|---|
| **01** light as material | **3** | `A/1440-t3`: one key upper-right is legible and explains the right third; the left half is black the key neither reaches nor explains | **4** | `B/1440-t3`: one key, a readable falloff, and the figure is lit *by it*; values across the frame are explained by one source |
| **02** depth and atmosphere | **2** | two distances at best. My flat-fill 0.4123 = 41 % of tiles with no structure; `declared.dust_layers.count = 2` — the third layer never ran | **4** | far haze / figure / motes / type read as distinct without motion. Held off 5 because `layerParallaxPairwiseSeparation` clears 1.35 on only 1 of 4 pairs and my flat-fill is 0.3636 |
| **03** type struck into the image | **4** | no plate anywhere, verified pixel-wise; H1 ink mean travels 0.331 → 0.525, so light does pass through the letterforms | **3** | no plates, and the type is crisp — but the light does not pass *through* it; the name sits on a dark patch of an otherwise lit frame, and ground p95 under it is 0.2016 |
| **04** motion with intent | **3** | enter is real but confined to the glyph; rest holds; no exit captured | **4** | whole-frame enter measured: mean luma 0.0112 → 0.0924, range 0.041 → 0.917 over t 0.5 → 3.0, settled at t 5. No exit captured |
| **05** composition | **3** | 1440 has one dominant plane and one place to land; 390 breaks — photograph behind the ledger, `DOWNLOAD CV` the dimmest element | **3** | 1440 is the better composition of the two — copy left, subject right; 390 breaks harder — the statement crosses the face |
| **06** material finish | **4** | grain σ 0.0128–0.0184 across nine frames, consistent, in band; halation on the bright edge; edge darkening present | **3** | halation and edge darkening present, but **grain σ 0.0074–0.0097 on all nine frames — below the 0.010 floor** the document itself sets |
| **07** restraint | **4** | nothing ornamental; every mark is a word, a figure or light | **4** | same; nothing in the frame that is not information or light |
| **08** coherence | **3** | *mechanism-scored, only the hero exists*: one light model + one post stack reused per section | **4** | *mechanism-scored*: one renderer, one camera, one volume, six places (§2.1) is the strongest coherence argument either document makes |
| **mean** | **3.25** | below the 4.0 bar **and AQ-02 = 2 is below the "no criterion under 3" floor** | **3.625** | below the 4.0 bar, but **no criterion below 3** |

**D2 as 0–10 (mean × 2): A 6.5 · B 7.25.**

### D3 — CQ gate-set quality (10 %)

**A — 6/10.** 18 gates, each with method, threshold and two viewports; carried instruments named;
a supersession rule that replaces rather than deletes (§5.4). Three gate defects, two of which A found
itself and none of which it fixed in the gate table: (i) **CQ-01/02/05/18 specified in WCAG relative
luminance, measured in gamma-encoded sRGB** (`measure.mjs:17`) — CQ-02's headline `PASS` inverts to FAIL
in the gate's own space; (ii) CQ-04 measures the H1 *rect*, mostly the black between letters (rect-mean
range 0.0325 vs ink-mean 0.194); (iii) CQ-18 is unsatisfiable by an asymmetric key by construction
(measured 2.95–3.18 at 1440).

**B — 8/10.** 16 gates with thresholds differentiated per viewport (≥ 0.85 at 1440 / ≥ 0.80 at 390 —
more honest than one number at both). CQ-15 (one renderer, C¹ camera, no |Δ²C| spike > 6× median) and
CQ-16 (Laplacian-variance ratio, neighbour ≤ 0.35× focus) are cheap, falsifiable, and measure what they
name. Its instrument **distinguishes display luma from relative luminance** — the exact confusion that
invalidated A's numbers — and it **self-reports its own failures** (`maxP95RelLuminance` 0.188/0.198
over the 0.17 ceiling; `whiteOnGroundContrastAtWorstT` 4.415/4.233 under 4.5). The best single piece of
gate reasoning in either document is B §4.1's superseded-threshold box: it proves the brief's own
*"glyph luma varies ≥ 0.35"* is unattainable simultaneously with 4.5:1 white type (ground capped at
L ≤ 0.17) and replaces it with a **strictly stronger pair** — a 0.12 swing **plus** a hard AA ceiling
the original never asserted. Two points off because CQ-02 is under-specified enough that the author and
I got 0.10 and 0.36 from the same pixels, and because CQ-06/CQ-03 fail on its own prototype.

### D4 — feasibility on this stack and host (15 %)

**A — 8/10.** Net new runtime dependencies **0** (§2.2/§2.4 price troika +120 kB, `postprocessing`
+95 kB, GSAP +70 kB, `Text3D` +200 kB and reject all four with the fence each one fails). Keeps the
existing per-section canvas architecture and rewrites each shader in place, so the 14 slices really are
independent after A5 and really do fit ≤ 30 min. Stills are rendered *from the shader* inside
`build:static`, so still-drift is structurally impossible. Prototype ran: 9 deterministic frames,
858–3 247 ms at 1440 and 373–497 ms at 390 on SwiftShader, 0 pageerrors, 0 external requests. Marked
down because A5 (the instrument bus) lands **after** A1–A4 — the first four visible slices ship without
the `__fm` hooks their own gates need.

**B — 6/10.** Same 0-dependency discipline and the same correct rejection list, and the prototype now
proves a GPGPU + raymarch + DOF stack renders headless on this GPU-less host with 0 pageerrors. But
**B-07** — *"the camera path: one continuous shot across all six sections", 30 min, touching
`app/page.tsx`, all six section mounts, removing six canvases* — is not a 30-minute slice on this
codebase, and **B-08…B-12 are all blocked on it**. The material is heavier by a large factor (262 144
additive points, 48-step raymarch, 6-tap hex bokeh vs A's ~30 lines of GLSL appended to an existing
fragment pass), and everything shipped so far has been measured only at ¼-res / 16-step `proof`.

### D5 — safety of the immovables (15 %)

**A — 7/10.** DOM `<h1>` stays the LCP element and the a11y object; the reduced-motion path is a pinned
frame of the same shader (`proto-1440-reduced.png` is statistically identical to t3/t5 — range 0.3697,
chroma 0); G-MV1 held explicitly (§3.7, A14); the `?gl=force` 0-pageerror probe carried into every
GPU-touching slice (T-18, R-5). Down for two live risks: **19.1 % of H1 ink px below 4.5:1 at 1440
t = 0.5 and 45.1 % at 390 t = 3**; and A14 — which closes the rev7 P0 chrome findings — is 14th of 14,
≈ 385 min of slice time before the 390 dock stops swallowing the CV tap.

**B — 5/10.** Three separate hits. (i) **The ≥ 4.5:1 immovable is breached in B's own frames** — its own
instrument records 4.415 : 1 at 1440 and 4.233 : 1 at 390 at the worst `t`, and my p95 probe of the name
box gives 3.86 : 1. (ii) §2.1's **one `WebGLRenderer` for the whole document**, enforced by CQ-15,
concentrates the blast radius: this repo has already shipped a page-wide GPU crash (`18c6beb`, R3F 8
against vendored React 19), and under B one context loss takes all six sections instead of one; with one
renderer there is also no way to park off-screen sections the way A's `IntersectionObserver` rule does.
(iii) B-13 (MiniVic, G-MV1) is 13th of 15 and gated behind B-07.

### D6 / D7 — minutes to the first visible hero ship, on the interim frame

The interim frame is live at build-commit `83590944` (`docs/architecture/INTERIM-FRAME.md`, currently in
worktree `w3-rm1`): black ground, the words, the photograph, the ledger and the ten rows, every effect
stripped. Slice 1 builds on that.

| | stated first ship | slice 1 files | my judgement |
|---|---|---|---|
| **A** | A1, 30 min — "the key light takes the hero plane" | `Hero/atmosphere.glsl.ts`, `Hero/HeroAtmosphere.tsx` | **30 min.** Two files, one shader, on a black ground that already exists; the prototype is running code for exactly this slice. |
| **B** | B-01, 30 min — "hero volume: one renderer, one key light, raymarched density + tier ladder + `__fm`" | `components/gl/World.tsx` *(new)*, three new `world/*` modules, `useGLCapability.ts`, `Hero.tsx` | **≥ 45 min**, and the frame does not read as anything but fog until B-02 and B-03 also land. |

**D6 (reported, not weighted): A 30 min · B ≥ 45 min. D7 (credible hero on the interim frame):
A 30 min · B ≥ 75 min** (B-01 + B-02 + B-03 — the figure-in-the-volume is what makes B's frame work,
and it is B-03).

### Weighted totals

| | D1 ×0.30 | D2 ×0.30 | D3 ×0.10 | D4 ×0.15 | D5 ×0.15 | **total** | D6 | D7 |
|---|---|---|---|---|---|---|---|---|
| **A** | 7 → 2.10 | 6.50 → 1.95 | 6 → 0.60 | 8 → 1.20 | 7 → 1.05 | **6.90** | 30 min | 30 min |
| **B** | 8 → 2.40 | 7.25 → 2.175 | 8 → 0.80 | 6 → 0.90 | 5 → 0.75 | **7.03** | ≥ 45 min | ≥ 75 min |

---

## 3. J-4 — verdict

### Winner: **Direction B**, the simulation school — 7.03 vs 6.90.

**The margin is 0.13 on a 10-point scale and I will not pretend it is decisive.** It rests on one thing
that is not close: **the frame**. B's `proto-1440-t3.png` is the only hero either direction produced that
has a legible key light, atmosphere you can see the light travelling through, and **the subject standing
inside the volume being lit by it** rather than placed beside it. It is also the only one of the two that
passes CQ-01 honestly in the gate's own colour space (0.9172 with p99 0.9216 — not clipped), and the only
one with **no AQ criterion below 3**. A's frame is a real and disciplined improvement on the baseline;
B's frame is the first thing produced today that answers the second half of the Owner's sentence.

### Neither direction clears the AQ ship bar.

Both documents set **mean ≥ 4.0, no criterion below 3.** B scores **3.625** (no criterion below 3);
A scores **3.25** (AQ-02 at 2, below the floor). **The exact fix required for B to clear the bar** is
must-fix 1, 2, 3 and 5 below — grain into band, layer separation to ≥ 1.35 on ≥ 3 pairs, the 390
composition off the face, and the contrast ceiling actually enforced. **Synthesis proceeds on B's image
and A's delivery plan. It does not proceed to PASS.**

### Grafts to take from A (the loser) — specific mechanisms

1. **A's per-section canvas architecture replaces B's single renderer.** Keep every canvas behind
   `components/gl/Scene.tsx` + `useGLCapability.ts`. Rebuild B's volume as a **shared light model +
   shared post stack** instantiated per section, not one context for the document. Coherence is bought
   with shared uniforms; blast radius is not worth buying it with. *(This is also hard NO 2.)*
2. **A's slice ordering and first ship.** Slice 1 stays a two-file shader change on the interim black
   frame (A1's shape) so the first visible ship is 30 min, not ≥ 75. B's volume lands *into* that slice's
   shader rather than into a new `World.tsx`.
3. **A's still pipeline** — stills rendered *from the shader* inside `build:static` (A §2.5, R-9), not a
   separate `world_stills.mjs`. Drift becomes structurally impossible instead of merely watched.
4. **A's CQ-15 anamorphic signature (H/V bright-mask energy ≥ 1.6) and its finish stack with numbers**
   (streak 2×9 taps at ¼ res on the `L > 0.72` mask, halation 5-tap at 0.18, grain σ 0.018 stepped at
   12 Hz, cos⁴ edge falloff). B's finish is under-specified and measures at half the grain it authored;
   A's is specified to the tap and measures in band.
5. **A's dependency-decision table (§2.2)** — every rejected library priced in kB against the specific
   fence it fails. Carry it verbatim as the synthesis dependency contract.
6. **A's supersession register (§5.4)** naming exactly which `TC-HERO-PLATE-*` / `TC-HERO-SET-04/05`
   cases die and which stronger case replaces each, in the same slice.
7. **A's four-width geometry tables** (1440/1280/834/390) with the closing assertion *"H1 crosses the
   figure by ≥ 40 px at all four"* — this is what closes rev7 F-5, and B's geometry table has no
   equivalent closing assertion.
8. **A's DPR cap of 1.5 below 834 px plus the `IntersectionObserver` parking rule** (A R-3) — only
   possible once graft 1 restores per-section canvases.
9. **A's CQ-18 edge-darkness gate, restated** (see must-fix 4). B has no edge-darkness instrument at all,
   and both frames visibly carry the effect.

### Must-fix before synthesis

1. **Grain into band.** B measures σ **0.00736–0.00974 on all nine frames** against its own authored
   0.018 and its own CQ-06 floor of 0.010. Raise it, re-measure at `high`, and re-run AQ-06.
2. **Layer separation.** B declares five layers but `layerParallaxPairwiseSeparation =
   [1.4524, 1.1915, 1.1750, 1.2903]` — only 1 of 4 pairs clears 1.35. CQ-03 needs **≥ 3 layers with
   pairwise ≥ 1.35**; re-space the volume, do not re-word the gate.
3. **Enforce the 0.17 ceiling instead of reporting it.** B's own instrument records
   `maxP95RelLuminance` 0.18782 (1440) / 0.19807 (390) and `whiteOnGroundContrastAtWorstT`
   **4.415 / 4.233 — both under 4.5:1**; my independent p95 probe of the name box gives **3.86 : 1**. The
   shader must be given the text rects and must clamp inside them, gated per-pixel **at every `t`**, not
   at rest.
4. **Fix both instruments before quoting another number.**
   *A:* `proto/cinematic-A/measure.mjs:17` applies Rec.709 coefficients to gamma-encoded sRGB while
   CQ-01/02/05/18 specify relative luminance — re-derived correctly the same frames give range 0.3697
   (not 0.6237) and flat-fill 0.4123 (not 0.0292), and CQ-02 flips PASS → FAIL.
   *B:* CQ-02 is under-specified enough that the author read 0.10121 and I read 0.3636 from identical
   pixels. Pin the colour space, the text-rect exclusion and the tile grid in the gate text, then
   re-baseline. **A gate two competent parties cannot reproduce is not a gate.**
5. **The 390 composition, both directions.** B: the three-line statement runs across the face and collar.
   A: the photograph sits behind the ledger and the action row and `DOWNLOAD CV` is the dimmest element
   in the fold. 390 is the width the rev7 P0s live at; it is not the afterthought viewport.
6. **CQ-01 must be a triple, not a single number.** A fails by crushing (p1 0.0015, p99 0.371); B's
   *superseded* first capture "passed" by clipping (p99 1.0000). Restate as p99 − p1 ≥ 0.85 **and**
   clipped-white share ≤ 0.5 % **and** crushed-black share ≤ 25 %, so neither exposure trick buys it.
7. **Restate A's CQ-18 before grafting it.** As worded it cannot be satisfied by an asymmetric key
   (A measured 2.95–3.18 at 1440 because the frame centre is the dark copy column). Measure corner luma
   against the plane's own lit mean, or against the key-side edge.
8. **Capture parity at designed quality.** Every frame judged today was `proof`
   (A: 8 steps / 2 dust layers / scale 0.42; B: ¼ res / 16 steps / 12 000 particles vs 60 000). Neither
   direction has been seen as designed. Before AQ is re-scored the synthesis prototype must deliver
   **four viewports × {gl, still} plus reduced-motion at `high`** — 10 frames — which is what A's own §8
   asked for and neither delivered.
9. **Do not let the visual wave own the rev7 P0s.** The 390 dock swallowing the CV tap and the 222 × 352
   panel at 1366 are functional failures sitting 14th of 14 (A) and 13th of 15 (B). They belong in
   `t_w3_p0a` and must ship there, independently.
10. **Record the capture supersession.** B's first capture (3 frames, 06:31–06:33Z, mid-grey wash,
    p99 clipped at 1.0, no temporal beat) is superseded by the 06:37–06:38Z set. §5 holds both. Any
    future citation of B's frames must name which capture it means.

### Hard NOs — anything that would break an immovable

1. **No `troika-three-text`, no `postprocessing`, no GSAP/ScrollTrigger, no `Text3D` typeface JSON.**
   Both documents reject all four with priced reasons; `18c6beb` was exactly a second library owning a
   lifecycle it did not own. First-load JS measures 775 103 B with the `three` chunk (681 907 B)
   deferred — there is neither room nor need.
2. **No single `WebGLRenderer` for the whole document** — B §2.1 and CQ-15 as written. One context loss
   would take all six sections' visuals in a repo that has already shipped a page-wide GPU crash, and it
   forecloses parking off-screen sections. Coherence comes from a shared light model and a shared post
   stack, not a shared context. **CQ-15 must be rewritten to assert one shared *light model*, not one
   renderer**, before it is carried.
3. **No gate passed by exposure** — not by crushing to black, not by clipping to white. Related: SPD may
   never be raised by darkening the frame; PLANE-2's lit-mass floor (≥ 0.045) and CQ-01 are checked
   together.
4. **No canvas or MSDF text for the name.** It deletes the text LCP candidate and the a11y object and
   raises stage-plane dominance by hiding ink from the instrument that measures it. Both documents
   already reject it; hold them to it.
5. **No text rect whose ground exceeds 0.17 rel. luminance at any `t`.** B's own contract, currently
   breached at 0.188/0.198. It becomes the synthesis contract and it is gated per-pixel.
6. **No SwiftShader number quoted as an fps claim.** `__fm.renderer()` recorded on every perf row or the
   row is void. Every frame-time number produced today is structural only.
7. **Gold stays the sourced-claim mark and nothing else.** No shader receives a gold uniform; the hero's
   three figures stay `self-reported` (CT-10). The reversible-assumption clause is not licence to move
   gold without the Owner asking.
8. **No bare removal.** Every slice lands its replacement in the same commit as the element it removes,
   and `TC-NFR-DEADCSS` kills the styles in that same commit.
9. **G-MV1 is not negotiable at any slice order** — Ask Mini Vic is never `display:none` below 834 px,
   and painted ⇔ pressable is one state.
10. **No Marvel/Disney name, mark, asset or claim in any shipped string.** Both documents are clean on
    this and both say so explicitly; it stays a study reference and never a claim.

### The recruiter sentence each hero frame actually produces

| frame | the sentence a recruiter leaves with |
|---|---|
| `W3-DIR-B/proto-1440-t3.png` | *"A delivery lead in Melbourne — sixteen years, currently on the ATO's Payday Super program — and he was standing in the light on his own page."* |
| `W3-DIR-B/proto-390-t3.png` | *"Good-looking page, but I lost the sentence that says what he does behind his own photograph."* |
| `W3-DIR-A/proto-1440-t3.png` | *"A delivery lead in Melbourne, sixteen years, ATO Payday Super — one dark frame with a single light across it."* |
| `W3-DIR-A/proto-390-t3.png` | *"I got his name and his three numbers, but the photograph was a smudge behind the buttons and I nearly missed 'Download CV'."* |
| `OWNER-.../01-hero-live-199f116c.png` (FAIL baseline) | *"A name on a black label over a grey blur."* |

---

## 4. Ledger — what is proven, what is not

**Proven by measurement today:** chroma 0/255 in both directions (9 frames each); B's CQ-01 at rest
(0.9172 / 0.9093, unclipped); B's enter beat (mean luma 0.0112 → 0.0924); A's chroma, A's grain in band
(0.0128–0.0184), A's reduced-motion parity; 0 pageerrors in both prototypes; both text-contrast
failures, from two independent probes each.

**Not proven by anything today:** frame time (SwiftShader only — structural, never an fps claim);
LCP/CLS; bundle deltas; any behaviour at 1280×800 or 834×1194; any `?gl=off` still; any section other
than the hero; either direction at its own designed quality; every AQ-08 score (mechanism-scored, and
said so at the score).

---

## 5. Superseded evidence, retained (immovable 9 — nothing deleted silently)

B's **first** capture — 3 frames at 1440 (`proto-1440-t{0.5,1.5,3}.png`, 1 199 147 / 1 212 391 /
1 208 036 bytes), on disk 06:31–06:33Z, removed by 06:37Z, no `measurements.json` — measured by me
before it was replaced:

| frame | luma range | p1 / p99 | flat-fill | chroma | mean luma |
|---|---|---|---|---|---|
| `proto-1440-t0.5.png` (superseded) | 0.8856 | 0.1144 / **1.0000** | 0.0000 | 0 | 0.5062 |
| `proto-1440-t1.5.png` (superseded) | 0.8856 | 0.1144 / **1.0000** | 0.0000 | 0 | 0.5061 |
| `proto-1440-t3.png` (superseded) | 0.8856 | 0.1144 / **1.0000** | 0.0000 | 0 | 0.5046 |

Ground luma inside the §3.1 text boxes on that capture: name box **0.3467 → 0.4020** (white-vs-ground
**2.45 : 1 → 2.15 : 1**), statement box 0.3231 → 0.3864 (2.60 : 1 → 2.23 : 1), CTA row 0.2623 → 0.4910
(3.11 : 1 → 1.80 : 1). p1/p99 identical to four decimal places across 2.5 s — no temporal beat.
That capture was a mid-grey wash with a blown centre and would have scored **D1 4 / AQ mean 2.25**.
**It is superseded and is not the basis of this verdict.** It is retained here so that (a) the
improvement is auditable, and (b) if the current capture is itself superseded, the next judge knows to
re-measure rather than to cite.

---

## 6. Verification for this task

```bash
test -f docs/delivery/evidence/v10-20260905T0515Z/W3-JUDGE/verdicts.json
git status --porcelain -- app components lib tests docs/architecture | wc -l
```

This task wrote exactly two files, both under `W3-JUDGE/`. It edited no app code, no test, no content
file and no architecture document. No secret was read or printed. No agent was asked for approval and
no work was parked for the Owner (docs/prompt.md §0.1).
