import { AbstractPiece } from './Piece';
import type { Board } from '../board';
import type { Square } from '../types';
import { ray } from '../coords';

const DIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
  [1, 1], [1, -1], [-1, 1], [-1, -1],
];

export class Queen extends AbstractPiece {
  getAttackSquares(board: Board, pos: Square): Set<string> {
    const out = new Set<string>();
    for (const [df, dr] of DIRS) {
      for (const sq of ray(pos, df, dr, board.width, board.height, false)) {
        const p = board.get(sq);
        out.add(`${sq.file},${sq.rank}`);
        if (p) break;
      }
    }
    return out;
  }
}