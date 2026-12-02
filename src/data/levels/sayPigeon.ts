import { stage } from '../arcs';
import { restY } from '../props';
import type { QuestDef } from '../quests';
import type { NpcSpawn } from '../../gameplay/npc';
import type { PropSpawn } from '../../gameplay/props';
import { row, at } from './rowKit';
import { SENATE_START } from './senate';
import { EMPEROR } from './senate2';
import { SAY_PIGEON_STAGE } from './arc2';

/**
 * Act 2, stage 2, version two: Say Pigeon! (M132; plan: docs/design/say-pigeon.md). The "Album" format on the ten-minute formula: six
 * photographers stand round Senate Square, each with a photo to ruin her own way, in three courses of two. A photographer counts 3, 2, 1
 * on her own rhythm and the shot is taken at the 1; the album row is done when the click catches a gull in the frame with the right trick:
 *   pose   strike a pose (keys 1 to 4) in the frame          the class photo, the busker's fan
 *   bomb   just be in the frame                               the couple at the statue, the bride
 *   carry  be in the frame holding something                  the tour guide (a bun lies by her), the graduate (take his cap)
 * Finale: the Grand Group Photo at the foot of the steps, pose in it. Each photographer is named; the click emits `photo:<name>` (and
 * `:pose` / `:carry`), see main.ts.
 */
/** A photographer who stands at (x, z) and faces `look`. Heading: forward is (-sin h, -cos h). */
const facing = (p: { x: number; z: number }, look: { x: number; z: number }) => Math.atan2(-(look.x - p.x), -(look.z - p.z));
/** Where to stand for the photo: 3.5 m in front of her phone, on the line to the statue she faces (the frame is a cone that way, 7 m deep). */
export const spot = (p: { x: number; z: number }, label = 'Stand here') => {
  const h = facing(p, EMPEROR);
  return { x: p.x - Math.sin(h) * 3.5, z: p.z - Math.cos(h) * 3.5, r: 3, label };
};
const PHOTOG = { role: 'selfie', stationary: true } as const;

export const CLASS_P = at(-180, -310);
export const COUPLE_P = at(-136, -314);
export const TOUR_P = at(-206, -292);
export const BUSKER_P = at(-110, -296);
export const BRIDE_P = at(-190, -262);
export const GRAD_P = at(-124, -262);
export const GRAND_P = at(-156.5, -315);
export const BUNS = at(-203, -296);
export const CAP_GRAD = at(-118, -266);

