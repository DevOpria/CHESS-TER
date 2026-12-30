import type { Board } from '../board';
import type { Color, Piece, Square } from '../types';

let debutPieceCounter = 0;
function nextDebutId(prefix: string): string {
  debutPieceCounter++;
  return `${prefix}-debut-${debutPieceCounter}`;
}

export function chingisKhansKnights(board: Board, color: Color): Square[] {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  const placedSquares: Square[] = [];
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
      placedSquares.push(sq);
    }
  }
  return placedSquares;
}

export function hungryKazakh(board: Board, color: Color): Square[] {
  const enemy: Color = color === 'white' ? 'black' : 'white';
  const enemyKnights: Array<{ square: Square; piece: Piece }> = [];
  for (let rank = 0; rank < board.height; rank++) {
    for (let file = 0; file < board.width; file++) {
      const sq: Square = { file, rank };
      const p = board.get(sq);
      if (p && p.color === enemy && p.kind === 'knight') {
        enemyKnights.push({ square: sq, piece: p });
      }
    }
  }
  if (enemyKnights.length === 0) return [];
  const eatenSquares: Square[] = [];
  const last = enemyKnights[enemyKnights.length - 1]!;
  for (const { square } of enemyKnights) {
    board.remove(square);
    eatenSquares.push(square);
  }
  const pawn: Piece = {
    id: nextDebutId('pawn'),
    kind: 'pawn',
    color,
    data: { hasMoved: false, fromDebut: 'hungry-kazakh' },
  };
  board.set(last.square, pawn);
  return eatenSquares;
}

export function peterTheGreat(board: Board, color: Color, target: Square): Square | null {
  const p = board.get(target);
  if (!p || p.color !== color || p.kind !== 'pawn') return null;
  const updated: Piece = {
    ...p,
    data: {
      ...p.data,
      isShadowKing: true,
      revealed: false,
    },
  };
  board.set(target, updated);
  return target;
}