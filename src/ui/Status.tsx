import React from 'react';
import { useGameStore } from './store';

export function Status() {
  const game = useGameStore(s => s.game);
  const turn = game.board.sideToMove === 'white' ? 'Белые' : 'Чёрные';

  let text: string;
  switch (game.status.kind) {
    case 'checkmate':
      text = `Мат! Победа: ${game.status.winner === 'white' ? 'Белые' : 'Чёрные'}`;
      break;
    case 'stalemate':
      text = 'Пат — ничья';
      break;
    case 'draw':
      text = `Ничья (${game.status.reason ?? 'правило'})`;
      break;
    default:
      text = `Ход: ${turn}`;
  }

  return <div className="status">{text}</div>;
}