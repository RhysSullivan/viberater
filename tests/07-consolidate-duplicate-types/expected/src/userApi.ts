import type { ApiResponse, User } from "./types";

export async function fetchUser(id: string): Promise<ApiResponse<User>> {
  return {
    data: { id, email: "test@test.com", name: "Test", createdAt: new Date() },
    status: 200,
    message: "OK",
  };
}

export async function fetchUsers(): Promise<ApiResponse<User[]>> {
  return { data: [], status: 200, message: "OK" };
}
