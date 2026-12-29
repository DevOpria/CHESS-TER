import type { Rule, RuleContext } from './Rule';
import type { Move } from '../types';
import { squaresEqual } from '../types';
import { getAttackSquares } from '../registry';   // ← сюда, наверх

/** Запрещает ходы, оставляющие короля под шахом. Также детектит шах. */
export class CheckRule implements Rule {
  readonly id = 'check';

  static isSquareAttacked(
    board: import('../board').Board,
    square: import('../types').Square,
    byColor: import('../types').Color
  ): boolean {
    for (const { piece, square: pos } of board.entries()) {
      if (piece.color !== byColor) continue;
      const attacks = getAttackSquares(piece, board, pos);  // ← без import внутри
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
    return moves.filter(m => {
      const test = ctx.board.clone();
      applyRaw(test, m, ctx);
      return !CheckRule.isInCheck(test, ctx.sideToMove);
    });
  }
}

/** Простое применение хода к копии доски (без правил) — для тестирования легальности. */
export function applyRaw(board: import('../board').Board, move: Move, ctx: RuleContext): void {
  const p = board.remove(move.from);
  if (!p) return;
  if (move.capturedId) {
    const captured = board.findPiece(move.capturedId);
    if (captured) board.remove(captured.square);
  }
  // en passant capture — снимаем пешку позади
  if ((move.flags & (1 << 1)) !== 0) {
    const dir = p.color === 'white' ? -1 : 1;
    const capSq = { file: move.to.file, rank: move.to.rank + dir };
    board.remove(capSq);
  }
  board.set(move.to, p);
  // Рокировка: двигаем ладью
  const flag = move.flags;
  if ((flag & (1 << 2)) !== 0) {
    // kingside
    const r = board.remove({ file: board.width - 1, rank: move.from.rank });
    if (r) board.set({ file: move.to.file - 1, rank: move.from.rank }, r);
  } else if ((flag & (1 << 3)) !== 0) {
    const r = board.remove({ file: 0, rank: move.from.rank });
    if (r) board.set({ file: move.to.file + 1, rank: move.from.rank }, r);
  }
  // Превращение (для проверки шаха не критично, но пусть)
  if (move.promotion) {
    // Заглушка: та же пешка с новым kind. Промо-фигура в реестре не нужна для check.
    // Реальная замена делается в gameState.applyMove.
  }
}

// Заглушки, чтобы TS не жаловался на неиспользуемый импорт в этом файле
void squaresEqual;