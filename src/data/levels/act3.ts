import { stage } from '../arcs';
import type { QuestDef } from '../quests';
import type { LevelDef } from './types';
import type { NpcSpawn } from '../../gameplay/npc';
import { restY } from '../props';
import { row, at } from './rowKit';
import { ESPA_START, SPRAY } from './espa1';
import { SLALOM, DIP_AND_CLIMB, RAUNO_LOOP } from './ringCourses';
import { ROOST_AT, ROOST_MARK, gift, havocQuest, hornSwitch, roostDecor } from './gangKit';
import { TABLE_TOP } from '../../render/decor';

/**
 * Act 3, Esplanadi: The Gang (M147; plan: docs/design/recruit-gang.md). The act's rule: you are not foraging (Act 1) or setting up the
 * city's machine (Act 2), you are building a gang. Gulls sit on the roost (a bandstand in the park) with a wish over their heads; grant
 * it and they join for good. Every stage ends with the gang horn: the whole gang so far flies its signature moves over the park.
 * Stages 3.1 to 3.4 each have two candidates, and each wish is a two-step chain (one course per gull). 3.5 is the Midsummer finale.
 */
const ring0 = (c: { rings: { x: number; y: number; z: number }[] }, label: string) => ({ x: c.rings[0].x, z: c.rings[0].z, y: c.rings[0].y, r: 4, label });
const tableTop = (type: Parameters<typeof restY>[0]) => restY(type, TABLE_TOP.y + TABLE_TOP.hy);

/** Where the havoc lands in the park: the lawns and the café along the strip. */
const SPOTS = [at(-175, -58), at(-196, -72), at(-242, -60), at(-160, -74), at(-205, -55)];

/** People strolling and sitting in the park every stage. */
const PARK: NpcSpawn[] = [
  { x: -186, z: -57, heading: 0.4, color: 0xb8e0c8, wander: 18 },
  { x: -198, z: -74, heading: 2.2, color: 0xf7a1c4, wander: 18 },
  { x: -238, z: -72, heading: -0.6, color: 0x9ec9f0, wander: 18 },
  { x: -158, z: -66, heading: 1.4, color: 0xffd36e, wander: 18 },
];

const COOP: QuestDef = { id: 'duoGang', title: 'Two for the gang', timed: false, objectives: [{ id: 'duo', text: 'Both gulls snatch within five seconds', kind: 'event', event: 'coop:snatch', hint: 'One gull each, at the same time.' }] };

const gangIntro = 'New: the Roost (the bandstand in the park). Gulls sit there with a wish over their heads; grant it and they join your gang for good. When the wishes are done, land on the roost and peck the gang horn (E).';

// ---------------------------------------------------------------- 3.1 The Roost
const BENCH_FAN = at(-176, -57);

