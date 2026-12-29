import type { Color } from '../types';

export type CardId = string;

export interface CardDef {
  readonly id: CardId;
  readonly title: string;
  readonly description: string;
  readonly isPlayable: (color: Color) => boolean;
}