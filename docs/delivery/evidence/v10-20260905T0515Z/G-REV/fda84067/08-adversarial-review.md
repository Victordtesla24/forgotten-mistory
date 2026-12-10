# ADV REVIEW — rev-hero-s4-w2 — G-H1 after S4, R1 answered

- **Reviewer:** `rev-hero-s4-w2` (fresh; implemented none of this). Read-only. Non-interactive.
- **Live SHA measured:** `314d9d28` (current at write time). The hero probe ran at `fda84067` (04:59Z, confirmed `build-commit`); live advanced to `314d9d28` (merge of `worktree-w2-x2f7`) during the run.
  `git diff --name-only fda84067 314d9d28 -- components/sections/Hero app/globals.css components/MiniVicBot.tsx components/site` → **empty**: every hero / MiniVic / chrome number below is valid on both SHAs. About numbers are on `314d9d28` (post-x2f7).
- **Ancestry:** `git merge-base --is-ancestor` — `a06f3170` (S4), `b4e4b79` (mv4), `21ff176d` (x2f6), `3ba8ed97` (r3a2) are all ancestors of `fda84067` and of `314d9d28`.
- **Instruments:** `00-hero-probe.mjs`, `02-verify-probe.mjs`, `04-probe3.mjs`, `05-lcp-probe.mjs`, `07-mv1-hittest.mjs` (this directory). SPD/lit use `hero_plane_dominance.mjs` exports (`collectInkRects`, `decodeLuma`, `planeDominance`) **only**; geometry, ink coverage, contrast, chroma, hit-testing and vitals are this reviewer's own code. System Chrome, `--no-sandbox`, SwiftShader, one browser at a time.

---

# FAILURES FIRST

## F-1 — At 390 the *invisible* Mini Vic dock swallows the hero's "Download CV" tap. (P0, NEW, both paths)

`08a-mv1-hittest.json`, 390×844, reduced-motion **and** motion:

```
downloadRect            x213 y780 153×48      (the visible "Download CV" pill)
elementFromPoint(centre)  SPAN minivic-launcher-label "Ask Mini Vic"
downloadReachable         false
launcherRect            x208 y776 158×44      overlap with hero-actions 158×40 px
launcher chain          button[minivic-toggle] op=1 pe=auto
                        div                    op=0  pe=none  z=10030
```

The dock's wrapper is `opacity: 0` in the first fold — it is **not painted** (`mv1-390-firstfold.png`, `fold-390x844-still.png`, `fold-390x844-gl.png` all show only the CTA bar) — but the button inside it re-enables `pointer-events: auto`. A reader at 390 who taps the CV button opens the chat panel instead. Tab order confirms the same control: Tab 2 lands on a control with no pixels.
This is simultaneously an R4 conversion failure, a G-NEW-1 failure (the dock is neither visible nor honestly deferred), and a stray pressable inside the fold's single CTA group.

## F-2 — TC-BOT-14 at 1440: the open panel still covers the name. (P0, UNCHANGED vs the −67 px baseline)

`03-verify.json` §C and `04-probe3.json` (2.5 s settle, `transform: none`), `bot14b-1440.png`:

| width | panel | H1 line rects | overlap with H1 | separation |
|---|---|---|---|---|
| **1440** | 432×452 @ (984,360)-(1416,812) | 3rd rect x492→1051 y503→657 | **67 px × 154 px — covered** | **0 px on x, 0 px on y** |
| 1366 | 222×352 @ (1120,360) | — | none | gap x 120 px |
| 1280 | 432×310 @ (824,112) | — | none | gap y 19 px |
| 834 | 432×480 @ (378,333) | — | none | gap y 19 px |
| 390 | 342×368 @ (24,103) | — | none | gap y 18 / 65 px |

The screenshot shows the name reading **"Vikram Deshpand"** with the final `e` behind the panel. `b4e4b79` ("the open panel never covers the name — glyph-rect contract on both axes") does not hold at 1440.

## F-3 — The panel itself is broken at 1366. (P0, NEW)

`bot14b-1366.png`: panel **222 × 352** — under the 320 px floor — with the `MINIVIC · SYNTHETIC` badge printed on top of the "Mini Vic / A synthetic stand-in…" header, the mode chips overflowing past the right edge, and the composer clipped. Two independent measurements 195 px then 222 px (both after the panel reported visible; the second after 2.5 s) — the width is short on both.

