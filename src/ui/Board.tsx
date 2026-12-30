import React from 'react';
import { useGameStore } from './store';
import { SquareView } from './Square';
import styles from './Board.module.css';
import { boardFromSnapshot } from '@engine/gameState';
import { CheckRule } from '@engine/rules/CheckRule';
import { squareToAlgebraic } from '@engine/types';

export function Board() {
  const game = useGameStore(s => s.game);
  const selectSquare = useGameStore(s => s.selectSquare);
  const tryMoveTo = useGameStore(s => s.tryMoveTo);
  const selectedSquare = useGameStore(s => s.selectedSquare);
  const legalTargets = useGameStore(s => s.legalTargets);
  const lastMove = useGameStore(s => s.lastMove);

  const { width, height, pieces } = game.board;

  const board = boardFromSnapshot(game.board);
  const inCheckSide = CheckRule.isInCheck(board, game.board.sideToMove)
    ? game.board.sideToMove
    : null;

  const handleClick = (file: number, rank: number) => {
    const sq = { file, rank };
    if (
      selectedSquare &&
      legalTargets.some(t => t.file === file && t.rank === rank)
    ) {
      tryMoveTo(sq);
      return;
    }
    if (
      selectedSquare &&
      selectedSquare.file === file &&
      selectedSquare.rank === rank
    ) {
      selectSquare(null);
      return;
    }
    selectSquare(sq);
  };

  return (
    <div
      className={styles.board}
      style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}
    >
      {Array.from({ length: height }, (_, rank) =>
        Array.from({ length: width }, (_, file) => {
          const found = pieces.find(p => p.square.file === file && p.square.rank === rank);
          const isDark = (file + rank) % 2 === 1;
          const isSelected = !!selectedSquare &&
            selectedSquare.file === file && selectedSquare.rank === rank;
          const isLegalTarget = legalTargets.some(
            t => t.file === file && t.rank === rank
          );
          const isLastMove = !!lastMove && (
            (lastMove.from.file === file && lastMove.from.rank === rank) ||
            (lastMove.to.file === file && lastMove.to.rank === rank)
          );
          const isCheck =
            !!inCheckSide &&
            found?.piece.kind === 'king' &&
            found.piece.color === inCheckSide;

          const label = squareToAlgebraic({ file, rank }, height);

          return (
            <SquareView
              key={`${file},${rank}`}
              square={{ file, rank }}
              piece={found?.piece}
              pieceId={found?.id}
              isDark={isDark}
              isSelected={isSelected}
              isLegalTarget={isLegalTarget}
              isLastMove={isLastMove}
              isCheck={isCheck}
              label={label}
              onClick={() => handleClick(file, rank)}
            />
          );
        })
      )}
    </div>
  );
}