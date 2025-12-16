import { Notification, User } from '../types';

/**
 * NotificationService handles all notification-related functionality.
 * It manages email, push, and SMS notifications with queuing.
 * 
 * This service has no dependencies on other services.
 */
export class NotificationService {
  private notifications: Notification[] = [];
  private emailQueue: Array<{ to: string; subject: string; body: string }> = [];
  private pushQueue: Array<{ userId: string; title: string; body: string }> = [];
  private smsQueue: Array<{ phone: string; message: string }> = [];

  /**
   * Sends a notification to a user and queues the actual delivery.
   */
  sendNotification(
    userId: string,
    type: 'email' | 'push' | 'sms',
    message: string,
    user?: User
  ): void {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId,
      type,
      message,
      sentAt: new Date(),
    };

    this.notifications.push(notification);

    // Queue the actual notification if user is provided
    if (user) {
      switch (type) {
        case 'email':
          this.queueEmail(user.email, 'Notification', message);
          break;
        case 'push':
          this.queuePush(userId, 'Notification', message);
          break;
        case 'sms':
          // In production, get phone from user profile
          this.queueSms('+1234567890', message);
          break;
      }
    }
  }

  /**
   * Queues an email for sending.
   */
  queueEmail(to: string, subject: string, body: string): void {
    this.emailQueue.push({ to, subject, body });
  }

  /**
   * Queues a push notification.
   */
  queuePush(userId: string, title: string, body: string): void {
    this.pushQueue.push({ userId, title, body });
  }

  /**
   * Queues an SMS.
   */
  queueSms(phone: string, message: string): void {
    this.smsQueue.push({ phone, message });
  }

  /**
   * Sends a welcome email to a new user.
   */
  sendWelcomeEmail(user: User): void {
    this.queueEmail(
      user.email,
      `Welcome to our platform, ${user.name}!`,
      `Hello ${user.name},\n\nWelcome to our platform! We're excited to have you.`
    );
    this.sendNotification(user.id, 'push', `Welcome ${user.name}!`, user);
  }

  /**
   * Sends a verification email.
   */
  sendVerificationEmail(user: User): void {
    const verificationToken = crypto.randomUUID();
    const verificationLink = `https://example.com/verify?token=${verificationToken}`;

    this.queueEmail(
      user.email,
      'Verify your email address',
      `Click here to verify your email: ${verificationLink}`
    );
  }

  /**
   * Sends a password changed notification.
   */
  sendPasswordChangedNotification(user: User): void {
    this.sendNotification(user.id, 'email', 'Your password was changed', user);
    this.sendNotification(
      user.id,
      'push',
      'Your password was changed. If this wasn\'t you, contact support.',
      user
    );
  }

  /**
   * Sends an email verified notification.
   */
  sendEmailVerifiedNotification(user: User): void {
    this.sendNotification(
      user.id,
      'email',
      'Your email has been verified. You now have full access.',
      user
    );
  }

  /**
   * Sends a login notification.
   */
  sendLoginNotification(user: User): void {
    this.sendNotification(
      user.id,
      'push',
      `New login detected at ${new Date().toISOString()}`,
      user
    );
  }

  /**
   * Sends a security alert via all channels.
   */
  sendSecurityAlert(user: User, message: string): void {
    this.sendNotification(user.id, 'email', `Security Alert: ${message}`, user);
    this.sendNotification(user.id, 'push', `Security Alert: ${message}`, user);
    this.sendNotification(user.id, 'sms', `Security Alert: ${message}`, user);
  }

  /**
   * Sends a password reset email.
   */
  sendPasswordResetEmail(user: User, token: string): void {
    const resetLink = `https://example.com/reset-password?token=${token}`;
    this.queueEmail(
      user.email,
      'Password Reset Request',
      `Click here to reset your password: ${resetLink}\n\nThis link expires in 1 hour.`
    );
  }

  /**
   * Sends a role change notification.
   */
  sendRoleChangeNotification(user: User, newRole: string): void {
    this.sendNotification(
      user.id,
      'email',
      `Your role has been changed to ${newRole}`,
      user
    );
  }

  /**
   * Sends an account suspended notification.
   */
  sendAccountSuspendedNotification(user: User): void {
    this.sendNotification(
      user.id,
      'email',
      'Your account has been suspended',
      user
    );
  }

  /**
   * Gets all notifications for a user.
   */
  getNotifications(userId: string): Notification[] {
    return this.notifications.filter((n) => n.userId === userId);
  }

  /**
   * Gets notification count for a user.
   */
  getNotificationCount(userId: string): number {
    return this.notifications.filter((n) => n.userId === userId).length;
  }

  /**
   * Clears all notifications for a user.
   */
  clearNotifications(userId: string): void {
    this.notifications = this.notifications.filter((n) => n.userId !== userId);
  }

  /**
   * Clears notifications for a deleted user.
   */
  clearUserNotifications(userId: string): void {
    this.notifications = this.notifications.filter((n) => n.userId !== userId);
  }

  /**
   * Processes pending notification queues.
   */
  processNotificationQueues(): {
    emails: number;
    pushes: number;
    sms: number;
  } {
    const result = {
      emails: this.emailQueue.length,
      pushes: this.pushQueue.length,
      sms: this.smsQueue.length,
    };

    // In production, actually send these
    this.emailQueue = [];
    this.pushQueue = [];
    this.smsQueue = [];

    return result;
  }
}
