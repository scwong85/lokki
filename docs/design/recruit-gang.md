# The Gang: recruit gulls, then havoc (Act 3), and what makes each act different

Status: **Act 3 built** (M145 rings, M146 gang engine, M147 stages 3.1 to 3.5; the milestone numbers in section 5 were taken by Act 2 work, so they moved). The command wheel and the rest of section 4 are not built. Decisions from the user (2026-12-01): the recruit mechanic is a new **act** (Act 3, Esplanadi), not a mode; recruits **persist** (a roster that grows); the Senate Square crowd and timetable fix is **part of this plan**.

## 1. Each act is a different kind of game

| Act | Place | Fantasy | Goal type | The city's rule | Formats |
|---|---|---|---|---|---|
| 1 | Market Square | One hungry gull learns the trade | Foraging: collect things from people | People react; deterrents escalate | Collection, Heist, Bad day, Boss day |
| 2 | Senate Square | The city is a machine | Timing and contraptions | A timetable runs the district; you set up chains | Contraption, Album, Clock, Factions, Ceremony |
| 3 | Esplanadi | The gull builds a gang | Recruitment: wishes, then a finale | Open park, picnics, buskers | **Gang** (new): wishes then havoc |
| 4 | Katajanokka | The gull rules the sea | Journey and rivalry | Moving platforms, Kalle, the drone | Journey, Rival, Contraption, Boss day |

Rule for later acts: a stage's rows should not be solvable by "do what Act 1 did". Each act adds one rule the player must read.

## 2. Act 2 now: the timetable (and the empty square)

Problem: Act 2 plays like Act 1 with new props, and Senate Square looks empty.

1. **Timetable board.** A pastel departures board drawn on the to-do note (and as a prop on the square). Rows are ticks: tram at :30, bell on the hour, a wedding photo at :45, the Guard's round. Data: `timetable: [{ at, event, label }]` on `LevelDef`. Pure logic (`src/gameplay/timetable.ts`): next tick, countdown. Stage 2.3 Ding Dong teaches reading it; 2.1 and 2.2 get a light version.
2. **Setups over errands.** Act 2 rows are "send X down the steps into lane Y" or "ruin the photo at the shutter click": a setup and a payoff, not a fetch. 2.1 is the template for 2.2 to 2.5.
3. **A crowd that follows the timetable.** Tourists arrive on the tram, queue on the steps for photos, leave on the next tram; students, buskers and a wedding appear at their ticks. Target about 30 people in view on the square (budget: reuse the instanced pedestrian actors from M15/M36). Add benches, lamps, planters, café tables, stall rows and tram-stop props. This is the dressing pass; it has no gameplay of its own.
4. Rebuild 2.2 to 2.5 (Album, Clock, Factions, Ceremony) on the ten-minute formula afterwards (`stages-10min.md` section 4).

## 3. Act 3: the Gang (Esplanadi)

### 3.1 Shape of a stage
1. **The Roost:** a hub roof with perches. Candidate gulls sit there with a wish icon over their head. Recruited gulls stay on the roost and join your to-do note.
2. **Wishes:** in any order; each wish is a normal collection row or a new activity (rings). Wishes need only mechanics already unlocked (gating ladder).
3. **Havoc trigger:** at 4+ recruits you may call it (Havoc button / key); at 6 it starts by itself after a short warning beat. More gulls make a bigger finale and a higher score.
4. **Havoc cutscene (20 to 30 s):** scripted camera over a live simulation. Each recruit flies a path and does their **signature move** (knock a stack over, carpet-bomb a crowd, snatch a picnic, honk a sleeper awake...). People panic, things fall, the Guard whistles. Reuses the M42 victory-run camera code for the finish.
5. **Outro:** the cutscene ends, your gull lands, runs at the camera and laughs; stage cleared (the existing victory run).

Stages 3.1 to 3.4 recruit 1 or 2 gulls each (6 over the act; 3.1 and 3.2 teach rings and a simple fetch, 3.3 and 3.4 use Act 1 and 2 verbs). 3.5 Midsummer in Espa is the havoc finale with the full gang. Co-op: either gull can complete a wish; both gulls fly the ring course for a combined time.

### 3.2 The recruits and their wishes

