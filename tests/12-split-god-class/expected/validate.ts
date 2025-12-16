import { UserManager } from './src/userManager';
import type { User } from './src/types';

// Check if services directory exists (will fail import if not properly split)
let hasServices = false;
try {
  // These imports will fail if the services don't exist
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('./src/services/userService');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('./src/services/authService');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('./src/services/profileService');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require('./src/services/notificationService');
  hasServices = true;
} catch {
  // Services don't exist yet - this is expected in the "before" state
  hasServices = false;
}

function testUserCRUD(manager: UserManager): string[] {
  const errors: string[] = [];

  // Test createUser
  let user: User;
  try {
    user = manager.createUser('test@example.com', 'SecurePass123', 'Test User');
    if (!user.id) errors.push('createUser should return user with id');
    if (user.email !== 'test@example.com')
      errors.push('createUser should set email');
    if (user.name !== 'Test User') errors.push('createUser should set name');
    if (user.role !== 'user') errors.push('createUser should default role to user');
    if (user.emailVerified !== false)
      errors.push('createUser should default emailVerified to false');
  } catch (e) {
    errors.push(`createUser threw: ${e}`);
    return errors;
  }

  // Test getUser
  const fetchedUser = manager.getUser(user.id);
  if (!fetchedUser) errors.push('getUser should return the created user');
  if (fetchedUser?.email !== user.email)
    errors.push('getUser should return correct user');

  // Test getUserByEmail
  const byEmail = manager.getUserByEmail('test@example.com');
  if (!byEmail) errors.push('getUserByEmail should find user');
  if (byEmail?.id !== user.id)
    errors.push('getUserByEmail should return correct user');

  // Test updateUser
  const updated = manager.updateUser(user.id, { name: 'Updated Name' });
  if (!updated) errors.push('updateUser should return updated user');
  if (updated?.name !== 'Updated Name')
    errors.push('updateUser should update name');

  // Test getAllUsers
  const allUsers = manager.getAllUsers();
  if (allUsers.length < 1) errors.push('getAllUsers should return users');

  // Test searchUsers
  const searchResults = manager.searchUsers('Updated');
  if (searchResults.length < 1) errors.push('searchUsers should find users');

  // Test deleteUser
  const deleted = manager.deleteUser(user.id);
  if (!deleted) errors.push('deleteUser should return true');
  const afterDelete = manager.getUser(user.id);
  if (afterDelete) errors.push('getUser should return undefined after delete');

  return errors;
}

function testAuthentication(manager: UserManager): string[] {
  const errors: string[] = [];

  // Create a user first
  const user = manager.createUser(
    'auth@example.com',
    'SecurePass123',
    'Auth User'
  );

  // Test login with correct credentials
  const session = manager.login('auth@example.com', 'SecurePass123');
  if (!session) {
    errors.push('login should return session for valid credentials');
    return errors;
  }
  if (!session.id) errors.push('session should have id');
  if (!session.token) errors.push('session should have token');
  if (session.userId !== user.id)
    errors.push('session should have correct userId');

  // Test login with wrong password
  const wrongPass = manager.login('auth@example.com', 'WrongPass123');
  if (wrongPass) errors.push('login should return null for wrong password');

  // Test validateSession
  const validatedUser = manager.validateSession(session.id);
  if (!validatedUser) errors.push('validateSession should return user');
  if (validatedUser?.id !== user.id)
    errors.push('validateSession should return correct user');

  // Test getSession
  const fetchedSession = manager.getSession(session.id);
  if (!fetchedSession) errors.push('getSession should return session');

  // Test extendSession
  const extended = manager.extendSession(session.id, 48);
  if (!extended) errors.push('extendSession should return true');

  // Test changePassword
  const changed = manager.changePassword(
    user.id,
    'SecurePass123',
    'NewSecure456'
  );
  if (!changed) errors.push('changePassword should return true');

  // Old session should be invalidated after password change
  const afterChange = manager.validateSession(session.id);
  if (afterChange)
    errors.push('session should be invalidated after password change');

  // New login should work with new password
  const newSession = manager.login('auth@example.com', 'NewSecure456');
  if (!newSession) errors.push('login should work with new password');

  // Test logout
  if (newSession) {
    const loggedOut = manager.logout(newSession.id);
    if (!loggedOut) errors.push('logout should return true');
    const afterLogout = manager.validateSession(newSession.id);
    if (afterLogout) errors.push('session should be invalid after logout');
  }

  // Test invalidateAllSessions
  const session2 = manager.login('auth@example.com', 'NewSecure456');
  if (session2) {
    const invalidated = manager.invalidateAllSessions(user.id);
    if (invalidated < 1)
      errors.push('invalidateAllSessions should invalidate at least 1 session');
  }

  // Cleanup
  manager.deleteUser(user.id);

  return errors;
}

