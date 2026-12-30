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
  label?: string;
  onClick: () => void;
}

export function SquareView({
  piece, pieceId, isDark, isSelected, isLegalTarget, isPendingTarget,
  isLastMove, isCheck, label, onClick,
}: Props) {
  const spawnAnim = useGameStore(s => s.spawnAnim);

  const cls = [
    styles.square,
    isDark ? styles.dark : styles.light,
    isSelected ? styles.selected : '',
    isLastMove ? styles.lastMove : '',
    isCheck ? styles.check : '',
    isPendingTarget ? styles.pendingTarget : '',
  ].filter(Boolean).join(' ');

  const delay =
    pieceId !== undefined && spawnAnim[pieceId] !== undefined
      ? spawnAnim[pieceId]
      : undefined;

  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      aria-label={label}
    >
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