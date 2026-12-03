import { expect, test } from '@playwright/test';

const SHOTS: [string, string][] = [
  ['pastel', '/?level=a2s2&play&look=pastel'],
  ['pixel-540', '/?level=a2s2&play&look=pixel'],
  ['pixel-400', '/?level=a2s2&play&look=pixel&lines=400'],
  ['pixel-270', '/?level=a2s2&play&look=pixel&lines=270'],
];

for (const [name, url] of SHOTS) {
  test(`pixel look: ${name} renders without errors`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'high', tutorialDone: true })));
    await page.goto(url);
    await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `tests/__screenshots__/look-${name}.png` });
    expect(errors.filter((e) => !/favicon/.test(e))).toEqual([]);
  });
}
