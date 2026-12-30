import React from 'react';
import { Board } from './ui/Board';
import { Status } from './ui/Status';
import { Controls } from './ui/Controls';
import { SidebarTabs } from './ui/SidebarTabs';
import { VersionBadge } from './ui/VersionBadge';
import { SoundToggle } from './ui/SoundToggle';
import { ModifierToast } from './ui/ModifierToast';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>CHESS-TER</h1>
      </header>
      <main className={styles.main}>
        <div className={styles.boardWrap}>
          <Board />
        </div>
        <aside className={styles.sidebar}>
          <Status />
          <Controls />
          <SidebarTabs />
        </aside>
      </main>
      <VersionBadge />
      <SoundToggle />
      <ModifierToast />
    </div>
  );
}