import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PAINT_PALETTE } from '../../game/domain/palette';
import { applyPour, isSolved, topColor, topRun, undoMove } from '../../game/domain/rules';
import type { Level, LevelState, Move } from '../../game/domain/types';

export interface PourSession {
  readonly state: LevelState;
  readonly selected: number | null;
  readonly moves: number;
  readonly shake: number | null;
  readonly solved: boolean;
  readonly canUndo: boolean;
  handleTap(canIndex: number): void;
  undo(): void;
  reset(): void;
  clearShake(): void;
}

interface PourSessionOptions {
  readonly onMove?: (move: Move) => void;
  readonly onSolved?: (moves: number) => void;
}

function hexFor(colorId: number): string {
  return PAINT_PALETTE[colorId]?.hex ?? '#000';
}

export function usePourSession(level: Level, options: PourSessionOptions = {}): PourSession {
  const [state, setState] = useState<LevelState>(level.initial);
  const [history, setHistory] = useState<Move[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [prevLevel, setPrevLevel] = useState(level);
  const shakeTimer = useRef<number | null>(null);
  const { onMove, onSolved } = options;

  // Reset state SYNCHRONOUSLY during render when the level changes. Using the
  // "adjust state during render" React pattern avoids a frame where the new
  // level's session still has the previous level's solved=true/moves=N, which
  // was leaking into PlayScreen's solve-detection effect and firing a phantom
  // "Solved in 0 moves" modal.
  if (prevLevel !== level) {
    setPrevLevel(level);
    setState(level.initial);
    setHistory([]);
    setSelected(null);
    setShake(null);
    setSolved(false);
  }

  useEffect(() => {
    return () => {
      if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    };
  }, []);

  const triggerShake = useCallback((idx: number) => {
    setShake(idx);
    if (shakeTimer.current !== null) window.clearTimeout(shakeTimer.current);
    shakeTimer.current = window.setTimeout(() => setShake(null), 240);
  }, []);

  const commitMove = useCallback(
    (move: Move, next: LevelState) => {
      setState(next);
      setHistory(h => [...h, move]);
      onMove?.(move);
      if (isSolved(next, level.capacity)) {
        setSolved(true);
        onSolved?.(history.length + 1);
      }
    },
    [history.length, level.capacity, onMove, onSolved],
  );

  const handleTap = useCallback(
    (canIndex: number) => {
      if (solved) return;
      if (selected === null) {
        const can = state[canIndex];
        if (!can || can.length === 0) return;
        setSelected(canIndex);
        return;
      }
      if (selected === canIndex) {
        setSelected(null);
        return;
      }
      const result = applyPour(state, selected, canIndex, level.capacity);
      if (!result) {
        triggerShake(selected);
        setSelected(null);
        return;
      }
      commitMove(result.move, result.next);
      setSelected(null);
    },
    [commitMove, level.capacity, selected, solved, state, triggerShake],
  );

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const last = history[history.length - 1]!;
    const prev = undoMove(state, last, level.capacity);
    setState(prev);
    setHistory(h => h.slice(0, h.length - 1));
    setSelected(null);
    setSolved(false);
  }, [history, level.capacity, state]);

  const reset = useCallback(() => {
    setState(level.initial);
    setHistory([]);
    setSelected(null);
    setSolved(false);
  }, [level]);

  const clearShake = useCallback(() => setShake(null), []);

  return useMemo(
    () => ({
      state,
      selected,
      moves: history.length,
      shake,
      solved,
      canUndo: history.length > 0,
      handleTap,
      undo,
      reset,
      clearShake,
    }),
    [state, selected, history.length, shake, solved, handleTap, undo, reset, clearShake],
  );
}

export function colorHexForCan(can: readonly number[]): string | null {
  const top = topColor(can);
  if (top === null) return null;
  return hexFor(top);
}

export function topRunSize(can: readonly number[]): number {
  return topRun(can);
}
