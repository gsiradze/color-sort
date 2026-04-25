import { describe, expect, it } from 'vitest';
import { applyPour, isSolved } from '../rules';
import { solve } from '../solver';

const CAP = 4;

describe('solver', () => {
  it('returns moves=0 for already solved state', () => {
    const r = solve([[1, 1, 1, 1], [2, 2, 2, 2], []], CAP);
    expect(r.solved).toBe(true);
    expect(r.moves).toBe(0);
  });

  it('solves a one-move puzzle', () => {
    // Pour single 1 from can 2 onto can 1 to finish it off.
    const r = solve([[2, 2, 2, 2], [1, 1, 1], [1], []], CAP);
    expect(r.solved).toBe(true);
    expect(r.moves).toBe(1);
  });

  it('solves a simple swap puzzle in a few moves', () => {
    // [1,2,1,2] [2,1,2,1] [] -> minimum ≥ 4
    const r = solve([[1, 2, 1, 2], [2, 1, 2, 1], [], []], CAP, { maxDepth: 20 });
    expect(r.solved).toBe(true);
    expect(r.path).not.toBeNull();

    // Verify path actually solves.
    let state = [[1, 2, 1, 2], [2, 1, 2, 1], [], []];
    for (const m of r.path!) {
      const next = applyPour(state, m.from, m.to, CAP);
      expect(next).not.toBeNull();
      state = next!.next as number[][];
    }
    expect(isSolved(state, CAP)).toBe(true);
  });

  it('returns unsolved when depth bound too low', () => {
    const r = solve([[1, 2, 1, 2], [2, 1, 2, 1], [], []], CAP, { maxDepth: 1 });
    expect(r.solved).toBe(false);
  });
});
