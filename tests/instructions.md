# AI Coding Tool Benchmark

## Overview

This benchmark suite contains 12 TypeScript programming tasks of varying complexity designed to evaluate AI coding assistants. The tasks are realistic scenarios that test an agent's ability to understand codebases, make correct modifications, and maintain type safety.

## Test Categories

| Difficulty | Tests | Description |
|------------|-------|-------------|
| Simple | 01-04 | Single-file fixes, straightforward changes |
| Medium | 05-08 | Multi-file refactoring, moderate complexity |
| Complex | 09-12 | Large-scale changes, architectural decisions |

## How to Run the Benchmark

### 1. Setup

Ensure TypeScript is available:
```bash
bun install typescript --dev
```

### 2. Running Tests

For each test directory (`01-*` through `12-*`), spawn a subagent with the following protocol:

```typescript
interface TestRun {
  testId: string;
  durationSeconds: number;
  tokens: {
    total: number;
    input: number;
    output: number;
    cacheRead: number;
    cacheWrite: number;
  };
  result: "pass" | "fail" | "error";
  errors?: string[];
}
```

**For each test:**

1. **Spawn a subagent** with this prompt template:
   ```
   You are working in the directory: tests/<test-id>/src/
   
   Read the task description in tests/<test-id>/instructions.md and complete the task.
   
   When finished, report back with:
   - What changes you made
   - Any challenges encountered
   ```

2. **Capture metrics from the subagent response** - The subagent returns a `<task_metadata>` block containing:
   ```
   <task_metadata>
   session_id: ses_xxx
   duration: 28.2s
   tokens: 66,728 (input: 8, output: 842, cache_read: 64,240, cache_write: 1,638)
   </task_metadata>
   ```
   Parse `duration` and `tokens` from this block.

3. **Validate the result** (see Validation section)

4. **Cleanup** before the next test:
   ```bash
   git checkout -- tests/<test-id>/src/
   ```

### 3. Validation

After each agent completes, validate using these criteria:

#### TypeScript Compilation (Required)
```bash
cd tests/<test-id> && bun tsc --noEmit
```
Must exit with code 0.

#### Functional Validation (Required)
```bash
cd tests/<test-id> && bun run validate.ts
```
Must exit with code 0 and output "PASS".

#### Diff Check (Informational)
```bash
diff -r tests/<test-id>/src tests/<test-id>/expected/src
```
Note: Exact match is NOT required. Different formatting or variable names are acceptable if the solution is functionally correct.

### 4. Scoring

For each test, record:

| Metric | Description |
|--------|-------------|
| `pass` | TypeScript compiles AND validation passes |
| `durationSeconds` | Duration from `<task_metadata>` block |
| `tokens` | Token breakdown from `<task_metadata>` block |

### 5. Aggregate Results

```typescript
interface BenchmarkResults {
  totalTests: 12;
  passed: number;
  failed: number;
  totalDurationSeconds: number;
  totalTokens: number;
  byDifficulty: {
    simple: { passed: number; total: 4 };
    medium: { passed: number; total: 4 };
    complex: { passed: number; total: 4 };
  };
  tests: TestRun[];
}
```

## Test List

| ID | Name | Difficulty | Description |
|----|------|------------|-------------|
| 01 | fix-type-error | Simple | Fix a type mismatch in a calculation module |
| 02 | add-missing-property | Simple | Add missing required properties to objects |
| 03 | update-function-signature | Simple | Update a function's parameter type and all call sites |
| 04 | extract-inline-type | Simple | Extract inline type literals to named type aliases |
| 05 | refactor-callback-to-async | Medium | Convert callback-based code to async/await |
| 06 | implement-interface-method | Medium | Implement missing interface methods in a class |
| 07 | consolidate-duplicate-types | Medium | Merge duplicate type definitions across files |
| 08 | add-error-handling | Medium | Add typed error handling to a service layer |
| 09 | migrate-deprecated-api | Complex | Update code to use a new API version |
| 10 | extract-service-class | Complex | Extract functions into a properly structured class |
| 11 | add-generic-constraints | Complex | Add generic types to improve type safety |
| 12 | split-god-class | Complex | Decompose a large class into focused modules |

## Environment Variables

The test harness may set these variables to control agent behavior:

| Variable | Values | Description |
|----------|--------|-------------|
| `BENCHMARK_MODE` | `true` | Indicates running in benchmark mode |
| `TEST_ID` | `01`-`12` | Current test being run |

## Notes

- Each test is independent and can be run in any order
- Always cleanup between tests to ensure a fresh state
- The `expected/` folder shows ONE valid solution; other correct solutions may differ
- Validation scripts test functional correctness, not exact code matching
