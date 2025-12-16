import { globalEmitter } from '../lib/eventEmitter';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
}

export class LoggingService {
  private logs: LogEntry[] = [];
  private unsubscribers: Array<() => void> = [];

  init() {
    this.unsubscribers.push(
      globalEmitter.subscribe('log:debug', (data: unknown) => this.log('debug', data)),
      globalEmitter.subscribe('log:info', (data: unknown) => this.log('info', data)),
      globalEmitter.subscribe('log:warn', (data: unknown) => this.log('warn', data)),
      globalEmitter.subscribe('log:error', (data: unknown) => this.log('error', data)),
      globalEmitter.subscribeOnce('log:flush', () => this.flush())
    );
  }

  log(level: LogLevel, data: unknown) {
    const entry: LogEntry = {
      level,
      message: String(data),
      timestamp: new Date(),
    };
    this.logs.push(entry);
    console.log(`[${level.toUpperCase()}] ${entry.message}`);
  }

  flush() {
    console.log('Flushing logs:', this.logs.length);
    this.logs = [];
  }

  getLogs() {
    return [...this.logs];
  }

  destroy() {
    this.unsubscribers.forEach(unsubscribe => unsubscribe());
    this.unsubscribers = [];
  }
}
