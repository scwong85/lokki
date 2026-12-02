import { describe, expect, it } from 'vitest';
import cityJson from '../../data/generated/kauppatori.json';
import { LEVELS } from '../../src/data/levels';
import { SAY_PIGEON_QUEST, SAY_PIGEON_FINALE, CLASS_P, COUPLE_P, TOUR_P, BUSKER_P, BRIDE_P, GRAD_P, GRAND_P, BUNS, CAP_GRAD } from '../../src/data/levels/sayPigeon';
import { courseCount, courseRows } from '../../src/gameplay/collection';
import { pointInRings } from '../../src/world/collision';
import { inFrame } from '../../src/gameplay/selfie';

const land = (x: number, z: number) => (cityJson as unknown as { land: { rings: number[][] }[] }).land.some((l) => pointInRings(l.rings, x, z));
const inBuilding = (x: number, z: number) => (cityJson as unknown as { buildings: { rings: number[][] }[] }).buildings.some((b) => pointInRings(b.rings, x, z));
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

describe('2.2 Say Pigeon! (version two)', () => {
  const def = LEVELS.find((l) => l.id === 'a2s2')!;
  it('is stage 2.2 after 2.1: six rows in three courses of two, then the grand photo', () => {
    expect(def.name).toBe('2.2 Say Pigeon!');
    expect(def.requires).toBe('a2s1');
    expect(SAY_PIGEON_QUEST.objectives.length).toBe(6);
    expect(courseCount(SAY_PIGEON_QUEST)).toBe(3);
    for (let c = 1; c <= 3; c++) expect(courseRows(SAY_PIGEON_QUEST, c).length).toBe(2);
    expect(SAY_PIGEON_FINALE.requires).toEqual(['picnic']);
  });
  it('each row is ruined by its own photographer, with its own trick', () => {
    expect(SAY_PIGEON_QUEST.objectives.map((o) => o.event)).toEqual(['photo:class:pose', 'photo:couple', 'photo:tour:carry', 'photo:busker:pose', 'photo:bride', 'photo:grad:carry']);
    const names = new Set((def.extraTourists ?? []).filter((t) => t.role === 'selfie').map((t) => (t.name ?? '').toLowerCase()));
    for (const o of SAY_PIGEON_QUEST.objectives) expect(names.has(o.event!.split(':')[1]), o.event).toBe(true);
    expect(names.has('grand')).toBe(true);
  });
  it('every photographer, the buns and the cap stand on open ground, spread across the square', () => {
    const ps = [CLASS_P, COUPLE_P, TOUR_P, BUSKER_P, BRIDE_P, GRAD_P, GRAND_P, BUNS, CAP_GRAD];
    for (const p of ps) {
      expect(land(p.x, p.z), `${p.x},${p.z} on land`).toBe(true);
      expect(inBuilding(p.x, p.z), `${p.x},${p.z} not in a building`).toBe(false);
      expect(Math.abs(p.z + 276), 'off the tram line').toBeGreaterThan(4.5);
    }
    const six = [CLASS_P, COUPLE_P, TOUR_P, BUSKER_P, BRIDE_P, GRAD_P];
    for (let i = 0; i < six.length; i++) for (let j = i + 1; j < six.length; j++) expect(dist(six[i], six[j]), `${i}-${j}`).toBeGreaterThan(30);
  });
  it('a gull between each photographer and the statue is in her frame (they face the statue)', () => {
    for (const p of [CLASS_P, COUPLE_P, TOUR_P, BUSKER_P, BRIDE_P, GRAD_P, GRAND_P]) {
      const sp = (def.extraTourists ?? []).find((t) => Math.abs(t.x - p.x) < 0.01 && Math.abs(t.z - p.z) < 0.01 && t.role === 'selfie')!;
      const d = dist(p, { x: -156.5, z: -300 });
      const g = { x: p.x + ((-156.5 - p.x) / d) * 3, y: 1, z: p.z + ((-300 - p.z) / d) * 3 };
      expect(inFrame(p, sp.heading ?? 0, g), `${sp.name} frames a gull 3 m in front`).toBe(true);
    }
  });
  it('the old Say Pigeon! stays in the Playground', () => {
    const old = LEVELS.find((l) => l.id === 'say-pigeon-v1')!;
    expect(old.arc).toBeUndefined();
    expect(old.gate).toEqual({ arc: 2, stage: 2 });
  });
});

describe('the "stand here" rings (M136)', () => {
  it('each ring is inside its photographer\'s frame, so standing in it and posing works', async () => {
    const { spot, CLASS_P, COUPLE_P, TOUR_P, BUSKER_P, BRIDE_P, GRAD_P } = await import('../../src/data/levels/sayPigeon');
    const { inFrame } = await import('../../src/gameplay/selfie');
    const { EMPEROR } = await import('../../src/data/levels/senate2');
    for (const p of [CLASS_P, COUPLE_P, TOUR_P, BUSKER_P, BRIDE_P, GRAD_P]) {
      const m = spot(p);
      const facing = Math.atan2(-(EMPEROR.x - p.x), -(EMPEROR.z - p.z));
      expect(inFrame(p, facing, { x: m.x, y: 1.5, z: m.z })).toBe(true);
    }
  });
});
