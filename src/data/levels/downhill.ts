import { stage } from '../arcs';
import { restY } from '../props';
import type { QuestDef } from '../quests';
import type { NpcSpawn } from '../../gameplay/npc';
import type { PropSpawn } from '../../gameplay/props';
import { row, at } from './rowKit';
import { STEPS_X, STEPS_BOTTOM_Z, LANE3_X, LANDING_Z, LANDING_Y, SENATE_START } from './senate';
import { CHEESE_RUN } from './senate';
import { STEPS } from '../../world/landmarks';

/**
 * Act 2, stage 1, version two: The Great Downhill (M129; plan: docs/design/downhill.md). The collection formula of Act 1 on Senate Square:
 * six rows in three courses, owners 25 to 95 m from the blanket at the top of the Cathedral steps, then the finale that gives the stage its name:
 * the round things (the family's cheese, the kids' ball) go down the lanes into their targets.
 *
 *   Starters   the hot-dog vendor's sausage     (splat him, he storms off to wash)               foot of the steps
 *              the Walker's bun                 (a fish on his route, he slips)                  foot of the steps
 *   Mains      the Selfie Tourist's cone        (wait for her 3-2-1, dive on the 1)              west
 *              the Sleeper's sun hat            (he nods off every half minute)                  east
 *   Roll-ups   the Dozing Dad's cheese          (the family dozes in turns)                      far east
 *              the Runaway's ball               (a boy runs up and down with it)                 far north-west of the square, a moving target
 * Finale: send the cheese down the right-hand lane into the cart, and the ball down the left-hand lane into the sandpit.
 * The first Steps stage (three chains) stays in the Playground (`steps-v1`).
 */
export const BLANKET_AT = { x: STEPS_X, z: LANDING_Z, y: LANDING_Y };
/** What lies loose on the family's blanket counts as served. */
export const TOP_BLANKET = { minX: STEPS_X - 4, maxX: STEPS_X + 4, minZ: LANDING_Z - 1.2, maxZ: LANDING_Z + 1.2, minY: LANDING_Y - 0.4 };
export const LANE1_X = STEPS_X - STEPS.laneOffset;
const FOOT = STEPS_BOTTOM_Z + 9;

export const VENDOR = at(LANE3_X - 2.8, STEPS_BOTTOM_Z + 3.8);
export const WALKER_A = at(STEPS_X - 12, FOOT);
export const WALKER_B = at(STEPS_X + 12, FOOT);
export const SELFIE_W = at(-205, -288);
export const SLEEPER_E = at(-110, -292);
export const DAD = at(-96, -272);
export const KID_A = at(-205, -262);
export const KID_B = at(-175, -262);

/** The two targets at the foot of the steps: the cart in the right-hand lane, the sandpit in the left-hand one. */
export const CART_ZONE = { minX: LANE3_X - 3.2, maxX: LANE3_X + 3.2, minZ: STEPS_BOTTOM_Z + 0.5, maxZ: STEPS_BOTTOM_Z + 7, maxY: 2 };
export const SAND_ZONE = { minX: LANE1_X - 3.2, maxX: LANE1_X + 3.2, minZ: STEPS_BOTTOM_Z + 0.5, maxZ: STEPS_BOTTOM_Z + 7, maxY: 2 };

const served = (id: string, propType: PropSpawn['type'], tag: string) => ({ id: `served:${id}`, kind: 'propInZone' as const, event: `picnic:${id}`, propType, tag, zone: TOP_BLANKET });

