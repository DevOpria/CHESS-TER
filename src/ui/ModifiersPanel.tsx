import React from 'react';
import { useGameStore } from './store';
import { getModifier } from '@engine/modifiers/registry';
import styles from './ModifiersPanel.module.css';

export function ModifiersPanel() {
  const game = useGameStore(s => s.game);
  const active = game.board.activeModifiers;

  return (
    <div className={styles.wrap}>
      <div className={styles.title}>Активные модификаторы</div>
      {active.length === 0 && (
        <div className={styles.empty}>Пока нет. Режим хаоса начнётся после 10-го хода.</div>
      )}
      {active.map(id => {
        const mod = getModifier(id);
        if (!mod) return null;
        return (
          <div key={id} className={styles.item}>
            <div className={styles.itemTitle}>{mod.title}</div>
            <div className={styles.itemDesc}>{mod.description}</div>
          </div>
        );
      })}
    </div>
  );
}