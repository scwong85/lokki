import type { QuestDef } from '../quests';
import type { TriggerDef } from '../../gameplay/triggers';
import type { PropType } from '../props';
import type { LevelDef } from './types';
import { ROOST } from '../../render/decor';

/**
 * Pieces every Gang stage shares (Act 3, M146): the roost bandstand in the Esplanadi park, the zone on its roof where gifts count, the
 * gang horn that calls the havoc, and the havoc to-do. The park runs west from Havis Amanda along z = -65.
 */
export const ROOST_AT = { x: -222, z: -66 };
/** The gang horn on the roost roof: peck it (E) to call the havoc. Same id the game listens for. */
export const GANG_HORN = 'gangHorn';
/** What lies loose on the roost roof counts as brought to the gang. */
export const ROOST_ZONE = { minX: ROOST_AT.x - 3.4, maxX: ROOST_AT.x + 3.4, minZ: ROOST_AT.z - 3.4, maxZ: ROOST_AT.z + 3.4, minY: ROOST.h - 0.5 };
export const ROOST_MARK = { x: ROOST_AT.x, z: ROOST_AT.z, y: ROOST.h, r: 3.5, label: 'The Roost' };

export const roostDecor: NonNullable<LevelDef['decor']> = [{ kind: 'roost', x: ROOST_AT.x, z: ROOST_AT.z }];

export const hornSwitch: NonNullable<LevelDef['switches']>[number] = { id: GANG_HORN, x: ROOST_AT.x + 2.2, z: ROOST_AT.z + 1.2, y: ROOST.h + 0.2, label: 'gang horn', effect: 'summon', free: true, cooldown: 3 };

/** Things of a type (or a quest tag) put down on the roost roof: `gift:<id>` fires when `count` lie there. */
export const gift = (id: string, o: { propType?: PropType; tag?: string; count?: number }): TriggerDef => ({ id: `gift:${id}`, kind: 'propInZone', event: `gift:${id}`, propType: o.propType, tag: o.tag, count: o.count, zone: ROOST_ZONE });

/** The havoc to-do that ends a Gang stage: peck the horn on the roost once the wishes are granted. */
export const havocQuest = (title: string, text: string, needs: string[]): QuestDef => ({
  id: 'havoc',
  title,
  teaser: 'Call the gang.',
  lockedText: 'Grant the wishes first.',
  timed: false,
  requires: needs,
  objectives: [
    {
      id: 'horn',
      text,
      outcome: text,
      kind: 'event',
      event: 'havocDone',
      hint: 'The brass horn stands on the roost roof: land there and peck it (E). Then sit back and watch.',
      markers: [{ x: hornSwitch.x, z: hornSwitch.z, y: ROOST.h, r: 1.6, label: 'Gang horn' }],
      showMarker: true,
      recap: 'and called the gang',
    },
  ],
});
