import { stage } from '../arcs';
import type { QuestDef } from '../quests';
import type { NpcSpawn } from '../../gameplay/npc';
import { row, at } from './rowKit';
import { SENATE_START, BELL_TOWER } from './senate';
import { TRAM, TRAM_SURFING } from './senate2';
import { DING_DONG_STAGE } from './arc2';

/**
 * Act 2, stage 3, version two: Ding Dong (M133; plan: docs/design/ding-dong.md). The "Clock" format on the ten-minute formula: the square
 * runs on two ticks, the Cathedral bell (every 28 s, six seconds of everyone looking up at the tower) and the tram (a stop every minute or
 * so); the waits line shows both countdowns. Six rows in three courses of two, each tied to one tick, then a chain that uses a whole bell:
 *   Tick one    two sandwiches at the picnic        (both while the bell rings)
 *               stop the tram                       (a bottle on the track; the driver climbs out)
 *   Tick two    Granny's bun, far west              (splat her during the bell, she drops it)
 *               the driver's lunch                  (while he is out clearing the track)
 *   Tick three  the second picnic's cake, far east  (during the bell, again)
 *               the far Granny's bun                (the same trick, the other side)
 * Finale "Noon strike": one bell, one splat, one snatch.
 */
export const PICNIC_A = at(-164, -314);
export const PICNIC_B = at(-112, -306);
export const GRANNY_W = at(-206, -266);
export const GRANNY_E = at(-108, -258);
export const DRIVER = at(-172, -273.5);
export const LUNCH = at(-172.5, -272);
export const STOP = at(-156.5, -273);