export const DOWNHILL_QUEST: QuestDef = {
  id: 'picnic',
  title: 'The Family\'s Picnic',
  teaser: 'Stock the family\'s blanket at the top of the Cathedral steps, from six people across the square.',
  timed: false,
  collect: {
    goal: 'Afternoon on Senate Square. Carry six things up the Cathedral steps to the family\'s blanket. Then send two of them back down the right way.',
    marker: { x: BLANKET_AT.x, z: BLANKET_AT.z, r: 4, y: BLANKET_AT.y, label: 'The blanket' },
    courses: [
      { name: 'Starters', unlock: '' },
      { name: 'Mains', unlock: 'opens when the starters are on the blanket', where: 'a tourist far to the west with her phone out, and a bench far to the east.' },
      { name: 'Roll-ups', unlock: 'opens when the mains are on the blanket', where: 'a dozing father far to the east, and a boy running up and down far to the north-west.' },
    ],
  },
  objectives: [
    row('dog', 'A hot dog', 'the Hot-dog Vendor', VENDOR, 'something hot', 1, 'cartDog', {
      victim: 'hotdog',
      text: 'Get a hot dog from the vendor\'s cart',
      outcome: 'Get a hot dog from the vendor\'s cart.',
      nudge: 'He never leaves his cart. Unless he has a reason.',
      hint: 'Splat him from above (F): he storms off to wash and the sausages lie on his counter. Take one, and carry it up the steps.',
      markers: [{ ...VENDOR, r: 4, label: 'Hot-dog cart' }],
      recap: 'You splatted the vendor, he went to wash and you took a hot dog from his empty cart',
    }),
    row('bun', 'A bun', 'the Walker', at(STEPS_X, FOOT), 'something sweet', 1, 'walkerBun', {
      victim: 'walker',
      text: 'Take the Walker\'s bun',
      outcome: 'Take the Walker\'s bun.',
      nudge: 'He walks the same route every day, and he never looks down.',
      hint: 'A fried fish lies at the west end of the steps. Put it down on his walkway (E) and wait for him to come past: he slips and his bun flies. Take it before he gets up.',
      markers: [{ x: WALKER_A.x, z: STEPS_BOTTOM_Z + 6, r: 3, label: 'Fish' }, { x: STEPS_X, z: FOOT, r: 7, label: 'His walkway' }],
      recap: 'You put a fish on his walkway, he slipped and you took his bun',
    }),
    row('cone', 'Something cold', 'the Selfie Tourist', SELFIE_W, 'something cold', 2, 'selfieCone', {
      victim: 'selfie',
      text: 'Get the Selfie Tourist\'s ice cream',
      outcome: 'Get the Selfie Tourist\'s ice cream.',
      nudge: 'She is only looking at herself while she counts. And she runs.',
      hint: 'She holds her cone out and counts 3, 2, 1: dive on the 1. Then she chases you: keep the cone and stay far from everyone until she gives up. Carry it up the steps.',
      markers: [{ ...SELFIE_W, r: 3, label: 'Selfie Tourist' }],
      recap: 'You dived on the 1, outran her and brought the cone up the steps',
    }),
    row('hat', 'A sun hat', 'the Sleeper', SLEEPER_E, 'something for the sun', 2, 'sunHat', {
      victim: 'sleeper',
      text: 'Take the Sleeper\'s sun hat',
      outcome: 'Take the Sleeper\'s sun hat.',
      nudge: 'He nods off every half minute.',
      hint: 'Wait on a lamp post for his 💤: while he dozes the hat is yours. Carry it up the steps.',
      markers: [{ ...SLEEPER_E, r: 3, label: 'Sleeper' }],
      recap: 'You waited for him to doze and took his hat',
    }),
    row('cheese', 'A round cheese', 'the Dozing Dad', DAD, 'something round and squeaky', 3, 'familyCheese', {
      victim: 'dad',
      text: 'Take the family\'s bread cheese',
      outcome: 'Take the family\'s bread cheese.',
      nudge: 'The whole family dozes in turns. Dad holds the cheese.',
      hint: 'The father holds a round bread cheese on his knee and dozes every half minute. Take it while he sleeps and carry it up to the blanket. You will need it for the finale.',
      markers: [{ ...DAD, r: 4, label: 'Dozing Dad' }],
      recap: 'You waited for Dad to doze and took the cheese',
    }),
    row('ball', 'A ball', 'the Runaway', at((KID_A.x + KID_B.x) / 2, KID_A.z), 'something to kick', 3, 'kidBall', {
      victim: 'kid',
      text: 'Get the Runaway\'s ball',
      outcome: 'Get the Runaway\'s ball.',
      nudge: 'He never stands still, and he is quicker than he looks.',
      hint: 'A boy runs up and down far to the north-west with a ball in his arms. Dive at it as he comes (aim a little ahead of him), then carry it up to the blanket. You will need it for the finale.',
      markers: [{ x: (KID_A.x + KID_B.x) / 2, z: KID_A.z, r: 14, label: 'The Runaway' }],
      recap: 'You dived at a boy on the run and took his ball up the steps',
    }),
  ],
};

