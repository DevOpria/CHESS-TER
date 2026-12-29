import type { Rule, RuleContext, MutableSnapshot } from './Rule';

export class ThreefoldRule implements Rule {
  readonly id = 'threefold';

  evaluateStatus(_ctx: RuleContext, next: MutableSnapshot) {
    const key = next.positionHistory[next.positionHistory.length - 1];
    if (!key) return {};
    let count = 0;
    for (const k of next.positionHistory) if (k === key) count++;
    if (count >= 3) {
      return { status: { kind: 'draw', reason: 'threefold repetition' } };
    }
    return {};
  }
}