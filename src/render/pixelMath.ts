/** Pure helpers for the pixel look (M139). The shader mirrors `bayer4` and `posterise`. */

/**
 * The internal render size for the pixel look: the canvas drawing buffer divided by a scale. From a scale of 1.5 up it is a
 * whole number, so every pixel of the picture is the same square of screen pixels. On a small screen (a ratio under 1.5, such
 * as a 720p window wanting 540 lines) rounding would mean no pixelation at all, so the exact ratio is used (uneven pixels,
 * but still chunky). `targetH` is the wanted number of lines.
 */
export function internalSize(bufW: number, bufH: number, targetH: number): { w: number; h: number; scale: number } {
  const ratio = bufH / Math.max(1, targetH);
  const scale = ratio >= 1.5 ? Math.round(ratio) : Math.max(1, ratio);
  return { w: Math.max(1, Math.ceil(bufW / scale)), h: Math.max(1, Math.ceil(bufH / scale)), scale };
}

/** 4x4 ordered-dither thresholds in [0, 1). */
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer4 = (x: number, y: number): number => (BAYER4[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)] + 0.5) / 16;

/** Snap a 0..1 channel to `levels` steps, nudged by a dither threshold (0..1) of strength `dither` (0 = none). */
export function posterise(v: number, levels: number, threshold = 0.5, dither = 0): number {
  const n = Math.max(2, levels) - 1;
  const d = (threshold - 0.5) * dither;
  return Math.min(1, Math.max(0, Math.floor(v * n + 0.5 + d) / n));
}
