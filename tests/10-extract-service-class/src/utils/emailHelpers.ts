import { config } from '../config';

export function sendEmail(to: string, subject: string, body: string): Promise<boolean> {
  console.log(`Sending to ${to} via ${config.smtp.host}: ${subject} - ${body}`);
  return Promise.resolve(true);
}

export function sendBulkEmail(recipients: string[], subject: string, body: string): Promise<number> {
  recipients.forEach(r => sendEmail(r, subject, body));
  return Promise.resolve(recipients.length);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function formatEmailAddress(name: string, email: string): string {
  return `${name} <${email}>`;
}
