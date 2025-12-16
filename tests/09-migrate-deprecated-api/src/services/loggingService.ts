import { globalEmitter } from '../lib/eventEmitter';

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: Date;
}

export class LoggingService {
  private logs: LogEntry[] = [];
  private handlers: Array<(data: unknown) => void> = [];

  init() {
    const debugHandler = (data: unknown) => this.log('debug', data);
    const infoHandler = (data: unknown) => this.log('info', data);
    const warnHandler = (data: unknown) => this.log('warn', data);
    const errorHandler = (data: unknown) => this.log('error', data);

    this.handlers.push(debugHandler, infoHandler, warnHandler, errorHandler);

    globalEmitter.on('log:debug', debugHandler);
    globalEmitter.on('log:info', infoHandler);
    globalEmitter.on('log:warn', warnHandler);
    globalEmitter.on('log:error', errorHandler);

    globalEmitter.once('log:flush', () => this.flush());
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
    globalEmitter.off('log:debug', this.handlers[0]!);
    globalEmitter.off('log:info', this.handlers[1]!);
    globalEmitter.off('log:warn', this.handlers[2]!);
    globalEmitter.off('log:error', this.handlers[3]!);
    this.handlers = [];
  }
}
