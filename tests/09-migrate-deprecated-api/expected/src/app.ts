import { globalEmitter } from './lib/eventEmitter';
import { NotificationService } from './services/notificationService';
import { AnalyticsService } from './services/analyticsService';
import { LoggingService } from './services/loggingService';

export class App {
  private notificationService = new NotificationService();
  private analyticsService = new AnalyticsService();
  private loggingService = new LoggingService();
  private isReady = false;
  private unsubscribers: Array<() => void> = [];

  init() {
    this.notificationService.init();
    this.analyticsService.init();
    this.loggingService.init();

    this.unsubscribers.push(
      globalEmitter.subscribeOnce('app:ready', () => {
        this.isReady = true;
        console.log('App is ready');
      }),
      globalEmitter.subscribe('app:error', (error: unknown) => {
        console.error('App error:', error);
      })
    );

    globalEmitter.dispatch('app:ready', { timestamp: Date.now() });
  }

  sendEvent(eventName: string, data: unknown) {
    globalEmitter.dispatch(eventName, data);
  }

  getIsReady() {
    return this.isReady;
  }

  destroy() {
    this.notificationService.destroy();
    this.loggingService.destroy();
    this.analyticsService.destroy();
    this.unsubscribers.forEach(unsubscribe => unsubscribe());
    this.unsubscribers = [];
  }
}
