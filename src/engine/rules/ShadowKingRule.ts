import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move, Piece } from '../types';

export class ShadowKingRule implements Rule {
  readonly id = 'shadowKing';

  onAfterMove(_ctx: RuleContext, move: Move, next: MutableSnapshot): void {
    if (!move.capturedId) return;
    // Проверяем, была ли съедена фигура обычным королём.
    // В next.board съеденной фигуры уже нет, поэтому смотрим, кто её съел:
    // если съевшая фигура — король? Нет. Проще: после съедения короля
    // ищем теневого короля того же цвета, что и съеденный.
    // Цвет съеденного можно взять из prev — но у нас его нет.
    // Альтернатива: искать во всех фигурах, что одна из сторон осталась без обычного короля.
    const whiteKing = next.board.findKing('white');
    const blackKing = next.board.findKing('black');
    if (whiteKing && blackKing) return; // оба живы — ничего не делаем

    const lostColor = whiteKing ? 'black' : 'white';
    for (const e of next.board.entries()) {
      if (e.piece.color === lostColor && e.piece.data?.isShadowKing === true) {
        const revealed: Piece = {
          ...e.piece,
          kind: 'king',
          data: { ...e.piece.data, revealed: true },
        };
        next.board.set(e.square, revealed);
        break;
      }
    }
  }
}