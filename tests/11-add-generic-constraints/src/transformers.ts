// Needs generic constraints
export function pick(obj: any, keys: string[]): any {
  const result: any = {};
  for (const key of keys) {
    if (key in obj) result[key] = obj[key];
  }
  return result;
}

export function omit(obj: any, keys: string[]): any {
  const result: any = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}

export function mapArray(items: any[], mapper: (item: any) => any): any[] {
  return items.map(mapper);
}

export function groupBy(items: any[], key: string): Record<string, any[]> {
  return items.reduce((groups, item) => {
    const value = item[key];
    (groups[value] = groups[value] || []).push(item);
    return groups;
  }, {});
}
