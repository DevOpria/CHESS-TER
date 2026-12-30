import type { CardDef, CardId } from './types';
import { chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall } from './debuts';

export const CARD_DEFS: Record<CardId, CardDef> = {
  'debut-chingis-knights': {
    id: 'debut-chingis-knights',
    title: 'Дебют коней Чингисхана',
    description: 'Заполняет все свободные клетки вашей половины конями.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 9,
  },
  'debut-hungry-kazakh': {
    id: 'debut-hungry-kazakh',
    title: 'Дебют голодного казаха',
    description: 'Съедает всех коней противника. На клетке последнего съеденного появляется ваша пешка.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 7,
  },
  'debut-peter-great': {
    id: 'debut-peter-great',
    title: 'Дебют Петра Первого',
    description: 'Выберите свою пешку — она станет теневым королём.',
    isPlayable: () => true,
    consumesTurn: false,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    requiresTarget: true,
    cost: 8,
  },
  'debut-berlin-wall': {
    id: 'debut-berlin-wall',
    title: 'Дебют берлинской стены',
    description: 'Свободная линия вашей половины заполняется неподвижными ладьями. Их нельзя двигать, но можно съесть.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 4,
  },
  'debut-suvorov': {
    id: 'debut-suvorov',
    title: 'Дебют Суворова',
    description: 'Откатывает игру на 3 хода назад, если за эти 3 хода съели вашу фигуру. Ход переходит к тому, кто ходил три хода назад.',
    isPlayable: () => true,
    consumesTurn: false,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 5,
  },
};

export function getCardDef(id: CardId): CardDef | undefined {
  return CARD_DEFS[id];
}

export { chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall };