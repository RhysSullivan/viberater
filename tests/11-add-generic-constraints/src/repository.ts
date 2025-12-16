// Currently uses 'any' - needs proper generic constraints
export class Repository {
  private items: any[] = [];

  create(item: any): any {
    const newItem = {
      ...item,
      id: crypto.randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.items.push(newItem);
    return newItem;
  }

  findById(id: string): any {
    return this.items.find((item) => item.id === id);
  }

  findAll(): any[] {
    return [...this.items];
  }

  update(id: string, updates: any): any {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) return null;
    this.items[index] = {
      ...this.items[index],
      ...updates,
      updatedAt: new Date(),
    };
    return this.items[index];
  }

  delete(id: string): boolean {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) return false;
    this.items.splice(index, 1);
    return true;
  }

  findWhere(predicate: (item: any) => boolean): any[] {
    return this.items.filter(predicate);
  }
}
