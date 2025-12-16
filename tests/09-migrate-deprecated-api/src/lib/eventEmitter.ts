type EventHandler<T = unknown> = (data: T) => void;

export class EventEmitter {
  private handlers = new Map<string, Set<EventHandler>>();

  // ============ DEPRECATED API ============
  /** @deprecated Use subscribe() instead */
  on(event: string, handler: EventHandler): void {
    this.subscribe(event, handler);
  }

  /** @deprecated Use unsubscribe() instead */
  off(event: string, handler: EventHandler): void {
    this.unsubscribe(event, handler);
  }

  /** @deprecated Use dispatch() instead */
  emit(event: string, data?: unknown): void {
    this.dispatch(event, data);
  }

  /** @deprecated Use subscribeOnce() instead */
  once(event: string, handler: EventHandler): void {
    this.subscribeOnce(event, handler);
  }

  // ============ NEW API ============
  subscribe(event: string, handler: EventHandler): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);
    return () => this.unsubscribe(event, handler);
  }

  unsubscribe(event: string, handler: EventHandler): void {
    this.handlers.get(event)?.delete(handler);
  }

  dispatch(event: string, data?: unknown): void {
    this.handlers.get(event)?.forEach(h => h(data));
  }

  subscribeOnce(event: string, handler: EventHandler): () => void {
    const wrapper: EventHandler = (data) => {
      this.unsubscribe(event, wrapper);
      handler(data);
    };
    return this.subscribe(event, wrapper);
  }
}

export const globalEmitter = new EventEmitter();
