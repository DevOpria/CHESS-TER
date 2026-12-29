import { describe, it, expect } from 'vitest';
import { applyMove, createInitialState, undo, redo, boardFromSnapshot } from '@engine/gameState';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';

describe('Undo/Redo', () => {
  it('undoes and redoes a move', () => {
    const rules = defaultRuleSet();
    let state = createInitialState();
    const board = boardFromSnapshot(state.board);
    const ctx = buildRuleContext(board, 'white', state.board.castlingRights, null, 0, [], [], rules);
    const e4 = getLegalMoves(ctx, rules).find(m =>
      m.from.file === 4 && m.from.rank === 1 && m.to.file === 4 && m.to.rank === 3
    )!;
    const after = applyMove(state, e4, rules);
    expect(after.historyIndex).toBe(1);

    const undone = undo(after);
    expect(undone.historyIndex).toBe(0);

    const redone = redo(undone);
    expect(redone.historyIndex).toBe(1);
    expect(redone.board.positionKey).toBe(after.board.positionKey);
  });
});