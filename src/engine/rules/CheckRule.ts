import type { Rule, RuleContext } from './Rule';
import type { Move } from '../types';
import { squaresEqual } from '../types';
import { getAttackSquares } from '../registry';

export class CheckRule implements Rule {
  readonly id = 'check';

  static isSquareAttacked(
    board: import('../board').Board,
    square: import('../types').Square,
    byColor: import('../types').Color
  ): boolean {
    for (const { piece, square: pos } of board.entries()) {
      if (piece.color !== byColor) continue;
      // Неподвижные фигуры (стена) не атакуют и не объявляют шах.
      if (piece.data?.immobile === true) continue;
      const attacks = getAttackSquares(piece, board, pos);
      if (attacks.has(`${square.file},${square.rank}`)) return true;
    }
    return false;
  }

  static findKing(board: import('../board').Board, color: import('../types').Color): import('../types').Square | null {
    const found = board.findKing(color);
    return found ? found.square : null;
  }

  static isInCheck(board: import('../board').Board, color: import('../types').Color): boolean {
    const ksq = CheckRule.findKing(board, color);
    if (!ksq) return false;
    return CheckRule.isSquareAttacked(board, ksq, color === 'white' ? 'black' : 'white');
  }

  filterLegalMoves(ctx: RuleContext, moves: Move[]): Move[] {
    const hasShadow = ctx.board.entries().some(e =>
      e.piece.color === ctx.sideToMove && e.piece.data?.isShadowKing === true
    );
    if (hasShadow) return moves;

    return moves.filter(m => {
      const test = ctx.board.clone();
      applyRaw(test, m, ctx);
      return !CheckRule.isInCheck(test, ctx.sideToMove);
    });
  }
}

export function applyRaw(board: import('../board').Board, move: Move, ctx: RuleContext): void {
  const p = board.remove(move.from);
  if (!p) return;
  if (move.capturedId) {
    const captured = board.findPiece(move.capturedId);
    if (captured) board.remove(captured.square);
  }
  if ((move.flags & (1 << 1)) !== 0) {
    const dir = p.color === 'white' ? -1 : 1;
    const capSq = { file: move.to.file, rank: move.to.rank + dir };
    board.remove(capSq);
  }
  board.set(move.to, p);
  const flag = move.flags;
  if ((flag & (1 << 2)) !== 0) {
    const r = board.remove({ file: board.width - 1, rank: move.from.rank });
    if (r) board.set({ file: move.to.file - 1, rank: move.from.rank }, r);
  } else if ((flag & (1 << 3)) !== 0) {
    const r = board.remove({ file: 0, rank: move.from.rank });
    if (r) board.set({ file: move.to.file + 1, rank: move.from.rank }, r);
  }
}

void squaresEqual;