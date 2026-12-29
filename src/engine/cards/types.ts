import type { Color } from '../types';

export type CardId = string;

export interface CardDef {
  readonly id: CardId;
  readonly title: string;
  readonly description: string;
  /** Может ли карта быть разыграна за этот цвет в текущей позиции. */
  isPlayable: (color: Color) => boolean;
  /** Тратит ли карта ход (передаёт очередь сопернику). */
  readonly consumesTurn: boolean;
}