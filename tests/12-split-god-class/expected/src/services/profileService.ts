import { ProfileUpdate, User } from '../types';
import { UserService } from './userService';
import { AuthService } from './authService';
import { NotificationService } from './notificationService';

/**
 * ProfileService handles user profile management.
 * 
 * Dependencies:
 * - UserService: for user lookups and updates
 * - AuthService: for password verification
 * - NotificationService: for profile update notifications
 */
export class ProfileService {
  constructor(
    private userService: UserService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  /**
   * Updates a user's profile.
   */
  updateProfile(userId: string, profile: ProfileUpdate): User | undefined {
    const user = this.userService.getUser(userId);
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

    const updated = this.userService.updateUser(userId, updates);
    if (updated) {
      this.notificationService.sendNotification(
        userId,
        'push',
        'Your profile has been updated',
        updated
      );
    }

    return updated;
  }

  /**
   * Uploads an avatar for a user.
   */
  uploadAvatar(userId: string, avatarData: string): string | undefined {
    const user = this.userService.getUser(userId);
    if (!user) {
      return undefined;
    }

    // Validate avatar data (simplified)
    if (!avatarData || avatarData.length === 0) {
      throw new Error('Invalid avatar data');
    }

    // Generate CDN URL (in production, actually upload to CDN)
    const avatarUrl = `https://cdn.example.com/avatars/${userId}/${Date.now()}.png`;

    const updated = this.userService.updateUser(userId, { avatar: avatarUrl });
    if (updated) {
      this.notificationService.sendNotification(
        userId,
        'push',
        'Your avatar has been updated',
        updated
      );
    }

    return updated?.avatar;
  }

  /**
   * Removes a user's avatar.
   */
  removeAvatar(userId: string): boolean {
    const user = this.userService.getUser(userId);
    if (!user) {
      return false;
    }

    const updated = { ...user };
    delete updated.avatar;
    this.userService.setUser(userId, updated);
    return true;
  }

  /**
   * Verifies a user's email.
   */
  verifyEmail(userId: string): boolean {
    const user = this.userService.getUser(userId);
    if (!user) {
      return false;
    }

    if (user.emailVerified) {
      return true; // Already verified
    }

    const updated = this.userService.updateUser(userId, { emailVerified: true });
    if (updated) {
      this.notificationService.sendEmailVerifiedNotification(updated);
      return true;
    }

    return false;
  }

  /**
   * Changes a user's email address.
   */
  changeEmail(userId: string, newEmail: string, password: string): boolean {
    const user = this.userService.getUser(userId);
    if (!user) {
      return false;
    }

    if (!this.authService.verifyPassword(password, user.passwordHash)) {
      return false;
    }

    if (!this.userService.isValidEmail(newEmail)) {
      throw new Error('Invalid email format');
    }

    if (this.userService.getUserByEmail(newEmail)) {
      throw new Error('Email already in use');
    }

    const updated = this.userService.updateUser(userId, {
      email: newEmail.toLowerCase().trim(),
      emailVerified: false,
    });

    if (updated) {
      this.notificationService.sendVerificationEmail(updated);
      this.notificationService.sendNotification(
        userId,
        'email',
        'Your email has been changed',
        updated
      );
      return true;
    }

    return false;
  }
}
