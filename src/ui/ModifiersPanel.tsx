import React, { useState } from 'react';
import { useGameStore } from './store';
import { getModifier } from '@engine/modifiers/registry';
import { HelpModal } from './HelpModal';
import styles from './ModifiersPanel.module.css';

export function ModifiersPanel() {
  const game = useGameStore(s => s.game);
  const showModToast = useGameStore(s => s.showModToast);
  const active = game.board.activeModifiers;
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className={styles.wrap}>
      <div className={styles.headerRow}>
        <div className={styles.title}>Активные модификаторы</div>
        <button
          type="button"
          className={styles.helpButton}
          onClick={() => setShowHelp(true)}
          title="Информация о хаосе"
        >
          ?
        </button>
      </div>
      {active.length === 0 && (
        <div className={styles.empty}>Пока нет. Режим хаоса начнётся после 10-го хода.</div>
      )}
      {active.map(id => {
        const mod = getModifier(id);
        if (!mod) return null;
        return (
          <button
            key={id}
            type="button"
            className={styles.item}
            onClick={() => showModToast(id, false)}
          >
            <div className={styles.itemTitle}>{mod.title}</div>
            <div className={styles.itemDesc}>{mod.shortDescription}</div>
          </button>
        );
      })}

      {showHelp && <HelpModal mode="chaos" onClose={() => setShowHelp(false)} />}
    </div>
  );
}