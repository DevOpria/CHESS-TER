import type { Modifier } from './types';
import { CatacombsModifier, CATACOMBS_ID } from './catacombs';
import { BloodHarvestModifier, BLOOD_HARVEST_ID } from './bloodHarvest';

export const MODIFIER_LIST: Modifier[] = [
  new CatacombsModifier(),
  new BloodHarvestModifier(),
];

export function getModifier(id: string): Modifier | undefined {
  return MODIFIER_LIST.find(m => m.id === id);
}

export { CATACOMBS_ID, BLOOD_HARVEST_ID };