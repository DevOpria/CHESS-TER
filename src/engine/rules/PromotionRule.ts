import type { Rule, RuleContext } from './Rule';
import type { Move } from '../types';
import { MoveFlag } from '../types';
import { PIECE_REGISTRY } from '../registry';

/**
 * Отвечает за превращение пешки:
 * - на последней горизонтали расширяет один псевдо-ход в 4 (Q/R/B/N) или в зарегистрированные kind'ы с promoted=true.
 * По умолчанию — стандартный набор.
 */
export class PromotionRule implements Rule {
  readonly id = 'promotion';

  static readonly DEFAULT_PROMOTIONS: ReadonlyArray<string> = ['queen', 'rook', 'bishop', 'knight'];

  generateMoves(_ctx: RuleContext, pseudo: Move[]): Move[] {
    const out: Move[] = [];
    for (const m of pseudo) {
      // Определим ранг цели: если это последняя горизонталь для пешки — превращение.
      // Универсально: проверяем kind='pawn' и rank 0 / height-1.
      // Так как Move не хранит kind, вытянем фигуру из контекста... но rule не имеет прямого доступа к kind без board.
      // Правило будет вызвано после базовой генерации, поэтому проверим через реестр:
      const pieceKind = kindOfMoveViaBoard(_ctx, m);
      if (pieceKind !== 'pawn') { out.push(m); continue; }
      const height = _ctx.board.height;
      const isLast = m.to.rank === 0 || m.to.rank === height - 1;
      if (!isLast) { out.push(m); continue; }
      for (const kind of PromotionRule.DEFAULT_PROMOTIONS) {
        if (!PIECE_REGISTRY.getPiece(kind)) continue;
        out.push({ ...m, promotion: kind, flags: m.flags | MoveFlag.Promotion });
      }
    }
    return out;
  }
}

function kindOfMoveViaBoard(ctx: RuleContext, m: Move): string | undefined {
  return ctx.board.get(m.from)?.kind;
}