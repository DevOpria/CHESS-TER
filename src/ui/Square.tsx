import React from 'react';
import type { Piece as PieceModel, Square as Sq } from '@engine/types';
import { PieceView } from './Piece';
import { useGameStore } from './store';
import styles from './Board.module.css';

interface Props {
  square: Sq;
  piece?: PieceModel;
  pieceId?: string;
  isDark: boolean;
  isSelected: boolean;
  isLegalTarget: boolean;
  isPendingTarget?: boolean;
  isLastMove: boolean;
  isCheck: boolean;
  isCatacomb?: boolean;
  label?: string;
  showFile?: boolean;
  showRank?: boolean;
  onClick: () => void;
}

export function SquareView({
  square, piece, pieceId, isDark, isSelected, isLegalTarget, isPendingTarget,
  isLastMove, isCheck, isCatacomb, label, showFile, showRank, onClick,
}: Props) {
  const spawnAnim = useGameStore(s => s.spawnAnim);

  const cls = [
    styles.square,
    isDark ? styles.dark : styles.light,
    isSelected ? styles.selected : '',
    isLastMove ? styles.lastMove : '',
    isCheck ? styles.check : '',
    isPendingTarget ? styles.pendingTarget : '',
    isCatacomb ? styles.catacombCell : '',
  ].filter(Boolean).join(' ');

  const delay =
    pieceId !== undefined && spawnAnim[pieceId] !== undefined
      ? spawnAnim[pieceId]
      : undefined;

  const fileLetter = String.fromCharCode(97 + square.file);
  const rankNumber = square.rank + 1;

  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      aria-label={label}
    >
      {showRank && (
        <span className={styles.coordRank}>{rankNumber}</span>
      )}
      {showFile && (
        <span className={styles.coordFile}>{fileLetter}</span>
      )}
      {isLegalTarget && <span className={styles.legalDot} />}
      {piece && (
        <span
          className={`${styles.piece} ${delay !== undefined ? styles.spawn : ''}`}
          style={delay !== undefined ? { animationDelay: `${delay}ms` } : undefined}
        >
          <PieceView piece={piece} />
        </span>
      )}
    </button>
  );
}