import type { Color } from '../types';

export type CardId = string;

export interface CardDef {
  readonly id: CardId;
  readonly title: string;
  readonly description: string;
  readonly isPlayable: (color: Color) => boolean;
  readonly consumesTurn: boolean;
  readonly canPlayInCheck?: boolean;
  readonly enabled?: boolean;
  readonly allowedFor?: Color[];
  readonly requiresTarget?: boolean;
  readonly cost: number;
  readonly banReasons?: string[];
}