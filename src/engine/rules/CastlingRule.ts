import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move } from '../types';
import { MoveFlag } from '../types';

export class CastlingRule implements Rule {
  readonly id = 'castling';

  generateMoves(ctx: RuleContext, pseudo: Move[]): Move[] {
    return pseudo;
  }

  applyMove(ctx: RuleContext, move: Move, board: import('../board').Board, _next: MutableSnapshot): void {
    if ((move.flags & MoveFlag.CastleKingside) !== 0) {
      const rank = move.from.rank;
      const rook = board.remove({ file: board.width - 1, rank });
      if (rook) board.set({ file: move.to.file - 1, rank }, rook);
    } else if ((move.flags & MoveFlag.CastleQueenside) !== 0) {
      const rank = move.from.rank;
      const rook = board.remove({ file: 0, rank });
      if (rook) board.set({ file: move.to.file + 1, rank }, rook);
    }
  }

  onAfterMove(ctx: RuleContext, move: Move, next: MutableSnapshot): void {
    // Если двигали короля или ладью — снимаем права на рокировку для этого цвета.
    const pieceColor = ctx.sideToMove;
    if (move.from.file === 4 && move.from.rank === (pieceColor === 'white' ? 0 : ctx.board.height - 1)) {
      next.castlingRights[pieceColor].kingSide = false;
      next.castlingRights[pieceColor].queenSide = false;
    }
    if (move.from.file === 0 || move.from.file === ctx.board.width - 1) {
      if (move.from.rank === (pieceColor === 'white' ? 0 : ctx.board.height - 1)) {
        if (move.from.file === 0) next.castlingRights[pieceColor].queenSide = false;
        if (move.from.file === ctx.board.width - 1) next.castlingRights[pieceColor].kingSide = false;
      }
    }
  }
}