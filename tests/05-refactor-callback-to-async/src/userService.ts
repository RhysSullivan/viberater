/**
 * User Service - Handles user-related operations
 * Currently uses callback-based database functions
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

type ServiceCallback<T> = (error: Error | null, result?: T) => void;

/**
 * Creates a new user and returns the created user
 */
export function createUser(
  userData: CreateUserData,
  callback: ServiceCallback<User>
): void {
  insertOne("users", { ...userData }, (err, result) => {
    if (err) return callback(err);

    findById("users", result!.insertedId, (err, user) => {
      if (err) return callback(err);

      callback(null, {
        id: user!.id,
        email: userData.email,
        name: userData.name,
      });
    });
  });
}

/**
 * Gets a user by ID
 */
export function getUserById(
  id: string,
  callback: ServiceCallback<User>
): void {
  findById("users", id, (err, record) => {
    if (err) return callback(err);

    callback(null, record as unknown as User);
  });
}

/**
 * Updates a user's profile and returns the updated user
 */
export function updateUserProfile(
  userId: string,
  updates: Partial<CreateUserData>,
  callback: ServiceCallback<User>
): void {
  findById("users", userId, (err, existingUser) => {
    if (err) return callback(err);

    if (!existingUser) {
      return callback(new Error("User not found"));
    }

    updateOne("users", userId, { ...updates }, (err, result) => {
      if (err) return callback(err);

      if (result!.modifiedCount === 0) {
        return callback(new Error("No changes made"));
      }

      findById("users", userId, (err, updatedUser) => {
        if (err) return callback(err);

        callback(null, updatedUser as unknown as User);
      });
    });
  });
}

/**
 * Deletes a user and all their associated data
 */
export function deleteUserWithCleanup(
  userId: string,
  callback: ServiceCallback<{ deleted: boolean; cleanedOrders: number }>
): void {
  findById("users", userId, (err, user) => {
    if (err) return callback(err);

    if (!user) {
      return callback(new Error("User not found"));
    }

    findMany("orders", { userId }, (err, orders) => {
      if (err) return callback(err);

      let deletedOrders = 0;
      const orderIds = orders!.map((o) => o.id);

      if (orderIds.length === 0) {
        deleteOne("users", userId, (err) => {
          if (err) return callback(err);
          callback(null, { deleted: true, cleanedOrders: 0 });
        });
        return;
      }

      // Delete each order (simplified - in real code would be batched)
      const deleteNextOrder = (index: number): void => {
        if (index >= orderIds.length) {
          deleteOne("users", userId, (err) => {
            if (err) return callback(err);
            callback(null, { deleted: true, cleanedOrders: deletedOrders });
          });
          return;
        }

        const orderId = orderIds[index];
        if (orderId === undefined) {
          deleteNextOrder(index + 1);
          return;
        }

        deleteOne("orders", orderId, (err) => {
          if (err) return callback(err);
          deletedOrders++;
          deleteNextOrder(index + 1);
        });
      };

      deleteNextOrder(0);
    });
  });
}

/**
 * Gets all users matching a query
 */
export function findUsers(
  query: Record<string, unknown>,
  callback: ServiceCallback<User[]>
): void {
  findMany("users", query, (err, records) => {
    if (err) return callback(err);

    callback(null, records as unknown as User[]);
  });
}
