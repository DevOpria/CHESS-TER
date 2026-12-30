import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move, Piece } from '../types';
import { MoveFlag } from '../types';
import { PIECE_REGISTRY } from '../registry';

const PROMO_KINDS = ['queen', 'rook', 'bishop', 'knight'] as const;

export class PromotionRule implements Rule {
  readonly id = 'promotion';

  generateMoves(ctx: RuleContext, pseudo: Move[]): Move[] {
    const out: Move[] = [];
    for (const m of pseudo) {
      const piece = ctx.board.get(m.from);
      if (!piece || piece.kind !== 'pawn') {
        out.push(m);
        continue;
      }
      const lastRank = piece.color === 'white' ? ctx.board.height - 1 : 0;
      if (m.to.rank === lastRank) {
        for (const promo of PROMO_KINDS) {
          out.push({ ...m, promotion: promo, flags: m.flags | MoveFlag.Promotion });
        }
      } else {
        out.push(m);
      }
    }
    return out;
  }

  applyMove(_ctx: RuleContext, move: Move, board: import('../board').Board, _next: MutableSnapshot): void {
    if (!move.promotion) return;
    const piece = board.get(move.to);
    if (!piece) return;
    const ctor = PIECE_REGISTRY.getPiece(move.promotion);
    if (!ctor) return;
    const promoted: Piece = new ctor({
      id: piece.id,
      kind: move.promotion,
      color: piece.color,
      data: { ...piece.data, hasMoved: true },
    });
    board.set(move.to, promoted);
  }
}