export type ColorId = number;

export type CanState = readonly ColorId[];

export type LevelState = readonly CanState[];

export interface Move {
  readonly from: number;
  readonly to: number;
  readonly count: number;
  readonly color: ColorId;
}

export interface Level {
  readonly id: number;
  readonly seed: number;
  readonly capacity: number;
  readonly colorCount: number;
  readonly emptyCount: number;
  readonly initial: LevelState;
  readonly optimalMoves: number;
  readonly palette: readonly ColorId[];
}

export interface LevelProgress {
  readonly stars: 1 | 2 | 3;
  readonly bestMoves: number;
}

export interface GameState {
  readonly currentLevel: number;
  readonly progress: Readonly<Record<string, LevelProgress>>;
  readonly sessionCount: number;
  readonly onboardingCompleted: boolean;
}