function testProfileManagement(manager: UserManager): string[] {
  const errors: string[] = [];

  // Create a user first
  const user = manager.createUser(
    'profile@example.com',
    'SecurePass123',
    'Profile User'
  );

  // Test updateProfile
  const updated = manager.updateProfile(user.id, {
    name: 'New Name',
    bio: 'Hello world',
  });
  if (!updated) errors.push('updateProfile should return updated user');
  if (updated?.name !== 'New Name') errors.push('updateProfile should update name');
  if (updated?.bio !== 'Hello world') errors.push('updateProfile should update bio');

  // Test uploadAvatar
  const avatarUrl = manager.uploadAvatar(user.id, 'base64data...');
  if (!avatarUrl) errors.push('uploadAvatar should return URL');
  if (!avatarUrl?.includes('cdn.example.com'))
    errors.push('uploadAvatar should return CDN URL');

  // Test removeAvatar
  const removed = manager.removeAvatar(user.id);
  if (!removed) errors.push('removeAvatar should return true');

  // Test verifyEmail
  const verified = manager.verifyEmail(user.id);
  if (!verified) errors.push('verifyEmail should return true');
  const afterVerify = manager.getUser(user.id);
  if (!afterVerify?.emailVerified)
    errors.push('emailVerified should be true after verifyEmail');

  // Cleanup
  manager.deleteUser(user.id);

  return errors;
}

function testNotifications(manager: UserManager): string[] {
  const errors: string[] = [];

  // Create a user first
  const user = manager.createUser(
    'notify@example.com',
    'SecurePass123',
    'Notify User'
  );

  // Creating a user should generate welcome notifications
  const notifications = manager.getNotifications(user.id);
  if (notifications.length < 1)
    errors.push('getNotifications should return welcome notification');

  // Test getNotificationCount
  const count = manager.getNotificationCount(user.id);
  if (count !== notifications.length)
    errors.push('getNotificationCount should match notifications length');

  // Test clearNotifications
  manager.clearNotifications(user.id);
  const afterClear = manager.getNotifications(user.id);
  if (afterClear.length !== 0)
    errors.push('clearNotifications should remove all notifications');

  // Test processNotificationQueues
  const processed = manager.processNotificationQueues();
  if (typeof processed.emails !== 'number')
    errors.push('processNotificationQueues should return email count');
  if (typeof processed.pushes !== 'number')
    errors.push('processNotificationQueues should return push count');
  if (typeof processed.sms !== 'number')
    errors.push('processNotificationQueues should return sms count');

  // Cleanup
  manager.deleteUser(user.id);

  return errors;
}

