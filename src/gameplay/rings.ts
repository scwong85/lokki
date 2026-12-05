/**
 * The ring course (M145, docs/design/recruit-gang.md section 3.3): fly through hoops in order. Pure logic, no rendering.
 *
 * A ring is a disc standing upright at `pos`, facing along `yaw` (heading convention: 0 faces -z). The gull passes it when the segment from
 * its last position to this one crosses the disc's plane within the radius, from either side. Missing a ring is never punished: the next one
 * stays lit until you get it.
 */
export interface Ring {
  x: number;
  y: number;
  z: number;
  /** Which way the ring faces (radians, 0 faces -z). The gull may pass it either way. */
  yaw?: number;
  /** Radius in metres (default: the tuning value). */
  r?: number;
}

export interface RingCourseDef {
  id: string;
  /** 'free': just fly them. 'timed': a clock from the first ring, the par time shown. 'race': a rival flies the course in `par` seconds; beat him. */
  mode: 'free' | 'timed' | 'race';
  rings: Ring[];
  /** Seconds for the par (timed) or the rival's time (race). */
  par?: number;
  /** Who races you (shown in the toasts). */
  rival?: string;
  /** Show the course from the start, not only while a to-do asks for it. */
  always?: boolean;
}

type P = { x: number; y: number; z: number };

/** The ring's normal: the direction it faces. */
export const ringNormal = (yaw = 0): { x: number; z: number } => ({ x: -Math.sin(yaw), z: -Math.cos(yaw) });

/** Does the segment a→b go through the ring (within radius `r`)? Pure. */
export function ringPassed(a: P, b: P, ring: Ring, r: number): boolean {
  const n = ringNormal(ring.yaw);
  const da = (a.x - ring.x) * n.x + (a.z - ring.z) * n.z;
  const db = (b.x - ring.x) * n.x + (b.z - ring.z) * n.z;
  if ((da > 0 && db > 0) || (da < 0 && db < 0) || da === db) return false;
  const t = da / (da - db);
  const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t;
  return Math.hypot(x - ring.x, y - ring.y, z - ring.z) <= (ring.r ?? r);
}

/** Face each ring toward the next one (the last one faces away from the one before). Rings with their own yaw keep it. */
export function autoYaw(rings: readonly Ring[]): Ring[] {
  return rings.map((g, i) => {
    if (g.yaw !== undefined) return g;
    const a = rings[i - 1] ?? g, b = rings[i + 1] ?? g;
    const from = i + 1 < rings.length ? g : a, to = i + 1 < rings.length ? b : g;
    return { ...g, yaw: Math.atan2(-(to.x - from.x), -(to.z - from.z)) };
  });
}

export type RingEvent =
  | { type: 'ring'; course: string; index: number; total: number }
  | { type: 'done'; course: string; seconds: number; par?: number; beatPar: boolean };

/** One run round a course: which ring is next, and the clock from the first ring. */
export class RingRun {
  next = 0;
  /** Seconds since the first ring (null before it). */
  clock: number | null = null;
  finished = false;
  readonly rings: Ring[];

  constructor(readonly def: RingCourseDef) {
    this.rings = autoYaw(def.rings);
  }

  /** Back to the start (missed it badly, or a new try after finishing). */
  reset(): void {
    this.next = 0;
    this.clock = null;
    this.finished = false;
  }

  /** One step of the gull from `a` to `b`. Returns what happened (at most one ring per step). */
  step(a: P, b: P, dt: number, radius: number): RingEvent[] {
    if (this.clock !== null && !this.finished) this.clock += dt;
    if (this.finished) return [];
    const ring = this.rings[this.next];
    if (!ring || !ringPassed(a, b, ring, radius)) return [];
    if (this.next === 0) this.clock = 0;
    this.next++;
    const out: RingEvent[] = [{ type: 'ring', course: this.def.id, index: this.next - 1, total: this.rings.length }];
    if (this.next >= this.rings.length) {
      this.finished = true;
      const seconds = this.clock ?? 0;
      out.push({ type: 'done', course: this.def.id, seconds, par: this.def.par, beatPar: this.def.par === undefined || seconds <= this.def.par });
    }
    return out;
  }
}

/** Quest events for a ring event: `ring:<course>` per hoop, `rings:<course>` when finished, `ringsPar:<course>` when under par (or the rival beaten). */
export function ringQuestEvents(e: RingEvent): string[] {
  if (e.type === 'ring') return [`ring:${e.course}`];
  return e.beatPar ? [`rings:${e.course}`, `ringsPar:${e.course}`] : [`rings:${e.course}`];
}

/** Where the rival is along the course `t` seconds into a race lasting `par` seconds (straight lines between the rings). */
export function rivalAt(rings: readonly Ring[], t: number, par: number): P {
  if (!rings.length) return { x: 0, y: 0, z: 0 };
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < rings.length; i++) {
    const l = Math.hypot(rings[i].x - rings[i - 1].x, rings[i].y - rings[i - 1].y, rings[i].z - rings[i - 1].z);
    lens.push(l);
    total += l;
  }
  let d = Math.max(0, Math.min(1, t / Math.max(0.01, par))) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] > 0 ? Math.min(1, d / lens[i]) : 1;
      const a = rings[i], b = rings[i + 1];
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k };
    }
    d -= lens[i];
  }
  return { ...rings[rings.length - 1] };
}
