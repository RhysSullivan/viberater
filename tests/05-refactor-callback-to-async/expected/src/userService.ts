/**
 * User Service - Handles user-related operations
 * Uses modern async/await pattern
 */

import {
  findById,
  findMany,
  insertOne,
  updateOne,
  deleteOne,
} from "./database";

export interface User {
  id: string;
  email: string;
  name: string;
  lastOrderId?: string;
}

export interface CreateUserData {
  email: string;
  name: string;
}

/**
 * Creates a new user and returns the created user
 */
export async function createUser(userData: CreateUserData): Promise<User> {
  const result = await insertOne("users", { ...userData });
  const user = await findById("users", result.insertedId);

  return {
    id: user.id,
    email: userData.email,
    name: userData.name,
  };
}

/**
 * Gets a user by ID
 */
export async function getUserById(id: string): Promise<User> {
  const record = await findById("users", id);
  return record as unknown as User;
}

/**
 * Updates a user's profile and returns the updated user
 */
export async function updateUserProfile(
  userId: string,
  updates: Partial<CreateUserData>
): Promise<User> {
  const existingUser = await findById("users", userId);

  if (!existingUser) {
    throw new Error("User not found");
  }

  const result = await updateOne("users", userId, { ...updates });

  if (result.modifiedCount === 0) {
    throw new Error("No changes made");
  }

  const updatedUser = await findById("users", userId);
  return updatedUser as unknown as User;
}

/**
 * Deletes a user and all their associated data
 */
export async function deleteUserWithCleanup(
  userId: string
): Promise<{ deleted: boolean; cleanedOrders: number }> {
  const user = await findById("users", userId);

  if (!user) {
    throw new Error("User not found");
  }

  const orders = await findMany("orders", { userId });
  const orderIds = orders.map((o) => o.id);

  let deletedOrders = 0;

  for (const orderId of orderIds) {
    await deleteOne("orders", orderId);
    deletedOrders++;
  }

  await deleteOne("users", userId);

  return { deleted: true, cleanedOrders: deletedOrders };
}

/**
 * Gets all users matching a query
 */
export async function findUsers(
  query: Record<string, unknown>
): Promise<User[]> {
  const records = await findMany("users", query);
  return records as unknown as User[];
}
