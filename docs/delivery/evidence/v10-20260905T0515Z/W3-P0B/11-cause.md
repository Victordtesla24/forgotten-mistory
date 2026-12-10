# t_w3_p0b2 — where the lifted placement's bottom offset was lost

Instrument: `11a-lost-write-probe.mjs` (per-frame sampler) and
`11b-style-mutations.mjs` (MutationObserver over the panel's `style`
attribute), both against the 1697bac export on `http://127.0.0.1:5608`.
Raw: `11a-lost-write-probe.json` / `.log`, `11b-style-mutations.json` / `.log`.

## What the instruments showed

The per-frame sampler was starved — one sample in 2.5 s at 1366x768, the first
at t=5009 ms — so it could not see the write at all. That is itself a finding:
the failure is timing-dependent and the machine it fails on is a loaded one.

The MutationObserver caught the writes. At 1366x768 the panel's style attribute
went, inside one millisecond:

```
t=20708.4ms  ""                                y=360 b=680 w=432 h=320
t=20709.0ms  "height: 272px; bottom: 296px;"   y=64  b=384 w=432 h=320
t=20709.3ms  ""                                y=360 b=680 w=432 h=320
t=20709.5ms  "height: 272px; bottom: 296px;"   y=64  b=384 w=432 h=320
```

A batch that reads `""` is a `clearPanelPlacement` with no apply in the same
task — a placement pass dropping the caps so it can re-measure. There were two
such passes a third of a millisecond apart, each clearing and re-writing.

## Two causes, both fixed at the cause

**F-3a — the write was partial, so placements could inherit each other.**
`applyPanelPlacement` set only the properties its placement used (`height` when
it capped the height, `bottom` when it lifted the panel) and removed nothing.
A placement completed on top of whatever the last one left behind, and a
placement whose `lift` was 0 wrote a height cap over a `bottom` another pass had
just cleared — the panel then kept the short height and sat at its natural
bottom, over the name.

Fix: `panelPlacementStyle()` in `lib/minivicPlacement.ts` describes the write as
all four properties, `null` meaning "remove". `applyPanelPlacement` only
transcribes it, so a partial write is unrepresentable and `NATURAL_PLACEMENT` is
how the caps are dropped. Unit tests MV-PLACE-08…10.

**F-3b — the placement had no single owner.** Six triggers (open,
`fonts.ready`, four settle timers, resize, scroll) each started their own
recursive chain and their own 60-frame correction watch, all writing the same
four properties with nothing to say which was current. Fix: every pass takes a
generation; every continuation — each retry frame, each correction frame —
stands down once a newer pass has taken over. The applied placement is held in a
ref and re-asserted in a `useLayoutEffect` after every render, so a React render
of the panel cannot leave the DOM disagreeing with it.

## F-3c — the box that made the chooser degenerate (found by the first re-run)

With the write made total, TC-BOT-14 still failed once at 1440x900 with

```
the open panel {"l":984,"t":439,"r":1416,"b":812,"w":432,"h":373}
covers 1 glyph rect of the hero name
```

`h 373` at `b 812` is the *lifted* height at the *natural* bottom. It is not a
lost write: it is what the chooser returns when the box it is handed as the
natural one is a box the panel is already wearing. Chrome answers
`getBoundingClientRect()` with the capped box for several frames after the caps
are dropped, and on this machine for longer than the two agreeing frames the
previous guard allowed — both of those frames agreed, with each other, on the
lifted box `{t:112,b:485}`. Read as natural, `aboveBottom` lands on that box's
own bottom, so `lift` comes out 0 and `heightCap` comes out the lifted height.

Fix: the component no longer asks whether two reads agree, it asks whether the
read is the box the last placement asked for. `placedPanelBox()` predicts that
box from the same arithmetic the browser is handed, the component remembers it
per viewport, and a read that matches it is rejected as "the clear has not
landed yet" rather than cached as the natural box. Unit tests MV-PLACE-11…12
pin both halves, including the degeneracy itself.

## Files

- `lib/minivicPlacement.ts` — `panelPlacementStyle`, `PLACEMENT_STYLE_PROPERTIES`,
  `placedPanelBox` (all pure; the module still takes no DOM).
- `components/MiniVicBot.tsx` — total write, generation guard, layout-effect
  re-assert, capped-box rejection.
- `tests/minivic_placement.test.mjs` — MV-PLACE-08…12.
