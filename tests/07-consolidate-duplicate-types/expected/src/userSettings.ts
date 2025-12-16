import type { ApiResponse, User } from "./types";

export function getUserSettings(user: User): Record<string, unknown> {
  return { theme: "dark", userId: user.id };
}

export function updateSettings<T>(result: ApiResponse<T>): boolean {
  return result.status === 200;
}
