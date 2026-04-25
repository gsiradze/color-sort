import { generateLevelState } from './generator';
import { solve } from './solver';
import type { LevelSpec } from './tiers';
import type { Level } from './types';

const DAILY_SPEC: LevelSpec = {
  cans: 8,
  colors: 6,
  empties: 2,
  targetPours: 14,
  capacity: 4,
};

export function todayKey(now: Date = new Date()): string {
  return keyFromDate(now);
}

export function keyFromDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dateFromKey(key: string): Date {
  const [yStr, mStr, dStr] = key.split('-');
  return new Date(Number(yStr), Number(mStr) - 1, Number(dStr));
}

export function previousDayKey(key: string): string {
  const date = dateFromKey(key);
  date.setDate(date.getDate() - 1);
  return keyFromDate(date);
}

export function nextDayKey(key: string): string {
  const date = dateFromKey(key);
  date.setDate(date.getDate() + 1);
  return keyFromDate(date);
}

export function seedFromKey(key: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function generateDaily(key: string): Level {
  const seed = seedFromKey(key);
  const initial = generateLevelState(DAILY_SPEC, seed);
  const result = solve(initial, DAILY_SPEC.capacity, {
    maxDepth: DAILY_SPEC.targetPours + 2,
    maxVisited: 250_000,
  });
  const optimalMoves = result.solved && result.moves > 0 ? result.moves : DAILY_SPEC.targetPours;
  return {
    id: seed,
    seed,
    capacity: DAILY_SPEC.capacity,
    colorCount: DAILY_SPEC.colors,
    emptyCount: DAILY_SPEC.empties,
    initial,
    optimalMoves,
    palette: Array.from({ length: DAILY_SPEC.colors }, (_, i) => i),
  };
}

export function dailyStarsFromMoves(moves: number): 1 | 2 | 3 {
  if (moves <= DAILY_SPEC.targetPours * 1.2) return 3;
  if (moves <= DAILY_SPEC.targetPours * 1.8) return 2;
  return 1;
}

export interface MonthCalendar {
  readonly year: number;
  readonly month: number; // 0-indexed
  readonly monthName: string;
  readonly weeks: readonly (readonly (string | null)[])[]; // 7-col × N-row grid of day keys
}

/**
 * Build a Monday-start 7-col calendar for the month of `ref`. Cells outside
 * the month are `null` so the UI can render placeholders.
 */
export function monthCalendar(ref: Date = new Date()): MonthCalendar {
  const year = ref.getFullYear();
  const month = ref.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const firstDow = (first.getDay() + 6) % 7; // 0 = Mon
  const daysInMonth = last.getDate();
  const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7;
  const flat: (string | null)[] = [];
  for (let i = 0; i < totalCells; i++) {
    const day = i - firstDow + 1;
    flat.push(day >= 1 && day <= daysInMonth ? keyFromDate(new Date(year, month, day)) : null);
  }
  const weeks: (string | null)[][] = [];
  for (let w = 0; w < flat.length; w += 7) weeks.push(flat.slice(w, w + 7));
  return {
    year,
    month,
    monthName: first.toLocaleString('en', { month: 'long' }),
    weeks,
  };
}

export function dayNumberFromKey(key: string): number {
  return Number(key.split('-')[2]);
}
