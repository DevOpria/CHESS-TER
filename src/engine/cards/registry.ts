import type { CardDef, CardId } from './types';
import { chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall } from './debuts';

export const CARD_DEFS: Record<CardId, CardDef> = {
  'debut-chingis-knights': {
    id: 'debut-chingis-knights',
    title: 'Дебют коней Чингисхана',
    description: 'Заполняет все свободные клетки вашей половины конями. Тратит ход.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
  },
  'debut-hungry-kazakh': {
    id: 'debut-hungry-kazakh',
    title: 'Дебют голодного казаха',
    description: 'Съедает всех коней противника. На клетке последнего съеденного появляется ваша пешка. Тратит ход.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
  },
  'debut-peter-great': {
    id: 'debut-peter-great',
    title: 'Дебют Петра Первого',
    description: 'Выберите свою пешку — она станет теневым королём. Ход не тратится.',
    isPlayable: () => true,
    consumesTurn: false,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    requiresTarget: true,
  },
  'debut-berlin-wall': {
    id: 'debut-berlin-wall',
    title: 'Дебют берлинской стены',
    description: 'Первая свободная линия вашей половины заполняется неподвижными ладьями. Их нельзя двигать, но можно съесть. Тратит ход.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
  },
};

export function getCardDef(id: CardId): CardDef | undefined {
  return CARD_DEFS[id];
}

export { chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall };