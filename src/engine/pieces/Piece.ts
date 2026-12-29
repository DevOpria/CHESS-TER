import type { Board } from '../board';
import type { Color, PieceKind, PieceId, Square } from '../types';

export interface PieceInit {
  id: PieceId;
  kind: PieceKind;
  color: Color;
  data?: Readonly<Record<string, unknown>>;
}

/**
 * Абстрактная фигура. Знает ТОЛЬКО куда бьёт/ходит, не знает о шахе/мате.
 * Реализации — чистые: не мутируют доску.
 */
export abstract class AbstractPiece {
  readonly id: PieceId;
  readonly kind: PieceKind;
  readonly color: Color;
  readonly data: Readonly<Record<string, unknown>>;

  constructor(init: PieceInit) {
    this.id = init.id;
    this.kind = init.kind;
    this.color = init.color;
    this.data = init.data ?? {};
  }

  /** Все клетки, которые фигура атакует (включая занятые своими для контроля шаха). */
  abstract getAttackSquares(board: Board, pos: Square): Set<string>;

  /** Клетки, куда фигура может пойти (по умолчанию = атаки). Полиморфно переопределяемо. */
  getMoveSquares(board: Board, pos: Square): Set<string> {
    return this.getAttackSquares(board, pos);
  }

  /** Дополнительные флаги для конкретного хода (например, pawnDoublePush). */
  getMoveFlags(_board: Board, _from: Square, _to: Square): number {
    return 0;
  }
}