import { describe, expect, it } from 'vitest';
import cityJson from '../../data/generated/kauppatori.json';
import { LEVELS } from '../../src/data/levels';
import { KEY_QUEST, KEY_FINALE, FRONT, PODIUM, STUDENTS, LIBRARIAN, CROWD } from '../../src/data/levels/keyCity';
import { courseCount, courseRows } from '../../src/gameplay/collection';
import { pointInRings } from '../../src/world/collision';

const land = (x: number, z: number) => (cityJson as unknown as { land: { rings: number[][] }[] }).land.some((l) => pointInRings(l.rings, x, z));
const inBuilding = (x: number, z: number) => (cityJson as unknown as { buildings: { rings: number[][] }[] }).buildings.some((b) => pointInRings(b.rings, x, z));

describe('2.5 The Key to the City (version two)', () => {
  const def = LEVELS.find((l) => l.id === 'a2s5')!;
  it('is stage 2.5 after 2.4, with everything in play, six rows in three courses of two, then the Encore', () => {
    expect(def.name).toBe('2.5 The Key to the City');
    expect(def.requires).toBe('a2s4');
    expect(def.reward).toBe('pigeons');
    expect(def.tram && def.pigeons && def.bells && def.quiet && def.quietBreaks).toBeTruthy();
    expect(KEY_QUEST.objectives.length).toBe(6);
    expect(courseCount(KEY_QUEST)).toBe(3);
    for (let c = 1; c <= 3; c++) expect(courseRows(KEY_QUEST, c).length).toBe(2);
    expect(KEY_FINALE.requires).toEqual(['picnic']);
    expect(KEY_FINALE.objectives.map((o) => o.event)).toEqual(['grab:baton', 'conducted']);
  });
  it('the rows listen for events the game emits, and the key-nest trigger and the key are still there', () => {
    expect(KEY_QUEST.objectives.map((o) => o.event)).toEqual(['pose:any', 'snatch', 'hushed', 'mimicQuiet', 'grab:key', 'keyNest']);
    expect((def.extraTriggers ?? []).some((t) => 'event' in t && t.event === 'keyNest')).toBe(true);
    expect((def.extraProps ?? []).some((p) => p.tag === 'key')).toBe(true);
    const roles = new Set((def.extraTourists ?? []).map((t) => t.role));
    for (const r of ['mayor', 'selfie', 'student', 'librarian', 'conductor']) expect(roles.has(r), r).toBe(true);
  });
  it('the places of the rows are on open ground', () => {
    for (const p of [FRONT, PODIUM, STUDENTS, LIBRARIAN, CROWD]) {
      expect(land(p.x, p.z), `${p.x},${p.z} on land`).toBe(true);
      expect(inBuilding(p.x, p.z), `${p.x},${p.z} not in a building`).toBe(false);
    }
  });
  it('the old Key stays in the Playground', () => {
    const old = LEVELS.find((l) => l.id === 'key-v1')!;
    expect(old.arc).toBeUndefined();
    expect(old.gate).toEqual({ arc: 2, stage: 5 });
  });
});
