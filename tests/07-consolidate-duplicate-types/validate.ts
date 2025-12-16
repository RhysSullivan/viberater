import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const testDir = __dirname;
const srcDir = path.join(testDir, "src");

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

async function validate(): Promise<ValidationResult> {
  const errors: string[] = [];

  // Check TypeScript compilation
  try {
    execSync("npx tsc --noEmit", { cwd: testDir, stdio: "pipe" });
  } catch (error) {
    errors.push(
      `TypeScript compilation failed: ${error instanceof Error ? error.message : String(error)}`
    );
    return { valid: false, errors };
  }

  // Dynamic imports to check exports still work
  try {
    const userApi = await import("./src/userApi");
    const userProfile = await import("./src/userProfile");
    const userSettings = await import("./src/userSettings");

    // Verify userApi exports
    if (typeof userApi.fetchUser !== "function") {
      errors.push("userApi.fetchUser is not a function");
    }
    if (typeof userApi.fetchUsers !== "function") {
      errors.push("userApi.fetchUsers is not a function");
    }

    // Verify userProfile exports
    if (typeof userProfile.renderProfile !== "function") {
      errors.push("userProfile.renderProfile is not a function");
    }
    if (typeof userProfile.processApiResponse !== "function") {
      errors.push("userProfile.processApiResponse is not a function");
    }

    // Verify userSettings exports
    if (typeof userSettings.getUserSettings !== "function") {
      errors.push("userSettings.getUserSettings is not a function");
    }
    if (typeof userSettings.updateSettings !== "function") {
      errors.push("userSettings.updateSettings is not a function");
    }

    // Test function execution
    const fetchResult = await userApi.fetchUser("123");
    if (
      !fetchResult.data ||
      fetchResult.data.id !== "123" ||
      fetchResult.status !== 200
    ) {
      errors.push("fetchUser returned unexpected result");
    }

    const testUser = {
      id: "1",
      email: "test@test.com",
      name: "Test User",
      createdAt: new Date(),
    };

    const profileStr = userProfile.renderProfile(testUser);
    if (
      !profileStr.includes("Test User") ||
      !profileStr.includes("test@test.com")
    ) {
      errors.push("renderProfile returned unexpected result");
    }

    const settings = userSettings.getUserSettings(testUser);
    if (settings.theme !== "dark" || settings.userId !== "1") {
      errors.push("getUserSettings returned unexpected result");
    }

    const apiResponse = { data: "test", status: 200, message: "OK" };
    const processed = userProfile.processApiResponse(apiResponse);
    if (processed !== "test") {
      errors.push("processApiResponse returned unexpected result");
    }

    const updateResult = userSettings.updateSettings(apiResponse);
    if (updateResult !== true) {
      errors.push("updateSettings returned unexpected result");
    }
  } catch (error) {
    errors.push(
      `Runtime error: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  // Check that types are consolidated (read file contents)
  const typesContent = fs.readFileSync(path.join(srcDir, "types.ts"), "utf-8");
  const userApiContent = fs.readFileSync(
    path.join(srcDir, "userApi.ts"),
    "utf-8"
  );
  const userProfileContent = fs.readFileSync(
    path.join(srcDir, "userProfile.ts"),
    "utf-8"
  );
  const userSettingsContent = fs.readFileSync(
    path.join(srcDir, "userSettings.ts"),
    "utf-8"
  );

  // Check types.ts has the shared types
  if (!typesContent.includes("User") || !typesContent.includes("ApiResponse")) {
    errors.push(
      "types.ts should contain User and ApiResponse type definitions"
    );
  }

  // Check that other files import from types.ts
  if (
    !userApiContent.includes("from './types'") &&
    !userApiContent.includes('from "./types"')
  ) {
    errors.push("userApi.ts should import types from types.ts");
  }
  if (
    !userProfileContent.includes("from './types'") &&
    !userProfileContent.includes('from "./types"')
  ) {
    errors.push("userProfile.ts should import types from types.ts");
  }
  if (
    !userSettingsContent.includes("from './types'") &&
    !userSettingsContent.includes('from "./types"')
  ) {
    errors.push("userSettings.ts should import types from types.ts");
  }

  // Check no local type definitions in consuming files
  const localTypePattern =
    /^(type|interface)\s+(User|UserData|ApiResponse|ApiResult)/m;
  if (localTypePattern.test(userApiContent)) {
    errors.push(
      "userApi.ts should not have local User/ApiResponse type definitions"
    );
  }
  if (localTypePattern.test(userProfileContent)) {
    errors.push(
      "userProfile.ts should not have local User/ApiResponse type definitions"
    );
  }
  if (localTypePattern.test(userSettingsContent)) {
    errors.push(
      "userSettings.ts should not have local UserData/ApiResult type definitions"
    );
  }

  return { valid: errors.length === 0, errors };
}

validate().then((result) => {
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.valid ? 0 : 1);
});