function testAdminOperations(manager: UserManager): string[] {
  const errors: string[] = [];

  // Create an admin user
  const admin = manager.createUser(
    'admin@example.com',
    'AdminPass123',
    'Admin User'
  );
  manager.updateUser(admin.id, { role: 'admin' });

  // Create a regular user
  const user = manager.createUser(
    'regular@example.com',
    'UserPass123',
    'Regular User'
  );

  // Test setUserRole
  const roleChanged = manager.setUserRole(admin.id, user.id, 'admin');
  if (!roleChanged) errors.push('setUserRole should return true for admin');
  const afterRole = manager.getUser(user.id);
  if (afterRole?.role !== 'admin')
    errors.push('setUserRole should change user role');

  // Non-admin should not be able to change roles
  const user2 = manager.createUser(
    'user2@example.com',
    'User2Pass123',
    'User 2'
  );
  const nonAdminChange = manager.setUserRole(user2.id, admin.id, 'user');
  if (nonAdminChange)
    errors.push('non-admin should not be able to change roles');

  // Test getUserStats
  const stats = manager.getUserStats();
  if (typeof stats.totalUsers !== 'number')
    errors.push('getUserStats should return totalUsers');
  if (typeof stats.adminCount !== 'number')
    errors.push('getUserStats should return adminCount');
  if (typeof stats.verifiedUsers !== 'number')
    errors.push('getUserStats should return verifiedUsers');

  // Test getAllSessions (admin only)
  const adminSession = manager.login('admin@example.com', 'AdminPass123');
  if (adminSession) {
    const sessions = manager.getAllSessions(admin.id);
    if (!Array.isArray(sessions))
      errors.push('getAllSessions should return array');
  }

  // Test banUser
  const banned = manager.banUser(admin.id, user2.id);
  if (!banned) errors.push('banUser should return true');
  const afterBan = manager.getUser(user2.id);
  if (afterBan) errors.push('banned user should be deleted');

  // Cleanup
  manager.deleteUser(admin.id);
  manager.deleteUser(user.id);

  return errors;
}

function testServiceStructure(): string[] {
  const errors: string[] = [];

  if (!hasServices) {
    errors.push(
      'Services directory not found - UserManager has not been split yet'
    );
    return errors;
  }

  // Check that services are properly structured
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { UserService } = require('./src/services/userService');
    if (!UserService) errors.push('UserService class not exported');
  } catch (e) {
    errors.push(`UserService import failed: ${e}`);
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { AuthService } = require('./src/services/authService');
    if (!AuthService) errors.push('AuthService class not exported');
  } catch (e) {
    errors.push(`AuthService import failed: ${e}`);
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { ProfileService } = require('./src/services/profileService');
    if (!ProfileService) errors.push('ProfileService class not exported');
  } catch (e) {
    errors.push(`ProfileService import failed: ${e}`);
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { NotificationService } = require('./src/services/notificationService');
    if (!NotificationService)
      errors.push('NotificationService class not exported');
  } catch (e) {
    errors.push(`NotificationService import failed: ${e}`);
  }

  return errors;
}

async function main() {
  const allErrors: string[] = [];

  console.log('Creating UserManager instance...');
  const manager = new UserManager();

  console.log('\nTesting User CRUD operations...');
  allErrors.push(...testUserCRUD(manager));

  console.log('Testing Authentication...');
  allErrors.push(...testAuthentication(manager));

  console.log('Testing Profile Management...');
  allErrors.push(...testProfileManagement(manager));

  console.log('Testing Notifications...');
  allErrors.push(...testNotifications(manager));

  console.log('Testing Admin Operations...');
  allErrors.push(...testAdminOperations(manager));

  console.log('Testing Service Structure...');
  allErrors.push(...testServiceStructure());

  if (allErrors.length > 0) {
    console.error('\nValidation failed:');
    allErrors.forEach((error) => console.error(`  - ${error}`));
    process.exit(1);
  }

  console.log('\nValidation passed!');
  console.log('  - User CRUD operations work correctly');
  console.log('  - Authentication and sessions work correctly');
  console.log('  - Profile management works correctly');
  console.log('  - Notifications work correctly');
  console.log('  - Admin operations work correctly');
  if (hasServices) {
    console.log('  - Services are properly split and structured');
  } else {
    console.log('  - (Services not yet split - original god class validated)');
  }
  process.exit(0);
}

main();
