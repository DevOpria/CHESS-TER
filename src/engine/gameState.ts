import { Board } from './board';
import type {
  BoardSnapshot, Color, GameState, GameStatus, Move, MoveRecord, PieceId, Square,
} from './types';
import { MoveFlag, squareToAlgebraic } from './types';
import type { Rule, MutableSnapshot } from './rules/Rule';
import { getLegalMoves, buildRuleContext } from './moveGeneration';
import { CheckRule } from './rules/CheckRule';
import { defaultRuleSet } from './rules/defaultRuleSet';
import { PIECE_REGISTRY } from './registry';
import { toSAN } from './notation';
import type { EventBus } from './events';

// Импорт фигур, чтобы зарегистрироваться (side-effect)
import './registry';

export interface EngineConfig {
  rules?: Rule[];
  events?: EventBus;
  width?: number;
  height?: number;
}

let pieceCounter = 0;
function nextId(prefix: string): string {
  pieceCounter++;
  return `${prefix}-${pieceCounter}`;
}

/** Создаёт стартовую позицию. */
export function createInitialState(config: EngineConfig = {}): GameState {
  const width = config.width ?? 8;
  const height = config.height ?? 8;

  const pieces: Array<{ piece: import('./types').Piece; square: Square }> = [];
  // Standard placement для 8x8. Для нестандартных — только "пешки+фигуры на краях".
  const backRank: string[] = [];
  const standardBack = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  if (width === 8) {
    for (let i = 0; i < 8; i++) backRank.push(standardBack[i]!);
  } else {
    // Пропорционально: ставим ферзя в центр, короля рядом, остальное — как получится.
    for (let f = 0; f < width; f++) {
      if (f < 4) backRank.push(['rook', 'knight', 'bishop', 'queen'][f]!);
      else if (f >= width - 4) backRank.push([null, 'bishop', 'knight', 'rook'][f - (width - 4)] ?? 'rook');
      else backRank.push('pawn'); // заглушка для широких досок (не рекомендуется без настройки)
    }
  }

  const mk = (kind: string, color: Color): import('./types').Piece => ({
    id: nextId(kind),
    kind,
    color,
    data: { hasMoved: false },
  });

  for (let f = 0; f < width; f++) {
    pieces.push({ piece: mk(backRank[f]!, 'white'), square: { file: f, rank: 0 } });
    pieces.push({ piece: mk('pawn', 'white'), square: { file: f, rank: 1 } });
    pieces.push({ piece: mk('pawn', 'black'), square: { file: f, rank: height - 2 } });
    pieces.push({ piece: mk(backRank[f]!, 'black'), square: { file: f, rank: height - 1 } });
  }

  const board = Board.from(width, height, pieces);
  const snapshot: BoardSnapshot = {
    width,
    height,
    pieces: board.entries().map(e => ({ id: e.piece.id, piece: e.piece, square: e.square })),
    sideToMove: 'white',
    castlingRights: {
      white: { kingSide: true, queenSide: true },
      black: { kingSide: true, queenSide: true },
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    positionKey: computePositionKey(board, 'white', {
      white: { kingSide: true, queenSide: true },
      black: { kingSide: true, queenSide: true },
    }, null),
  };

  return {
    board: snapshot,
    history: [],
    historyIndex: 0,
    status: { kind: 'playing' },
  };
}

export function boardFromSnapshot(snapshot: BoardSnapshot): Board {
  const pieces = snapshot.pieces.map(p => ({ piece: p.piece, square: p.square }));
  return Board.from(snapshot.width, snapshot.height, pieces);
}

function snapshotBoard(board: Board): BoardSnapshot['pieces'] {
  return board.entries().map(e => ({ id: e.piece.id, piece: e.piece, square: e.square }));
}

export function computePositionKey(
  board: Board,
  sideToMove: Color,
  castlingRights: Record<Color, { kingSide: boolean; queenSide: boolean }>,
  enPassantTarget: Square | null
): string {
  const entries = board.entries()
    .map(e => `${e.piece.kind}${e.piece.color === 'white' ? 'w' : 'b'}@${e.square.file},${e.square.rank}`)
    .sort();
  const cr = `${castlingRights.white.kingSide ? 'K' : ''}${castlingRights.white.queenSide ? 'Q' : ''}${castlingRights.black.kingSide ? 'k' : ''}${castlingRights.black.queenSide ? 'q' : ''}`;
  const ep = enPassantTarget ? `${enPassantTarget.file},${enPassantTarget.rank}` : '-';
  return `${sideToMove}|${cr}|${ep}|${entries.join('|')}`;
}

/** Применить ход: чистая функция, возвращает новое состояние. */
export function applyMove(
  state: GameState,
  move: Move,
  rules: Rule[] = defaultRuleSet(),
  events?: EventBus
): GameState {
  const snapshot = state.board;
  const board = boardFromSnapshot(snapshot);
  const ctx = buildRuleContext(
    board,
    snapshot.sideToMove,
    cloneCastling(snapshot.castlingRights),
    snapshot.enPassantTarget,
    snapshot.halfMoveClock,
    state.history.slice(0, state.historyIndex).map(r => r.snapshotAfter.positionKey),
    state.history.slice(0, state.historyIndex).map(r => r.move),
    rules
  );

  // onBeforeMove
  for (const r of rules) {
    if (r.onBeforeMove) {
      const res = r.onBeforeMove(ctx, move);
      if (!res.allowed) return state;
    }
  }

  const movedPiece = board.get(move.from);
  if (!movedPiece) return state;

  // выполним на клоне
  const capturedPiece = move.capturedId ? board.findPiece(move.capturedId)?.piece : undefined;

  // EN PASSANT — снять пешку
  if ((move.flags & MoveFlag.EnPassant) !== 0) {
    const dir = movedPiece.color === 'white' ? -1 : 1;
    board.remove({ file: move.to.file, rank: move.to.rank + dir });
  } else if (capturedPiece) {
    const c = board.findPiece(capturedPiece.id);
    if (c) board.remove(c.square);
  }

  board.remove(move.from);

  // Превращение
  let placedPiece = movedPiece;
  if (move.promotion) {
    const ctor = PIECE_REGISTRY.getPiece(move.promotion);
    if (!ctor) return state;
    placedPiece = new ctor({
      id: movedPiece.id,
      kind: move.promotion,
      color: movedPiece.color,
      data: { ...movedPiece.data, hasMoved: true },
    });
  } else {
    placedPiece = { ...movedPiece, data: { ...movedPiece.data, hasMoved: true } };
  }
  board.set(move.to, placedPiece);

  // Рокировка: переместить ладью
  if ((move.flags & MoveFlag.CastleKingside) !== 0) {
    const rank = move.from.rank;
    const rook = board.remove({ file: board.width - 1, rank });
    if (rook) board.set({ file: move.to.file - 1, rank }, rook);
  } else if ((move.flags & MoveFlag.CastleQueenside) !== 0) {
    const rank = move.from.rank;
    const rook = board.remove({ file: 0, rank });
    if (rook) board.set({ file: move.to.file + 1, rank }, rook);
  }

  const nextSide: Color = snapshot.sideToMove === 'white' ? 'black' : 'white';
  const mutable: MutableSnapshot = {
    castlingRights: cloneCastling(snapshot.castlingRights),
    enPassantTarget: null,
    halfMoveClock: snapshot.halfMoveClock,
    positionHistory: state.history.slice(0, state.historyIndex).map(r => r.snapshotAfter.positionKey),
    moveHistory: state.history.slice(0, state.historyIndex).map(r => r.move),
    board,
    sideToMove: nextSide,
  };

  for (const rule of rules) {
    rule.onAfterMove?.(ctx, move, mutable);
  }

  const newSide = mutable.sideToMove;
  const newPosKey = computePositionKey(board, newSide, mutable.castlingRights, mutable.enPassantTarget);
  mutable.positionHistory = [...mutable.positionHistory, newPosKey];
  mutable.moveHistory = [...mutable.moveHistory, move];

  const newSnapshot: BoardSnapshot = {
    width: snapshot.width,
    height: snapshot.height,
    pieces: snapshotBoard(board),
    sideToMove: newSide,
    castlingRights: mutable.castlingRights,
    enPassantTarget: mutable.enPassantTarget,
    halfMoveClock: mutable.halfMoveClock,
    positionKey: newPosKey,
  };

  // Статус
  let status: GameStatus = { kind: 'playing' };
  const nextCtx = buildRuleContext(
    board, newSide, mutable.castlingRights, mutable.enPassantTarget,
    mutable.halfMoveClock, mutable.positionHistory, mutable.moveHistory, rules
  );
  const legalMovesForNext = getLegalMoves(nextCtx, rules);
  const hasLegal = legalMovesForNext.length > 0;

  const inCheck = CheckRule.isInCheck(board, newSide);
  if (!hasLegal) {
    status = inCheck
      ? { kind: 'checkmate', winner: newSide === 'white' ? 'black' : 'white' }
      : { kind: 'stalemate' };
  } else {
    for (const rule of rules) {
      if (rule.evaluateStatus) {
        const r = rule.evaluateStatus(nextCtx, { ...mutable, board }, hasLegal);
        if (r.status) { status = r.status; break; }
      }
    }
  }

  // SAN
  const san = toSAN(state, move, rules, board, status);

  const record: MoveRecord = { move, san, snapshotAfter: newSnapshot };
  const newHistory = state.history.slice(0, state.historyIndex).concat(record);

  if (events) {
    events.emit({ type: 'onMoveMade', move });
    if (capturedPiece) events.emit({ type: 'onPieceCaptured', move, capturedId: capturedPiece.id });
    if (inCheck && status.kind === 'playing') events.emit({ type: 'onCheck', color: newSide });
    if (status.kind !== 'playing') events.emit({ type: 'onGameOver', status });
  }

  return {
    board: newSnapshot,
    history: newHistory,
    historyIndex: newHistory.length,
    status,
  };
}

export function undo(state: GameState): GameState {
  if (state.historyIndex === 0) return state;
  const idx = state.historyIndex - 1;
  const snap = idx === 0 ? createInitialState().board : state.history[idx - 1]!.snapshotAfter;
  return {
    board: snap,
    history: state.history,
    historyIndex: idx,
    status: { kind: 'playing' }, // TODO-статус — пересчитать при необходимости
  };
}

export function redo(state: GameState): GameState {
  if (state.historyIndex >= state.history.length) return state;
  const record = state.history[state.historyIndex]!;
  return {
    board: record.snapshotAfter,
    history: state.history,
    historyIndex: state.historyIndex + 1,
    status: { kind: 'playing' },
  };
}

function cloneCastling(c: Record<Color, { kingSide: boolean; queenSide: boolean }>) {
  return {
    white: { ...c.white },
    black: { ...c.black },
  } as Record<Color, { kingSide: boolean; queenSide: boolean }>;
}

export { squareToAlgebraic };