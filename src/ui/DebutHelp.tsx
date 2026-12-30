import React from 'react';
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
  return (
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
              Дебюты — одноразовые карты, которые дают нестандартный ход или эффект.
              За обычный ход вы получаете +1 очко. Стоимость карты списывается
              из ваших очков при её разыгрывании. Разыгрывание карты само по себе
              очко не даёт.
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Как играть</div>
            <div className={styles.text}>
              Карту можно разыграть, если выполнены её условия и хватает очков.
              Некоторые дебюты требуют выбрать цель (свою пешку, вражескую фигуру
              и т.п.). Если карта недоступна, в карточке показывается причина.
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionTitle}>Общие запреты</div>
            <div className={styles.text}>
              Эти ограничения действуют на любую карту:
            </div>
            <ul className={styles.banList}>
              {GLOBAL_BANS.map((b, i) => (
                <li key={i} className={styles.banItem}>{b}</li>
              ))}
            </ul>
            <div className={styles.text}>
              Также у каждой карты есть свои условия — они указаны в её описании
              в блоке «Запрет».
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}