export const SAY_PIGEON_QUEST: QuestDef = {
  id: 'picnic',
  title: 'The Album',
  teaser: 'Ruin six photos round Senate Square, each in its own way.',
  timed: false,
  collect: {
    goal: 'Spring on Senate Square: everyone wants a picture. Ruin six photos, one for each photographer. Stand in front of her phone at the click.',
    courses: [
      { name: 'Warm-up', unlock: '' },
      { name: 'On location', unlock: 'opens when the warm-up photos are ruined', where: 'a tour guide far to the west, and a busker\'s fan far to the east.' },
      { name: 'Gala', unlock: 'opens when the location shots are ruined', where: 'a bride to the south-west, and a graduate far to the south-east.' },
    ],
  },
  objectives: [
    { ...row('class', 'A class photo', 'the Class Photographer', CLASS_P, 'a class on the grass', 1, 'photoClass', {
      victim: 'selfie',
      text: 'Ruin the class photo with a pose',
      outcome: 'Ruin the class photo with a pose.',
      nudge: 'She counts 3, 2, 1 over her head. Be in front of her phone at the 1.',
      hint: 'Stand right in front of her phone, close, and press a pose key (1 wave, 2 laugh, 3 point, 4 facepalm) just before the click.',
      markers: [{ ...CLASS_P, r: 5, label: 'Class photographer' }, spot(CLASS_P)],
      recap: 'You waved in the class photo',
    }), event: 'photo:class:pose' },
    { ...row('couple', 'A couple\'s selfie', 'the Couple', COUPLE_P, 'a couple by the statue', 1, 'photoCouple', {
      victim: 'selfie',
      text: 'Photobomb the couple\'s selfie',
      outcome: 'Photobomb the couple\'s selfie.',
      nudge: 'The statue is behind them. They only look at the phone.',
      hint: 'Be in front of her phone when she clicks (low and close): any gull in the frame ruins it.',
      markers: [{ ...COUPLE_P, r: 5, label: 'The couple' }, spot(COUPLE_P)],
      recap: 'You flew into the couple\'s selfie',
    }), event: 'photo:couple' },
    { ...row('tour', 'A tour group', 'the Tour Guide', TOUR_P, 'a tour group far west', 2, 'photoTour', {
      victim: 'selfie',
      text: 'Ruin the tour group\'s photo with a bun in your beak',
      outcome: 'Ruin the tour group\'s photo with a bun in your beak.',
      nudge: 'A gull in the photo is a story. A gull with a bun is the cover.',
      hint: 'Two buns lie on a bench near her. Take one (dive on it or pick it up with E), then be in front of her phone at the click, still carrying it.',
      markers: [{ ...BUNS, r: 3, label: 'Buns' }, { ...TOUR_P, r: 5, label: 'Tour guide' }, spot(TOUR_P)],
      recap: 'You posed with a bun in the tour photo',
    }), event: 'photo:tour:carry' },
    { ...row('busker', 'A fan photo', 'the Busker\'s Fan', BUSKER_P, 'a fan far east', 2, 'photoBusker', {
      victim: 'selfie',
      text: 'Pose in the busker fan\'s photo',
      outcome: 'Pose in the busker fan\'s photo.',
      nudge: 'She wants a photo with the busker. Give her one with you.',
      hint: 'She faces west, towards the statue. Stand in the ring in front of her phone and press a pose key (1 to 4) just before the click. Try a different pose from the class photo.',
      markers: [{ ...BUSKER_P, r: 5, label: 'The fan' }, spot(BUSKER_P)],
      recap: 'You struck a pose in the fan\'s photo',
    }), event: 'photo:busker:pose' },
    { ...row('bride', 'A wedding photo', 'the Bride\'s Photographer', BRIDE_P, 'a bride to the south-west', 3, 'photoBride', {
      victim: 'selfie',
      text: 'Photobomb the bride\'s photo',
      outcome: 'Photobomb the bride\'s photo.',
      nudge: 'There is one wedding album. This is the page that will be framed.',
      hint: 'Be in front of her phone when she clicks. Any gull in the frame will do.',
      markers: [{ ...BRIDE_P, r: 5, label: 'The wedding photographer' }, spot(BRIDE_P)],
      recap: 'You flew through the wedding photo',
    }), event: 'photo:bride' },
    { ...row('grad', 'A graduation photo', 'the Graduate', GRAD_P, 'a graduate far south-east', 3, 'photoGrad', {
      victim: 'selfie',
      text: 'Ruin the graduation photo with his cap in your beak',
      outcome: 'Ruin the graduation photo with his cap in your beak.',
      nudge: 'His white cap is in his hand, not on his head.',
      hint: 'Take the graduate\'s cap (dive at it), then be in front of the photographer\'s phone at the click with the cap in your beak. He will chase you.',
      markers: [{ ...CAP_GRAD, r: 4, label: 'The graduate' }, { ...GRAD_P, r: 5, label: 'Photographer' }, spot(GRAD_P)],
      recap: 'You took his cap and flew through his photo',
    }), event: 'photo:grad:carry' },
  ],
};

/** The finale: the Grand Group Photo, with everyone. */
export const SAY_PIGEON_FINALE: QuestDef = {
  id: 'grand',
  title: 'The Grand Group Photo',
  teaser: 'The photographer at the foot of the steps wants everyone in one picture.',
  lockedText: 'Six photos first.',
  timed: false,
  requires: ['picnic'],
  objectives: [
    { id: 'grandPose', text: 'Pose in the Grand Group Photo', outcome: 'Pose in the Grand Group Photo.', kind: 'event', event: 'photo:grand:pose', hint: 'The big photographer at the foot of the steps counts 3, 2, 1 like the others. Stand in front of her phone and press a pose key before the click.', markers: [{ ...GRAND_P, r: 5, label: 'Grand photographer' }] },
  ],
};

