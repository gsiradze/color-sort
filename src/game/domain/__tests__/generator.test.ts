import { describe, expect, it } from 'vitest';
import { generateLevel } from '../generator';
import { isSolved } from '../rules';
import { hasNonTrivialWork } from '../solver';

describe('generator', () => {
  it('is deterministic — same id yields identical level', () => {
    const a = generateLevel(1);
    const b = generateLevel(1);
    expect(a).toEqual(b);
    const c = generateLevel(42);
    const d = generateLevel(42);
    expect(c).toEqual(d);
  });

  it('early levels are non-trivial and unsolved at start', () => {
    for (let id = 1; id <= 40; id++) {
      const lvl = generateLevel(id);
      expect(isSolved(lvl.initial, lvl.capacity)).toBe(false);
      expect(hasNonTrivialWork(lvl.initial, lvl.capacity)).toBe(true);
    }
  });

  it('has positive optimalMoves', () => {
    for (const id of [1, 5, 20, 40]) {
      const lvl = generateLevel(id);
      expect(lvl.optimalMoves).toBeGreaterThan(0);
    }
  });

  it('uses only declared colors', () => {
    const lvl = generateLevel(7);
    for (const can of lvl.initial) {
      for (const c of can) {
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(lvl.colorCount);
      }
    }
  });

  it('can count matches spec', () => {
    const lvl = generateLevel(5);
    const nonEmpty = lvl.initial.filter(c => c.length > 0).length;
    const empty = lvl.initial.length - nonEmpty;
    expect(empty).toBeGreaterThanOrEqual(1);
  });
});
