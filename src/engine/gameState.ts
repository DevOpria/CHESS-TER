import { Board } from './board';
import type {
  BoardSnapshot, Color, GameState, GameStatus, Move, MoveRecord, Piece, Square, CardInstance, CatacombState,
} from './types';
import { MoveFlag, squareToAlgebraic } from './types';
import type { Rule, MutableSnapshot } from './rules/Rule';
import { getLegalMoves, buildRuleContext } from './moveGeneration';
import { CheckRule } from './rules/CheckRule';
import { defaultRuleSet } from './rules/defaultRuleSet';
import { PIECE_REGISTRY } from './registry';
import { toSAN } from './notation';
import type { EventBus } from './events';
import { CARD_DEFS, chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall, caesarDefection } from './cards/registry';
import { dealInitialHand, DRAW_PER_TURN } from './cards/cardConfig';
import { MODIFIER_LIST, CATACOMBS_ID, MIROZDANIE_ID, getModifier } from './modifiers/registry';
import { createCatacombs, catacombsCellCount } from './modifiers/catacombs';

import './registry';

export interface EngineConfig {
  rules?: Rule[];
  events?: EventBus;
  width?: number;
  height?: number;
}

export interface PlayCardResult {
  state: GameState;
  spawned: Square[];
  cardId?: string;
}

let pieceCounter = 0;
function nextId(prefix: string): string {
  pieceCounter++;
  return `${prefix}-${pieceCounter}`;
}

function hasKingLike(board: Board, color: Color): boolean {
  return board.entries().some(e =>
    e.piece.color === color &&
    (e.piece.kind === 'king' || e.piece.data?.isShadowKing === true)
  );
}

function activateNextModifier(
  board: Board,
  historyIndex: number,
  prevActive: readonly string[],
  prevCatacomb: CatacombState | null
): { activeModifiers: string[]; catacomb: CatacombState | null } {
  const activeModifiers = [...prevActive];
  let catacomb = prevCatacomb;

  const shouldActivate =
    activeModifiers.length === 0
      ? historyIndex >= 10
      : historyIndex % 10 === 0;

  if (shouldActivate) {
    const available = MODIFIER_LIST.filter(m => !activeModifiers.includes(m.id));
    if (available.length > 0) {
      const pick = available[Math.floor(Math.random() * available.length)]!;
      activeModifiers.push(pick.id);

      if (pick.id === CATACOMBS_ID) {
        const count = catacombsCellCount(activeModifiers);
        catacomb = createCatacombs(board, historyIndex, count);
      }
    }
  }

  return { activeModifiers, catacomb };
}

function applyActiveModifiers(
  board: Board,
  historyIndex: number,
  sideToMove: Color,
  move: Move,
  activeModifiers: string[],
  catacomb: CatacombState | null
): { board: Board; catacomb: CatacombState | null; status: GameStatus | null } {
  let currentBoard = board;
  let cat = catacomb;
  let status: GameStatus | null = null;

  for (const modId of activeModifiers) {
    const mod = getModifier(modId);
    if (!mod) continue;
    const stateForMod = { catacomb: cat };
    const res = mod.onAfterMove?.(
      { board: currentBoard, historyIndex, sideToMove, activeModifiers },
      move,
      stateForMod
    );
    cat = stateForMod.catacomb;
    if (res?.board) currentBoard = res.board;
    if (res?.status) {
      status = res.status;
      break;
    }
  }

  return { board: currentBoard, catacomb: cat, status };
}

