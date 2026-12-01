import { expect, test } from '@playwright/test';

type Page = import('@playwright/test').Page;
type Lk = {
  gate: { arc: number; stage: number } | null;
  quests: { quests: { id: string; objectives: { id: string; done: boolean }[] }[] };
  gull: { state: Record<string, unknown> };
  strikePose: (k: string) => void;
};
const L = (page: Page) => <T, A = undefined>(fn: (l: Lk, a: A) => T, arg?: A) =>
  page.evaluate(([src, a]) => new Function('l', 'a', `return (${src})(l, a)`)((window as unknown as { __lokki: Lk }).__lokki, a), [fn.toString(), arg] as [string, unknown]) as Promise<Awaited<T>>;
const open = async (page: Page, id: string) => {
  await page.addInitScript(() => localStorage.setItem('lokki-options-v1', JSON.stringify({ graphics: 'low', tutorialDone: true })));
  await page.goto(`/?level=${id}&play`);
  await page.waitForFunction(() => (window as unknown as { __lokkiReady?: boolean }).__lokkiReady === true, null, { timeout: 120_000 });
  return L(page);
};
const done = (l: ReturnType<typeof L>, q: string, o: string) => l((x, a) => x.quests.quests.find((m) => m.id === a![0])!.objectives.find((m) => m.id === a![1])!.done, [q, o] as never);

test('stage 2.1 The Great Downhill: six rows and the finale; the round things roll down their lanes into their targets', async ({ page }) => {
  test.setTimeout(360_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const l = await open(page, 'a2s1');
  expect(await l((x) => x.gate)).toEqual({ arc: 2, stage: 1 });
  expect(await l((x) => x.quests.quests.map((q) => q.id))).toEqual(['picnic', 'downhill']);
  // the two round things start where their owners are; set them down at the top of their lanes and give them a push
  const roll = (tag: string, x: number) => page.evaluate(([t, px]) => {
    const k = (window as unknown as { __lokki: { interaction: { props: { props: { tag?: string; heldBy: number | null; body: { setTranslation(v: object, w: boolean): void; setLinvel(v: object, w: boolean): void } }[]; release(p: unknown, v: object): void } } } }).__lokki;
    const p = k.interaction.props.props.find((q) => q.tag === t)!;
    if (p.heldBy !== null) { k.interaction.props.release(p, { x: 0, y: 0, z: 0 }); p.heldBy = null; } // out of the owner's hand
    p.body.setTranslation({ x: px, y: 7.6, z: -345 }, true);
    p.body.setLinvel({ x: 0, y: 0, z: 1.2 }, true);
  }, [tag, x] as [string, number]);
  await roll('familyCheese', -146.8);
  await roll('kidBall', -166.2);
  const where = (tag: string) => page.evaluate((t) => {
    const k = (window as unknown as { __lokki: { interaction: { props: { props: { tag?: string; cur: { p: { x: number; y: number; z: number } } }[] } } } }).__lokki;
    return k.interaction.props.props.find((q) => q.tag === t)!.cur.p;
  }, tag);
  // the zones at the foot of the steps (z -325.5 to -319): the cheese in the right-hand lane, the ball in the left-hand one
  await expect.poll(async () => { const p = await where('familyCheese'); return p.z > -325.5 && p.z < -319 && Math.abs(p.x + 146.8) < 3.2; }, { timeout: 120_000, intervals: [1000] }).toBe(true);
  await expect.poll(async () => { const p = await where('kidBall'); return p.z > -325.5 && p.z < -319 && Math.abs(p.x + 166.2) < 3.2; }, { timeout: 120_000, intervals: [1000] }).toBe(true);
  expect(errors).toEqual([]);
});

test('stage 2.2 Say Pigeon!: a pose at the click ruins the photo and ticks the first step', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const l = await open(page, 'say-pigeon-v1');
  expect(await l((x) => x.gate)).toEqual({ arc: 2, stage: 2 });
  expect(await l((x) => x.quests.quests.map((q) => q.id))).toEqual(['photos', 'caps', 'shutterbug']);
  // stand in front of the photographer's phone and keep posing until the click comes
  for (let i = 0; i < 120 && !(await done(l, 'photos', 'one')); i++) {
    await l((x) => { Object.assign(x.gull.state, { x: -156.5, y: 1.0, z: -311.8, vx: 0, vy: 0, vz: 0, mode: 'air' }); x.strikePose('wave'); return 0; });
    await page.waitForTimeout(400);
  }
  expect(await done(l, 'photos', 'one')).toBe(true);
  expect(errors).toEqual([]);
});

test('stage 2.3 Ding Dong: the bell ticks the first step', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const l = await open(page, 'ding-dong-v1');
  expect(await l((x) => x.gate)).toEqual({ arc: 2, stage: 3 });
  expect(await l((x) => x.quests.quests.map((q) => q.id))).toEqual(['bell', 'lunch', 'bellsplat']);
  await l((x) => { (x as unknown as { ringBell: () => void }).ringBell(); return 0; });
  expect(await done(l, 'bell', 'wait')).toBe(true);
  expect(await done(l, 'bellsplat', 'wait')).toBe(true);
  expect(errors).toEqual([]);
});

test('stage 2.4 Turf War: the pigeons are there and the captain\'s cap works', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const l = await open(page, 'turf-war-v1');
  expect(await l((x) => x.gate)).toEqual({ arc: 2, stage: 4 });
  expect(await l((x) => x.quests.quests.map((q) => q.id))).toEqual(['forgive', 'wardrobe', 'captainchain']);
  await l((x) => { Object.assign(x.gull.state, { x: -148, y: 0.5, z: -288.8, vx: 0, vy: 0, vz: 0, mode: 'ground' }); return 0; });
  expect(await l((x) => (x as unknown as { peckNow: () => boolean }).peckNow())).toBe(true);
  expect(errors).toEqual([]);
});

test('stage 2.5 The Key to the City: all the pieces are in the square', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const l = await open(page, 'key-v1');
  expect(await l((x) => x.gate)).toEqual({ arc: 2, stage: 5 });
  expect(await l((x) => x.quests.quests.map((q) => q.id))).toEqual(['ceremony', 'shhh', 'screen']);
  const have = await l((x) => { const k = x as unknown as { gang: unknown; tram: unknown; bell: unknown; npcs: { npcs: { role: string }[] } }; return { gang: !!k.gang, tram: !!k.tram, roles: [...new Set(k.npcs.npcs.map((n) => n.role))].sort() }; });
  expect(have.gang && have.tram).toBe(true);
  expect(have.roles).toEqual(expect.arrayContaining(['librarian', 'mayor', 'conductor', 'student', 'selfie']));
  expect(errors).toEqual([]);
});