## F-4 — The composer leaves its box at 390 and 1366.

390: composer `y443.5→485.75` against panel bottom `471` → **15 px outside**. 1366 (first read): composer bottom `715.75` vs panel bottom `712`. 1280/834/1440: inside.

## F-5 — TC-HERO-SET-05: the name never actually crosses the picture. (threshold ≥ 40 px)

Vertical overlap of the H1 rect with the figure's lower band (`01-hero.json`, both paths identical):

| viewport | H1 × figure overlap | verdict |
|---|---|---|
| 1440×900 | 537 × **38 px** | ✘ (2 px short) |
| 1280×800 | 529 × **2 px** | ✘ |
| 834×1194 | 576 × **11 px** | ✘ |
| 390×844 | 267 × **24 px** | ✘ |

§2's promise — "the type and the picture touch, so they read as one surface rather than two zones" — is not delivered at any gate viewport. At 1280 the name grazes the photograph by two pixels.

## F-6 — TC-HERO-SET-04: the pool does not reach the figure at desktop. (threshold ≥ 1.35)

Mean light mass in the 8–24 px annulus ÷ fold mean, same definition as the shipped case (`01-hero.json`):

| viewport | gl | still |
|---|---|---|
| 1440×900 | **1.197** ✘ | **1.203** ✘ |
| 1280×800 | **1.067** ✘ | **1.000** ✘ |
| 834×1194 | **1.251** ✘ | 1.490 ✓ |
| 390×844 | 1.422 ✓ | 1.425 ✓ |

5 of 8 below the bar. The photograph is composited into the plane, but at 1440/1280 the light around its outline is barely above the fold average — the "shaft finding the figure" is a phone-and-tablet effect, not a desktop one.

## F-7 — TC-HERO-A11Y-01: the nav "Menu" label is below 4.5:1 over the fold on 6 of 8 runs.

Two independent methods agree.
(a) ink-over-ground, per pixel (`03-verify.json` §A): `Menu` — 212 px (1440 gl, worst 3.11), 200 px (1440 still, 2.99), 209 px (1280 gl, 2.01), 207 px (1280 still, 2.01), 168 px (834 gl, 2.20), 177 px (834 still, 2.84). 390: **0 failing pixels** on either path.
(b) crop of the shipped frame, no DOM override: glyph P2 vs background P98 in the nav-right box → **3.13** (1440 gl), **2.83** (1440 still), **1.76** (834 gl).
Hero copy itself is clean (below).

## F-8 — Live vitals do not reproduce the S4 export numbers. (host-conditioned — read the caveat)

`06-lcp.json`, no interaction, 14 s observation, live:

| viewport | FCP | LCP | CLS |
|---|---|---|---|
| 1440×900 | **14 872 ms** | **no LCP candidate in 14 s** | 0.0060 |
| 390×844 | 2 596 ms | **2 596 ms** (`my_avatar.avif`) | 0.0000 |

With the preloader skipped by a click (`03-verify.json` §B) the same box reports LCP 2 928 ms @1440 and 912 ms @390. S4 reports 284–1132 ms on the **local static export**, and PERF-01 is written against the export, so the shipped case is not contradicted. But on this VPS (SwiftShader, 4 cores, three implementer lanes, swap saturated) a live visitor waits ~15 s for first paint at 1440 and 2.6 s for LCP at 390. **Caveat: this host is not a fair proxy for a GPU visitor; treat F-8 as a signal to measure LCP on live from a clean host, not as a proven site regression.** CLS passes on every reading.

## F-9 — G-A3's story clause is still red on live, after x2f7.

The reviewer's own read of the shipped x2f6/x2f7 case against live `314d9d28`:
`PLAYWRIGHT_BASE_URL=https://forgotten-mistory.web.app npx playwright test tests/overhaul/scene-about.spec.ts -g "TC-SCENE-ABOUT-10"` → **3 passed, 1 failed**.

- ✘ **1440×900 at rest** — "only 5 of 10 sector boundaries show a 12% luminance step"; steps `0.213 0.868 −0.448 0.116 −0.035 0.786 0.759 −0.066 0.525 −0.639`; per-sector `0.2178 0.4153 0.5836 0.3353 0.5458 0.0146 0.2842 0.0662 0.1691 0.3869`; answered 0.3644 / open 0.1559 → ratio 2.337.
- ✓ 1440 reading dimension 4 (ratio 4.026 ring / 4.185 fan) · ✓ 390 at rest (3.296 / 2.798) · ✓ 390 dimension 1 (1.763 / 2.614).

