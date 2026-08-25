// A seeded PRNG, so `pnpm generate:plans` is reproducible. Anyone who clones
// this repo and regenerates gets byte-identical plans.json — which is what
// makes the dataset reviewable in a diff and the tests stable.

/** mulberry32 — small, fast, good enough for sampling a fake catalog. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return function next(): number {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = () => number;

/** Integer in [min, max], inclusive. */
export function int(rng: Rng, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Float in [min, max). */
export function float(rng: Rng, min: number, max: number): number {
  return min + rng() * (max - min);
}

/** Uniform pick. Throws on an empty pool rather than returning undefined — a
 *  silently empty pool is a generator bug, not a valid plan. */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error("pick() from an empty array");
  return items[Math.floor(rng() * items.length)]!;
}

/** Weighted pick over [item, weight] pairs. */
export function weighted<T>(rng: Rng, pairs: readonly (readonly [T, number])[]): T {
  const total = pairs.reduce((sum, [, w]) => sum + w, 0);
  if (total <= 0) throw new Error("weighted() with no positive weight");
  let roll = rng() * total;
  for (const [item, w] of pairs) {
    roll -= w;
    if (roll < 0) return item;
  }
  return pairs[pairs.length - 1]![0];
}

/** `n` distinct items, or all of them if the pool is smaller. */
export function sample<T>(rng: Rng, items: readonly T[], n: number): T[] {
  const pool = [...items];
  const out: T[] = [];
  const take = Math.min(n, pool.length);
  for (let i = 0; i < take; i++) out.push(...pool.splice(Math.floor(rng() * pool.length), 1));
  return out;
}

/** True with probability `p`. */
export function chance(rng: Rng, p: number): boolean {
  return rng() < p;
}
