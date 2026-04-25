import type { CanState, ColorId, LevelState, Move } from './types';

export function topColor(can: CanState): ColorId | null {
  return can.length === 0 ? null : can[can.length - 1]!;
}

export function topRun(can: CanState): number {
  if (can.length === 0) return 0;
  const c = can[can.length - 1]!;
  let n = 1;
  for (let i = can.length - 2; i >= 0; i--) {
    if (can[i] !== c) break;
    n += 1;
  }
  return n;
}

export function canPour(
  state: LevelState,
  from: number,
  to: number,
  capacity: number,
): boolean {
  if (from === to) return false;
  const src = state[from];
  const dst = state[to];
  if (!src || !dst) return false;
  if (src.length === 0) return false;
  if (dst.length >= capacity) return false;
  const srcTop = src[src.length - 1]!;
  if (dst.length === 0) return true;
  return dst[dst.length - 1] === srcTop;
}

export function applyPour(
  state: LevelState,
  from: number,
  to: number,
  capacity: number,
): { readonly next: LevelState; readonly move: Move } | null {
  if (!canPour(state, from, to, capacity)) return null;
  const src = state[from]!;
  const dst = state[to]!;
  const color = src[src.length - 1]!;
  const available = topRun(src);
  const space = capacity - dst.length;
  const count = Math.min(available, space);
  const nextSrc = src.slice(0, src.length - count);
  const nextDst = dst.slice();
  for (let i = 0; i < count; i++) nextDst.push(color);
  const next = state.map((c, i) => (i === from ? nextSrc : i === to ? nextDst : c));
  return { next, move: { from, to, count, color } };
}

export function applyPourUnchecked(
  state: LevelState,
  from: number,
  to: number,
  count: number,
  color: ColorId,
): LevelState {
  const nextSrc = state[from]!.slice(0, state[from]!.length - count);
  const nextDst = state[to]!.slice();
  for (let i = 0; i < count; i++) nextDst.push(color);
  return state.map((c, i) => (i === from ? nextSrc : i === to ? nextDst : c));
}

export function undoMove(state: LevelState, move: Move, capacity: number): LevelState {
  // Reverse: move `count` layers of `color` from `to` back to `from`.
  const dst = state[move.to]!;
  const src = state[move.from]!;
  if (src.length + move.count > capacity) throw new Error('undo overflow');
  const nextDst = dst.slice(0, dst.length - move.count);
  const nextSrc = src.slice();
  for (let i = 0; i < move.count; i++) nextSrc.push(move.color);
  return state.map((c, i) => (i === move.from ? nextSrc : i === move.to ? nextDst : c));
}

export function isSolved(state: LevelState, capacity: number): boolean {
  for (const can of state) {
    if (can.length === 0) continue;
    if (can.length !== capacity) return false;
    const c = can[0]!;
    for (let i = 1; i < can.length; i++) if (can[i] !== c) return false;
  }
  return true;
}

export function canonicalKey(state: LevelState): string {
  const parts = state.map(can => can.join(','));
  parts.sort();
  return parts.join('|');
}

export function cloneState(state: LevelState): ColorId[][] {
  return state.map(can => can.slice());
}
