import { describe, expect, it } from 'vitest';
import { bayer4, internalSize, posterise } from '../../src/render/pixelMath';
import { defaultOptions, sanitizeOptions } from '../../src/core/options';

describe('pixel look maths (M139)', () => {
  it('picks a whole-number scale and covers the whole screen', () => {
    expect(internalSize(1920, 1080, 540)).toEqual({ w: 960, h: 540, scale: 2 });
    expect(internalSize(3840, 2160, 540)).toEqual({ w: 960, h: 540, scale: 4 });
    const s = internalSize(1366, 768, 540); // a small screen: the exact ratio, so it is still pixelated
    expect(s.h).toBe(540);
    expect(s.scale).toBeCloseTo(768 / 540);
    expect(s.w * s.scale).toBeGreaterThanOrEqual(1366);
    expect(internalSize(1280, 720, 540).h).toBe(540);
    expect(internalSize(800, 600, 99999).scale).toBe(1);
    expect(internalSize(10, 10, 0).scale).toBeGreaterThanOrEqual(1);
  });
  it('the dither matrix is a full 4x4 ordering', () => {
    const v = new Set<number>();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) v.add(bayer4(x, y));
    expect(v.size).toBe(16);
    for (const t of v) {
      expect(t).toBeGreaterThan(0);
      expect(t).toBeLessThan(1);
    }
    expect(bayer4(5, 6)).toBe(bayer4(1, 2));
  });
  it('posterise snaps to the steps and dithers between them', () => {
    expect(posterise(0, 4)).toBe(0);
    expect(posterise(1, 4)).toBe(1);
    expect(posterise(0.4, 4)).toBeCloseTo(1 / 3);
    expect(posterise(0.5, 2)).toBe(1); // rounds up at the half
    // a high threshold with dither pushes a mid value up a step, a low one down
    expect(posterise(0.5, 4, 0.99, 1)).toBeGreaterThanOrEqual(posterise(0.5, 4, 0.01, 1));
    for (const v of [0, 0.13, 0.5, 0.99, 1]) expect(posterise(v, 8, 0.3, 0.5)).toBeLessThanOrEqual(1);
  });
});

describe('look option', () => {
  it('defaults to pastel at 540 lines, accepts pixel, rejects junk', () => {
    const d = defaultOptions();
    expect(d.look).toBe('pastel');
    expect(d.pixelHeight).toBe(540);
    expect(sanitizeOptions({ look: 'pixel' }).look).toBe('pixel');
    expect(sanitizeOptions({ look: 'neon' }).look).toBe('pastel');
    expect(sanitizeOptions({}).look).toBe('pastel'); // an old save without the field
    expect(sanitizeOptions({ pixelHeight: 5000 }).pixelHeight).toBe(720);
    expect(sanitizeOptions({ pixelHeight: 10 }).pixelHeight).toBe(180);
  });
});
