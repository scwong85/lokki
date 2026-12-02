import { expect, test } from '@playwright/test';

type Page = import('@playwright/test').Page;
type Lk = {
  quests: { quests: { id: string; objectives: { id: string; done: boolean }[] }[]; onEvent(e: string): unknown };
  gull: { state: Record<string, unknown> };
  npcs: { npcs: { name?: string; x: number; z: number; heading: number }[] };
  strikePose: (k: string) => void;
};
const lk = <T, A = undefined>(page: Page, fn: (l: Lk, a: A) => T, arg?: A) =>
  page.evaluate(([src, a]) => new Function('l', 'a', `return (${src})(l, a)`)((window as unknown as { __lokki: Lk }).__lokki, a), [fn.toString(), arg] as [string, unknown]) as Promise<Awaited<T>>;

test('2.2: a pose in the busker fan\'s photo ticks the row (once the warm-up is served)', async ({ page }) => {
  test.setTimeout(400_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'low', tutorialDone: true })));
  await page.goto('/?level=a2s2&play');
  await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
  await lk(page, (l) => { l.quests.onEvent('photo:class:pose'); l.quests.onEvent('photo:couple'); return 0; });
  const info = await lk(page, (l) => l.npcs.npcs.find((n) => n.name === 'Busker'));
  console.log('busker', JSON.stringify(info));
  const done = () => lk(page, (l) => l.quests.quests.find((q) => q.id === 'picnic')!.objectives.find((o) => o.id === 'busker')!.done);
  for (let i = 0; i < 150 && !(await done()); i++) {
    // stand 3 m in front of her (she faces the statue, to the west) and keep posing
    await lk(page, (l, a) => { const n = l.npcs.npcs.find((m) => m.name === 'Busker')!; Object.assign(l.gull.state, { x: n.x - 3, y: 1.0, z: n.z, vx: 0, vy: 0, vz: 0, mode: 'air' }); l.strikePose(a); return 0; }, ['wave', 'laugh', 'point', 'facepalm'][i % 4]);
    await page.waitForTimeout(400);
  }
  expect(await done()).toBe(true);
  expect(errors).toEqual([]);
});
