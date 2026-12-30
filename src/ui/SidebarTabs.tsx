import React, { useEffect, useRef, useState } from 'react';
import { Hand } from './Hand';
import { MoveHistory } from './MoveHistory';
import { ModifiersPanel } from './ModifiersPanel';
import { useGameStore } from './store';
import styles from './SidebarTabs.module.css';

type Tab = 'debuts' | 'history' | 'mods';

export function SidebarTabs() {
  const [tab, setTab] = useState<Tab>('debuts');
  const [expanded, setExpanded] = useState(false);

  const activeModifiers = useGameStore(s => s.game.board.activeModifiers);
  const hasMods = activeModifiers.length > 0;

  // Если модификаторы появились — подсветим вкладку один раз.
  const [modsPulse, setModsPulse] = useState(false);
  const prevHasMods = useRef(false);

  useEffect(() => {
    if (hasMods && !prevHasMods.current) {
      setModsPulse(true);
      const t = setTimeout(() => setModsPulse(false), 1200);
      prevHasMods.current = true;
      return () => clearTimeout(t);
    }
    prevHasMods.current = hasMods;
  }, [hasMods]);

  // Если модификаторы были активны, а вкладка была 'mods', но модов не осталось — вернёмся на дебюты.
  useEffect(() => {
    if (!hasMods && tab === 'mods') setTab('debuts');
  }, [hasMods, tab]);

  const tabs: { id: Tab; label: string }[] = [
    { id: 'debuts', label: 'Дебюты' },
    { id: 'history', label: 'История' },
    ...(hasMods ? [{ id: 'mods' as Tab, label: 'Хаос' }] : []),
  ];

  const indicatorIndex = tabs.findIndex(t => t.id === tab);
  const tabWidth = 100 / tabs.length;

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs}>
        {tabs.map(t => (
          <button
            key={t.id}
            type="button"
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''} ${t.id === 'mods' && modsPulse ? styles.tabPulse : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span
          className={styles.tabIndicator}
          style={{
            width: `${tabWidth}%`,
            transform: `translateX(${indicatorIndex * 100}%)`,
          }}
        />
      </div>

      <div className={styles.panels}>
        {tab === 'debuts' && (
          <div key="debuts" className={styles.panel}>
            <label className={styles.expandToggle}>
              <input
                type="checkbox"
                checked={expanded}
                onChange={e => setExpanded(e.target.checked)}
              />
              <span>Подробные описания</span>
            </label>
            <Hand expanded={expanded} />
          </div>
        )}
        {tab === 'history' && (
          <div key="history" className={styles.panel}>
            <MoveHistory />
          </div>
        )}
        {tab === 'mods' && (
          <div key="mods" className={styles.panel}>
            <ModifiersPanel />
          </div>
        )}
      </div>
    </div>
  );
}