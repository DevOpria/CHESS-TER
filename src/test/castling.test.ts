import { describe, it, expect } from 'vitest';
import { Board } from '@engine/board';
import { PIECE_REGISTRY } from '@engine/registry';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import type { Piece } from '@engine/types';

const mk = (kind: string, color: 'white' | 'black', id: string): Piece =>
  PIECE_REGISTRY.create({ kind, color, id });

const rights = (w: { k: boolean; q: boolean }, b: { k: boolean; q: boolean }) => ({
  white: { kingSide: w.k, queenSide: w.q },
  black: { kingSide: b.k, queenSide: b.q },
});

describe('Castling', () => {
  it('allows kingside castling when path clear', () => {
    const board = new Board(8, 8);
    board.set({ file: 4, rank: 0 }, mk('king', 'white', 'wk'));
    board.set({ file: 7, rank: 0 }, mk('rook', 'white', 'wr'));
    board.set({ file: 4, rank: 7 }, mk('king', 'black', 'bk'));
    const ctx = buildRuleContext(board, 'white', rights({ k: true, q: false }, { k: false, q: false }), null, 0, [], [], defaultRuleSet());
    const moves = getLegalMoves(ctx, defaultRuleSet());
    const castle = moves.find(m => (m.flags & (1 << 2)) !== 0);
    expect(castle).toBeDefined();
    expect(castle!.to).toEqual({ file: 6, rank: 0 });
  });

  it('forbids castling through attacked square', () => {
    const board = new Board(8, 8);
    board.set({ file: 4, rank: 0 }, mk('king', 'white', 'wk'));
    board.set({ file: 7, rank: 0 }, mk('rook', 'white', 'wr'));
    board.set({ file: 5, rank: 7 }, mk('rook', 'black', 'br')); // атакует f-файл
    board.set({ file: 4, rank: 7 }, mk('king', 'black', 'bk'));
    const ctx = buildRuleContext(board, 'white', rights({ k: true, q: false }, { k: false, q: false }), null, 0, [], [], defaultRuleSet());
    const moves = getLegalMoves(ctx, defaultRuleSet());
    const castle = moves.find(m => (m.flags & (1 << 2)) !== 0);
    expect(castle).toBeUndefined();
  });

  it('forbids castling if king has moved (rights false)', () => {
    const board = new Board(8, 8);
    board.set({ file: 4, rank: 0 }, mk('king', 'white', 'wk'));
    board.set({ file: 7, rank: 0 }, mk('rook', 'white', 'wr'));
    board.set({ file: 4, rank: 7 }, mk('king', 'black', 'bk'));
    const ctx = buildRuleContext(board, 'white', rights({ k: false, q: false }, { k: false, q: false }), null, 0, [], [], defaultRuleSet());
    const moves = getLegalMoves(ctx, defaultRuleSet());
    expect(moves.find(m => (m.flags & (1 << 2)) !== 0)).toBeUndefined();
  });
});