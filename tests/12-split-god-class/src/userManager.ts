import { User, Session, Notification, ProfileUpdate, UserStats } from './types';

/**
 * UserManager - A "god class" that handles everything user-related.
 * 
 * This class has grown organically and now handles:
 * - User CRUD operations
 * - Authentication and session management
 * - Password hashing and verification
 * - Profile management
 * - Avatar uploads
 * - Email verification
 * - Notifications (email, push, SMS)
 * - Admin operations
 * - User statistics
 * 
 * It violates the Single Responsibility Principle and should be refactored.
 */
export class UserManager {
  private users: Map<string, User> = new Map();
  private sessions: Map<string, Session> = new Map();
  private notifications: Notification[] = [];
  private emailQueue: Array<{ to: string; subject: string; body: string }> = [];
  private pushQueue: Array<{ userId: string; title: string; body: string }> = [];
  private smsQueue: Array<{ phone: string; message: string }> = [];

  // ========================================
  // USER CRUD OPERATIONS
  // ========================================

  /**
   * Creates a new user with the given email, password, and name.
   * Automatically sends a welcome email.
   */
  createUser(email: string, password: string, name: string): User {
    // Validate email format
    if (!this.isValidEmail(email)) {
      throw new Error('Invalid email format');
    }

    // Check if email already exists
    if (this.getUserByEmail(email)) {
      throw new Error('Email already registered');
    }

    // Validate password strength
    if (!this.isPasswordStrong(password)) {
      throw new Error('Password does not meet strength requirements');
    }

    const id = crypto.randomUUID();
    const user: User = {
      id,
      email: email.toLowerCase().trim(),
      passwordHash: this.hashPassword(password),
      name: name.trim(),
      role: 'user',
      emailVerified: false,
      createdAt: new Date(),
    };

    this.users.set(id, user);
    this.sendWelcomeEmail(user);
    this.sendVerificationEmail(user);

    return user;
  }

  /**
   * Retrieves a user by their ID.
   */
  getUser(id: string): User | undefined {
    return this.users.get(id);
  }

  /**
   * Retrieves a user by their email address.
   */
  getUserByEmail(email: string): User | undefined {
    const normalizedEmail = email.toLowerCase().trim();
    return Array.from(this.users.values()).find(
      (u) => u.email === normalizedEmail
    );
  }

  /**
   * Updates a user with the given partial updates.
   */
  updateUser(id: string, updates: Partial<User>): User | undefined {
    const user = this.users.get(id);
    if (!user) {
      return undefined;
    }

    // Prevent updating certain fields directly
    const safeUpdates = { ...updates };
    delete safeUpdates.id;
    delete safeUpdates.createdAt;

    const updated = { ...user, ...safeUpdates };
    this.users.set(id, updated);

    return updated;
  }

  /**
   * Deletes a user and all their sessions.
   */
  deleteUser(id: string): boolean {
    const user = this.getUser(id);
    if (!user) {
      return false;
    }

    // Invalidate all sessions first
    this.invalidateAllSessions(id);

    // Clear user's notifications
    this.notifications = this.notifications.filter((n) => n.userId !== id);

    // Delete the user
    return this.users.delete(id);
  }

  /**
   * Lists all users (admin only in real implementation).
   */
  getAllUsers(): User[] {
    return Array.from(this.users.values());
  }

  /**
   * Searches users by name or email.
   */
  searchUsers(query: string): User[] {
    const lowerQuery = query.toLowerCase();
    return Array.from(this.users.values()).filter(
      (user) =>
        user.name.toLowerCase().includes(lowerQuery) ||
        user.email.toLowerCase().includes(lowerQuery)
    );
  }

  // ========================================
  // AUTHENTICATION & SESSION MANAGEMENT
  // ========================================

