import type { Color } from '../types';
import { CARD_DEFS } from './registry';

/**
 * Возвращает список id карт, которые нужно выдать стороне color.
 * По умолчанию — все enabled-карты, у которых color входит в allowedFor.
 */
export function getStartingDeck(color: Color): string[] {
  return Object.values(CARD_DEFS)
    .filter(def => {
      if (def.enabled === false) return false;
      const allowed = def.allowedFor ?? ['white', 'black'];
      return allowed.includes(color);
    })
    .map(def => def.id);
}