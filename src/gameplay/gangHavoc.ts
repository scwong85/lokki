import type { GangMove } from '../data/gulls';
import { gangGull } from '../data/gulls';

/**
 * The gang's havoc finale (M146, docs/design/recruit-gang.md section 3.1 step 4): a scripted run over a live park. Every recruit takes off
 * from the roost, flies to its own target and does its signature move there, one after another, and at the end the whole gang swoops
 * together. Pure: the plan, where each gull is at a time, which one the camera watches, and which moves are due. The game turns the moves
 * into real effects (people flee, things drop, splats), so reactions and scoring fire as usual.
 */
export interface V3 {
  x: number;
  y: number;
  z: number;
}

export interface HavocBeat {
  gull: string;
  move: GangMove;
  /** Seconds after the start when the move hits the target. */
  at: number;
  target: { x: number; z: number };
}

/** Time a gull takes to fly from its circle to its target. */
export const APPROACH = 3;
/** The whole gang's last swoop, this long before the end. */
export const FINALE_LEAD = 4;

/** One beat per recruit, spread over the run; the targets go round the spots in order (each a little apart). */
export function havocPlan(gulls: readonly string[], spots: readonly { x: number; z: number }[], seconds: number): HavocBeat[] {
  const n = gulls.length;
  if (!n || !spots.length) return [];
  const first = APPROACH + 0.5;
  const last = Math.max(first, seconds - FINALE_LEAD - 3);
  return gulls.map((id, i) => {
    const s = spots[i % spots.length];
    const lap = Math.floor(i / spots.length);
    const a = i * 2.4;
    return {
      gull: id,
      move: gangGull(id)?.move ?? 'bomb',
      at: n === 1 ? first : first + ((last - first) * i) / (n - 1),
      target: { x: s.x + Math.cos(a) * lap * 3, z: s.z + Math.sin(a) * lap * 3 },
    };
  });
}

/** The middle of all the targets (where the whole gang swoops at the end). */
export function havocCentre(beats: readonly HavocBeat[]): { x: number; z: number } {
  if (!beats.length) return { x: 0, z: 0 };
  return { x: beats.reduce((a, b) => a + b.target.x, 0) / beats.length, z: beats.reduce((a, b) => a + b.target.z, 0) / beats.length };
}

const ease = (k: number): number => k * k * (3 - 2 * k);
const lerp3 = (a: V3, b: V3, k: number): V3 => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });

/**
 * Where gull `i` (of the plan) is `t` seconds in: circling over the roost, gliding to its target, a low swoop over it at its beat, then
 * circling the target high until the whole gang dives on the centre for the finale. `roll` is true while it does its move.
 */
export function gangFlight(beats: readonly HavocBeat[], i: number, t: number, roost: V3, seconds: number): { p: V3; roll: boolean } {
  const b = beats[i];
  const circle = (c: { x: number; z: number }, y: number, r: number, speed: number): V3 => {
    const a = t * speed + i * 1.7;
    return { x: c.x + Math.cos(a) * r, y, z: c.z + Math.sin(a) * r };
  };
  const overRoost = circle(roost, roost.y + 5 + (i % 3), 5 + (i % 2) * 2, 0.9);
  const high = circle(b.target, 9 + (i % 3), 6, 1.1);
  const centre = havocCentre(beats);
  const fin = seconds - FINALE_LEAD;
  if (t < b.at - APPROACH) return { p: overRoost, roll: false };
  if (t < b.at) return { p: lerp3(overRoost, { x: b.target.x, y: 4, z: b.target.z }, ease((t - (b.at - APPROACH)) / APPROACH)), roll: false };
  if (t < b.at + 1.5) {
    // the swoop: low over the target and up again
    const k = (t - b.at) / 1.5;
    return { p: lerp3({ x: b.target.x, y: 2.2, z: b.target.z }, high, ease(k)), roll: true };
  }
  if (t < fin) return { p: high, roll: false };
  // everyone together: down on the centre, then up and away
  const k = Math.min(1, (t - fin) / FINALE_LEAD);
  const low = { x: centre.x + Math.cos(i * 0.8) * 3, y: 2.5, z: centre.z + Math.sin(i * 0.8) * 3 };
  return k < 0.5 ? { p: lerp3(high, low, ease(k * 2)), roll: k > 0.35 } : { p: lerp3(low, { x: low.x, y: 22, z: low.z + 10 }, ease((k - 0.5) * 2)), roll: false };
}

/** Which beat the camera watches at `t`: the next one to hit (or the last one, after the final beat). */
export function havocFocus(beats: readonly HavocBeat[], t: number): number {
  for (let i = 0; i < beats.length; i++) if (t < beats[i].at + 1.2) return i;
  return beats.length - 1;
}

/** A run of the finale: the clock and the moves that are due. */
export class GangHavocRun {
  t = 0;
  private fired = new Set<number>();
  finaleFired = false;
  constructor(readonly beats: readonly HavocBeat[], readonly seconds: number) {}

  get done(): boolean {
    return this.t >= this.seconds;
  }

  /** Advance; returns the beats whose move hits now, and whether the whole gang's swoop lands now. */
  step(dt: number): { moves: HavocBeat[]; finale: boolean } {
    this.t += dt;
    const moves = this.beats.filter((b, i) => !this.fired.has(i) && this.t >= b.at && (this.fired.add(i), true));
    let finale = false;
    if (!this.finaleFired && this.t >= this.seconds - FINALE_LEAD / 2) {
      this.finaleFired = true;
      finale = true;
    }
    return { moves, finale };
  }
}