| Gull | Wish | Reuses | Signature move |
|---|---|---|---|
| Hungry Henri | Bring 4 ice creams | dive snatch, carry | Snatches picnic food |
| Showoff Sirkku | Ring course: fly through the rings | **new** rings | Barrel-rolls over the crowd, panics it |
| Sleepy Sakke | Wake him with a loud noise (bell, honk, dropped tray) | honk, toss | Honk that startles a whole row |
| Shiny Salla | Bring 3 shiny things (keys, spoon, cap) | `shiny` tag, carry | Steals hats and sunglasses |
| Grumpy Gunnar | A rival (pigeon or the Warden) pooped on | poop | Carpet-bombs |
| Shy Silja | Keep the Guard distracted for 20 s | taunt, lure | Draws people away from stalls |
| Nesting Nelli | Bring 5 sticks and fish to a nest zone | collect, drop | Knocks stacks over |
| Racer Rauno | Beat him round a marked course | flight speed | Fastest snatch-and-go |

Each stage picks from this list; a wish only appears once the verb it needs is unlocked. Six are fixed in the Act 3 stage data; the other two can be hidden `???` recruits.

### 3.3 The ring course (new mechanic)
- Data: `rings: [{ pos, radius, axis? }]` in order, plus `mode: 'free' | 'timed' | 'race'`. The next ring glows, the one after is faint; passing scores and advances.
- Pass test: the gull's last-frame to this-frame segment crosses the ring disc within `radius` (pure function in `src/gameplay/rings.ts`, unit tested). Generous radius (default 7 m, in tuning).
- Variants: slalom between buildings, a low ring over water, a thermal climb, a timed run with a par time.
- Failing is never punished: miss a ring and the next one still shows; "restart course" in the pause menu.
- Mobile and pad: no new controls.

### 3.4 Data and engine pieces
- `src/data/gulls.ts`: gull defs (id, name, wish, signature move, colour/hat for the model).
- Recruit state: `recruits: GullId[]` and `wishDone: Record<GullId, boolean>` in the save; the roster persists across stages and acts.
- `LevelDef.gang: { candidates: GullId[], roost: Vec3, minToCall: 4, autoAt: 6 }`.
- A wish is a `QuestDef`/row with `grants: GullId`; completion event `recruit:<id>`.
- Followers: recruits idle on the roost (reuse the decoy-flock gull actors from the Flock call skill, `tuning.flock*`).
- Havoc: a scripted sequence in `src/gameplay/havoc.ts`: a list of timed beats per recruit (path, signature move event), run through the normal event system so reactions, scoring and the chain meter fire as usual. Deterministic with a seeded RNG, so it is testable.
- Persistent roster use: later finales (Act 4, up to 4.5 The Drone) call the gang in as a bonus beat; replays of earlier stages can show recruits as cameo perchers (cosmetic, optional).
- Tuning: ring radius, havoc length, minToCall, autoAt, signature-move strength, all in `tuning.ts`.

## 4. Other mechanics and systems that could still come
Ranked by fit with what exists:
1. **Command wheel** for recruits (scatter, regroup, go there): the Flock call grown up.
2. **Wish variety:** a chorus (everyone honks in rhythm), a trade (swap between two NPCs), "teach me a trick" (copy a move you do).
3. **Rival flock politics:** Kalle's gang poaches a recruit; win them back with a wish.
4. **Nest and eggs:** a decorated home on the roost, filled with stolen items; a reason to return.
5. **Weather and night:** storms, fog, a lighthouse sweep, sleeping gulls.
6. **Disguise combos** in stealth wishes (pose as a pigeon or statue).
7. **Moving platforms** (ferries, cranes): Act 4.
8. **Press photo of the havoc** (the Havoc Hour front page idea, `havoc-hour.md`).
9. **Co-op roles:** one leads, one commands.

## 5. Milestones (none started)
- **M131** Senate Square: timetable board, timetable-driven crowd and dressing; retrofit 2.1 (no new stage).
- **M132** Rings engine: `rings.ts`, ring props, a ring-course level in the Playground.
- **M133** Gang engine: gull defs, roster save, roost, recruit events, call/auto trigger, havoc sequence and cutscene, a Playground lab level.
- **M134 to M138** Stages 3.1 to 3.5 (one milestone each; 3.5 is the finale).
- After: rebuild 2.2 to 2.5 on the timetable idea; Act 4.

## 6. Decisions (answered 2026-12-01)
1. Recruits are cosmetic followers, not the second gull in co-op.
2. 3.5 needs at least 4 recruits; wishes can be redone.
3. Gull names stay as placeholders for now.
