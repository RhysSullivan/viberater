import type { ApiResponse, User } from "./types";

export function renderProfile(user: User): string {
  return `${user.name} (${user.email})`;
}

export function processApiResponse<T>(response: ApiResponse<T>): T {
  if (response.status !== 200) throw new Error(response.message);
  return response.data;
}
