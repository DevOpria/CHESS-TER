import { create } from 'zustand';
import type { GameState, Move, Square, Piece, PieceId } from '@engine/types';
import {
  applyMove, createInitialState, redo as engineRedo, undo as engineUndo,
  playCardWithResult, boardFromSnapshot,
} from '@engine/gameState';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import { EventBus } from '@engine/events';
import type { Rule } from '@engine/rules/Rule';
import { CARD_DEFS } from '@engine/cards/registry';

interface PrevPiece {
  id: PieceId;
  piece: Piece;
  square: Square;
}

interface KazahAnim {
  active: boolean;
  cells: Square[];
  stepMs: number;
  currentIndex: number;
  targetCell: Square | null;
  prevPieces: PrevPiece[];
}

interface EngineSlice {
  game: GameState;
  rules: Rule[];
  events: EventBus;
  selectedSquare: Square | null;
  legalTargets: Square[];
  lastMove: Move | null;
  spawnAnim: Record<string, number>;
  kazakhAnim: KazahAnim;
  pendingCardId: string | null;
  peterUndoState: GameState | null;
  suvorovUndoState: GameState | null;

  selectSquare: (sq: Square | null) => void;
  tryMoveTo: (sq: Square) => void;
  playCardById: (id: string, target?: Square) => void;
  clearSpawnAnim: () => void;
  advanceKazakhAnim: () => void;
  stopKazakhAnim: () => void;
  cancelPendingCard: () => void;
  undo: () => void;
  redo: () => void;
  newGame: () => void;
}

const events = new EventBus();
const KAZAKH_STEP_MS = 250;

