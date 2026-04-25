import { describe, expect, it } from 'vitest';
import { computeStars } from '../stars';

describe('computeStars', () => {
  it('3 stars when within 1.25x optimal', () => {
    expect(computeStars(5, 5)).toBe(3);
    expect(computeStars(6, 5)).toBe(3); // 6 <= 6.25
    expect(computeStars(7, 5)).toBe(2); // 7 > 6.25
  });

  it('2 stars when within 2x optimal', () => {
    expect(computeStars(10, 5)).toBe(2);
    expect(computeStars(11, 5)).toBe(1);
  });

  it('1 star as floor', () => {
    expect(computeStars(100, 5)).toBe(1);
  });

  it('optimal=0 edge: always 3', () => {
    expect(computeStars(0, 0)).toBe(3);
  });
});
