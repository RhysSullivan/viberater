/**
 * Validation script for the callback-to-async refactoring task
 * Tests that the refactored code works correctly with async/await
 */

import {
  findById,
  findMany,
  insertOne,
  updateOne,
  deleteOne,
  countDocuments,
} from "./src/database";

import {
  createUser,
  getUserById,
  updateUserProfile,
  deleteUserWithCleanup,
  findUsers,
} from "./src/userService";

import {
  createOrder,
  getOrderById,
  updateOrderStatus,
  getUserOrdersWithCount,
  createOrderWithInventoryCheck,
} from "./src/orderService";

// Helper to check if a function is async
function isAsyncFunction(fn: unknown): boolean {
  return (
    fn !== null &&
    fn !== undefined &&
    (fn as { constructor?: { name?: string } }).constructor?.name ===
      "AsyncFunction"
  );
}

// Helper to check if a function returns a Promise
async function returnsPromise(fn: () => unknown): Promise<boolean> {
  const result = fn();
  return result instanceof Promise;
}

async function runTests(): Promise<void> {
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string): void {
    if (condition) {
      console.log(`PASS: ${message}`);
      passed++;
    } else {
      console.log(`FAIL: ${message}`);
      failed++;
    }
  }

  console.log("=== Testing Database Functions ===\n");

  // Test that database functions are async
  assert(isAsyncFunction(findById), "findById should be an async function");
  assert(isAsyncFunction(findMany), "findMany should be an async function");
  assert(isAsyncFunction(insertOne), "insertOne should be an async function");
  assert(isAsyncFunction(updateOne), "updateOne should be an async function");
  assert(isAsyncFunction(deleteOne), "deleteOne should be an async function");
  assert(
    isAsyncFunction(countDocuments),
    "countDocuments should be an async function"
  );

  // Test that database functions return Promises
  assert(
    await returnsPromise(() => findById("test", "1")),
    "findById should return a Promise"
  );
  assert(
    await returnsPromise(() => findMany("test", {})),
    "findMany should return a Promise"
  );
  assert(
    await returnsPromise(() => insertOne("test", {})),
    "insertOne should return a Promise"
  );
  assert(
    await returnsPromise(() => updateOne("test", "1", {})),
    "updateOne should return a Promise"
  );
  assert(
    await returnsPromise(() => deleteOne("test", "1")),
    "deleteOne should return a Promise"
  );
  assert(
    await returnsPromise(() => countDocuments("test", {})),
    "countDocuments should return a Promise"
  );

  // Test database function results
  const dbRecord = await findById("users", "test-id");
  assert(dbRecord.id === "test-id", "findById should return correct record");

  const dbRecords = await findMany("users", { active: true });
  assert(Array.isArray(dbRecords), "findMany should return an array");
  assert(dbRecords.length === 2, "findMany should return 2 records");

  const insertResult = await insertOne("users", { name: "Test" });
  assert(
    typeof insertResult.insertedId === "string",
    "insertOne should return insertedId"
  );

  const updateResult = await updateOne("users", "1", { name: "Updated" });
  assert(
    updateResult.modifiedCount === 1,
    "updateOne should return modifiedCount"
  );

  const deleteResult = await deleteOne("users", "1");
  assert(
    deleteResult.deletedCount === 1,
    "deleteOne should return deletedCount"
  );

  const count = await countDocuments("users", {});
  assert(count === 42, "countDocuments should return count");

  console.log("\n=== Testing User Service Functions ===\n");

  // Test that user service functions are async
  assert(isAsyncFunction(createUser), "createUser should be an async function");
  assert(
    isAsyncFunction(getUserById),
    "getUserById should be an async function"
  );
  assert(
    isAsyncFunction(updateUserProfile),
    "updateUserProfile should be an async function"
  );
  assert(
    isAsyncFunction(deleteUserWithCleanup),
    "deleteUserWithCleanup should be an async function"
  );
  assert(isAsyncFunction(findUsers), "findUsers should be an async function");

  // Test user service function results
  const newUser = await createUser({ email: "test@example.com", name: "Test" });
  assert(typeof newUser.id === "string", "createUser should return user with id");
  assert(
    newUser.email === "test@example.com",
    "createUser should return correct email"
  );

  const fetchedUser = await getUserById("user-123");
  assert(
    fetchedUser.id === "user-123",
    "getUserById should return correct user"
  );

  const updatedUser = await updateUserProfile("user-123", { name: "Updated" });
  assert(
    typeof updatedUser.id === "string",
    "updateUserProfile should return updated user"
  );

  const deleteResult2 = await deleteUserWithCleanup("user-123");
  assert(
    deleteResult2.deleted === true,
    "deleteUserWithCleanup should return deleted: true"
  );
  assert(
    typeof deleteResult2.cleanedOrders === "number",
    "deleteUserWithCleanup should return cleanedOrders count"
  );

  const users = await findUsers({ active: true });
  assert(Array.isArray(users), "findUsers should return an array");

  console.log("\n=== Testing Order Service Functions ===\n");

  // Test that order service functions are async
  assert(
    isAsyncFunction(createOrder),
    "createOrder should be an async function"
  );
  assert(
    isAsyncFunction(getOrderById),
    "getOrderById should be an async function"
  );
  assert(
    isAsyncFunction(updateOrderStatus),
    "updateOrderStatus should be an async function"
  );
  assert(
    isAsyncFunction(getUserOrdersWithCount),
    "getUserOrdersWithCount should be an async function"
  );
  assert(
    isAsyncFunction(createOrderWithInventoryCheck),
    "createOrderWithInventoryCheck should be an async function"
  );

  // Test order service function results
  const orderData = {
    userId: "user-123",
    items: [{ productId: "prod-1", quantity: 2, price: 10 }],
  };

  const newOrder = await createOrder(orderData);
  assert(typeof newOrder.id === "string", "createOrder should return order with id");
  assert(newOrder.total === 20, "createOrder should calculate correct total");
  assert(newOrder.status === "pending", "createOrder should set status to pending");

  const orderWithCount = await getUserOrdersWithCount("user-123");
  assert(
    Array.isArray(orderWithCount.orders),
    "getUserOrdersWithCount should return orders array"
  );
  assert(
    typeof orderWithCount.totalCount === "number",
    "getUserOrdersWithCount should return totalCount"
  );

  const orderWithInventory = await createOrderWithInventoryCheck(orderData);
  assert(
    orderWithInventory.inventoryUpdated === true,
    "createOrderWithInventoryCheck should return inventoryUpdated: true"
  );
  assert(
    typeof orderWithInventory.order.id === "string",
    "createOrderWithInventoryCheck should return order"
  );

  console.log("\n=== Testing Error Handling ===\n");

  // Test that errors are thrown (not passed to callbacks)
  try {
    await getOrderById("order-123", "wrong-user");
    // If we get here, the function didn't throw
    assert(false, "getOrderById should throw for unauthorized access");
  } catch (error) {
    assert(
      error instanceof Error,
      "getOrderById should throw Error for unauthorized access"
    );
  }

  console.log("\n=== Function Signature Checks ===\n");

  // Check that functions don't accept callback parameters
  // by verifying they have the correct arity (number of parameters)
  assert(
    findById.length === 2,
    "findById should have 2 parameters (no callback)"
  );
  assert(
    findMany.length === 2,
    "findMany should have 2 parameters (no callback)"
  );
  assert(
    insertOne.length === 2,
    "insertOne should have 2 parameters (no callback)"
  );
  assert(
    updateOne.length === 3,
    "updateOne should have 3 parameters (no callback)"
  );
  assert(
    deleteOne.length === 2,
    "deleteOne should have 2 parameters (no callback)"
  );
  assert(
    countDocuments.length === 2,
    "countDocuments should have 2 parameters (no callback)"
  );

  assert(
    createUser.length === 1,
    "createUser should have 1 parameter (no callback)"
  );
  assert(
    getUserById.length === 1,
    "getUserById should have 1 parameter (no callback)"
  );
  assert(
    updateUserProfile.length === 2,
    "updateUserProfile should have 2 parameters (no callback)"
  );
  assert(
    deleteUserWithCleanup.length === 1,
    "deleteUserWithCleanup should have 1 parameter (no callback)"
  );
  assert(
    findUsers.length === 1,
    "findUsers should have 1 parameter (no callback)"
  );

  assert(
    createOrder.length === 1,
    "createOrder should have 1 parameter (no callback)"
  );
  assert(
    getOrderById.length === 2,
    "getOrderById should have 2 parameters (no callback)"
  );
  assert(
    updateOrderStatus.length === 3,
    "updateOrderStatus should have 3 parameters (no callback)"
  );
  assert(
    getUserOrdersWithCount.length === 1,
    "getUserOrdersWithCount should have 1 parameter (no callback)"
  );
  assert(
    createOrderWithInventoryCheck.length === 1,
    "createOrderWithInventoryCheck should have 1 parameter (no callback)"
  );

  // Summary
  console.log("\n=== Summary ===");
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((error) => {
  console.error("Test execution failed:", error);
  process.exit(1);
});