Red-by-design is over: `314d9d28` already carries `worktree-w2-x2f7`, and the screen the reader arrives on at 1440 still fails.

## F-10 — The human clause of G-H1 fails: I cannot name the set piece in one clause.

Looking at `fold-1440x900-gl.png`, `fold-1280x800-gl.png`, `fold-834x1194-*.png`, `fold-390x844-*.png`, the sentence I would actually say is:

> **"A black nameplate laid across a photograph of a man in fog, with a paragraph and two buttons stacked under it."**

Two nouns joined by "with" — by HERO-SETPIECE-v3 §0's own test, that is a failure. The brief's target was *"His face is standing in the shaft of light that his name is written across."* Three things stop it being true: the name is **on** an opaque `rgba(10,10,10,0.9)` slab (970×118 + 33.6 px spread at 1440), not written **across** the light; the type only grazes the picture (F-5); and at desktop the light does not gather around the figure (F-6). The plane and the photograph are genuinely one surface — that part landed — but the type sits on it like a caption bar.

## F-11 — The fold's one sentence is a CV sentence.

Shipped: *"Sixteen years leading delivery across government, banking and telecommunications, May 2010 to September 2026 — currently Scrum Master and Project Manager on the Australian Taxation Office's Payday Super program."* Dates, employer, title. G-H1 asks for "≤ 1 **non-CV** sentence". This is the résumé's summary line, printed on a second dark plate.

---

# WHAT S4 CLOSED — verified independently

## F-1 of the previous review (the `p` descender) is **closed**. 0 px, 8 of 8.

Per-pixel method: capture with `#hero h1{color:transparent}` (ground) and with `color:#ff0000` (ink), α = 1 − C_g/B_g, core ink α ≥ 0.5, then `contrast(L(#f6f6f6), L(ground under that pixel))` for every core pixel — the plate is defined by what is *painted*, not by a rect, so the new `box-shadow: 0 0 0 0.3em` counts exactly as much as it deserves to.

| viewport / path | core ink px | ink below the H1 border box (the descenders) | ink **off** the plate (< 4.5:1) |
|---|---|---|---|
| 1440 gl / still | 23 413 / 23 416 | 150 / 150 | **0 / 0** |
| 1280 gl / still | 19 384 / 19 371 | 150 / 150 | **0 / 0** |
| 834 gl / still | 8 358 / 8 323 | 64 / 64 | **0 / 0** |
| 390 gl / still | 4 849 / 4 833 | 22 / 20 | **0 / 0** |

Baseline was 145 / 130 / 57 / 42 px off the plate. The descender ink still leaves the border box (150 px at 1440) — the shadow spread catches all of it.

## SPD — S4's headline number reproduces, and 390 reduced-motion clears the ship bar.

| viewport | gl | still | prior (`83f4b208`) |
|---|---|---|---|
| 1440×900 | **0.9198** | **0.9045** | 0.8623 / 0.8404 |
| 1280×800 | **0.9001** | **0.8818** | 0.8256 / 0.8051 |
| 834×1194 | **0.9291** | **0.9257** | 0.8898 / 0.8750 |
| 390×844 | **0.8490** | **0.7917** | 0.8104 / **0.7487 ✘** |

All 8 ≥ 0.78 ship margin (S4 reported 0.9194/0.9193, 0.9042, 0.9289/0.9254, 0.8496/0.7914 — agreement to ±0.0006). Ground chain on every run starts `div.Hero_plane__iCeB5`. PLANE-02 lit density 0.2562–0.5196 (floor 0.045).

**One caveat on the instrument, for the record:** SPD weights *light mass*. A black plate removes light instead of adding ink, so the H1's slab and the statement's plate cost SPD almost nothing — SPD 0.92 and "the fold is two dark slabs on a picture" are not contradictory. F-5/F-6/F-10 are where that shows.

## Every other §8 case, measured here

