// Another duplicate
type UserData = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

type ApiResult<T> = {
  data: T;
  status: number;
  message: string;
};

export function getUserSettings(user: UserData): Record<string, unknown> {
  return { theme: "dark", userId: user.id };
}

export function updateSettings<T>(result: ApiResult<T>): boolean {
  return result.status === 200;
}
