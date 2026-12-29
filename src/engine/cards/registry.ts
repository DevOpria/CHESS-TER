import type { CardDef, CardId } from './types';
import { chingisKhansKnights } from './debuts';

export const CARD_DEFS: Record<CardId, CardDef> = {
  'debut-chingis-knights': {
    id: 'debut-chingis-knights',
    title: 'Дебют коней Чингисхана',
    description: 'Заполняет все свободные клетки вашей половины конями. Тратит ход.',
    isPlayable: () => true,
    consumesTurn: true,
    canPlayInCheck: false,
  },
};

export function getCardDef(id: CardId): CardDef | undefined {
  return CARD_DEFS[id];
}

export { chingisKhansKnights };