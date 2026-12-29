import { AbstractPiece } from './Piece';
import type { Board } from '../board';
import type { Square } from '../types';
import { MoveFlag } from '../types';
import { add, inBounds } from '../coords';

export class Pawn extends AbstractPiece {
  private direction(): number {
    return this.color === 'white' ? 1 : -1;
  }

  private startRank(): number {
    return this.color === 'white' ? 1 : this.board_height() - 2;
  }

  // Размер берётся из доски при генерации — хак с методом не нужен.
  private board_height(): number { return 8; }

  getAttackSquares(board: Board, pos: Square): Set<string> {
    const out = new Set<string>();
    const dir = this.direction();
    for (const df of [-1, 1]) {
      const s = add(pos, df, dir);
      if (inBounds(s, board.width, board.height)) out.add(`${s.file},${s.rank}`);
    }
    return out;
  }

  override getMoveSquares(board: Board, pos: Square): Set<string> {
    const out = new Set<string>();
    const dir = this.direction();
    const fwd = add(pos, 0, dir);
    if (inBounds(fwd, board.width, board.height) && !board.get(fwd)) {
      out.add(`${fwd.file},${fwd.rank}`);
      // двойной ход
      const start = this.color === 'white' ? 1 : board.height - 2;
      if (pos.rank === start) {
        const fwd2 = add(pos, 0, dir * 2);
        if (inBounds(fwd2, board.width, board.height) && !board.get(fwd2)) {
          out.add(`${fwd2.file},${fwd2.rank}`);
        }
      }
    }
    for (const df of [-1, 1]) {
      const s = add(pos, df, dir);
      if (!inBounds(s, board.width, board.height)) continue;
      const target = board.get(s);
      if (target && target.color !== this.color) {
        out.add(`${s.file},${s.rank}`);
      }
    }
    return out;
  }

  override getMoveFlags(_board: Board, from: Square, to: Square): number {
    const dir = this.direction();
    if (to.rank - from.rank === dir * 2) return MoveFlag.PawnDoublePush;
    return 0;
  }
}