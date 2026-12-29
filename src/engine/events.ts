import type { Move, Color, GameStatus } from './types';

export type EngineEvent =
  | { type: 'onMoveMade'; move: Move }
  | { type: 'onPieceCaptured'; move: Move; capturedId: string }
  | { type: 'onCheck'; color: Color }
  | { type: 'onGameOver'; status: GameStatus };

type Handler = (e: EngineEvent) => void;

export class EventBus {
  private handlers: Handler[] = [];
  on(h: Handler): () => void {
    this.handlers.push(h);
    return () => { this.handlers = this.handlers.filter(x => x !== h); };
  }
  emit(e: EngineEvent): void {
    for (const h of this.handlers) h(e);
  }
}