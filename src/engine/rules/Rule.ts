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
  generateMoves?(ctx: RuleContext, pseudo: Move[]): Move[];
  filterLegalMoves?(ctx: RuleContext, moves: Move[]): Move[];
  onBeforeMove?(ctx: RuleContext, move: Move): { allowed: boolean; extraMoves?: Move[] };

  /**
   * Применение спецэффектов хода ПОСЛЕ базового переноса фигуры from→to.
   * Здесь рокировка двигает ладью, en passant снимает пешку, превращение
   * заменяет фигуру и т.п. Возвращает (опционально) новую фигуру, которая
   * должна оказаться на to (для превращения), и/или id снятой фигуры.
   */
  applyMove?(
    ctx: RuleContext,
    move: Move,
    board: Board,
    next: MutableSnapshot
  ): {
    placedPiece?: Piece | null;   // если правило хочет заменить фигуру на to
    capturedSquare?: Square;      // если правило хочет снять фигуру с клетки
  } | void;

  onAfterMove?(ctx: RuleContext, move: Move, next: MutableSnapshot): void;
  evaluateStatus?(ctx: RuleContext, next: MutableSnapshot, hasLegalMoves: boolean): {
    status?: { kind: 'checkmate' | 'stalemate' | 'draw'; winner?: Color; reason?: string };
  };
}