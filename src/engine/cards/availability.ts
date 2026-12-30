import type { Board } from '../board';
import type { Color, MoveRecord } from '../types';
import { CARD_DEFS } from './registry';
import { canSuvorov } from './debuts';

export interface CardAvailability {
  ok: boolean;
  reason?: string;
}

function hasOwnPawn(board: Board, color: Color): boolean {
  return board.entries().some(e =>
    e.piece.color === color &&
    e.piece.kind === 'pawn' &&
    e.piece.data?.isShadowKing !== true
  );
}

function hasEnemyKnight(board: Board, color: Color): boolean {
  const enemy: Color = color === 'white' ? 'black' : 'white';
  return board.entries().some(e =>
    e.piece.color === enemy && e.piece.kind === 'knight'
  );
}

function hasAvailableHalfLine(board: Board, color: Color): boolean {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      if (!board.get({ file, rank })) return true;
    }
  }
  return false;
}

function hasEmptyHalfSquare(board: Board, color: Color): boolean {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      if (!board.get({ file, rank })) return true;
    }
  }
  return false;
}

export function getCardAvailability(
  cardId: string,
  board: Board,
  color: Color,
  anyKingInCheck: boolean,
  history: MoveRecord[],
  historyIndex: number
): CardAvailability {
  const def = CARD_DEFS[cardId];
  if (!def) return { ok: false, reason: 'Неизвестная карта' };
  if (def.enabled === false) return { ok: false, reason: 'Карта отключена' };
  const allowed = def.allowedFor ?? ['white', 'black'];
  if (!allowed.includes(color)) return { ok: false, reason: 'Недоступна для этой стороны' };
  if (anyKingInCheck && !def.canPlayInCheck) {
    return { ok: false, reason: 'Нельзя играть во время шаха' };
  }

  switch (cardId) {
    case 'debut-peter-great':
      if (!hasOwnPawn(board, color)) {
        return { ok: false, reason: 'Нет доступных пешек' };
      }
      break;
    case 'debut-hungry-kazakh':
      if (!hasEnemyKnight(board, color)) {
        return { ok: false, reason: 'У противника нет коней' };
      }
      break;
    case 'debut-berlin-wall':
      if (!hasAvailableHalfLine(board, color)) {
        return { ok: false, reason: 'Нет свободных клеток на вашей половине' };
      }
      break;
    case 'debut-chingis-knights':
      if (!hasEmptyHalfSquare(board, color)) {
        return { ok: false, reason: 'Нет свободных клеток на вашей половине' };
      }
      break;
    case 'debut-suvorov':
      if (historyIndex < 3) {
        return { ok: false, reason: 'Прошло меньше трёх ходов' };
      }
      if (!canSuvorov(history, historyIndex, color)) {
        return { ok: false, reason: 'За последние 3 хода вашу фигуру не съедали' };
      }
      break;
    default:
      break;
  }

  return { ok: true };
}