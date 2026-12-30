import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move, Piece } from '../types';
import { PIECE_REGISTRY } from '../registry';

export class PromotionRule implements Rule {
  readonly id = 'promotion';

  applyMove(ctx: RuleContext, move: Move, board: import('../board').Board, _next: MutableSnapshot): void {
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