/**
 * Validation script for 01-fix-type-error
 * Tests that the calculator module works correctly
 */

import { calculateFinalPrice, calculateItemTotal, sumResults } from "./src/calculator";

function runTests(): boolean {
  let passed = true;

  // Test 1: calculateFinalPrice with discount and tax
  // Base: $100, 10% discount = $90, 8% tax on $90 = $97.20
  const result1 = calculateFinalPrice(100, 10, 8);
  if (typeof result1.value !== "number" || Math.abs(result1.value - 97.2) > 0.01) {
    console.error(`Test 1 FAILED: Expected value ~97.2, got ${result1.value}`);
    passed = false;
  }
  if (typeof result1.formatted !== "string" || !result1.formatted.includes("97.20")) {
    console.error(`Test 1 FAILED: Expected formatted to contain "97.20", got ${result1.formatted}`);
    passed = false;
  }

  // Test 2: calculateItemTotal without discount
  const result2 = calculateItemTotal(25, 4);
  if (result2.value !== 100) {
    console.error(`Test 2 FAILED: Expected value 100, got ${result2.value}`);
    passed = false;
  }

  // Test 3: calculateItemTotal with discount
  // $100 with 20% discount = $80
  const result3 = calculateItemTotal(25, 4, 20);
  if (Math.abs(result3.value - 80) > 0.01) {
    console.error(`Test 3 FAILED: Expected value 80, got ${result3.value}`);
    passed = false;
  }

  // Test 4: sumResults
  const results = [
    { value: 10, formatted: "$10.00" },
    { value: 20, formatted: "$20.00" },
    { value: 30, formatted: "$30.00" },
  ];
  const summed = sumResults(results);
  if (summed.value !== 60) {
    console.error(`Test 4 FAILED: Expected sum 60, got ${summed.value}`);
    passed = false;
  }

  // Test 5: Ensure calculateFinalPrice works with zero discount
  // Base: $50, 0% discount = $50, 10% tax = $55
  const result5 = calculateFinalPrice(50, 0, 10);
  if (Math.abs(result5.value - 55) > 0.01) {
    console.error(`Test 5 FAILED: Expected value 55, got ${result5.value}`);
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
