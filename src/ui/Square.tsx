import React from 'react';
import type { Piece as PieceModel, Square as Sq } from '@engine/types';
import { PieceView } from './Piece';
import styles from './Board.module.css';

interface Props {
  square: Sq;
  piece?: PieceModel;
  isDark: boolean;
  isSelected: boolean;
  isLegalTarget: boolean;
  isLastMove: boolean;
  isCheck: boolean;
  label?: string;
  onClick: () => void;
}

export function SquareView({
  piece, isDark, isSelected, isLegalTarget, isLastMove, isCheck, label, onClick,
}: Props) {
  const cls = [
    styles.square,
    isDark ? styles.dark : styles.light,
    isSelected ? styles.selected : '',
    isLastMove ? styles.lastMove : '',
    isCheck ? styles.check : '',
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={cls}
      onClick={onClick}
      aria-label={label}
    >
      {isLegalTarget && <span className={styles.legalDot} />}
      {piece && <span className={styles.piece}><PieceView piece={piece} /></span>}
    </button>
  );
}