import type { Modifier } from './types';
import { CatacombsModifier, CATACOMBS_ID } from './catacombs';

export const MODIFIER_LIST: Modifier[] = [
  new CatacombsModifier(),
];

export function getModifier(id: string): Modifier | undefined {
  return MODIFIER_LIST.find(m => m.id === id);
}

export { CATACOMBS_ID };