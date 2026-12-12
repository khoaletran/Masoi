export class SeededRandom {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0 || 0x12345678;
  }

  static fromState(state: number): SeededRandom {
    const rng = new SeededRandom(1);
    rng.state = state >>> 0 || 0x12345678;
    return rng;
  }

  getState(): number {
    return this.state >>> 0;
  }

  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(minInclusive: number, maxInclusive: number): number {
    if (maxInclusive <= minInclusive) {
      return minInclusive;
    }
    return minInclusive + Math.floor(this.next() * (maxInclusive - minInclusive + 1));
  }

  pick<T>(items: readonly T[]): T | undefined {
    if (items.length === 0) {
      return undefined;
    }
    const idx = this.int(0, items.length - 1);
    return items[idx];
  }

  shuffle<T>(items: readonly T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      const tmp = copy[i]!;
      copy[i] = copy[j]!;
      copy[j] = tmp;
    }
    return copy;
  }

  weightedPick<T>(items: readonly { item: T; weight: number }[]): T | undefined {
    if (items.length === 0) {
      return undefined;
    }
    const positive = items.map((entry) => ({
      item: entry.item,
      weight: Math.max(0.01, entry.weight),
    }));
    const total = positive.reduce((sum, entry) => sum + entry.weight, 0);
    let threshold = this.next() * total;
    for (const entry of positive) {
      threshold -= entry.weight;
      if (threshold <= 0) {
        return entry.item;
      }
    }
    return positive[positive.length - 1]?.item;
  }
}
