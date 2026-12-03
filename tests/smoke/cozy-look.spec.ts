import { expect, test } from '@playwright/test';

for (const [name, level] of [['noon', 'a2s2'], ['night', 'night-market']]) {
  test(`cozy look: ${name} renders without errors`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'high', tutorialDone: true })));
    await page.goto(`/?level=${level}&play&look=cozy`);
    await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
    await page.evaluate(() => { const g = (window as unknown as { __lokki: { gull: { state: Record<string, number | string> } } }).__lokki.gull.state; Object.assign(g, { y: (g.y as number) + 30, vx: 0, vy: 0, vz: -9, mode: 'air' }); });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `tests/__screenshots__/cozy-${name}.png` });
    expect(errors.filter((e) => !/favicon/.test(e))).toEqual([]);
  });
}
