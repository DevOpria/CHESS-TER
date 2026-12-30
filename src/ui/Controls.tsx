import React from 'react';
import { useGameStore } from './store';

export function Controls() {
  const undo = useGameStore(s => s.undo);
  const redo = useGameStore(s => s.redo);
  const newGame = useGameStore(s => s.newGame);

  return (
    <div className="controls">
      <button type="button" onClick={undo}>Отмена</button>
      <button type="button" onClick={redo}>Повтор</button>
      <button type="button" onClick={newGame}>Новая игра</button>
    </div>
  );
}