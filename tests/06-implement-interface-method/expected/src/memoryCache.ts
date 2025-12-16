import { Cache, CacheEntry } from './interfaces';

export class MemoryCache<T> implements Cache<T> {
  private store = new Map<string, CacheEntry<T>>();

  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T, ttlMs?: number): void {
    this.store.set(key, {
      value,
      expiresAt: ttlMs ? Date.now() + ttlMs : null,
    });
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  delete(key: string): boolean {
    return this.store.delete(key);
  }

  clear(): void {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }

  keys(): string[] {
    return Array.from(this.store.keys());
  }

  values(): T[] {
    const result: T[] = [];
    for (const key of this.store.keys()) {
      const value = this.get(key);
      if (value !== undefined) {
        result.push(value);
      }
    }
    return result;
  }

  entries(): [string, T][] {
    const result: [string, T][] = [];
    for (const key of this.store.keys()) {
      const value = this.get(key);
      if (value !== undefined) {
        result.push([key, value]);
      }
    }
    return result;
  }

  setMany(items: Record<string, T>, ttlMs?: number): void {
    for (const [key, value] of Object.entries(items)) {
      this.set(key, value, ttlMs);
    }
  }

  getMany(keys: string[]): Map<string, T | undefined> {
    const result = new Map<string, T | undefined>();
    for (const key of keys) {
      result.set(key, this.get(key));
    }
    return result;
  }
}
