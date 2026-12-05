import { expect, test } from '@playwright/test';

type Page = import('@playwright/test').Page;
type Lk = {
  quests: { quests: { id: string; status: string; objectives: { id: string; done: boolean }[] }[] };
  gull: { state: Record<string, unknown> };
  roost: { members: string[] } | null;
  gangRun: { t: number } | null;
  interaction: { props: { spawn(sp: { type: string; x: number; y: number; z: number; tag?: string }): unknown } };
  npcs: { npcs: { role: string; x: number }[]; sendRole(role: string, goals: { x: number; z: number; name: string }[], stay?: boolean): void };
  callGang(): void;
  fire(e: string): void;
  loadLevel(id: string): void;
  level: string;
};
const lk = <T, A = undefined>(page: Page, fn: (l: Lk, a: A) => T, arg?: A) =>
  page.evaluate(([src, a]) => new Function('l', 'a', `return (${src})(l, a)`)((window as unknown as { __lokki: Lk }).__lokki, a), [fn.toString(), arg] as [string, unknown]) as Promise<Awaited<T>>;
const rowDone = (page: Page, id: string) => lk(page, (l, a) => l.quests.quests.find((q) => q.id === 'picnic')!.objectives.find((o) => o.id === a)!.done, id);
/** Put props on the roost roof (-222, -66, 5.4 m up). */
const onRoof = (page: Page, items: { type: string; tag?: string }[]) => lk(page, (l, a) => { a.forEach((it, i) => l.interaction.props.spawn({ type: it.type, tag: it.tag, x: -222 + (i - 1) * 0.8, y: 6.2, z: -66 })); return 0; }, items);
const look = (page: Page, x: number, y: number, z: number, heading: number) => lk(page, (l, a) => { Object.assign(l.gull.state, { x: a[0], y: a[1], z: a[2], vx: 0, vy: 0, vz: 0, mode: 'air', heading: a[3] }); return 0; }, [x, y, z, heading]);

test('Act 3: the five Gang stages load; gifts on the roost roof recruit; the guard lure; 3.5 needs four', async ({ page }) => {
  test.setTimeout(600_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'low', tutorialDone: true })));
  await page.goto('/?level=a3s1&play');
  await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });

  // 3.1: the cone row, then two real cones on the roof grant Henri's wish
  await lk(page, (l) => { l.fire('grab:benchCone'); return 0; });
  expect(await rowDone(page, 'cone')).toBe(true);
  await onRoof(page, [{ type: 'icecream' }, { type: 'icecream' }]);
  await expect.poll(() => lk(page, (l) => l.roost!.members), { timeout: 60_000 }).toEqual(['henri']);
  await look(page, -205, 10, -66, Math.PI / 2);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'tests/__screenshots__/act3-roost.png' });

  // 3.2: three shiny things (tagged) on the roof grant Salla's wish
  await lk(page, (l) => { l.loadLevel('a3s2'); return 0; });
  await lk(page, (l) => { l.fire('grab:shiny'); l.fire('grab:shiny'); l.fire('grab:shiny'); return 0; });
  expect(await rowDone(page, 'shiny')).toBe(true);
  await onRoof(page, [{ type: 'glasses', tag: 'shiny' }, { type: 'ring', tag: 'shiny' }, { type: 'scissors', tag: 'shiny' }]);
  await expect.poll(() => lk(page, (l) => l.roost!.members.includes('salla')), { timeout: 60_000 }).toBe(true);

  // 3.3: the tablecloth and the bun on the roof build Nelli's nest (her course opens after Gunnar's)
  await lk(page, (l) => { l.loadLevel('a3s3'); return 0; });
  await lk(page, (l) => { l.fire('poopNpc:keeper'); l.fire('slipped:keeper'); l.fire('grab:nest'); return 0; });
  expect(await rowDone(page, 'slip')).toBe(true);
  await onRoof(page, [{ type: 'tablecloth', tag: 'nest' }, { type: 'bun', tag: 'nest' }]);
  await expect.poll(() => lk(page, (l) => l.roost!.members.includes('nelli')), { timeout: 60_000 }).toBe(true);

  // 3.4: a furious guard follows a really taunting gull (T held) to the west lawns
  await lk(page, (l) => { l.loadLevel('a3s4'); return 0; });
  await lk(page, (l) => { l.fire('poopNpc:parkguard'); return 0; });
  // a real taunt: hold T with the gull on the west lawns; the furious guard has to follow it there
  await page.keyboard.down('KeyT');
  await expect.poll(async () => {
    // the gull stays a few metres ahead of him and walks west while the taunt is held
    await lk(page, (l) => {
      const g = l.npcs.npcs.find((n) => n.role === 'parkguard')!;
      Object.assign(l.gull.state, { x: Math.max(-258, g.x - 6), y: 0.4, z: -65, vx: 0, vy: 0, vz: 0, mode: 'ground' });
      return 0;
    });
    return rowDone(page, 'lead');
  }, { timeout: 280_000, intervals: [300] }).toBe(true);
  await page.keyboard.up('KeyT');
  expect(await lk(page, (l) => l.roost!.members.includes('silja'))).toBe(true);

  // 3.5: the five recruited in this run sit on the roost (four is enough), the stage is set, the horn calls the grand havoc
  await lk(page, (l) => { l.loadLevel('a3s5'); return 0; });
  expect(await lk(page, (l) => l.roost!.members)).toEqual(['henri', 'salla', 'gunnar', 'nelli', 'silja']);
  await lk(page, (l) => { for (const e of ['pecked:gramophone', 'sprinklersOn', 'pecked:buffet', 'poopNpc:speaker']) l.fire(e); return 0; });
  await lk(page, (l) => { l.callGang(); return 0; });
  expect(await lk(page, (l) => !!l.gangRun)).toBe(true);
  await expect.poll(() => lk(page, (l) => l.gangRun?.t ?? 0), { timeout: 120_000 }).toBeGreaterThan(6);
  await page.screenshot({ path: 'tests/__screenshots__/act3-grand-havoc.png' });
  await expect.poll(() => lk(page, (l) => l.quests.quests.find((q) => q.id === 'havoc')!.status), { timeout: 300_000, intervals: [1000] }).toBe('won');
  expect(errors).toEqual([]);
});
