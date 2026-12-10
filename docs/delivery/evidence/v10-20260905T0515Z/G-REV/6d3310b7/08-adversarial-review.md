# ADV — independent review 10, wave 3 (rev-w3-10)

**Subject:** https://forgotten-mistory.web.app — live `build-commit` **6d3310b7** at review start
(`curl` 07:22:52Z), consolidating removal slice 0b `316a520`.
**Reviewer:** rev-w3-10, fresh session, wrote none of the code under review. Effort max.
**Window:** 2026-09-06T07:22Z → 07:47Z. **Instruments:** `01-sweep.mjs`, `02-gl-rm-vitals.mjs`
(both in this directory, both against the live URL only).

> **The live build rolled mid-review.** `curl` at 07:22:52Z returned `6d3310b7`; `curl` at
> 07:41:09Z returned `d25fa29e` (`last-modified: Sun, 06 Sep 2026 07:31:19 GMT`). `01-sweep`
> (TC-IF-11…17, 20, keyboard, screenshots) began on `6d3310b7`; `02-gl-rm-vitals` (TC-IF-18/19,
> vitals, SW) ran wholly after the roll, on `d25fa29e`. Every structural verdict below was
> measured on **both** builds and is identical on both (0 canvases, 0 `[data-scene]`, identical
> section text lengths), so no verdict rests on the ambiguity — but the boundary is recorded
> rather than smoothed over.

---

## 1. Interim frame, part B — TC-IF-11…21 on the live URL

| ID | Threshold | Measured | Verdict |
|---|---|---|---|
| TC-IF-11 | 0 `canvas`, 0 `[data-scene]`, 0 `[data-plane]` in `#experience/#skills/#vitrine/#listen`; only `minivic-viseme` may exist page-wide | 1440/834/390: **0/0/0** in every one of the four sections. Page-wide: `document.querySelectorAll('canvas')` = **0**, `[data-scene]` = **0** — the `minivic-viseme` exception is vacuous because the launcher is closed and mounts nothing. Same 0/0 under `?gl=force` at 1440 and 390 | **PASS** |
| TC-IF-12 | eight role rows drawn to scale, within 2 % | 8 `trackRow`s at all three widths. Bar widths scored against `app/data/portfolio/experience.ts` (SPANS, `NOW` 2026.667, `TIMELINE_START` 2010 → axis 16.667 yr), not against the printed label: **max drift 0.04 pp (1440), 0.11 pp (834), 0.30 pp (390)** vs the 2 pp contract. Heading + derivation ("MAY 2010 → SEPTEMBER 2026") + lede all print; axis ticks 2010/2015/2020/2025/now | **PASS** |
| TC-IF-12b | three figures + five open brackets | `[data-state]` in `#experience`: **`self-reported` = 3, `open` = 5** at all three widths — exactly the 3 roles with a `headline` and the 5 without | **PASS**, with the note in §4 |
| TC-IF-13 | calibration card reads, no bar, no canvas | `#skills` prints 4358 chars (1440) / 4305 (390); h2 "Calibration card" visible; "tested" and "not tested" both present; **0 canvas, 0 scene, 0 `[role=progressbar]`/`meter`/`progress`, 0 bar-like class names** | **PASS** |
| TC-IF-14 | six repository cards with limits + source; keyboard-reachable rail | Real `Tab` walk (120 presses, no synthetic focus): `#vitrine` yields **16 focusables, all visible** — 6 card entries numbered **01…06**, 6 `Source` links to `github.com/Victordtesla24/<repo>`, 3 live-site links, 1 agenda action. 0 canvas, 0 scene, **0 `svg[role=img]` drawings, 0 `img`** (the traced drawings are gone, as the commit claims) | **PASS** |
| TC-IF-15 | four routes + the synthetic-introduction label + the agenda action, 0 canvas | Routes: **mailto + tel + linkedin + github = 4**, all four visible and Tab-reachable at 1440 and 390. Agenda action "Email a 20-minute-call agenda" present. 0 canvas, 0 `audio`/`video`. **The label clause fails — see §2 F-3.** | **FAIL (label clause)** |
| TC-IF-16 | ground luminance ≤ 0.03 at nine points a section | 1440 and 834: **max 0.00304 at all 36 points** (`rgb(10,10,10)`). 390: 0.00304 for `#experience/#skills/#vitrine` and for 6 of 9 `#listen` points; the other 3 land on one element — `a.Listen_engage`, the white CTA pill, `rgb(246,246,246)`, luma **0.92158**. That is a control's own fill, not section ground (same class of exception rev9 recorded for the hero CTA) | **PASS**, exception named |
| TC-IF-17 | every text node in the four sections ≥ 4.5:1 | 344 text-bearing elements (1440/834), 336 (390). **min 4.70:1**, 0 failures. Worst run: `span.Skills_legendLabel` "measured in production", `rgb(125,125,125)` on `rgb(14,14,14)`. Background computed by walking ancestors **including the element's own** background | **PASS**, 0.20 of margin |
| TC-IF-18 | `?gl=force` → 0 page errors, no section canvas | 1440 and 390, full scroll: **0 pageerrors, 0 console errors, 0 canvases page-wide**; all four sections still print their full text (3329 / 4358 / 2547 / 329 chars) | **PASS** |
| TC-IF-19 | reduced-motion prints the same four sections | `reducedMotion: reduce` vs `no-preference` at 1440, full scroll: **identical heading, identical row count, identical innerText length in all four sections** (Δ = 0 chars), 0 canvases on both paths, 0 pageerrors on both | **PASS** |
| TC-IF-20 | nothing chromatic in the four sections but the gold claim, and gold is never a fill | 710 elements scanned per viewport × 10 colour properties + gradient stops: **0 chromatic declarations outside the gold family** at all three widths. Gold: `rgb(232,213,163)`, 139 property hits — but that count is inflated by CSS inheritance (`border*Color`, `outlineColor`, `textDecorationColor` default to `color` on the same node); the painted gold is the `Experience_trackCompany` marks. **14 of the hits are `backgroundColor`** — see §2 F-4, unresolved within the window | **PASS on chroma · NOT MEASURED on "never a fill"** |
| TC-IF-21 | MiniVic unchanged by the removal | **NOT MEASURED.** My selector resolved to the off-screen `button.skip-link.minivic-skip` (rect y = −46), not the dock launcher, so I have no honest reading of the dock at 390. Static HTML shows `style="opacity:0;pointer-events:none"` on the dock wrapper — consistent with rev9's open G-MV1, but an SSR attribute is not a runtime measurement and I will not grade one as the other | **NOT MEASURED** |

