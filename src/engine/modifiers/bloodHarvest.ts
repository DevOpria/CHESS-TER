import type { Modifier } from './types';

export const BLOOD_HARVEST_ID = 'blood-harvest';

export class BloodHarvestModifier implements Modifier {
  readonly id = BLOOD_HARVEST_ID;
  readonly title = 'Кровавая жатва';
  readonly description =
    'Каждое взятие фигуры обычным ходом приносит +2 очка сверх обычного +1 за ход.';
  readonly shortDescription =
    'Взятия дают +2 очка сверх обычного хода.';
  readonly captureBonus = 2;
}