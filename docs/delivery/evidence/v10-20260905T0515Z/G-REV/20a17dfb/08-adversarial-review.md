# Adversarial review — rev-w3-8 (independent) · live `20a17dfb`

- **Subject:** https://forgotten-mistory.web.app — `<meta name="build-commit" content="20a17dfb">` (curl 06:10:27Z, HTTP 200, 126 898 B).
- **Carries:** `git merge-base --is-ancestor e92808f 20a17df` → **e92808f IN 20a17df** (`20a17df consolidate: merge worktree-w3-p0a into main`).
- **Does NOT carry:** the removal slice. `worktree-w3-rm1` local ref = `0c191c1` (the pre-existing base), there is no `origin/worktree-w3-rm1`, and `git log origin/main` has no rm1 consolidation. **The interim black frame is NOT live** → V-6 (TC-IF-01…10, the Owner's "disciplined removal vs broken page" question) is **NOT MEASURABLE on live** and is reported as `interim: null`, not guessed. `worktree-w3-p0b` also points at `20a17df` — the placement fix has not been written, so V-3 is graded on the unfixed build, as the brief anticipated.
- **Reviewer identity:** rev-w3-8, fresh session, wrote none of this code. Instruments only (R7).
- **Window:** 06:10Z → 06:38Z. Evidence dir: `docs/delivery/evidence/v10-20260905T0515Z/G-REV/20a17dfb/`.

## Instruments
| # | file | what it measures |
|---|------|------------------|
| 1 | `10-f1-390.mjs` → `11-f1-390.json` | F-1 hit-test + real tap at 390, TC-FOLD-04, occlusion clips |
| 2 | `12-placement.mjs` → `13-placement.json` / `12-placement.log` | panel placement at 5 viewports + dock-paint scroll sweep |
| 3 | `14-repo-specs-live.log` | the repo's own gates run against the **live URL** (`PLAYWRIGHT_BASE_URL=https://forgotten-mistory.web.app npx playwright test tests/monochrome/minivic-launcher.spec.ts tests/a11y/minivic-occlusion.spec.ts tests/e2e/minivic-first-fold-click.spec.ts --workers=1`) → **9 tests, 7 passed, 2 failed** |
| 4 | `15-occlude02-luma.json` | sharp luma of the launcher region vs the mirrored control strip |

---

## F-1 — the hero CTA at 390: **PASS**. The P0 is genuinely fixed on live.
`11-f1-390.json`. Viewport 390×844, DPR 2, `hasTouch`, fresh context, fonts settled, scrollY 0.

| point | element returned by `elementFromPoint` | owns it |
|---|---|---|
| "Download CV" centre (289, 804) | `A "Download CV"` | **yes** |
| "Download CV" top-centre (289, 784) | `A "Download CV"` | yes |
| "Download CV" bottom-centre (289, 824) | `A "Download CV"` | yes |
| "See the evidence" centre | `A "See the evidence"` | yes |

The dock still lies exactly over the action row (launcher rect x208 y776 158×44 vs Download CV x213 y780 153×48) but is **inert**: wrapper `opacity 0`, `pointer-events: none`, button `pointer-events: none`, `aria-hidden` absent (the control keeps its place in the a11y tree — ADV-F-3 respected).
**Real tap** (`locator.tap()`): `download` event fired for `https://forgotten-mistory.web.app/docs/Vik_Resume_Final.pdf`; `minivic-panel` not present, not visible, before or after. **The CV href is reached and no panel opens.** Threshold: hit at own centre = the CTA, and tap reaches the href → met.
Corner points (x+6, y+6) and (right−6, bottom−6) return `DIV[hero-actions]` — the group's own padding, not the dock. Not a defect.

## F-2 — **NEW P0 (severity: high).** Past the hero the dock arms its pointer but never paints when the reader arrives by a jump. `TC-MV-CLICK-01 @390` and `MONO-MV-02 @640` FAIL on live.
The repo's own gates, run against the live URL (`14-repo-specs-live.log`):

```
2 failed
  tests/e2e/minivic-first-fold-click.spec.ts:69  TC-MV-CLICK-01 @ 390: a real click on the first fold opens the panel
  tests/monochrome/minivic-launcher.spec.ts:271  MONO-MV-02 @ 640: the launcher shows a visible "Ask Mini Vic" label at AA
Error: the dock never painted past the hero — the launcher is unreachable
expect(received).toBeGreaterThan(expected)   Expected: > 0.9   Received: 0   (8000 ms poll)
```

Independent reproduction, `11-f1-390.json.pastHero` — one `window.scrollTo(0, heroHeight+200)` jump, 1 800 ms settle, scrollY 1807:
`wrapper opacity 0` · `effectiveOpacity 0` · **`hitIsToggle: true`, `hitDesc: SPAN minivic-launcher-label`, and a real click opened the panel (`panelOpened: true`)**.

Contrast with the incremental sweep, `13-placement.json.dockSweep` (390×844, 1 400 ms per step):

| scrollY | hero bottom | wrapper opacity | wrapper pointer-events | hit is toggle |
|---|---|---|---|---|
| 0 | 1530 | 0 | none | no |
| 422 | 1108 | 0 | none | no |
| 844 | 686 | 0 | none | no |
| 1266 | 264 | **1** | auto | yes |
| 1688 | −158 | 1 | auto | yes |
| 2532 / 4220 | — | 1 | auto | yes |

So the paint state is correct under continuous scrolling and wrong under a jump: on a jump the `[data-past-hero]` arming that e92808f introduced restores `pointer-events: auto` while the opacity stays 0. **A fully interactive control is painted at opacity 0.** Threshold (repo, `minivic-launcher.spec.ts:304`): dock opacity **> 0.9** past the hero; measured **0**. Arrival by jump is the normal path here — the page ships "Skip to the evidence" and `See the evidence → #experience`.
This is a **G-MV1** breach below 834 px ("never hide Ask Mini Vic") and a WCAG 4.1.2/1.4.11 problem (invisible, focusable, clickable).
**Falsifies the W3-P0A completion claim** *"TC-MV-CLICK-01 re-keyed on paint … 8/8 MiniVic contracts green"* — green on its own export, **red on live** for `TC-MV-CLICK-01 @390`.
G-MV1 was already FAIL at `fda84067`, so this is a *carried, now precisely-localised* P0 rather than a brand-new one; e92808f did not close it.

## F-3 — panel placement: **FAIL at 1440 and 1366** (TC-BOT-14), width/composer/margins **PASS** at all five.
`13-placement.json`, panel opened, fonts settled, scrollY 0. H1 run = union of `Range.getClientRects()` over `#hero h1`.

| viewport | panel rect | width | right margin | composer: `input.right − panel.right` | min h-gap to H1 run | min v-gap | overlaps H1 |
|---|---|---|---|---|---|---|---|
| 1440×900 | 984,360 432×452 | 432 | 24 | **−59 (inside)** | **−67.5** | −154 | **YES 67.5 × 154** |
| 1366×768 | 910,360 432×320 | 432 | 24 | −59 (inside) | **−90.5** | −150 | **YES 90.5 × 150** |
| 1280×800 | 824,70 432×352 | 432 | 24 | −59 (inside) | −113.5 | **+18.8** | no |
| 834×1194 | 378,333 432×480 | 432 | 24 | −59 (inside) | −232.9 | **+18.6** | no |
| 390×844 | 24,380 342×396 | 342 | 24 | −59 (inside) | −259.6 | **+157** | no |

- **TC-BOT-14** ("the open panel covers no glyph of the hero name at any laptop width", contract ≥ **+16 px** clearance): **FAIL at 1440 (−67.5 px) and 1366 (−90.5 px)**; PASS at 1280/834/390 (vertical daylight). The 1440 number is **identical to the −67 px baseline at `1ba16f90`** — no movement, exactly as the brief predicted for a build without t_w3_p0b.
- **Width ≥ 320 (TC-BOT-14 MIN) and the 360 bar at ≥1280:** 432 px at 1440/1366/1280 → **PASS** both. 390 is the contracted full-width sheet (342 = 390 − 2×24).
- **Composer inside the panel:** −59 px at every viewport → **PASS**.
- **≥ 24 px viewport margins:** met at all five → **PASS**.
- **W3-P0A diagnosis falsified on live.** Its note claims *"1440 panel 290 px, 1366 315 px (< TC-BOT-14 MIN 320, < 360 bar)"* and *"F-4 reproduces at 390 (composer outside a 368-px panel)"*. On live `20a17dfb` the panel is **432 px** at both widths and the composer is **59 px inside** the panel at 390. The over-narrowing it diagnosed does not reproduce on the deployed build; the defect that does reproduce is the **horizontal overlap with the H1 at 1440/1366**. t_w3_p0b must be re-aimed at the overlap, not at re-widening.

## F-4 — TC-MV-OCCLUDE-02 at 390: **PASS**.
Repo gate: both `tests/a11y/minivic-occlusion.spec.ts` tests (TC-MV-OCCLUDE-01, -02) are in the 7 passed on live.
Independent pixel check (`15-occlude02-luma.json`), 206×92 CSS px clip centred on the closed launcher vs the mirrored control strip at the same y band:
mean luma **0.4999 (launcher) vs 0.7823 (control)** → Δ **−0.2824**; max luma **0.9176 vs 0.9176** → Δ **0.0000**; max chroma **0** (monochrome).
Threshold: the closed launcher must add no brightness → Δmax ≤ 0 measured. **The launcher does not brighten the ground.**

## F-5 — TC-FOLD-04 at 390: **FAIL** against the repo's own gate (pre-existing).
`11-f1-390.json.fold04`: action group (`hero-actions`, x24 y780 342×48) **bottom = 828 px**, `innerHeight = 844`.
- Repo contract (`tests/e2e/hero-fold.spec.ts:164-186`): the action group must end **at least 40 px above the fold** → limit **804**. Measured 828 → **FAIL by 24 px**.
- The threshold written into this brief (`innerHeight − 16` = 828) is met with **0 px of daylight** — the "one-pixel pass" the repo test was written to stop counting.
Pre-existing on `main` (W3-P0A recorded the same 828 / 804 numbers); e92808f did not change the hero. Not a regression, still a FAIL.

## F-6 — G-M4 strict-cold: **NOT MEASURED.**
The 30-minute cap was consumed by the two Chrome runs above (host rule: one Chrome at a time, two analyst-programmer lanes already building). First-token time on the origin route and the Hosting fallback, the disclosure text when capped, and `attempts[]` on the done event were **not** run on `20a17dfb`. No verdict is guessed. Re-dispatch as its own short lane.

## F-7 — the interim frame: **NOT LIVE**, so the Owner's visual question cannot be answered on live.
`worktree-w3-rm1` is unpushed and unconsolidated; `20a17dfb` still ships the full pre-directive visual layer that the Owner graded FAIL at 05:29Z/05:51Z. The W3-RM1 evidence dir holds only local screenshots (`hero-*.png`, `about-*.png`) — a local build is not evidence of what a visitor sees. **The Owner's escalation ("remove all your shabby work immediately") is, as of 06:38Z, not visible on the live URL.** That is the single largest open item on this build.

---

## Regression table — live `20a17dfb` vs the previous graded build
| gate | previous | now | verdict |
|---|---|---|---|
| F-1 CV tap at 390 (rev7 P0) | FAIL (dock swallowed the tap) | centre hit = CTA, tap → PDF download, no panel | **FIXED — PASS** |
| TC-MV-CLICK-01 @390 | (guard test) | **FAIL** on live, dock opacity 0 past hero | **REGRESSED** |
| MONO-MV-02 @640 | PASS at `c3cb77c5` | **FAIL** on live, same cause | **REGRESSED** |
| MONO-MV-02 @390 | PASS | PASS | unchanged |
| MONO-MV-01 @1440/640/390 | PASS | PASS (R==G==B, no gold) | unchanged |
| TC-MV-OCCLUDE-01/-02 @390 | PASS | PASS (Δmax luma 0.0000) | unchanged |
| TC-BOT-14 @1440 | FAIL −67 px (`1ba16f90`) | FAIL −67.5 px | unchanged |
| TC-BOT-14 @1366 | FAIL | FAIL −90.5 px | unchanged (now quantified) |
| panel width / composer / margins | reported FAIL by W3-P0A | 432 px, composer −59 px inside, 24 px margins | **claim falsified — PASS** |
| TC-FOLD-04 @390 | FAIL 828 vs 804 | FAIL 828 vs 804 | unchanged, pre-existing |
| G-MV1 | FAIL (`fda84067`) | FAIL (F-2) | unchanged |
| G-M4 strict-cold | PASS at `71f637d` | NOT MEASURED | unknown |
| interim frame / Owner's bar | n/a | not deployed | **open** |

## Verdict — **FAIL**
One P0 closed (F-1), one P0 still open and now localised (F-2), TC-BOT-14 open at two widths, TC-FOLD-04 open, the Owner's removal not on the live URL. Per docs/prompt.md §5 the orchestrator opens a `feedback_refactor_loop` task for F-2, F-3, F-5, F-6 and F-7; none may be silent-closed.
