import * as THREE from 'three';
import { GullModel } from '../gull/model';
import { computePose } from '../gull/pose';
import { tuning } from '../core/tuning';
import { gangColours, gangGull } from '../data/gulls';

/** Where gull `i` of `n` sits on the roost roof (a ring facing outwards, so their wishes face the park). Pure. */
export function roostSeat(i: number, n: number, spot: { x: number; y: number; z: number }, r = 2.6): { x: number; y: number; z: number; heading: number } {
  const a = (i / Math.max(1, n)) * Math.PI * 2 + 0.3;
  const x = spot.x + Math.cos(a) * r, z = spot.z + Math.sin(a) * r;
  // heading convention: 0 faces -z; face away from the middle
  return { x, y: spot.y + 0.6, z, heading: Math.atan2(-(x - spot.x), -(z - spot.z)) };
}

function bubble(text: string, bg: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const x = c.getContext('2d')!;
  x.fillStyle = bg;
  x.beginPath();
  x.roundRect(4, 4, 248, 56, 22);
  x.fill();
  x.fillStyle = '#4a3b2a';
  x.font = 'bold 26px system-ui, sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, 128, 33);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
  s.scale.set(3.2, 0.8, 1);
  s.renderOrder = 5;
  return s;
}

interface Bird {
  id: string;
  model: GullModel;
  holder: THREE.Group;
  label: THREE.Sprite;
  member: boolean;
  seat: ReturnType<typeof roostSeat>;
  /** Seconds since it joined (a happy flap). */
  joinT: number;
  flap: number;
  /** Flying in the havoc (the game moves it). */
  flying: { x: number; y: number; z: number; roll: boolean } | null;
}

/**
 * The Roost (M146): the gang's bandstand roof. Candidates sit with their wish in a bubble over their head; a gull whose wish you grant
 * flaps for joy and stays as a member (no bubble). In the havoc finale the game flies them about. View only.
 */
export class RoostView {
  readonly group = new THREE.Group();
  private birds: Bird[] = [];
  private time = 0;

  constructor(readonly spot: { x: number; y: number; z: number }) {}

  /** The gulls on the roost: members first (from the roster), then this stage's candidates. */
  set(members: readonly string[], candidates: readonly string[]): void {
    this.group.clear();
    this.birds = [];
    const ids = [...members, ...candidates.filter((c) => !members.includes(c))];
    ids.forEach((id, i) => {
      const g = gangGull(id);
      if (!g) return;
      const model = new GullModel();
      model.setSkin(gangColours(g));
      const holder = new THREE.Group();
      holder.add(model.root);
      const member = members.includes(id);
      const label = bubble(member ? g.name : `${g.icon} ${g.wish}`, member ? 'rgba(255,248,230,0.75)' : '#fff6d6');
      label.visible = !member;
      this.group.add(holder, label);
      this.birds.push({ id, model, holder, label, member, seat: roostSeat(i, ids.length, this.spot), joinT: 99, flap: 99, flying: null });
    });
  }

  /** A candidate joins the gang. */
  join(id: string): void {
    const b = this.birds.find((x) => x.id === id);
    if (!b || b.member) return;
    b.member = true;
    b.joinT = 0;
    const g = gangGull(id)!;
    const old = b.label;
    b.label = bubble(`♥ ${g.name}`, '#ffe0ec');
    this.group.remove(old);
    this.group.add(b.label);
  }

  get members(): string[] {
    return this.birds.filter((b) => b.member).map((b) => b.id);
  }

  /** The havoc: put a member in the air (null lands it back on its seat). */
  fly(id: string, at: { x: number; y: number; z: number; roll: boolean } | null): void {
    const b = this.birds.find((x) => x.id === id);
    if (b) b.flying = at;
  }

  update(dt: number): void {
    this.time += dt;
    for (const [i, b] of this.birds.entries()) {
      b.joinT += dt;
      b.flap += dt;
      const r = b.holder;
      let pose: Parameters<typeof computePose>[0];
      if (b.flying) {
        const prev = r.position.clone();
        r.position.set(b.flying.x, b.flying.y, b.flying.z);
        const dx = r.position.x - prev.x, dz = r.position.z - prev.z;
        if (Math.hypot(dx, dz) > 0.01) r.rotation.y = Math.atan2(-dx, -dz);
        r.rotation.z = b.flying.roll ? Math.sin(this.time * 9 + i) * 1.2 : 0;
        if (b.flap > tuning.flight.flapInterval.value * 1.6) b.flap = 0;
        pose = { mode: 'air', stunned: false, hspeed: 10, walkPhase: 0, flapAnim: b.flap, flapDuration: tuning.flight.flapInterval.value, heightAbove: 8, turnRate: 0, bodyPitch: 0, beakOpen: b.flying.roll, time: this.time + i };
        b.label.visible = false;
      } else {
        r.rotation.z = 0;
        // a new member hops and flaps for a moment
        const happy = b.joinT < 2.5;
        if (happy && b.flap > tuning.flight.flapInterval.value) b.flap = 0;
        r.position.set(b.seat.x, b.seat.y + (happy ? Math.abs(Math.sin(b.joinT * 6)) * 0.5 : 0), b.seat.z);
        r.rotation.y = b.seat.heading;
        pose = { mode: happy ? 'air' : 'ground', stunned: false, hspeed: 0, walkPhase: this.time * 2 + i, flapAnim: b.flap, flapDuration: tuning.flight.flapInterval.value, heightAbove: happy ? 0.5 : 0, turnRate: 0, bodyPitch: 0, beakOpen: happy || (!b.member && Math.sin(this.time * 1.3 + i * 2) > 0.92), time: this.time + i };
        b.label.visible = !b.member || b.joinT < 3;
      }
      b.label.position.set(r.position.x, r.position.y + 1.6, r.position.z);
      b.model.apply(computePose(pose), dt);
    }
  }
}
