import type { Square } from './types';

export function add(a: Square, df: number, dr: number): Square {
  return { file: a.file + df, rank: a.rank + dr };
}

export function inBounds(s: Square, width: number, height: number): boolean {
  return s.file >= 0 && s.file < width && s.rank >= 0 && s.rank < height;
}

/** Обход луча. `shape` определяет, замыкается ли доска (торус). */
export function* ray(
  from: Square,
  df: number,
  dr: number,
  width: number,
  height: number,
  wrap: boolean
): Generator<Square> {
  let cur = add(from, df, dr);
  const visited = new Set<string>();
  while (true) {
    if (wrap) {
      cur = {
        file: ((cur.file % width) + width) % width,
        rank: ((cur.rank % height) + height) % height,
      };
    } else if (!inBounds(cur, width, height)) {
      return;
    }
    const key = `${cur.file},${cur.rank}`;
    if (visited.has(key)) return;
    visited.add(key);
    yield cur;
    if (!wrap && (cur.file < 0 || cur.file >= width || cur.rank < 0 || cur.rank >= height)) return;
    cur = add(cur, df, dr);
  }
}

export function offsets(
  from: Square,
  deltas: ReadonlyArray<readonly [number, number]>,
  width: number,
  height: number,
  wrap: boolean
): Square[] {
  const out: Square[] = [];
  for (const [df, dr] of deltas) {
    let s = add(from, df, dr);
    if (wrap) {
      s = {
        file: ((s.file % width) + width) % width,
        rank: ((s.rank % height) + height) % height,
      };
    } else if (!inBounds(s, width, height)) continue;
    out.push(s);
  }
  return out;
}