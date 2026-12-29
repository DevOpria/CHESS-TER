import { describe, it, expect, afterEach } from 'vitest';
import { Board } from '@engine/board';
import { PIECE_REGISTRY } from '@engine/registry';
import { AbstractPiece } from '@engine/pieces/Piece';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import type { Square } from '@engine/types';
import { offsets } from '@engine/coords';
import type { Rule } from '@engine/rules/Rule';

/** Фиктивная фигура: "косой ход на (1,1)" — аналог короля только по диагонали. */
class DiagonalStepper extends AbstractPiece {
  getAttackSquares(board: Board, pos: Square): Set<string> {
    const out = new Set<string>();
    for (const s of offsets(pos, [[1,1],[1,-1],[-1,1],[-1,-1]], board.width, board.height, false)) {
      out.add(`${s.file},${s.rank}`);
    }
    return out;
  }
}

/** Фиктивное правило: запрет всех ходов "наверх" (учебное). */
class NoNorthRule implements Rule {
  readonly id = 'noNorth';
  filterLegalMoves(_ctx: import('@engine/rules/Rule').RuleContext, moves: import('@engine/types').Move[]) {
    return moves.filter(m => m.to.rank <= m.from.rank);
  }
}

describe('Extensibility', () => {
  afterEach(() => {
    // ничего — реестр глобальный, чтобы не ломать следующие тесты, регистрируем уникальный kind.
  });

  it('accepts new piece and new rule via registry', () => {
    PIECE_REGISTRY.register('diagStepper', DiagonalStepper);

    const board = new Board(8, 8);
    board.set({ file: 3, rank: 3 }, PIECE_REGISTRY.create({ kind: 'diagStepper', color: 'white', id: 'd1' }));
    board.set({ file: 0, rank: 0 }, PIECE_REGISTRY.create({ kind: 'king', color: 'white', id: 'wk' }));
    board.set({ file: 7, rank: 7 }, PIECE_REGISTRY.create({ kind: 'king', color: 'black', id: 'bk' }));

    const rules = [...defaultRuleSet(), new NoNorthRule()];
    const ctx = buildRuleContext(board, 'white',
      { white: { kingSide: false, queenSide: false }, black: { kingSide: false, queenSide: false } },
      null, 0, [], [], rules
    );
    const moves = getLegalMoves(ctx, rules).filter(m => m.pieceId === 'd1');
    // Без правила было бы 4 диагонали. С правилом — только те, что «вниз» (rank <= 3)
    expect(moves.every(m => m.to.rank <= 3)).toBe(true);
    expect(moves.length).toBeGreaterThan(0);
  });
});