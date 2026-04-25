import { describe, expect, it } from 'vitest';
import {
  applyPour,
  canPour,
  canonicalKey,
  isSolved,
  topColor,
  topRun,
  undoMove,
} from '../rules';

const CAP = 4;

describe('rules', () => {
  it('topColor / topRun on canonical cans', () => {
    expect(topColor([])).toBeNull();
    expect(topColor([1, 2, 3])).toBe(3);
    expect(topRun([])).toBe(0);
    expect(topRun([1, 1, 1, 1])).toBe(4);
    expect(topRun([1, 2, 2])).toBe(2);
    expect(topRun([1, 2, 3])).toBe(1);
  });

  it('canPour enforces basic rules', () => {
    const state = [[1, 1], [2], []];
    expect(canPour(state, 0, 1, CAP)).toBe(false); // top colors differ
    expect(canPour(state, 0, 2, CAP)).toBe(true); // empty dst
    expect(canPour(state, 1, 0, CAP)).toBe(false); // top colors differ (1 vs 2)
    expect(canPour(state, 0, 0, CAP)).toBe(false); // same can
    expect(canPour([[], [1]], 0, 1, CAP)).toBe(false); // empty src
    expect(canPour([[1, 1, 1, 1], [2]], 1, 0, CAP)).toBe(false); // dst full
  });

  it('applyPour moves the full same-color run', () => {
    const r = applyPour([[1, 1, 1], [1]], 0, 1, CAP);
    expect(r).not.toBeNull();
    expect(r!.next).toEqual([[], [1, 1, 1, 1]]);
    expect(r!.move).toEqual({ from: 0, to: 1, count: 3, color: 1 });
  });

  it('applyPour respects destination capacity', () => {
    const r = applyPour([[1, 1, 1], [1, 1]], 0, 1, CAP);
    expect(r).not.toBeNull();
    // Only 2 fit. count=2.
    expect(r!.next).toEqual([[1], [1, 1, 1, 1]]);
    expect(r!.move.count).toBe(2);
  });

  it('applyPour only moves top-run, not deeper layers', () => {
    const r = applyPour([[1, 2, 2], [2]], 0, 1, CAP);
    expect(r).not.toBeNull();
    expect(r!.next).toEqual([[1], [2, 2, 2]]);
    expect(r!.move.count).toBe(2);
  });

  it('applyPour returns null for invalid moves', () => {
    expect(applyPour([[1], [2]], 0, 1, CAP)).toBeNull();
    expect(applyPour([[], [1]], 0, 1, CAP)).toBeNull();
  });

  it('undoMove restores prior state', () => {
    const before = [[1, 2, 2], [2]];
    const r = applyPour(before, 0, 1, CAP)!;
    const restored = undoMove(r.next, r.move, CAP);
    expect(restored).toEqual(before);
  });

  it('isSolved recognizes solved states', () => {
    expect(isSolved([[1, 1, 1, 1], [2, 2, 2, 2], []], CAP)).toBe(true);
    expect(isSolved([[1, 1, 1], [2, 2, 2, 2]], CAP)).toBe(false); // partial
    expect(isSolved([[1, 2], [2, 1]], CAP)).toBe(false);
    expect(isSolved([[], []], CAP)).toBe(true);
  });

  it('canonicalKey ignores can order', () => {
    expect(canonicalKey([[1, 2], [3]])).toBe(canonicalKey([[3], [1, 2]]));
    expect(canonicalKey([[1, 2], [3]])).not.toBe(canonicalKey([[2, 1], [3]]));
  });
});
