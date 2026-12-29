export type Color = 'white' | 'black';

export interface Square {
  readonly file: number; // 0..width-1
  readonly rank: number; // 0..height-1
}

export type PieceId = string;

/** Идентификатор типа фигуры. Регистрируется в PIECE_REGISTRY. */
export type PieceKind = string;

export interface Piece {
  readonly id: PieceId;
  readonly kind: PieceKind;
  readonly color: Color;
  /** Произвольные данные (например, "hasMoved" для рокировки, магические заряды). */
  readonly data: Readonly<Record<string, unknown>>;
}

export const enum MoveFlag {
  Normal = 0,
  Capture = 1 << 0,
  EnPassant = 1 << 1,
  CastleKingside = 1 << 2,
  CastleQueenside = 1 << 3,
  Promotion = 1 << 4,
  PawnDoublePush = 1 << 5,
}

export interface Move {
  readonly from: Square;
  readonly to: Square;
  readonly pieceId: PieceId;
  readonly capturedId?: PieceId;
  readonly promotion?: PieceKind;
  readonly flags: number;
  /** Дополнительные метаданные (например, при "пропуске хода"). */
  readonly meta?: Readonly<Record<string, unknown>>;
}

export interface GameStatus {
  readonly kind: 'playing' | 'checkmate' | 'stalemate' | 'draw';
  readonly winner?: Color;
  readonly reason?: string;
}

export interface MoveRecord {
  readonly move: Move;
  readonly san: string;
  readonly snapshotAfter: BoardSnapshot;
  readonly statusAfter: GameStatus;   // ← добавить
}

export interface BoardSnapshot {
  readonly width: number;
  readonly height: number;
  readonly pieces: ReadonlyArray<{ id: PieceId; piece: Piece; square: Square }>;
  readonly sideToMove: Color;
  readonly castlingRights: Readonly<Record<Color, { kingSide: boolean; queenSide: boolean }>>;
  readonly enPassantTarget: Square | null;
  readonly halfMoveClock: number;
  /** Хеш позиции для повторения. */
  readonly positionKey: string;
}

export interface GameState {
  readonly board: BoardSnapshot;
  readonly history: MoveRecord[];
  readonly historyIndex: number;
  readonly status: GameStatus;
  readonly initialSnapshot: BoardSnapshot;   // ← новое
}

export function squaresEqual(a: Square, b: Square): boolean {
  return a.file === b.file && a.rank === b.rank;
}

export function squareKey(s: Square): string {
  return `${s.file},${s.rank}`;
}

export function squareToAlgebraic(s: Square, height: number): string {
  const file = String.fromCharCode(97 + s.file);
  const rank = s.rank + 1;
  return `${file}${rank}`;
}

export function algebraicToSquare(str: string): Square {
  const file = str.charCodeAt(0) - 97;
  const rank = parseInt(str.slice(1), 10) - 1;
  return { file, rank };
}