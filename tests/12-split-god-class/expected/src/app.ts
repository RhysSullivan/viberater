import { UserManager } from './userManager';

/**
 * Example application that uses the UserManager.
 * This demonstrates typical usage patterns.
 * 
 * Note: This file is identical to the original - the facade pattern
 * ensures backwards compatibility.
 */
export class App {
  private userManager: UserManager;

  constructor() {
    this.userManager = new UserManager();
  }

  /**
   * Registers a new user and logs them in.
   */
  async registerUser(
    email: string,
    password: string,
    name: string
  ): Promise<{ userId: string; sessionId: string } | null> {
    try {
      const user = this.userManager.createUser(email, password, name);
      const session = this.userManager.login(email, password);

      if (!session) {
        return null;
      }

      return {
        userId: user.id,
        sessionId: session.id,
      };
    } catch (error) {
      console.error('Registration failed:', error);
      return null;
    }
  }

  /**
   * Logs in an existing user.
   */
  async loginUser(
    email: string,
    password: string
  ): Promise<{ userId: string; sessionId: string; token: string } | null> {
    const session = this.userManager.login(email, password);

    if (!session) {
      return null;
    }

    return {
      userId: session.userId,
      sessionId: session.id,
      token: session.token,
    };
  }

  /**
   * Gets the current user from a session.
   */
  getCurrentUser(sessionId: string) {
    return this.userManager.validateSession(sessionId);
  }

  /**
   * Updates the current user's profile.
   */
  updateUserProfile(
    sessionId: string,
    profile: { name?: string; bio?: string }
  ) {
    const user = this.userManager.validateSession(sessionId);
    if (!user) {
      return null;
    }

    return this.userManager.updateProfile(user.id, profile);
  }

  /**
   * Changes the current user's password.
   */
  changeUserPassword(
    sessionId: string,
    oldPassword: string,
    newPassword: string
  ): boolean {
    const user = this.userManager.validateSession(sessionId);
    if (!user) {
      return false;
    }

    return this.userManager.changePassword(user.id, oldPassword, newPassword);
  }

  /**
   * Logs out the current user.
   */
  logout(sessionId: string): boolean {
    return this.userManager.logout(sessionId);
  }

  /**
   * Gets notifications for the current user.
   */
  getNotifications(sessionId: string) {
    const user = this.userManager.validateSession(sessionId);
    if (!user) {
      return [];
    }

    return this.userManager.getNotifications(user.id);
  }

  /**
   * Admin: Gets all users.
   */
  getAllUsers(adminSessionId: string) {
    const admin = this.userManager.validateSession(adminSessionId);
    if (!admin || admin.role !== 'admin') {
      return null;
    }

    return this.userManager.getAllUsers();
  }

  /**
   * Admin: Gets user statistics.
   */
  getStats(adminSessionId: string) {
    const admin = this.userManager.validateSession(adminSessionId);
    if (!admin || admin.role !== 'admin') {
      return null;
    }

    return this.userManager.getUserStats();
  }

  /**
   * Admin: Sets a user's role.
   */
  setUserRole(
    adminSessionId: string,
    targetUserId: string,
    role: 'admin' | 'user'
  ): boolean {
    const admin = this.userManager.validateSession(adminSessionId);
    if (!admin) {
      return false;
    }

    return this.userManager.setUserRole(admin.id, targetUserId, role);
  }

  /**
   * Verifies a user's email (normally done via token).
   */
  verifyEmail(userId: string): boolean {
    return this.userManager.verifyEmail(userId);
  }

  /**
   * Gets the underlying UserManager (for testing).
   */
  getUserManager(): UserManager {
    return this.userManager;
  }
}

// Example usage - exported for potential testing
export async function exampleUsage() {
  const app = new App();

  // Register a new user
  const result = await app.registerUser(
    'john@example.com',
    'SecurePass123',
    'John Doe'
  );

  if (result) {
    console.log('User registered:', result.userId);

    // Get current user
    const user = app.getCurrentUser(result.sessionId);
    console.log('Current user:', user?.name);

    // Update profile
    app.updateUserProfile(result.sessionId, {
      bio: 'Hello, I am John!',
    });

    // Get notifications
    const notifications = app.getNotifications(result.sessionId);
    console.log('Notifications:', notifications.length);

    // Logout
    app.logout(result.sessionId);
    console.log('Logged out');
  }

  return app;
}
