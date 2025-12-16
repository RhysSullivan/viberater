// Generic pick - returns object with only specified keys
export function pick<T extends object, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> {
  const result = {} as Pick<T, K>;
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

// Generic omit - returns object without specified keys
export function omit<T extends object, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result as Omit<T, K>;
}

// Generic map with proper input/output types
export function mapArray<T, U>(items: T[], mapper: (item: T) => U): U[] {
  return items.map(mapper);
}

// Generic groupBy with proper typing
export function groupBy<T extends object, K extends keyof T>(
  items: T[],
  key: K
): Record<string, T[]> {
  return items.reduce(
    (groups, item) => {
      const value = String(item[key]);
      (groups[value] = groups[value] || []).push(item);
      return groups;
    },
    {} as Record<string, T[]>
  );
}
