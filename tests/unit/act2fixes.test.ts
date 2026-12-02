import { describe, expect, it } from 'vitest';
import { DING_DONG_V2 } from '../../src/data/levels/dingDong';

describe('M137 2.3 fixes', () => {
  it('a splat under the bell makes the grannies drop their buns', () => {
    const r = (DING_DONG_V2.reactions ?? []).find((x) => x.on === 'bellPoop');
    expect(r?.drops?.role).toBe('granny');
  });
});