/** The finale: the round things go down the lanes. Both are on the blanket by now, and rolling needs only a push. */
export const DOWNHILL_FINALE: QuestDef = {
  id: 'downhill',
  title: 'The Great Downhill',
  teaser: 'Send the cheese and the ball down the steps, each into its own lane.',
  lockedText: 'Six things on the blanket first.',
  timed: false,
  requires: ['picnic'],
  objectives: [
    { id: 'cheeseDown', text: 'Roll the cheese down the right-hand lane into the hot-dog cart', outcome: 'Send the cheese down the right-hand lane into the cart.', kind: 'event', event: 'downhill:cheese', hint: 'Put it down at the top of the right-hand lane (E) and let it roll: the low rails keep it in. It does not hurt to push it again.', markers: [{ x: LANE3_X, z: LANDING_Z, r: 3, y: LANDING_Y, label: 'Top of the right lane' }, { x: LANE3_X, z: STEPS_BOTTOM_Z + 3.5, r: 4, label: 'The cart' }] },
    { id: 'ballDown', text: 'Roll the ball down the left-hand lane into the sandpit', outcome: 'Send the ball down the left-hand lane into the sandpit.', kind: 'event', event: 'downhill:ball', hint: 'The left-hand lane, at the other end of the steps. Put it down at the top (E) and let it roll.', markers: [{ x: LANE1_X, z: LANDING_Z, r: 3, y: LANDING_Y, label: 'Top of the left lane' }, { x: LANE1_X, z: STEPS_BOTTOM_Z + 3.5, r: 4, label: 'The sandpit' }] },
  ],
};

const person = (sp: NpcSpawn): NpcSpawn => sp;
const cast: NpcSpawn[] = [
  person({ ...VENDOR, heading: Math.PI / 2, role: 'hotdog', stationary: true, color: 0xf2c14e }),
  person({ ...WALKER_B, heading: -Math.PI / 2, holds: 'bun', holdTag: 'walkerBun', role: 'walker', color: 0x4f9d69, patrol: [WALKER_A, WALKER_B] }),
  person({ ...SELFIE_W, heading: 0, ice: true, holdTag: 'selfieCone', role: 'selfie', stationary: true, color: 0xff8fa3 }),
  person({ ...SLEEPER_E, heading: -Math.PI / 2, role: 'sleeper', name: 'Sleeper', stationary: true, post: true, holds: 'cap', holdTag: 'sunHat', ritual: { every: 30, hold: 7, icon: '💤', phase: 10 }, color: 0xf2c06b }),
  person({ ...DAD, heading: Math.PI, role: 'dad', name: 'Dad', stationary: true, post: true, holds: 'cheese', holdTag: 'familyCheese', ritual: { every: 28, hold: 7, icon: '💤', phase: 18 }, look: 'm', color: 0x6fa8dc }),
  person({ x: DAD.x + 2, z: DAD.z + 1.5, heading: 3, role: 'family', stationary: true, look: 'f', color: 0xf7a1c4 }),
  person({ ...KID_A, heading: Math.PI / 2, role: 'kid', name: 'Runaway', holds: 'ball', holdTag: 'kidBall', scale: 0.7, patrol: [KID_B, KID_A], look: 'm', color: 0xe9b44c }),
  person({ x: -170, z: -298, heading: 0.8, ice: true, color: 0x7fd1ae }),
  person({ x: -143, z: -296, heading: -0.8, ice: true, color: 0xffc971 }),
];

const things: PropSpawn[] = [
  { type: 'fish', x: STEPS_X - 12, y: restY('fish'), z: STEPS_BOTTOM_Z + 6, tag: 'slippery' },
  { type: 'sausage', x: VENDOR.x + 1.6, y: restY('sausage'), z: VENDOR.z + 0.5, tag: 'cartDog' },
  { type: 'sausage', x: VENDOR.x + 1.6, y: restY('sausage'), z: VENDOR.z - 0.5, tag: 'cartDog' },
];

