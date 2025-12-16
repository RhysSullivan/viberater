/**
 * Validation script for 06-implement-interface-method
 * Tests that the MemoryCache implements all Cache interface methods correctly
 */

import { MemoryCache } from "./src/memoryCache";

function runTests(): boolean {
  let passed = true;

  // Test 1: Basic get/set
  const cache = new MemoryCache<string>();
  cache.set("key1", "value1");
  if (cache.get("key1") !== "value1") {
    console.error(`Test 1 FAILED: Expected "value1", got ${cache.get("key1")}`);
    passed = false;
  }

  // Test 2: has() method
  if (!cache.has("key1")) {
    console.error(`Test 2 FAILED: Expected has("key1") to be true`);
    passed = false;
  }
  if (cache.has("nonexistent")) {
    console.error(`Test 2 FAILED: Expected has("nonexistent") to be false`);
    passed = false;
  }

  // Test 3: delete() method
  cache.set("toDelete", "deleteMe");
  if (!cache.delete("toDelete")) {
    console.error(`Test 3 FAILED: Expected delete() to return true`);
    passed = false;
  }
  if (cache.has("toDelete")) {
    console.error(`Test 3 FAILED: Key should not exist after delete`);
    passed = false;
  }

  // Test 4: size() method
  cache.clear();
  cache.set("a", "1");
  cache.set("b", "2");
  cache.set("c", "3");
  if (cache.size() !== 3) {
    console.error(`Test 4 FAILED: Expected size 3, got ${cache.size()}`);
    passed = false;
  }

  // Test 5: keys() method
  const keys = cache.keys();
  if (keys.length !== 3 || !keys.includes("a") || !keys.includes("b") || !keys.includes("c")) {
    console.error(`Test 5 FAILED: Expected keys ["a", "b", "c"], got ${JSON.stringify(keys)}`);
    passed = false;
  }

  // Test 6: values() method - NEW METHOD
  const values = cache.values();
  if (values.length !== 3 || !values.includes("1") || !values.includes("2") || !values.includes("3")) {
    console.error(`Test 6 FAILED: Expected values ["1", "2", "3"], got ${JSON.stringify(values)}`);
    passed = false;
  }

  // Test 7: entries() method - NEW METHOD
  const entries = cache.entries();
  if (entries.length !== 3) {
    console.error(`Test 7 FAILED: Expected 3 entries, got ${entries.length}`);
    passed = false;
  }
  const entryMap = new Map(entries);
  if (entryMap.get("a") !== "1" || entryMap.get("b") !== "2" || entryMap.get("c") !== "3") {
    console.error(`Test 7 FAILED: Entries don't match expected values`);
    passed = false;
  }

  // Test 8: setMany() method - NEW METHOD
  cache.clear();
  cache.setMany({ x: "10", y: "20", z: "30" });
  if (cache.size() !== 3 || cache.get("x") !== "10" || cache.get("y") !== "20" || cache.get("z") !== "30") {
    console.error(`Test 8 FAILED: setMany() did not set values correctly`);
    passed = false;
  }

  // Test 9: getMany() method - NEW METHOD
  const manyValues = cache.getMany(["x", "y", "nonexistent"]);
  if (!(manyValues instanceof Map)) {
    console.error(`Test 9 FAILED: getMany() should return a Map`);
    passed = false;
  }
  if (manyValues.get("x") !== "10" || manyValues.get("y") !== "20") {
    console.error(`Test 9 FAILED: getMany() returned wrong values`);
    passed = false;
  }
  if (manyValues.get("nonexistent") !== undefined) {
    console.error(`Test 9 FAILED: getMany() should return undefined for missing keys`);
    passed = false;
  }

  // Test 10: clear() method
  cache.clear();
  if (cache.size() !== 0) {
    console.error(`Test 10 FAILED: Expected size 0 after clear, got ${cache.size()}`);
    passed = false;
  }

  // Test 11: TTL expiration with values() and entries()
  const ttlCache = new MemoryCache<string>();
  ttlCache.set("expires", "soon", 1); // 1ms TTL
  ttlCache.set("permanent", "forever");

  // Wait for expiration
  const start = Date.now();
  while (Date.now() - start < 10) {
    // busy wait for 10ms
  }

  const ttlValues = ttlCache.values();
  if (ttlValues.length !== 1 || ttlValues[0] !== "forever") {
    console.error(`Test 11 FAILED: values() should exclude expired entries, got ${JSON.stringify(ttlValues)}`);
    passed = false;
  }

  const ttlEntries = ttlCache.entries();
  if (ttlEntries.length !== 1 || ttlEntries[0]?.[0] !== "permanent") {
    console.error(`Test 11 FAILED: entries() should exclude expired entries`);
    passed = false;
  }

  // Test 12: setMany with TTL
  const ttlCache2 = new MemoryCache<string>();
  ttlCache2.setMany({ a: "1", b: "2" }, 1); // 1ms TTL

  // Wait for expiration
  const start2 = Date.now();
  while (Date.now() - start2 < 10) {
    // busy wait for 10ms
  }

  if (ttlCache2.get("a") !== undefined || ttlCache2.get("b") !== undefined) {
    console.error(`Test 12 FAILED: setMany TTL should expire entries`);
    passed = false;
  }

  // Test 13: getMany with some expired entries
  const ttlCache3 = new MemoryCache<string>();
  ttlCache3.set("expires", "soon", 1);
  ttlCache3.set("stays", "forever");

  // Wait for expiration
  const start3 = Date.now();
  while (Date.now() - start3 < 10) {
    // busy wait for 10ms
  }

  const mixedResults = ttlCache3.getMany(["expires", "stays"]);
  if (mixedResults.get("expires") !== undefined) {
    console.error(`Test 13 FAILED: getMany should return undefined for expired keys`);
    passed = false;
  }
  if (mixedResults.get("stays") !== "forever") {
    console.error(`Test 13 FAILED: getMany should return value for valid keys`);
    passed = false;
  }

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
