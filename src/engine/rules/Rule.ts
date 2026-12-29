import type { Board } from '../board';
import type { Color, Move, BoardSnapshot, Square } from '../types';

export interface RuleContext {
  readonly board: Board;
  readonly sideToMove: Color;
  readonly castlingRights: Record<Color, { kingSide: boolean; queenSide: boolean }>;
  readonly enPassantTarget: Square | null;
  readonly halfMoveClock: number;
  readonly positionHistory: string[];
  readonly moveHistory: Move[];
}

export interface Rule {
  readonly id: string;
  /**
   * Модификация ходов до их применения: например, генерация рокировки и en passant.
   * Возвращает дополнительные «псевдо-легальные» ходы.
   */
  generateMoves?(ctx: RuleContext, pseudo: Move[]): Move[];
  /** Фильтр: убрать ходы, нарушающие правило (например, король под шахом). */
  filterLegalMoves?(ctx: RuleContext, moves: Move[]): Move[];
  /** Хук перед применением хода. Может запретить или дополнить. */
  onBeforeMove?(ctx: RuleContext, move: Move): { allowed: boolean; extraMoves?: Move[] };
  /** Хук после применения — меняет снимок состояния (например, права рокировки). */
  onAfterMove?(ctx: RuleContext, move: Move, next: MutableSnapshot): void;
  /** Оценка завершения игры (мат, пат, ничья). */
  evaluateStatus?(ctx: RuleContext, next: MutableSnapshot, hasLegalMoves: boolean): {
    status?: { kind: 'checkmate' | 'stalemate' | 'draw'; winner?: Color; reason?: string };
  };
}

export interface MutableSnapshot {
  castlingRights: Record<Color, { kingSide: boolean; queenSide: boolean }>;
  enPassantTarget: Square | null;
  halfMoveClock: number;
  positionHistory: string[];
  moveHistory: Move[];
  board: Board;
  sideToMove: Color;
  skippedNextTurn?: boolean;
}

export type { BoardSnapshot };