export const GREAT_DOWNHILL = stage(2, 1, {
  timetable: ['rain'],
  name: '2.1 The Great Downhill',
  blurb: 'Senate Square: stock the blanket at the top of the steps, then send the round things down.',
  district: 'senaatintori',
  sky: 'morning',
  start: SENATE_START,
  intro: { title: 'The Great Downhill', text: 'Afternoon on Senate Square. A family has laid a blanket at the top of the Cathedral steps. Fetch six things for it from six people, then send the cheese and the ball down the right lanes. New: rolling things down the steps.' },
  quests: [],
  extraQuests: [DOWNHILL_QUEST, DOWNHILL_FINALE],
  triggers: [],
  extraTriggers: [
    served('dog', 'sausage', 'cartDog'),
    served('bun', 'bun', 'walkerBun'),
    served('cone', 'icecream', 'selfieCone'),
    served('hat', 'cap', 'sunHat'),
    served('cheese', 'cheese', 'familyCheese'),
    served('ball', 'ball', 'kidBall'),
    { id: 'cheeseCart', kind: 'propInZone', event: 'downhill:cheese', propType: 'cheese', tag: 'familyCheese', zone: CART_ZONE },
    { id: 'ballSand', kind: 'propInZone', event: 'downhill:ball', propType: 'ball', tag: 'kidBall', zone: SAND_ZONE },
    { id: 'fishTrap', kind: 'propInZone', event: 'fishTrap', propType: 'fish', tag: 'slippery', zone: { minX: STEPS_X - 5, maxX: STEPS_X + 5, minZ: FOOT - 1.8, maxZ: FOOT + 1.8, maxY: 1.5 } },
  ],
  decor: [{ kind: 'blanket', x: BLANKET_AT.x, z: BLANKET_AT.z, y: BLANKET_AT.y }],
  coopRequired: [
    (CHEESE_RUN.coopQuests ?? [])[0],
    {
      id: 'stairRelay',
      title: 'Stairway relay',
      teaser: 'Keep it in the air between you.',
      timed: false,
      objectives: [{ id: 'stairRelay', text: 'Pass something between you in mid-air twice', kind: 'event', event: 'coop:pass', count: 2, hint: 'One drops it in front of the other, who catches it before it lands (E). Twice.' }],
    },
  ],
  reactions: [
    { on: 'poopNpc:hotdog', mood: { role: 'hotdog', mood: 'angry' }, send: { role: 'hotdog', goals: [{ x: STEPS_X - 16, z: STEPS_BOTTOM_Z + 12, name: 'wash' }] }, oblivious: { role: 'hotdog', seconds: 20 }, say: 'He storms off to wash.' },
    { on: 'slipped:walker', witness: { x: STEPS_X, z: FOOT, r: 14, emote: 'laugh' }, say: 'The Walker sits in his puddle.' },
    { on: 'picnic:cone', say: 'The Selfie Tourist, far below, scrolls her photos: "Where did my cone... is that it? Up THERE?"', witness: { role: 'selfie', r: 8, emote: 'point' } },
    { on: 'picnic:hat', say: 'The Sleeper wakes: "...where is my hat?"', witness: { role: 'sleeper', r: 10, emote: 'point' } },
    { on: 'picnic:cheese', say: 'Dad wakes up: "Where is our cheese?"', witness: { role: 'dad', r: 10, emote: 'point' } },
    { on: 'picnic:ball', say: 'The Runaway stops, ball-less, and stares up at the steps.', witness: { role: 'kid', r: 20, emote: 'point' } },
    { on: 'downhill:cheese', say: 'Cheese in the cart!', sound: 'clatter', mood: { role: 'hotdog', mood: 'angry' }, witness: { x: VENDOR.x, z: VENDOR.z, r: 14, emote: 'laugh' } },
    { on: 'downhill:ball', say: 'A hole in one!', sound: 'pop', witness: { x: LANE1_X, z: STEPS_BOTTOM_Z + 3.5, r: 14, emote: 'laugh' } },
  ],
  tourists: [],
  extraTourists: cast,
  extraProps: things,
  defense: false,
  parTime: 600,
});
