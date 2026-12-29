import { describe, it, expect } from 'vitest';
import { Board } from '@engine/board';
import { PIECE_REGISTRY } from '@engine/registry';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import { applyMove, createInitialState, boardFromSnapshot } from '@engine/gameState';
import type { Piece } from '@engine/types';

const mk = (kind: string, color: 'white' | 'black', id: string): Piece =>
  PIECE_REGISTRY.create({ kind, color, id });

const noRights = () => ({
  white: { kingSide: false, queenSide: false },
  black: { kingSide: false, queenSide: false },
});

describe('Checkmate & stalemate', () => {
  it('detects checkmate (Fool’s mate)', () => {
    let state = createInitialState();
    const rules = defaultRuleSet();
    const play = (fromFile: number, fromRank: number, toFile: number, toRank: number) => {
      const board = boardFromSnapshot(state.board);
      const ctx = buildRuleContext(board, state.board.sideToMove, state.board.castlingRights, null, 0, [], [], rules);
      const m = getLegalMoves(ctx, rules).find(m =>
        m.from.file === fromFile && m.from.rank === fromRank &&
        m.to.file === toFile && m.to.rank === toRank
      );
      if (!m) throw new Error(`No move ${fromFile},${fromRank} → ${toFile},${toRank}`);
      state = applyMove(state, m, rules);
    };
    // f3 e5 g4 Qh4#
    play(5, 1, 5, 2); // f2-f3
    play(4, 6, 4, 4); // e7-e5
    play(6, 1, 6, 3); // g2-g4
    play(3, 7, 7, 3); // Qd8-h4
    expect(state.status.kind).toBe('checkmate');
    expect(state.status.winner).toBe('black');
  });

  it('detects stalemate', () => {
    // Позиция: белый король a1, чёрная ферзь b6, чёрный король c3. Ход белых.
    const board = new Board(8, 8);
    board.set({ file: 0, rank: 0 }, mk('king', 'white', 'wk'));
    board.set({ file: 1, rank: 5 }, mk('queen', 'black', 'bq'));
    board.set({ file: 2, rank: 2 }, mk('king', 'black', 'bk'));

    const ctx = buildRuleContext(board, 'white', noRights(), null, 0, [], [], defaultRuleSet());
    const legal = getLegalMoves(ctx, defaultRuleSet());
    expect(legal.length).toBe(0);
  });
});