Full numbers: `01-sweep.json`, `02-gl-rm-vitals.json`. Screenshots: `{experience,skills,vitrine,listen}-{1440x900,834x1194,390x844}.png`, `rm-{reduce,no-preference}-*.png`, `glforce-1440.png`, `sw-second-load-1440.png`.

---

## 2. The Owner's question, whole page

> *Does every section read as a disciplined frame — zero orphaned boxes, zero hidden text, zero decorative remnants?*

Instruments, per section, at 1440/834/390 (R7 — no adjective is offered as evidence):

| Test | Threshold | Measured |
|---|---|---|
| orphaned box | 0 empty containers > 48 px with no visible child | 0 in `#experience/#skills/#vitrine`; **1 in `#listen`** (F-3) |
| hidden text | 0 text nodes < 4.5:1 | 0 of 344; min 4.70 |
| layout shift | CLS < 0.05 | **0.0000**, 0 `layout-shift` entries, 1440 and 390 |
| chroma | 0 chromatic declarations outside gold | 0 of 7100 property reads |
| ground | ≤ 0.03 at 9 points a section | 0.00304 everywhere but the CTA pill |
| page errors | 0 uncaught | 0 on a full scroll at all three widths, 0 under `?gl=force`, 0 on both motion paths |

**Verdict: FAIL — by one row, in one section.** Three of the four tail sections read as a
disciplined black frame with nothing left behind. `#listen` does not:

**F-3 — `#listen` prints a measurement of something that is no longer on the page.**
The section's entire visible text on live is:

> Always willing to listen · Feedback & coffee? · *I have been wrong often enough to want to hear it early. Tell me what you think — I'll listen properly.* · **26.28 s** · Email a 20-minute-call agenda · sarkar.vikram@gmail.com · +61 433 224 556 · linkedin.com/in/vikramd-profile · github.com/Victordtesla24 · Coffee · Melbourne CBD · I'll come to you

`26.28 s` is `text[data-reading]` inside `svg.Listen_caliper[aria-hidden="true"]`. Counts on the
live document: **`greeting` = 0 occurrences page-wide; `introduction` = 0 in `#listen`;
`synthetic` = 0 in `#listen`** (its one page-wide occurrence is the MiniVic toggle's
`aria-label`). `#listen` contains **0 `audio`, 0 `video`, 0 `canvas`**. `app/data/portfolio/listen.ts`
(read in full) names no greeting: kicker, title, sentence, engage, channels, coffee.

