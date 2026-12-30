import React from 'react';
import { createPortal } from 'react-dom';
import styles from './DebutHelp.module.css';

interface Props {
  onClose: () => void;
}

const GLOBAL_BANS = [
  'на доске шах',
  'карта уже использована',
  'недостаточно очков',
];

export function DebutHelp({ onClose }: Props) {
  const modal = (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>Дебюты</div>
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
              {GLOBAL_BANS.map((b, i) => (
                <li key={i} className={styles.banItem}>{b}</li>
              ))}
            </ul>
            <div className={styles.text}>
              Индивидуальные ограничения указаны в блоке «Запрет» описания карты.
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return modal;
  return createPortal(modal, document.body);
}