import type { CardDef, CardId } from './types';
import { chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall, caesarDefection } from './debuts';

export const CARD_DEFS: Record<CardId, CardDef> = {
  'debut-chingis-knights': {
    id: 'debut-chingis-knights',
    title: 'Дебют коней Чингисхана',
    description: 'Заполняет пустые клетки вашей половины конями.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 9,
    banReasons: [
      'меньше 2 коней на половине врага (или 1 конь + ферзь)',
      'нет свободных клеток на вашей половине',
      'недостаточно очков',
    ],
  },
  'debut-hungry-kazakh': {
    id: 'debut-hungry-kazakh',
    title: 'Дебют голодного казаха',
    description: 'Съедает всех коней врага. На последней клетке — ваша пешка.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 7,
    banReasons: [
      'съедено меньше 3 коней врага',
      'у врага нет коней',
      'недостаточно очков',
    ],
  },
  'debut-peter-great': {
    id: 'debut-peter-great',
    title: 'Дебют Петра Первого',
    description: 'Выбранная пешка становится теневым королём.',
    isPlayable: () => true,
    consumesTurn: false,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    requiresTarget: true,
    cost: 8,
    banReasons: [
      'нет своих пешек',
      'недостаточно очков',
    ],
  },
  'debut-berlin-wall': {
    id: 'debut-berlin-wall',
    title: 'Дебют берлинской стены',
    description: 'Линия вашей половины заполняется неподвижными ладьями.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 4,
    banReasons: [
      'фигура врага ещё не зашла на вашу половину',
      'нет свободных клеток на вашей половине',
      'стена ещё стоит больше чем наполовину',
      'недостаточно очков',
    ],
  },
  'debut-suvorov': {
    id: 'debut-suvorov',
    title: 'Дебют Суворова',
    description: 'Откат на 3 хода назад, если за это время съели вашу фигуру.',
    isPlayable: () => true,
    consumesTurn: false,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    cost: 5,
    banReasons: [
      'прошло меньше 3 ходов',
      'за последние 3 хода вашу фигуру не съедали',
      'недостаточно очков',
    ],
  },
  'debut-caesar': {
    id: 'debut-caesar',
    title: 'Дебют Цезаря',
    description: 'Переманивает вражескую фигуру с вашей половины (не короля и не ферзя).',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
    enabled: true,
    allowedFor: ['white', 'black'],
    requiresTarget: true,
    cost: 7,
    banReasons: [
      'на вашей половине стоит ферзь врага',
      'на вашей половине нет подходящей фигуры врага',
      'недостаточно очков',
    ],
  },
};

export function getCardDef(id: CardId): CardDef | undefined {
  return CARD_DEFS[id];
}

export { chingisKhansKnights, hungryKazakh, peterTheGreat, berlinWall, caesarDefection };