const person = (sp: NpcSpawn): NpcSpawn => sp;
const cast: NpcSpawn[] = [
  person({ ...CLASS_P, heading: facing(CLASS_P, EMPEROR), name: 'Class', color: 0xff8fa3, ...PHOTOG }),
  person({ x: CLASS_P.x + 2.6, z: CLASS_P.z + 4, heading: 0, role: 'student', stationary: true, color: 0x2f3a55 }),
  person({ x: CLASS_P.x - 2.4, z: CLASS_P.z + 4.4, heading: 0, role: 'student', stationary: true, color: 0x2f3a55 }),
  person({ ...COUPLE_P, heading: facing(COUPLE_P, EMPEROR), name: 'Couple', color: 0x9ec9f0, ...PHOTOG }),
  person({ ...TOUR_P, heading: facing(TOUR_P, EMPEROR), name: 'Tour', color: 0xc7b5e0, ...PHOTOG }),
  person({ x: TOUR_P.x - 2.5, z: TOUR_P.z + 3.5, heading: 0.4, role: 'tour', stationary: true, color: 0xf2a35e }),
  person({ ...BUSKER_P, heading: facing(BUSKER_P, EMPEROR), name: 'Busker', color: 0xffd36e, ...PHOTOG }),
  person({ x: BUSKER_P.x + 3, z: BUSKER_P.z + 3, heading: 2.6, role: 'bystander', stationary: true, color: 0x7fd1ae }),
  person({ ...BRIDE_P, heading: facing(BRIDE_P, EMPEROR), name: 'Bride', color: 0xb8e0c8, ...PHOTOG }),
  person({ x: BRIDE_P.x + 2.4, z: BRIDE_P.z + 4.5, heading: 0, role: 'bride', stationary: true, color: 0xffffff }),
  person({ ...GRAD_P, heading: facing(GRAD_P, EMPEROR), name: 'Grad', color: 0xf7a1c4, ...PHOTOG }),
  person({ ...CAP_GRAD, heading: 0.2, holds: 'cap', holdTag: 'gradCap', hat: 'cap', hatColor: 0xffffff, role: 'graduate', relentless: true, color: 0x2f3a55 }),
  person({ ...GRAND_P, heading: facing(GRAND_P, EMPEROR), name: 'Grand', color: 0xffa8c4, ...PHOTOG }),
];

const things: PropSpawn[] = [
  { type: 'bun', x: BUNS.x, y: restY('bun'), z: BUNS.z, tag: 'photoBun' },
  { type: 'bun', x: BUNS.x + 1.2, y: restY('bun'), z: BUNS.z + 0.4, tag: 'photoBun' },
];

export const SAY_PIGEON_V2 = stage(2, 2, {
  name: '2.2 Say Pigeon!',
  blurb: 'Senate Square: ruin six photos, each its own way, then the Grand Group Photo.',
  district: 'senaatintori',
  sky: 'morning',
  start: SENATE_START,
  intro: { title: 'Say Pigeon!', text: 'Spring on Senate Square: everyone wants a photo. Six photographers count 3, 2, 1: be in front of her phone at the click, with a pose, with a bun or just in the frame. New: pose (keys 1 to 4).' },
  quests: [],
  extraQuests: [SAY_PIGEON_QUEST, SAY_PIGEON_FINALE],
  triggers: [],
  extraTriggers: [],
  coopRequired: SAY_PIGEON_STAGE.coopRequired,
  reactions: [
    { on: 'photo:class:pose', say: 'The class photo: twenty students and one gull waving.', witness: { role: 'student', r: 12, emote: 'laugh' } },
    { on: 'photo:couple', say: 'The couple\'s selfie: a seagull wearing a statue.', witness: { x: COUPLE_P.x, z: COUPLE_P.z, r: 12, emote: 'laugh' } },
    { on: 'photo:tour:carry', say: 'The tour group: "Is that a gull with OUR bun?"', witness: { role: 'tour', r: 10, emote: 'point' } },
    { on: 'photo:busker:pose', say: 'The busker\'s fan: "Perfect!" (she means the gull)', witness: { x: BUSKER_P.x, z: BUSKER_P.z, r: 12, emote: 'laugh' } },
    { on: 'photo:bride', say: 'The wedding album: the groom, the bride, and a seagull.', witness: { role: 'bride', r: 10, emote: 'facepalm' } },
    { on: 'photo:grad:carry', say: 'The graduate: "My cap! In the photo!"', sound: 'yelp', witness: { role: 'graduate', r: 14, emote: 'point' } },
    { on: 'photo:grand:pose', say: 'The Grand Group Photo: everyone, and the gull in the middle.', witness: { x: GRAND_P.x, z: GRAND_P.z, r: 20, emote: 'laugh' } },
  ],
  tourists: [],
  extraTourists: cast,
  extraProps: things,
  defense: false,
  parTime: 600,
});
