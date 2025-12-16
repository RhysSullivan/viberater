import { globalEmitter } from '../lib/eventEmitter';

export class NotificationService {
  private unsubscribers: Array<() => void> = [];

  init() {
    const handler = (data: unknown) => this.showNotification(data);
    this.unsubscribers.push(
      globalEmitter.subscribe('notification', handler),
      globalEmitter.subscribe('alert', handler)
    );
  }

  showNotification(data: unknown) {
    console.log('Notification:', data);
  }

  sendNotification(message: string) {
    globalEmitter.dispatch('notification', { message });
  }

  destroy() {
    this.unsubscribers.forEach(unsubscribe => unsubscribe());
    this.unsubscribers = [];
  }
}
