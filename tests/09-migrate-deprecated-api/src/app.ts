import { globalEmitter } from './lib/eventEmitter';
import { NotificationService } from './services/notificationService';
import { AnalyticsService } from './services/analyticsService';
import { LoggingService } from './services/loggingService';

export class App {
  private notificationService = new NotificationService();
  private analyticsService = new AnalyticsService();
  private loggingService = new LoggingService();
  private isReady = false;

  init() {
    this.notificationService.init();
    this.analyticsService.init();
    this.loggingService.init();

    globalEmitter.once('app:ready', () => {
      this.isReady = true;
      console.log('App is ready');
    });

    globalEmitter.on('app:error', (error: unknown) => {
      console.error('App error:', error);
    });

    globalEmitter.emit('app:ready', { timestamp: Date.now() });
  }

  sendEvent(eventName: string, data: unknown) {
    globalEmitter.emit(eventName, data);
  }

  getIsReady() {
    return this.isReady;
  }

  destroy() {
    this.notificationService.destroy();
    this.loggingService.destroy();
  }
}