So a sighted reader is shown a caliper closing on a number with no referent, and a screen-reader
user is shown nothing at all where the section's one instrument used to be. That is precisely a
*decorative remnant* of the removed `listen-field`, and it also falsifies TC-IF-15's premise —
the test asserts a reading matching `/(\d+\.\d{2})\s*s\b/` and passes on the digits, but the thing
the digits were the label **for** is gone. `components/sections/Listen/Listen.tsx:218` still
justifies the mark with "the section's copy already names the greeting"; the copy does not.
**Looked at, not only measured** (`listen-1440x900.png`, 1440 CSS px): the section paints
kicker → title → the italic sentence → **a bare rule carrying four gold caliper jaws around
`26.28 s`** → the white agenda pill → four addresses → the coffee line. There is no caption, no
label and no play control anywhere near the reading. Worse than orphaned: **the jaws are painted
gold**, and on this site gold means one thing — *this figure has a source* (CLAUDE.md prime
directive 4). A gold-marked measurement of an artefact that is not on the page grades a claim
above its evidence, which is prime directive 3. F-3 is therefore both a decorative remnant and a
claim-grading defect, and the second half is the more serious one.

**Fix is one of two: print the introduction the reading measures, or remove the caliper with the
field it belonged to.** Either is a ≤ 30-min slice.

---

## 3. Vitals, SW

| Metric | Threshold | Method | Measured | Verdict |
|---|---|---|---|---|
| **LCP** | < 2.5 s | `PerformanceObserver({type:'largest-contentful-paint', buffered:true})` registered via `context.addInitScript` **before** navigation, plus a first-viewport largest-painted-block fallback | Candidate on both runs: **`IMG /assets/my_avatar.avif`**. 1440×900: **renderTime 10 200 ms**, image `loadTime` 1 588 ms, size 167 619 px². 390×844: **renderTime 3 504 ms**, `loadTime` 1 891 ms, size 65 273 px². The fallback picked the same element | **FAIL as measured — host-caveated** |
| **CLS** | < 0.05 | same observer, `layout-shift`, `hadRecentInput` filtered | **0.0000** at 1440 and 390; **0** shift entries in either run | **PASS** |
| weight | no asset > 500 kB | resource timing | largest `my_avatar.webp` 50 kB; total transfer 408 kB | **PASS** |
| SW second load | a returning visitor is served the current build, not a cached shell | persistent profile, two navigations | first visit `d25fa29e`, 1 registration, cache key **`fm-static-d25fa29e`** (build-stamped); second navigation HTTP 200, `fromServiceWorker=false` (network-first), SW **controlling**, `build-commit` **`d25fa29e`** — same build, and 0 canvases / 0 scenes in all four sections on the warm load | **PASS** |

**On the LCP caveat, stated rather than used to dodge a verdict.** rev9 recorded LCP as NOT
MEASURED because the timeline was empty; it is **not** empty — registering the observer through
`addInitScript` before navigation captures it, and the candidate is the portrait. But on both runs
`first-paint == first-contentful-paint == LCP` to the millisecond (10 200 / 3 504), which means the
figure is *the page's first paint*, not a late-arriving image: the avatar had finished loading at
1.6 s and 1.9 s. The VPS carried **load ≈ 20 on 4 cores** with two analyst-programmer lanes
building during this window. A 10.2 s first paint is a starved renderer, not a site defect I can
prove. **The verdict stands as FAIL against the 2.5 s threshold — it must not be closed on this
evidence alone; re-measure on an unloaded runner before spending a slice on it.**

---

## 4. Implementer claims — confirmed or falsified

