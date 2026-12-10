# t_w3_lcp — LCP on an idle host (reviewer, max, independent) — every live LCP reading so far was taken with load 13–30 on the 4-core VPS (rev10: 10.2 s at 1440 = first paint under load); when the host load average is < 4 and no build/Playwright lane is running, measure LCP/FCP/TTFB on the live URL 3× per viewport (1440x900, 390x844, fresh contexts, addInitScript PerformanceObserver buffered) plus a Lighthouse run (npx lighthouse --chrome-flags='--headless=new --no-sandbox' --only-categories=performance) and report the LCP candidate, its render time and the host load during each run; verdict against < 2.5 s with the caveat stated; if still over, name the candidate and the bytes/requests on the critical path

**Status:** todo · **Priority:** 90 · **Parents:** t_w3_rev10 · **Created:** 2026-09-06T07:50:30.132Z

## YOUR ROLE
reviewer — 3rd_party_independent_adversarial_review (docs/prompt.md §5). Independent; live URL only; evidence → docs/delivery/evidence/v10-20260905T0515Z/G-REV/<live-sha>/LCP/. Do not start while `uptime` load1 ≥ 4 or while any next build / playwright process exists (check with ps on the command names of OTHER processes — never a pattern that matches your own command); wait up to 20 min for the window, then measure. One Chrome at a time. ≤ 30 min. Never guess a verdict.

## PROJECT ROOT
/root/forgotten-mistory (VPS srv1356245). Evidence: docs/delivery/evidence/v10-20260905T0515Z/. Live: https://forgotten-mistory.web.app. Static servers already bound by other tenants: :5599 and :8080 — never reuse them; council batteries use :5601 / :5602.

## MANDATORY
Call kanban_complete() when ALL gates pass — i.e. return structured output {task_id, gates:{...}, files_changed:[...], evidence:[...], goal_complete:true}; the orchestrator writes it to the board. Never self-approve; never weaken a check to pass it; every claim cites a command or a path. No secrets in output — read keys by name from /root/.claude/.env.production with a `grep -E '^[A-Z][A-Z0-9_]*='` reader, never `source` it, never print values.

## EXECUTION ORDER
- P-1 Wait for the quiet window (poll `uptime` and `ps -eo args | grep -E 'next build|playwright test' | grep -v grep` every 60 s, up to 20 min).
- P-2 3× per viewport: fresh context, addInitScript observer (largest-contentful-paint buffered, paint, navigation), record TTFB/FCP/LCP candidate/renderTime/loadTime and the load1 at that moment; then one Lighthouse performance run at 1440 (mobile preset off) and one with the mobile preset; save JSON.
- P-3 Verdict vs 2.5 s (median of the 3 per viewport); list the critical path (HTML, CSS, fonts, the avatar image, JS chunks with sizes and timings from the HAR) and the single largest lever if over. Write LCP/08-LCP.md + lcp.json. Return {task_id:'t_w3_lcp', sha, load_during:[…], lcp_ms:{1440:[…],390:[…]}, lighthouse:{…}, verdict, largest_lever, evidence_dir, goal_complete:true}.

## QUALITY GATES
- Load < 4 during every sample; 6 samples + 2 Lighthouse runs saved
- Verdict with method and caveats; nothing edited outside the evidence dir

## VERIFICATION
```bash
ls /root/forgotten-mistory/docs/delivery/evidence/v10-20260905T0515Z/G-REV/*/LCP/ 2>/dev/null | head
```

## HIERARCHY
role_matrix: 3rd_party_independent_adversarial_review → level 1 → effort **max** (effort_cascade.yaml; depth_cap 4). Model: claude-opus · Max OAuth. max_runtime_seconds 1800 (O1) · goal_max_turns 20.

## PROVIDER
Anthropic via OAuth (CLAUDE_CODE_OAUTH_TOKEN / claude-cli Max session). Never ANTHROPIC_API_KEY.
