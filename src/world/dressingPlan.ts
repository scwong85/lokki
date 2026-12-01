import { createRng } from '../core/rng';
import { pointInRings } from './collision';

export type DressType = 'tree' | 'bench' | 'bollard' | 'bike' | 'umbrella' | 'boat' | 'lamp' | 'planter' | 'cafetable' | 'sign' | 'van';

export interface Placement {
  type: DressType;
  x: number;
  z: number;
  rot: number;
  s: number;
}

export interface DressCtx {
  parks: { rings: number[][] }[];
  land: { rings: number[][] }[];
  streets: { rings: number[][] }[];
  isLand: (x: number, z: number) => boolean;
  /** Something solid (building, landmark) at ground level here. */
  solid: (x: number, z: number) => boolean;
  /** Keep-clear spots (ferry, market, quest props) with a radius. */
  keepClear: { x: number; z: number; r: number }[];
}

export const DRESS_LIMITS: Record<DressType, number> = { tree: 260, bench: 40, bollard: 120, bike: 70, umbrella: 24, boat: 14, lamp: 110, planter: 46, cafetable: 40, sign: 24, van: 9 };

const bbox = (r: number[]) => {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let i = 0; i < r.length; i += 2) {
    x0 = Math.min(x0, r[i]);
    x1 = Math.max(x1, r[i]);
    z0 = Math.min(z0, r[i + 1]);
    z1 = Math.max(z1, r[i + 1]);
  }
  return { x0, x1, z0, z1 };
};

const centroid = (r: number[]) => {
  let x = 0, z = 0;
  for (let i = 0; i < r.length; i += 2) {
    x += r[i];
    z += r[i + 1];
  }
  return { x: x / (r.length / 2), z: z / (r.length / 2) };
};

const area = (r: number[]) => {
  let a = 0;
  const n = r.length / 2;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    a += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1];
  }
  return Math.abs(a / 2);
};