export const DING_DONG_QUEST: QuestDef = {
  id: 'picnic',
  title: 'Square Time',
  teaser: 'The square runs on two clocks: the bell and the tram. Six jobs, each on its own tick.',
  timed: false,
  collect: {
    goal: 'Noon on Senate Square. The bell rings every half minute and everybody looks up at the tower; the tram stops at the stop. Do six jobs, each on its own tick.',
    courses: [
      { name: 'Tick one', unlock: '' },
      { name: 'Tick two', unlock: 'opens when the first two jobs are done', where: 'a granny far to the west, and the tram driver\'s lunch beside the stop.' },
      { name: 'Tick three', unlock: 'opens when the second two jobs are done', where: 'a second picnic far to the east, and another granny at the far south-east corner.' },
    ],
  },
  objectives: [
    { ...row('sandwiches', 'Two sandwiches', 'the Picnickers', PICNIC_A, 'two picnickers by the steps', 1, 'bellBun', {
      victim: 'picnic',
      text: 'Snatch both sandwiches while the bell rings',
      outcome: 'Snatch both sandwiches while the bell rings.',
      nudge: 'They guard those sandwiches. Except for six seconds every half minute.',
      hint: 'The bell rings every half minute (see the line under the to-do note) and everybody looks up at the tower. Be near the picnickers when it starts, and take both before they look down.',
      markers: [{ ...PICNIC_A, r: 4, label: 'Picnickers' }],
      recap: 'You waited for the bell and took both sandwiches',
      count: 2,
    }), event: 'bellSnatch' },
    { ...row('stop', 'The tram, stopped', 'the Tram', STOP, 'the tram at its stop', 1, 'tramStop', {
      victim: 'driver',
      text: 'Stop the tram: put a bottle on the track in front of it',
      outcome: 'Stop the tram with a bottle on the track.',
      nudge: 'It never stops for anybody. A bottle might.',
      hint: 'Pick up a bottle (E) from the benches by the statue, fly over the rails (the tram runs south of the statue) and put it down on the track in front of the tram. It brakes, and the driver climbs out to clear it.',
      markers: [{ x: -135, z: TRAM.z, r: 6, label: 'Track' }, { ...STOP, r: 5, label: 'Tram stop' }],
      recap: 'You put a bottle on the track and the tram stopped',
    }), event: 'tramBlocked' },
    { ...row('bunW', 'A granny\'s bun', 'the Granny', GRANNY_W, 'a granny far west', 2, 'grannyBun', {
      victim: 'granny',
      text: 'Make Granny drop her bun: splat her while the bell rings',
      outcome: 'Make Granny drop her bun, and take it.',
      nudge: 'She is a Granny. She would see you from a mile off. Unless she is looking at the tower.',
      hint: 'Wait for the bell, then poop (F) on her from above while everyone looks up. She is outraged, drops the bun, and you take it.',
      markers: [{ ...GRANNY_W, r: 5, label: 'Granny' }],
      recap: 'You splatted her under the bell and took the bun',
    }), event: 'grab:grannyBun' },
    { ...row('lunch', 'The driver\'s lunch', 'the Tram Driver', LUNCH, 'a tram driver\'s lunch box', 2, 'lunch', {
      victim: 'driver',
      text: 'Take the tram driver\'s lunch while he clears the track',
      outcome: 'Take the tram driver\'s lunch.',
      nudge: 'He never leaves the stop. Unless something is on the rails.',
      hint: 'Pick up a bottle (E), put it down on the tram track in front of the tram: it stops and the driver climbs out to clear it. His lunch is beside the stop.',
      markers: [{ x: -135, z: TRAM.z, r: 6, label: 'Track' }, { ...LUNCH, r: 3, label: 'Lunch' }],
      recap: 'You blocked the track with a bottle and took the driver\'s lunch',
    }), event: 'grab:lunch' },
    { ...row('cake', 'A slice of cake', 'the Second Picnic', PICNIC_B, 'a second picnic far east', 3, 'bellCake', {
      victim: 'picnic',
      text: 'Take the second picnic\'s cake while the bell rings',
      outcome: 'Take the second picnic\'s cake while the bell rings.',
      nudge: 'They keep an eye on the cake. Right up to the bell.',
      hint: 'Same trick as the first picnic, but far to the east. Wait near them for the bell and take the cake.',
      markers: [{ ...PICNIC_B, r: 4, label: 'Second picnic' }],
      recap: 'You took their cake under the bell',
    }), event: 'grab:bellCake' },
    { ...row('bunE', 'A second granny\'s bun', 'the Other Granny', GRANNY_E, 'another granny, far south-east', 3, 'grannyBun2', {
      victim: 'granny',
      text: 'Splat the other Granny under the bell and take her bun',
      outcome: 'Splat the other Granny under the bell and take her bun.',
      nudge: 'There is another one. They are sisters.',
      hint: 'The same trick as the first Granny: poop (F) on her during the bell and take the bun she drops.',
      markers: [{ ...GRANNY_E, r: 5, label: 'The other Granny' }],
      recap: 'You splatted the sister under the bell and took her bun',
    }), event: 'grab:grannyBun2' },
  ],
};

/** The finale: everything in one bell. */
export const DING_DONG_FINALE: QuestDef = {
  id: 'strike',
  title: 'Noon Strike',
  teaser: 'One bell, one splat, one snatch.',
  lockedText: 'Six jobs first.',
  timed: false,
  chain: true,
  requires: ['picnic'],
  joke: { joke: 'The whole square stares at a church tower while a gull splats one stranger and robs another.', insight: 'During the bell nobody is looking at you or at anyone near you.', reaction: 'They turn round too late: a mess on one coat, an empty hand on the next.' },
  objectives: [
    { id: 'wait', text: 'Wait for the bell', kind: 'event', event: 'bell', recap: 'The bell rang', hint: 'The bell rings every half minute.' },
    { id: 'splat', text: 'Splat someone while the bell rings', kind: 'event', event: 'bellPoop', after: 'wait', recap: 'you splatted a stranger under the bell', hint: 'Poop (F) on anyone during the six seconds of ringing.' },
    { id: 'snatch', text: 'And snatch something before the bell stops', kind: 'event', event: 'bellSnatch', after: 'splat', recap: 'and took something before they looked down', hint: 'Anything held in a hand: dive on it.' },
  ],
};

