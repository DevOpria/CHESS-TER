import React from 'react';
import { useGameStore } from './store';
import { CARD_DEFS } from '@engine/cards/registry';
import styles from './Hand.module.css';

export function Hand() {
  const game = useGameStore(s => s.game);
  const playCardById = useGameStore(s => s.playCardById);

  const side = game.board.sideToMove;
  const hand = game.hands[side];

  if (!hand || hand.length === 0) {
    return (
      <div className={styles.hand}>
        <div className={styles.title}>Рука ({side === 'white' ? 'белые' : 'чёрные'})</div>
        <div className={styles.empty}>Карт нет</div>
      </div>
    );
  }

  return (
    <div className={styles.hand}>
      <div className={styles.title}>Рука ({side === 'white' ? 'белые' : 'чёрные'})</div>
      <div className={styles.cards}>
        {hand.map(card => {
          const def = CARD_DEFS[card.id];
          if (!def) return null;
          return (
            <button
              key={card.id}
              className={styles.card}
              onClick={() => playCardById(card.id)}
              title={def.description}
            >
              <span className={styles.cardTitle}>{def.title}</span>
              <span className={styles.cardDesc}>{def.description}</span>
              <span className={styles.cardTurn}>
                {def.consumesTurn ? 'тратит ход' : 'не тратит ход'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}