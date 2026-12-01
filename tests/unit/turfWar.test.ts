import { describe, expect, it } from 'vitest';
import cityJson from '../../data/generated/kauppatori.json';
import { LEVELS } from '../../src/data/levels';
import { TURF_QUEST, TURF_FINALE, FOREMAN, WORKERS, CAP_POST, GUARDS, STATUE } from '../../src/data/levels/turfWar';
import { courseCount, courseRows } from '../../src/gameplay/collection';
import { pointInRings } from '../../src/world/collision';

const land = (x: number, z: number) => (cityJson as unknown as { land: { rings: number[][] }[] }).land.some((l) => pointInRings(l.rings, x, z));
const inBuilding = (x: number, z: number) => (cityJson as unknown as { buildings: { rings: number[][] }[] }).buildings.some((b) => pointInRings(b.rings, x, z));
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe('2.4 Turf War (version two)', () => {
  const def = LEVELS.find((l) => l.id === 'a2s4')!;
  it('is stage 2.4 after 2.3, six rows in three courses of two, then Peace', () => {
    expect(def.name).toBe('2.4 Turf War');
    expect(def.requires).toBe('a2s3');
    expect(def.pigeons).toBeTruthy();
    expect(def.reward).toBe('disguise');
    expect(TURF_QUEST.objectives.length).toBe(6);
    expect(courseCount(TURF_QUEST)).toBe(3);
    for (let c = 1; c <= 3; c++) expect(courseRows(TURF_QUEST, c).length).toBe(2);
    expect(TURF_FINALE.requires).toEqual(['picnic']);
    expect(TURF_QUEST.objectives.map((o) => o.event)).toEqual(['pigeonsFriends', 'robbed:hardhat', 'pigeonsScattered', 'poopNpc:worker', 'pecked:cap', 'grab:capCone']);
  });
  it('the cast, the cap post and the guards stand on open ground, the cap puzzle far from the statue', () => {
    for (const p of [FOREMAN, WORKERS, CAP_POST, GUARDS, STATUE, ...(def.extraTourists ?? []), ...(def.switches ?? [])]) {
      expect(land(p.x, p.z), `${p.x},${p.z} on land`).toBe(true);
      expect(inBuilding(p.x, p.z), `${p.x},${p.z} not in a building`).toBe(false);
    }
    expect(dist(CAP_POST, STATUE)).toBeGreaterThan(40);
    expect(def.switches![0].x).toBeCloseTo(CAP_POST.x, 5);
    const roles = new Set((def.extraTourists ?? []).map((t) => t.role));
    for (const r of ['hardhat', 'worker', 'florist', 'guard']) expect(roles.has(r), r).toBe(true);
  });
  it('the old Turf War stays in the Playground', () => {
    const old = LEVELS.find((l) => l.id === 'turf-war-v1')!;
    expect(old.arc).toBeUndefined();
    expect(old.gate).toEqual({ arc: 2, stage: 4 });
  });
});
