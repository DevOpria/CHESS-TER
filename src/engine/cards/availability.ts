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

function enemyColor(color: Color): Color {
  return color === 'white' ? 'black' : 'white';
}

function hasEnemyKnight(board: Board, color: Color): boolean {
  const enemy = enemyColor(color);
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

function countCapturedEnemyKnights(
  history: MoveRecord[],
  historyIndex: number,
  color: Color
): number {
  const enemy = enemyColor(color);
  let count = 0;
  for (let i = 0; i < historyIndex; i++) {
    const rec = history[i]!;
    const capturedId = rec.move.capturedId;
    if (!capturedId) continue;
    const prevSnap = i > 0 ? history[i - 1]!.snapshotAfter : null;
    if (!prevSnap) continue;
    const captured = prevSnap.pieces.find(p => p.id === capturedId);
    if (!captured) continue;
    const mover = prevSnap.pieces.find(p => p.id === rec.move.pieceId);
    const moverColor = mover?.piece.color;
    if (moverColor !== color) continue;
    if (captured.piece.color === enemy && captured.piece.kind === 'knight') count++;
  }
  return count;
}

function countOwnKnightsOnEnemyHalf(board: Board, color: Color): number {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? half : 0;
  const toRank = color === 'white' ? board.height : half;
  let count = 0;
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      const p = board.get({ file, rank });
      if (p && p.color === color && p.kind === 'knight') count++;
    }
  }
  return count;
}

function hasOwnQueenOnEnemyHalf(board: Board, color: Color): boolean {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? half : 0;
  const toRank = color === 'white' ? board.height : half;
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      const p = board.get({ file, rank });
      if (p && p.color === color && p.kind === 'queen') return true;
    }
  }
  return false;
}

function hasEnemyOnOwnHalf(board: Board, color: Color): boolean {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  const enemy = enemyColor(color);
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      const p = board.get({ file, rank });
      if (p && p.color === enemy) return true;
    }
  }
  return false;
}

function countOwnWallRooks(board: Board, color: Color): number {
  return board.entries().filter(e =>
    e.piece.color === color &&
    e.piece.kind === 'rook' &&
    e.piece.data?.fromDebut === 'berlin-wall'
  ).length;
}

function hasEnemyQueenOnOwnHalf(board: Board, color: Color): boolean {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  const enemy = enemyColor(color);
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      const p = board.get({ file, rank });
      if (p && p.color === enemy && p.kind === 'queen') return true;
    }
  }
  return false;
}

function hasConvertibleEnemyOnOwnHalf(board: Board, color: Color): boolean {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  const enemy = enemyColor(color);
  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      const p = board.get({ file, rank });
      if (p && p.color === enemy && p.kind !== 'king' && p.kind !== 'queen') return true;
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
  historyIndex: number,
  points: number,
  used = false
): CardAvailability {
  const def = CARD_DEFS[cardId];
  if (!def) return { ok: false, reason: 'Неизвестная карта' };
  if (used) return { ok: false, reason: 'Уже использована' };
  if (def.enabled === false) return { ok: false, reason: 'Карта отключена' };
  const allowed = def.allowedFor ?? ['white', 'black'];
  if (!allowed.includes(color)) return { ok: false, reason: 'Недоступна для этой стороны' };
  if (anyKingInCheck && !def.canPlayInCheck) {
    return { ok: false, reason: 'Нельзя играть во время шаха' };
  }
  if (points < def.cost) {
    return { ok: false, reason: `Недостаточно очков: нужно ${def.cost}` };
  }

  switch (cardId) {
    case 'debut-peter-great':
      if (!hasOwnPawn(board, color)) {
        return { ok: false, reason: 'Нет доступных пешек' };
      }
      break;

    case 'debut-hungry-kazakh': {
      const eaten = countCapturedEnemyKnights(history, historyIndex, color);
      if (eaten < 3) {
        return { ok: false, reason: `Нужно съесть 3 коней (съедено: ${eaten})` };
      }
      if (!hasEnemyKnight(board, color)) {
        return { ok: false, reason: 'У противника нет коней' };
      }
      break;
    }

    case 'debut-chingis-knights': {
      const onEnemyHalf = countOwnKnightsOnEnemyHalf(board, color);
      const queenOnEnemyHalf = hasOwnQueenOnEnemyHalf(board, color);
      const effective = onEnemyHalf + (onEnemyHalf === 1 && queenOnEnemyHalf ? 1 : 0);
      if (effective < 2) {
        return {
          ok: false,
          reason: 'Нужно 2 коня на половине противника (или 1 конь + ферзь)',
        };
      }
      if (!hasEmptyHalfSquare(board, color)) {
        return { ok: false, reason: 'Нет свободных клеток на вашей половине' };
      }
      break;
    }

    case 'debut-berlin-wall': {
      const alive = countOwnWallRooks(board, color);
      const full = board.width;
      if (alive > full / 2) {
        return {
          ok: false,
          reason: `Стена ещё стоит больше чем наполовину (живо ${alive} из ${full})`,
        };
      }
      if (!hasEnemyOnOwnHalf(board, color)) {
        return { ok: false, reason: 'Фигура противника ещё не зашла на вашу половину' };
      }
      if (!hasAvailableHalfLine(board, color)) {
        return { ok: false, reason: 'Нет свободных клеток на вашей половине' };
      }
      break;
    }

    case 'debut-caesar': {
      if (hasEnemyQueenOnOwnHalf(board, color)) {
        return { ok: false, reason: 'На вашей половине стоит ферзь противника' };
      }
      if (!hasConvertibleEnemyOnOwnHalf(board, color)) {
        return { ok: false, reason: 'На вашей половине нет подходящей фигуры противника' };
      }
      break;
    }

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