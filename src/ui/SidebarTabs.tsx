import React, { useState } from 'react';
import { Hand } from './Hand';
import { MoveHistory } from './MoveHistory';
import styles from './SidebarTabs.module.css';

type Tab = 'debuts' | 'history';

export function SidebarTabs() {
  const [tab, setTab] = useState<Tab>('debuts');
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs}>
        <button
          type="button"
          className={`${styles.tab} ${tab === 'debuts' ? styles.tabActive : ''}`}
          onClick={() => setTab('debuts')}
        >
          Дебюты
        </button>
        <button
          type="button"
          className={`${styles.tab} ${tab === 'history' ? styles.tabActive : ''}`}
          onClick={() => setTab('history')}
        >
          История
        </button>
        <span
          className={styles.tabIndicator}
          style={{
            transform: tab === 'debuts' ? 'translateX(0%)' : 'translateX(100%)',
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
      </div>
    </div>
  );
}