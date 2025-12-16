/**
 * Validation script for 09-migrate-deprecated-api
 * Tests that event handling still works correctly after migration
 */

import { App } from "./expected/src/app";
import { globalEmitter } from "./expected/src/lib/eventEmitter";

function runTests(): boolean {
  let passed = true;
  const receivedEvents: Array<{ event: string; data: unknown }> = [];

  // Test 1: App initializes and sets isReady
  const app = new App();
  app.init();

  if (!app.getIsReady()) {
    console.error("Test 1 FAILED: App should be ready after init");
    passed = false;
  }

  // Test 2: Notifications work via dispatch
  let notificationReceived = false;
  const unsubNotif = globalEmitter.subscribe("notification", (data: unknown) => {
    notificationReceived = true;
    receivedEvents.push({ event: "notification", data });
  });

  globalEmitter.dispatch("notification", { message: "Test notification" });

  if (!notificationReceived) {
    console.error("Test 2 FAILED: Notification event not received");
    passed = false;
  }

  unsubNotif();

  // Test 3: Analytics tracking works
  let trackReceived = false;
  const unsubTrack = globalEmitter.subscribe("analytics:track", () => {
    trackReceived = true;
  });

  globalEmitter.dispatch("analytics:track", { action: "click" });

  if (!trackReceived) {
    console.error("Test 3 FAILED: Analytics track event not received");
    passed = false;
  }

  unsubTrack();

  // Test 4: Logging works
  let logReceived = false;
  const unsubLog = globalEmitter.subscribe("log:info", () => {
    logReceived = true;
  });

  globalEmitter.dispatch("log:info", "Test log message");

  if (!logReceived) {
    console.error("Test 4 FAILED: Log event not received");
    passed = false;
  }

  unsubLog();

  // Test 5: Unsubscribe functions work (returned by subscribe)
  let eventAfterUnsub = false;
  const unsub = globalEmitter.subscribe("test:unsub", () => {
    eventAfterUnsub = true;
  });

  unsub(); // Unsubscribe before dispatching
  globalEmitter.dispatch("test:unsub", {});

  if (eventAfterUnsub) {
    console.error("Test 5 FAILED: Event received after unsubscribe");
    passed = false;
  }

  // Test 6: subscribeOnce only fires once
  let onceCount = 0;
  globalEmitter.subscribeOnce("test:once", () => {
    onceCount++;
  });

  globalEmitter.dispatch("test:once", {});
  globalEmitter.dispatch("test:once", {});

  if (onceCount !== 1) {
    console.error(`Test 6 FAILED: subscribeOnce fired ${onceCount} times, expected 1`);
    passed = false;
  }

  // Test 7: App error handler works
  let errorReceived = false;
  const unsubError = globalEmitter.subscribe("app:error", () => {
    errorReceived = true;
  });

  app.sendEvent("app:error", { error: "Test error" });

  if (!errorReceived) {
    console.error("Test 7 FAILED: App error event not received");
    passed = false;
  }

  unsubError();

  // Test 8: Destroy cleans up subscriptions
  app.destroy();

  // After destroy, app's internal handlers should be cleaned up
  // We can't easily test internal state, but we verify no errors occur

  // Test 9: Multiple subscriptions to same event work
  let count1 = 0;
  let count2 = 0;

  const unsub1 = globalEmitter.subscribe("test:multi", () => { count1++; });
  const unsub2 = globalEmitter.subscribe("test:multi", () => { count2++; });

  globalEmitter.dispatch("test:multi", {});

  if (count1 !== 1 || count2 !== 1) {
    console.error(`Test 9 FAILED: Expected both handlers to fire once, got ${count1} and ${count2}`);
    passed = false;
  }

  unsub1();
  unsub2();

  // Test 10: Alert events work (NotificationService subscribes to both notification and alert)
  let alertReceived = false;
  const unsubAlert = globalEmitter.subscribe("alert", () => {
    alertReceived = true;
  });

  globalEmitter.dispatch("alert", { message: "Test alert" });

  if (!alertReceived) {
    console.error("Test 10 FAILED: Alert event not received");
    passed = false;
  }

  unsubAlert();

  return passed;
}

// Run tests
const success = runTests();
if (success) {
  console.log("PASS");
  process.exit(0);
} else {
  console.log("FAIL");
  process.exit(1);
}