/** Where the set dressing goes: trees, benches and café umbrellas in parks, bollards and boats along the quays, bikes in streets. Pure and seeded. */
export function planDressing(ctx: DressCtx, seed = 1234): Placement[] {
  const rng = createRng(seed);
  const out: Placement[] = [];
  const clear = (x: number, z: number, pad = 0) => ctx.keepClear.every((k) => Math.hypot(x - k.x, z - k.z) > k.r + pad);
  // collect every candidate; the ones nearest the market (where the game happens) win when a type hits its limit
  const add = (type: DressType, x: number, z: number, rot: number, s = 1) => {
    out.push({ type, x, z, rot, s });
    return true;
  };
  const freeLand = (x: number, z: number, pad = 0.8) =>
    ctx.isLand(x, z) && clear(x, z) && [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]].every(([dx, dz]) => !ctx.solid(x + dx, z + dz));

  // parks: trees on a jittered grid, a couple of benches, a café cluster in the bigger ones
  for (const park of ctx.parks) {
    const ring = park.rings[0];
    const b = bbox(ring);
    for (let x = b.x0 + 4; x < b.x1; x += 8) {
      for (let z = b.z0 + 4; z < b.z1; z += 8) {
        const px = x + rng.range(-2.5, 2.5), pz = z + rng.range(-2.5, 2.5);
        if (pointInRings(park.rings, px, pz) && freeLand(px, pz, 2.5)) add('tree', px, pz, rng.range(0, Math.PI * 2), rng.range(0.8, 1.25));
      }
    }
    const c = centroid(ring);
    for (let i = 0; i < Math.min(2, ring.length / 2); i++) {
      const k = Math.floor(rng.next() * (ring.length / 2));
      const vx = ring[k * 2], vz = ring[k * 2 + 1];
      const d = Math.hypot(c.x - vx, c.z - vz) || 1;
      const px = vx + ((c.x - vx) / d) * 2.5, pz = vz + ((c.z - vz) / d) * 2.5;
      if (pointInRings(park.rings, px, pz) && freeLand(px, pz)) add('bench', px, pz, Math.atan2(c.x - px, c.z - pz));
    }
    if (area(ring) > 1500) {
      for (let i = 0; i < 3; i++) {
        const px = c.x + rng.range(-5, 5), pz = c.z + rng.range(-5, 5);
        if (pointInRings(park.rings, px, pz) && freeLand(px, pz, 1.4)) add('umbrella', px, pz, rng.range(0, Math.PI));
      }
    }
  }

  // quays: bollards just inside the edge near the market, boats a little way out
  let boatGap = 0;
  for (const l of ctx.land) {
    for (const r of l.rings) {
      const n = r.length / 2;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const x1 = r[i * 2], z1 = r[i * 2 + 1], x2 = r[j * 2], z2 = r[j * 2 + 1];
        const len = Math.hypot(x2 - x1, z2 - z1);
        if (len < 1) continue;
        const tx = (x2 - x1) / len, tz = (z2 - z1) / len;
        for (let t = 2; t < len; t += 5) {
          const px = x1 + tx * t, pz = z1 + tz * t;
          const dist = Math.hypot(px, pz);
          if (dist > 320) continue;
          // which side is land?
          let nx = -tz, nz = tx;
          if (!ctx.isLand(px + nx * 1.5, pz + nz * 1.5)) {
            nx = -nx;
            nz = -nz;
          }
          if (!ctx.isLand(px + nx * 1.5, pz + nz * 1.5) || ctx.isLand(px - nx * 1.5, pz - nz * 1.5)) continue; // not a quay edge
          if (dist < 160 && freeLand(px + nx * 0.7, pz + nz * 0.7, 0.3)) add('bollard', px + nx * 0.7, pz + nz * 0.7, 0);
          boatGap -= 5;
          if (boatGap <= 0) {
            const bx = px - nx * 8, bz = pz - nz * 8;
            const wet = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].every(([dx, dz]) => !ctx.isLand(bx + dx, bz + dz));
            if (wet && clear(bx, bz, 4) && add('boat', bx, bz, Math.atan2(tx, tz) + (rng.next() < 0.5 ? 0 : Math.PI), rng.range(0.85, 1.2))) boatGap = 40;
          }
        }
      }
    }
  }

  // streets: little groups of parked bikes
  for (const st of ctx.streets) {
    const ring = st.rings[0];
    const c = centroid(ring);
    if (Math.hypot(c.x, c.z) > 240 || rng.next() < 0.4) continue;
    const k = Math.floor(rng.next() * (ring.length / 2));
    const vx = ring[k * 2], vz = ring[k * 2 + 1];
    const d = Math.hypot(c.x - vx, c.z - vz) || 1;
    const ux = (c.x - vx) / d, uz = (c.z - vz) / d;
    const px = vx + ux * 2, pz = vz + uz * 2;
    for (let i = 0; i < 3; i++) {
      const bx = px - uz * i * 0.7, bz = pz + ux * i * 0.7;
      if (freeLand(bx, bz, 0.5)) add('bike', bx, bz, Math.atan2(ux, uz) + Math.PI / 2);
    }
  }
  // street furniture along the edges of the street surfaces (inside them, so it stands on the pavement)
  for (const st of ctx.streets) {
    const ring = st.rings[0];
    const c = centroid(ring);
    if (Math.hypot(c.x, c.z) > 280) continue;
    const n = ring.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const x1 = ring[i * 2], z1 = ring[i * 2 + 1], x2 = ring[j * 2], z2 = ring[j * 2 + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 6) continue;
      const tx = (x2 - x1) / len, tz = (z2 - z1) / len;
      let nx = -tz, nz = tx; // pointing into the street surface
      if (!pointInRings(st.rings, x1 + tx * len * 0.5 + nx * 1.2, z1 + tz * len * 0.5 + nz * 1.2)) {
        nx = -nx;
        nz = -nz;
      }
      const along = Math.atan2(tx, tz);
      for (let t = 3; t < len - 2; t += 3) {
        const roll = rng.next();
        const px = x1 + tx * t + nx * 0.9, pz = z1 + tz * t + nz * 0.9;
        if (!pointInRings(st.rings, px, pz) || !freeLand(px, pz, 0.7)) continue;
        if (roll < 0.17) add('lamp', px, pz, along);
        else if (roll < 0.23) add('planter', px, pz, along, rng.range(0.9, 1.15));
        else if (roll < 0.27) add('sign', px, pz, along + Math.PI / 2);
        else if (roll < 0.285 && freeLand(px + nx * 1.4, pz + nz * 1.4, 1)) add('cafetable', px + nx * 1.4, pz + nz * 1.4, rng.range(0, Math.PI));
        else if (roll < 0.292 && len > 12) {
          // a parked delivery van, lengthways along the kerb
          const vx = px + nx * 1.1, vz = pz + nz * 1.1;
          if (freeLand(vx, vz, 2.4)) add('van', vx, vz, along);
        }
      }
    }
  }
  const MIN_GAP: Record<DressType, number> = { tree: 3, bench: 3, bollard: 2, bike: 0.5, umbrella: 2.5, boat: 25, lamp: 9, planter: 7, cafetable: 4, sign: 14, van: 14 };
  const kept: Placement[] = [];
  for (const type of Object.keys(DRESS_LIMITS) as DressType[]) {
    const mine: Placement[] = [];
    for (const p of out.filter((q) => q.type === type).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z))) {
      if (mine.length >= DRESS_LIMITS[type]) break;
      if (mine.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < MIN_GAP[type])) continue;
      mine.push(p);
    }
    kept.push(...mine);
  }
  kept.push(...planSquare(SENATE_SQUARE, ctx, seed + 1));
  return kept;
}

