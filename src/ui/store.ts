import { create } from 'zustand';
import type { GameState, Move, Square, Piece, PieceId, Color } from '@engine/types';
import {
  applyMove, createInitialState, redo as engineRedo, undo as engineUndo,
  playCardWithResult, boardFromSnapshot,
} from '@engine/gameState';
import { defaultRuleSet } from '@engine/rules/defaultRuleSet';
import { getLegalMoves, buildRuleContext } from '@engine/moveGeneration';
import { EventBus } from '@engine/events';
import type { Rule } from '@engine/rules/Rule';
import { CARD_DEFS } from '@engine/cards/registry';
import { CheckRule } from '@engine/rules/CheckRule';
import { playSound } from './sound';
import { getModifier as getModifierDef } from '@engine/modifiers/registry';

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
  color: Color;
}

interface MoveAnim {
  active: boolean;
  from: Square;
  to: Square;
  piece: Piece;
  durationMs: number;
  phase: 'start' | 'end';
}

interface DeathAnim {
  id: string;
  square: Square;
  piece: Piece;
  durationMs: number;
}

interface Banner {
  text: string;
  key: number;
  leaving: boolean;
}

interface RewindAnim {
  active: boolean;
  fromPieces: PrevPiece[];
  toPieces: PrevPiece[];
  durationMs: number;
  phase: 'start' | 'end';
}

interface ModToast {
  id: string;
  title: string;
  description: string;
  fromActivation: boolean;
  leaving: boolean;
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
  moveAnim: MoveAnim | null;
  deathAnims: DeathAnim[];
  banner: Banner | null;
  rewind: RewindAnim | null;
  modToast: ModToast | null;
  modsTabVisible: boolean;

  selectSquare: (sq: Square | null) => void;
  tryMoveTo: (sq: Square) => void;
  playCardById: (id: string, target?: Square) => void;
  clearSpawnAnim: () => void;
  advanceKazakhAnim: () => void;
  stopKazakhAnim: () => void;
  setMoveAnimPhase: (phase: 'start' | 'end') => void;
  clearMoveAnim: () => void;
  removeDeathAnim: (id: string) => void;
  cancelPendingCard: () => void;
  showBanner: (text: string) => void;
  hideBanner: (key: number) => void;
  finalizeBanner: (key: number) => void;
  clearBanner: (key: number) => void;
  setRewindPhase: (phase: 'start' | 'end') => void;
  clearRewind: () => void;
  showModToast: (id: string, fromActivation?: boolean) => void;
  hideModToast: () => void;
  finalizeModToast: () => void;
  setModsTabVisible: (v: boolean) => void;
  undo: () => void;
  redo: () => void;
  newGame: () => void;
}

const events = new EventBus();
const KAZAKH_STEP_MS = 250;
const MOVE_ANIM_MS = 180;
const DEATH_ANIM_MS = 400;
const BANNER_VISIBLE_MS = 2200;
const REWIND_MS = 600;
const LEAVE_FALLBACK_MS = 500;

const emptyKazakhAnim = (): KazahAnim => ({
  active: false, cells: [], stepMs: 0, currentIndex: 0,
  targetCell: null, prevPieces: [], color: 'black',
});

let bannerCounter = 0;

const sameCells = (a: Square[] | undefined, b: Square[] | undefined): boolean => {
  if (!a || !b) return a === b;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i]!.file !== b[i]!.file || a[i]!.rank !== b[i]!.rank) return false;
  }
  return true;
};

