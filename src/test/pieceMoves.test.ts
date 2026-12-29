import { describe, it, expect } from 'vitest';
import { Board } from '@engine/board';
import { PIECE_REGISTRY } from '@engine/registry';
import type { Piece, Square } from '@engine/types';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';

const make = (kind: string, color: 'white' | 'black', id: string): Piece =>
  PIECE_REGISTRY.create({ kind, color, id });

const emptyRights = () => ({
  white: { kingSide: false, queenSide: false },
  black: { kingSide: false, queenSide: false },
});

const ctx = (board: Board, sideToMove: 'white' | 'black' = 'white') =>
  buildRuleContext(board, sideToMove, emptyRights(), null, 0, [], [], defaultRuleSet());

describe('Piece moves', () => {
  it('Rook moves along file and rank, blocked by own piece', () => {
    const board = new Board(8, 8);
    board.set({ file: 0, rank: 0 }, make('rook', 'white', 'r1'));
    board.set({ file: 0, rank: 1 }, make('pawn', 'white', 'p1'));
    board.set({ file: 1, rank: 0 }, make('pawn', 'black', 'p2'));
    // Король нужен, чтобы шах-фильтр не сработал
    board.set({ file: 4, rank: 4 }, make('king', 'white', 'k1'));
    board.set({ file: 7, rank: 7 }, make('king', 'black', 'k2'));

    const moves = getLegalMoves(ctx(board), defaultRuleSet())
      .filter(m => m.pieceId === 'r1')
      .map(m => `${m.to.file},${m.to.rank}`)
      .sort();

    expect(moves).toEqual(['0,2', '0,3', '0,4', '0,5', '0,6', '0,7', '1,0']);
    // 0,1 заблокировано своей пешкой
  });

  it('Knight jumps over pieces', () => {
    const board = new Board(8, 8);
    board.set({ file: 3, rank: 3 }, make('knight', 'white', 'n1'));
    board.set({ file: 3, rank: 4 }, make('pawn', 'white', 'p1'));
    board.set({ file: 4, rank: 3 }, make('pawn', 'white', 'p2'));
    board.set({ file: 0, rank: 0 }, make('king', 'white', 'k1'));
    board.set({ file: 7, rank: 7 }, make('king', 'black', 'k2'));

    const moves = getLegalMoves(ctx(board), defaultRuleSet())
      .filter(m => m.pieceId === 'n1').map(m => `${m.to.file},${m.to.rank}`);

    expect(moves).toContain('2,5');
    expect(moves).toContain('4,5');
    expect(moves).toContain('5,4');
  });

  it('Bishop cannot pass over pieces', () => {
    const board = new Board(8, 8);
    board.set({ file: 2, rank: 2 }, make('bishop', 'white', 'b1'));
    board.set({ file: 4, rank: 4 }, make('pawn', 'white', 'p1'));
    board.set({ file: 0, rank: 0 }, make('king', 'white', 'k1'));
    board.set({ file: 7, rank: 7 }, make('king', 'black', 'k2'));

    const moves = getLegalMoves(ctx(board), defaultRuleSet())
      .filter(m => m.pieceId === 'b1').map(m => `${m.to.file},${m.to.rank}`);

    expect(moves).not.toContain('5,5');
    expect(moves).toContain('3,3');
  });
});