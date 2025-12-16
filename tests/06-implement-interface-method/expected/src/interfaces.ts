export interface CacheEntry<T> {
  value: T;
  expiresAt: number | null;
}

export interface Cache<T = unknown> {
  get(key: string): T | undefined;
  set(key: string, value: T, ttlMs?: number): void;
  has(key: string): boolean;
  delete(key: string): boolean;
  clear(): void;
  size(): number;
  keys(): string[];
  // These methods are being added in the interface but not implemented yet:
  values(): T[];
  entries(): [string, T][];
  setMany(items: Record<string, T>, ttlMs?: number): void;
  getMany(keys: string[]): Map<string, T | undefined>;
}
