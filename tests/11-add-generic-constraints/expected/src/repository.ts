import type { Entity } from './types';

// Type for creating entities - omits auto-generated fields
export type CreateInput<T extends Entity> = Omit<T, 'id' | 'createdAt' | 'updatedAt'>;

// Type for updating entities - partial of create input
export type UpdateInput<T extends Entity> = Partial<CreateInput<T>>;

export class Repository<T extends Entity> {
  private items: T[] = [];

  create(item: CreateInput<T>): T {
    const newItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as T;
    this.items.push(newItem);
    return newItem;
  }

  findById(id: string): T | undefined {
    return this.items.find((item) => item.id === id);
  }

  findAll(): T[] {
    return [...this.items];
  }

  update(id: string, updates: UpdateInput<T>): T | null {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    this.items[index] = {
      ...this.items[index],
      ...updates,
      updatedAt: new Date(),
    } as T;
    return this.items[index] ?? null;
  }

  delete(id: string): boolean {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }

  findWhere(predicate: (item: T) => boolean): T[] {
    return this.items.filter(predicate);
  }
}