export const ROOST_QUEST: QuestDef = {
  id: 'picnic',
  title: 'Wishes',
  teaser: 'Two gulls on the roost want something.',
  timed: false,
  collect: {
    goal: 'Morning on the Esplanadi. Two gulls sit on the bandstand roof with a wish over their heads. Grant both and they are yours.',
    courses: [
      { name: 'Hungry Henri', unlock: '' },
      { name: 'Showoff Sirkku', unlock: 'opens when Henri has his ice creams', where: 'glowing rings over the park, from the east end.' },
    ],
  },
  objectives: [
    { ...row('cone', 'An ice cream', 'the man on the bench', BENCH_FAN, 'a man with a cone on the bench', 1, 'henriCone', {
      text: 'Snatch the cone from the man on the bench',
      outcome: 'Snatch the cone from the man on the bench.',
      hint: 'He sits on the bench east of the roost and never looks up. Dive (Shift) and grab it (E).',
      markers: [{ ...BENCH_FAN, r: 3, label: 'Cone' }],
      recap: 'You took the cone off the bench',
    }), event: 'grab:benchCone' },
    { ...row('henri', 'Two ice creams', 'Hungry Henri', ROOST_AT, 'Henri on the roost', 1, 'henriGift', {
      text: 'Bring Hungry Henri two ice creams (drop them on the roost roof)',
      outcome: 'Bring Henri two ice creams.',
      hint: 'Carry a cone to the bandstand roof and let go (E). One more from a stroller in the park. Two cones on the roof and he is yours.',
      markers: [ROOST_MARK],
      recap: 'and Henri got his ice creams',
    }), event: 'gift:henri', after: 'cone', recruits: 'henri' },
    { ...row('slalom', 'A show', 'Showoff Sirkku', at(SLALOM.rings[0].x, SLALOM.rings[0].z), 'rings over the east end', 2, 'sirkkuSlalom', {
      text: 'Fly Sirkku\'s slalom through the rings',
      outcome: 'Fly Sirkku\'s slalom.',
      hint: 'The glowing ring is next; the faint one shows the way. Miss one and it waits for you.',
      markers: [ring0(SLALOM, 'Slalom')],
      recap: 'You flew the slalom',
    }), event: 'rings:slalom' },
    { ...row('dip', 'A dive show', 'Showoff Sirkku', at(DIP_AND_CLIMB.rings[0].x, DIP_AND_CLIMB.rings[0].z), 'rings at the west end', 2, 'sirkkuDip', {
      text: `Dip and climb under par (${DIP_AND_CLIMB.par} s)`,
      outcome: 'Dip and climb under par.',
      hint: 'From the west end: dive into the low rings and let the speed carry you up through the last ones.',
      markers: [ring0(DIP_AND_CLIMB, 'Dip')],
      recap: 'and Sirkku was impressed',
    }), event: 'ringsPar:dip', after: 'slalom', recruits: 'sirkku' },
  ],
};

export const THE_ROOST = stage(3, 1, {
  name: '3.1 The Roost',
  blurb: 'Esplanadi: two gulls, two wishes, the first havoc.',
  district: 'esplanadi',
  sky: 'morning',
  start: ESPA_START,
  intro: { title: 'The Roost', text: `Act 3: build a gang. ${gangIntro} New too: ring courses.` },
  decor: roostDecor,
  switches: [hornSwitch],
  rings: [SLALOM, DIP_AND_CLIMB],
  gang: { roost: ROOST_AT, candidates: ['henri', 'sirkku'], spots: SPOTS, title: 'The first havoc!' },
  quests: [],
  extraQuests: [ROOST_QUEST, havocQuest('The first havoc', 'Peck the gang horn on the roost', ['picnic'])],
  extraTriggers: [gift('henri', { propType: 'icecream', count: 2 })],
  triggers: [],
  coopRequired: [COOP],
  reactions: [
    { on: 'grab:benchCone', witness: { role: 'benchFan', r: 6, emote: 'anger' }, say: 'From the bench to the beak.' },
  ],
  tourists: [],
  extraTourists: [
    { ...BENCH_FAN, heading: 0, ice: true, holdTag: 'benchCone', role: 'benchFan', stationary: true, color: 0x9ec9f0 },
    { x: -200, z: -60, heading: 1.0, ice: true, color: 0xffc971, wander: 16 },
    { x: -168, z: -72, heading: 2.4, ice: true, color: 0xf2a35e, wander: 16 },
    { x: -244, z: -62, heading: -1.2, ice: true, color: 0xc7b5e0, wander: 16 },
    ...PARK,
  ],
  defense: false,
  parTime: 600,
});

// ---------------------------------------------------------------- 3.2 Shiny Things
const SHADES = at(-190, -58);
const GARDENER = at(-246, -74);
const CAFE = at(-168, -52);
const SNORER = at(-160, -75);
const GRAMOPHONE = at(-229, -59);

