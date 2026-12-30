import React from 'react';
import { createPortal } from 'react-dom';
import styles from './HelpModal.module.css';

export type HelpMode = 'debuts' | 'chaos';

interface Props {
  mode: HelpMode;
  onClose: () => void;
}

const DEBUT_BANS = [
  'на доске шах',
  'карта уже использована',
  'недостаточно очков',
];

export function HelpModal({ mode, onClose }: Props) {
  const modal = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>
            {mode === 'debuts' ? 'Дебюты' : 'Режим хаоса'}
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            title="Закрыть"
          >
            ×
          </button>
        </div>
        <div className={styles.modalBody}>
          {mode === 'debuts' && (
            <>
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Что это</div>
                <div className={styles.text}>
                  Дебюты — одноразовые карты, дающие особый ход или эффект.
                  Обычный ход приносит +1 очко; разыгрывание карты списывает её стоимость
                  и очко не даёт.
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Как играть</div>
                <div className={styles.text}>
                  Карту можно разыграть, если выполнены её требования и хватает очков.
                  Некоторые дебюты требуют выбрать цель — свою пешку, вражескую фигуру
                  и т.п. Если карта недоступна, причина указана прямо в ней.
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Общие запреты</div>
                <div className={styles.text}>
                  Действуют на любую карту:
                </div>
                <ul className={styles.banList}>
                  {DEBUT_BANS.map((b, i) => (
                    <li key={i} className={styles.banItem}>{b}</li>
                  ))}
                </ul>
                <div className={styles.text}>
                  Индивидуальные ограничения указаны в блоке «Запрет» описания карты.
                </div>
              </div>
            </>
          )}

          {mode === 'chaos' && (
            <>
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Что это</div>
                <div className={styles.text}>
                  Режим хаоса — случайные глобальные модификаторы, которые меняют
                  правила игры. Они включаются после 10-го хода и добавляются
                  по одному каждые 10 ходов.
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Как это работает</div>
                <div className={styles.text}>
                  Когда наступает очередной порог, выбирается случайный
                  модификатор из пула и объявляется уведомлением «Время хаоса!».
                  Активные модификаторы перечислены в этой вкладке — нажми на
                  любой, чтобы прочитать полное описание. Модификаторы действуют
                  до конца партии.
                </div>
              </div>

              <div className={styles.section}>
                <div className={styles.sectionTitle}>Совет</div>
                <div className={styles.text}>
                  Модификаторы могут убивать фигуры, менять стоимость карт и
                  ломать привычные правила. Следи за красными клетками: они
                  подсказывают, где будет опасно.
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
}