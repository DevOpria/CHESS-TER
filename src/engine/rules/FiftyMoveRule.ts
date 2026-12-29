import type { Rule, RuleContext, MutableSnapshot } from './Rule';
import type { Move } from '../types';
import { MoveFlag } from '../types';

export class FiftyMoveRule implements Rule {
  readonly id = 'fiftyMove';

  onAfterMove(_ctx: RuleContext, move: Move, next: MutableSnapshot): void {
    const isPawnMove = isPawnMoveCheck(_ctx, move);
    const isCapture = (move.flags & MoveFlag.Capture) !== 0 || !!move.capturedId;
    if (isPawnMove || isCapture) next.halfMoveClock = 0;
    else next.halfMoveClock += 1;
  }

  evaluateStatus(_ctx: RuleContext, next: MutableSnapshot) {
    if (next.halfMoveClock >= 100) {
      return { status: { kind: 'draw', reason: '50-move rule' } };
    }
    return {};
  }
}

function isPawnMoveCheck(ctx: RuleContext, move: Move): boolean {
  return ctx.board.get(move.from)?.kind === 'pawn';
}