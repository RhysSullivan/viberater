import { User } from '../types';

/**
 * UserService handles core user CRUD operations.
 * It owns the user data store and provides access to other services.
 * 
 * This service has no dependencies on other services.
 */
export class UserService {
  private users: Map<string, User> = new Map();

  /**
   * Validates email format.
   */
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Creates a new user (without sending notifications).
   */
  createUser(email: string, passwordHash: string, name: string): User {
    const id = crypto.randomUUID();
    const user: User = {
      id,
      email: email.toLowerCase().trim(),
      passwordHash,
      name: name.trim(),
      role: 'user',
      emailVerified: false,
      createdAt: new Date(),
    };

    this.users.set(id, user);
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
   * Deletes a user.
   */
  deleteUser(id: string): boolean {
    return this.users.delete(id);
  }

  /**
   * Lists all users.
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

  /**
   * Directly sets a user in the store (used for avatar removal).
   */
  setUser(id: string, user: User): void {
    this.users.set(id, user);
  }
}
