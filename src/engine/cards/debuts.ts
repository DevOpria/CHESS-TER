import type { Board } from '../board';
import type { Color, Piece, Square } from '../types';

let debutPieceCounter = 0;
function nextDebutId(prefix: string): string {
  debutPieceCounter++;
  return `${prefix}-debut-${debutPieceCounter}`;
}

/**
 * Дебют коней Чингисхана:
 * заполняет все свободные клетки своей половины конями выбранного цвета.
 */
export function chingisKhansKnights(board: Board, color: Color): number {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  let placed = 0;

  for (let rank = fromRank; rank < toRank; rank++) {
    for (let file = 0; file < board.width; file++) {
      const sq: Square = { file, rank };
      if (board.get(sq)) continue;
      const piece: Piece = {
        id: nextDebutId('knight'),
        kind: 'knight',
        color,
        data: { hasMoved: false, fromDebut: 'chingis-khans-knights' },
      };
      board.set(sq, piece);
      placed++;
    }
  }
  return placed;
}