| case | 1440 gl/still | 1280 gl/still | 834 gl/still | 390 gl/still | verdict |
|---|---|---|---|---|---|
| PLANE-01 SPD ≥ 0.78 | 0.9198 / 0.9045 | 0.9001 / 0.8818 | 0.9291 / 0.9257 | 0.8490 / 0.7917 | **PASS** |
| PLANE-02 lit ≥ 0.045 | 0.4193 / 0.2987 | 0.4010 / 0.2918 | 0.5196 / 0.3040 | 0.3922 / 0.2562 | **PASS** |
| PLANE-03 0 text / 0 pressable / ≥0.98 | 0 / 0 / 100% of fold | 0 / 0 / 100% | 0 / 0 / 100% | 0 / 0 / 100% | **PASS** |
| SET-01 ≤3 blocks, 1 group, 0 others | brand+H1+statement, 1 group, 0 in `#hero` | same | same | same | **PASS** in `#hero` (see F-1 for the invisible chrome pressable over the group at 390) |
| SET-02 proof.top ≥ innerH | 900 = 900 | 800 = 800 | 1194 = 1194 | 844 = 844 | **PASS** (zero margin) |
| SET-03 fig ⊂ plane, ≤846, 1480×826 | 846×472 ✓ | 800×446 ✓ | 751×419 ✓ | 366×204 ✓ | **PASS** (846 exactly at 1440) |
| SET-04 pool ≥ 1.35 | 1.197 / 1.203 | 1.067 / 1.000 | 1.251 / 1.490 | 1.422 / 1.425 | **FAIL** (F-6) |
| SET-05 face-safe 0 / dissolve ≥40 px | clear / 38 px | clear / 2 px | clear / 11 px | clear / 24 px | **FAIL** (F-5); face-safe clean everywhere |
| TYPE-01 2.5–6.0 | 112/20 = 5.60 | 102.4/20 = 5.12 | 66.7/20 = 3.34 | 52/18 = 2.89 | **PASS** |
| TYPE-02 lines 1/1/1/2 | 1 | 1 | 1 | 2 | **PASS** |
| A11Y-01 ≥ 4.5:1 | H1 0 px < 4.5; statement 5.04; **Menu 3.13** | statement 5.04; **Menu 2.05** | statement 5.10; **Menu 1.76** | 0 failing px at all | **FAIL on nav chrome** (F-7), hero copy PASS |
| A11Y-02 focus, targets ≥48 | skip → Ask Mini Vic → brand → MENU → CTAs; CTAs 185×48 / 156×48 | same | same | 181×48 / 153×48 | targets **PASS**; order deviates from §7 (skip link first) and Tab 2 is invisible at 390 (F-1) |
| GL-01 0 errors / ≥1 canvas | 0 / 1 | 0 / 1 | 0 / 1 | 0 / 1 | **PASS** |
| GL-02 0 canvases / poster lit | 0 / 0.2987 | 0 / 0.2918 | 0 / 0.3040 | 0 / 0.2562 | **PASS** |
| PERF-01 LCP < 2.5 s | live: no candidate in 14 s (2 928 ms with skip-click) | — | — | live 2 596 ms | **FAIL on live, host-conditioned** (F-8) |
| PERF-02 CLS < 0.05 | 0.0060 | — | — | 0.0000 | **PASS** |
| PERF-03 0 mp4 / ≤500 kB | 0 requests, `<video preload=none paused>`; biggest asset 136 276 B | — | — | same | **PASS** |
| PAL-01 chroma ≤2, 0 gold | 2 / 0 | 2 / 0 | 2 / 0 | 1 / 0 | **PASS** |

**Path parity ("the same picture everywhere"):** the reduced-motion still carries **27–41 % less light mass** than `?gl=force` (1440 0.4193→0.2987; 1280 0.4010→0.2918; 834 0.5196→0.3040; 390 0.3922→0.2562). Same composition, materially dimmer frame. The claim is true about layout, generous about light.

---

# R1 — is this a new visual system, or still a résumé landing?

**PARTIAL, leaning résumé landing.** What is new is real and measured: one declared plane over 100 % of the fold with nothing pressable and no text inside it (PLANE-03), a photograph that is part of the backdrop rather than an object on it, an edge that genuinely dissolves, a ledger that starts at exactly `innerHeight`, and SPD 0.79–0.93 on both paths. That is not the ADV-2315Z fold ("stacked hire landing, smoky wallpaper, no set-piece").

