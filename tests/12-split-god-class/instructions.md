# Task: Refactor UserManager God Class

## Context

The `UserManager` class in `src/userManager.ts` has grown to over 400 lines and handles far too many responsibilities:

- **User CRUD operations**: create, read, update, delete users
- **Authentication**: login, logout, password hashing, session management
- **Profile management**: profile updates, avatar uploads, email verification
- **Notifications**: email, push, and SMS notifications with queuing

This violates the Single Responsibility Principle and creates several problems:
1. Hard to test - testing one feature requires setting up the entire class
2. Hard to maintain - changes to notifications might break authentication
3. Hard to extend - adding new notification types requires modifying the god class
4. Tight coupling - all features are intertwined

## Requirements

Split the `UserManager` class into focused, single-responsibility services:

### 1. UserService (`services/userService.ts`)
Core user CRUD operations:
- `createUser(email, password, name)` - Create a new user (validation only, no notifications)
- `getUser(id)` - Get user by ID
- `getUserByEmail(email)` - Get user by email
- `updateUser(id, updates)` - Update user fields
- `deleteUser(id)` - Delete a user
- `getAllUsers()` - List all users
- `searchUsers(query)` - Search users

The UserService should own the users Map and expose methods for other services to use.

### 2. AuthService (`services/authService.ts`)
Authentication and session management:
- `hashPassword(password)` - Hash a password
- `verifyPassword(password, hash)` - Verify password against hash
- `login(email, password)` - Authenticate user, create session
- `logout(sessionId)` - Destroy session
- `validateSession(sessionId)` - Validate and return user
- `createSession(userId)` - Create a new session
- `invalidateAllSessions(userId)` - Remove all user sessions
- `changePassword(userId, oldPassword, newPassword)` - Change password
- `requestPasswordReset(email)` - Initiate password reset

The AuthService needs UserService to look up users.

### 3. ProfileService (`services/profileService.ts`)
Profile and verification management:
- `updateProfile(userId, profile)` - Update name, bio, avatar
- `uploadAvatar(userId, avatarData)` - Upload avatar to CDN
- `removeAvatar(userId)` - Remove avatar
- `verifyEmail(userId)` - Mark email as verified
- `changeEmail(userId, newEmail, password)` - Change email address

The ProfileService needs UserService and AuthService.

### 4. NotificationService (`services/notificationService.ts`)
All notification sending:
- `sendNotification(userId, type, message)` - Send any notification
- `sendWelcomeEmail(user)` - Welcome new users
- `sendPasswordChangedNotification(user)` - Password change alert
- `sendEmailVerifiedNotification(user)` - Email verified confirmation
- `sendSecurityAlert(user, message)` - Security warnings
- `getNotifications(userId)` - Get user's notifications
- `clearNotifications(userId)` - Clear notifications
- `processNotificationQueues()` - Process pending notifications

### 5. UserManager (`userManager.ts`) - Facade
Keep a `UserManager` class as a **facade** for backwards compatibility:
- It should instantiate all services internally
- It should delegate all method calls to the appropriate service
- The public API should remain the same
- `app.ts` should work with minimal or no changes

## Constraints

1. **Single Responsibility**: Each service should have one clear purpose
2. **No Circular Dependencies**: Design the dependency graph carefully
   - NotificationService should have no dependencies on other services
   - UserService should have no dependencies on other services
   - AuthService depends on UserService
   - ProfileService depends on UserService and AuthService
3. **Backwards Compatibility**: The UserManager facade must maintain the same public API
4. **Type Safety**: All TypeScript types must compile without errors

## Expected File Structure

```
src/
├── types.ts                    # Shared types (unchanged)
├── services/
│   ├── userService.ts          # User CRUD
│   ├── authService.ts          # Authentication & sessions
│   ├── profileService.ts       # Profile management
│   └── notificationService.ts  # Notifications
├── userManager.ts              # Facade (refactored)
└── app.ts                      # Application (minimal changes)
```

## Acceptance Criteria

1. **TypeScript compiles** without errors
2. **Each service is focused** on a single responsibility (can be verified by reading the class)
3. **No circular dependencies** between services
4. **UserManager facade** maintains the original public API
5. **app.ts works** with minimal changes (ideally zero changes)
6. **Services are properly injected** - the facade creates and wires up all services

## Hints

- Start by creating the services directory
- Extract NotificationService first (no dependencies)
- Extract UserService second (no dependencies, but others depend on it)
- Extract AuthService third (depends on UserService)
- Extract ProfileService last (depends on UserService and AuthService)
- Finally, convert UserManager into a facade that delegates to services
- Consider using constructor injection for service dependencies
