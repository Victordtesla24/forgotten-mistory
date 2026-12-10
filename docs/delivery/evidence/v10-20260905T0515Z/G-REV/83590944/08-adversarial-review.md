# ADV REVIEW — live `83590944` — the interim frame (removal slice 0a)

**Reviewer:** rev-w3-9 — independent, effort max, `3rd_party_independent_adversarial_review` (docs/prompt.md §5).
I wrote none of this code. Every row below was measured by me on **https://forgotten-mistory.web.app** between
06:27Z and 06:58Z on 2026-09-06. The repo's own `tests/overhaul/interim-frame.spec.ts` was **not** run as evidence —
every clause was re-derived from instruments in `02-sweep.mjs`, `04-gl-rm-vitals.mjs`, `06-fix-sw-regress.mjs`
and `08-vitals-retry.mjs`, with the thresholds restated in those files.

Live identity: `meta[name=build-commit] = 83590944`, `last-modified: Sun, 06 Sep 2026 06:19:49 GMT`,
`etag 9f701093…`. `83590944` = `origin/main`, and `a92f85b` (the implementer's commit) is its ancestor.

## Verdict — **FAIL** (9/10 interim clauses PASS; TC-IF-10 fails on live)

| Clause | Threshold | Measured | Verdict |
|---|---|---|---|
| TC-IF-01 | 0 canvas / 0 `[data-scene]` / 0 `[data-plane]` in `#hero`+`#about` | 0/0/0 at 1440, 1280, 834, 390 — and 0 under `?gl=force` | **PASS** |
| TC-IF-02 | name, role, sentence, both actions, photograph wholly in the first screen; `filter:none`; no plate | all six wholly in fold at all four widths; `filter:none mask:none mixBlendMode:normal opacity:1`; only painted copy ground is the CTA's own pill `rgb(246,246,246)` | **PASS** |
| TC-IF-03 | hero ground luma ≤ 0.03 at nine points | computed ground max **0.00651**; rendered pixels 16–20/255 (luma 0.00518–0.00700); pixel chroma **0** at all 36 samples | **PASS** |
| TC-IF-04 | every text node in `#hero`/`#about` ≥ 4.5:1 | 78 nodes/viewport, **min 6.20:1**, 0 failures | **PASS** |
| TC-IF-05 | heading + lede + provenance + ten rows readable | `h2 "Ten dimensions, answered"`; 10 × `li.About_item`, 10 visible, min row height 163 px | **PASS** |
| TC-IF-06 | `?gl=force` → 0 pageerrors, 0 canvases | 1440 and 390: 0 pageerrors, 0 console errors, 0 canvases | **PASS** |
| TC-IF-07 | reduced-motion diff ≤ 0.5 % | **0** differing pixels of 1 296 000 (0.00000) | **PASS** |
| TC-IF-08 | chroma 0 except the gold claim | 0 chromatic declarations; 45 gold-family declarations (caliper marks); 0 `backdrop-filter`; 1 spread-only ring | **PASS** |
| TC-IF-09 | ledger below the fold with its calipers | top − innerHeight = +130 / +130 / +142 / +122; 15 caliper nodes | **PASS** |
| TC-IF-10 | launcher visible and takes a first-fold click at 390 | laid out at (208,776) 158×44 but **effective opacity 0.000**, `pointer-events:none`, `elementFromPoint` ≠ toggle, real click **did not open** the panel | **FAIL** |

## The Owner's question, answered with instruments — **a disciplined black frame**

> *does the fold read as a disciplined black frame or as a broken page?*

A "disciplined frame" verdict requires **zero** of each. Measured in the first fold:

| Instrument | Threshold | 1440 | 1280 | 834 | 390 |
|---|---|---|---|---|---|
| Empty container > 48 px that paints, with no visible child | 0 | 0¹ | 0¹ | 0¹ | 0 |
| Text node < 4.5:1 | 0 | 0 (min 6.20) | 0 | 0 | 0 |
| Layout shift > 0.05 | 0 | CLS **0.0000**, 0 entries | — | — | CLS **0.0000**, 0 entries |
| Decorative remnant in `#hero`/`#about` (backdrop-filter, blurred shadow, non-ground gradient) | 0 | 0 | 0 | 0 | 0 |

¹ the single > 48 px candidate is `span.minivic-launcher__portrait`, which paints `my_avatar.webp` as a CSS
background — it has a child image, it is not an orphan. The only two decorative remnants anywhere in the fold are
MiniVic chrome (`.minivic-launcher__disc` `box-shadow 0 10px 30px rgba(0,0,0,.55)` and an SVG `drop-shadow`),
which this slice explicitly leaves alone.

**Composition note, not a defect row:** at 1440 the photograph runs x96→644 inside a 96→1344 column, leaving
700 px of empty ground to its right. Nothing paints there and no container is orphaned — a brief for the wave-3
hero, not a broken page.

## TC-FOLD-04 @390 — the task's question answered: **it got better, not worse**

| | 20a17dfb | 83590944 |
|---|---|---|
| fold groups in `#hero` | 2 | **1** (`hero-actions`) |
| CTA group bottom vs limit | **828 vs 804 — FAIL** | **521 vs 804 — PASS** (283 px of daylight) |
| ledger top vs limit | — | 966 vs 884 — PASS |

The role line's return to the fold did **not** cost the CTA its margin; the second group (the portrait toggle
stamped on the photograph) left with the stage. PASS at all four widths: 506/860, 460/760, 505/1154, 521/804.

