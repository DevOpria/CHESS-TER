import React from 'react';
import { useGameStore } from './store';

export function MoveHistory() {
  const history = useGameStore(s => s.game.history.slice(0, s.game.historyIndex));
  return (
    <div className="history">
      <h3>Ходы</h3>
      <ol>
        {history.map((r, i) => (
          <li key={i}>
            {i % 2 === 0 ? `${Math.floor(i / 2) + 1}.` : ''} {r.san}
          </li>
        ))}
      </ol>
    </div>
  );
}