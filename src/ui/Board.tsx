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
  const banner = useGameStore(s => s.banner);
  const rewind = useGameStore(s => s.rewind);
  const setRewindPhase = useGameStore(s => s.setRewindPhase);
  const clearRewind = useGameStore(s => s.clearRewind);
  const finalizeBanner = useGameStore(s => s.finalizeBanner);

  const { width, height } = game.board;
  const catacombCells = game.board.catacomb?.cells ?? [];

  useEffect(() => {
    if (!kazakhAnim.active) return;
    const isLast = kazakhAnim.currentIndex >= kazakhAnim.cells.length - 1;
    const t = setTimeout(() => {
      if (isLast) stopKazakhAnim();
      else advanceKazakhAnim();
    }, kazakhAnim.stepMs);
    return () => clearTimeout(t);
  }, [kazakhAnim.active, kazakhAnim.currentIndex, kazakhAnim.stepMs]);

  useEffect(() => {
    if (!moveAnim?.active || moveAnim.phase !== 'start') return;
    const raf = requestAnimationFrame(() => setMoveAnimPhase('end'));
    return () => cancelAnimationFrame(raf);
  }, [moveAnim?.active, moveAnim?.phase, setMoveAnimPhase]);

  useEffect(() => {
    if (!moveAnim?.active || moveAnim.phase !== 'end') return;
    const t = setTimeout(() => clearMoveAnim(), moveAnim.durationMs);
    return () => clearTimeout(t);
  }, [moveAnim?.active, moveAnim?.phase, moveAnim?.durationMs, clearMoveAnim]);

  useEffect(() => {
    if (!rewind?.active || rewind.phase !== 'start') return;
    const raf = requestAnimationFrame(() => setRewindPhase('end'));
    return () => cancelAnimationFrame(raf);
  }, [rewind?.active, rewind?.phase, setRewindPhase]);

  useEffect(() => {
    if (!rewind?.active || rewind.phase !== 'end') return;
    const t = setTimeout(() => clearRewind(), rewind.durationMs);
    return () => clearTimeout(t);
  }, [rewind?.active, rewind?.phase, rewind?.durationMs, clearRewind]);

  useEffect(() => {
    if (deathAnims.length === 0) return;
    const timers = deathAnims.map(d =>
      setTimeout(() => removeDeathAnim(d.id), d.durationMs)
    );
    return () => timers.forEach(t => clearTimeout(t));
  }, [deathAnims, removeDeathAnim]);

  const isAnim = kazakhAnim.active;
  const isRewind = !!rewind?.active;
  const piecesSource = isAnim ? kazakhAnim.prevPieces : game.board.pieces;

  const board = boardFromSnapshot(game.board);
  const inCheckSide = CheckRule.isInCheck(board, game.board.sideToMove)
    ? game.board.sideToMove
    : null;

  const eatenCells = isAnim ? kazakhAnim.cells : [];
  const eatenIndex = (file: number, rank: number) =>
    eatenCells.findIndex(c => c.file === file && c.rank === rank);

  const isCatacombCell = (file: number, rank: number) =>
    catacombCells.some(c => c.file === file && c.rank === rank);

  const handleClick = (file: number, rank: number) => {
    if (isAnim || isRewind) return;
    const sq = { file, rank };
    if (selectedSquare && legalTargets.some(t => t.file === file && t.rank === rank)) {
      tryMoveTo(sq);
      return;
    }
    if (selectedSquare && selectedSquare.file === file && selectedSquare.rank === rank) {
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

              const hideMoveTo =
                !!moveAnim?.active &&
                moveAnim.to.file === file && moveAnim.to.rank === rank;
              const hideMoveFrom =
                !!moveAnim?.active &&
                moveAnim.from.file === file && moveAnim.from.rank === rank;

              let hideRewind = false;
              if (isRewind && rewind) {
                for (const fp of rewind.fromPieces) {
                  if (fp.square.file === file && fp.square.rank === rank) {
                    hideRewind = true;
                    break;
                  }
                }
                if (!hideRewind) {
                  for (const tp of rewind.toPieces) {
                    if (tp.square.file === file && tp.square.rank === rank) {
                      hideRewind = true;
                      break;
                    }
                  }
                }
              }

              const isDark = (file + rank) % 2 === 1;
              const isSelected = !!selectedSquare &&
                selectedSquare.file === file && selectedSquare.rank === rank;
              const isLegalTarget = legalTargets.some(t => t.file === file && t.rank === rank);

              const isPendingTarget =
                (!!pendingCardId && pendingCardId === 'debut-peter-great' &&
                  !!found &&
                  found.piece.kind === 'pawn' &&
                  found.piece.color === game.board.sideToMove) ||
                (!!pendingCardId && pendingCardId === 'debut-caesar' &&
                  !!found &&
                  found.piece.color !== game.board.sideToMove &&
                  found.piece.kind !== 'king' &&
                  found.piece.kind !== 'queen' &&
                  (game.board.sideToMove === 'white'
                    ? rank < Math.floor(height / 2)
                    : rank >= Math.floor(height / 2)));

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
              const isCatacomb = isCatacombCell(file, rank);

              const hidePiece = hideEaten || hideMoveTo || hideMoveFrom || hideRewind;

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
                  isCatacomb={isCatacomb}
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

        {isRewind && rewind && (
          <>
            {rewind.fromPieces.map(fp => {
              const tp = rewind.toPieces.find(p => p.id === fp.id);
              if (tp) {
                const pos = rewind.phase === 'start' ? fp.square : tp.square;
                return (
                  <div
                    key={`rw-${fp.id}`}
                    className={styles.rewindGhost}
                    style={{
                      ...cellStyle(pos.file, pos.rank),
                      transitionDuration: `${rewind.durationMs}ms`,
                    }}
                  >
                    <PieceView piece={fp.piece} />
                  </div>
                );
              }
              if (rewind.phase === 'start') {
                return (
                  <div
                    key={`rw-out-${fp.id}`}
                    className={styles.rewindGhostOut}
                    style={{
                      ...cellStyle(fp.square.file, fp.square.rank),
                      animationDuration: `${rewind.durationMs}ms`,
                    }}
                  >
                    <PieceView piece={fp.piece} />
                  </div>
                );
              }
              return null;
            })}
            {rewind.toPieces.map(tp => {
              const fp = rewind.fromPieces.find(p => p.id === tp.id);
              if (fp) return null;
              return (
                <div
                  key={`rw-in-${tp.id}`}
                  className={styles.rewindGhostIn}
                  style={{
                    ...cellStyle(tp.square.file, tp.square.rank),
                    animationDuration: `${rewind.durationMs}ms`,
                  }}
                >
                  <PieceView piece={tp.piece} />
                </div>
              );
            })}
          </>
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

        {banner && (
          <div
            key={banner.key}
            className={`${styles.debutBanner} ${banner.leaving ? styles.debutBannerLeaving : ''}`}
            onAnimationEnd={() => {
              if (banner.leaving) finalizeBanner(banner.key);
            }}
          >
            {banner.text}
          </div>
        )}
      </div>
    </div>
  );
}