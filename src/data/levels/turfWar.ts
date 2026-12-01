import { stage } from '../arcs';
import type { QuestDef } from '../quests';
import { row, at } from './rowKit';
import { SENATE_START } from './senate';
import { TURF_WAR, NEW_LOOK, EMPEROR } from './senate2';
import { CAPTAIN_GULL } from './mischief2';
import { TURF_WAR_STAGE } from './arc2';

/**
 * Act 2, stage 4, version two: Turf War (M134; plan: docs/design/turf-war.md). The "Factions" format on the ten-minute formula: two groups
 * (the Pigeon Gang on the statue, and the people of the square), and you play both. Win the pigeons with a bun, then betray them with
 * salmiakki, and make peace again at the end. Six rows in three courses of two:
 *   Allies       win the Pigeon Gang over with a bun                   (pigeonsFriends)
 *                the foreman's comfort flowers                         (wind him up, he follows your taunt to the florist; take them)
 *   Betrayal     scatter the pigeons with salmiakki                    (pigeonsScattered)
 *                splat a worker on his break                           (poopNpc:worker)
 *   Under cover  put on the captain's cap                              (pecked:cap, the post at the far east end)
 *                take a cone from a guard who cannot see you           (grab:capCone)
 * Finale "Peace": a bun, and the pigeons forgive you again.
 */
/** The cap puzzle of Kauppatori, moved to the east end of the square (a long way from the statue). */
export const CAP_SHIFT = { x: -110, z: -268 };
const shifted = <T extends { x: number; z: number }>(t: T): T => ({ ...t, x: t.x + CAP_SHIFT.x, z: t.z + CAP_SHIFT.z });

export const FOREMAN = at(-164, -310);
export const WORKERS = at(-162, -311.5);
export const CAP_POST = at(-6 + CAP_SHIFT.x, -22 + CAP_SHIFT.z);
export const GUARDS = at(2 + CAP_SHIFT.x, -18 + CAP_SHIFT.z);
export const STATUE = at(EMPEROR.x, EMPEROR.z);

export const TURF_QUEST: QuestDef = {
  id: 'picnic',
  title: 'The Territory',
  teaser: 'The Pigeon Gang owns the statue. Win them, betray them, and do six jobs for the square.',
  timed: false,
  collect: {
    goal: 'Evening on Senate Square. The Pigeon Gang owns the statue and has opinions. A bun makes friends; salmiakki does not. Do six jobs, on both sides.',
    courses: [
      { name: 'Allies', unlock: '' },
      { name: 'Betrayal', unlock: 'opens when the allies jobs are done', where: 'the statue again, and two workers having coffee by the steps.' },
      { name: 'Under cover', unlock: 'opens when the betrayals are done', where: 'a red cap on a post and three guards at the far east end of the square.' },
    ],
  },
  objectives: [
    { ...row('friends', 'The pigeons\' trust', 'the Pigeon Gang', STATUE, 'the pigeons on the statue', 1, 'pigeonFriends', {
      text: 'Win the Pigeon Gang over with a bun',
      outcome: 'Win the Pigeon Gang over with a bun.',
      nudge: 'They guard the statue. They like bread.',
      hint: 'Take a bun (the picnic bench, or the one lying by the statue) and put it down by the statue.',
      markers: [{ ...STATUE, r: 8, label: 'Pigeon Gang' }],
      recap: 'You won the Pigeon Gang over with a bun',
    }), event: 'pigeonsFriends' },
    { ...row('flowers', 'The foreman\'s flowers', 'the Foreman', FOREMAN, 'a foreman by the steps', 1, 'foremanFlowers', {
      victim: 'hardhat',
      text: 'Take the foreman\'s comfort flowers',
      outcome: 'Take the foreman\'s comfort flowers.',
      nudge: 'He is furious and he wants flowers. A furious man follows a taunt.',
      hint: 'Wind him up by taunting him (hold T) and he follows you to the florist\'s stand, where he buys a bouquet. Take it from him.',
      markers: [{ ...FOREMAN, r: 5, label: 'Foreman' }, { x: -168, z: -303, r: 4, label: 'Florist' }],
      recap: 'You wound him up, he bought flowers, and you took them',
    }), event: 'robbed:hardhat' },
    { ...row('scatter', 'The pigeons\' wrath', 'the Pigeon Gang', STATUE, 'the pigeons on the statue, again', 2, 'pigeonScatter', {
      text: 'Scatter the pigeons with salmiakki',
      outcome: 'Scatter the pigeons with salmiakki.',
      nudge: 'They forgive in a minute. Make it worth it.',
      hint: 'A piece of salmiakki lies near the statue. Put it down by the pigeons: they flee in disgust.',
      markers: [{ x: -150, z: -286, r: 3, label: 'Salmiakki' }, { ...STATUE, r: 8, label: 'Pigeon Gang' }],
      recap: 'You scattered them with salmiakki',
    }), event: 'pigeonsScattered' },
    { ...row('worker', 'A worker\'s coffee', 'the Workers', WORKERS, 'two workers on their break', 2, 'workerSplat', {
      victim: 'worker',
      text: 'Splat a worker on his break',
      outcome: 'Splat a worker on his break.',
      nudge: 'Two workers drink their coffee under the scaffolding. They never look up.',
      hint: 'From above (F). They are right next to the foreman, by the steps.',
      markers: [{ ...WORKERS, r: 5, label: 'Workers' }],
      recap: 'You splatted a worker',
    }), event: 'poopNpc:worker' },
    { ...row('cap', 'A red captain\'s cap', 'the Post', CAP_POST, 'a red cap on a post, far east', 3, 'captainCap', {
      text: 'Put on the captain\'s cap',
      outcome: 'Put on the captain\'s cap (peck it, E).',
      nudge: 'It sits on a post at the east end. It makes nobody see a gull.',
      hint: 'Peck the red cap on the post (E). For a while nobody can see you.',
      markers: [{ ...CAP_POST, r: 4, label: 'Cap' }],
      recap: 'You put on the captain\'s cap',
    }), event: 'pecked:cap' },
    { ...row('cone', 'A guard\'s cone', 'the Guards', GUARDS, 'three guards with ice creams', 3, 'capCone', {
      victim: 'guard',
      text: 'Take a cone from a guard who cannot see you',
      outcome: 'Take a cone from a guard.',
      nudge: 'Three guards. Not one of them can see a gull in a captain\'s cap.',
      hint: 'Wear the cap, walk right up and take a cone with E.',
      markers: [{ ...GUARDS, r: 8, label: 'Guards' }],
      recap: 'You took a cone from under their noses',
    }), event: 'grab:capCone' },
  ],
};