## TC-IF-10 / G-MV1 / rev8 F-2 — one root cause, still live

`div.minivic-dock` carries **`opacity: 0`** at 390. The button inside is `opacity:1`, `visibility:visible`,
`tabIndex 0` and focusable.

| State at 390 | dock effective opacity | pointer-events | hit at centre | consequence |
|---|---|---|---|---|
| first fold (scrollY 0) | **0.000** | `none` | not the toggle | TC-IF-10 **FAIL** — invisible, click does nothing |
| past the hero (scrollY 1730) | **0.000** | `auto` | **is** the toggle | rev8 **F-2 still open** — invisible but clickable |
| 1440 past the hero | 1.000 | `auto` | is the toggle | fine — the defect is width-specific |

This also breaks **G-MV1** (CLAUDE.local.md §6: never hide "Ask Mini Vic" below 834 px) and puts keyboard focus
on a control no one can see.

## Second load — the returning visitor gets the removal

Persistent profile, two visits. First: `83590944`, `sw.js` registered, cache key **`fm-static-83590944`**
(build-stamped). Second: served `fromServiceWorker=true`, HTTP 200, **`83590944`**, 0 hero canvases, 0 hero planes,
0 About compass nodes. **PASS** — no stale shell.

## Vitals

- **CLS 0.0000** at 1440 and 390, 0 layout-shift entries — PASS (< 0.05).
- **LCP — NOT MEASURED.** The largest-contentful-paint timeline is **empty** on this page: a buffered
  `PerformanceObserver` and `performance.getEntriesByType('largest-contentful-paint')` both returned **0 entries**
  across four attempts. A verdict here would be a guess, so none is given. Observed instead: TTFB 133 ms,
  domInteractive 729 ms, load 1738 ms, FCP 3592 ms at 1440; TTFB 11 ms, load 8092 ms, FCP 2984 ms (run 1) /
  6108 ms (run 2) at 390. The VPS carried load ≈ 13 on 4 cores during these runs — the FCP spread is
  host-influenced and is not offered as a site verdict.
- Weight: largest resource `my_avatar.webp` **50 kB**, total transfer **413 kB** — PASS (< 500 kB).

## The remaining five scenes (rm2's scope)

`experience` still declares `career-strata` + `career-descent`, `skills` `skills-bench`, `vitrine`
`vitrine-field`, `listen` `listen-field` — the old fields the Owner graded FAIL are still on the live page, as
this slice intends. Separately: after a full-page scroll at 1440 with SwiftShader and a 3 s settle, only
`listen-field` held a live `<canvas>`; the other four mounted none, with 0 pageerrors. Whether that is lazy-mount
timing or a dead mount is **NOT MEASURED** here and is handed to rm2.

## Implementer claims — confirmed / falsified

| Claim | Verdict |
|---|---|
| "interim-frame 31/31 green" (`a92f85b` body) | **FALSIFIED ON LIVE** — TC-IF-10 fails at 390 on the live URL; the 31/31 was the local export |
| no `data-plane`, no hero/About scene, no poster on live | **CONFIRMED** — curl: 0 `data-plane`, 0 `poster=`, `data-scene` = exactly the five remaining |
| photograph plain, no filter, no plate | **CONFIRMED** |
| the role line rejoins the fold, not a word changed | **CONFIRMED**, and it *improved* TC-FOLD-04 @390 |
| `docs/architecture/INTERIM-FRAME.md` records the removal | **CONFIRMED in git** (112 lines at `a92f85b`); **absent from the working checkout**, which sits at `afad076`, behind `origin/main 8359094` — a staleness note for the PM, not a live defect |

## Rows for the orchestrator (docs/prompt.md §5 — none may be silent-closed)

1. **P0 — TC-IF-10 / G-MV1 / rev8 F-2:** `div.minivic-dock` is `opacity:0` at 390 in both scroll states.
   Fix so the launcher is visible **and** clickable in the first fold at ≤ 834 px, and never clickable while
   invisible. Gate: effective opacity ≥ 0.9 and `elementFromPoint` = the toggle, at 390 both at scrollY 0 and past
   the hero; a real click opens the panel.
2. **P2 — LCP is unobservable** on this page (0 timeline entries). An unmeasurable Core Web Vital cannot be
   asserted in a definition of done; add an instrument that emits one, or record why none exists.
3. **P2 — four of five declared scenes mounted no canvas** at 1440/SwiftShader after a full scroll. Confirm
   in rm2 whether this is lazy-mount timing or dead mounts.
4. **P3 — working checkout `afad076` is behind `origin/main 8359094`**; `git fetch` before the next slice.

## Files

`01-live.html` · `01-live-headers.txt` · `02-sweep.mjs` → `03-sweep.json` · `04-gl-rm-vitals.mjs` →
`05-gl-rm-vitals.json` · `06-fix-sw-regress.mjs` → `07-fix-sw-regress.json` · `08-vitals-retry.mjs` →
`09-vitals-retry.json` · `verdicts.json` · screenshots `hero-*.png`, `about-*.png`, `glforce-1440x900.png`,
`hero-1440-{motion,reduced,reduced-diff}.png`, `mv1-390-firstfold.png`, `if10-390-panel.png`,
`f1-390-after-tap.png`, `f2-390-past-hero.png`, `sw-second-load-1440.png`.
