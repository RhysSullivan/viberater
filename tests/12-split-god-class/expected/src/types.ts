export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  avatar?: string;
  bio?: string;
  role: 'admin' | 'user';
  emailVerified: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
}

export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'email' | 'push' | 'sms';
  message: string;
  sentAt: Date;
}

export interface ProfileUpdate {
  name?: string;
  avatar?: string;
  bio?: string;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  verifiedUsers: number;
  adminCount: number;
}
