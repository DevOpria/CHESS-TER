import type { Board } from '../board';
import type { Color, GameStatus, Square, Move } from '../types';

export interface ModifierContext {
  readonly board: Board;
  readonly historyIndex: number;
  readonly sideToMove: Color;
}

export interface ModifierResult {
  /** Если после эффекта игры наступил конец — вернуть статус. */
  status?: GameStatus;
  /** Дополнительные изменения клеток и т.п. */
}

export interface Modifier {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  /**
   * Вызывается после каждого обычного хода (applyMove).
   * Может менять доску (съедать фигуры), возвращать статус.
   */
  onAfterMove?(
    ctx: ModifierContext,
    move: Move,
    state: { catacomb: import('../types').CatacombState | null }
  ): ModifierResult | void;
}