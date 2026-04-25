import { describe, expect, it } from 'vitest';
import { mulberry32, randInt, shuffleInPlace } from '../rng';

describe('rng', () => {
  it('produces identical sequences for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 1000; i++) expect(a()).toBe(b());
  });

  it('produces different sequences for different seeds', () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    let differences = 0;
    for (let i = 0; i < 64; i++) if (a() !== b()) differences += 1;
    expect(differences).toBeGreaterThan(32);
  });

  it('randInt stays in range', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 500; i++) {
      const v = randInt(r, 3, 10);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThan(10);
    }
  });

  it('shuffleInPlace permutes deterministically', () => {
    const a = shuffleInPlace(mulberry32(11), [1, 2, 3, 4, 5, 6, 7, 8]);
    const b = shuffleInPlace(mulberry32(11), [1, 2, 3, 4, 5, 6, 7, 8]);
    expect(a).toEqual(b);
    expect(a.sort()).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
});
