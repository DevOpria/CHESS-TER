import React from 'react';
import { useGameStore } from './store';
import { CARD_DEFS } from '@engine/cards/registry';
import { getCardAvailability } from '@engine/cards/availability';
import { boardFromSnapshot } from '@engine/gameState';
import { CheckRule } from '@engine/rules/CheckRule';
import styles from './Hand.module.css';

export function Hand() {
  const game = useGameStore(s => s.game);
  const playCardById = useGameStore(s => s.playCardById);
  const animating = useGameStore(s => s.kazakhAnim.active);
  const pendingCardId = useGameStore(s => s.pendingCardId);

  const side = game.board.sideToMove;
  const hand = game.hands[side];

  const board = boardFromSnapshot(game.board);
  const anyKingInCheck =
    CheckRule.isInCheck(board, 'white') || CheckRule.isInCheck(board, 'black');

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
      {animating && (
        <div className={styles.warning}>Идёт разыгрывание дебюта...</div>
      )}
      {anyKingInCheck && (
        <div className={styles.warning}>Шах на доске — карты заблокированы</div>
      )}
      {pendingCardId && (
        <div className={styles.warning}>Выберите свою пешку для дебюта</div>
      )}
      <div className={styles.cards}>
        {hand.map(card => {
          const def = CARD_DEFS[card.id];
          if (!def) return null;
          const availability = getCardAvailability(
            card.id, board, side, anyKingInCheck, game.history, game.historyIndex
          );
          const blocked = animating || !availability.ok;
          const isPending = pendingCardId === card.id;
          return (
            <button
              key={card.id}
              className={`${styles.card} ${blocked ? styles.cardBlocked : ''} ${isPending ? styles.cardPending : ''}`}
              onClick={() => playCardById(card.id)}
              disabled={blocked}
              title={blocked
                ? (animating ? 'Подождите окончания анимации' : (availability.reason ?? 'Карта недоступна'))
                : def.description}
            >
              <span className={styles.cardTitle}>{def.title}</span>
              <span className={styles.cardDesc}>{def.description}</span>
              <span className={styles.cardTurn}>
                {def.consumesTurn ? 'тратит ход' : 'не тратит ход'}
              </span>
              {blocked && !animating && availability.reason && (
                <span className={styles.cardReason}>{availability.reason}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}