import { LEVELS } from './levels.generated';
import type { Level } from './types';

export const LEVEL_COUNT = LEVELS.length;

export function getLevel(id: number): Level | null {
  if (id < 1 || id > LEVELS.length) return null;
  return LEVELS[id - 1] ?? null;
}

export function requireLevel(id: number): Level {
  const l = getLevel(id);
  if (!l) throw new Error(`Level ${id} not found`);
  return l;
}

export { LEVELS };
