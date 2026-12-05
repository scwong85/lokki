import { describe, expect, it } from 'vitest';
import { RingRun, ringPassed, ringQuestEvents, rivalAt, autoYaw } from '../../src/gameplay/rings';

const ring = { x: 0, y: 10, z: 0, yaw: 0 }; // faces -z: you fly through it along z

describe('ring pass test', () => {
  it('counts a crossing inside the radius, either way', () => {
    expect(ringPassed({ x: 0, y: 10, z: 1 }, { x: 0, y: 10, z: -1 }, ring, 5)).toBe(true);
    expect(ringPassed({ x: 2, y: 12, z: -1 }, { x: 2, y: 12, z: 1 }, ring, 5)).toBe(true);
  });
  it('misses outside the radius and without a crossing', () => {
    expect(ringPassed({ x: 6, y: 10, z: 1 }, { x: 6, y: 10, z: -1 }, ring, 5)).toBe(false);
    expect(ringPassed({ x: 0, y: 10, z: 3 }, { x: 0, y: 10, z: 1 }, ring, 5)).toBe(false);
    expect(ringPassed({ x: -3, y: 10, z: 0.5 }, { x: 3, y: 10, z: 0.5 }, ring, 5)).toBe(false); // sideways along the plane
  });
  it('uses the ring\'s own radius when it has one', () => {
    expect(ringPassed({ x: 0, y: 10, z: 1 }, { x: 4, y: 10, z: -1 }, { ...ring, r: 1 }, 7)).toBe(false);
  });
  it('turns rings to face the next one', () => {
    const r = autoYaw([{ x: 0, y: 5, z: 0 }, { x: 10, y: 5, z: 0 }]);
    // facing +x: heading convention 0 faces -z, so +x is -pi/2
    expect(r[0].yaw).toBeCloseTo(-Math.PI / 2);
    expect(r[1].yaw).toBeCloseTo(-Math.PI / 2);
  });
});

describe('a run round the course', () => {
  const def = { id: 'c', mode: 'timed' as const, par: 5, rings: [{ x: 0, y: 5, z: 0, yaw: 0 }, { x: 0, y: 5, z: -20, yaw: 0 }] };
  it('takes rings in order, then finishes with the time', () => {
    const run = new RingRun(def);
    // ring 2 first does nothing
    expect(run.step({ x: 0, y: 5, z: -19 }, { x: 0, y: 5, z: -21 }, 0.1, 6)).toEqual([]);
    expect(run.step({ x: 0, y: 5, z: 1 }, { x: 0, y: 5, z: -1 }, 0.1, 6)[0]).toMatchObject({ type: 'ring', index: 0 });
    for (let i = 0; i < 30; i++) run.step({ x: 0, y: 5, z: -5 }, { x: 0, y: 5, z: -5 }, 0.1, 6);
    const out = run.step({ x: 0, y: 5, z: -19 }, { x: 0, y: 5, z: -21 }, 0.1, 6);
    expect(out[1]).toMatchObject({ type: 'done', beatPar: true });
    expect(ringQuestEvents(out[1])).toEqual(['rings:c', 'ringsPar:c']);
    expect(run.finished).toBe(true);
  });
  it('over par still finishes, without the par event', () => {
    const run = new RingRun(def);
    run.step({ x: 0, y: 5, z: 1 }, { x: 0, y: 5, z: -1 }, 0.1, 6);
    for (let i = 0; i < 80; i++) run.step({ x: 0, y: 5, z: -5 }, { x: 0, y: 5, z: -5 }, 0.1, 6);
    const done = run.step({ x: 0, y: 5, z: -19 }, { x: 0, y: 5, z: -21 }, 0.1, 6)[1];
    expect(ringQuestEvents(done)).toEqual(['rings:c']);
  });
  it('the rival flies the course at the par pace', () => {
    const rings = [{ x: 0, y: 0, z: 0 }, { x: 10, y: 0, z: 0 }, { x: 10, y: 0, z: 10 }];
    expect(rivalAt(rings, 0, 10).x).toBeCloseTo(0);
    expect(rivalAt(rings, 5, 10)).toMatchObject({ x: 10, z: 0 });
    expect(rivalAt(rings, 99, 10)).toMatchObject({ x: 10, z: 10 });
  });
});
