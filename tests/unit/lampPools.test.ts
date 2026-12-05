import { describe, expect, it } from 'vitest';
import { lampGlowMesh } from '../../src/render/motion';
import { tuning } from '../../src/core/tuning';

describe('lamp glow (M142)', () => {
  it('builds the glow for every bulb and does not need a canvas', () => {
    expect(lampGlowMesh([])).toBeNull();
    const m = lampGlowMesh([{ x: 1, y: 4, z: 2 }, { x: 5, y: 4, z: 9 }]);
    expect(m?.count).toBe(2);
    // in the test environment there is no canvas, so no ground pools; with one, they are a child that follows the glow's visibility
    expect(m?.children.length).toBeLessThanOrEqual(1);
  });
  it('the new cozy and pool tunings are in range', () => {
    expect(tuning.cozy.shafts.value).toBeGreaterThan(0);
    expect(tuning.cozy.diveFocus.value).toBeGreaterThanOrEqual(1);
    expect(tuning.motion.poolSize.value).toBeGreaterThan(0);
  });
});
