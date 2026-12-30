import type { Board } from '../board';
import type { Piece, Square, CatacombState } from '../types';
import type { Modifier, ModifierContext, ModifierResult } from './types';
import { CATACOMBS_ID, catacombsCellCount, randomCells } from './catacombs';

export const MIROZDANIE_ID = 'mirozdanie';

/**
 * Поворот позиции на 90° (фигуры) + расширение поперёк хода пешек до 10.
 * После поворота пешки идут по горизонтали (влево/вправо), поэтому:
 *   - вдоль хода пешек (file) — 8 клеток (как было по высоте),
 *   - поперёк (rank) — 10 клеток.
 * Итог: доска 8×10.
 */
export function rotate90AndExpand(board: Board): Board {
  const oldW = board.width;   // 8
  const oldH = board.height;  // 8
  // после поворота 90° по часовой:
  //   новая ширина = oldH (8), новая высота = oldW (8)
  const rotatedW = oldH;
  const rotatedH = oldW;

  // затем расширяем поперёк хода пешек (по rank) до 10:
  const finalW = rotatedW; // 8
  const finalH = 10;
  const shiftRank = Math.floor((finalH - rotatedH) / 2); // (10 - 8) / 2 = 1

  const pieces: Array<{ piece: Piece; square: Square }> = [];
  for (const e of board.entries()) {
    const f = e.square.file;
    const r = e.square.rank;
    // поворот 90° по часовой: (f, r) -> (r, oldW - 1 - f)
    const rotatedFile = r;
    const rotatedRank = oldW - 1 - f;
    const finalFile = rotatedFile;
    const finalRank = rotatedRank + shiftRank;
    if (finalFile >= 0 && finalFile < finalW && finalRank >= 0 && finalRank < finalH) {
      pieces.push({ piece: e.piece, square: { file: finalFile, rank: finalRank } });
    }
  }
  return Board.from(finalW, finalH, pieces, true);
}

export class MirozdanieModifier implements Modifier {
  readonly id = MIROZDANIE_ID;
  readonly title = 'Мироздание';
  readonly description =
    'Позиция поворачивается на 90°. Пешки начинают идти вбок (белые — вправо, чёрные — влево). Поле расширяется до 8×10 (вдоль хода пешек — 8, поперёк — 10). Рокировка отключается. Если активны Катакомбы — их клеток становится 18.';
  readonly shortDescription =
    'Поворот позиции на 90°, пешки идут вбок, поле 8×10, рокировка отключена, Катакомбы — 18.';

  onAfterMove(
    ctx: ModifierContext,
    _move: unknown,
    state: { catacomb: CatacombState | null }
  ): ModifierResult | void {
    const newBoard = rotate90AndExpand(ctx.board);

    if (state.catacomb && ctx.activeModifiers.includes(CATACOMBS_ID)) {
      const count = catacombsCellCount(ctx.activeModifiers);
      state.catacomb = {
        cells: randomCells(newBoard, count),
        startTurn: state.catacomb.startTurn,
      };
    }

    return { board: newBoard };
  }
}