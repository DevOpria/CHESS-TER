import type { Board } from './board';
import type { Color, Move, Square } from './types';
import { MoveFlag, squareKey } from './types';
import type { Rule, RuleContext } from './rules/Rule';
import { CheckRule } from './rules/CheckRule';
import { getMoveSquares, getMoveFlags } from './registry';

/** Псевдо-легальные ходы: атаки фигур без учёта шаха. */
export function generatePseudoMoves(
  board: Board,
  square: Square
): Move[] {
  const piece = board.get(square);
  if (!piece) return [];
  const out: Move[] = [];
  const targets = getMoveSquares(piece, board, square);
  for (const key of targets) {
    const [f, r] = key.split(',').map(Number) as [number, number];
    const to: Square = { file: f, rank: r };
    const target = board.get(to);
    if (target && target.color === piece.color) continue;
    const flags =
      getMoveFlags(piece, board, square, to) |
      (target ? MoveFlag.Capture : MoveFlag.Normal);
    out.push({
      from: square,
      to,
      pieceId: piece.id,
      capturedId: target?.id,
      flags,
    });
  }
  return out;
}

/** Собрать контекст правил для текущей позиции. */
export function buildRuleContext(
  board: Board,
  sideToMove: Color,
  castlingRights: Record<Color, { kingSide: boolean; queenSide: boolean }>,
  enPassantTarget: Square | null,
  halfMoveClock: number,
  positionHistory: string[],
  moveHistory: Move[],
  rules: Rule[]
): RuleContext {
  void rules;
  return {
    board,
    sideToMove,
    castlingRights,
    enPassantTarget,
    halfMoveClock,
    positionHistory,
    moveHistory,
  };
}

/**
 * Полная цепочка:
 * 1) псевдо-ходы для каждой фигуры sideToMove
 * 2) rule.generateMoves расширяет (рокировка, en passant, превращения)
 * 3) rule.filterLegalMoves отсекает (шах)
 */
export function getLegalMoves(
  ctx: RuleContext,
  rules: Rule[]
): Move[] {
  const pseudo: Move[] = [];
  for (const { piece, square } of ctx.board.entries()) {
    if (piece.color !== ctx.sideToMove) continue;
    pseudo.push(...generatePseudoMoves(ctx.board, square));
  }

  let expanded = pseudo;
  for (const rule of rules) {
    if (rule.generateMoves) expanded = rule.generateMoves(ctx, expanded);
  }

  let legal = expanded;
  for (const rule of rules) {
    if (rule.filterLegalMoves) legal = rule.filterLegalMoves(ctx, legal);
  }

  return legal;
}

export function getLegalMovesFrom(
  ctx: RuleContext,
  rules: Rule[],
  from: Square
): Move[] {
  return getLegalMoves(ctx, rules).filter(m =>
    m.from.file === from.file && m.from.rank === from.rank
  );
}

export function isSquareAttackedBy(
  board: Board,
  square: Square,
  byColor: Color
): boolean {
  return CheckRule.isSquareAttacked(board, square, byColor);
}

export { squareKey };