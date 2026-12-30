import type { Color, CardInstance } from '../types';
import { CARD_DEFS } from './registry';

/** Сколько карт добирается в начале хода (пока колода пустая — не используется). */
export const DRAW_PER_TURN = 1;

/** Список id карт, разрешённых стороне. */
export function getStartingDeck(color: Color): string[] {
  return Object.values(CARD_DEFS)
    .filter(def => {
      if (def.enabled === false) return false;
      const allowed = def.allowedFor ?? ['white', 'black'];
      return allowed.includes(color);
    })
    .map(def => def.id);
}

/** Все доступные карты сразу в руку, колода пустая. */
export function dealInitialHand(color: Color): {
  hand: CardInstance[];
  deck: CardInstance[];
} {
  const ids = getStartingDeck(color);
  const hand = ids.map(id => ({ id, owner: color }));
  return { hand, deck: [] };
}