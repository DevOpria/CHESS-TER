import React from 'react';
import { useGameStore } from './store';
import { SquareView } from './Square';
import styles from './Board.module.css';
import type { Square } from '@engine/types';
import { CheckRule } from '@engine/rules/CheckRule';
import { boardFromSnapshot } from '@engine/gameState';

export function Board() {
  const game = useGameStore(s => s.game);
  const selected = useGameStore(s => s.selectedSquare);
  const legal = useGameStore(s => s.legalTargets);
  const lastMove = useGameStore(s => s.lastMove);
  const selectSquare = useGameStore(s => s.selectSquare);
  const tryMoveTo = useGameStore(s => s.tryMoveTo);

  const { width, height } = game.board;
  const board = boardFromSnapshot(game.board);
  const inCheck = CheckRule.isInCheck(board, game.board.sideToMove);

  const handleClick = (sq: Square) => {
    const piece = board.get(sq);
    const isLegalTarget = legal.some(t => t.file === sq.file && t.rank === sq.rank);
    if (isLegalTarget) {
      tryMoveTo(sq);
      return;
    }
    if (piece && piece.color === game.board.sideToMove) {
      selectSquare(sq);
    } else {
      selectSquare(null);
    }
  };

  // Рендер сверху вниз: rank = height-1 .. 0
  const ranks = Array.from({ length: height }, (_, i) => height - 1 - i);

  return (
    <div
      className={styles.board}
      style={{
        gridTemplateColumns: `repeat(${width}, 1fr)`,
        aspectRatio: `${width} / ${height}`,
      }}
    >
      {ranks.map(r =>
        Array.from({ length: width }).map((_, f) => {
          const sq: Square = { file: f, rank: r };
          const piece = board.get(sq);
          const isDark = (f + r) % 2 === 0;
          const isSelected = !!selected && selected.file === f && selected.rank === r;
          const isLegalTarget = legal.some(t => t.file === f && t.rank === r);
          const isLastMove = !!lastMove && (
            (lastMove.from.file === f && lastMove.from.rank === r) ||
            (lastMove.to.file === f && lastMove.to.rank === r)
          );
          const isCheckSquare = inCheck && piece?.kind === 'king' && piece.color === game.board.sideToMove;
          const label = `${String.fromCharCode(97 + f)}${r + 1}`;
          return (
            <SquareView
              key={`${f}-${r}`}
              square={sq}
              piece={piece}
              isDark={isDark}
              isSelected={isSelected}
              isLegalTarget={isLegalTarget}
              isLastMove={isLastMove}
              isCheck={isCheckSquare}
              label={label}
              onClick={() => handleClick(sq)}
            />
          );
        })
      )}
    </div>
  );
}