# Stage 2.2 Say Pigeon!, on the ten-minute formula

Status: **built (M132), awaiting playtest.** Format "Album" from `docs/design/stages-10min.md`: photo ops round the district, each ruined a different way. Part of the Act 2 plan (`docs/design/recruit-gang.md`, section 2: setups and payoffs, not errands).

## Shape
Six photographers stand 30 to 100 m apart round Senate Square, all facing the Emperor's statue. Each counts 3, 2, 1 on her own rhythm (the selfie routine); the shot is taken at the 1. A row is done when the click catches a gull in the frame (7 m, a 100 degree cone, below 8 m) with the right trick. Rows are named by photographer: the click emits `photo:<name>`, plus `:pose` if a pose key was held in the frame and `:carry` if the gull was carrying something (`main.ts`, selfieClick).

| Course | Row | Photographer and place | Trick |
|---|---|---|---|
| Warm-up | Class photo | west of the statue (-180, -310) | pose (keys 1 to 4) |
| Warm-up | Couple's selfie | north-east (-136, -314) | just be in the frame |
| On location | Tour group | far west (-206, -292), two buns on a bench | be in the frame carrying a bun |
| On location | Busker's fan | far east (-110, -296) | pose, a different pose |
| Gala | Wedding photo | south-west (-190, -262) | be in the frame |
| Gala | Graduation | far south-east (-124, -262); the graduate chases you | take his cap and fly through the photo |

Finale **The Grand Group Photo**: the photographer at the foot of the steps (-156.5, -315); pose in it.
Co-op (required): the same two as the first version (Duo pose, the Cheese Run relay), shared from `arc2.ts`.

## Notes
- The old three-chain Say Pigeon! lives on in the Playground as `say-pigeon-v1`.
- Variety comes from the trick (pose, bomb, carry) and from distance. A stake (the photographers get cross, a crowd, a time limit) and side orders come after the first playtest.