  /**
   * Hashes a password using a simple algorithm (use bcrypt in production).
   */
  private hashPassword(password: string): string {
    // In production, use bcrypt or argon2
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
  private verifyPassword(password: string, hash: string): boolean {
    return this.hashPassword(password) === hash;
  }

  /**
   * Validates email format.
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Checks if password meets strength requirements.
   */
  private isPasswordStrong(password: string): boolean {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password)
    );
  }

  /**
   * Logs in a user with email and password, returns a session.
   */
  login(email: string, password: string): Session | null {
    const user = this.getUserByEmail(email);
    if (!user) {
      return null;
    }

    if (!this.verifyPassword(password, user.passwordHash)) {
      this.sendSecurityAlert(user, 'Failed login attempt detected');
      return null;
    }

    const session = this.createSession(user.id);
    this.updateUser(user.id, { lastLoginAt: new Date() });
    this.sendLoginNotification(user);

    return session;
  }

  /**
   * Logs out a user by destroying their session.
   */
  logout(sessionId: string): boolean {
    const session = this.sessions.get(sessionId);
    if (session) {
      const user = this.getUser(session.userId);
      if (user) {
        this.sendNotification(user.id, 'push', 'You have been logged out');
      }
    }
    return this.sessions.delete(sessionId);
  }

  /**
   * Creates a new session for a user.
   */
  private createSession(userId: string): Session {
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
   * Generates a secure random token.
   */
  private generateSecureToken(): string {
    return crypto.randomUUID() + '-' + crypto.randomUUID();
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

    return this.getUser(session.userId) ?? null;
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
    const user = this.getUser(userId);
    if (!user) {
      return false;
    }

    if (!this.verifyPassword(oldPassword, user.passwordHash)) {
      this.sendSecurityAlert(user, 'Failed password change attempt');
      return false;
    }

    if (!this.isPasswordStrong(newPassword)) {
      throw new Error('New password does not meet strength requirements');
    }

    this.updateUser(userId, { passwordHash: this.hashPassword(newPassword) });
    this.invalidateAllSessions(userId);
    this.sendPasswordChangedNotification(user);

    return true;
  }

  /**
   * Initiates a password reset flow.
   */
  requestPasswordReset(email: string): string | null {
    const user = this.getUserByEmail(email);
    if (!user) {
      return null; // Don't reveal if email exists
    }

    const resetToken = this.generateSecureToken();
    // In a real implementation, store the token with expiration
    this.sendPasswordResetEmail(user, resetToken);

    return resetToken;
  }

  // ========================================
  // PROFILE MANAGEMENT
  // ========================================

  /**
   * Updates a user's profile.
   */
  updateProfile(userId: string, profile: ProfileUpdate): User | undefined {
    const user = this.getUser(userId);
    if (!user) {
      return undefined;
    }

    const updates: Partial<User> = {};

    if (profile.name !== undefined) {
      updates.name = profile.name.trim();
    }

    if (profile.avatar !== undefined) {
      updates.avatar = profile.avatar;
    }

    if (profile.bio !== undefined) {
      if (profile.bio.length > 500) {
        throw new Error('Bio must be 500 characters or less');
      }
      updates.bio = profile.bio.trim();
    }

    const updated = this.updateUser(userId, updates);
    if (updated) {
      this.sendNotification(userId, 'push', 'Your profile has been updated');
    }

    return updated;
  }

  /**
   * Uploads an avatar for a user.
   */
  uploadAvatar(userId: string, avatarData: string): string | undefined {
    const user = this.getUser(userId);
    if (!user) {
      return undefined;
    }

    // Validate avatar data (simplified)
    if (!avatarData || avatarData.length === 0) {
      throw new Error('Invalid avatar data');
    }

    // Generate CDN URL (in production, actually upload to CDN)
    const avatarUrl = `https://cdn.example.com/avatars/${userId}/${Date.now()}.png`;

    const updated = this.updateUser(userId, { avatar: avatarUrl });
    if (updated) {
      this.sendNotification(userId, 'push', 'Your avatar has been updated');
    }

    return updated?.avatar;
  }

  /**
   * Removes a user's avatar.
   */
  removeAvatar(userId: string): boolean {
    const user = this.getUser(userId);
    if (!user) {
      return false;
    }
    // Remove avatar by setting it to empty string, then delete the property
    const updated = { ...user };
    delete updated.avatar;
    this.users.set(userId, updated);
    return true;
  }

  /**
   * Initiates email verification.
   */
  sendVerificationEmail(user: User): void {
    const verificationToken = this.generateSecureToken();
    const verificationLink = `https://example.com/verify?token=${verificationToken}`;

    this.queueEmail(
      user.email,
      'Verify your email address',
      `Click here to verify your email: ${verificationLink}`
    );
  }

  /**
   * Verifies a user's email.
   */
  verifyEmail(userId: string): boolean {
    const user = this.getUser(userId);
    if (!user) {
      return false;
    }

    if (user.emailVerified) {
      return true; // Already verified
    }

    const updated = this.updateUser(userId, { emailVerified: true });
    if (updated) {
      this.sendEmailVerifiedNotification(user);
      return true;
    }

    return false;
  }

  /**
   * Changes a user's email address.
   */
  changeEmail(userId: string, newEmail: string, password: string): boolean {
    const user = this.getUser(userId);
    if (!user) {
      return false;
    }

    if (!this.verifyPassword(password, user.passwordHash)) {
      return false;
    }

    if (!this.isValidEmail(newEmail)) {
      throw new Error('Invalid email format');
    }

    if (this.getUserByEmail(newEmail)) {
      throw new Error('Email already in use');
    }

    const updated = this.updateUser(userId, {
      email: newEmail.toLowerCase().trim(),
      emailVerified: false,
    });

    if (updated) {
      this.sendVerificationEmail(updated);
      this.sendNotification(userId, 'email', 'Your email has been changed');
      return true;
    }

    return false;
  }

  // ========================================
  // NOTIFICATIONS
  // ========================================

  /**
   * Sends a notification to a user.
   */
  private sendNotification(
    userId: string,
    type: 'email' | 'push' | 'sms',
    message: string
  ): void {
    const notification: Notification = {
      id: crypto.randomUUID(),
      userId,
      type,
      message,
      sentAt: new Date(),
    };

    this.notifications.push(notification);

    // Queue the actual notification
    const user = this.getUser(userId);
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
  private queueEmail(to: string, subject: string, body: string): void {
    this.emailQueue.push({ to, subject, body });
  }

  /**
   * Queues a push notification.
   */
  private queuePush(userId: string, title: string, body: string): void {
    this.pushQueue.push({ userId, title, body });
  }

  /**
   * Queues an SMS.
   */
  private queueSms(phone: string, message: string): void {
    this.smsQueue.push({ phone, message });
  }

  /**
   * Sends a welcome email to a new user.
   */
  private sendWelcomeEmail(user: User): void {
    this.queueEmail(
      user.email,
      `Welcome to our platform, ${user.name}!`,
      `Hello ${user.name},\n\nWelcome to our platform! We're excited to have you.`
    );
    this.sendNotification(user.id, 'push', `Welcome ${user.name}!`);
  }

  /**
   * Sends a password changed notification.
   */
  private sendPasswordChangedNotification(user: User): void {
    this.sendNotification(user.id, 'email', 'Your password was changed');
    this.sendNotification(
      user.id,
      'push',
      'Your password was changed. If this wasn\'t you, contact support.'
    );
  }

  /**
   * Sends an email verified notification.
   */
  private sendEmailVerifiedNotification(user: User): void {
    this.sendNotification(
      user.id,
      'email',
      'Your email has been verified. You now have full access.'
    );
  }

  /**
   * Sends a login notification.
   */
  private sendLoginNotification(user: User): void {
    this.sendNotification(
      user.id,
      'push',
      `New login detected at ${new Date().toISOString()}`
    );
  }

  /**
   * Sends a security alert.
   */
  private sendSecurityAlert(user: User, message: string): void {
    this.sendNotification(user.id, 'email', `Security Alert: ${message}`);
    this.sendNotification(user.id, 'push', `Security Alert: ${message}`);
    this.sendNotification(user.id, 'sms', `Security Alert: ${message}`);
  }

  /**
   * Sends a password reset email.
   */
  private sendPasswordResetEmail(user: User, token: string): void {
    const resetLink = `https://example.com/reset-password?token=${token}`;
    this.queueEmail(
      user.email,
      'Password Reset Request',
      `Click here to reset your password: ${resetLink}\n\nThis link expires in 1 hour.`
    );
  }

  /**
   * Gets all notifications for a user.
   */
  getNotifications(userId: string): Notification[] {
    return this.notifications.filter((n) => n.userId === userId);
  }

  /**
   * Gets unread notification count.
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

  // ========================================
  // ADMIN OPERATIONS
  // ========================================

  /**
   * Sets a user's role (admin only).
   */
  setUserRole(
    adminId: string,
    targetUserId: string,
    role: 'admin' | 'user'
  ): boolean {
    const admin = this.getUser(adminId);
    if (!admin || admin.role !== 'admin') {
      return false;
    }

    const target = this.getUser(targetUserId);
    if (!target) {
      return false;
    }

    // Prevent demoting the last admin
    if (target.role === 'admin' && role === 'user') {
      const adminCount = this.getAllUsers().filter(
        (u) => u.role === 'admin'
      ).length;
      if (adminCount <= 1) {
        throw new Error('Cannot demote the last admin');
      }
    }

    const updated = this.updateUser(targetUserId, { role });
    if (updated) {
      this.sendNotification(
        targetUserId,
        'email',
        `Your role has been changed to ${role}`
      );
    }

    return updated !== undefined;
  }

  /**
   * Bans a user (admin only).
   */
  banUser(adminId: string, targetUserId: string): boolean {
    const admin = this.getUser(adminId);
    if (!admin || admin.role !== 'admin') {
      return false;
    }

    const target = this.getUser(targetUserId);
    if (!target) {
      return false;
    }

    // Cannot ban another admin
    if (target.role === 'admin') {
      return false;
    }

    this.invalidateAllSessions(targetUserId);
    this.sendNotification(
      targetUserId,
      'email',
      'Your account has been suspended'
    );

    return this.deleteUser(targetUserId);
  }

  /**
   * Gets user statistics.
   */
  getUserStats(): UserStats {
    const users = this.getAllUsers();
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    return {
      totalUsers: users.length,
      activeUsers: users.filter(
        (u) => u.lastLoginAt && u.lastLoginAt > oneHourAgo
      ).length,
      verifiedUsers: users.filter((u) => u.emailVerified).length,
      adminCount: users.filter((u) => u.role === 'admin').length,
    };
  }

  /**
   * Gets all sessions (admin only).
   */
  getAllSessions(adminId: string): Session[] {
    const admin = this.getUser(adminId);
    if (!admin || admin.role !== 'admin') {
      return [];
    }

    return Array.from(this.sessions.values());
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
