import { expect, test } from '@playwright/test';

type Page = import('@playwright/test').Page;
type Lk = {
  quests: { quests: { id: string; status: string; objectives: { id: string; done: boolean }[] }[]; onEvent(e: string): unknown };
  gull: { state: Record<string, unknown> };
  roost: { members: string[] } | null;
  gangRun: { t: number; seconds: number } | null;
  callGang(): void;
  fire(e: string): void;
  saveData(): { recruits: string[] };
};
const lk = <T, A = undefined>(page: Page, fn: (l: Lk, a: A) => T, arg?: A) =>
  page.evaluate(([src, a]) => new Function('l', 'a', `return (${src})(l, a)`)((window as unknown as { __lokki: Lk }).__lokki, a), [fn.toString(), arg] as [string, unknown]) as Promise<Awaited<T>>;

test('Gang Lab: two wishes recruit two gulls for good, the horn calls the havoc, and it clears the level', async ({ page }) => {
  test.setTimeout(400_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'low', tutorialDone: true })));
  await page.goto('/?level=gang-lab&play');
  await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
  // too early: the horn does nothing yet
  await lk(page, (l) => { l.callGang(); return 0; });
  expect(await lk(page, (l) => !!l.gangRun)).toBe(false);
  // a look at the roost with its two candidates
  await lk(page, (l) => { Object.assign(l.gull.state, { x: -210, y: 9, z: -66, vx: 0, vy: 0, vz: 0, mode: 'air', heading: Math.PI / 2 }); return 0; });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'tests/__screenshots__/gang-roost.png' });
  await lk(page, (l) => { l.fire('gift:henri'); l.fire('rings:slalom'); return 0; });
  await expect.poll(() => lk(page, (l) => l.roost!.members.length), { timeout: 30_000 }).toBe(2);
  expect((await lk(page, (l) => l.saveData().recruits)).sort()).toEqual(['henri', 'sirkku']);
  await lk(page, (l) => { l.callGang(); return 0; });
  expect(await lk(page, (l) => !!l.gangRun)).toBe(true);
  await expect.poll(() => lk(page, (l) => l.gangRun?.t ?? 0), { timeout: 120_000 }).toBeGreaterThan(5);
  await page.screenshot({ path: 'tests/__screenshots__/gang-havoc.png' });
  await expect.poll(() => lk(page, (l) => l.quests.quests.find((q) => q.id === 'havoc')!.status), { timeout: 240_000, intervals: [1000] }).toBe('won');
  expect(errors).toEqual([]);
});