export const SHINY_QUEST: QuestDef = {
  id: 'picnic',
  title: 'Wishes',
  teaser: 'Salla wants shiny things. Sakke wants waking.',
  timed: false,
  collect: {
    goal: 'Noon on the Esplanadi. Henri and Sirkku are back on the roost, and two more gulls have come to look: Salla, who collects shiny things, and Sakke, who sleeps.',
    courses: [
      { name: 'Shiny Salla', unlock: '' },
      { name: 'Sleepy Sakke', unlock: 'opens when Salla has her shiny things', where: 'a snoring man on the south lawn, and a gramophone by the roost.' },
    ],
  },
  objectives: [
    { ...row('shiny', 'Three shiny things', 'the park', SHADES, 'sunglasses, a ring box, big scissors', 1, 'sallaShiny', {
      text: 'Take three shiny things in the park (sunglasses, a ring box, the gardener\'s scissors)',
      outcome: 'Take three shiny things.',
      hint: 'A man in sunglasses by the path, a ring box on the café table, and the gardener\'s big scissors at the west end.',
      markers: [{ ...SHADES, r: 3, label: 'Sunglasses' }, { ...CAFE, r: 3, label: 'Ring box' }, { ...GARDENER, r: 4, label: 'Scissors' }],
      recap: 'You collected three shiny things',
    }), event: 'grab:shiny', count: 3, latch: true },
    { ...row('salla', 'A shiny hoard', 'Shiny Salla', ROOST_AT, 'Salla on the roost', 1, 'sallaGift', {
      text: 'Lay the three shiny things on the roost for Salla',
      outcome: 'Lay three shiny things on the roost.',
      hint: 'One at a time: fly each to the bandstand roof and let go (E).',
      markers: [ROOST_MARK],
      recap: 'and Salla has a hoard',
    }), event: 'gift:salla', after: 'shiny', recruits: 'salla' },
    { ...row('snorer', 'A practice wake-up', 'the snoring man', SNORER, 'a man snoring on the south lawn', 2, 'sakkeSnorer', {
      text: 'Honk the snoring man awake (tap T)',
      outcome: 'Honk the snoring man awake.',
      hint: 'He lies on the south lawn. Land next to him and tap T.',
      markers: [{ ...SNORER, r: 4, label: 'Snorer' }],
      recap: 'You honked a man awake',
    }), event: 'honked:snorer' },
    { ...row('sakke', 'Music', 'Sleepy Sakke', GRAMOPHONE, 'a gramophone right under the roost', 2, 'sakkeWake', {
      text: 'Wake Sakke: start the gramophone under the roost (peck it, E)',
      outcome: 'Wake Sakke with music.',
      hint: 'A honk is not enough for Sakke. The gramophone stands right beside the bandstand: peck it.',
      markers: [{ ...GRAMOPHONE, r: 3, label: 'Gramophone' }],
      recap: 'and the gramophone woke Sakke',
    }), event: 'pecked:gramophone', after: 'snorer', recruits: 'sakke' },
  ],
};

export const SHINY_THINGS = stage(3, 2, {
  name: '3.2 Shiny Things',
  blurb: 'Esplanadi: a hoard for Salla, a wake-up for Sakke.',
  district: 'esplanadi',
  sky: 'noon',
  start: ESPA_START,
  intro: { title: 'Shiny Things', text: `Two more gulls on the roost. ${gangIntro}` },
  decor: [...roostDecor, { kind: 'table', x: CAFE.x, z: CAFE.z }],
  switches: [hornSwitch, { id: 'gramophone', x: GRAMOPHONE.x, z: GRAMOPHONE.z, label: 'gramophone', effect: 'dance', cooldown: 6 }],
  gang: { roost: ROOST_AT, candidates: ['salla', 'sakke'], spots: SPOTS, title: 'Havoc, with four!' },
  quests: [],
  extraQuests: [SHINY_QUEST, havocQuest('Havoc, with four', 'Peck the gang horn on the roost', ['picnic'])],
  extraTriggers: [gift('salla', { tag: 'shiny', count: 3 })],
  triggers: [],
  coopRequired: [COOP],
  reactions: [
    { on: 'honked:snorer', witness: { role: 'snorer', r: 8, emote: 'laugh' }, say: 'He sits bolt upright. Sakke sleeps on.' },
    { on: 'pecked:gramophone', say: 'A scratchy waltz: Sakke falls off his perch with a squawk.' },
  ],
  tourists: [],
  extraTourists: [
    { ...SHADES, heading: 1.2, holds: 'glasses', holdTag: 'shiny', role: 'shades', stationary: true, color: 0xf2a35e },
    { ...GARDENER, heading: 0.4, holds: 'scissors', holdTag: 'shiny', role: 'gardener', patrol: [GARDENER, at(-236, -76), at(-250, -70)], color: 0x6fae6a },
    { ...SNORER, heading: 0, role: 'snorer', stationary: true, color: 0x9ec9f0 },
    ...PARK,
  ],
  extraProps: [{ type: 'ring', x: CAFE.x + 0.6, y: tableTop('ring'), z: CAFE.z, tag: 'shiny' }],
  defense: false,
  parTime: 600,
});

