import { User, Session, Notification, ProfileUpdate, UserStats } from './types';
import { UserService } from './services/userService';
import { AuthService } from './services/authService';
import { ProfileService } from './services/profileService';
import { NotificationService } from './services/notificationService';

/**
 * UserManager - Facade that coordinates all user-related services.
 * 
 * This class maintains backwards compatibility with the original API
 * while delegating to focused, single-responsibility services.
 */
export class UserManager {
  private userService: UserService;
  private authService: AuthService;
  private profileService: ProfileService;
  private notificationService: NotificationService;

  constructor() {
    // Create services with proper dependency injection
    this.notificationService = new NotificationService();
    this.userService = new UserService();
    this.authService = new AuthService(this.userService, this.notificationService);
    this.profileService = new ProfileService(
      this.userService,
      this.authService,
      this.notificationService
    );
  }

  // ========================================
  // USER CRUD OPERATIONS (delegated to UserService)
  // ========================================

  createUser(email: string, password: string, name: string): User {
    // Validate email format
    if (!this.userService.isValidEmail(email)) {
      throw new Error('Invalid email format');
    }

    // Check if email already exists
    if (this.userService.getUserByEmail(email)) {
      throw new Error('Email already registered');
    }

    // Validate password strength
    if (!this.authService.isPasswordStrong(password)) {
      throw new Error('Password does not meet strength requirements');
    }

    const passwordHash = this.authService.hashPassword(password);
    const user = this.userService.createUser(email, passwordHash, name);

    // Send notifications
    this.notificationService.sendWelcomeEmail(user);
    this.notificationService.sendVerificationEmail(user);

    return user;
  }

  getUser(id: string): User | undefined {
    return this.userService.getUser(id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.userService.getUserByEmail(email);
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    return this.userService.updateUser(id, updates);
  }

  deleteUser(id: string): boolean {
    const user = this.userService.getUser(id);
    if (!user) {
      return false;
    }

    // Invalidate all sessions first
    this.authService.invalidateAllSessions(id);

    // Clear user's notifications
    this.notificationService.clearUserNotifications(id);

    // Delete the user
    return this.userService.deleteUser(id);
  }

  getAllUsers(): User[] {
    return this.userService.getAllUsers();
  }

  searchUsers(query: string): User[] {
    return this.userService.searchUsers(query);
  }

  // ========================================
  // AUTHENTICATION (delegated to AuthService)
  // ========================================

  login(email: string, password: string): Session | null {
    return this.authService.login(email, password);
  }

  logout(sessionId: string): boolean {
    return this.authService.logout(sessionId);
  }

  validateSession(sessionId: string): User | null {
    return this.authService.validateSession(sessionId);
  }

  getSession(sessionId: string): Session | undefined {
    return this.authService.getSession(sessionId);
  }

  invalidateAllSessions(userId: string): number {
    return this.authService.invalidateAllSessions(userId);
  }

  extendSession(sessionId: string, hours: number = 24): boolean {
    return this.authService.extendSession(sessionId, hours);
  }

  changePassword(
    userId: string,
    oldPassword: string,
    newPassword: string
  ): boolean {
    return this.authService.changePassword(userId, oldPassword, newPassword);
  }

  requestPasswordReset(email: string): string | null {
    return this.authService.requestPasswordReset(email);
  }

  // ========================================
  // PROFILE MANAGEMENT (delegated to ProfileService)
  // ========================================

  updateProfile(userId: string, profile: ProfileUpdate): User | undefined {
    return this.profileService.updateProfile(userId, profile);
  }

  uploadAvatar(userId: string, avatarData: string): string | undefined {
    return this.profileService.uploadAvatar(userId, avatarData);
  }

  removeAvatar(userId: string): boolean {
    return this.profileService.removeAvatar(userId);
  }

  verifyEmail(userId: string): boolean {
    return this.profileService.verifyEmail(userId);
  }

  changeEmail(userId: string, newEmail: string, password: string): boolean {
    return this.profileService.changeEmail(userId, newEmail, password);
  }

  // ========================================
  // NOTIFICATIONS (delegated to NotificationService)
  // ========================================

  getNotifications(userId: string): Notification[] {
    return this.notificationService.getNotifications(userId);
  }

  getNotificationCount(userId: string): number {
    return this.notificationService.getNotificationCount(userId);
  }

  clearNotifications(userId: string): void {
    this.notificationService.clearNotifications(userId);
  }

  processNotificationQueues(): { emails: number; pushes: number; sms: number } {
    return this.notificationService.processNotificationQueues();
  }

  // ========================================
  // ADMIN OPERATIONS
  // ========================================

  setUserRole(
    adminId: string,
    targetUserId: string,
    role: 'admin' | 'user'
  ): boolean {
    const admin = this.userService.getUser(adminId);
    if (!admin || admin.role !== 'admin') {
      return false;
    }

    const target = this.userService.getUser(targetUserId);
    if (!target) {
      return false;
    }

    // Prevent demoting the last admin
    if (target.role === 'admin' && role === 'user') {
      const adminCount = this.userService
        .getAllUsers()
        .filter((u) => u.role === 'admin').length;
      if (adminCount <= 1) {
        throw new Error('Cannot demote the last admin');
      }
    }

    const updated = this.userService.updateUser(targetUserId, { role });
    if (updated) {
      this.notificationService.sendRoleChangeNotification(updated, role);
    }

    return updated !== undefined;
  }

  banUser(adminId: string, targetUserId: string): boolean {
    const admin = this.userService.getUser(adminId);
    if (!admin || admin.role !== 'admin') {
      return false;
    }

    const target = this.userService.getUser(targetUserId);
    if (!target) {
      return false;
    }

    // Cannot ban another admin
    if (target.role === 'admin') {
      return false;
    }

    this.authService.invalidateAllSessions(targetUserId);
    this.notificationService.sendAccountSuspendedNotification(target);

    return this.deleteUser(targetUserId);
  }

  getUserStats(): UserStats {
    const users = this.userService.getAllUsers();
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

  getAllSessions(adminId: string): Session[] {
    const admin = this.userService.getUser(adminId);
    if (!admin || admin.role !== 'admin') {
      return [];
    }

    return this.authService.getAllSessions();
  }
}
