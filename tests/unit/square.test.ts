import { describe, expect, it } from 'vitest';
import cityJson from '../../data/generated/kauppatori.json';
import { planSquare, SENATE_SQUARE, type DressCtx } from '../../src/world/dressingPlan';
import { pointInRings } from '../../src/world/collision';

const city = cityJson as unknown as { land: { rings: number[][] }[]; buildings: { rings: number[][] }[] };
const ctx: DressCtx = {
  parks: [], land: city.land, streets: [],
  isLand: (x, z) => city.land.some((l) => pointInRings(l.rings, x, z)),
  solid: (x, z) => city.buildings.some((b) => pointInRings(b.rings, x, z)),
  keepClear: [{ x: -156.5, z: -300, r: 12 }],
};

describe('Senate Square dressing (M131)', () => {
  const list = planSquare(SENATE_SQUARE, ctx);
  it('is deterministic', () => {
    expect(planSquare(SENATE_SQUARE, ctx)).toEqual(list);
  });
  it('fills the square with every kind of furniture', () => {
    const n = (t: string) => list.filter((p) => p.type === t).length;
    expect(list.length).toBeGreaterThan(30);
    for (const t of ['lamp', 'bench', 'planter', 'cafetable', 'bollard']) expect(n(t), t).toBeGreaterThan(2);
  });
  it('keeps everything on land, out of buildings, off the statue and off the tram line', () => {
    for (const p of list) {
      expect(ctx.isLand(p.x, p.z), `${p.type} ${p.x},${p.z} on land`).toBe(true);
      expect(ctx.solid(p.x, p.z), `${p.type} ${p.x},${p.z} not in a building`).toBe(false);
      expect(Math.hypot(p.x + 156.5, p.z + 300), 'off the statue').toBeGreaterThan(12);
      expect(Math.abs(p.z + 276), 'off the tram line').toBeGreaterThan(4.5);
    }
  });
  it('benches face the statue', () => {
    for (const b of list.filter((p) => p.type === 'bench')) {
      expect(Math.abs(Math.atan2(-156.5 - b.x, -300 - b.z) - b.rot)).toBeLessThan(1e-6);
    }
  });
});
