import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import type { GameStatus } from '@engine/types';
import styles from './StatusHelp.module.css';

interface Props {
  status: GameStatus;
  onClose: () => void;
}

function titleFor(status: GameStatus): string {
  if (status.kind === 'checkmate') return 'Мат';
  if (status.kind === 'stalemate') return 'Пат';
  if (status.kind === 'draw') return 'Ничья';
  return 'Итог';
}

function textFor(status: GameStatus): string {
  if (status.kind === 'checkmate') {
    if (status.reason === 'catacombs' || status.reason === 'катакомбы') {
      return 'Король погиб от катакомб (модификатор). Сторона без короля проигрывает.';
    }
    if (status.reason === 'king captured') {
      return 'Король был съеден. Сторона без короля проигрывает.';
    }
    return 'Король под шахом и не может уйти из-под удара, закрыться или взять атакующую фигуру.';
  }
  if (status.kind === 'stalemate') {
    return 'У стороны нет ни одного легального хода, но король не под шахом. Это пат — ничья.';
  }
  if (status.kind === 'draw') {
    if (status.reason === 'catacombs' || status.reason === 'катакомбы') {
      return 'Оба короля погибли одновременно от катакомб. Ничья.';
    }
    if (status.reason === '50-move') {
      return '50 ходов без взятий и без движения пешек — ничья по правилу.';
    }
    if (status.reason === 'threefold') {
      return 'Одна и та же позиция повторилась трижды — ничья.';
    }
    return 'Игра завершилась ничьей по правилам.';
  }
  return '';
}

export function StatusHelp({ status, onClose }: Props) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    setLeaving(false);
  }, [status.kind, status.reason]);

  const requestClose = () => {
    if (leaving) return;
    setLeaving(true);
  };

  const modal = (
    <div
      className={`${styles.overlay} ${leaving ? styles.overlayLeaving : ''}`}
      onClick={requestClose}
    >
      <div
        className={`${styles.modal} ${leaving ? styles.leaving : ''}`}
        onClick={e => e.stopPropagation()}
        onAnimationEnd={() => {
          if (leaving) onClose();
        }}
      >
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>{titleFor(status)}</div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={requestClose}
            title="Закрыть"
          >
            ×
          </button>
        </div>
        <div className={styles.modalBody}>
          <div className={styles.text}>{textFor(status)}</div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
}