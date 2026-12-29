import type { BoardSnapshot, GameState, Move, GameStatus } from './types';
import { squareToAlgebraic, MoveFlag } from './types';
import type { Rule } from './rules/Rule';

export function toSAN(
  _prevState: GameState,
  move: Move,
  _rules: Rule[],
  _boardAfter: import('./board').Board,
  status: GameStatus
): string {
  const height = _prevState.board.height;
  const from = squareToAlgebraic(move.from, height);
  const to = squareToAlgebraic(move.to, height);

  // Рокировки
  if ((move.flags & MoveFlag.CastleKingside) !== 0) return 'O-O' + suffix(status);
  if ((move.flags & MoveFlag.CastleQueenside) !== 0) return 'O-O-O' + suffix(status);

  // Найти фигуру (с учётом превращения)
  const src = _prevState.board.pieces.find(p => p.id === move.pieceId)?.piece;
  const kind = src?.kind ?? '?';
  const letter = letterForKind(kind);

  let str = '';
  if (letter) str += letter;
  if ((move.flags & MoveFlag.Capture) !== 0 || move.capturedId) str += 'x';
  str += to;
  if (move.promotion) str += '=' + letterForKind(move.promotion);
  str += suffix(status);

  // Простейший fallback: если letter пустой, добавим from-to для отладки
  if (!letter && !move.promotion) str = `${from}${move.capturedId ? 'x' : '-'}${to}`;
  return str;
}

function suffix(status: GameStatus): string {
  if (status.kind === 'checkmate') return '#';
  return '';
}

function letterForKind(kind: string): string {
  const map: Record<string, string> = {
    king: 'K', queen: 'Q', rook: 'R', bishop: 'B', knight: 'N', pawn: '',
  };
  return map[kind] ?? kind[0]?.toUpperCase() ?? '';
}

export function boardSnapshotToFEN(_s: BoardSnapshot): string {
  // Упрощённый FEN — не обязателен по ТЗ, но полезен для отладки.
  return _s.positionKey;
}