// ---------------------------------------------------------------- 3.3 Revenge and Nests
const KEEPER_PATH = [at(-160, -64), at(-200, -64), at(-212, -66)];
const WAITER = at(-171, -50);

export const NEST_QUEST: QuestDef = {
  id: 'picnic',
  title: 'Wishes',
  teaser: 'Gunnar wants revenge. Nelli wants a nest.',
  timed: false,
  collect: {
    goal: 'Golden evening on the Esplanadi. Grumpy Gunnar was swept off a bench by the park keeper\'s broom this morning. Nesting Nelli needs soft things for a nest.',
    courses: [
      { name: 'Grumpy Gunnar', unlock: '' },
      { name: 'Nesting Nelli', unlock: 'opens when Gunnar has had his revenge', where: 'the café waiter with a tablecloth, and a bun on the table.' },
    ],
  },
  objectives: [
    { ...row('splat', 'The keeper, splatted', 'the park keeper', KEEPER_PATH[0], 'the park keeper on the path', 1, 'gunnarSplat', {
      victim: 'keeper',
      text: 'Splat the park keeper (F)',
      outcome: 'Splat the park keeper.',
      hint: 'He walks the middle path with his broom. From above, and lead the target a little: wind pushes it.',
      markers: [{ ...KEEPER_PATH[0], r: 5, label: 'Keeper' }],
      recap: 'You splatted the park keeper',
    }), event: 'poopNpc:keeper' },
    { ...row('slip', 'The keeper, on his back', 'the park keeper', KEEPER_PATH[1], 'the keeper\'s path', 1, 'gunnarSlip', {
      victim: 'keeper',
      text: 'Make the keeper slip on the path',
      outcome: 'Make the keeper slip.',
      hint: 'Splats make the pavement slippery. Lay a few on his path ahead of him and wait.',
      markers: [{ ...KEEPER_PATH[1], r: 6, label: 'Path' }],
      recap: 'and he went flat on his back',
    }), event: 'slipped:keeper', after: 'splat', recruits: 'gunnar' },
    { ...row('cloth', 'A tablecloth', 'the waiter', WAITER, 'the café waiter', 2, 'nelliCloth', {
      victim: 'waiter',
      text: 'Take the waiter\'s tablecloth',
      outcome: 'Take the waiter\'s tablecloth.',
      hint: 'He holds it folded over his arm. On the ground: hold E on it and mash E to win the tug.',
      markers: [{ ...WAITER, r: 3, label: 'Waiter' }],
      recap: 'You won the tablecloth',
    }), event: 'grab:nest', latch: true },
    { ...row('nelli', 'A nest', 'Nesting Nelli', ROOST_AT, 'Nelli on the roost', 2, 'nelliGift', {
      text: 'Bring Nelli the tablecloth and the café bun (drop them on the roost)',
      outcome: 'Bring Nelli a tablecloth and a bun.',
      hint: 'The bun sits on the café table. Both on the bandstand roof.',
      markers: [ROOST_MARK, { x: WAITER.x + 3, z: WAITER.z - 2, r: 2.5, label: 'Bun' }],
      recap: 'and Nelli built a nest',
    }), event: 'gift:nelli', after: 'cloth', recruits: 'nelli' },
  ],
};

