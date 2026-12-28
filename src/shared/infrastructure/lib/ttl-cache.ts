/**
 * Keeps in memory what was loaded for a while. It holds the promise, so requests that arrive
 * together share one load, and forgets the ones that fail.
 */
export class TtlCache<T> {
  private readonly entries = new Map<string, { value: Promise<T>; expiresAt: number }>();

  constructor(
    private readonly ttlMs: number,
    private readonly maxSize: number,
  ) {}

  async get(key: string, load: () => Promise<T>): Promise<T> {
    const cached = this.entries.get(key);
    if (cached && Date.now() < cached.expiresAt) return cached.value;

    const value = load();
    this.store(key, value);
    const [result] = await Promise.allSettled([value]);
    if (result.status === 'rejected' && this.entries.get(key)?.value === value) {
      this.entries.delete(key);
    }
    return value;
  }

  private store(key: string, value: Promise<T>): void {
    // A map iterates in insertion order, so the first key is the oldest one.
    this.entries.delete(key);
    this.entries.set(key, { value, expiresAt: Date.now() + this.ttlMs });
    const [oldest] = this.entries.keys();
    if (this.entries.size > this.maxSize && oldest !== undefined) this.entries.delete(oldest);
  }
}
