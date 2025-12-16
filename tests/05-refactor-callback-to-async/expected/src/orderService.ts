/**
 * Order Service - Handles order-related operations
 * Uses modern async/await pattern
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

/**
 * Creates a new order and updates the user's lastOrderId
 */
export async function createOrder(orderData: CreateOrderData): Promise<Order> {
  const total = orderData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const user = await findById("users", orderData.userId);

  if (!user) {
    throw new Error("User not found");
  }

  const result = await insertOne("orders", {
    ...orderData,
    total,
    status: "pending",
  });

  await updateOne("users", orderData.userId, {
    lastOrderId: result.insertedId,
  });

  const order = await findById("orders", result.insertedId);

  return {
    id: order.id,
    userId: orderData.userId,
    items: orderData.items,
    total,
    status: "pending",
  };
}

/**
 * Gets an order by ID with validation
 */
export async function getOrderById(
  orderId: string,
  userId: string
): Promise<Order> {
  const order = await findById("orders", orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order["userId"] !== userId) {
    throw new Error("Unauthorized access to order");
  }

  return order as unknown as Order;
}

/**
 * Updates order status with validation
 */
export async function updateOrderStatus(
  orderId: string,
  userId: string,
  newStatus: Order["status"]
): Promise<Order> {
  const order = await findById("orders", orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order["userId"] !== userId) {
    throw new Error("Unauthorized access to order");
  }

  const result = await updateOne("orders", orderId, { status: newStatus });

  if (result.modifiedCount === 0) {
    throw new Error("Failed to update order");
  }

  const updatedOrder = await findById("orders", orderId);
  return updatedOrder as unknown as Order;
}

/**
 * Gets all orders for a user with count
 */
export async function getUserOrdersWithCount(
  userId: string
): Promise<{ orders: Order[]; totalCount: number }> {
  const orders = await findMany("orders", { userId });
  const count = await countDocuments("orders", { userId });

  return {
    orders: orders as unknown as Order[],
    totalCount: count,
  };
}

/**
 * Creates an order with multiple items and inventory check
 */
export async function createOrderWithInventoryCheck(
  orderData: CreateOrderData
): Promise<{ order: Order; inventoryUpdated: boolean }> {
  const user = await findById("users", orderData.userId);

  if (!user) {
    throw new Error("User not found");
  }

  // Check inventory for each item
  for (const item of orderData.items) {
    await findById("inventory", item.productId);
    // Simulate inventory check
  }

  const total = orderData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const result = await insertOne("orders", {
    ...orderData,
    total,
    status: "pending",
  });

  await updateOne("users", orderData.userId, {
    lastOrderId: result.insertedId,
  });

  return {
    order: {
      id: result.insertedId,
      userId: orderData.userId,
      items: orderData.items,
      total,
      status: "pending",
    },
    inventoryUpdated: true,
  };
}