export const REVENGE_AND_NESTS = stage(3, 3, {
  name: '3.3 Revenge and Nests',
  blurb: 'Esplanadi: settle Gunnar\'s score, build Nelli a nest.',
  district: 'esplanadi',
  sky: 'golden',
  start: ESPA_START,
  intro: { title: 'Revenge and Nests', text: `Gunnar wants revenge on the park keeper; Nelli wants a nest. ${gangIntro}` },
  decor: [...roostDecor, { kind: 'table', x: WAITER.x + 3, z: WAITER.z - 2 }],
  switches: [hornSwitch],
  gang: { roost: ROOST_AT, candidates: ['gunnar', 'nelli'], spots: SPOTS, title: 'Havoc, with six!' },
  quests: [],
  extraQuests: [NEST_QUEST, havocQuest('Havoc, with six', 'Peck the gang horn on the roost', ['picnic'])],
  extraTriggers: [gift('nelli', { tag: 'nest', count: 2 })],
  triggers: [],
  coopRequired: [COOP],
  reactions: [
    { on: 'poopNpc:keeper', mood: { role: 'keeper', mood: 'angry' }, witness: { role: 'keeper', r: 8, emote: 'laugh' }, say: 'Gunnar cackles on the roost.' },
    { on: 'slipped:keeper', witness: { role: 'keeper', r: 10, emote: 'laugh' }, say: 'Broom up, keeper down.' },
    { on: 'grab:nest', witness: { role: 'waiter', r: 6, emote: 'anger' } },
  ],
  tourists: [],
  extraTourists: [
    { ...KEEPER_PATH[0], heading: 1.6, role: 'keeper', name: 'Park keeper', patrol: KEEPER_PATH, hat: 'cap', hatColor: 0x2f6b4f, color: 0x2f6b4f },
    { ...WAITER, heading: 3.1, role: 'waiter', holds: 'tablecloth', holdTag: 'nest', stationary: true, color: 0xffffff },
    ...PARK,
  ],
  extraProps: [{ type: 'bun', x: WAITER.x + 3, y: tableTop('bun'), z: WAITER.z - 2, tag: 'nest' }],
  defense: false,
  parTime: 600,
});

// ---------------------------------------------------------------- 3.4 Shy and Fast
const PARK_GUARD = at(-229, -60);
/** Where Silja wants the guard led: away from the roost, out on the west lawns (west, so the poet's statue is not in the way). */
const AWAY = { minX: -266, maxX: -246, minZ: -78, maxZ: -52 };

export const RACE_QUEST: QuestDef = {
  id: 'picnic',
  title: 'Wishes',
  teaser: 'Silja wants the guard gone. Rauno wants a race.',
  timed: false,
  collect: {
    goal: 'Evening on the Esplanadi. Shy Silja will not land while the park guard stands under the roost. Racer Rauno only joins a gull who can beat him.',
    courses: [
      { name: 'Shy Silja', unlock: '' },
      { name: 'Racer Rauno', unlock: 'opens when Silja has landed', where: 'rings round the whole park.' },
    ],
  },
  objectives: [
    { ...row('wind', 'An angry guard', 'the park guard', PARK_GUARD, 'the park guard under the roost', 1, 'siljaWind', {
      victim: 'parkguard',
      text: 'Wind up the park guard (splat him)',
      outcome: 'Wind up the park guard.',
      hint: 'He stands by the bandstand. One splat (F) and he is furious.',
      markers: [{ ...PARK_GUARD, r: 4, label: 'Guard' }],
      recap: 'You wound up the park guard',
    }), event: 'poopNpc:parkguard' },
    { ...row('lead', 'A quiet roost', 'Shy Silja', at(-256, -65), 'the west lawns, away from the roost', 1, 'siljaLead', {
      text: 'Lead the furious guard away to the west lawns (hold T to taunt)',
      outcome: 'Lead the guard away from the roost.',
      hint: 'Angry people follow a taunting gull. Hold T, walk or hop west along the path, and keep him on your tail.',
      markers: [{ x: -256, z: -65, r: 9, label: 'West lawns' }],
      recap: 'and Silja dared to land',
    }), event: 'guardAway', after: 'wind', recruits: 'silja' },
    { ...row('warmup', 'A warm-up', 'Racer Rauno', at(DIP_AND_CLIMB.rings[0].x, DIP_AND_CLIMB.rings[0].z), 'rings at the west end', 2, 'raunoWarm', {
      text: 'Warm up: fly the dip and climb (any time)',
      outcome: 'Fly the warm-up.',
      hint: 'From the west end. Rauno watches your line.',
      markers: [ring0(DIP_AND_CLIMB, 'Warm-up')],
      recap: 'You warmed up',
    }), event: 'rings:dip' },
    { ...row('race', 'A race', 'Racer Rauno', at(RAUNO_LOOP.rings[0].x, RAUNO_LOOP.rings[0].z), 'Rauno\'s loop round the park', 2, 'raunoRace', {
      text: 'Beat Racer Rauno round the park',
      outcome: 'Beat Racer Rauno.',
      hint: 'He sets off when you pass the first ring. Glide the straights, flap only when you sink, cut the corners inside the rings.',
      markers: [ring0(RAUNO_LOOP, 'Race')],
      recap: 'and beat Rauno',
    }), event: 'ringsPar:raunoLoop', after: 'warmup', recruits: 'rauno' },
  ],
};