| Claim (`316a520` body / `INTERIM-FRAME.md` §6) | Verdict | Evidence |
|---|---|---|
| "No `<Scene>` remains in any section; the only scene the page still mounts is `minivic-viseme`" | **CONFIRMED (stronger than claimed)** | 0 `[data-scene]` and 0 `canvas` page-wide, at three widths, under `?gl=force`, on both motion paths and on the warm SW load. `minivic-viseme` mounts nothing while the launcher is closed |
| "Not one word of `app/data/portfolio/*.ts` changed" | **CONFIRMED for the four sections' rendered copy** | Heading, derivation, lede, 8 role rows, calibration card, 6 repository cards and the 4 routes all print; `#listen` text matches `listen.ts` verbatim |
| "the eight bars are the durations, to within 2 %" (TC-IF-12) | **CONFIRMED** | max drift 0.04/0.11/0.30 pp vs 2 pp. Relative to each bar's own months the worst case is 7.4 % (the 8-month bar at 390: 3.70 % vs 4.00 % of a ~300 px track ≈ 1 px). That is the rounding floor of a 390 px viewport, not a scaling error — recorded so the next reviewer does not re-raise it |
| "the deleted drawings and plates leave nothing behind" | **CONFIRMED in `#vitrine`** (0 `svg[role=img]`, 0 `img`, 0 canvas), **FALSIFIED in `#listen`** | F-3 above: the `listen-field`'s caliper reading survives its field |
| TC-IF-15 "the synthetic-introduction label" | **FALSIFIED** | The label does not exist on live: 0 occurrences of `greeting`/`introduction`/`synthetic` in `#listen`. The test passes on a regex for digits that no longer label anything |
| "gold … never a fill" (TC-IF-20's title) | **NOT MEASURED** | 14 gold `backgroundColor` declarations were counted inside the four sections but the window closed before I could separate a painted fill from a hairline mark drawn with `background-color`. Handed on as F-4, not graded either way |
| "three roles carry a stated figure" | **CONFIRMED, with a grading question** | The 3 marks are `data-state="self-reported"` and they are painted in the gold family (`Experience_trackCompany`, `rgb(232,213,163)`). CLAUDE.md prime directive 4 reserves gold for `sourced`. The gold sits on the **employer** string (which `experience.ts` grades `sourced` from `checkableRecords`), and the `self-reported` state sits on the **figure** — two different nodes. Consistent on inspection; flagged so it is deliberately re-checked, not assumed |

---

## 5. Regression table vs `83590944` (rev9)

| ID | What | on 83590944 | on 6d3310b7 / d25fa29e | Evidence |
|---|---|---|---|---|
| TC-IF-01…09 (hero/About slice 0a) | the hero and About frame | PASS ×9 | **HOLDS** — 0 canvases/scenes page-wide covers `#hero`/`#about` too; 0 chromatic declarations; 0 pageerrors | `01-sweep.json .viewports[*].if11.__pageScenes` |
| TC-IF-10 / G-MV1 @ 390 | "Ask Mini Vic" visible and clickable below 834 px | FAIL | **NOT MEASURED** (selector fault, §1 TC-IF-21). Static HTML still carries `opacity:0;pointer-events:none` on `div.minivic-dock` — consistent with still-open, but not measured. Expected open until `p0c` | `/tmp` curl fragment; `01-sweep.json .viewports[*].if21` |
| F-1 (390 CV tap) | a real tap on "Download CV" reaches the CV | PASS | **NOT MEASURED** this window | — |
| F-2 (390 dock past hero) | invisible but clickable dock | FAIL, open | **NOT MEASURED** this window | — |
| OCCLUDE-02 | the closed launcher must not brighten the ground | PASS | **PASS** — ground 0.00304 at every sampled point in all four tail sections at 1440/834; the only bright sample is the CTA pill | `01-sweep.json .viewports[*].if16` |
| chroma / monochrome | nothing chromatic outside gold | PASS | **PASS** — 0 of 7100 reads | `.if20` |
| pageerrors | 0 uncaught | PASS | **PASS** — 0 at three widths, under `?gl=force`, on both motion paths | `.pageErrors`, `02-gl-rm-vitals.json` |
| CLS | < 0.05 | 0.0000 | **PASS** 0.0000 | `02-gl-rm-vitals.json .vitals_*` |
| LCP | < 2.5 s | NOT MEASURED (empty timeline) | **MEASURED, FAIL as measured** 10 200 ms / 3 504 ms — method improved; host-caveated | `.vitals_*.lcpFromObserver` |
| SW second load | current build served warm | PASS | **PASS** on `d25fa29e` | `.swSecondLoad` |
| **F-3 (new)** | `#listen` carries an orphaned caliper reading | not present in rev9's scope | **FAIL — new row** | §2 |
| **F-4 (new)** | gold as `background-color` inside the four sections | not measured by rev9 | **NOT MEASURED** — 14 declarations to resolve | `.if20.goldAsFill` |

---

## 6. Overall

**FAIL** — 9 of 11 interim-frame clauses PASS on the live URL and the removal itself is real and
complete: no canvas, no scene, no plane, no drawing, no field survives in any of the four tail
sections, on any viewport, on either motion path, under forced WebGL, or on a warm service-worker
load, and the sections still print every word, every bar to scale, every card, every route.

Two rows stop this being a PASS:

1. **F-3 / TC-IF-15** — `#listen` prints `26.28 s` for an introduction that no longer exists
   anywhere on the page. It is the one decorative remnant of the removal, and it is exactly what
   the Owner's question asks about. **P1, one slice.**
2. **LCP** — 10 200 ms at 1440 and 3 504 ms at 390 against a 2.5 s threshold. Measured honestly,
   caveated honestly: first paint equals LCP and the host was at load ≈ 20, so re-measure before
   acting. **Do not close it on my numbers; do not ignore it either.**

`TC-IF-21`/G-MV1 at 390 and F-1/F-2 are **NOT MEASURED** in this window and stay open at rev9's
verdicts. TC-IF-20's "never a fill" clause is **NOT MEASURED** (F-4).
