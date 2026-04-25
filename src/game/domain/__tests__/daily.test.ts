import { describe, expect, it } from 'vitest';
import {
  dailyStarsFromMoves,
  keyFromDate,
  nextDayKey,
  previousDayKey,
  seedFromKey,
  todayKey,
} from '../daily';

describe('daily keys', () => {
  it('keyFromDate and todayKey produce YYYY-MM-DD', () => {
    expect(keyFromDate(new Date(2026, 0, 9))).toBe('2026-01-09');
    expect(todayKey(new Date(2026, 11, 31))).toBe('2026-12-31');
  });

  it('previousDayKey / nextDayKey roll over months', () => {
    expect(previousDayKey('2026-03-01')).toBe('2026-02-28');
    expect(nextDayKey('2026-02-28')).toBe('2026-03-01');
  });

  it('seedFromKey is deterministic', () => {
    expect(seedFromKey('2026-04-24')).toBe(seedFromKey('2026-04-24'));
    expect(seedFromKey('2026-04-24')).not.toBe(seedFromKey('2026-04-25'));
  });

  it('dailyStarsFromMoves boundaries', () => {
    expect(dailyStarsFromMoves(1)).toBe(3);
    expect(dailyStarsFromMoves(99)).toBe(1);
  });
});
