import React, { useState } from 'react';
import { useGameStore } from './store';
import { CARD_DEFS } from '@engine/cards/registry';
import { getCardAvailability } from '@engine/cards/availability';
import { boardFromSnapshot } from '@engine/gameState';
import { CheckRule } from '@engine/rules/CheckRule';
import { HelpModal } from './HelpModal';
import styles from './Hand.module.css';

interface Props {
  expanded?: boolean;
}

export function Hand({ expanded = false }: Props) {
  const game = useGameStore(s => s.game);
  const playCardById = useGameStore(s => s.playCardById);
  const animating = useGameStore(s => s.kazakhAnim.active);
  const pendingCardId = useGameStore(s => s.pendingCardId);
  const [showHelp, setShowHelp] = useState(false);

  const side = game.board.sideToMove;
  const hand = game.hands[side];
  const points = game.board.points[side];

  const board = boardFromSnapshot(game.board);
  const anyKingInCheck =
    CheckRule.isInCheck(board, 'white') || CheckRule.isInCheck(board, 'black');

  return (
    <div className={styles.hand}>
      <div className={styles.headerRow}>
        <div className={styles.title}>Рука ({side === 'white' ? 'белые' : 'чёрные'})</div>
        <button
          type="button"
          className={styles.helpButton}
          onClick={() => setShowHelp(true)}
          title="Информация о дебютах"
        >
          ?
        </button>
      </div>
      <div className={styles.points}>Очки: {points}</div>

      {animating && (
        <div className={styles.warning}>Идёт разыгрывание дебюта...</div>
      )}
      {anyKingInCheck && (
        <div className={styles.warning}>Шах на доске — карты заблокированы</div>
      )}
      {pendingCardId && (
        <div className={styles.warning}>Выберите цель для дебюта</div>
      )}

      {(!hand || hand.length === 0) ? (
        <div className={styles.empty}>Карт нет</div>
      ) : (
        <div className={styles.cards}>
          {(() => {
            const withAvailability = hand
              .map(card => {
                const def = CARD_DEFS[card.id];
                if (!def) return null;
                const availability = getCardAvailability(
                  card.id, board, side, anyKingInCheck,
                  game.history, game.historyIndex, points, card.used === true
                );
                return { card, def, availability };
              })
              .filter((x): x is NonNullable<typeof x> => x !== null);

            const sorted = [...withAvailability].sort((a, b) => {
              const aUsed = a.card.used ? 2 : a.availability.ok ? 0 : 1;
              const bUsed = b.card.used ? 2 : b.availability.ok ? 0 : 1;
              return aUsed - bUsed;
            });

            return sorted.map(({ card, def, availability }) => {
              const used = card.used === true;
              const blocked = animating || used || !availability.ok;
              const isPending = pendingCardId === card.id;
              const progress = used ? 0 : Math.min(1, points / def.cost);
              const style = {
                ['--progress' as string]: `${progress * 100}%`,
              } as React.CSSProperties;
              return (
                <button
                  key={`${card.id}-${used ? 'used' : 'active'}`}
                  className={`${styles.card} ${used ? styles.cardUsed : ''} ${blocked ? styles.cardBlocked : ''} ${isPending ? styles.cardPending : ''}`}
                  style={style}
                  onClick={() => playCardById(card.id)}
                  disabled={blocked}
                  title={blocked
                    ? (animating ? 'Подождите окончания анимации' : (availability.reason ?? 'Карта недоступна'))
                    : def.description}
                >
                  <span className={styles.cardCostWrap}>
                    <span className={styles.cardCost}>{def.cost}</span>
                    <span className={`${styles.cardCostStrike} ${used ? styles.cardCostStrikeVisible : ''}`} />
                  </span>
                  <span className={styles.cardBody}>
                    <span className={styles.cardTitle}>{def.title}</span>
                    <span className={`${styles.cardDetails} ${expanded ? styles.cardDetailsOpen : ''}`}>
                      <span className={styles.cardDesc}>{def.description}</span>
                      <span className={styles.cardTurn}>
                        {def.consumesTurn ? 'тратит ход' : 'не тратит ход'}
                      </span>
                      {def.banReasons && def.banReasons.length > 0 && (
                        <span className={styles.cardBan}>
                          <span className={styles.cardBanTitle}>Запрет:</span>
                          <span className={styles.cardBanList}>
                            {def.banReasons.join('; ')}
                          </span>
                        </span>
                      )}
                    </span>
                    {blocked && !animating && !used && availability.reason && (
                      <span className={styles.cardReason}>{availability.reason}</span>
                    )}
                    {used && (
                      <span className={styles.cardUsedLabel}>Использована</span>
                    )}
                  </span>
                </button>
              );
            });
          })()}
        </div>
      )}

      {showHelp && <HelpModal mode="debuts" onClose={() => setShowHelp(false)} />}
    </div>
  );
}