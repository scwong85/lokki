import type { LevelDef } from './types';
import { ESPA_START } from './espa1';
import { SLALOM } from './ringCourses';
import { ROOST_AT, ROOST_MARK, gift, havocQuest, hornSwitch, roostDecor } from './gangKit';

/** Playground: the Gang engine on its own (M146). Two candidates on the roost, two wishes, then the horn and the havoc. */
export const GANG_LAB: LevelDef = {
  id: 'gang-lab',
  name: 'Gang Lab',
  blurb: 'Grant two gulls their wishes, then call the gang and watch the havoc.',
  district: 'esplanadi',
  series: 'Labs',
  start: ESPA_START,
  decor: roostDecor,
  switches: [hornSwitch],
  rings: [SLALOM],
  gang: { roost: ROOST_AT, candidates: ['henri', 'sirkku'], spots: [{ x: -170, z: -60 }, { x: -195, z: -70 }, { x: -240, z: -60 }] },
  quests: [],
  extraQuests: [
    {
      id: 'wishes',
      title: 'Wishes',
      teaser: 'Two gulls on the roost want something.',
      timed: false,
      objectives: [
        { id: 'henri', text: 'Bring Hungry Henri two ice creams (put them on the roost)', kind: 'event', event: 'gift:henri', recruits: 'henri', hint: 'Tourists stroll the park with cones. Snatch one, fly it to the roost roof and drop it (E). Twice.', markers: [ROOST_MARK] },
        { id: 'sirkku', text: 'Fly Showoff Sirkku\'s slalom', kind: 'event', event: 'rings:slalom', recruits: 'sirkku', hint: 'The rings start at the east end of the park.', markers: [{ x: SLALOM.rings[0].x, z: SLALOM.rings[0].z, y: SLALOM.rings[0].y, r: 4, label: 'Slalom' }] },
      ],
    },
    havocQuest('Havoc!', 'Peck the gang horn on the roost', ['wishes']),
  ],
  triggers: [],
  extraTriggers: [gift('henri', { propType: 'icecream', count: 2 })],
  tourists: [],
  extraTourists: [
    { x: -165, z: -58, heading: 0.6, ice: true, color: 0xffc971 },
    { x: -185, z: -72, heading: 2.0, ice: true, color: 0x9ec9f0 },
    { x: -205, z: -58, heading: 1.0, ice: true, color: 0xf7a1c4 },
    { x: -245, z: -70, heading: -1.0, color: 0xb8e0c8 },
    { x: -238, z: -58, heading: 0.2, holds: 'glasses', color: 0xc7b5e0 },
  ],
  strollers: 8,
  defense: false,
  parTime: 300,
};
