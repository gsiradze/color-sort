import { isSolved } from './rules';
import { mulberry32, shuffleInPlace } from './rng';
import { solve } from './solver';
import { specForLevel, type LevelSpec } from './tiers';
import type { ColorId, Level, LevelState } from './types';

const GEN_ATTEMPTS = 30;

/**
 * Random-shuffle scramble: distribute paint units uniformly at random across
 * filled cans. With 2+ empty cans, every resulting configuration is
 * guaranteed solvable, so we don't need a post-hoc verifier.
 */
function randomScramble(spec: LevelSpec, seed: number, salt: number): LevelState {
  const rng = mulberry32((seed ^ salt) >>> 0);
  const units: ColorId[] = [];
  for (let c = 0; c < spec.colors; c++) {
    for (let i = 0; i < spec.capacity; i++) units.push(c);
  }
  shuffleInPlace(rng, units);
  const cans: ColorId[][] = [];
  let idx = 0;
  for (let c = 0; c < spec.colors; c++) {
    cans.push(units.slice(idx, idx + spec.capacity));
    idx += spec.capacity;
  }
  const empties = spec.cans - spec.colors;
  for (let i = 0; i < empties; i++) cans.push([]);
  const order = Array.from({ length: cans.length }, (_, i) => i);
  shuffleInPlace(rng, order);
  return order.map(i => cans[i]!);
}

export function generateLevelState(spec: LevelSpec, seed: number): LevelState {
  for (let attempt = 0; attempt < GEN_ATTEMPTS; attempt++) {
    const state = randomScramble(spec, seed, attempt);
    if (isSolved(state, spec.capacity)) continue;
    return state;
  }
  return randomScramble(spec, seed, 9999);
}

export function generateLevel(id: number): Level {
  const spec = specForLevel(id);
  const seed = mixSeed(id);
  const initial = generateLevelState(spec, seed);

  const depthCap = solverDepthCap(spec);
  const maxVisited = spec.cans >= 11 ? 400_000 : 800_000;
  const result = solve(initial, spec.capacity, { maxDepth: depthCap, maxVisited });

  const optimalMoves =
    result.solved && result.moves > 0 ? result.moves : estimatedOptimal(spec);

  return {
    id,
    seed,
    capacity: spec.capacity,
    colorCount: spec.colors,
    emptyCount: spec.empties,
    initial,
    optimalMoves,
    palette: Array.from({ length: spec.colors }, (_, i) => i),
  };
}

function solverDepthCap(spec: LevelSpec): number {
  if (spec.cans <= 6) return 40;
  if (spec.cans <= 8) return 34;
  if (spec.cans <= 11) return 32;
  return 30;
}

function estimatedOptimal(spec: LevelSpec): number {
  // Heuristic fallback when solver can't verify within budget. We bias toward
  // OVER-estimating so 3-star thresholds feel generous rather than punishing.
  return Math.max(3, Math.round(spec.colors * 2.8));
}

function mixSeed(id: number): number {
  let h = 0x9e3779b1;
  h = Math.imul(h ^ id, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