export const SHY_AND_FAST = stage(3, 4, {
  name: '3.4 Shy and Fast',
  blurb: 'Esplanadi: lead the guard away for Silja, beat Rauno round the park.',
  district: 'esplanadi',
  sky: 'golden',
  start: ESPA_START,
  intro: { title: 'Shy and Fast', text: `Silja is shy and Rauno is fast. ${gangIntro}` },
  decor: roostDecor,
  switches: [hornSwitch],
  rings: [DIP_AND_CLIMB, RAUNO_LOOP],
  gang: { roost: ROOST_AT, candidates: ['silja', 'rauno'], spots: SPOTS, title: 'Havoc, with eight!' },
  quests: [],
  extraQuests: [RACE_QUEST, havocQuest('Havoc, with eight', 'Peck the gang horn on the roost', ['picnic'])],
  extraTriggers: [{ id: 'guardAway', kind: 'npcsInZone', event: 'guardAway', role: 'parkguard', zone: { ...AWAY, minY: -1 }, count: 1 }],
  triggers: [],
  coopRequired: [COOP],
  reactions: [
    { on: 'poopNpc:parkguard', mood: { role: 'parkguard', mood: 'angry' }, witness: { role: 'parkguard', r: 8, emote: 'anger' }, say: 'He shakes his fist. Silja peeks out.' },
  ],
  tourists: [],
  extraTourists: [
    { ...PARK_GUARD, heading: 1.2, role: 'parkguard', name: 'Park guard', post: true, follows: true, hat: 'cap', hatColor: 0x2a3550, color: 0x2a3550 },
    ...PARK,
  ],
  defense: false,
  parTime: 600,
});

// ---------------------------------------------------------------- 3.5 Midsummer in Espa
const BUFFET = at(-200, -52);
const SPEAKER = at(-196, -76);

export const MIDSUMMER_QUEST: QuestDef = {
  id: 'picnic',
  title: 'Set the stage',
  teaser: 'Midsummer Eve: set up the park for the gang.',
  timed: false,
  collect: {
    goal: 'Midsummer Eve on the Esplanadi: music, a long buffet, a speech. The whole gang is on the roost. Set the stage, then call them all in.',
    courses: [
      { name: 'Get them moving', unlock: '' },
      { name: 'Set the table', unlock: 'opens when the park is moving', where: 'the long buffet north of the path, and the speaker on the south lawn.' },
    ],
  },
  objectives: [
    { ...row('dance', 'Dancing', 'the gramophone', GRAMOPHONE, 'the gramophone by the roost', 1, 'midDance', {
      text: 'Start the gramophone: get the park dancing',
      outcome: 'Get the park dancing.',
      hint: 'Peck the gramophone by the bandstand (E).',
      markers: [{ ...GRAMOPHONE, r: 3, label: 'Gramophone' }],
      recap: 'You got the park dancing',
    }), event: 'pecked:gramophone' },
    { ...row('spray', 'A soaking', 'the sprinklers', SPRAY.valve, 'the sprinkler valve on the east lawn', 1, 'midSpray', {
      text: 'Turn on the sprinklers (stand on the valve box)',
      outcome: 'Turn on the sprinklers.',
      hint: 'The valve box is at the east end of the north lawn. Land on it.',
      markers: [{ ...SPRAY.valve, label: 'Valve' }],
      recap: 'and turned on the sprinklers',
    }), event: 'sprinklersOn' },
    { ...row('buffet', 'The buffet', 'the long table', BUFFET, 'the Midsummer buffet', 2, 'midBuffet', {
      text: 'Yank the buffet\'s tablecloth (E at the table)',
      outcome: 'Yank the buffet\'s tablecloth.',
      hint: 'The long table north of the path. Land at its edge and yank (E): the buns fly.',
      markers: [{ ...BUFFET, r: 3, label: 'Buffet' }],
      recap: 'You yanked the buffet',
    }), event: 'pecked:buffet' },
    { ...row('speech', 'The speech', 'the Speaker', SPEAKER, 'the speaker on the south lawn', 2, 'midSpeech', {
      victim: 'speaker',
      text: 'Splat the Midsummer speaker mid-speech',
      outcome: 'Splat the speaker.',
      hint: 'He stands on the south lawn reading a very long speech. From above (F).',
      markers: [{ ...SPEAKER, r: 4, label: 'Speaker' }],
      recap: 'and splatted the speaker',
    }), event: 'poopNpc:speaker' },
  ],
};