What is still a résumé landing is the anatomy in front of the plane: name → summary paragraph → two buttons, left-aligned, top to bottom, each on its own dark plate, in exactly the reading order of a CV header — and the summary *is* the CV's summary line (F-11). The plane changed; the page in front of it did not. A reader names two objects, not one set piece (F-10).

**G-H1: FAIL.** Mechanically: dominant plane ≥ 75 % ✓, photograph in the plane ✓, ledger below the fold ✓, brand + 1 headline + 1 CTA group ✓. Humanly: the recruiter sentence has two nouns (F-10), the sentence is a CV sentence (F-11), the type does not cross the picture (F-5), the light does not reach it at desktop (F-6), and at 390 an invisible control eats the CTA (F-1).

---

# Regression table — live `314d9d28`

| gap | reading | verdict |
|---|---|---|
| G-H6 monochrome | fold max sRGB chroma 1–2/255, 0 gold rects, 8/8 runs. About capture max chroma 124 is confined to text rows y209–534 with the hue-30/hue-210 signature of LCD sub-pixel AA on non-composited text — **not** a palette break | PASS |
| G-C1 | `mailto:…?subject=20-minute call — Vikram Deshpande` appears twice, identical; plus `?subject=Portfolio — support`; **0 calendar URLs** on the page | PARTIAL — one consistent call promise, no real booking product; **R4 stays OPEN** |
| G-A3 ten sectors | `#about ol li` = 10 at `?gl=off`; story case 1440 at rest red (F-9) | census PASS / story FAIL |
| G-MV1 | launcher present, labelled "Ask Mini Vic", 158×44 at 390 and 184×64 at 1440, never `display:none` | label PASS / **paint + hit-test FAIL (F-1)** |
| G-OG1 | `og:image = /assets/og-image.png`, `og:title = "Vikram Deshpande — Scrum Master / Project Manager · AI Solutions Architect"` | PASS |
| disclosure | panel prints `MINIVIC · SYNTHETIC`, "A synthetic stand-in for Vikram", "Voice: ElevenLabs stock · Face: pre-rendered loop · Answers: live text" (`bot14b-1440.png`) | PASS |
| `?gl=off` | 0 canvases, 7 `data-scene` mounts, 6 sections | PASS |
| scene-7 band | `hero-atmosphere, about-field, career-strata, career-descent, skills-bench, vitrine-field, listen-field` = 7 | PASS |
| `/api/tts` | `GET → 405` (route alive, method-gated); `/api/chat → 405` | PASS |
| errors | 0 pageerrors, 0 console errors across 8 hero runs + `?gl=off` | PASS |

# False positives this reviewer rejected (own instruments)

1. **P95 luminance measured on the shipped frame** made every fold text rect fail (8 of 9 at 1440) — the glyphs are the brightest thing inside their own rect. Discarded; A11Y-01 re-measured against an ink-free ground frame.
2. **"Ask Mini Vic" contrast rows** (ratios 1.01–3.51) have **0 detected core-ink pixels** — the override produced no measurable ink there. Inconclusive, not a finding.
3. **1440-still "Download CV" (468 px) and "VIKRAM." (545 px)** appeared to fail A11Y-01 only on the still path; their plates derive from `currentColor`, which my `*{color:transparent}` ground frame erased. Discarded — the shipped-frame crop shows both on their plates.
4. **About max chroma 124** is sub-pixel antialiasing (hue 30 + hue 210 in near-equal counts, over text only), not colour in the palette.
5. **1366 panel width 195 px** on the first read was mid-settle; re-measured 222 px with `transform: none`. Still under 320 px — the finding stands on the second number.

# What to open

- **P0** F-1 (390 CTA hijacked by an invisible dock) — new task, ahead of everything else on this page.
- **P0** F-2 (TC-BOT-14 1440) — reopen `b4e4b79`'s claim; F-3/F-4 (1366 panel geometry, composer overflow) with it.
- **P1** F-5 / F-6 / F-10 / F-11 — the set-piece clauses of G-H1: cross the picture with the type, let the light gather at desktop, take the name off the slab, replace the CV sentence.
- **P1** F-7 nav "Menu" contrast over the fold; F-9 G-A3 1440 at rest (x2f7 did not close it).
- **Watch** F-8 — re-measure live LCP from a host that is not this one.
