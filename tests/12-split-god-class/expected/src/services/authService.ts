import { Session, User } from '../types';
import { UserService } from './userService';
import { NotificationService } from './notificationService';

/**
 * AuthService handles authentication and session management.
 * 
 * Dependencies:
 * - UserService: for user lookups and updates
 * - NotificationService: for login notifications and security alerts
 */
export class AuthService {
  private sessions: Map<string, Session> = new Map();

  constructor(
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  /**
   * Hashes a password using a simple algorithm (use bcrypt in production).
   */
  hashPassword(password: string): string {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return `hashed_${Math.abs(hash).toString(16)}_${password.length}`;
  }

  /**
   * Verifies a password against its hash.
   */
  verifyPassword(password: string, hash: string): boolean {
    return this.hashPassword(password) === hash;
  }

  /**
   * Checks if password meets strength requirements.
   */
  isPasswordStrong(password: string): boolean {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  }

  /**
   * Generates a secure random token.
   */
  private generateSecureToken(): string {
    return crypto.randomUUID() + '-' + crypto.randomUUID();
  }

  /**
   * Creates a new session for a user.
   */
  createSession(userId: string): Session {
    const session: Session = {
      id: crypto.randomUUID(),
      userId,
      token: this.generateSecureToken(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    };
    this.sessions.set(session.id, session);
    return session;
  }

  /**
   * Logs in a user with email and password, returns a session.
   */
  login(email: string, password: string): Session | null {
    const user = this.userService.getUserByEmail(email);
    if (!user) {
      return null;
    }

    if (!this.verifyPassword(password, user.passwordHash)) {
      this.notificationService.sendSecurityAlert(user, 'Failed login attempt detected');
      return null;
    }

    const session = this.createSession(user.id);
    this.userService.updateUser(user.id, { lastLoginAt: new Date() });
    this.notificationService.sendLoginNotification(user);

    return session;
  }

  /**
   * Logs out a user by destroying their session.
   */
  logout(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      const user = this.userService.getUser(session.userId);
      if (user) {
        this.notificationService.sendNotification(
          user.id,
          'push',
          'You have been logged out',
          user
        );
      }
    }
    return this.sessions.delete(sessionId);
  }

  /**
   * Validates a session and returns the associated user.
   */
  validateSession(sessionId: string): User | null {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return null;
    }

    if (new Date() > session.expiresAt) {
      this.sessions.delete(sessionId);
      return null;
    }

    return this.userService.getUser(session.userId) ?? null;
  }

  /**
   * Gets a session by its ID.
   */
  getSession(sessionId: string): Session | undefined {
    return this.sessions.get(sessionId);
  }

  /**
   * Invalidates all sessions for a user.
   */
  invalidateAllSessions(userId: string): number {
    let count = 0;
    for (const [id, session] of this.sessions) {
      if (session.userId === userId) {
        this.sessions.delete(id);
        count++;
      }
    }
    return count;
  }

  /**
   * Extends a session's expiration time.
   */
  extendSession(sessionId: string, hours: number = 24): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return false;
    }

    session.expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
    this.sessions.set(sessionId, session);
    return true;
  }

  /**
   * Changes a user's password.
   */
  changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string
  ): boolean {
    const user = this.userService.getUser(userId);
    if (!user) {
      return false;
    }

    if (!this.verifyPassword(oldPassword, user.passwordHash)) {
      this.notificationService.sendSecurityAlert(user, 'Failed password change attempt');
      return false;
    }

    if (!this.isPasswordStrong(newPassword)) {
      throw new Error('New password does not meet strength requirements');
    }

    this.userService.updateUser(userId, { passwordHash: this.hashPassword(newPassword) });
    this.invalidateAllSessions(userId);
    this.notificationService.sendPasswordChangedNotification(user);

    return true;
  }

  /**
   * Initiates a password reset flow.
   */
  requestPasswordReset(email: string): string | null {
    const user = this.userService.getUserByEmail(email);
    if (!user) {
      return null; // Don't reveal if email exists
    }

    const resetToken = this.generateSecureToken();
    this.notificationService.sendPasswordResetEmail(user, resetToken);

    return resetToken;
  }

  /**
   * Gets all sessions (for admin use).
   */
  getAllSessions(): Session[] {
    return Array.from(this.sessions.values());
  }
}
