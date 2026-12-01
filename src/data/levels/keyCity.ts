import { stage } from '../arcs';
import type { QuestDef } from '../quests';
import { row, at } from './rowKit';
import { EMPEROR } from './senate2';
import { LIBRARY, STAGE } from './senate3';
import { KEY_STAGE } from './arc2';

/**
 * Act 2, stage 5, version two: The Key to the City (M135; plan: docs/design/key-city.md). The "Ceremony" format on the ten-minute
 * formula: the mayor's ceremony in acts (arrival, speech, handover, encore), with everything of Acts 1 and 2 in play (the pigeons, the
 * bell, the tram, the cameras, the quiet library, the concert). Six rows in three courses of two, then an encore:
 *   Arrival    pose for the front page                          (pose:any, the photographer by the podium)
 *              three snacks from the revising students          (snatch x3, on foot: flying near the library makes a racket)
 *   Speech     get shushed by the librarian                     (hushed: flap near the library)
 *              ring every phone in the quiet bit                (mimicQuiet: caw (V) when the band goes silent)
 *   Handover   take the golden key from the podium              (grab:key: the bell makes the mayor look up)
 *              give it to the pigeons                           (keyNest: drop it at the foot of the statue)
 * Finale "Encore": take the conductor's baton and conduct the band round the stage.
 */
export const FRONT = at(-156.5, -312);
export const PODIUM = at(-156.5, -322);
export const STUDENTS = at(LIBRARY.x - 8.5, LIBRARY.z);
export const LIBRARIAN = at(LIBRARY.x - 11, LIBRARY.z + 8);
export const CROWD = at(-166, -303);

export const KEY_QUEST: QuestDef = {
  id: 'picnic',
  title: 'The Ceremony',
  teaser: 'The mayor hands over the key to the city at dusk. Six jobs, in three acts, and an encore.',
  timed: false,
  collect: {
    goal: 'Dusk on Senate Square. The mayor is about to hand the golden key to a celebrity. The pigeons, the bell, the cameras and the library are all in play. Make a scene, in three acts.',
    courses: [
      { name: 'Arrival', unlock: '' },
      { name: 'Speech', unlock: 'opens when the arrival jobs are done', where: 'the library, and the crowd in front of the stage.' },
      { name: 'Handover', unlock: 'opens when the speech jobs are done', where: 'the podium at the foot of the steps, and the statue.' },
    ],
  },
  objectives: [
    { ...row('front', 'The front page', 'the Front-page Photographer', FRONT, 'a photographer by the podium', 1, 'keyFront', {
      victim: 'selfie',
      text: 'Pose in the front-page photo',
      outcome: 'Pose in the front-page photo.',
      nudge: 'The paper wants the mayor. It will get the gull.',
      hint: 'The photographer counts 3, 2, 1 in front of the podium. Stand in front of her phone and press a pose key (1 to 4) just before the click.',
      markers: [{ ...FRONT, r: 4, label: 'Photographer' }],
      recap: 'You posed for the front page',
    }), event: 'pose:any' },
    { ...row('snacks', 'Three snacks', 'the Students', STUDENTS, 'revising students at the library', 1, 'keySnack', {
      victim: 'student',
      text: 'Take three snacks from the revising students',
      outcome: 'Take three snacks from the revising students.',
      nudge: 'The library is silent. The snacks are not guarded.',
      hint: 'Walk up on foot: flying or diving near the library makes a racket (and heat). Take three.',
      markers: [{ ...STUDENTS, r: 6, label: 'Library steps' }],
      recap: 'You took three snacks, quietly',
      count: 3,
    }), event: 'snatch' },
    { ...row('hushed', 'A shush', 'the Librarian', LIBRARIAN, 'a librarian at the library', 2, 'keyShush', {
      victim: 'librarian',
      text: 'Get shushed by the librarian',
      outcome: 'Get shushed by the librarian.',
      nudge: 'There is one rule in the library.',
      hint: 'Flap near the library: she shushes you.',
      markers: [{ ...LIBRARIAN, r: 5, label: 'Librarian' }],
      recap: 'You flapped in the library and got shushed',
    }), event: 'hushed' },
    { ...row('phones', 'Every phone', 'the Crowd', CROWD, 'the crowd in front of the stage', 2, 'keyPhones', {
      victim: 'conductor',
      text: 'In the quiet bit, caw so every phone rings',
      outcome: 'In the quiet bit, make every phone ring.',
      nudge: 'The band goes silent on a timer. So do the phones. Until someone calls.',
      hint: 'The band goes silent for 12 seconds every 40 seconds. Caw (V) then, near the crowd.',
      markers: [{ ...CROWD, r: 6, label: 'Crowd' }],
      recap: 'You cawed in the quiet bit and every phone rang',
    }), event: 'mimicQuiet' },
    { ...row('key', 'The golden key', 'the Mayor', PODIUM, 'the mayor at the podium', 3, 'key', {
      victim: 'mayor',
      text: 'Take the golden key from the podium',
      outcome: 'Take the golden prize from the podium.',
      nudge: 'The mayor never takes his eyes off it. Except for the bell.',
      hint: 'The bell rings every 30 seconds and everyone looks up at the tower for six seconds. The mayor guards the podium the rest of the time.',
      markers: [{ ...PODIUM, r: 3, label: 'Key' }],
      recap: 'You took the key while the mayor looked at the bell',
    }), event: 'grab:key' },
    { ...row('nest', 'A nest for the key', 'the Pigeon Gang', at(EMPEROR.x, EMPEROR.z), 'the pigeons on the statue', 3, 'keyNestRow', {
      victim: 'mayor',
      text: 'Give the key to the pigeons: drop it at the foot of the statue',
      outcome: 'Give the prize to the pigeons.',
      nudge: 'The pigeons will guard it better than a mayor.',
      hint: 'Carry the key to the foot of the Emperor\'s statue and put it down. The pigeons guard it.',
      markers: [{ x: EMPEROR.x, z: EMPEROR.z, r: 4, label: 'Nest' }],
      recap: 'You gave it to the pigeons',
    }), event: 'keyNest' },
  ],
};

