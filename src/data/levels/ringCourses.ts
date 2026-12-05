import type { LevelDef } from './types';
import type { RingCourseDef } from '../../gameplay/rings';
import { ESPA_START } from './espa1';

/**
 * Ring courses over the Esplanadi park (M145). The park runs west from Havis Amanda along z = -65 with the boulevards' houses on both
 * sides, so the rings keep to the strip over the lawns and the trees (8 to 18 m up).
 */
/** Sirkku's show course: a gentle slalom west along the park. */
export const SLALOM: RingCourseDef = {
  id: 'slalom',
  mode: 'free',
  rings: [
    { x: -158, y: 10, z: -62 },
    { x: -176, y: 12, z: -70 },
    { x: -194, y: 11, z: -60 },
    { x: -212, y: 13, z: -70 },
    { x: -230, y: 12, z: -62 },
    { x: -248, y: 14, z: -66 },
  ],
};

/** A timed run that dips low over the lawn, then climbs. */
export const DIP_AND_CLIMB: RingCourseDef = {
  id: 'dip',
  mode: 'timed',
  par: 26,
  rings: [
    { x: -250, y: 14, z: -65 },
    { x: -232, y: 6, z: -66 },
    { x: -214, y: 5, z: -64 },
    { x: -196, y: 9, z: -66 },
    { x: -178, y: 15, z: -64 },
    { x: -160, y: 20, z: -65 },
  ],
};

/** Rauno's race: out west along the north side, back east along the south side. */
export const RAUNO_LOOP: RingCourseDef = {
  id: 'raunoLoop',
  mode: 'race',
  rival: 'Racer Rauno',
  par: 34,
  rings: [
    { x: -156, y: 12, z: -72 },
    { x: -184, y: 13, z: -74 },
    { x: -212, y: 14, z: -73 },
    { x: -238, y: 13, z: -68 },
    { x: -236, y: 12, z: -56 },
    { x: -208, y: 11, z: -56 },
    { x: -180, y: 12, z: -57 },
    { x: -154, y: 12, z: -58 },
  ],
};

/** Playground: the three kinds of ring course side by side. */
export const RING_LAB: LevelDef = {
  id: 'ring-lab',
  name: 'Ring Lab',
  blurb: 'Fly through the hoops: a slalom, a timed dip, and a race against Racer Rauno.',
  district: 'esplanadi',
  series: 'Labs',
  start: ESPA_START,
  rings: [SLALOM, DIP_AND_CLIMB, RAUNO_LOOP],
  quests: [],
  extraQuests: [
    {
      id: 'rings',
      title: 'Hoops',
      teaser: 'Three ring courses over the park.',
      timed: false,
      objectives: [
        { id: 'slalom', text: 'Fly the slalom (start at the east end)', kind: 'event', event: 'rings:slalom', hint: 'The glowing ring is next; the faint one after it shows the way. Miss one and it waits for you.', markers: [{ x: SLALOM.rings[0].x, z: SLALOM.rings[0].z, y: SLALOM.rings[0].y, r: 4, label: 'Slalom' }] },
        { id: 'dip', text: `Dip and climb under par (${DIP_AND_CLIMB.par} s, from the west end)`, kind: 'event', event: 'ringsPar:dip', hint: 'Dive into the low rings and use the speed to climb out.', markers: [{ x: DIP_AND_CLIMB.rings[0].x, z: DIP_AND_CLIMB.rings[0].z, y: DIP_AND_CLIMB.rings[0].y, r: 4, label: 'Dip' }] },
        { id: 'race', text: 'Beat Racer Rauno round the park', kind: 'event', event: 'ringsPar:raunoLoop', hint: 'He sets off when you pass the first ring. Glide, flap only when you sink.', markers: [{ x: RAUNO_LOOP.rings[0].x, z: RAUNO_LOOP.rings[0].z, y: RAUNO_LOOP.rings[0].y, r: 4, label: 'Race' }] },
      ],
    },
  ],
  triggers: [],
  tourists: [],
  defense: false,
  parTime: 300,
};
