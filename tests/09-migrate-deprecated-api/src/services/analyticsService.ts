import { globalEmitter } from '../lib/eventEmitter';

export class AnalyticsService {
  private eventCount = 0;

  init() {
    globalEmitter.on('analytics:track', this.track.bind(this));
    globalEmitter.on('analytics:page', this.trackPage.bind(this));
    globalEmitter.once('analytics:init', () => console.log('Analytics initialized'));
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
}
