import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

const testDir = __dirname;
const srcDir = path.join(testDir, 'src');

interface ValidationResult {
  valid: boolean;
  errors: string[];
}

async function validate(): Promise<ValidationResult> {
  const errors: string[] = [];

  // Check TypeScript compilation
  try {
    execSync('npx tsc --noEmit', { cwd: testDir, stdio: 'pipe' });
  } catch (error) {
    errors.push(
      `TypeScript compilation failed: ${error instanceof Error ? error.message : String(error)}`
    );
    return { valid: false, errors };
  }

  // Check that generics are properly used
  const repositoryContent = fs.readFileSync(
    path.join(srcDir, 'repository.ts'),
    'utf-8'
  );
  const transformersContent = fs.readFileSync(
    path.join(srcDir, 'transformers.ts'),
    'utf-8'
  );
  const validatorsContent = fs.readFileSync(
    path.join(srcDir, 'validators.ts'),
    'utf-8'
  );
  const usageContent = fs.readFileSync(path.join(srcDir, 'usage.ts'), 'utf-8');

  // Check Repository has generic type parameter
  if (!repositoryContent.includes('class Repository<')) {
    errors.push('Repository class should have a generic type parameter');
  }

  // Check Repository constrains to Entity
  if (!repositoryContent.includes('extends Entity')) {
    errors.push('Repository generic should be constrained to Entity');
  }

  // Check no 'any' in Repository method signatures
  const repoMethodPattern = /\b(create|findById|findAll|update|delete|findWhere)\s*\([^)]*\bany\b/;
  if (repoMethodPattern.test(repositoryContent)) {
    errors.push('Repository methods should not use any in signatures');
  }

  // Check pick function has proper generics
  if (!transformersContent.includes('function pick<')) {
    errors.push('pick function should have generic type parameters');
  }

  // Check pick uses keyof constraint
  if (!transformersContent.includes('keyof T')) {
    errors.push('pick should use keyof constraint for keys parameter');
  }

  // Check omit function has proper generics
  if (!transformersContent.includes('function omit<')) {
    errors.push('omit function should have generic type parameters');
  }

  // Check groupBy has proper generics
  if (!transformersContent.includes('function groupBy<')) {
    errors.push('groupBy function should have generic type parameters');
  }

  // Check mapArray has proper generics
  if (!transformersContent.includes('function mapArray<')) {
    errors.push('mapArray function should have generic type parameters');
  }

  // Check validateRequired has generics
  if (!validatorsContent.includes('function validateRequired<')) {
    errors.push('validateRequired should have generic type parameters');
  }

  // Check validateRequired uses keyof
  if (
    !validatorsContent.includes('keyof T') ||
    !validatorsContent.includes('(keyof T)[]')
  ) {
    errors.push('validateRequired fields should be constrained to keyof T');
  }

  // Check createValidator has generics
  if (!validatorsContent.includes('function createValidator<')) {
    errors.push('createValidator should have generic type parameters');
  }

  // Check usage.ts uses typed Repository
  if (
    !usageContent.includes('Repository<User>') ||
    !usageContent.includes('Repository<Post>')
  ) {
    errors.push('usage.ts should use typed Repository<User> and Repository<Post>');
  }

  // Verify no 'any' in function signatures (allow in implementation details)
  const anyInSignature = /:\s*any\s*[,)]/;
  const transformerLines = transformersContent.split('\n');
  for (const line of transformerLines) {
    if (line.includes('function') && anyInSignature.test(line)) {
      errors.push(`Transformer function signature contains 'any': ${line.trim()}`);
    }
  }

  // Dynamic import and runtime validation
  try {
    const usage = await import('./src/usage');

    // Verify exports exist and have correct structure
    if (!usage.user || typeof usage.user.id !== 'string') {
      errors.push('user should have id property');
    }

    if (!usage.publicUser || typeof usage.publicUser.id !== 'string') {
      errors.push('publicUser should have id property');
    }

    if (!Array.isArray(usage.errors)) {
      errors.push('errors should be an array');
    }

    if (!usage.post1 || typeof usage.post1.title !== 'string') {
      errors.push('post1 should have title property');
    }

    if (!usage.postsByStatus || typeof usage.postsByStatus !== 'object') {
      errors.push('postsByStatus should be an object');
    }

    if (!usage.postSummary || typeof usage.postSummary.id !== 'string') {
      errors.push('postSummary should have id property');
    }

    if (!Array.isArray(usage.publishedPosts)) {
      errors.push('publishedPosts should be an array');
    }
  } catch (error) {
    errors.push(
      `Runtime error: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return { valid: errors.length === 0, errors };
}

validate().then((result) => {
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.valid ? 0 : 1);
});
