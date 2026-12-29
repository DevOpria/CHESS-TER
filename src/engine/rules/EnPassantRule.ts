import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move } from '../types';
import { MoveFlag, squareKey } from '../types';
import { inBounds, add } from '../coords';

export class EnPassantRule implements Rule {
  readonly id = 'enPassant';

  generateMoves(ctx: RuleContext, pseudo: Move[]): Move[] {
    const out = [...pseudo];
    const target = ctx.enPassantTarget;
    if (!target) return out;
    const board = ctx.board;
    const side = ctx.sideToMove;
    const dir = side === 'white' ? 1 : -1;
    for (const { piece, square } of board.entries()) {
      if (piece.color !== side || piece.kind !== 'pawn') continue;
      const fwd = add(square, 0, dir);
      if (fwd.file === target.file && fwd.rank === target.rank) {
        // Пешка идёт на target, а снимаем пешку напротив (по рангу между from и target)
        const capSq = { file: target.file, rank: target.rank - dir };
        const captured = board.get(capSq);
        if (captured && captured.kind === 'pawn' && captured.color !== side) {
          out.push({
            from: square,
            to: target,
            pieceId: piece.id,
            capturedId: captured.id,
            flags: MoveFlag.EnPassant | MoveFlag.Capture,
          });
        }
      }
    }
    return out;
  }

  onAfterMove(_ctx: RuleContext, move: Move, next: MutableSnapshot): void {
    if ((move.flags & MoveFlag.PawnDoublePush) !== 0) {
      const dir = next.sideToMove === 'white' ? 1 : -1; // после хода sideToMove уже переключён — тут поймаем корректно по цвету ходившего
      // Определим по направлению: пешка прошла на 2 клетки. Ставим target между from и to.
      const mid = { file: move.from.file, rank: (move.from.rank + move.to.rank) / 2 };
      next.enPassantTarget = mid;
    } else {
      next.enPassantTarget = null;
    }
  }
}

void inBounds; void squareKey;