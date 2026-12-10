# t_w3_l1r — REGRESSION from removal 0b (analyst-programmer, xhigh) — rev10 F-3/F-4 on live 6d3310b7: #listen lost the synthetic introduction (the labelled greeting) with the ListenField, leaving a gold-jawed caliper printing '26.28 s' for an artefact that is no longer on the page; restore the introduction as honest DOM — a native audio control for public/assets/minivic-greeting.mp3 with the transcript from minivic-greeting.txt, labelled 'synthetic introduction' per app/data/portfolio/listen.ts, no autoplay — so the caliper measures a real, present duration (or, if listen.ts's copy no longer names it, remove the caliper with the field and say so); and F-4: separate the 14 gold backgroundColor declarations into hairline marks vs painted fills and remove every gold FILL (gold is a mark, never a fill); tests: TC-IF-15 strengthened (audio element present, label text present, caliper reading equals the file's duration ± 0.05 s via the audio's duration), gold-fill test (no element with a gold backgroundColor whose rect area > 4 px tall × 24 px wide); push worktree-w3-l1r ≤ 30 min

**Status:** ready · **Priority:** 100 · **Parents:** t_w3_rev10 · **Created:** 2026-09-06T07:50:29.413Z

## YOUR ROLE
analyst-programmer — coding (docs/prompt.md §5). Reviewer evidence: docs/delivery/evidence/v10-20260905T0515Z/G-REV/6d3310b7/ (08-adversarial-review.md §2, 01-sweep.json .if15/.if20, listen-1440x900.png). CLAUDE.md: Listen = 'four ways to reach him, plus the synthetic introduction, labelled as one'; gold = sourced-claim mark only, never a fill; never grade a claim above its evidence. Interim-frame rules apply (black ground, existing tokens, no decoration, words from listen.ts only). Wave-3 slice w3-s12 will re-stage Listen later; this slice restores honesty now. Fresh worktree .claude/worktrees/w3-l1r on branch worktree-w3-l1r from origin/main; port 5620; one heavy job at a time; wait on PIDs; never pgrep -f your own command text; never git checkout/reset/stash in /root/forgotten-mistory.

## PROJECT ROOT
/root/forgotten-mistory (VPS srv1356245). Evidence: docs/delivery/evidence/v10-20260905T0515Z/. Live: https://forgotten-mistory.web.app. Static servers already bound by other tenants: :5599 and :8080 — never reuse them; council batteries use :5601 / :5602.

## MANDATORY
Call kanban_complete() when ALL gates pass — i.e. return structured output {task_id, gates:{...}, files_changed:[...], evidence:[...], goal_complete:true}; the orchestrator writes it to the board. Never self-approve; never weaken a check to pass it; every claim cites a command or a path. No secrets in output — read keys by name from /root/.claude/.env.production with a `grep -E '^[A-Z][A-Z0-9_]*='` reader, never `source` it, never print values.

## EXECUTION ORDER
- L-1 Read the rev10 evidence, components/sections/Listen/{Listen.tsx,*.module.css}, app/data/portfolio/listen.ts, components/marks/Caliper.tsx, public/assets/minivic-greeting.{mp3,txt}, tests/overhaul/interim-frame.spec.ts TC-IF-15, tests/monochrome/gold-semantics.spec.ts; grep -rn 'backgroundColor\|background:.*gold\|--gold' app components --include=*.css --include=*.tsx | grep -i gold.
- L-2 TDD first: strengthen TC-IF-15 (audio[controls] present with src minivic-greeting.mp3, preload none, no autoplay; visible label text from listen.ts containing 'synthetic'/'introduction'; transcript rendered or linked; caliper reading equals audio.duration ± 0.05 s once metadata loads; caliper state consistent with the mark's semantics); add TC-GOLD-FILL-01 (no element with gold backgroundColor whose rect exceeds 4 px × 24 px; hairline jaws/rules allowed). Run red.
- L-3 Implement: the introduction block as plain DOM inside #listen (native audio control, label, transcript details), caliper wired to the real duration; remove every gold fill found (replace with the ink token or a hairline); dead CSS removed. No new decoration.
- L-4 Verify: tsc · lint · build:static · audit 10/10 · serve :5620 · interim-frame.spec.ts (all) · tests/monochrome · tests/a11y/text-contrast · tests/e2e/listen*.spec.ts (if present) · tests/content · ?gl=force 0 pageerrors; full logs + listen screenshots at 1440/834/390 → docs/delivery/evidence/v10-20260905T0515Z/W3-L1R/.
- L-5 Ledger row; conventional commit; push origin HEAD:refs/heads/worktree-w3-l1r. ≤ 30 min. Return {task_id:'t_w3_l1r', branch, sha, pushed, files_changed, introduction_restored:boolean, caliper_reading_s, gold_fills_removed:[…], gates:{…}, evidence:[…], remaining:[…], goal_complete}.

## QUALITY GATES
- TC-IF-15 strengthened red-then-green; TC-GOLD-FILL-01 green; monochrome/gold-semantics green
- No autoplay; words from listen.ts; tsc/lint/build clean; audit 10/10; ledger row; branch pushed

## VERIFICATION
```bash
ls /root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/W3-L1R/ | wc -l
```

## HIERARCHY
role_matrix: coding → level 2 → effort **xhigh** (effort_cascade.yaml; depth_cap 4). Model: claude-opus · Max OAuth. max_runtime_seconds 1800 (O1) · goal_max_turns 20.

## PROVIDER
Anthropic via OAuth (CLAUDE_CODE_OAUTH_TOKEN / claude-cli Max session). Never ANTHROPIC_API_KEY.

## STATUS (2026-09-06T07:51:25.117Z)
running — dispatched 07:52Z fm-wave3-l1r (AP opus/xhigh, port 5620)
