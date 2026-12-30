import type { Board } from '../board';
import type { Color, Move, BoardSnapshot, Square, Piece } from '../types';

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
  generateMoves?(ctx: RuleContext, pseudo: Move[]): Move[];
  filterLegalMoves?(ctx: RuleContext, moves: Move[]): Move[];
  onBeforeMove?(ctx: RuleContext, move: Move): { allowed: boolean; extraMoves?: Move[] };
  /**
   * Спецэффект хода: вызывается ПОСЛЕ базового переноса фигуры from→to
   * (и снятия взятой по capturedId). Здесь рокировка двигает ладью,
   * en passant снимает пешку, превращение заменяет фигуру и т.п.
   */
  applyMove?(
    ctx: RuleContext,
    move: Move,
    board: Board,
    next: MutableSnapshot
  ): void;
  onAfterMove?(ctx: RuleContext, move: Move, next: MutableSnapshot): void;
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

export type { BoardSnapshot, Piece };