/** The finale: the band follows the gull. */
export const KEY_FINALE: QuestDef = {
  id: 'encore',
  title: 'Encore',
  teaser: 'Take the conductor\'s baton and conduct the band.',
  lockedText: 'Six jobs first.',
  timed: false,
  chain: true,
  requires: ['picnic'],
  joke: { joke: 'A seagull takes the conductor\'s baton and the whole band follows it round the stage.', insight: 'The conductor stands at the front of the stage; the band follows whoever waves the baton.', reaction: 'The band follows the gull, the conductor follows the band, and the crowd cheers the wrong one.' },
  objectives: [
    { id: 'baton', text: 'Take the conductor\'s baton', kind: 'event', event: 'grab:baton', recap: 'You took the conductor\'s baton', hint: 'He stands at the front of the stage.', markers: [{ x: STAGE.x, z: STAGE.z, r: 5, label: 'Conductor' }] },
    { id: 'conduct', text: 'Carry the baton round the stage: conduct!', kind: 'event', event: 'conducted', after: 'baton', recap: 'and conducted the band', hint: 'Walk or fly the baton past the three corners of the stage.' },
  ],
};

export const KEY_V2 = stage(2, 5, {
  ...KEY_STAGE, // the tram, pigeons, bells, quiet library, stage and cast of the first version (stage() sets id, arc and the unlock again)
  name: '2.5 The Key to the City',
  blurb: 'Senate Square at dusk: three acts of a ceremony, and an encore.',
  intro: { title: 'The Key to the City', text: 'Dusk. The mayor is about to hand the golden key to a celebrity. The pigeons, the bell, the cameras and the library are all in play: pose for the front page, rob the library, ring every phone, take the key and give it to the pigeons. Then the band wants an encore.' },
  quests: [],
  extraQuests: [KEY_QUEST, KEY_FINALE],
  reactions: [
    { on: 'pose:any', witness: { x: -156.5, z: -314, r: 14, emote: 'laugh' }, say: 'Front page!' },
    { on: 'hushed', say: 'SHHH!', sound: 'whistle', witness: { x: LIBRARIAN.x, z: LIBRARIAN.z, r: 10, emote: 'anger' } },
    { on: 'mimicQuiet', witness: { x: CROWD.x, z: CROWD.z, r: 16, emote: 'alert' }, say: 'Every phone in the crowd rings!', sound: 'chime' },
    { on: 'grab:key', witness: { x: -156.5, z: -322, r: 14, emote: 'alert' }, say: 'The key! The mayor looks at the bell.', sound: 'gasp' },
    { on: 'keyNest', witness: { x: EMPEROR.x, z: EMPEROR.z, r: 14, emote: 'laugh' }, say: 'The pigeons guard the key.', sound: 'pop' },
    { on: 'grab:baton', witness: { x: -179, z: -301, r: 10, emote: 'point' } },
    { on: 'conducted', say: 'The band follows the gull. The conductor follows the band.', witness: { role: 'conductor', r: 10, emote: 'facepalm' } },
  ],
  extraTriggers: KEY_STAGE.extraTriggers,
  parTime: 720,
});
