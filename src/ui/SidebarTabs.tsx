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
  const modToast = useGameStore(s => s.modToast);
  const modsTabVisible = useGameStore(s => s.modsTabVisible);

  const hasMods = activeModifiers.length > 0;
  const showModsTab = hasMods && (modsTabVisible || !modToast);

  // Если вкладка «Хаос» пропала, а мы были на ней — вернуться на дебюты.
  useEffect(() => {
    if (!showModsTab && tab === 'mods') setTab('debuts');
  }, [showModsTab, tab]);

  // Плавное появление вкладки (key меняется при showModsTab).
  const tabs: { id: Tab; label: string }[] = [
    { id: 'debuts', label: 'Дебюты' },
    { id: 'history', label: 'История' },
    ...(showModsTab ? [{ id: 'mods' as Tab, label: 'Хаос' }] : []),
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
            className={`${styles.tab} ${tab === t.id ? styles.tabActive : ''} ${t.id === 'mods' ? styles.tabNew : ''}`}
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