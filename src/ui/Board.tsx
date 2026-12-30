import React, { useEffect } from 'react';
import { useGameStore } from './store';
import { SquareView } from './Square';
import styles from './Board.module.css';
import { boardFromSnapshot } from '@engine/gameState';
import { CheckRule } from '@engine/rules/CheckRule';
import { squareToAlgebraic } from '@engine/types';
import { PawnSvg } from './pieceSvgs';
import { PieceView } from './Piece';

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
  const moveAnim = useGameStore(s => s.moveAnim);
  const setMoveAnimPhase = useGameStore(s => s.setMoveAnimPhase);
  const clearMoveAnim = useGameStore(s => s.clearMoveAnim);
  const deathAnims = useGameStore(s => s.deathAnims);
  const removeDeathAnim = useGameStore(s => s.removeDeathAnim);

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

  // Двухфазная анимация перемещения: старт -> следующий кадр -> end.
  useEffect(() => {
    if (!moveAnim?.active || moveAnim.phase !== 'start') return;
    const raf = requestAnimationFrame(() => {
      setMoveAnimPhase('end');
    });
    return () => cancelAnimationFrame(raf);
  }, [moveAnim?.active, moveAnim?.phase, setMoveAnimPhase]);

  useEffect(() => {
    if (!moveAnim?.active || moveAnim.phase !== 'end') return;
    const t = setTimeout(() => clearMoveAnim(), moveAnim.durationMs);
    return () => clearTimeout(t);
  }, [moveAnim?.active, moveAnim?.phase, moveAnim?.durationMs, clearMoveAnim]);

  useEffect(() => {
    if (deathAnims.length === 0) return;
    const timers = deathAnims.map(d =>
      setTimeout(() => removeDeathAnim(d.id), d.durationMs)
    );
    return () => timers.forEach(t => clearTimeout(t));
  }, [deathAnims, removeDeathAnim]);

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

  const cellStyle = (file: number, rank: number) => ({
    width: `${100 / width}%`,
    height: `${100 / height}%`,
    left: `${(file / width) * 100}%`,
    top: `${((height - 1 - rank) / height) * 100}%`,
  });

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

              // Скрываем фигуру на клетке to, пока она летит (чтобы не было дубля).
              const hideMoveTo =
                !!moveAnim?.active &&
                moveAnim.to.file === file && moveAnim.to.rank === rank;
              // Также скрываем исходную клетку, если там что-то осталось (для взятия/рокировки).
              const hideMoveFrom =
                !!moveAnim?.active &&
                moveAnim.from.file === file && moveAnim.from.rank === rank;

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

              const hidePiece = hideEaten || hideMoveTo || hideMoveFrom;

              return (
                <SquareView
                  key={`${file},${rank}`}
                  square={{ file, rank }}
                  piece={hidePiece ? undefined : found?.piece}
                  pieceId={hidePiece ? undefined : found?.id}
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

        {deathAnims.map(d => (
          <div
            key={d.id}
            className={styles.deathGhost}
            style={{
              ...cellStyle(d.square.file, d.square.rank),
              animationDuration: `${d.durationMs}ms`,
            }}
          >
            <PieceView piece={d.piece} />
          </div>
        ))}

        {moveAnim?.active && (
          <div
            className={styles.moveGhost}
            style={{
              ...cellStyle(
                moveAnim.phase === 'start' ? moveAnim.from.file : moveAnim.to.file,
                moveAnim.phase === 'start' ? moveAnim.from.rank : moveAnim.to.rank
              ),
              transitionDuration: `${moveAnim.durationMs}ms`,
            }}
          >
            <PieceView piece={moveAnim.piece} />
          </div>
        )}

        {isAnim && currentCell && (
          <div
            className={styles.kazakhGhost}
            style={{
              ...cellStyle(currentCell.file, currentCell.rank),
              transitionDuration: `${kazakhAnim.stepMs}ms`,
            }}
          >
            <PawnSvg color={kazakhAnim.color} />
          </div>
        )}
      </div>
    </div>
  );
}