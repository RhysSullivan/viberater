import { globalEmitter } from '../lib/eventEmitter';

export class NotificationService {
  private handlers: Array<(data: unknown) => void> = [];

  init() {
    const handler = (data: unknown) => this.showNotification(data);
    this.handlers.push(handler);
    globalEmitter.on('notification', handler);
    globalEmitter.on('alert', handler);
  }

  showNotification(data: unknown) {
    console.log('Notification:', data);
  }

  sendNotification(message: string) {
    globalEmitter.emit('notification', { message });
  }

  destroy() {
    this.handlers.forEach(h => {
      globalEmitter.off('notification', h);
      globalEmitter.off('alert', h);
    });
  }
}
