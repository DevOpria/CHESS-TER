import type { Board } from '../board';
import type { Color, Piece, Square } from '../types';
import type { MoveRecord } from '../types';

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

export function berlinWall(board: Board, color: Color): Square[] {
  const half = Math.floor(board.height / 2);
  const ranks: number[] = [];
  if (color === 'white') {
    for (let r = half - 1; r >= 0; r--) ranks.push(r);
  } else {
    for (let r = half; r < board.height; r++) ranks.push(r);
  }

  let targetRank = -1;
  for (const rank of ranks) {
    let hasEmpty = false;
    for (let file = 0; file < board.width; file++) {
      if (!board.get({ file, rank })) {
        hasEmpty = true;
        break;
      }
    }
    if (hasEmpty) {
      targetRank = rank;
      break;
    }
  }

  if (targetRank === -1) return [];

  const placed: Square[] = [];
  for (let file = 0; file < board.width; file++) {
    const sq: Square = { file, rank: targetRank };
    if (board.get(sq)) continue;
    const rook: Piece = {
      id: nextDebutId('rook'),
      kind: 'rook',
      color,
      data: { hasMoved: true, immobile: true, fromDebut: 'berlin-wall' },
    };
    board.set(sq, rook);
    placed.push(sq);
  }
  return placed;
}

export function canSuvorov(history: MoveRecord[], historyIndex: number, color: Color): boolean {
  const start = Math.max(0, historyIndex - 3);
  for (let i = start; i < historyIndex; i++) {
    const rec = history[i]!;
    const capturedId = rec.move.capturedId;
    if (!capturedId) continue;

    const prevSnap = i > 0 ? history[i - 1]!.snapshotAfter : null;
    if (!prevSnap) continue;
    const captured = prevSnap.pieces.find(p => p.id === capturedId);
    if (captured && captured.piece.color === color) return true;
  }
  return false;
}

export function caesarDefection(board: Board, color: Color, target: Square): Square[] {
  const half = Math.floor(board.height / 2);
  const fromRank = color === 'white' ? 0 : half;
  const toRank = color === 'white' ? half : board.height;
  const enemy: Color = color === 'white' ? 'black' : 'white';

  if (target.rank < fromRank || target.rank >= toRank) return [];
  const p = board.get(target);
  if (!p) return [];
  if (p.color !== enemy) return [];
  if (p.kind === 'king' || p.kind === 'queen') return [];

  const converted: Piece = {
    ...p,
    color,
    data: {
      ...p.data,
      hasMoved: true,
      convertedBy: 'debut-caesar',
    },
  };
  board.set(target, converted);
  return [target];
}