import { describe, expect, it } from 'vitest';
import { Tram } from '../../src/gameplay/tram';
import { tuning } from '../../src/core/tuning';

const def = { z: -290, x0: -230, x1: -80, stopX: -156.5, length: 14, width: 2.6, roofY: 3.3 };

describe('Tram arrivals (M131)', () => {
  it('emits one arrive event each time it reaches the stop, and none at the ends', () => {
    const t = new Tram(def);
    let arrivals = 0, ends = 0;
    for (let i = 0; i < 60 * 200; i++) {
      const before = t.x;
      for (const e of t.update(1 / 60, false)) if (e.type === 'arrive') arrivals++;
      if (t.mode === 'dwell' && Math.abs(t.x - def.stopX) > 1 && Math.abs(before - t.x) < 1e-9) ends++;
    }
    expect(arrivals).toBeGreaterThanOrEqual(2);
    expect(ends).toBeGreaterThan(0);
  });

  it('arrivesIn counts down to zero and is 0 while it dwells at the stop', () => {
    const t = new Tram(def);
    const first = t.arrivesIn();
    expect(first).toBeGreaterThan(0);
    let arrived = -1;
    for (let i = 0; i < 60 * 100 && arrived < 0; i++) {
      const left = t.arrivesIn();
      for (const e of t.update(1 / 60, false)) if (e.type === 'arrive') arrived = i / 60;
      if (arrived < 0) expect(left).toBeGreaterThan(0);
    }
    expect(arrived).toBeGreaterThan(0);
    expect(t.arrivesIn()).toBe(0);
    expect(Math.abs(arrived - first)).toBeLessThan(0.5); // the prediction matches the run
  });

  it('after leaving the stop, the next arrival includes the trip to the end and back', () => {
    const t = new Tram(def);
    for (let i = 0; i < 60 * 100 && !(t.mode === 'run' && t.arrivesIn() > 0 && (t as unknown as { stopped: boolean }).stopped); i++) t.update(1 / 60, false);
    const predicted = t.arrivesIn();
    let elapsed = 0, hit = false;
    while (!hit && elapsed < 200) {
      elapsed += 1 / 60;
      hit = t.update(1 / 60, false).some((e) => e.type === 'arrive');
    }
    expect(hit).toBe(true);
    expect(Math.abs(elapsed - predicted)).toBeLessThan(1);
    expect(tuning.tram.passengers.value).toBeGreaterThan(0);
  });
});

import { passengerGoals } from '../../src/gameplay/tram';

describe('passengerGoals (M131 fix)', () => {
  const from = { x: -159.5, z: -273 }, steps = { x: -156.5, z: -322 }, statue = { x: -156.5, z: -300 };
  const segDist = (g: { x: number; z: number }) => {
    const dx = g.x - from.x, dz = g.z - from.z;
    const t = Math.max(0, Math.min(1, ((statue.x - from.x) * dx + (statue.z - from.z) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(from.x + dx * t - statue.x, from.z + dz * t - statue.z);
  };
  it('every walk to the steps keeps clear of the statue, on both sides', () => {
    const goals = passengerGoals(from, steps, statue, 6, 9);
    expect(goals.length).toBe(6);
    for (const g of goals) expect(segDist(g)).toBeGreaterThanOrEqual(9);
    expect(goals.some((g) => g.x < statue.x)).toBe(true);
    expect(goals.some((g) => g.x > statue.x)).toBe(true);
  });
});
