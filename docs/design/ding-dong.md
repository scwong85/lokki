# Stage 2.3 Ding Dong, on the ten-minute formula

Status: **built (M133), awaiting playtest.** Format "Clock" (`stages-10min.md`): the district runs on a timetable; each row is tied to a tick. Part of the Act 2 plan (`recruit-gang.md`, section 2).

## Shape
Two clocks: the Cathedral bell (rings every 28 s from 8 s; for six seconds everyone looks up at the tower) and the tram (stops at the stop; a bottle on the track halts it and the driver climbs out). The waits line under the to-do note now says "🔔 Next bell in 0:12" (`bellIn`, `waits.ts`) next to the tram countdown.

| Course | Row | Where | Trick |
|---|---|---|---|
| Tick one | Two sandwiches | the picnickers at the steps (-164, -314) | snatch both while the bell rings (`bellSnatch` x2) |
| Tick one | Stop the tram | the rails south of the statue | a bottle on the track (`tramBlocked`) |
| Tick two | A granny's bun | far west (-206, -266) | splat her during the bell, take the bun (`grab:grannyBun`) |
| Tick two | The driver's lunch | beside the stop | while he clears the track (`grab:lunch`) |
| Tick three | A slice of cake | a second picnic far east (-112, -306) | during the bell (`grab:bellCake`) |
| Tick three | The other granny's bun | far south-east (-108, -258) | the same trick (`grab:grannyBun2`) |

Finale **Noon Strike** (a chain): one bell, then a splat during it, then a snatch during it. Co-op (required): the same two as the first version. Reward: Flock call, as before.
The first Ding Dong stays in the Playground (`ding-dong-v1`). No tram-roof ride row: precision landing to-dos were removed in M46.

## Not in this version
A stake, side orders and secrets, as for 2.1; also the "wedding at :45" and busker arrivals from the Act 2 plan.
