import { tuning } from '../core/tuning';

/**
 * The Senate Square tram: runs back and forth along a straight track (x from `x0` to `x1` at height z), stops at a stop in the
 * middle for a few seconds, rings its bell when it sets off, and halts while something blocks the track ahead (the driver gets out
 * to clear it). Pure logic: no rendering.
 */
export type TramMode = 'run' | 'dwell' | 'blocked';

export interface TramEvent {
  type: 'bell' | 'blocked' | 'cleared' | 'arrive';
}

export interface TramDef {
  z: number;
  x0: number;
  x1: number;
  stopX: number;
  length: number;
  width: number;
  roofY: number;
}

/**
 * Where the people who step off the tram walk to (M131): spots at the foot of the steps on both sides of the statue, each reached by a
 * straight line that stays at least `clear` metres from the statue (people do not walk round things, so the line must not need to).
 */
export function passengerGoals(from: { x: number; z: number }, steps: { x: number; z: number }, statue: { x: number; z: number }, count: number, clear: number): { x: number; z: number }[] {
  const dist = (g: { x: number; z: number }): number => {
    const dx = g.x - from.x, dz = g.z - from.z, l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((statue.x - from.x) * dx + (statue.z - from.z) * dz) / l2));
    return Math.hypot(from.x + dx * t - statue.x, from.z + dz * t - statue.z);
  };
  const out: { x: number; z: number }[] = [];
  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    let off = 4 + Math.floor(i / 2) * 2.2;
    let g = { x: steps.x + side * off, z: steps.z };
    while (dist(g) < clear && off < 60) {
      off += 1;
      g = { x: steps.x + side * off, z: steps.z };
    }
    out.push(g);
  }
  return out;
}

export class Tram {
  x: number;
  dir: 1 | -1 = 1;
  mode: TramMode = 'dwell';
  /** Signed velocity along x this tick (for carrying a gull on the roof). */
  vx = 0;
  private timer = 0;
  private blockT = 0;
  private stopped = false;

  constructor(readonly def: TramDef) {
    this.x = def.x0;
    this.timer = tuning.tram.startDelay.value;
  }

  /** Front of the tram in the driving direction. */
  get frontX(): number {
    return this.x + this.dir * this.def.length / 2;
  }

  /** Advance. `blockerAhead`: something lies on the track within the braking distance. */
  update(dt: number, blockerAhead: boolean): TramEvent[] {
    const ev: TramEvent[] = [];
    const t = tuning.tram;
    const before = this.x;
    if (this.mode === 'blocked') {
      this.blockT -= dt;
      if (this.blockT <= 0 && !blockerAhead) {
        this.mode = 'run';
        ev.push({ type: 'cleared' }, { type: 'bell' });
      }
    } else if (this.mode === 'dwell') {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.mode = 'run';
        this.stopped = true;
        ev.push({ type: 'bell' });
      }
    } else {
      if (blockerAhead) {
        this.mode = 'blocked';
        this.blockT = t.blockedSeconds.value;
        ev.push({ type: 'blocked' });
      } else {
        this.x += this.dir * t.speed.value * dt;
        const d = this.def;
        if (!this.stopped && Math.sign(this.x - d.stopX) === this.dir && Math.abs(this.x - d.stopX) < t.speed.value * dt + 0.01) {
          this.x = d.stopX;
          this.mode = 'dwell';
          this.timer = t.dwellSeconds.value;
          ev.push({ type: 'arrive' });
        }
        if (this.stopped && Math.abs(this.x - d.stopX) > 6) this.stopped = false;
        if ((this.dir === 1 && this.x >= d.x1) || (this.dir === -1 && this.x <= d.x0)) {
          this.x = this.dir === 1 ? d.x1 : d.x0;
          this.dir = (this.dir * -1) as 1 | -1;
          this.mode = 'dwell';
          this.timer = t.endSeconds.value;
          this.stopped = false;
        }
      }
    }
    this.vx = dt > 0 ? (this.x - before) / dt : 0;
    return ev;
  }

  /**
   * Seconds until the tram is next standing at the stop (0 while it is there). A wait for the timetable board (M131):
   * dwell time at either end, the trip to the end and back when it has just left the stop, and a halt for a blocked track.
   */
  arrivesIn(): number {
    const d = this.def, t = tuning.tram, v = t.speed.value;
    const atStop = Math.abs(this.x - d.stopX) < 0.6;
    if (this.mode === 'dwell' && atStop) return 0;
    const wait = this.mode === 'dwell' ? Math.max(0, this.timer) : this.mode === 'blocked' ? Math.max(0, this.blockT) : 0;
    const towardStop = Math.sign(d.stopX - this.x) === this.dir;
    if (towardStop || this.mode === 'dwell') return wait + Math.abs(d.stopX - this.x) / v;
    const end = this.dir === 1 ? d.x1 : d.x0;
    return wait + (Math.abs(end - this.x) + Math.abs(end - d.stopX)) / v + t.endSeconds.value;
  }

  /** Is (x,z) on the roof footprint (with a little slack)? */
  onRoof(x: number, z: number, slack = 0): boolean {
    const d = this.def;
    return Math.abs(x - this.x) <= d.length / 2 + slack && Math.abs(z - d.z) <= d.width / 2 + slack;
  }

  /** Does a point lie on the track ahead within `ahead` metres of the tram's front? */
  trackAhead(px: number, pz: number, ahead: number): boolean {
    const d = this.def;
    if (Math.abs(pz - d.z) > d.width / 2 + tuning.tram.trackSlack.value) return false;
    const rel = (px - this.frontX) * this.dir;
    return rel > -0.2 && rel <= ahead;
  }
}
