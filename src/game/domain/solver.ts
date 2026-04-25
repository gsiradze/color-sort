import { applyPour, canPour, canonicalKey, isSolved, topRun } from './rules';
import type { LevelState, Move } from './types';

export interface SolveResult {
  readonly solved: boolean;
  readonly moves: number;
  readonly path: readonly Move[] | null;
}

interface SolveOptions {
  readonly maxDepth?: number;
  readonly maxVisited?: number;
}

export function solve(
  initial: LevelState,
  capacity: number,
  options: SolveOptions = {},
): SolveResult {
  const maxDepth = options.maxDepth ?? 40;
  const maxVisited = options.maxVisited ?? 250_000;

  if (isSolved(initial, capacity)) return { solved: true, moves: 0, path: [] };

  interface Node {
    readonly state: LevelState;
    readonly depth: number;
    readonly parent: number;
    readonly move: Move | null;
  }

  const nodes: Node[] = [{ state: initial, depth: 0, parent: -1, move: null }];
  const visited = new Map<string, number>();
  visited.set(canonicalKey(initial), 0);

  let head = 0;
  while (head < nodes.length) {
    if (visited.size > maxVisited) break;
    const node = nodes[head++]!;
    if (node.depth >= maxDepth) continue;

    const moves = enumerateMoves(node.state, capacity);
    for (const m of moves) {
      const result = applyPour(node.state, m.from, m.to, capacity);
      if (!result) continue;
      const key = canonicalKey(result.next);
      if (visited.has(key)) continue;
      visited.set(key, node.depth + 1);
      const idx = nodes.length;
      nodes.push({
        state: result.next,
        depth: node.depth + 1,
        parent: head - 1,
        move: result.move,
      });
      if (isSolved(result.next, capacity)) {
        const path: Move[] = [];
        let cur = idx;
        while (cur !== -1 && nodes[cur]!.move) {
          path.unshift(nodes[cur]!.move!);
          cur = nodes[cur]!.parent;
        }
        return { solved: true, moves: path.length, path };
      }
    }
  }

  return { solved: false, moves: -1, path: null };
}

interface CandidateMove {
  readonly from: number;
  readonly to: number;
}

function enumerateMoves(state: LevelState, capacity: number): readonly CandidateMove[] {
  const out: CandidateMove[] = [];
  const n = state.length;
  // Empty-can dedupe: all empty cans are interchangeable, so only allow pouring
  // into the first empty found. Cuts branching dramatically.
  let firstEmpty = -1;
  for (let i = 0; i < n; i++) if (state[i]!.length === 0) { firstEmpty = i; break; }

  for (let from = 0; from < n; from++) {
    const src = state[from]!;
    if (src.length === 0) continue;
    const run = topRun(src);
    // Source already solid AND pouring into an empty is a no-op (same shape).
    const srcSolidFull = run === src.length;
    for (let to = 0; to < n; to++) {
      if (to === from) continue;
      const dst = state[to]!;
      if (dst.length === 0) {
        if (to !== firstEmpty) continue;
        if (srcSolidFull) continue;
      }
      if (canPour(state, from, to, capacity)) out.push({ from, to });
    }
  }
  return out;
}

/**
 * One-move hint: the first move of an optimal solution from `state`.
 * Returns null if the state is already solved or the solver can't find a
 * solution within a tight budget.
 */
export function getHint(state: LevelState, capacity: number): Move | null {
  const result = solve(state, capacity, { maxDepth: 24, maxVisited: 120_000 });
  if (!result.solved || !result.path || result.path.length === 0) return null;
  return result.path[0]!;
}

export function hasNonTrivialWork(state: LevelState, capacity: number): boolean {
  for (const can of state) {
    if (can.length === 0) continue;
    if (can.length === capacity) {
      const c = can[0]!;
      let solid = true;
      for (let i = 1; i < can.length; i++) if (can[i] !== c) { solid = false; break; }
      if (solid) continue;
    }
    return true;
  }
  return false;
}
