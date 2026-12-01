import { expect, test } from '@playwright/test';

type Page = import('@playwright/test').Page;
type Lk = { gate: { arc: number; stage: number } | null; quests: { quests: { id: string; objectives: { id: string; done: boolean }[] }[] }; npcs: { npcs: { role: string; name?: string }[] }; runLog: { entries?: unknown } };
const open = async (page: Page, id: string) => {
  await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'low', tutorialDone: true })));
  await page.goto(`/?level=${id}&play`);
  await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
};
const lk = <T>(page: Page, fn: (l: Lk) => T) => page.evaluate((src) => new Function('l', `return (${src})(l)`)((window as unknown as { __lokki: Lk }).__lokki), fn.toString()) as Promise<T>;

/** M132 to M135: the rebuilt Act 2 stages 2.2 to 2.5 load, have their quests and cast, and run without errors for a few seconds. */
for (const [id, quests, role] of [['a2s2', ['picnic', 'grand'], 'selfie'], ['a2s3', ['picnic', 'strike'], 'granny'], ['a2s4', ['picnic', 'peace'], 'hardhat'], ['a2s5', ['picnic', 'encore'], 'mayor']] as const) {
  test(`stage ${id} loads with its quests and cast and runs without errors`, async ({ page }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await open(page, id);
    expect(await lk(page, (l) => l.quests.quests.map((q) => q.id))).toEqual([...quests]);
    await page.waitForTimeout(4000);
    const roles = await lk(page, (l) => l.npcs.npcs.map((n) => n.role));
    expect(roles).toContain(role);
    expect(errors).toEqual([]);
  });
}
