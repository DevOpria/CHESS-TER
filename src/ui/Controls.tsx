import React from 'react';
import { useGameStore } from './store';

export function Controls() {
  const undo = useGameStore(s => s.undo);
  const redo = useGameStore(s => s.redo);
  const newGame = useGameStore(s => s.newGame);
  const canUndo = useGameStore(s => s.game.historyIndex > 0);
  const canRedo = useGameStore(s => s.game.historyIndex < s.game.history.length);

  return (
    <div className="controls">
      <button type="button" onClick={undo} disabled={!canUndo}>Undo</button>
      <button type="button" onClick={redo} disabled={!canRedo}>Redo</button>
      <button type="button" onClick={newGame}>New Game</button>
    </div>
  );
}