import { create } from 'zustand';
import type { GameState, Move, Square } from '@engine/types';
import {
  applyMove, createInitialState, redo as engineRedo, undo as engineUndo,
  playCard, boardFromSnapshot,
} from '@engine/gameState';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import { EventBus } from '@engine/events';
import type { Rule } from '@engine/rules/Rule';

interface EngineSlice {
  game: GameState;
  rules: Rule[];
  events: EventBus;
  selectedSquare: Square | null;
  legalTargets: Square[];
  lastMove: Move | null;

  selectSquare: (sq: Square | null) => void;
  tryMoveTo: (sq: Square) => void;
  playCardById: (id: string) => void;
  undo: () => void;
  redo: () => void;
  newGame: () => void;
}

const events = new EventBus();

export const useGameStore = create<EngineSlice>((set, get) => ({
  game: createInitialState({ events }),
  rules: defaultRuleSet(),
  events,
  selectedSquare: null,
  legalTargets: [],
  lastMove: null,

  selectSquare: (sq) => {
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
    set({ game: next, selectedSquare: null, legalTargets: [], lastMove: chosen });
  },

  playCardById: (id) => {
    const { game, rules, events } = get();
    const next = playCard(game, id, rules, events);
    set({ game: next, selectedSquare: null, legalTargets: [] });
  },

  undo: () => {
    const { game } = get();
    set({ game: engineUndo(game), selectedSquare: null, legalTargets: [] });
  },

  redo: () => {
    const { game } = get();
    set({ game: engineRedo(game), selectedSquare: null, legalTargets: [] });
  },

  newGame: () => {
    set({
      game: createInitialState({ events }),
      selectedSquare: null,
      legalTargets: [],
      lastMove: null,
    });
  },
}));