export const useGameStore = create<EngineSlice>((set, get) => ({
  game: createInitialState({ events }),
  rules: defaultRuleSet(),
  events,
  selectedSquare: null,
  legalTargets: [],
  lastMove: null,
  spawnAnim: {},
  kazakhAnim: emptyKazakhAnim(),
  pendingCardId: null,
  peterUndoState: null,
  suvorovUndoState: null,
  moveAnim: null,
  deathAnims: [],
  banner: null,
  rewind: null,
  modToast: null,
  modsTabVisible: false,

  showModToast: (id: string, fromActivation = false) => {
    const def = getModifierDef(id);
    if (!def) return;
    playSound('modifier');
    set({
      modToast: {
        id,
        title: def.title,
        description: def.description,
        fromActivation,
        leaving: false,
      },
    });
  },

  hideModToast: () => {
    const cur = get().modToast;
    if (!cur || cur.leaving) return;
    set({ modToast: { ...cur, leaving: true } });
    const id = cur.id;
    setTimeout(() => {
      const now = get().modToast;
      if (now && now.id === id && now.leaving) {
        set({ modToast: null, modsTabVisible: true });
      }
    }, LEAVE_FALLBACK_MS);
  },

  finalizeModToast: () => {
    set({ modToast: null, modsTabVisible: true });
  },

  setModsTabVisible: (v: boolean) => {
    set({ modsTabVisible: v });
  },

  showBanner: (text: string) => {
    bannerCounter++;
    const key = bannerCounter;
    set({ banner: { text, key, leaving: false } });
    setTimeout(() => {
      const cur = get().banner;
      if (cur && cur.key === key) {
        set({ banner: { ...cur, leaving: true } });
        setTimeout(() => {
          const cur2 = get().banner;
          if (cur2 && cur2.key === key && cur2.leaving) set({ banner: null });
        }, LEAVE_FALLBACK_MS);
      }
    }, BANNER_VISIBLE_MS);
  },

  hideBanner: (key: number) => {
    const cur = get().banner;
    if (cur && cur.key === key) set({ banner: { ...cur, leaving: true } });
  },

  finalizeBanner: (key: number) => {
    const cur = get().banner;
    if (cur && cur.key === key) set({ banner: null });
  },

  clearBanner: (key: number) => {
    const cur = get().banner;
    if (cur && cur.key === key) set({ banner: null });
  },

  setRewindPhase: (phase) => {
    const { rewind } = get();
    if (!rewind?.active) return;
    set({ rewind: { ...rewind, phase } });
  },

  clearRewind: () => {
    set({ rewind: null });
  },

  selectSquare: (sq) => {
    if (get().game.status.kind !== 'playing') return;
    if (get().kazakhAnim.active) return;
    const pending = get().pendingCardId;
    if (pending) {
      if (!sq) { set({ pendingCardId: null }); return; }
      if (pending === 'debut-peter-great') {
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
      if (pending === 'debut-caesar') {
        const side = get().game.board.sideToMove;
        const enemy = side === 'white' ? 'black' : 'white';
        const half = Math.floor(get().game.board.height / 2);
        const fromRank = side === 'white' ? 0 : half;
        const toRank = side === 'white' ? half : get().game.board.height;
        const found = get().game.board.pieces.find(
          p => p.square.file === sq.file && p.square.rank === sq.rank
        );
        const valid =
          !!found &&
          found.piece.color === enemy &&
          found.piece.kind !== 'king' &&
          found.piece.kind !== 'queen' &&
          sq.rank >= fromRank && sq.rank < toRank;
        if (valid) get().playCardById(pending, sq);
        else set({ pendingCardId: null });
        return;
      }
      set({ pendingCardId: null });
      return;
    }
    const { game, rules } = get();
    if (!sq) { set({ selectedSquare: null, legalTargets: [] }); return; }
    playSound('select');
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
    if (get().game.status.kind !== 'playing') return;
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
    const chosen =
      candidates.find(m => m.promotion === 'queen') ??
      candidates.find(m => !m.promotion) ??
      candidates[0];
    if (!chosen) { set({ selectedSquare: null, legalTargets: [] }); return; }

    const movedFound = game.board.pieces.find(
      p => p.square.file === chosen.from.file && p.square.rank === chosen.from.rank
    );
    const capturedFound = chosen.capturedId
      ? game.board.pieces.find(p => p.id === chosen.capturedId)
      : undefined;

    const next = applyMove(game, chosen, rules, events);

    const prevById = new Map(game.board.pieces.map(p => [p.id, p]));
    const nextIds = new Set(next.board.pieces.map(p => p.id));
    const catacombVictims: typeof game.board.pieces = [];
    for (const [id, p] of prevById) {
      if (nextIds.has(id)) continue;
      if (capturedFound && id === capturedFound.id) continue;
      catacombVictims.push(p);
    }

    if (catacombVictims.length > 0) playSound('catacombHarvest');

    const prevCat = game.board.catacomb?.cells;
    const nextCat = next.board.catacomb?.cells;
    if (!sameCells(prevCat, nextCat) && catacombVictims.length === 0) {
      playSound('catacombShift');
    }

    const prevMods = game.board.activeModifiers;
    const nextMods = next.board.activeModifiers;
    if (nextMods.length > prevMods.length) {
      const newId = nextMods.find(id => !prevMods.includes(id));
      if (newId) get().showModToast(newId, true);
    }

    if (capturedFound) playSound('capture');
    else if ((chosen.flags & (1 << 2)) !== 0 || (chosen.flags & (1 << 3)) !== 0) playSound('castle');
    else playSound('move');

    if (next.status.kind !== 'playing') {
      playSound('gameover');
    } else if (CheckRule.isInCheck(boardFromSnapshot(next.board), next.board.sideToMove)) {
      playSound('check');
    }

    const deathAnims: DeathAnim[] = [];
    if (capturedFound) {
      deathAnims.push({
        id: `${capturedFound.id}-${Date.now()}`,
        square: capturedFound.square,
        piece: capturedFound.piece,
        durationMs: DEATH_ANIM_MS,
      });
    }
    for (const v of catacombVictims) {
      deathAnims.push({
        id: `${v.id}-cat-${Date.now()}-${Math.random()}`,
        square: v.square,
        piece: v.piece,
        durationMs: DEATH_ANIM_MS,
      });
    }

    set({
      game: next,
      selectedSquare: null,
      legalTargets: [],
      lastMove: chosen,
      spawnAnim: {},
      peterUndoState: null,
      suvorovUndoState: null,
      moveAnim: movedFound
        ? {
            active: true,
            from: chosen.from,
            to: chosen.to,
            piece: movedFound.piece,
            durationMs: MOVE_ANIM_MS,
            phase: 'start',
          }
        : null,
      deathAnims,
    });
  },

  playCardById: (id, target) => {
    if (get().game.status.kind !== 'playing') return;
    if (get().kazakhAnim.active) return;
    const def = CARD_DEFS[id];
    if (def?.requiresTarget && !target) {
      set({ pendingCardId: id, selectedSquare: null, legalTargets: [] });
      return;
    }
    const { game, rules, events, showBanner } = get();
    const color = game.board.sideToMove;
    const prevPieces: PrevPiece[] = game.board.pieces.map(p => ({
      id: p.id,
      piece: p.piece,
      square: p.square,
    }));

    const prevMods = game.board.activeModifiers;
    const res = playCardWithResult(game, id, rules, events, target);
    const nextMods = res.state.board.activeModifiers;
    const newModId = nextMods.find(m => !prevMods.includes(m));

    if (newModId) {
      get().showModToast(newModId, true);
    } else if (id !== 'debut-peter-great') {
      showBanner(def?.title ?? id);
    }

    if (id !== 'debut-peter-great') {
      playSound('debut');
    } else {
      playSound('card');
    }

    if (res.state.status.kind !== 'playing') playSound('gameover');
    else if (CheckRule.isInCheck(boardFromSnapshot(res.state.board), res.state.board.sideToMove)) {
      playSound('check');
    }

    if (id === 'debut-suvorov') {
      const toPieces: PrevPiece[] = res.state.board.pieces.map(p => ({
        id: p.id,
        piece: p.piece,
        square: p.square,
      }));
      set({
        game: res.state,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        suvorovUndoState: game,
        peterUndoState: null,
        moveAnim: null,
        deathAnims: [],
        rewind: {
          active: true,
          fromPieces: prevPieces,
          toPieces,
          durationMs: REWIND_MS,
          phase: 'start',
        },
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
        moveAnim: null,
        deathAnims: [],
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
        moveAnim: null,
        deathAnims: [],
        kazakhAnim: {
          active: true,
          cells: res.spawned,
          stepMs,
          currentIndex: 0,
          targetCell,
          prevPieces,
          color,
        },
      });
      return;
    }

    if (res.spawned.length === 0) {
      set({
        game: res.state, selectedSquare: null, legalTargets: [],
        spawnAnim: {}, pendingCardId: null,
        peterUndoState: null, suvorovUndoState: null,
        moveAnim: null, deathAnims: [],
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
      spawnAnim: anim, pendingCardId: null,
      peterUndoState: null, suvorovUndoState: null,
      moveAnim: null, deathAnims: [],
    });
  },

  clearSpawnAnim: () => {
    set({ spawnAnim: {} });
  },

  advanceKazakhAnim: () => {
    const { kazakhAnim } = get();
    if (!kazakhAnim.active) return;
    playSound('kazakhStep');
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
    set({ kazakhAnim: emptyKazakhAnim() });
  },

  setMoveAnimPhase: (phase) => {
    const { moveAnim } = get();
    if (!moveAnim?.active) return;
    set({ moveAnim: { ...moveAnim, phase } });
  },

  clearMoveAnim: () => {
    set({ moveAnim: null });
  },

  removeDeathAnim: (id: string) => {
    const { deathAnims } = get();
    set({ deathAnims: deathAnims.filter(d => d.id !== id) });
  },

  cancelPendingCard: () => {
    set({ pendingCardId: null });
  },

  undo: () => {
    const { game, suvorovUndoState, peterUndoState } = get();
    playSound('undo');
    if (suvorovUndoState) {
      set({
        game: suvorovUndoState,
        selectedSquare: null,
        legalTargets: [],
        spawnAnim: {},
        pendingCardId: null,
        suvorovUndoState: null,
        kazakhAnim: emptyKazakhAnim(),
        moveAnim: null,
        deathAnims: [],
        rewind: null,
        modToast: null,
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
        kazakhAnim: emptyKazakhAnim(),
        moveAnim: null,
        deathAnims: [],
        rewind: null,
        modToast: null,
      });
      return;
    }
    set({
      game: engineUndo(game),
      selectedSquare: null,
      legalTargets: [],
      spawnAnim: {},
      pendingCardId: null,
      kazakhAnim: emptyKazakhAnim(),
      moveAnim: null,
      deathAnims: [],
      rewind: null,
      modToast: null,
    });
  },

  redo: () => {
    const { game } = get();
    playSound('redo');
    set({
      game: engineRedo(game),
      selectedSquare: null,
      legalTargets: [],
      spawnAnim: {},
      pendingCardId: null,
      peterUndoState: null,
      suvorovUndoState: null,
      kazakhAnim: emptyKazakhAnim(),
      moveAnim: null,
      deathAnims: [],
      rewind: null,
      modToast: null,
    });
  },

  newGame: () => {
    playSound('newgame');
    set({
      game: createInitialState({ events }),
      selectedSquare: null,
      legalTargets: [],
      lastMove: null,
      spawnAnim: {},
      pendingCardId: null,
      peterUndoState: null,
      suvorovUndoState: null,
      kazakhAnim: emptyKazakhAnim(),
      moveAnim: null,
      deathAnims: [],
      banner: null,
      rewind: null,
      modToast: null,
      modsTabVisible: false,
    });
  },
}));