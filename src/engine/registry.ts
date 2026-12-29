import type { AbstractPiece } from './pieces/Piece';
import type { PieceInit } from './pieces/Piece';
import type { Rule } from './rules/Rule';

type PieceCtor = new (init: PieceInit) => AbstractPiece;

class PieceRegistry {
  private map = new Map<string, PieceCtor>();

  register(kind: string, ctor: PieceCtor): void {
    if (this.map.has(kind)) throw new Error(`Piece kind "${kind}" already registered`);
    this.map.set(kind, ctor);
  }

  getPiece(kind: string): PieceCtor | undefined {
    return this.map.get(kind);
  }

  create(init: PieceInit): AbstractPiece {
    const ctor = this.map.get(init.kind);
    if (!ctor) throw new Error(`Unknown piece kind: ${init.kind}`);
    return new ctor(init);
  }

  kinds(): string[] {
    return [...this.map.keys()];
  }

  /** Только для тестов. */
  _reset(): void {
    this.map.clear();
  }
}

export const PIECE_REGISTRY = new PieceRegistry();

// Регистрация стандартных фигур
import { King } from './pieces/King';
import { Queen } from './pieces/Queen';
import { Rook } from './pieces/Rook';
import { Bishop } from './pieces/Bishop';
import { Knight } from './pieces/Knight';
import { Pawn } from './pieces/Pawn';

PIECE_REGISTRY.register('king', King);
PIECE_REGISTRY.register('queen', Queen);
PIECE_REGISTRY.register('rook', Rook);
PIECE_REGISTRY.register('bishop', Bishop);
PIECE_REGISTRY.register('knight', Knight);
PIECE_REGISTRY.register('pawn', Pawn);

import type { Board } from './board';
import type { Square, PieceData } from './types';

/**
 * Диспетчер: получает атакующие клетки для фигуры-данных.
 * Создаёт экземпляр класса из реестра и вызывает getAttackSquares.
 */
import type { Board } from './board';
import type { Square, Piece } from './types';
import type { PieceInit } from './pieces/Piece';

function makeInstance(piece: Piece, kindOverride?: string) {
  const kind = kindOverride ?? piece.kind;
  const Ctor = PIECE_REGISTRY.getPiece(kind);
  if (!Ctor) return null;
  const init: PieceInit = {
    id: piece.id,
    kind,
    color: piece.color,
    data: piece.data,
  };
  return new Ctor(init);
}

export function getAttackSquares(
  piece: Piece,
  board: Board,
  pos: Square
): Set<string> {
  const inst = makeInstance(piece);
  if (!inst) return new Set();
  return inst.getAttackSquares(board, pos);
}

export function getMoveSquares(
  piece: Piece,
  board: Board,
  pos: Square
): Set<string> {
  const inst = makeInstance(piece);
  if (!inst) return new Set();
  return inst.getMoveSquares(board, pos);
}

export function getMoveFlags(
  piece: Piece,
  board: Board,
  from: Square,
  to: Square
): number {
  const inst = makeInstance(piece);
  if (!inst) return 0;
  return inst.getMoveFlags(board, from, to);
}