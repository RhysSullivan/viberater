// Slightly different but essentially same type
interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  avatar?: string; // Extra optional field
}

interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

export function renderProfile(user: User): string {
  return `${user.name} (${user.email})`;
}

export function processApiResponse<T>(response: ApiResponse<T>): T {
  if (response.status !== 200) throw new Error(response.message);
  return response.data;
}
