import type { Rule, RuleContext } from './Rule';
import type { Move, Square } from '../types';
import { MoveFlag, squareKey } from '../types';
import { CheckRule } from './CheckRule';

export class CastlingRule implements Rule {
  readonly id = 'castling';

  generateMoves(ctx: RuleContext, pseudo: Move[]): Move[] {
    const out = [...pseudo];
    const side = ctx.sideToMove;
    const rights = ctx.castlingRights[side];
    const board = ctx.board;
    const kingEntry = board.findKing(side);
    if (!kingEntry) return out;

    // Рокировка возможна только если король на своей начальной вертикали
    const homeRank = side === 'white' ? 0 : board.height - 1;
    if (kingEntry.square.rank !== homeRank) return out;

    const enemy: import('../types').Color = side === 'white' ? 'black' : 'white';
    const kingSq = kingEntry.square;
    if (CheckRule.isSquareAttacked(board, kingSq, enemy)) return out;

    // Короткая (kingside)
    if (rights.kingSide) {
      const f1 = board.width - 1; // h
      const rook = board.get({ file: f1, rank: homeRank });
      const between: Square[] = [];
      for (let f = kingSq.file + 1; f < f1; f++) between.push({ file: f, rank: homeRank });
      if (rook && rook.kind === 'rook' && rook.color === side &&
          between.every(s => !board.get(s))) {
        // король не идёт через битые клетки
        const path: Square[] = [
          { file: kingSq.file + 1, rank: homeRank },
          { file: kingSq.file + 2, rank: homeRank },
        ];
        if (path.every(s => !CheckRule.isSquareAttacked(board, s, enemy))) {
          out.push({
            from: kingSq,
            to: { file: kingSq.file + 2, rank: homeRank },
            pieceId: kingEntry.piece.id,
            flags: MoveFlag.CastleKingside,
          });
        }
      }
    }

    // Длинная (queenside)
    if (rights.queenSide) {
      const a = 0;
      const rook = board.get({ file: a, rank: homeRank });
      const between: Square[] = [];
      for (let f = 1; f < kingSq.file; f++) between.push({ file: f, rank: homeRank });
      if (rook && rook.kind === 'rook' && rook.color === side &&
          between.every(s => !board.get(s))) {
        const path: Square[] = [
          { file: kingSq.file - 1, rank: homeRank },
          { file: kingSq.file - 2, rank: homeRank },
        ];
        if (path.every(s => !CheckRule.isSquareAttacked(board, s, enemy))) {
          out.push({
            from: kingSq,
            to: { file: kingSq.file - 2, rank: homeRank },
            pieceId: kingEntry.piece.id,
            flags: MoveFlag.CastleQueenside,
          });
        }
      }
    }

    return out;
  }

  onAfterMove(_ctx: RuleContext, move: Move, next: import('./Rule').MutableSnapshot): void {
    // Если ходил король — теряем оба права
    const moved = findBefore(_ctx, move.pieceId);
    if (moved && moved.kind === 'king') {
      next.castlingRights[moved.color] = { kingSide: false, queenSide: false };
    }
    // Если ходила ладья с угла — теряем соответствующее право
    if (moved && moved.kind === 'rook') {
      const homeRank = moved.color === 'white' ? 0 : next.board.height - 1;
      if (move.from.rank === homeRank) {
        if (move.from.file === 0) next.castlingRights[moved.color].queenSide = false;
        if (move.from.file === next.board.width - 1) next.castlingRights[moved.color].kingSide = false;
      }
    }
    // Если взята ладья на углу — теряем право противоположной стороны
    if (move.capturedId) {
      const capturedBefore = findBeforeById(_ctx, move.capturedId);
      if (capturedBefore && capturedBefore.kind === 'rook') {
        const homeRank = capturedBefore.color === 'white' ? 0 : next.board.height - 1;
        if (move.to.rank === homeRank) {
          if (move.to.file === 0) next.castlingRights[capturedBefore.color].queenSide = false;
          if (move.to.file === next.board.width - 1) next.castlingRights[capturedBefore.color].kingSide = false;
        }
      }
    }
  }
}

function findBefore(ctx: RuleContext, id: string) {
  return ctx.board.findPiece(id)?.piece;
}
function findBeforeById(ctx: RuleContext, id: string) {
  return ctx.board.findPiece(id)?.piece;
}

void squareKey;