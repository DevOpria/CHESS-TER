import type { Board } from '../board';
import type { Color, GameStatus, Move } from '../types';

export interface ModifierContext {
  readonly board: Board;
  readonly historyIndex: number;
  readonly sideToMove: Color;
}

export interface ModifierResult {
  status?: GameStatus;
}

export interface Modifier {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly shortDescription: string;
  /** Дополнительные очки за взятие фигуры обычным ходом. */
  readonly captureBonus?: number;
  onAfterMove?(
    ctx: ModifierContext,
    move: Move,
    state: { catacomb: import('../types').CatacombState | null }
  ): ModifierResult | void;
}