/** The finale: the pigeons forgive you, again. */
export const TURF_FINALE: QuestDef = {
  id: 'peace',
  title: 'Peace',
  teaser: 'The Pigeon Gang forgives. For a bun.',
  lockedText: 'Six jobs first.',
  timed: false,
  requires: ['picnic'],
  objectives: [
    { id: 'again', text: 'Win the pigeons back with a bun', outcome: 'Win the pigeons back with a bun.', kind: 'event', event: 'pigeonsFriends', hint: 'They forgive in a minute. Put a bun down by the statue.', markers: [{ ...STATUE, r: 8, label: 'Pigeon Gang' }] },
  ],
};

export const TURF_WAR_V2 = stage(2, 4, {
  name: '2.4 Turf War',
  blurb: 'Senate Square: win the pigeons, betray them, wear the cap, make peace.',
  district: 'senaatintori',
  sky: 'golden',
  start: SENATE_START,
  intro: { title: 'Turf War', text: 'Evening. The Pigeon Gang owns the statue and has opinions. A bun makes friends; salmiakki does not. A foreman wants flowers, and a red captain\'s cap at the far east end makes nobody see a gull. Do six jobs, on both sides. New: the pigeons, and the cap.' },
  pigeons: { x: EMPEROR.x, z: EMPEROR.z },
  quests: [],
  extraQuests: [TURF_QUEST, TURF_FINALE],
  triggers: [],
  extraTriggers: [],
  coopRequired: TURF_WAR_STAGE.coopRequired,
  reactions: [
    { on: 'pigeonsFriends', witness: { x: EMPEROR.x, z: EMPEROR.z, r: 14, emote: 'heart' }, say: 'The Pigeon Gang adopts you.' },
    { on: 'pigeonsScattered', witness: { x: EMPEROR.x, z: EMPEROR.z, r: 14, emote: 'laugh' }, say: 'Salmiakki! They flee in disgust.', sound: 'gasp' },
    { on: 'robbed:hardhat', say: 'His comfort flowers, gone too.', witness: { role: 'hardhat', r: 8, emote: 'anger' } },
    { on: 'poopNpc:worker', say: 'A worker with a very bad coffee.', witness: { role: 'worker', r: 8, emote: 'laugh' } },
    { on: 'pecked:cap', say: 'The guards salute a very small captain.', witness: { x: GUARDS.x, z: GUARDS.z, r: 12, emote: 'question' } },
    { on: 'grab:capCone', say: 'The guards look straight through it.', witness: { x: GUARDS.x, z: GUARDS.z, r: 12, emote: 'alert' } },
  ],
  tourists: [],
  extraTourists: [
    ...(TURF_WAR.extraTourists ?? []),
    ...(NEW_LOOK.extraTourists ?? []).slice(1),
    ...(CAPTAIN_GULL.extraTourists ?? []).map(shifted),
  ],
  stations: NEW_LOOK.stations,
  extraProps: [...(TURF_WAR.extraProps ?? []), ...(NEW_LOOK.extraProps ?? [])],
  switches: (CAPTAIN_GULL.switches ?? []).map(shifted),
  defense: false,
  parTime: 600,
  reward: 'disguise',
});
