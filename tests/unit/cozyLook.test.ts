import { describe, expect, it } from 'vitest';
import { SKIES, blendSky } from '../../src/data/skies';
import { defaultOptions, sanitizeOptions } from '../../src/core/options';

describe('cozy look (M141)', () => {
  it('every sky has a colour grade', () => {
    for (const [id, sky] of Object.entries(SKIES)) {
      expect(sky.grade, id).toBeTruthy();
      expect(sky.grade.sat).toBeGreaterThan(0.8);
      expect(sky.grade.sat).toBeLessThan(1.4);
    }
  });
  it('a blended sky blends the grade', () => {
    const mid = blendSky(SKIES.noon, SKIES.night, 0.5);
    expect(mid.grade.sat).toBeCloseTo((SKIES.noon.grade.sat + SKIES.night.grade.sat) / 2);
    expect(blendSky(SKIES.noon, SKIES.night, 0).grade.high).toBe(SKIES.noon.grade.high);
  });
  it('the cozy option is off by default and survives a save', () => {
    expect(defaultOptions().cozy).toBe(false);
    expect(sanitizeOptions({ cozy: true }).cozy).toBe(true);
    expect(sanitizeOptions({}).cozy).toBe(false);
  });
});
