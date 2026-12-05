import * as THREE from 'three';
import type { RingRun } from '../gameplay/rings';
import { rivalAt } from '../gameplay/rings';
import { tuning } from '../core/tuning';
import { GullModel } from '../gull/model';
import { GULL_SKINS } from '../data/gullSkins';
import { computePose } from '../gull/pose';

/**
 * The hoops of the ring courses (M145): the next ring glows and spins slowly, the one after it is faint, the rest are hidden until their
 * turn, and passed ones are gone. A race course also shows the rival gull flying it. View only.
 */
export class RingView {
  readonly group = new THREE.Group();
  private courses: { run: RingRun; meshes: THREE.Mesh[]; rival?: { model: GullModel; holder: THREE.Group; t: number | null } }[] = [];
  private time = 0;
  private readonly lit = new THREE.MeshBasicMaterial({ color: 0xffd36e, transparent: true, opacity: 0.95 });
  private readonly faint = new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: 0.35, depthWrite: false });

  set(runs: RingRun[]): void {
    this.clear();
    for (const run of runs) {
      const meshes = run.rings.map((g) => {
        const r = g.r ?? tuning.rings.radius.value;
        const m = new THREE.Mesh(new THREE.TorusGeometry(r, Math.max(0.18, r * 0.05), 8, 32), this.faint);
        m.position.set(g.x, g.y, g.z);
        m.rotation.y = g.yaw ?? 0; // the torus lies in its x-y plane: it faces z, turned to face along the yaw
        m.visible = false;
        this.group.add(m);
        return m;
      });
      let rival: (typeof this.courses)[number]['rival'];
      if (run.def.mode === 'race') {
        const model = new GullModel();
        model.setSkin(GULL_SKINS[3 % GULL_SKINS.length].colours);
        const holder = new THREE.Group();
        holder.add(model.root);
        holder.visible = false;
        this.group.add(holder);
        rival = { model, holder, t: null };
      }
      this.courses.push({ run, meshes, rival });
    }
  }

  /** `shown`: which courses are on now (a to-do asks for them). */
  update(dt: number, shown: (id: string) => boolean): void {
    this.time += dt;
    for (const c of this.courses) {
      const on = shown(c.run.def.id) && !c.run.finished;
      c.meshes.forEach((m, i) => {
        m.visible = on && (i === c.run.next || i === c.run.next + 1);
        m.material = i === c.run.next ? this.lit : this.faint;
        if (i === c.run.next) m.scale.setScalar(1 + Math.sin(this.time * 4) * 0.04);
        else m.scale.setScalar(1);
      });
      const rv = c.rival;
      if (!rv) continue;
      rv.holder.visible = on && c.run.clock !== null;
      if (!rv.holder.visible) continue;
      const par = c.run.def.par ?? 30;
      const t = c.run.clock ?? 0;
      const p = rivalAt(c.run.rings, t, par);
      const ahead = rivalAt(c.run.rings, t + 0.2, par);
      rv.holder.position.set(p.x + 1.5, p.y + 0.6, p.z);
      rv.holder.rotation.y = Math.atan2(-(ahead.x - p.x), -(ahead.z - p.z));
      rv.model.apply(computePose({ mode: 'air', stunned: false, hspeed: 12, walkPhase: 0, flapAnim: (this.time * 3) % 1, flapDuration: tuning.flight.flapInterval.value, heightAbove: 10, turnRate: 0, bodyPitch: 0, beakOpen: false, time: this.time }), dt);
    }
  }

  clear(): void {
    for (const c of this.courses) for (const m of c.meshes) m.geometry.dispose();
    this.group.clear();
    this.courses = [];
  }
}
