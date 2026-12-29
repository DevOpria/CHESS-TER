import { describe, it, expect } from 'vitest';
import { Board } from '@engine/board';
import { PIECE_REGISTRY } from '@engine/registry';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';

const mk = (kind: string, color: 'white' | 'black', id: string) =>
  PIECE_REGISTRY.create({ kind, color, id });

const noRights = () => ({
  white: { kingSide: false, queenSide: false },
  black: { kingSide: false, queenSide: false },
});

describe('Promotion', () => {
  it('generates 4 promotion moves', () => {
    const board = new Board(8, 8);
    board.set({ file: 0, rank: 6 }, mk('pawn', 'white', 'p'));
    board.set({ file: 4, rank: 0 }, mk('king', 'white', 'wk'));
    board.set({ file: 4, rank: 7 }, mk('king', 'black', 'bk'));

    const ctx = buildRuleContext(board, 'white', noRights(), null, 0, [], [], defaultRuleSet());
    const promos = getLegalMoves(ctx, defaultRuleSet()).filter(m => m.promotion);
    const kinds = new Set(promos.map(m => m.promotion));
    expect(kinds).toEqual(new Set(['queen', 'rook', 'bishop', 'knight']));
  });
});