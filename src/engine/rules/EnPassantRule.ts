import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move } from '../types';
import { MoveFlag } from '../types';

export class EnPassantRule implements Rule {
  readonly id = 'enPassant';

  applyMove(ctx: RuleContext, move: Move, board: import('../board').Board, _next: MutableSnapshot): void {
    if ((move.flags & MoveFlag.EnPassant) !== 0) {
      const dir = ctx.sideToMove === 'white' ? -1 : 1;
      board.remove({ file: move.to.file, rank: move.to.rank + dir });
    }
  }

  onAfterMove(ctx: RuleContext, move: Move, next: MutableSnapshot): void {
    // Устанавливаем enPassantTarget, если пешка пошла на 2 клетки.
    const movedPiece = next.board.get(move.to);
    if (movedPiece && movedPiece.kind === 'pawn') {
      const dr = move.to.rank - move.from.rank;
      if (Math.abs(dr) === 2) {
        const midRank = (move.from.rank + move.to.rank) / 2;
        next.enPassantTarget = { file: move.to.file, rank: midRank };
      } else {
        next.enPassantTarget = null;
      }
    } else {
      next.enPassantTarget = null;
    }
  }
}