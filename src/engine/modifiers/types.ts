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
  /** Полное описание — показывается в уведомлении «Время хаоса!». */
  readonly description: string;
  /** Краткое описание — показывается в списке «Хаос». */
  readonly shortDescription: string;
  onAfterMove?(
    ctx: ModifierContext,
    move: Move,
    state: { catacomb: import('../types').CatacombState | null }
  ): ModifierResult | void;
}