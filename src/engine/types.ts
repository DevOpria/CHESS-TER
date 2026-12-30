export type Color = 'white' | 'black';

export interface Square {
  readonly file: number;
  readonly rank: number;
}

export type PieceId = string;
export type PieceKind = string;

export interface Piece {
  readonly id: PieceId;
  readonly kind: PieceKind;
  readonly color: Color;
  readonly data: Readonly<Record<string, unknown>>;
}

export type CardId = string;

export interface CardInstance {
  readonly id: CardId;
  readonly owner: Color;
  readonly used?: boolean;
}

export const enum MoveFlag {
  Normal = 0,
  Capture = 1 << 0,
  EnPassant = 1 << 1,
  CastleKingside = 1 << 2,
  CastleQueenside = 1 << 3,
  Promotion = 1 << 4,
  PawnDoublePush = 1 << 5,
  Card = 1 << 6,
}

export interface Move {
  readonly from: Square;
  readonly to: Square;
  readonly pieceId: PieceId;
  readonly capturedId?: PieceId;
  readonly promotion?: PieceKind;
  readonly flags: number;
  readonly cardId?: CardId;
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
  readonly statusAfter: GameStatus;
  readonly cardId?: CardId;
}

export interface CatacombState {
  readonly cells: Square[];
  readonly startTurn: number;
}

export interface BoardSnapshot {
  readonly width: number;
  readonly height: number;
  readonly pieces: ReadonlyArray<{ id: PieceId; piece: Piece; square: Square }>;
  readonly sideToMove: Color;
  readonly castlingRights: Readonly<Record<Color, { kingSide: boolean; queenSide: boolean }>>;
  readonly enPassantTarget: Square | null;
  readonly halfMoveClock: number;
  readonly positionKey: string;
  readonly hands: Readonly<Record<Color, readonly CardInstance[]>>;
  readonly decks: Readonly<Record<Color, readonly CardInstance[]>>;
  readonly discards: Readonly<Record<Color, readonly CardInstance[]>>;
  readonly points: Readonly<Record<Color, number>>;
  readonly activeModifiers: readonly string[];
  readonly catacomb: CatacombState | null;
}

export interface GameState {
  readonly board: BoardSnapshot;
  readonly history: MoveRecord[];
  readonly historyIndex: number;
  readonly status: GameStatus;
  readonly initialSnapshot: BoardSnapshot;
  readonly hands: Readonly<Record<Color, readonly CardInstance[]>>;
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