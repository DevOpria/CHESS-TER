import React from 'react';
import { useGameStore } from './store';

export function MoveHistory() {
  const game = useGameStore(s => s.game);
  const items = game.history.slice(0, game.historyIndex);

  const currentSide = game.board.sideToMove;

  const visible = items
    .map((rec, i) => ({ rec, num: i + 1 }))
    .filter(({ rec }) => {
      if (rec.cardId === 'debut-peter-great') {
        const owner = (rec.move.meta as { owner?: string } | undefined)?.owner;
        return owner === currentSide;
      }
      return true;
    })
    .reverse();

  return (
    <ol style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
      {visible.length === 0 && (
        <li style={{ fontSize: 12, color: '#888', fontStyle: 'italic' }}>
          Ходов пока нет
        </li>
      )}
      {visible.map(({ rec, num }) => (
        <li
          key={num}
          style={{
            display: 'flex',
            gap: 6,
            fontSize: 13,
            fontFamily: 'monospace',
            color: '#e6e6e6',
          }}
        >
          <span style={{ color: '#888', minWidth: 24 }}>{num}.</span>
          <span>{rec.san}</span>
        </li>
      ))}
    </ol>
  );
}