import React from 'react';
import { useGameStore } from './store';

export function MoveHistory() {
  const game = useGameStore(s => s.game);
  const items = game.history.slice(0, game.historyIndex);

  const reversed = items
    .map((rec, i) => ({ rec, num: i + 1 }))
    .reverse();

  return (
    <div className="history">
      <h3>История</h3>
      <ol style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
        {reversed.map(({ rec, num }) => (
          <li
            key={num}
            style={{
              display: 'flex',
              gap: 6,
              fontSize: 13,
              fontFamily: 'monospace',
            }}
          >
            <span style={{ color: '#888', minWidth: 24 }}>{num}.</span>
            <span>{rec.san}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}