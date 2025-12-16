/**
 * Order Service - Handles order-related operations
 * Currently uses callback-based database functions
 */

import {
  findById,
  findMany,
  insertOne,
  updateOne,
  countDocuments,
} from "./database";

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: "pending" | "confirmed" | "shipped" | "delivered";
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface CreateOrderData {
  userId: string;
  items: OrderItem[];
}

type ServiceCallback<T> = (error: Error | null, result?: T) => void;

/**
 * Creates a new order and updates the user's lastOrderId
 */
export function createOrder(
  orderData: CreateOrderData,
  callback: ServiceCallback<Order>
): void {
  const total = orderData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  findById("users", orderData.userId, (err, user) => {
    if (err) return callback(err);

    if (!user) {
      return callback(new Error("User not found"));
    }

    insertOne(
      "orders",
      { ...orderData, total, status: "pending" },
      (err, result) => {
        if (err) return callback(err);

        updateOne(
          "users",
          orderData.userId,
          { lastOrderId: result!.insertedId },
          (err) => {
            if (err) return callback(err);

            findById("orders", result!.insertedId, (err, order) => {
              if (err) return callback(err);

              callback(null, {
                id: order!.id,
                userId: orderData.userId,
                items: orderData.items,
                total,
                status: "pending",
              });
            });
          }
        );
      }
    );
  });
}

/**
 * Gets an order by ID with validation
 */
export function getOrderById(
  orderId: string,
  userId: string,
  callback: ServiceCallback<Order>
): void {
  findById("orders", orderId, (err, order) => {
    if (err) return callback(err);

    if (!order) {
      return callback(new Error("Order not found"));
    }

    if (order["userId"] !== userId) {
      return callback(new Error("Unauthorized access to order"));
    }

    callback(null, order as unknown as Order);
  });
}

/**
 * Updates order status with validation
 */
export function updateOrderStatus(
  orderId: string,
  userId: string,
  newStatus: Order["status"],
  callback: ServiceCallback<Order>
): void {
  findById("orders", orderId, (err, order) => {
    if (err) return callback(err);

    if (!order) {
      return callback(new Error("Order not found"));
    }

    if (order["userId"] !== userId) {
      return callback(new Error("Unauthorized access to order"));
    }

    updateOne("orders", orderId, { status: newStatus }, (err, result) => {
      if (err) return callback(err);

      if (result!.modifiedCount === 0) {
        return callback(new Error("Failed to update order"));
      }

      findById("orders", orderId, (err, updatedOrder) => {
        if (err) return callback(err);

        callback(null, updatedOrder as unknown as Order);
      });
    });
  });
}

/**
 * Gets all orders for a user with count
 */
export function getUserOrdersWithCount(
  userId: string,
  callback: ServiceCallback<{ orders: Order[]; totalCount: number }>
): void {
  findMany("orders", { userId }, (err, orders) => {
    if (err) return callback(err);

    countDocuments("orders", { userId }, (err, count) => {
      if (err) return callback(err);

      callback(null, {
        orders: orders as unknown as Order[],
        totalCount: count!,
      });
    });
  });
}

/**
 * Creates an order with multiple items and inventory check
 */
export function createOrderWithInventoryCheck(
  orderData: CreateOrderData,
  callback: ServiceCallback<{ order: Order; inventoryUpdated: boolean }>
): void {
  findById("users", orderData.userId, (err, user) => {
    if (err) return callback(err);

    if (!user) {
      return callback(new Error("User not found"));
    }

    // Check inventory for each item
    const checkInventory = (
      index: number,
      cb: (err: Error | null) => void
    ): void => {
      if (index >= orderData.items.length) {
        return cb(null);
      }

      const item = orderData.items[index];
      if (!item) {
        return checkInventory(index + 1, cb);
      }

      findById("inventory", item.productId, (err, _inventory) => {
        if (err) return cb(err);

        // Simulate inventory check
        checkInventory(index + 1, cb);
      });
    };

    checkInventory(0, (err) => {
      if (err) return callback(err);

      const total = orderData.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );

      insertOne(
        "orders",
        { ...orderData, total, status: "pending" },
        (err, result) => {
          if (err) return callback(err);

          updateOne(
            "users",
            orderData.userId,
            { lastOrderId: result!.insertedId },
            (err) => {
              if (err) return callback(err);

              callback(null, {
                order: {
                  id: result!.insertedId,
                  userId: orderData.userId,
                  items: orderData.items,
                  total,
                  status: "pending",
                },
                inventoryUpdated: true,
              });
            }
          );
        }
      );
    });
  });
}
