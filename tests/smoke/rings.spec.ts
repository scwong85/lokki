import { expect, test } from '@playwright/test';

type Page = import('@playwright/test').Page;
type Ring = { x: number; y: number; z: number; yaw: number };
type Lk = {
  quests: { quests: { id: string; objectives: { id: string; done: boolean }[] }[] };
  gull: { state: Record<string, unknown> };
  rings: { def: { id: string }; rings: Ring[]; next: number; finished: boolean }[];
  cam: { camera: { position: { set(x: number, y: number, z: number): void }; lookAt(x: number, y: number, z: number): void } };
};
const lk = <T, A = undefined>(page: Page, fn: (l: Lk, a: A) => T, arg?: A) =>
  page.evaluate(([src, a]) => new Function('l', 'a', `return (${src})(l, a)`)((window as unknown as { __lokki: Lk }).__lokki, a), [fn.toString(), arg] as [string, unknown]) as Promise<Awaited<T>>;

test('Ring Lab: flying through the slalom rings in order ticks the to-do', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'low', tutorialDone: true })));
  await page.goto('/?level=ring-lab&play');
  await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
  const rings = await lk(page, (l) => l.rings.find((r) => r.def.id === 'slalom')!.rings);
  expect(rings.length).toBe(6);
  // the sim starts slowly in a software-rendered browser: wait until it runs
  await lk(page, (l) => { Object.assign(l.gull.state, { y: 30, vy: -1, mode: 'air' }); return 0; });
  await expect.poll(() => lk(page, (l) => (l.gull.state.y as number) < 29.9), { timeout: 60_000 }).toBe(true);
  for (const [i, g] of rings.entries()) {
    // a metre and a half in front of the ring (along its normal), held until a step has run, then behind it
    const put = (side: number) => lk(page, (l, a) => { Object.assign(l.gull.state, { x: a.g.x - Math.sin(a.g.yaw) * a.side * 1.5, y: a.g.y, z: a.g.z - Math.cos(a.g.yaw) * a.side * 1.5, vx: 0, vy: 0, vz: 0, mode: 'air' }); return 0; }, { g, side });
    await put(1);
    await expect.poll(async () => { const y = await lk(page, (l) => l.gull.state.y as number); if (y === g.y) return false; await put(1); return true; }, { timeout: 20_000 }).toBe(true);
    await put(-1);
    await expect.poll(() => lk(page, (l) => l.rings.find((r) => r.def.id === 'slalom')!.next), { timeout: 20_000 }).toBe(i + 1);
  }
  const done = await lk(page, (l) => l.quests.quests.find((q) => q.id === 'rings')!.objectives.find((o) => o.id === 'slalom')!.done);
  expect(done).toBe(true);
  // a look at the timed course from behind its first ring
  await lk(page, (l) => { const r = l.rings.find((x) => x.def.id === 'dip')!.rings; Object.assign(l.gull.state, { x: r[0].x - 8, y: r[0].y + 2, z: r[0].z, vx: 0, vy: 0, vz: 0, mode: 'air' }); return 0; });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'tests/__screenshots__/ring-lab.png' });
  expect(errors).toEqual([]);
});