export const useGameStore = create<EngineSlice>((set, get) => ({
  game: createInitialState({ events }),
  rules: defaultRuleSet(),
  events,
  selectedSquare: null,
  legalTargets: [],
  lastMove: null,
  spawnAnim: {},
  kazakhAnim: {
    active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
  },
  pendingCardId: null,
  peterUndoState: null,
  suvorovUndoState: null,

  selectSquare: (sq) => {
    if (get().kazakhAnim.active) return;
    const pending = get().pendingCardId;
    if (pending) {
      if (!sq) { set({ pendingCardId: null }); return; }
      const found = get().game.board.pieces.find(
        p => p.square.file === sq.file && p.square.rank === sq.rank
      );
      if (
        found &&
        found.piece.color === get().game.board.sideToMove &&
        found.piece.kind === 'pawn'
      ) {
        get().playCardById(pending, sq);
      } else {
        set({ pendingCardId: null });
      }
      return;
    }
    const { game, rules } = get();
    if (!sq) { set({ selectedSquare: null, legalTargets: [] }); return; }
    const board = boardFromSnapshot(game.board);
    const ctx = buildRuleContext(
      board, game.board.sideToMove, game.board.castlingRights,
      game.board.enPassantTarget, game.board.halfMoveClock,
      game.history.slice(0, game.historyIndex).map(r => r.snapshotAfter.positionKey),
      game.history.slice(0, game.historyIndex).map(r => r.move),
      rules
    );
    const legal = getLegalMoves(ctx, rules).filter(m =>
      m.from.file === sq.file && m.from.rank === sq.rank
    );
    set({ selectedSquare: sq, legalTargets: legal.map(m => m.to) });
  },

  tryMoveTo: (sq) => {
    if (get().kazakhAnim.active) return;
    const { game, rules, selectedSquare, events } = get();
    if (!selectedSquare) return;
    const board = boardFromSnapshot(game.board);
    const ctx = buildRuleContext(
      board, game.board.sideToMove, game.board.castlingRights,
      game.board.enPassantTarget, game.board.halfMoveClock,
      game.history.slice(0, game.historyIndex).map(r => r.snapshotAfter.positionKey),
      game.history.slice(0, game.historyIndex).map(r => r.move),
      rules
    );
    const candidates = getLegalMoves(ctx, rules).filter(m =>
      m.from.file === selectedSquare.file && m.from.rank === selectedSquare.rank &&
      m.to.file === sq.file && m.to.rank === sq.rank
    );
    const chosen = candidates[0];
    if (!chosen) { set({ selectedSquare: null, legalTargets: [] }); return; }
    const next = applyMove(game, chosen, rules, events);
    set({
      game: next, selectedSquare: null, legalTargets: [],
      lastMove: chosen, spawnAnim: {}, peterUndoState: null, suvorovUndoState: null,
    });
  },

  playCardById: (id, target) => {
    if (get().kazakhAnim.active) return;
    const def = CARD_DEFS[id];
    if (def?.requiresTarget && !target) {
      set({ pendingCardId: id, selectedSquare: null, legalTargets: [] });
      return;
    }
    const { game, rules, events } = get();
    const prevPieces: PrevPiece[] = game.board.pieces.map(p => ({
      id: p.id,
      piece: p.piece,
      square: p.square,
    }));

    const res = playCardWithResult(game, id, rules, events, target);

    if (id === 'debut-suvorov') {
      set({
        game: res.state,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        suvorovUndoState: game,
        peterUndoState: null,
      });
      return;
    }

    if (id === 'debut-peter-great') {
      set({
        game: res.state,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        peterUndoState: game,
        suvorovUndoState: null,
      });
      return;
    }

    if (id === 'debut-hungry-kazakh' && res.spawned.length > 0) {
      const stepMs = KAZAKH_STEP_MS;
      const targetCell = res.spawned[res.spawned.length - 1] ?? null;
      set({
        game: res.state,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        peterUndoState: null,
        suvorovUndoState: null,
        kazakhAnim: {
          active: true,
          cells: res.spawned,
          stepMs,
          currentIndex: 0,
          targetCell,
          prevPieces,
        },
      });
      return;
    }

    if (res.spawned.length === 0) {
      set({
        game: res.state, selectedSquare: null, legalTargets: [],
        spawnAnim: {}, pendingCardId: null, peterUndoState: null, suvorovUndoState: null,
      });
      return;
    }

    const anim: Record<string, number> = {};
    for (let i = 0; i < res.spawned.length; i++) {
      const sq = res.spawned[i]!;
      const found = res.state.board.pieces.find(
        p => p.square.file === sq.file && p.square.rank === sq.rank
      );
      if (found) anim[found.id] = i * 35;
    }
    set({
      game: res.state, selectedSquare: null, legalTargets: [],
      spawnAnim: anim, pendingCardId: null, peterUndoState: null, suvorovUndoState: null,
    });
  },

  clearSpawnAnim: () => {
    set({ spawnAnim: {} });
  },

  advanceKazakhAnim: () => {
    const { kazakhAnim } = get();
    if (!kazakhAnim.active) return;
    const next = kazakhAnim.currentIndex + 1;
    if (next >= kazakhAnim.cells.length) {
      set({
        kazakhAnim: {
          ...kazakhAnim,
          active: false,
          currentIndex: kazakhAnim.cells.length,
        },
      });
      return;
    }
    set({ kazakhAnim: { ...kazakhAnim, currentIndex: next } });
  },

  stopKazakhAnim: () => {
    set({
      kazakhAnim: {
        active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
      },
    });
  },

  cancelPendingCard: () => {
    set({ pendingCardId: null });
  },

  undo: () => {
    const { game, suvorovUndoState, peterUndoState } = get();
    if (suvorovUndoState) {
      set({
        game: suvorovUndoState,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        suvorovUndoState: null,
        kazakhAnim: {
          active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
        },
      });
      return;
    }
    if (peterUndoState) {
      set({
        game: peterUndoState,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        peterUndoState: null,
        kazakhAnim: {
          active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
        },
      });
      return;
    }
    set({
      game: engineUndo(game),
      selectedSquare: null,
      legalTargets: [],
      spawnAnim: {},
      pendingCardId: null,
      kazakhAnim: {
        active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
      },
    });
  },

  redo: () => {
    const { game } = get();
    set({
      game: engineRedo(game),
      selectedSquare: null,
      legalTargets: [],
      spawnAnim: {},
      pendingCardId: null,
      peterUndoState: null,
      suvorovUndoState: null,
      kazakhAnim: {
        active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
      },
    });
  },

  newGame: () => {
    set({
      game: createInitialState({ events }),
      selectedSquare: null,
      legalTargets: [],
      lastMove: null,
      spawnAnim: {},
      pendingCardId: null,
      peterUndoState: null,
      suvorovUndoState: null,
      kazakhAnim: {
        active: false, cells: [], stepMs: 0, currentIndex: 0, targetCell: null, prevPieces: [],
      },
    });
  },
}));