export const MIDSUMMER = stage(3, 5, {
  name: '3.5 Midsummer in Espa',
  blurb: 'Esplanadi: set the stage, then the grand havoc with the whole gang.',
  district: 'esplanadi',
  sky: 'dusk',
  start: ESPA_START,
  intro: { title: 'Midsummer in Espa', text: 'The end of Act 3. The whole gang is on the roost (you need at least four). Set the stage for them, then peck the horn for the grand havoc.' },
  decor: roostDecor,
  sprinklers: SPRAY,
  switches: [
    hornSwitch,
    { id: 'gramophone', x: GRAMOPHONE.x, z: GRAMOPHONE.z, label: 'gramophone', effect: 'dance', cooldown: 6 },
    { id: 'buffet', x: BUFFET.x, z: BUFFET.z, label: 'buffet cloth', effect: 'yank', goods: { type: 'bun', tag: 'midBun', count: 6 }, cooldown: 99 },
  ],
  gang: { roost: ROOST_AT, candidates: [], spots: [...SPOTS, BUFFET, SPEAKER], minToCall: 4, title: 'THE GRAND HAVOC!' },
  quests: [],
  extraQuests: [MIDSUMMER_QUEST, havocQuest('The grand havoc', 'Peck the gang horn: the whole gang at once', ['picnic'])],
  triggers: [],
  coopRequired: [COOP],
  reactions: [
    { on: 'pecked:gramophone', say: 'A polka! The whole park dances.' },
    { on: 'sprinklersOn', say: 'Midsummer rain, right on cue.' },
    { on: 'pecked:buffet', witness: { x: BUFFET.x, z: BUFFET.z, r: 10, emote: 'alert' }, say: 'Buns everywhere!' },
    { on: 'poopNpc:speaker', witness: { role: 'speaker', r: 12, emote: 'laugh' }, say: '"...and so, in conclusion- URGH."' },
  ],
  tourists: [],
  extraTourists: [
    { ...SPEAKER, heading: 0, role: 'speaker', name: 'The Speaker', stationary: true, hat: 'top', color: 0x4a5a8a },
    { x: SPEAKER.x - 2, z: SPEAKER.z - 4, heading: 3.1, color: 0xf7a1c4 },
    { x: SPEAKER.x + 2, z: SPEAKER.z - 4, heading: 3.1, color: 0xb8e0c8 },
    { x: SPEAKER.x, z: SPEAKER.z - 5, heading: 3.1, color: 0xffd36e },
    { x: BUFFET.x - 2, z: BUFFET.z + 1.5, heading: 3.1, color: 0x9ec9f0 },
    { x: BUFFET.x + 2, z: BUFFET.z + 1.5, heading: 3.1, color: 0xc7b5e0 },
    ...PARK,
  ],
  strollers: 12,
  defense: false,
  parTime: 600,
  endingNote: 'Act 3 complete: the gang is yours. Eight gulls, one park, no survivors (everyone is fine, just sticky).',
});

export const ACT3: LevelDef[] = [THE_ROOST, SHINY_THINGS, REVENGE_AND_NESTS, SHY_AND_FAST, MIDSUMMER];
