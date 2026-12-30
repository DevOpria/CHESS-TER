import type { Rule } from './Rule';
import { CastlingRule } from './CastlingRule';
import { EnPassantRule } from './EnPassantRule';
import { PromotionRule } from './PromotionRule';
import { FiftyMoveRule } from './FiftyMoveRule';
import { ThreefoldRule } from './ThreefoldRule';
import { CheckRule } from './CheckRule';
import { ShadowKingRule } from './ShadowKingRule';

export function defaultRuleSet(): Rule[] {
  return [
    new CastlingRule(),
    new EnPassantRule(),
    new PromotionRule(),
    new CheckRule(),
    new FiftyMoveRule(),
    new ThreefoldRule(),
    new ShadowKingRule(),
  ];
}