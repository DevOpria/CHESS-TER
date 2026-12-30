import type { Board } from '../board';
import type { CatacombState, GameStatus, Square } from '../types';
import type { Modifier, ModifierContext, ModifierResult } from './types';

export const CATACOMBS_ID = 'catacombs';

function randomCells(board: Board, count: number): Square[] {
  const all: Square[] = [];
  for (let rank = 0; rank < board.height; rank++) {
    for (let file = 0; file < board.width; file++) {
      all.push({ file, rank });
    }
  }
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return all.slice(0, Math.min(count, all.length));
}

export function createCatacombs(board: Board, startTurn: number): CatacombState {
  return { cells: randomCells(board, 10), startTurn };
}

export function harvestCatacombs(
  board: Board,
  catacomb: CatacombState
): GameStatus | null {
  for (const cell of catacomb.cells) {
    if (board.get(cell)) board.remove(cell);
  }

  const whiteHasKing = board.entries().some(
    e => e.piece.color === 'white' && (e.piece.kind === 'king' || e.piece.data?.isShadowKing === true)
  );
  const blackHasKing = board.entries().some(
    e => e.piece.color === 'black' && (e.piece.kind === 'king' || e.piece.data?.isShadowKing === true)
  );

  if (whiteHasKing && blackHasKing) return null;
  if (whiteHasKing && !blackHasKing) return { kind: 'checkmate', winner: 'white', reason: 'catacombs' };
  if (!whiteHasKing && blackHasKing) return { kind: 'checkmate', winner: 'black', reason: 'catacombs' };
  return { kind: 'draw', reason: 'catacombs' };
}

export class CatacombsModifier implements Modifier {
  readonly id = CATACOMBS_ID;
  readonly title = 'Катакомбы';
  readonly description =
    'На доске появляются 10 красных клеток. Каждые 3 хода всё, что на них стоит (включая королей), исчезает. Каждые 5 ходов клетки переставляются.';
  readonly shortDescription =
    '10 красных клеток: каждые 3 хода съедают фигуры, каждые 5 — меняют место.';

  onAfterMove(
    ctx: ModifierContext,
    _move: unknown,
    state: { catacomb: CatacombState | null }
  ): ModifierResult | void {
    const cat = state.catacomb;
    if (!cat) return;
    const since = ctx.historyIndex - cat.startTurn;
    if (since <= 0) return;

    // Позиция внутри 5-ходового цикла: 1..5.
    const cyclePos = ((since - 1) % 5) + 1;

    let status: GameStatus | null = null;

    if (cyclePos === 3) {
      status = harvestCatacombs(ctx.board, cat);
    }

    if (cyclePos === 5) {
      state.catacomb = {
        cells: randomCells(ctx.board, 10),
        startTurn: cat.startTurn,
      };
    }

    if (status) return { status };
  }
}

export { randomCells };