const person = (sp: NpcSpawn): NpcSpawn => sp;
const cast: NpcSpawn[] = [
  person({ ...PICNIC_A, heading: 0, holds: 'bun', holdTag: 'bellBun', role: 'picnic', color: 0xf7a1c4 }),
  person({ x: PICNIC_A.x + 3, z: PICNIC_A.z - 0.5, heading: 0.3, holds: 'bun', holdTag: 'bellBun', role: 'picnic', color: 0x9ec9f0 }),
  person({ ...DRIVER, heading: 0, role: 'driver', stationary: true, color: 0x6a8fd1 }),
  person({ ...GRANNY_W, heading: 0.6, holds: 'bun', holdTag: 'grannyBun', role: 'granny', stationary: true, color: 0xc7b5e0 }),
  person({ ...PICNIC_B, heading: 3, holds: 'bun', holdTag: 'bellCake', role: 'picnic', color: 0xffd36e }),
  person({ x: PICNIC_B.x + 3, z: PICNIC_B.z + 0.6, heading: 2.7, role: 'picnic', color: 0xb8e0c8 }),
  person({ ...GRANNY_E, heading: 3.5, holds: 'bun', holdTag: 'grannyBun2', role: 'granny', stationary: true, color: 0xc7b5e0 }),
  person({ x: -148, z: -300, heading: 1.0, ice: true, color: 0xffc971 }),
];

export const DING_DONG_V2 = stage(2, 3, {
  name: '2.3 Ding Dong',
  blurb: 'Senate Square runs on two clocks, the bell and the tram. Six jobs, each on its tick.',
  district: 'senaatintori',
  sky: 'noon',
  start: SENATE_START,
  intro: { title: 'Ding Dong', text: 'Noon. The Cathedral bell rings every half minute and everyone looks up at the tower for six seconds. The tram stops at its stop; a bottle on the track stops it for good. Do six jobs, each on its own tick. New: the bell and the tram, and a countdown for both.' },
  bells: { x: BELL_TOWER.x, z: BELL_TOWER.z, first: 8, every: 28, duration: 6 },
  tram: TRAM,
  quests: [],
  extraQuests: [DING_DONG_QUEST, DING_DONG_FINALE],
  triggers: [],
  extraTriggers: [],
  coopRequired: DING_DONG_STAGE.coopRequired,
  reactions: [
    { on: 'bell', witness: { x: -156, z: -300, r: 60, emote: 'alert' } },
    { on: 'bellSnatch', say: 'A sandwich short!', sound: 'pop', witness: { role: 'picnic', r: 12, emote: 'point' } },
    { on: 'tramBlocked', oblivious: { role: 'driver', seconds: 25 }, witness: { x: -150, z: -273, r: 14, emote: 'alert' } },
    { on: 'grab:lunch', witness: { x: -172, z: -273, r: 12, emote: 'laugh' }, say: 'His lunch box is empty.' },
    { on: 'grab:grannyBun', say: 'Granny: "My bun! You little..."', witness: { role: 'granny', r: 8, emote: 'anger' } },
    { on: 'grab:grannyBun2', say: 'The sister: "Not my bun too!"', witness: { role: 'granny', r: 8, emote: 'anger' } },
    { on: 'grab:bellCake', say: 'The cake is gone, and so is the gull.', witness: { role: 'picnic', r: 8, emote: 'point' } },
    { on: 'bellPoop', drops: { role: 'granny' }, mood: { role: 'granny', mood: 'angry' }, say: 'SPLAT, and nobody saw.', witness: { x: -156, z: -300, r: 30, emote: 'laugh' } },
  ],
  tourists: [],
  extraTourists: cast,
  extraProps: TRAM_SURFING.extraProps,
  defense: false,
  parTime: 600,
  reward: 'flock',
});