/** A paved square the street-furniture pass above never reaches (it only covers streets and parks within about 300 m of the market). */
export interface SquareDef {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  /** The middle (a statue, a fountain): benches ring it and face it. */
  centre: { x: number; z: number };
  /** Bands to leave bare (the tram line): `z` ± `half` across the whole square. */
  bands: { z: number; half: number }[];
}

/** Senate Square: open ground roughly x -215..-95, z -320..-255, the Emperor's statue in the middle, the tram line across it (z -276). */
export const SENATE_SQUARE: SquareDef = { x0: -212, x1: -100, z0: -318, z1: -257, centre: { x: -156.5, z: -300 }, bands: [{ z: -276, half: 4.5 }] };

/**
 * Street furniture for a paved square (M131): lamps along the two long edges, benches ringing the statue and facing it, planters and
 * café tables in the corners, bollards along the pavement edge. Pure and seeded; everything stays on free land off the tram line.
 */
export function planSquare(sq: SquareDef, ctx: DressCtx, seed = 99): Placement[] {
  const rng = createRng(seed);
  const out: Placement[] = [];
  const onBand = (z: number, pad = 0) => sq.bands.some((b) => Math.abs(z - b.z) < b.half + pad);
  const ok = (x: number, z: number, pad = 0.8) =>
    x > sq.x0 && x < sq.x1 && z > sq.z0 && z < sq.z1 && !onBand(z, 0.5) && ctx.isLand(x, z) &&
    ctx.keepClear.every((k) => Math.hypot(x - k.x, z - k.z) > k.r) &&
    [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]].every(([dx, dz]) => !ctx.solid(x + dx, z + dz));
  const add = (type: DressType, x: number, z: number, rot: number, s = 1, pad?: number) => {
    if (ok(x, z, pad) && out.every((o) => Math.hypot(o.x - x, o.z - z) > (type === 'bollard' ? 2 : 2.2))) out.push({ type, x, z, rot, s });
  };
  // lamps: two rows, staggered; they lean their arms over the square
  for (let x = sq.x0 + 6; x < sq.x1; x += 13) {
    add('lamp', x, sq.z1 - 2.5, Math.PI, 1);
    add('lamp', x + 6.5, sq.z0 + 2.5, 0, 1);
  }
  // benches ringing the statue, facing it, with a gap on the tram side
  const R = 15;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    const x = sq.centre.x + Math.cos(a) * R, z = sq.centre.z + Math.sin(a) * R;
    add('bench', x, z, Math.atan2(sq.centre.x - x, sq.centre.z - z));
  }
  // planters in two rows near the edges, a little cluster of café tables at each end
  for (let x = sq.x0 + 9; x < sq.x1; x += 19) {
    add('planter', x, sq.z1 - 5, 0, rng.range(0.9, 1.15));
    add('planter', x + 9, sq.z0 + 5, 0, rng.range(0.9, 1.15));
  }
  for (const end of [sq.x0 + 12, sq.x1 - 12]) {
    for (let i = 0; i < 3; i++) add('cafetable', end + (i - 1) * 4.2, sq.z1 - 9 - (i % 2) * 2.5, rng.range(0, Math.PI), 1, 1.4);
  }
  // bollards along the south pavement edge
  for (let x = sq.x0 + 3; x < sq.x1; x += 7) add('bollard', x, sq.z1 - 0.8, 0);
  return out;
}
