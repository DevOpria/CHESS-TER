// src/version.ts
export const GAME_VERSION = {
  phase: 'alpha' as 'alpha' | 'beta' | 'release',
  major: 0,
  minor: 1,
  patch: 0,
  /** Показывать ли версию в UI */
  visible: true,
} as const;

export function formatVersion(): string {
  const { phase, major, minor, patch } = GAME_VERSION;
  return `${phase} ${major}.${minor}.${patch}`;
}