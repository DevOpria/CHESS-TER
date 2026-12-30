import React, { useEffect } from 'react';
import { useGameStore } from './store';
import { SquareView } from './Square';
import styles from './Board.module.css';
import { boardFromSnapshot } from '@engine/gameState';
import { CheckRule } from '@engine/rules/CheckRule';
import { squareToAlgebraic } from '@engine/types';
import { PawnSvg } from './pieceSvgs';

export function Board() {
  const game = useGameStore(s => s.game);
  const selectSquare = useGameStore(s => s.selectSquare);
  const tryMoveTo = useGameStore(s => s.tryMoveTo);
  const selectedSquare = useGameStore(s => s.selectedSquare);
  const legalTargets = useGameStore(s => s.legalTargets);
  const lastMove = useGameStore(s => s.lastMove);
  const kazakhAnim = useGameStore(s => s.kazakhAnim);
  const advanceKazakhAnim = useGameStore(s => s.advanceKazakhAnim);
  const stopKazakhAnim = useGameStore(s => s.stopKazakhAnim);
  const pendingCardId = useGameStore(s => s.pendingCardId);

  const { width, height } = game.board;

  useEffect(() => {
    if (!kazakhAnim.active) return;
    const isLast = kazakhAnim.currentIndex >= kazakhAnim.cells.length - 1;
    const t = setTimeout(() => {
      if (isLast) stopKazakhAnim();
      else advanceKazakhAnim();
    }, kazakhAnim.stepMs);
    return () => clearTimeout(t);
  }, [kazakhAnim.active, kazakhAnim.currentIndex, kazakhAnim.stepMs]);

  const isAnim = kazakhAnim.active;
  const piecesSource = isAnim ? kazakhAnim.prevPieces : game.board.pieces;

  const board = boardFromSnapshot(game.board);
  const inCheckSide = CheckRule.isInCheck(board, game.board.sideToMove)
    ? game.board.sideToMove
    : null;

  const eatenCells = isAnim ? kazakhAnim.cells : [];
  const eatenIndex = (file: number, rank: number) =>
    eatenCells.findIndex(c => c.file === file && c.rank === rank);

  const handleClick = (file: number, rank: number) => {
    if (isAnim) return;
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

  const currentCell = isAnim ? kazakhAnim.cells[kazakhAnim.currentIndex] : undefined;

  const rows = Array.from({ length: height }, (_, i) => height - 1 - i);

  return (
    <div className={styles.boardWrap}>
      <div className={styles.boardInner}>
        <div
          className={styles.board}
          style={{ gridTemplateColumns: `repeat(${width}, 1fr)` }}
        >
          {rows.map(rank =>
            Array.from({ length: width }, (_, file) => {
              const found = piecesSource.find(p => p.square.file === file && p.square.rank === rank);
              const idx = eatenIndex(file, rank);
              const hideEaten = isAnim && idx !== -1 && idx < kazakhAnim.currentIndex;

              const isDark = (file + rank) % 2 === 1;
              const isSelected = !!selectedSquare &&
                selectedSquare.file === file && selectedSquare.rank === rank;
              const isLegalTarget = legalTargets.some(
                t => t.file === file && t.rank === rank
              );

              const isPendingTarget =
                !!pendingCardId &&
                !!found &&
                found.piece.kind === 'pawn' &&
                found.piece.color === game.board.sideToMove;

              const isLastMove = !!lastMove && (
                (lastMove.from.file === file && lastMove.from.rank === rank) ||
                (lastMove.to.file === file && lastMove.to.rank === rank)
              );
              const isCheck =
                !!inCheckSide &&
                found?.piece.kind === 'king' &&
                found.piece.color === inCheckSide;

              const label = squareToAlgebraic({ file, rank }, height);
              const showFile = rank === 0;
              const showRank = file === 0;

              return (
                <SquareView
                  key={`${file},${rank}`}
                  square={{ file, rank }}
                  piece={hideEaten ? undefined : found?.piece}
                  pieceId={hideEaten ? undefined : found?.id}
                  isDark={isDark}
                  isSelected={isSelected}
                  isLegalTarget={isLegalTarget}
                  isPendingTarget={isPendingTarget}
                  isLastMove={isLastMove}
                  isCheck={isCheck}
                  label={label}
                  showFile={showFile}
                  showRank={showRank}
                  onClick={() => handleClick(file, rank)}
                />
              );
            })
          )}
        </div>

        {isAnim && currentCell && (
          <div
            className={styles.kazakhGhost}
            style={{
              width: `${100 / width}%`,
              height: `${100 / height}%`,
              left: `${(currentCell.file / width) * 100}%`,
              top: `${((height - 1 - currentCell.rank) / height) * 100}%`,
              transitionDuration: `${kazakhAnim.stepMs}ms`,
            }}
          >
            <PawnSvg color="black" />
          </div>
        )}
      </div>
    </div>
  );
}