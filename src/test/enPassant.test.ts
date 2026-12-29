import { describe, it, expect } from 'vitest';
import { Board } from '@engine/board';
import { PIECE_REGISTRY } from '@engine/registry';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import { applyMove, boardFromSnapshot, createInitialState } from '@engine/gameState';

describe('En passant', () => {
  it('captures pawn that double-pushed', () => {
    const rules = defaultRuleSet();
    let state = createInitialState();
    const play = (ff: number, fr: number, tf: number, tr: number) => {
      const board = boardFromSnapshot(state.board);
      const ctx = buildRuleContext(board, state.board.sideToMove, state.board.castlingRights, state.board.enPassantTarget, 0, [], [], rules);
      const m = getLegalMoves(ctx, rules).find(m =>
        m.from.file === ff && m.from.rank === fr && m.to.file === tf && m.to.rank === tr
      );
      if (!m) throw new Error(`no move ${ff},${fr}→${tf},${tr}`);
      state = applyMove(state, m, rules);
    };
    // e2-e4 a7-a6 e4-e5 d7-d5 exd6 e.p.
    play(4, 1, 4, 3); // e4
    play(0, 6, 0, 5); // a6
    play(4, 3, 4, 4); // e5
    play(3, 6, 3, 4); // d5
    expect(state.board.enPassantTarget).toEqual({ file: 3, rank: 5 });

    const board = boardFromSnapshot(state.board);
    const ctx = buildRuleContext(board, 'white', state.board.castlingRights, state.board.enPassantTarget, 0, [], [], rules);
    const ep = getLegalMoves(ctx, rules).find(m => (m.flags & (1 << 1)) !== 0);
    expect(ep).toBeDefined();
    expect(ep!.to).toEqual({ file: 3, rank: 5 });

    state = applyMove(state, ep!, rules);
    // чёрная пешка d5 снята
    const after = boardFromSnapshot(state.board);
    expect(after.get({ file: 3, rank: 4 })).toBeUndefined();
  });
});