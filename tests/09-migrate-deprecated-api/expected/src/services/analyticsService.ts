import { globalEmitter } from '../lib/eventEmitter';

export class AnalyticsService {
  private eventCount = 0;
  private unsubscribers: Array<() => void> = [];

  init() {
    this.unsubscribers.push(
      globalEmitter.subscribe('analytics:track', this.track.bind(this)),
      globalEmitter.subscribe('analytics:page', this.trackPage.bind(this)),
      globalEmitter.subscribeOnce('analytics:init', () => console.log('Analytics initialized'))
    );
  }

  track(event: unknown) {
    this.eventCount++;
    console.log('Track:', event);
  }

  trackPage(page: unknown) {
    console.log('Page:', page);
  }

  getEventCount() {
    return this.eventCount;
  }

  destroy() {
    this.unsubscribers.forEach(unsubscribe => unsubscribe());
    this.unsubscribers = [];
  }
}
