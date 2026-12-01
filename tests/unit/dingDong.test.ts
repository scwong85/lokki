import { describe, expect, it } from 'vitest';
import cityJson from '../../data/generated/kauppatori.json';
import { LEVELS } from '../../src/data/levels';
import { DING_DONG_QUEST, DING_DONG_FINALE, PICNIC_A, PICNIC_B, GRANNY_W, GRANNY_E, DRIVER, LUNCH, STOP } from '../../src/data/levels/dingDong';
import { courseCount, courseRows } from '../../src/gameplay/collection';
import { pointInRings } from '../../src/world/collision';
import { bellIn, waitLine } from '../../src/gameplay/waits';

const land = (x: number, z: number) => (cityJson as unknown as { land: { rings: number[][] }[] }).land.some((l) => pointInRings(l.rings, x, z));
const inBuilding = (x: number, z: number) => (cityJson as unknown as { buildings: { rings: number[][] }[] }).buildings.some((b) => pointInRings(b.rings, x, z));
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe('2.3 Ding Dong (version two)', () => {
  const def = LEVELS.find((l) => l.id === 'a2s3')!;
  it('is stage 2.3 after 2.2, with the bell and the tram, six rows in three courses of two, then Noon Strike', () => {
    expect(def.name).toBe('2.3 Ding Dong');
    expect(def.requires).toBe('a2s2');
    expect(def.bells).toBeTruthy();
    expect(def.tram).toBeTruthy();
    expect(def.reward).toBe('flock');
    expect(DING_DONG_QUEST.objectives.length).toBe(6);
    expect(courseCount(DING_DONG_QUEST)).toBe(3);
    for (let c = 1; c <= 3; c++) expect(courseRows(DING_DONG_QUEST, c).length).toBe(2);
    expect(DING_DONG_FINALE.requires).toEqual(['picnic']);
    expect(DING_DONG_FINALE.objectives.map((o) => o.event)).toEqual(['bell', 'bellPoop', 'bellSnatch']);
  });
  it('the rows listen for events the game actually emits, and the held items carry the matching tag', () => {
    expect(DING_DONG_QUEST.objectives.map((o) => o.event)).toEqual(['bellSnatch', 'tramBlocked', 'grab:grannyBun', 'grab:lunch', 'grab:bellCake', 'grab:grannyBun2']);
    const tags = new Set([...(def.extraTourists ?? []).map((t) => t.holdTag), ...(def.extraProps ?? []).map((p) => p.tag)]);
    for (const t of ['lunch', 'grannyBun', 'bellCake', 'grannyBun2']) expect(tags.has(t), t).toBe(true);
  });
  it('everyone stands on open ground, spread across the square, off the tram line', () => {
    for (const p of [PICNIC_A, PICNIC_B, GRANNY_W, GRANNY_E, DRIVER, LUNCH, STOP]) {
      expect(land(p.x, p.z), `${p.x},${p.z} on land`).toBe(true);
      expect(inBuilding(p.x, p.z), `${p.x},${p.z} not in a building`).toBe(false);
    }
    for (const p of [PICNIC_A, PICNIC_B, GRANNY_W, GRANNY_E]) expect(Math.abs(p.z + 276), 'off the tram line').toBeGreaterThan(4.5);
    expect(dist(PICNIC_A, PICNIC_B)).toBeGreaterThan(40);
    expect(dist(GRANNY_W, GRANNY_E)).toBeGreaterThan(60);
  });
  it('the old Ding Dong stays in the Playground', () => {
    const old = LEVELS.find((l) => l.id === 'ding-dong-v1')!;
    expect(old.arc).toBeUndefined();
    expect(old.gate).toEqual({ arc: 2, stage: 3 });
  });
});

describe('the bell on the waits line (M133)', () => {
  it('counts down to the next ring and wraps on the period', () => {
    expect(bellIn(0, 8, 28)).toBe(8);
    expect(bellIn(5, 8, 28)).toBe(3);
    expect(bellIn(8.5, 8, 28)).toBeCloseTo(27.5, 5);
  });
  it('shows first, before the ferry and tram, and says when it rings', () => {
    expect(waitLine({ bell: 12, tram: 30 })).toBe('🔔 Next bell in 0:12 · 🚋 Next tram in 0:30');
    expect(waitLine({ bell: 0 })).toBe('🔔 The bell is ringing');
  });
});
