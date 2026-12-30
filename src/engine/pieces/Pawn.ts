import { AbstractPiece } from './Piece';
import type { Board } from '../board';
import type { Square } from '../types';
import { MoveFlag } from '../types';
import { add, inBounds } from '../coords';

export class Pawn extends AbstractPiece {
  /** Направление хода: обычно по rank, при повороте доски — по file. */
  private direction(): { df: number; dr: number } {
    if (this.boardRotated) {
      return { df: this.color === 'white' ? 1 : -1, dr: 0 };
    }
    return { df: 0, dr: this.color === 'white' ? 1 : -1 };
  }

  private get boardRotated(): boolean {
    return this._board?.rotated90 === true;
  }

  private _board: Board | null = null;

  getAttackSquares(board: Board, pos: Square): Set<string> {
    this._board = board;
    const out = new Set<string>();
    const { df, dr } = this.direction();
    if (df !== 0) {
      // Повёрнуто: атаки по диагонали — (file + df, rank ± 1)
      for (const drr of [-1, 1]) {
        const s = add(pos, df, drr);
        if (inBounds(s, board.width, board.height)) out.add(`${s.file},${s.rank}`);
      }
    } else {
      for (const dff of [-1, 1]) {
        const s = add(pos, dff, dr);
        if (inBounds(s, board.width, board.height)) out.add(`${s.file},${s.rank}`);
      }
    }
    return out;
  }

  override getMoveSquares(board: Board, pos: Square): Set<string> {
    this._board = board;
    const out = new Set<string>();
    const { df, dr } = this.direction();

    const fwd = add(pos, df, dr);
    if (inBounds(fwd, board.width, board.height) && !board.get(fwd)) {
      out.add(`${fwd.file},${fwd.rank}`);
      // двойной ход
      if (df !== 0) {
        // повёрнуто: старт по file
        const startFile = this.color === 'white' ? 1 : board.width - 2;
        if (pos.file === startFile) {
          const fwd2 = add(pos, df * 2, 0);
          if (inBounds(fwd2, board.width, board.height) && !board.get(fwd2)) {
            out.add(`${fwd2.file},${fwd2.rank}`);
          }
        }
      } else {
        const startRank = this.color === 'white' ? 1 : board.height - 2;
        if (pos.rank === startRank) {
          const fwd2 = add(pos, 0, dr * 2);
          if (inBounds(fwd2, board.width, board.height) && !board.get(fwd2)) {
            out.add(`${fwd2.file},${fwd2.rank}`);
          }
        }
      }
    }

    // взятия
    if (df !== 0) {
      for (const drr of [-1, 1]) {
        const s = add(pos, df, drr);
        if (!inBounds(s, board.width, board.height)) continue;
        const target = board.get(s);
        if (!target) continue;
        if (target.color !== this.color || target.data?.immobile === true) {
          out.add(`${s.file},${s.rank}`);
        }
      }
    } else {
      for (const dff of [-1, 1]) {
        const s = add(pos, dff, dr);
        if (!inBounds(s, board.width, board.height)) continue;
        const target = board.get(s);
        if (!target) continue;
        if (target.color !== this.color || target.data?.immobile === true) {
          out.add(`${s.file},${s.rank}`);
        }
      }
    }

    return out;
  }

  override getMoveFlags(_board: Board, from: Square, to: Square): number {
    if (this.boardRotated) {
      const df = to.file - from.file;
      if (Math.abs(df) === 2) return MoveFlag.PawnDoublePush;
      return 0;
    }
    const dr = to.rank - from.rank;
    const dir = this.color === 'white' ? 1 : -1;
    if (dr === dir * 2) return MoveFlag.PawnDoublePush;
    return 0;
  }
}