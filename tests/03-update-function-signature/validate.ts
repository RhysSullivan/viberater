import { formatDate, formatDateWithTime } from "./expected/src/formatter";

let passed = 0;
let failed = 0;

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL: ${name}`);
    console.log(`  ${error}`);
  }
}

// Test that formatDate accepts Date objects
test("formatDate accepts Date object", () => {
  const date = new Date("2024-01-15");
  const result = formatDate(date);
  // Just check it returns a string (locale-specific format)
  if (typeof result !== "string" || result.length === 0) {
    throw new Error("formatDate should return a non-empty string");
  }
});

test("formatDate works with various dates", () => {
  const dates = [
    new Date("2024-06-20"),
    new Date("2024-12-25"),
    new Date("2024-09-30"),
  ];
  for (const date of dates) {
    const result = formatDate(date);
    if (typeof result !== "string" || result.length === 0) {
      throw new Error(`formatDate failed for ${date.toISOString()}`);
    }
  }
});

// Test that formatDateWithTime accepts Date objects
test("formatDateWithTime accepts Date object", () => {
  const date = new Date("2024-03-10T14:30:00");
  const result = formatDateWithTime(date);
  if (typeof result !== "string" || result.length === 0) {
    throw new Error("formatDateWithTime should return a non-empty string");
  }
});

test("formatDateWithTime includes time component", () => {
  const date = new Date("2024-07-04T09:00:00");
  const result = formatDateWithTime(date);
  // Result should contain a space separating date and time
  if (!result.includes(" ")) {
    throw new Error("formatDateWithTime should include both date and time");
  }
});

// Type check: ensure the function signatures are correct
test("function signatures accept Date objects (type check)", () => {
  // These should compile without errors if signatures are correct
  const dateObj: Date = new Date();
  formatDate(dateObj);
  formatDateWithTime(dateObj);
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);

if (failed > 0) {
  process.exit(1);
}
