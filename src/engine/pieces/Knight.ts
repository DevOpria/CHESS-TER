import { AbstractPiece } from './Piece';
import type { Board } from '../board';
import type { Square } from '../types';
import { offsets } from '../coords';

const DELTAS: ReadonlyArray<readonly [number, number]> = [
  [1, 2], [2, 1], [-1, 2], [-2, 1],
  [1, -2], [2, -1], [-1, -2], [-2, -1],
];

export class Knight extends AbstractPiece {
  getAttackSquares(board: Board, pos: Square): Set<string> {
    const out = new Set<string>();
    for (const s of offsets(pos, DELTAS, board.width, board.height, false)) {
      out.add(`${s.file},${s.rank}`);
    }
    return out;
  }
}