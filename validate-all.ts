/**
 * Validates all test scenarios by running their validation scripts.
 * This is useful for verifying the expected/ solutions are correct.
 * 
 * Usage:
 *   bun run validate-all.ts           # Validate src/ folders (should fail before fixes)
 *   bun run validate-all.ts expected  # Validate expected/ folders (should pass)
 */

import { $ } from "bun";

const tests = [
  "01-fix-type-error",
  "02-add-missing-property", 
  "03-update-function-signature",
  "04-extract-inline-type",
  "05-refactor-callback-to-async",
  "06-implement-interface-method",
  "07-consolidate-duplicate-types",
  "08-add-error-handling",
  "09-migrate-deprecated-api",
  "10-extract-service-class",
  "11-add-generic-constraints",
  "12-split-god-class",
];

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  error?: string;
  timeMs: number;
}

async function runTest(testName: string, useExpected: boolean): Promise<TestResult> {
  const testDir = useExpected 
    ? `tests/${testName}/expected`
    : `tests/${testName}`;
  
  const start = performance.now();
  
  try {
    // First check TypeScript compilation
    const tscResult = await $`cd ${testDir} && bun tsc --noEmit 2>&1`.quiet().nothrow();
    
    if (tscResult.exitCode !== 0) {
      return {
        id: testName.split("-")[0],
        name: testName,
        passed: false,
        error: `TypeScript compilation failed`,
        timeMs: performance.now() - start,
      };
    }
    
    // Then run validation script
    const validatePath = useExpected
      ? `tests/${testName}/expected/validate.ts`
      : `tests/${testName}/validate.ts`;
    
    // Check if validate.ts exists in expected folder, otherwise use root
    const validateFile = await Bun.file(validatePath).exists()
      ? validatePath
      : `tests/${testName}/validate.ts`;
    
    const result = await $`cd ${testDir} && bun run ${useExpected ? 'validate.ts' : '../validate.ts'} 2>&1`.quiet().nothrow();
    
    const output = result.stdout.toString();
    const passed = output.includes("PASS") && !output.includes("FAIL");
    
    return {
      id: testName.split("-")[0],
      name: testName,
      passed,
      error: passed ? undefined : output.slice(0, 200),
      timeMs: performance.now() - start,
    };
  } catch (error) {
    return {
      id: testName.split("-")[0],
      name: testName,
      passed: false,
      error: error instanceof Error ? error.message : String(error),
      timeMs: performance.now() - start,
    };
  }
}

async function main() {
  const useExpected = process.argv.includes("expected");
  const mode = useExpected ? "expected/" : "src/";
  
  console.log(`\n🧪 AI Coding Benchmark - Validating ${mode} folders\n`);
  console.log("=".repeat(60));
  
  const results: TestResult[] = [];
  
  for (const test of tests) {
    const result = await runTest(test, useExpected);
    results.push(result);
    
    const status = result.passed ? "✅ PASS" : "❌ FAIL";
    const time = result.timeMs.toFixed(0).padStart(5);
    console.log(`${result.id} ${status} ${time}ms  ${result.name}`);
    
    if (!result.passed && result.error) {
      console.log(`   └─ ${result.error.split("\n")[0]}`);
    }
  }
  
  console.log("=".repeat(60));
  
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  const totalTime = results.reduce((sum, r) => sum + r.timeMs, 0);
  
  console.log(`\n📊 Results: ${passed}/${results.length} passed, ${failed} failed`);
  console.log(`⏱️  Total time: ${totalTime.toFixed(0)}ms`);
  
  if (useExpected && failed > 0) {
    console.log("\n⚠️  Some expected/ solutions failed validation!");
    process.exit(1);
  }
  
  if (!useExpected && passed === results.length) {
    console.log("\n⚠️  All src/ folders passed - expected some to fail before fixes!");
  }
}

main();
