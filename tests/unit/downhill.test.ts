import { describe, expect, it } from 'vitest';
import cityJson from '../../data/generated/kauppatori.json';
import { LEVELS } from '../../src/data/levels';
import { DOWNHILL_QUEST, DOWNHILL_FINALE, BLANKET_AT, SELFIE_W, SLEEPER_E, DAD, KID_A, KID_B, VENDOR, CART_ZONE, SAND_ZONE } from '../../src/data/levels/downhill';
import { courseCount, courseRows } from '../../src/gameplay/collection';
import { pointInRings } from '../../src/world/collision';

const land = (x: number, z: number) => (cityJson as unknown as { land: { rings: number[][] }[] }).land.some((l) => pointInRings(l.rings, x, z));
const inBuilding = (x: number, z: number) => (cityJson as unknown as { buildings: { rings: number[][] }[] }).buildings.some((b) => pointInRings(b.rings, x, z));
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe('2.1 The Great Downhill', () => {
  const def = LEVELS.find((l) => l.id === 'a2s1')!;
  it('is stage 2.1, six rows in three courses of two, then the finale', () => {
    expect(def.name).toBe('2.1 The Great Downhill');
    expect(def.requires).toBe('a1s5');
    expect(DOWNHILL_QUEST.objectives.length).toBe(6);
    expect(courseCount(DOWNHILL_QUEST)).toBe(3);
    for (let c = 1; c <= 3; c++) expect(courseRows(DOWNHILL_QUEST, c).length).toBe(2);
    expect(DOWNHILL_FINALE.requires).toEqual(['picnic']);
    expect(DOWNHILL_FINALE.objectives.map((o) => o.event)).toEqual(['downhill:cheese', 'downhill:ball']);
  });
  it('every owner stands on open ground in the square, and the later courses are spread out', () => {
    for (const p of [VENDOR, SELFIE_W, SLEEPER_E, DAD, KID_A, KID_B]) {
      expect(land(p.x, p.z), `${p.x},${p.z} on land`).toBe(true);
      expect(inBuilding(p.x, p.z), `${p.x},${p.z} not in a building`).toBe(false);
    }
    for (const p of [SELFIE_W, SLEEPER_E, DAD, KID_A]) expect(dist(p, BLANKET_AT)).toBeGreaterThan(55);
  });
  it('the two targets are at the foot of different lanes', () => {
    expect(CART_ZONE.minX).toBeGreaterThan(SAND_ZONE.maxX);
  });
  it('the old Steps stage stays in the Playground', () => {
    const old = LEVELS.find((l) => l.id === 'steps-v1')!;
    expect(old.arc).toBeUndefined();
    expect(old.gate).toEqual({ arc: 2, stage: 1 });
  });
});
