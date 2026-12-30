import React, { useState } from 'react';
import { useGameStore } from './store';
import { StatusHelp } from './StatusHelp';
import styles from './Status.module.css';

const REASON_LABELS: Record<string, string> = {
  'king captured': 'король съеден',
  'catacombs': 'катакомбы',
  'катакомбы': 'катакомбы',
  '50-move': 'правило 50 ходов',
  'threefold': 'троекратное повторение',
};

function statusTitle(status: { kind: string; winner?: 'white' | 'black' }): string {
  if (status.kind === 'checkmate') {
    const winner = status.winner === 'white' ? 'Белые' : status.winner === 'black' ? 'Чёрные' : '';
    return `Мат! Победа: ${winner}`;
  }
  if (status.kind === 'stalemate') return 'Пат — ничья';
  if (status.kind === 'draw') return 'Ничья';
  return '';
}

function statusReasonText(status: { kind: string; winner?: 'white' | 'black'; reason?: string }): string {
  if (status.reason && REASON_LABELS[status.reason]) {
    return ` (${REASON_LABELS[status.reason]})`;
  }
  return status.reason ? ` (${status.reason})` : '';
}

export function Status() {
  const game = useGameStore(s => s.game);
  const status = game.status;
  const [showHelp, setShowHelp] = useState(false);

  if (status.kind === 'playing') {
    const side = game.board.sideToMove;
    return (
      <div className={styles.statusRow}>
        <div className={styles.status}>
          Ход: {side === 'white' ? 'Белые' : 'Чёрные'}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.statusRow}>
      <div className={styles.status}>
        {statusTitle(status)}
        {statusReasonText(status)}
      </div>
      <button
        type="button"
        className={styles.helpButton}
        onClick={() => setShowHelp(true)}
        title="Почему игра закончилась?"
      >
        ?
      </button>
      {showHelp && (
        <StatusHelp
          status={status}
          onClose={() => setShowHelp(false)}
        />
      )}
    </div>
  );
}