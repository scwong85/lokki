# Lokki hand-off (for a local Claude Code session)

Written 2026-11-29 from the cloud session. Read `CLAUDE.md` and `docs/PLAN.md` first (the plan is the source of truth); this file is only the current state.

## Where things are
- `main` = everything up to M126 (latch steps), merged.
- **Unmerged, pushed to origin (the GitHub PR tools were broken, so no PRs exist):**
  - `m128-touch-land-act2-plan`: M128 (touch **Land** button, "Fly back" in the ☰ menu, pad **LT + Back** = fly back) and M129 (**stage 2.1 The Great Downhill**, `src/data/levels/downhill.ts`, plan `docs/design/downhill.md`; the old Steps stage lives on as the Playground level `steps-v1`). Based on `main`; includes this file.
  - `m127-drop-polyfork`: deletes `docs/design/polyfork.md` and its tracker line (polyfork.dev was unreadable and the idea was dropped). Merge `m128` first; `docs/PLAN.md` will conflict on the tracker lines: keep both sides' lines and delete the "M125 Plan: Polyfork" line.
- Merge by hand (`git merge --no-ff`), open PRs in the web UI, or reconnect the GitHub connector and ask for squash-merges (the usual flow: one branch + one PR per milestone `mN-short-name`).

## Run and test
```bash
npm install
npm run dev            # play; ?level=a2s1&play opens a stage directly
npx tsc --noEmit
npx vitest run         # 894 unit tests
npx playwright test tests/smoke/<spec> --trace off   # browser tests: slow on software GL, long timeouts; the web server builds with tsc, so type errors in specs block all of them
```
Debug hooks: `window.__lokki` (quests, gull, interaction, npcs, triggers, runLog, tuning...). `page.evaluate` closures cannot see outer variables.

## Working agreements (from CLAUDE.md)
- One milestone per branch; do not build ahead; every feel parameter in `src/core/tuning.ts`; pure logic gets Vitest tests; static and offline (no runtime third-party requests); update README credits and `data/raw/SOURCES.md` when adding data or assets; commits small and descriptive. Add `docs/milestones/Mxx.md` (with an empty "Playtest notes") and a tracker line in `docs/PLAN.md` for each milestone.

## How levels are built (what you need to know)
- Campaign stages are `stage(arc, n, {...})` in `src/data/levels/*.ts`; the list is `LEVELS` in `src/data/levels/index.ts`. Old versions are kept in the Playground with `series: 'Short stages (old)'` and `arc: undefined`.
- Ten-minute stages are **collections**: one `QuestDef` (id `picnic`) with `collect.courses` and rows made by `row()` in `rowKit.ts` (`reveal`, item, owner, course, tag); a `propInZone` trigger serves each row (event `picnic:<id>`). Later courses stay locked until earlier ones are served (`need`). Extra pieces: Market Guard, pigeon race and raid (only when `level.picnic` is set), row compass, flyover, resume, relaxed play, playtest report, "Land here".
- Steps in a chain can be marked `latch: true` (M126): if their event already happened, they complete when they open.
- Reactions (`reactions: [{ on, say, witness, mood, send, ... }]`) answer step events or world events; `tests/unit/puzzle.test.ts` checks they match a step or a known world event.
- Places are checked by tests to be on land and out of buildings (see `tests/unit/act1v2.test.ts`, `downhill.test.ts`). Senate Square is open ground roughly x -215..-95, z -320..-255; the Cathedral steps are x -156.5, bottom z -326, top z about -345.5, height 6.8 m.

## Playtest status (user plays; Claude cannot feel gameplay)
- Act 1 (1.1 to 1.5) was rebuilt as ten-minute stages and playtested in parts; 1.5's Warden lunch/sandwich bug is fixed (M126). First-play times for 1.1 to 1.5 are still unknown (replays took 4 to 5 minutes), and one extra row was added to each (M124).
- Awaiting first-play reports for: the row compass, course flyover, resume, "Land here", the new touch/pad buttons, and **2.1 The Great Downhill** (never played by hand; the browser test only checks that the cheese and ball roll into their zones).

## Suggested next steps
1. Playtest 2.1 and report time per row (the report button copies it); tune from there. Likely additions: a stake (guard or pigeon raid), side orders, secrets, gong-like closing beat.
2. Rebuild 2.2 Say Pigeon! to 2.5 on the same formula (`docs/design/stages-10min.md` section 4: Album, Clock, Factions, Ceremony). They still use the old three-chain stages in `src/data/levels/arc2.ts`.
3. Real roofs from CityGML (`docs/design/realistic-city-research.md`), then Act 3 (Esplanadi) only when the user asks.
- Do **not** start Act 3 (Esplanadi) until told.

## Gotchas
- The cloud sandbox could not reach polyfork.dev; its network allowlist is per environment.
- World-data unit tests can flake under full load (pass alone).
- Commit trailers used in the cloud session: `Co-Authored-By: Claude ... <noreply@anthropic.com>` and a `Claude-Session:` URL; not required locally.