export function createInitialState(config: EngineConfig = {}): GameState {
  const width = config.width ?? 8;
  const height = config.height ?? 8;

  const pieces: Array<{ piece: Piece; square: Square }> = [];
  const backRank: string[] = [];
  const standardBack = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  if (width === 8) {
    for (let i = 0; i < 8; i++) backRank.push(standardBack[i]!);
  } else {
    for (let f = 0; f < width; f++) {
      if (f < 4) backRank.push(['rook', 'knight', 'bishop', 'queen'][f]!);
      else if (f >= width - 4) backRank.push([null, 'bishop', 'knight', 'rook'][f - (width - 4)] ?? 'rook');
      else backRank.push('pawn');
    }
  }

  const mk = (kind: string, color: Color): Piece => ({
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

  const board = Board.from(width, height, pieces, false);
  const white = dealInitialHand('white');
  const black = dealInitialHand('black');

  const hands = { white: white.hand, black: black.hand };
  const decks = { white: white.deck, black: black.deck };
  const discards = { white: [] as CardInstance[], black: [] as CardInstance[] };
  const points = { white: 0, black: 0 };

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
    hands,
    decks,
    discards,
    points,
    activeModifiers: [],
    catacomb: null,
  };

  return {
    board: snapshot,
    history: [],
    historyIndex: 0,
    status: { kind: 'playing' },
    initialSnapshot: snapshot,
    hands,
  };
}

export function boardFromSnapshot(snapshot: BoardSnapshot): Board {
  const pieces = snapshot.pieces.map(p => ({ piece: p.piece, square: p.square }));
  const rotated = snapshot.activeModifiers.includes(MIROZDANIE_ID);
  return Board.from(snapshot.width, snapshot.height, pieces, rotated);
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

function evaluateStatusFor(
  board: Board,
  sideToMove: Color,
  castlingRights: Record<Color, { kingSide: boolean; queenSide: boolean }>,
  enPassantTarget: Square | null,
  halfMoveClock: number,
  positionHistory: string[],
  moveHistory: Move[],
  rules: Rule[]
): GameStatus {
  const whiteKing = hasKingLike(board, 'white');
  const blackKing = hasKingLike(board, 'black');
  if (!whiteKing || !blackKing) {
    const winner: Color = whiteKing ? 'white' : 'black';
    return { kind: 'checkmate', winner, reason: 'king captured' };
  }

  const ctx = buildRuleContext(
    board, sideToMove, castlingRights, enPassantTarget,
    halfMoveClock, positionHistory, moveHistory, rules
  );
  const legal = getLegalMoves(ctx, rules);
  const hasLegal = legal.length > 0;
  const inCheck = CheckRule.isInCheck(board, sideToMove);
  const hasShadow = board.entries().some(e =>
    e.piece.color === sideToMove && e.piece.data?.isShadowKing === true
  );

  if (!hasLegal) {
    if (hasShadow) return { kind: 'playing' };
    return inCheck
      ? { kind: 'checkmate', winner: sideToMove === 'white' ? 'black' : 'white' }
      : { kind: 'stalemate' };
  }

  for (const rule of rules) {
    if (rule.evaluateStatus) {
      const r = rule.evaluateStatus(ctx, {
        castlingRights, enPassantTarget, halfMoveClock,
        positionHistory, moveHistory, board, sideToMove,
      }, hasLegal);
      if (r.status) return r.status;
    }
  }

  return { kind: 'playing' };
}

export function playCardWithResult(
  state: GameState,
  cardInstanceId: string,
  rules: Rule[] = defaultRuleSet(),
  events?: EventBus,
  target?: Square
): PlayCardResult {
  if (state.status.kind !== 'playing') return { state, spawned: [] };

  const color = state.board.sideToMove;
  const hand = state.hands[color];
  const idx = hand.findIndex(c => c.id === cardInstanceId);
  if (idx === -1) return { state, spawned: [] };
  if (hand[idx]!.used === true) return { state, spawned: [] };

  const def = CARD_DEFS[cardInstanceId];
  if (!def || !def.isPlayable(color)) return { state, spawned: [] };

  if (def.enabled === false) return { state, spawned: [] };
  const allowed = def.allowedFor ?? ['white', 'black'];
  if (!allowed.includes(color)) return { state, spawned: [] };
  if ((state.board.points[color] ?? 0) < def.cost) {
    return { state, spawned: [] };
  }

  const board = boardFromSnapshot(state.board);

  const anyKingInCheck =
    CheckRule.isInCheck(board, 'white') || CheckRule.isInCheck(board, 'black');
  if (anyKingInCheck && !def.canPlayInCheck) {
    return { state, spawned: [] };
  }

  if (cardInstanceId === 'debut-suvorov') {
    const targetIndex = state.historyIndex - 3;
    if (targetIndex < 0) return { state, spawned: [] };
    const prev = targetIndex > 0 ? state.history[targetIndex - 1]! : null;
    const snap = prev ? prev.snapshotAfter : state.initialSnapshot;
    const status = prev ? prev.statusAfter : { kind: 'playing' as const };

    const newHands: Record<Color, CardInstance[]> = {
      white: state.hands.white.map((c, i) =>
        color === 'white' && i === idx ? { ...c, used: true } : c
      ),
      black: state.hands.black.map((c, i) =>
        color === 'black' && i === idx ? { ...c, used: true } : c
      ),
    };

    const newPoints = {
      white: state.board.points.white - (color === 'white' ? def.cost : 0),
      black: state.board.points.black - (color === 'black' ? def.cost : 0),
    };

    return {
      state: {
        board: {
          ...snap,
          hands: newHands,
          points: newPoints,
        },
        history: state.history,
        historyIndex: targetIndex,
        status,
        initialSnapshot: state.initialSnapshot,
        hands: newHands,
      },
      spawned: [],
      cardId: cardInstanceId,
    };
  }

  let spawned: Square[] = [];
  if (cardInstanceId === 'debut-chingis-knights') {
    spawned = chingisKhansKnights(board, color);
  } else if (cardInstanceId === 'debut-hungry-kazakh') {
    spawned = hungryKazakh(board, color);
  } else if (cardInstanceId === 'debut-peter-great') {
    if (!target) return { state, spawned: [] };
    const res = peterTheGreat(board, color, target);
    if (!res) return { state, spawned: [] };
    spawned = [res];
  } else if (cardInstanceId === 'debut-berlin-wall') {
    spawned = berlinWall(board, color);
  } else if (cardInstanceId === 'debut-caesar') {
    if (!target) return { state, spawned: [] };
    spawned = caesarDefection(board, color, target);
    if (spawned.length === 0) return { state, spawned: [] };
  }

  if (CheckRule.isInCheck(board, color)) {
    return { state, spawned: [] };
  }

  const newSide: Color = def.consumesTurn
    ? (color === 'white' ? 'black' : 'white')
    : color;

  const posHistory = state.history.slice(0, state.historyIndex).map(r => r.snapshotAfter.positionKey);
  const moveHistory = state.history.slice(0, state.historyIndex).map(r => r.move);
  const newPosKey = computePositionKey(board, newSide, state.board.castlingRights, null);
  const fullPosHistory = [...posHistory, newPosKey];

  const newHands: Record<Color, CardInstance[]> = {
    white: state.hands.white.map((c, i) =>
      color === 'white' && i === idx ? { ...c, used: true } : c
    ),
    black: state.hands.black.map((c, i) =>
      color === 'black' && i === idx ? { ...c, used: true } : c
    ),
  };

  const newPoints = {
    white: state.board.points.white - (color === 'white' ? def.cost : 0),
    black: state.board.points.black - (color === 'black' ? def.cost : 0),
  };

  const newHistoryIndex = state.historyIndex + 1;
  const { activeModifiers, catacomb } = activateNextModifier(
    board, newHistoryIndex, state.board.activeModifiers, state.board.catacomb
  );

  const cardMove: Move = {
    from: { file: 0, rank: 0 },
    to: { file: 0, rank: 0 },
    pieceId: 'card',
    flags: MoveFlag.Card,
    cardId: cardInstanceId,
    meta: { owner: color, title: def.title },
  };

  const modResult = applyActiveModifiers(
    board, newHistoryIndex, newSide, cardMove, activeModifiers, catacomb
  );
  const finalBoard = modResult.board;

  let castlingRights = state.board.castlingRights;
  if (activeModifiers.includes(MIROZDANIE_ID)) {
    castlingRights = {
      white: { kingSide: false, queenSide: false },
      black: { kingSide: false, queenSide: false },
    };
  }

  const finalPosKey = computePositionKey(
    finalBoard, newSide, castlingRights, null
  );

  const newSnapshot: BoardSnapshot = {
    width: finalBoard.width,
    height: finalBoard.height,
    pieces: snapshotBoard(finalBoard),
    sideToMove: newSide,
    castlingRights,
    enPassantTarget: null,
    halfMoveClock: state.board.halfMoveClock + 1,
    positionKey: finalPosKey,
    hands: newHands,
    decks: state.board.decks,
    discards: state.board.discards,
    points: newPoints,
    activeModifiers,
    catacomb: modResult.catacomb,
  };

  const status = modResult.status ?? evaluateStatusFor(
    finalBoard, newSide, castlingRights, null,
    state.board.halfMoveClock + 1, fullPosHistory, moveHistory, rules
  );

  if (cardInstanceId === 'debut-peter-great') {
    if (events) {
      events.emit({
        type: 'onMoveMade',
        move: {
          from: { file: 0, rank: 0 },
          to: { file: 0, rank: 0 },
          pieceId: 'card',
          flags: MoveFlag.Card,
          cardId: cardInstanceId,
        },
      });
    }
    return {
      state: {
        board: newSnapshot,
        history: state.history,
        historyIndex: state.historyIndex,
        status,
        initialSnapshot: state.initialSnapshot,
        hands: newHands,
      },
      spawned,
      cardId: cardInstanceId,
    };
  }

  const record: MoveRecord = {
    move: cardMove,
    san: `[${def.title}]`,
    snapshotAfter: newSnapshot,
    statusAfter: status,
    cardId: cardInstanceId,
  };
  const newHistory = state.history.slice(0, state.historyIndex).concat(record);

  if (events) {
    events.emit({ type: 'onMoveMade', move: cardMove });
    if (status.kind !== 'playing') events.emit({ type: 'onGameOver', status });
  }

  return {
    state: {
      board: newSnapshot,
      history: newHistory,
      historyIndex: newHistory.length,
      status,
      initialSnapshot: state.initialSnapshot,
      hands: newHands,
    },
    spawned,
    cardId: cardInstanceId,
  };
}

export function playCard(
  state: GameState,
  cardInstanceId: string,
  rules: Rule[] = defaultRuleSet(),
  events?: EventBus,
  target?: Square
): GameState {
  return playCardWithResult(state, cardInstanceId, rules, events, target).state;
}

export function applyMove(
  state: GameState,
  move: Move,
  rules: Rule[] = defaultRuleSet(),
  events?: EventBus
): GameState {
  if (state.status.kind !== 'playing') return state;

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

  for (const r of rules) {
    if (r.onBeforeMove) {
      const res = r.onBeforeMove(ctx, move);
      if (!res.allowed) return state;
    }
  }

  const movedPiece = board.get(move.from);
  if (!movedPiece) return state;

  const capturedPiece = move.capturedId ? board.findPiece(move.capturedId)?.piece : undefined;
  if (capturedPiece) {
    const c = board.findPiece(capturedPiece.id);
    if (c) board.remove(c.square);
  }

  board.remove(move.from);
  const placedPiece: Piece = { ...movedPiece, data: { ...movedPiece.data, hasMoved: true } };
  board.set(move.to, placedPiece);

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
    rule.applyMove?.(ctx, move, board, mutable);
  }
  for (const rule of rules) {
    rule.onAfterMove?.(ctx, move, mutable);
  }

  const newSide = mutable.sideToMove;
  const newPosKey = computePositionKey(board, newSide, mutable.castlingRights, mutable.enPassantTarget);
  mutable.positionHistory = [...mutable.positionHistory, newPosKey];
  mutable.moveHistory = [...mutable.moveHistory, move];

  const newPoints = {
    white: snapshot.points.white + (snapshot.sideToMove === 'white' ? 1 : 0),
    black: snapshot.points.black + (snapshot.sideToMove === 'black' ? 1 : 0),
  };

  if (capturedPiece) {
    let bonus = 0;
    for (const modId of snapshot.activeModifiers) {
      const mod = getModifier(modId);
      if (mod?.captureBonus) bonus += mod.captureBonus;
    }
    if (bonus > 0) {
      newPoints[snapshot.sideToMove] += bonus;
    }
  }

  const newHands: Record<Color, CardInstance[]> = {
    white: [...snapshot.hands.white],
    black: [...snapshot.hands.black],
  };
  const newDecks: Record<Color, CardInstance[]> = {
    white: [...snapshot.decks.white],
    black: [...snapshot.decks.black],
  };
  const newDiscards: Record<Color, CardInstance[]> = {
    white: [...snapshot.discards.white],
    black: [...snapshot.discards.black],
  };

  for (let i = 0; i < DRAW_PER_TURN; i++) {
    if (newDecks[newSide].length > 0) {
      const card = newDecks[newSide].shift()!;
      newHands[newSide].push(card);
    } else if (newDiscards[newSide].length > 0) {
      const reshuffled = [...newDiscards[newSide]];
      for (let k = reshuffled.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1));
        [reshuffled[k], reshuffled[j]] = [reshuffled[j]!, reshuffled[k]!];
      }
      newDiscards[newSide] = [];
      newDecks[newSide] = reshuffled;
      if (newDecks[newSide].length > 0) {
        const card = newDecks[newSide].shift()!;
        newHands[newSide].push(card);
      }
    }
  }

  const newHistoryIndex = state.historyIndex + 1;
  const { activeModifiers, catacomb } = activateNextModifier(
    board, newHistoryIndex, snapshot.activeModifiers, snapshot.catacomb
  );

  const modResult = applyActiveModifiers(
    board, newHistoryIndex, newSide, move, activeModifiers, catacomb
  );
  const finalBoard = modResult.board;

  let castlingRights = mutable.castlingRights;
  if (activeModifiers.includes(MIROZDANIE_ID)) {
    castlingRights = {
      white: { kingSide: false, queenSide: false },
      black: { kingSide: false, queenSide: false },
    };
  }

  const finalPosKey = computePositionKey(
    finalBoard, newSide, castlingRights, mutable.enPassantTarget
  );

  const newSnapshot: BoardSnapshot = {
    width: finalBoard.width,
    height: finalBoard.height,
    pieces: snapshotBoard(finalBoard),
    sideToMove: newSide,
    castlingRights,
    enPassantTarget: mutable.enPassantTarget,
    halfMoveClock: mutable.halfMoveClock,
    positionKey: finalPosKey,
    hands: newHands,
    decks: newDecks,
    discards: newDiscards,
    points: newPoints,
    activeModifiers,
    catacomb: modResult.catacomb,
  };

  const status = modResult.status ?? evaluateStatusFor(
    finalBoard, newSide, castlingRights, mutable.enPassantTarget,
    mutable.halfMoveClock, mutable.positionHistory, mutable.moveHistory, rules
  );
  const inCheck = CheckRule.isInCheck(finalBoard, newSide);

  const san = toSAN(state, move, rules, finalBoard, status);

  const record: MoveRecord = { move, san, snapshotAfter: newSnapshot, statusAfter: status };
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
    initialSnapshot: state.initialSnapshot,
    hands: newHands,
  };
}

export function undo(state: GameState): GameState {
  if (state.historyIndex === 0) return state;
  const idx = state.historyIndex - 1;
  const prev = idx > 0 ? state.history[idx - 1]! : null;
  const snap = prev ? prev.snapshotAfter : state.initialSnapshot;
  const status = prev ? prev.statusAfter : { kind: 'playing' as const };
  return {
    board: snap,
    history: state.history,
    historyIndex: idx,
    status,
    initialSnapshot: state.initialSnapshot,
    hands: snap.hands,
  };
}

export function redo(state: GameState): GameState {
  if (state.historyIndex >= state.history.length) return state;
  const record = state.history[state.historyIndex]!;
  return {
    board: record.snapshotAfter,
    history: state.history,
    historyIndex: state.historyIndex + 1,
    status: record.statusAfter,
    initialSnapshot: state.initialSnapshot,
    hands: record.snapshotAfter.hands,
  };
}

function cloneCastling(c: Record<Color, { kingSide: boolean; queenSide: boolean }>) {
  return {
    white: { ...c.white },
    black: { ...c.black },
  } as Record<Color, { kingSide: boolean; queenSide: boolean }>;
}

export { squareToAlgebraic };