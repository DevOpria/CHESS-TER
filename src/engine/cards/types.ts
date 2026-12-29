import type { Color } from '../types';

export type CardId = string;

export interface CardDef {
  readonly id: CardId;
  readonly title: string;
  readonly description: string;
  readonly isPlayable: (color: Color) => boolean;
  /** Тратит ли карта ход. */
  readonly consumesTurn: boolean;
  /** Можно ли разыграть карту, когда на доске есть шах (любой стороне). */
  readonly canPlayInCheck?: boolean;
}