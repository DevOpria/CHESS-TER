import type { Color, Piece, PieceId, Square } from './types';
import { squareKey } from './types';
import { inBounds } from './coords';

export class Board {
  readonly width: number;
  readonly height: number;
  readonly rotated90: boolean;
  private cells: Map<string, Piece>;

  constructor(
    width: number,
    height: number,
    cells?: Map<string, Piece>,
    rotated90 = false
  ) {
    this.width = width;
    this.height = height;
    this.rotated90 = rotated90;
    this.cells = cells ? new Map(cells) : new Map();
  }

  static from(
    w: number,
    h: number,
    pieces: ReadonlyArray<{ piece: Piece; square: Square }>,
    rotated90 = false
  ): Board {
    const map = new Map<string, Piece>();
    for (const { piece, square } of pieces) {
      map.set(squareKey(square), piece);
    }
    return new Board(w, h, map, rotated90);
  }

  clone(): Board {
    return new Board(this.width, this.height, this.cells, this.rotated90);
  }

  get(square: Square): Piece | undefined {
    return this.cells.get(squareKey(square));
  }

  set(square: Square, piece: Piece | null): void {
    if (!inBounds(square, this.width, this.height)) {
      throw new Error(`Square out of bounds: ${square.file},${square.rank}`);
    }
    if (piece === null) this.cells.delete(squareKey(square));
    else this.cells.set(squareKey(square), piece);
  }

  remove(square: Square): Piece | undefined {
    const p = this.cells.get(squareKey(square));
    if (p) this.cells.delete(squareKey(square));
    return p;
  }

  entries(): Array<{ square: Square; piece: Piece }> {
    const out: Array<{ square: Square; piece: Piece }> = [];
    for (const [key, piece] of this.cells) {
      const [f, r] = key.split(',').map(Number) as [number, number];
      out.push({ square: { file: f, rank: r }, piece });
    }
    return out;
  }

  findPiece(id: PieceId): { piece: Piece; square: Square } | undefined {
    for (const e of this.entries()) if (e.piece.id === id) return e;
    return undefined;
  }

  findKing(color: Color): { piece: Piece; square: Square } | undefined {
    for (const e of this.entries()) {
      if (e.piece.color === color && e.piece.kind === 'king') return e;
    }
    return undefined;
  }
}