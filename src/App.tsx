import React from 'react';
import { Board } from './ui/Board';
import { Status } from './ui/Status';
import { MoveHistory } from './ui/MoveHistory';
import { Controls } from './ui/Controls';
import { Hand } from './ui/Hand';
import { VersionBadge } from './ui/VersionBadge';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <h1>Extensible Chess</h1>
      </header>
      <main className={styles.main}>
        <div className={styles.boardWrap}>
          <Board />
        </div>
        <aside className={styles.sidebar}>
          <Status />
          <Controls />
          <Hand />
          <MoveHistory />
        </aside>
      </main>
      <VersionBadge />
    </div>
  );
}