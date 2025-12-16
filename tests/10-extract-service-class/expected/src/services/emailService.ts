import { renderTemplate } from '../utils/templateHelpers';

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
}

export class EmailService {
  constructor(private readonly config: SmtpConfig) {}

  send(to: string, subject: string, body: string): Promise<boolean> {
    console.log(`Sending to ${to} via ${this.config.host}: ${subject} - ${body}`);
    return Promise.resolve(true);
  }

  sendBulk(recipients: string[], subject: string, body: string): Promise<number> {
    recipients.forEach(r => this.send(r, subject, body));
    return Promise.resolve(recipients.length);
  }

  sendTemplate(
    to: string,
    subject: string,
    template: string,
    data: Record<string, string>
  ): Promise<boolean> {
    const body = renderTemplate(template, data);
    return this.send(to, subject, body);
  }

  validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  formatAddress(name: string, email: string): string {
    return `${name} <${email}>`;
  }
}
