import { describe, expect, it } from 'vitest';
import { GANG_GULLS, addRecruit, membersAt } from '../../src/data/gulls';
import { GangHavocRun, havocPlan, gangFlight, havocFocus, FINALE_LEAD } from '../../src/gameplay/gangHavoc';
import { sanitize } from '../../src/core/save';
import { roostSeat } from '../../src/world/roost';

describe('the gang roster', () => {
  it('adds a recruit once, in the act\'s order, and ignores strangers', () => {
    expect(addRecruit(['sirkku'], 'henri')).toEqual(['henri', 'sirkku']);
    expect(addRecruit(['henri'], 'henri')).toEqual(['henri']);
    expect(addRecruit([], 'nobody')).toEqual([]);
  });
  it('the save keeps it and drops junk', () => {
    expect(sanitize({ recruits: ['henri', 'nobody', 3] }).recruits).toEqual(['henri']);
    expect(sanitize({}).recruits).toEqual([]);
  });
  it('a stage\'s own candidates sit as candidates again (wishes can be redone)', () => {
    expect(membersAt(['henri', 'sirkku', 'salla'], ['salla', 'sakke'], 2)).toEqual(['henri', 'sirkku']);
  });
  it('the unlock-all switch counts every gull from the stages before', () => {
    expect(membersAt([], ['gunnar', 'nelli'], 3, true)).toEqual(['henri', 'sirkku', 'salla', 'sakke']);
    expect(membersAt([], [], 5, true)).toEqual(GANG_GULLS.map((g) => g.id));
  });
  it('eight gulls, two per stage 3.1 to 3.4', () => {
    for (let s = 1; s <= 4; s++) expect(GANG_GULLS.filter((g) => g.stage === s)).toHaveLength(2);
  });
  it('roost seats face away from the middle', () => {
    const s = roostSeat(0, 4, { x: 0, y: 5, z: 0 });
    expect(Math.hypot(s.x, s.z)).toBeCloseTo(2.6);
    // facing outwards: forward (-sin h, -cos h) points the same way as the seat
    expect(-Math.sin(s.heading) * s.x + -Math.cos(s.heading) * s.z).toBeGreaterThan(0);
  });
});

describe('the havoc finale', () => {
  const spots = [{ x: 0, z: 0 }, { x: 30, z: 0 }];
  const roost = { x: -20, y: 5.6, z: 0 };
  it('one beat per recruit, in order, all before the whole gang\'s swoop', () => {
    const b = havocPlan(['henri', 'sirkku', 'gunnar'], spots, 24);
    expect(b.map((x) => x.move)).toEqual(['snatch', 'roll', 'bomb']);
    expect(b[0].at).toBeLessThan(b[1].at);
    expect(b[2].at).toBeLessThan(24 - FINALE_LEAD);
    expect(b[2].target.x).not.toBe(b[0].target.x); // a second lap round the spots is offset
  });
  it('fires every move once, then the finale, then ends', () => {
    const run = new GangHavocRun(havocPlan(['henri', 'sirkku'], spots, 20), 20);
    const seen: string[] = [];
    let finales = 0;
    while (!run.done) {
      const { moves, finale } = run.step(0.1);
      seen.push(...moves.map((m) => m.gull));
      if (finale) finales++;
    }
    expect(seen).toEqual(['henri', 'sirkku']);
    expect(finales).toBe(1);
  });
  it('a gull swoops low over its target at its beat and is over the roost before', () => {
    const b = havocPlan(['henri'], spots, 20);
    const pre = gangFlight(b, 0, 0, roost, 20).p;
    expect(Math.hypot(pre.x - roost.x, pre.z - roost.z)).toBeLessThan(8);
    const at = gangFlight(b, 0, b[0].at, roost, 20);
    expect(at.p.y).toBeLessThan(3);
    expect(at.roll).toBe(true);
    expect(Math.hypot(at.p.x - b[0].target.x, at.p.z - b[0].target.z)).toBeLessThan(1);
  });
  it('the camera watches the next gull to hit', () => {
    const b = havocPlan(['henri', 'sirkku'], spots, 20);
    expect(havocFocus(b, 0)).toBe(0);
    expect(havocFocus(b, b[1].at - 0.5)).toBe(1);
    expect(havocFocus(b, 19)).toBe(1);
  });
});
