// Shared type definitions

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  avatar?: string;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}
